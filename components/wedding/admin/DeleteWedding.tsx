"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteWedding } from "@/lib/wedding/actions/admin";
import { Field, FormStatus } from "./Field";
import { useAction } from "./useAction";

export default function DeleteWedding({ weddingId, slug }: { weddingId: string; slug: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const { run, pending, error } = useAction();
  return (
    <details className="wd-more">
      <summary>Delete this wedding and all guest data</summary>
      <form
        className="mt-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => deleteWedding(weddingId, text), () => router.replace("/weddings/admin"));
        }}
      >
        <p className="mb-4">This permanently deletes the functions, guests, replies and photos. Every invitation link stops working. It can&apos;t be undone.</p>
        <Field label={`Type ${slug} to confirm`}>
          <input className="wd-control" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        </Field>
        <div className="wd-form-foot">
          <button type="submit" className="wd-btn wd-btn-primary wd-btn-small" disabled={pending || text !== slug}>
            {pending ? "Deleting…" : "Delete wedding"}
          </button>
          <FormStatus error={error} saved={false} />
        </div>
      </form>
    </details>
  );
}
