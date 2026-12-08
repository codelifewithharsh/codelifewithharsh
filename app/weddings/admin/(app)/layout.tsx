import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import "@/components/wedding/admin/admin.css";
import { signOut } from "@/lib/wedding/actions/session";
import { isAdmin } from "@/lib/wedding/admin-auth";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";

export const metadata: Metadata = { title: `${WEDDING_PRODUCT.name} admin` };

// Pages and actions check the cookie too: a layout doesn't re-run on every navigation.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/weddings/admin/login");
  return (
    <div className="wd-app">
      <header className="wd-topbar">
        <Link href="/weddings/admin" className="wd-heading">
          {WEDDING_PRODUCT.name}
        </Link>
        <nav className="flex gap-5" aria-label="Admin">
          <Link href="/weddings/admin" className="wd-textlink">Weddings</Link>
          <Link href="/weddings/admin/leads" className="wd-textlink">Enquiries</Link>
        </nav>
        <form action={signOut}>
          <button type="submit" className="wd-textlink">Sign out</button>
        </form>
      </header>
      <main>{children}</main>
    </div>
  );
}
