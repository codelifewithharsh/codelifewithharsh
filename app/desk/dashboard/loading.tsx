import { Bone, LoadingRegion } from "../_components/Skeleton";

// Shown instantly while the dashboard's data loads. Mirrors the real layout
// (header, six stat tiles, list sections) so nothing jumps when it arrives.

function ListSkeleton({ rows, titleWidth }: { rows: number; titleWidth: string }) {
  return (
    <section className="mt-10">
      <Bone className={`h-3.5 ${titleWidth}`} />
      <div className="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-4 py-3.5">
            <Bone className={`h-3.5 ${i % 2 ? "w-1/2" : "w-2/3"}`} />
            <Bone className="h-3 w-20 shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardLoading() {
  return (
    <LoadingRegion label="Loading dashboard…" className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Bone className="h-3 w-24" />
          <Bone className="mt-2.5 h-7 w-56" />
        </div>
        <div className="flex items-center gap-3">
          <Bone className="h-9 w-56 rounded-xl" />
          <Bone className="h-4 w-24" />
        </div>
      </header>

      <Bone className="mt-6 h-3 w-20" />
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Bone className="h-7 w-10" />
            <Bone className="mt-2 h-3 w-20" />
          </div>
        ))}
      </div>

      <ListSkeleton rows={4} titleWidth="w-72" />
      <ListSkeleton rows={3} titleWidth="w-24" />
      <ListSkeleton rows={5} titleWidth="w-44" />
    </LoadingRegion>
  );
}
