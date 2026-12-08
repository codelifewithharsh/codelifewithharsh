export function Field({ label, hint, wide = false, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`wd-field ${wide ? "wd-wide" : ""}`}>
      <span>{label}</span>
      {hint && <small>{hint}</small>}
      {children}
    </label>
  );
}

export function FormStatus({ error, saved }: { error: string | null; saved: boolean }) {
  if (error) return <p role="alert" className="wd-problem">{error}</p>;
  return <p role="status" className="wd-saved">{saved ? "Saved" : ""}</p>;
}
