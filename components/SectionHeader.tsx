import { FadeUp } from "@/components/AnimatedSection";

type Props = {
  eyebrow?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  id?: string;
};

export default function SectionHeader({
  eyebrow,
  title,
  sub,
  tone = "dark",
  align = "left",
  id,
}: Props) {
  const dark = tone === "dark";
  return (
    <div className={`mb-12 ${align === "center" ? "text-center mx-auto max-w-[720px]" : "max-w-[760px]"}`}>
      {eyebrow && (
        <FadeUp>
          <p className={`text-[11px] font-semibold tracking-[0.14em] uppercase mb-4 ${dark ? "text-[#2997ff]" : "text-[#0066cc]"}`}>
            {eyebrow}
          </p>
        </FadeUp>
      )}
      <FadeUp delay={0.06}>
        <h2
          id={id}
          className={`text-[34px] md:text-[48px] font-semibold tracking-[-0.022em] leading-[1.08] ${dark ? "text-white" : "text-[#1d1d1f]"}`}
        >
          {title}
        </h2>
      </FadeUp>
      {sub && (
        <FadeUp delay={0.1}>
          <p className={`mt-4 text-[17px] leading-[1.6] ${dark ? "text-white/60" : "text-[#1d1d1f]/60"}`}>{sub}</p>
        </FadeUp>
      )}
    </div>
  );
}
