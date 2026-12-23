import Link from "next/link";
import { statement } from "@/content/site";

export default function Statement() {
  return (
    <section aria-labelledby="statement-heading" className="bg-surface py-20 lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="statement-heading" className="display h2">What changed after I shipped</h2>
          <p className="lead mt-5 max-w-[26em]">
            At Zeta I built the cards module for PayZapp, HDFC Bank&apos;s payments app, used by more than 10 million
            people. The other projects are my own, apart from one internship.
          </p>
        </div>
        <dl className="border-t-2 border-ink">
          {statement.map((row) => (
            <div key={row.project + row.what} className="flex items-center justify-between gap-6 border-b border-line py-4">
              <dt className="min-w-0">
                <span className="block text-[17px] font-semibold leading-snug">{row.what}</span>
                {row.href ? (
                  <Link href={row.href} className="mt-0.5 inline-block text-[15px] text-ink-2 underline decoration-line decoration-2 underline-offset-4 hover:text-cobalt hover:decoration-cobalt">
                    {row.project}
                  </Link>
                ) : (
                  <span className="mt-0.5 block text-[15px] text-ink-2">{row.project}</span>
                )}
              </dt>
              <dd className="display shrink-0 text-right text-[clamp(1.6rem,1.1rem+2vw,2.6rem)] tabular-nums">
                {row.from && (
                  <span className="mr-2 text-[0.55em] font-semibold tracking-normal text-ink-2">
                    from {row.from} to
                  </span>
                )}
                {row.figure}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
