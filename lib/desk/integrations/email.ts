// Owner notifications via Resend. In "capture" mode (evals) emails are
// recorded instead of sent, so test runs don't flood the owner's inbox.

import { Resend } from "resend";

export type OwnerEmail = {
  kind: "booking" | "lead" | "handoff";
  to: string;
  subject: string;
  /** Plain label/value rows shown in the email. */
  fields: [string, string][];
  transcript: { role: "user" | "assistant"; text: string }[];
  replyTo?: string;
};

export type Mailer = {
  send(email: OwnerEmail): Promise<{ id: string | null }>;
  readonly captured: OwnerEmail[];
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function renderOwnerEmail(e: OwnerEmail): { html: string; text: string } {
  const rows = e.fields
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#71717a;font-size:13px;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;color:#18181b;font-size:14px">${esc(v).replace(/\n/g, "<br>")}</td></tr>`
    )
    .join("");
  const convo = e.transcript
    .map(
      (t) =>
        `<p style="margin:0 0 8px;font-size:13px;line-height:1.5"><strong style="color:${t.role === "user" ? "#0071e3" : "#52525b"}">${t.role === "user" ? "Visitor" : "Assistant"}:</strong> ${esc(t.text)}</p>`
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:24px">
<tr><td><p style="margin:0 0 4px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#71717a">AI front desk · ${esc(e.kind)}</p>
<h1 style="margin:0 0 16px;font-size:18px;color:#18181b">${esc(e.subject)}</h1>
<table cellpadding="0" cellspacing="0">${rows}</table>
${convo ? `<h2 style="margin:24px 0 8px;font-size:13px;color:#71717a;text-transform:uppercase;letter-spacing:.06em">Recent conversation</h2>${convo}` : ""}
</td></tr></table></body></html>`;
  const text = [
    e.subject,
    "",
    ...e.fields.map(([k, v]) => `${k}: ${v}`),
    ...(e.transcript.length ? ["", "Recent conversation:", ...e.transcript.map((t) => `${t.role === "user" ? "Visitor" : "Assistant"}: ${t.text}`)] : []),
  ].join("\n");
  return { html, text };
}

export function createMailer(mode: "send" | "capture"): Mailer {
  const captured: OwnerEmail[] = [];
  return {
    captured,
    async send(email) {
      if (mode === "capture") {
        captured.push(email);
        return { id: null };
      }
      const from = process.env.DESK_FROM_EMAIL;
      const key = process.env.RESEND_API_KEY;
      if (!from || !key) throw new Error("DESK_FROM_EMAIL and RESEND_API_KEY must be set");
      const { html, text } = renderOwnerEmail(email);
      const { data, error } = await new Resend(key).emails.send({
        from,
        to: email.to,
        subject: email.subject,
        html,
        text,
        ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      });
      if (error) throw new Error(`Resend: ${error.message}`);
      return { id: data?.id ?? null };
    },
  };
}
