import Link from "next/link";
import AskButtons from "@/components/AskButtons";
import ChatExample from "@/components/ChatExample";

const live = Boolean(process.env.NEXT_PUBLIC_DESK_WIDGET_KEY);

const questions = [
  "How much does a website cost?",
  "What did Harsh build at PayZapp?",
  "Can he work in Australia without sponsorship?",
];

export default function FrontDesk() {
  return (
    <section aria-labelledby="desk-heading" className="on-dark bg-cobalt text-white">
      <div className="wrap grid items-end gap-12 pt-20 lg:grid-cols-2 lg:gap-16 lg:pt-24">
        <div className="pb-4 lg:pb-24">
          <h2 id="desk-heading" className="display h2">{live ? "Ask this website a question" : "A front desk that answers for you"}</h2>
          <p className="mt-5 max-w-[34em] text-[18px] leading-relaxed">
            I built an AI front desk that answers from a business&apos;s own pages, links to its source, and books calls
            into a calendar. When it doesn&apos;t know, it says so.
            {live && " It runs on this site, so you can try it now."}
          </p>
          {live && (
            <div className="mt-7 max-w-[460px]">
              <AskButtons questions={questions} />
            </div>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/work/ai-front-desk" className="btn btn-line-white">How I built it</Link>
            <Link href="/services#ai-front-desk" className="btn btn-line-white">Get one for your site</Link>
          </div>
        </div>
        <ChatExample />
      </div>
    </section>
  );
}
