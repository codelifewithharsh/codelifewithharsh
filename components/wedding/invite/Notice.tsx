import Divider from "../ornaments/Divider";
import Toran from "../ornaments/Toran";

/** Full-page message for invites that can't be shown. */
export default function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-[100svh] flex flex-col text-center">
      <Toran />
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <Divider className="w-[260px]" />
        <h1 className="wd-heading text-4xl mt-8 max-w-[14em]">{title}</h1>
        <p className="mt-4 max-w-[28em]">{children}</p>
      </div>
    </main>
  );
}
