import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Front desk · Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-4">
      <p className="text-xs uppercase tracking-[0.18em] text-white/40">AI front desk</p>
      <h1 className="mt-2 text-2xl font-semibold text-white">Owner dashboard</h1>
      <p className="mt-2 text-sm text-white/60">We&apos;ll email you a sign-in link. Only invited owners can sign in.</p>
      {error && <p className="mt-4 text-sm text-red-400">That sign-in link didn&apos;t work. Please request a new one.</p>}
      <LoginForm />
    </main>
  );
}
