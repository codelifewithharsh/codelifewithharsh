"use client";

import { useEffect, useRef } from "react";

// ─── Utilities ────────────────────────────────────────────────────────────────
function hashCode(s: string) {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
  }
  return hash;
}

function HSVtoRGB(h: number, s: number, v: number) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  let r = 0, g = 0, b = 0;
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return { r, g, b };
}

function wrap(value: number, min: number, max: number) {
  const range = max - min;
  if (range === 0) return min;
  return ((value - min) % range) + min;
}

function scaleByPixelRatio(input: number) {
  return Math.floor(input * (window.devicePixelRatio || 1));
}

// ─── GLSL Sources ─────────────────────────────────────────────────────────────
const baseVertexSrc = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
  uniform vec2 texelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`;

const copyFragSrc = `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  void main () { gl_FragColor = texture2D(uTexture, vUv); }`;

const clearFragSrc = `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture; uniform float value;
  void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`;

const splatFragSrc = `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTarget; uniform float aspectRatio;
  uniform vec3 color; uniform vec2 point; uniform float radius;
  void main () {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }`;

const advectionFragSrc = `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity; uniform sampler2D uSource;
  uniform vec2 texelSize; uniform vec2 dyeTexelSize;
  uniform float dt; uniform float dissipation;
  vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st); vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }
  void main () {
    #ifdef MANUAL_FILTERING
      vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
      vec4 result = bilerp(uSource, coord, dyeTexelSize);
    #else
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 result = texture2D(uSource, coord);
    #endif
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }`;

const divergenceFragSrc = `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x; float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y; float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }`;

const curlFragSrc = `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y; float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x; float B = texture2D(uVelocity, vB).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }`;

const vorticityFragSrc = `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
  uniform sampler2D uVelocity; uniform sampler2D uCurl;
  uniform float curl; uniform float dt;
  void main () {
    float L = texture2D(uCurl, vL).x; float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x; float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C; force.y *= -1.0;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vel += force * dt;
    vel = min(max(vel, -1000.0), 1000.0);
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }`;

const pressureFragSrc = `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uPressure; uniform sampler2D uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
    float div = texture2D(uDivergence, vUv).x;
    gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
  }`;

const gradSubtractFragSrc = `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uPressure; uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vel.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }`;

const displayFragSrc = `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
  uniform sampler2D uTexture; uniform vec2 texelSize;
  void main () {
    vec3 c = texture2D(uTexture, vUv).rgb;
    #ifdef SHADING
      vec3 lc = texture2D(uTexture, vL).rgb; vec3 rc = texture2D(uTexture, vR).rgb;
      vec3 tc = texture2D(uTexture, vT).rgb; vec3 bc = texture2D(uTexture, vB).rgb;
      float dx = length(rc) - length(lc);
      float dy = length(tc) - length(bc);
      vec3 n = normalize(vec3(dx, dy, length(texelSize)));
      float diffuse = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
      c *= diffuse;
    #endif
    float a = max(c.r, max(c.g, c.b));
    gl_FragColor = vec4(c, a);
  }`;

// ─── Component ────────────────────────────────────────────────────────────────
export default function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement;
    if (!canvas) return;

    const config = {
      SIM_RESOLUTION: 128,
      DYE_RESOLUTION: 1024,
      DENSITY_DISSIPATION: 4,
      VELOCITY_DISSIPATION: 4,
      PRESSURE: 0.8,
      PRESSURE_ITERATIONS: 20,
      CURL: 30,
      SPLAT_RADIUS: 0.25,
      SPLAT_FORCE: 6000,
      SHADING: true,
      COLOR_UPDATE_SPEED: 10,
    };

    // ─── Context ──────────────────────────────────────────────────────────────
    const params = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const gl = (canvas.getContext("webgl2", params) || canvas.getContext("webgl", params)) as any;
    if (!gl) return;

    const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;

    let halfFloatTexType: number;
    let supportLinearFiltering: boolean;
    type Fmt = { internalFormat: number; format: number } | null;
    let formatRGBA: Fmt, formatRG: Fmt, formatR: Fmt;

    function supportRenderTextureFormat(intf: number, fmt: number, type: number) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, intf, 4, 4, 0, fmt, type, null);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    }

    function getSupportedFormat(intf: number, fmt: number, type: number): Fmt {
      if (!supportRenderTextureFormat(intf, fmt, type)) {
        if (intf === gl.R16F) return getSupportedFormat(gl.RG16F, gl.RG, type);
        if (intf === gl.RG16F) return getSupportedFormat(gl.RGBA16F, gl.RGBA, type);
        return null;
      }
      return { internalFormat: intf, format: fmt };
    }

    if (isWebGL2) {
      gl.getExtension("EXT_color_buffer_float");
      supportLinearFiltering = !!gl.getExtension("OES_texture_float_linear");
      halfFloatTexType = gl.HALF_FLOAT;
      formatRGBA = getSupportedFormat(gl.RGBA16F, gl.RGBA, halfFloatTexType);
      formatRG   = getSupportedFormat(gl.RG16F,   gl.RG,   halfFloatTexType);
      formatR    = getSupportedFormat(gl.R16F,    gl.RED,  halfFloatTexType);
    } else {
      const hf = gl.getExtension("OES_texture_half_float");
      if (!hf) return;
      supportLinearFiltering = !!gl.getExtension("OES_texture_half_float_linear");
      halfFloatTexType = hf.HALF_FLOAT_OES;
      formatRGBA = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
      formatRG   = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
      formatR    = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
    }
    if (!formatRGBA || !formatRG || !formatR) return;

    // ─── Shader / Program helpers ─────────────────────────────────────────────
    function compileShader(type: number, source: string, keywords?: string[] | null) {
      let src = source;
      if (keywords) src = keywords.map(k => `#define ${k}\n`).join("") + src;
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      return shader;
    }

    const baseVert = compileShader(gl.VERTEX_SHADER, baseVertexSrc);

    class GLProgram {
      program: WebGLProgram;
      uniforms: Record<string, WebGLUniformLocation | null> = {};
      constructor(fragSrc: string, keywords?: string[] | null) {
        const frag = compileShader(gl.FRAGMENT_SHADER, fragSrc, keywords);
        this.program = gl.createProgram();
        gl.attachShader(this.program, baseVert);
        gl.attachShader(this.program, frag);
        gl.linkProgram(this.program);
        const n = gl.getProgramParameter(this.program, gl.ACTIVE_UNIFORMS) as number;
        for (let i = 0; i < n; i++) {
          const name = gl.getActiveUniform(this.program, i).name;
          this.uniforms[name] = gl.getUniformLocation(this.program, name);
        }
      }
      bind() { gl.useProgram(this.program); }
    }

    class Material {
      vertexShader: WebGLShader;
      fragmentShaderSource: string;
      programs: Record<number, WebGLProgram> = {};
      activeProgram: WebGLProgram | null = null;
      uniforms: Record<string, WebGLUniformLocation | null> = {};
      constructor(fragSrc: string) {
        this.vertexShader = baseVert;
        this.fragmentShaderSource = fragSrc;
      }
      setKeywords(keywords: string[]) {
        const hash = keywords.reduce((h, k) => h + hashCode(k), 0);
        let prog = this.programs[hash];
        if (!prog) {
          const frag = compileShader(gl.FRAGMENT_SHADER, this.fragmentShaderSource, keywords);
          prog = gl.createProgram();
          gl.attachShader(prog, this.vertexShader);
          gl.attachShader(prog, frag);
          gl.linkProgram(prog);
          this.programs[hash] = prog;
        }
        if (prog === this.activeProgram) return;
        this.uniforms = {};
        const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
        for (let i = 0; i < n; i++) {
          const name = gl.getActiveUniform(prog, i).name;
          this.uniforms[name] = gl.getUniformLocation(prog, name);
        }
        this.activeProgram = prog;
      }
      bind() { gl.useProgram(this.activeProgram); }
    }

    // ─── Quad blit ────────────────────────────────────────────────────────────
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,-1,1,1,1,1,-1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0,1,2,0,2,3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    type FBO = { texture: WebGLTexture; fbo: WebGLFramebuffer; width: number; height: number; texelSizeX: number; texelSizeY: number; attach(id: number): number };
    type DFBO = { width: number; height: number; texelSizeX: number; texelSizeY: number; read: FBO; write: FBO; swap(): void };

    function blit(target: FBO | null, clear = false) {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      if (clear) { gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    function createFBO(w: number, h: number, intf: number, fmt: number, type: number, param: number): FBO {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, intf, w, h, 0, fmt, type, null);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
      return {
        texture, fbo, width: w, height: h,
        texelSizeX: 1/w, texelSizeY: 1/h,
        attach(id: number) { gl.activeTexture(gl.TEXTURE0+id); gl.bindTexture(gl.TEXTURE_2D, texture); return id; },
      };
    }

    function createDoubleFBO(w: number, h: number, intf: number, fmt: number, type: number, param: number): DFBO {
      let a = createFBO(w, h, intf, fmt, type, param);
      let b = createFBO(w, h, intf, fmt, type, param);
      return {
        width: w, height: h, texelSizeX: a.texelSizeX, texelSizeY: a.texelSizeY,
        get read() { return a; }, set read(v) { a = v; },
        get write() { return b; }, set write(v) { b = v; },
        swap() { [a, b] = [b, a]; },
      };
    }

    function resizeFBO(target: FBO, w: number, h: number, intf: number, fmt: number, type: number, param: number): FBO {
      const n = createFBO(w, h, intf, fmt, type, param);
      copyProg.bind();
      gl.uniform1i(copyProg.uniforms["uTexture"], target.attach(0));
      blit(n);
      return n;
    }

    function resizeDoubleFBO(target: DFBO, w: number, h: number, intf: number, fmt: number, type: number, param: number): DFBO {
      if (target.width === w && target.height === h) return target;
      target.read = resizeFBO(target.read, w, h, intf, fmt, type, param);
      target.write = createFBO(w, h, intf, fmt, type, param);
      target.width = w; target.height = h;
      target.texelSizeX = 1/w; target.texelSizeY = 1/h;
      return target;
    }

    function getResolution(resolution: number) {
      let ar = gl.drawingBufferWidth / gl.drawingBufferHeight;
      if (ar < 1) ar = 1 / ar;
      const min = Math.round(resolution);
      const max = Math.round(resolution * ar);
      return gl.drawingBufferWidth > gl.drawingBufferHeight
        ? { width: max, height: min }
        : { width: min, height: max };
    }

    // ─── Programs ─────────────────────────────────────────────────────────────
    const copyProg       = new GLProgram(copyFragSrc);
    const clearProg      = new GLProgram(clearFragSrc);
    const splatProg      = new GLProgram(splatFragSrc);
    const advectionProg  = new GLProgram(advectionFragSrc, supportLinearFiltering ? null : ["MANUAL_FILTERING"]);
    const divergenceProg = new GLProgram(divergenceFragSrc);
    const curlProg       = new GLProgram(curlFragSrc);
    const vorticityProg  = new GLProgram(vorticityFragSrc);
    const pressureProg   = new GLProgram(pressureFragSrc);
    const gradSubProg    = new GLProgram(gradSubtractFragSrc);
    const displayMat     = new Material(displayFragSrc);

    displayMat.setKeywords(config.SHADING ? ["SHADING"] : []);

    // ─── FBOs ─────────────────────────────────────────────────────────────────
    const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
    const texType = halfFloatTexType;
    const rgba = formatRGBA, rg = formatRG, r = formatR;

    let dye: DFBO, velocity: DFBO, divergenceFBO: FBO, curlFBO: FBO, pressure: DFBO;

    function initFramebuffers() {
      const simRes = getResolution(config.SIM_RESOLUTION);
      const dyeRes = getResolution(config.DYE_RESOLUTION);
      gl.disable(gl.BLEND);

      if (!dye) {
        dye      = createDoubleFBO(dyeRes.width,  dyeRes.height,  rgba.internalFormat, rgba.format, texType, filtering);
        velocity = createDoubleFBO(simRes.width,  simRes.height,  rg.internalFormat,   rg.format,   texType, filtering);
      } else {
        dye      = resizeDoubleFBO(dye,      dyeRes.width,  dyeRes.height,  rgba.internalFormat, rgba.format, texType, filtering);
        velocity = resizeDoubleFBO(velocity, simRes.width,  simRes.height,  rg.internalFormat,   rg.format,   texType, filtering);
      }

      divergenceFBO = createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
      curlFBO       = createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
      pressure      = createDoubleFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    }

    initFramebuffers();

    // ─── Pointer state ────────────────────────────────────────────────────────
    const pointer = {
      texcoordX: 0, texcoordY: 0,
      prevTexcoordX: 0, prevTexcoordY: 0,
      deltaX: 0, deltaY: 0,
      moved: false,
      color: { r: 0, g: 0, b: 0 },
    };

    function generateColor() {
      const c = HSVtoRGB(Math.random(), 1.0, 1.0);
      return { r: c.r * 0.15, g: c.g * 0.15, b: c.b * 0.15 };
    }

    pointer.color = generateColor();

    function correctDeltaX(delta: number) {
      const ar = canvas.width / canvas.height;
      return ar < 1 ? delta * ar : delta;
    }
    function correctDeltaY(delta: number) {
      const ar = canvas.width / canvas.height;
      return ar > 1 ? delta / ar : delta;
    }
    function correctRadius(radius: number) {
      const ar = canvas.width / canvas.height;
      return ar > 1 ? radius * ar : radius;
    }

    // ─── Splat ────────────────────────────────────────────────────────────────
    function splat(x: number, y: number, dx: number, dy: number, color: { r: number; g: number; b: number }) {
      splatProg.bind();
      gl.uniform1i(splatProg.uniforms["uTarget"], velocity.read.attach(0));
      gl.uniform1f(splatProg.uniforms["aspectRatio"], canvas.width / canvas.height);
      gl.uniform2f(splatProg.uniforms["point"], x, y);
      gl.uniform3f(splatProg.uniforms["color"], dx, dy, 0.0);
      gl.uniform1f(splatProg.uniforms["radius"], correctRadius(config.SPLAT_RADIUS / 100));
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(splatProg.uniforms["uTarget"], dye.read.attach(0));
      gl.uniform3f(splatProg.uniforms["color"], color.r, color.g, color.b);
      blit(dye.write);
      dye.swap();
    }

    // ─── Simulation step ──────────────────────────────────────────────────────
    function step(dt: number) {
      gl.disable(gl.BLEND);

      curlProg.bind();
      gl.uniform2f(curlProg.uniforms["texelSize"], velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms["uVelocity"], velocity.read.attach(0));
      blit(curlFBO);

      vorticityProg.bind();
      gl.uniform2f(vorticityProg.uniforms["texelSize"], velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vorticityProg.uniforms["uVelocity"], velocity.read.attach(0));
      gl.uniform1i(vorticityProg.uniforms["uCurl"], curlFBO.attach(1));
      gl.uniform1f(vorticityProg.uniforms["curl"], config.CURL);
      gl.uniform1f(vorticityProg.uniforms["dt"], dt);
      blit(velocity.write);
      velocity.swap();

      divergenceProg.bind();
      gl.uniform2f(divergenceProg.uniforms["texelSize"], velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divergenceProg.uniforms["uVelocity"], velocity.read.attach(0));
      blit(divergenceFBO);

      clearProg.bind();
      gl.uniform1i(clearProg.uniforms["uTexture"], pressure.read.attach(0));
      gl.uniform1f(clearProg.uniforms["value"], config.PRESSURE);
      blit(pressure.write);
      pressure.swap();

      pressureProg.bind();
      gl.uniform2f(pressureProg.uniforms["texelSize"], velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressureProg.uniforms["uDivergence"], divergenceFBO.attach(0));
      for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(pressureProg.uniforms["uPressure"], pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      gradSubProg.bind();
      gl.uniform2f(gradSubProg.uniforms["texelSize"], velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradSubProg.uniforms["uPressure"], pressure.read.attach(0));
      gl.uniform1i(gradSubProg.uniforms["uVelocity"], velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      advectionProg.bind();
      gl.uniform2f(advectionProg.uniforms["texelSize"], velocity.texelSizeX, velocity.texelSizeY);
      if (!supportLinearFiltering)
        gl.uniform2f(advectionProg.uniforms["dyeTexelSize"], velocity.texelSizeX, velocity.texelSizeY);
      const velId = velocity.read.attach(0);
      gl.uniform1i(advectionProg.uniforms["uVelocity"], velId);
      gl.uniform1i(advectionProg.uniforms["uSource"], velId);
      gl.uniform1f(advectionProg.uniforms["dt"], dt);
      gl.uniform1f(advectionProg.uniforms["dissipation"], config.VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      if (!supportLinearFiltering)
        gl.uniform2f(advectionProg.uniforms["dyeTexelSize"], dye.texelSizeX, dye.texelSizeY);
      gl.uniform1i(advectionProg.uniforms["uVelocity"], velocity.read.attach(0));
      gl.uniform1i(advectionProg.uniforms["uSource"], dye.read.attach(1));
      gl.uniform1f(advectionProg.uniforms["dissipation"], config.DENSITY_DISSIPATION);
      blit(dye.write);
      dye.swap();
    }

    function render() {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.BLEND);
      displayMat.bind();
      if (config.SHADING) {
        gl.uniform2f(displayMat.uniforms["texelSize"], 1/gl.drawingBufferWidth, 1/gl.drawingBufferHeight);
      }
      gl.uniform1i(displayMat.uniforms["uTexture"], dye.read.attach(0));
      blit(null);
    }

    // ─── Resize ───────────────────────────────────────────────────────────────
    function resizeCanvas() {
      const w = scaleByPixelRatio(canvas.clientWidth);
      const h = scaleByPixelRatio(canvas.clientHeight);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        return true;
      }
      return false;
    }

    // ─── Loop ─────────────────────────────────────────────────────────────────
    let lastUpdateTime = Date.now();
    let colorUpdateTimer = 0;
    let animId: number;

    function update() {
      const now = Date.now();
      const dt = Math.min((now - lastUpdateTime) / 1000, 0.016666);
      lastUpdateTime = now;

      if (resizeCanvas()) initFramebuffers();

      colorUpdateTimer += dt * config.COLOR_UPDATE_SPEED;
      if (colorUpdateTimer >= 1) {
        colorUpdateTimer = wrap(colorUpdateTimer, 0, 1);
        pointer.color = generateColor();
      }

      if (pointer.moved) {
        pointer.moved = false;
        splat(pointer.texcoordX, pointer.texcoordY, pointer.deltaX * config.SPLAT_FORCE, pointer.deltaY * config.SPLAT_FORCE, pointer.color);
      }

      step(dt);
      render();
      animId = requestAnimationFrame(update);
    }

    // ─── Events ───────────────────────────────────────────────────────────────
    // Coordinates are relative to the canvas, which fills its parent section,
    // so the effect only reacts while the pointer is over that section.
    function onMouseMove(e: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      pointer.prevTexcoordX = pointer.texcoordX;
      pointer.prevTexcoordY = pointer.texcoordY;
      pointer.texcoordX = scaleByPixelRatio(x) / canvas.width;
      pointer.texcoordY = 1 - scaleByPixelRatio(y) / canvas.height;
      pointer.deltaX = correctDeltaX(pointer.texcoordX - pointer.prevTexcoordX);
      pointer.deltaY = correctDeltaY(pointer.texcoordY - pointer.prevTexcoordY);
      pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
    }

    function onTouchMove(e: TouchEvent) {
      const t = e.targetTouches[0];
      const rect = canvas.getBoundingClientRect();
      const x = t.clientX - rect.left;
      const y = t.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      pointer.prevTexcoordX = pointer.texcoordX;
      pointer.prevTexcoordY = pointer.texcoordY;
      pointer.texcoordX = scaleByPixelRatio(x) / canvas.width;
      pointer.texcoordY = 1 - scaleByPixelRatio(y) / canvas.height;
      pointer.deltaX = correctDeltaX(pointer.texcoordX - pointer.prevTexcoordX);
      pointer.deltaY = correctDeltaY(pointer.texcoordY - pointer.prevTexcoordY);
      pointer.moved = true;
    }

    animId = requestAnimationFrame(update);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute", inset: 0,
        width: "100%", height: "100%",
        pointerEvents: "none", zIndex: 20,
      }}
    />
  );
}
