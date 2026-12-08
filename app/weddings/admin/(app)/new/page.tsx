import WeddingForm from "@/components/wedding/admin/WeddingForm";
import { requireAdminPage } from "@/lib/wedding/admin-auth";

export default async function NewWeddingPage() {
  await requireAdminPage();
  return (
    <>
      <h1 className="wd-heading text-4xl mb-2">New wedding</h1>
      <p className="mb-5">It starts as a draft. You&apos;ll add the functions and photos next.</p>
      <section className="wd-card wd-panel">
        <WeddingForm wedding={null} year={new Date().getFullYear()} />
      </section>
    </>
  );
}
