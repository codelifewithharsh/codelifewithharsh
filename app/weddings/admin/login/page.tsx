import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "@/components/wedding/admin/admin.css";
import LoginForm from "@/components/wedding/admin/LoginForm";
import Divider from "@/components/wedding/ornaments/Divider";
import { isAdmin } from "@/lib/wedding/admin-auth";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";

export const metadata: Metadata = { title: `Sign in | ${WEDDING_PRODUCT.name}` };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/weddings/admin");
  return (
    <main className="min-h-[100svh] flex items-center justify-center px-5 py-10">
      <div className="wd-card w-full max-w-[400px] p-7">
        <Divider className="w-[220px] mx-auto" />
        <h1 className="wd-heading text-4xl text-center mt-4 mb-6">{WEDDING_PRODUCT.name} admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
