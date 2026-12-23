/** A real exchange with the demo site's assistant, set as text so it stays sharp. */
export default function ChatExample() {
  return (
    <figure className="rise mx-auto w-full max-w-[460px]">
      <div className="rounded-t-[20px] bg-ink px-5 pb-10 pt-5 text-[17px] leading-relaxed sm:px-7">
        <p className="border-b border-white/25 pb-4 font-bold">
          Northgate Learning Studio
          <span className="block text-[15px] font-normal text-white/80">AI assistant, answering from its website</span>
        </p>
        <p className="ml-auto mt-6 w-fit max-w-[85%] rounded-[16px] rounded-br-[4px] bg-periwinkle px-4 py-3 text-ink">
          <span className="sr-only">Visitor: </span>How much is a Year 7 maths class?
        </p>
        <div className="mt-3 max-w-[88%] rounded-[16px] rounded-bl-[4px] bg-white px-4 py-3 text-ink">
          <p><span className="sr-only">Assistant: </span>A Year 7 maths class is $55 per 75-minute class, or $550 for a 10-week term.</p>
          <p className="mt-3 border-t border-line pt-2.5 text-[15px]">
            Source:{" "}
            <a href="https://demo.codelifewithharsh.com" target="_blank" rel="noopener noreferrer" className="link">Fees page</a>
          </p>
        </div>
        <figcaption className="mt-7 text-[15px] text-white/80">A real answer from my demo site. The tutoring studio is fictional.</figcaption>
      </div>
    </figure>
  );
}
