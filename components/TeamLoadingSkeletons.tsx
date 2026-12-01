export function TeamDirectorySkeleton() {
  return (
    <div className="pt-16 sm:pt-20 min-h-screen bg-[#F0F7FF] relative font-sans">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 py-4 animate-pulse">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Left Filter Panel Skeleton */}
          <aside className="hidden lg:flex w-72 lg:w-80 shrink-0 flex-col bg-white border border-[#D4E8F8] rounded-2xl p-5 space-y-5">
            <div className="h-6 w-36 bg-blue-100 rounded-lg" />
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-24 bg-slate-200 rounded" />
                  <div className="h-9 w-full bg-blue-50/80 rounded-xl" />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-6 w-16 bg-blue-50 rounded-lg" />
              ))}
            </div>
          </aside>

          {/* Center Grid Skeleton */}
          <main className="flex-1 w-full min-w-0 space-y-5 pb-16">
            <div className="p-3 rounded-2xl bg-white border border-[#D4E8F8] flex items-center gap-3">
              <div className="lg:hidden w-10 h-10 rounded-xl bg-blue-50 shrink-0" />
              <div className="h-10 flex-1 rounded-xl bg-blue-50/60" />
            </div>

            <div className="h-4 w-44 bg-slate-200 rounded ml-1" />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-[#D4E8F8] p-5 space-y-4"
                >
                  <div className="w-24 h-24 rounded-full bg-blue-100/80 mx-auto" />
                  <div className="space-y-2 text-center">
                    <div className="h-4 w-32 bg-slate-200 rounded mx-auto" />
                    <div className="h-3 w-24 bg-blue-100 rounded mx-auto" />
                  </div>
                  <div className="space-y-2 pt-3 border-t border-[#D4E8F8]/60">
                    <div className="h-3 w-3/4 bg-slate-100 rounded" />
                    <div className="h-3 w-5/6 bg-slate-100 rounded" />
                    <div className="h-3 w-1/2 bg-slate-100 rounded" />
                  </div>
                  <div className="flex gap-1.5 pt-2">
                    <div className="h-5 w-14 bg-blue-50 rounded-md" />
                    <div className="h-5 w-16 bg-blue-50 rounded-md" />
                    <div className="h-5 w-12 bg-blue-50 rounded-md" />
                  </div>
                  <div className="pt-3 border-t border-[#D4E8F8] space-y-2">
                    <div className="h-9 w-full bg-blue-200/70 rounded-xl" />
                    <div className="h-8 w-full bg-slate-100 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </main>

          {/* Right Panel Skeleton */}
          <aside className="w-72 lg:w-80 shrink-0 hidden xl:flex flex-col space-y-5">
            <div className="bg-white border border-[#D4E8F8] rounded-2xl p-5 space-y-4">
              <div className="h-5 w-24 bg-blue-50 rounded-full" />
              <div className="h-36 w-full bg-slate-100 rounded-xl" />
              <div className="h-4 w-3/4 bg-slate-200 rounded" />
              <div className="h-3 w-full bg-slate-100 rounded" />
              <div className="h-9 w-full bg-blue-200/70 rounded-xl" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function CandidateDetailSkeleton() {
  return (
    <div className="min-h-screen pt-20 sm:pt-24 pb-24 relative bg-[#F8FAFC]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
        {/* Top Bar Skeleton */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-3">
          <div className="h-9 w-44 bg-slate-100 rounded-xl" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-16 bg-slate-100 rounded-xl" />
            <div className="h-9 w-16 bg-slate-100 rounded-xl" />
            <div className="h-9 w-24 bg-emerald-100 rounded-xl" />
          </div>
        </div>

        {/* 3-Panel Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Left Panel */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-4">
              <div className="w-full aspect-[4/5] rounded-2xl bg-slate-200" />
              <div className="space-y-2 text-center">
                <div className="h-5 w-36 bg-slate-200 rounded mx-auto" />
                <div className="h-3.5 w-28 bg-blue-100 rounded mx-auto" />
              </div>
              <div className="h-10 w-full bg-blue-200/80 rounded-xl" />
              <div className="h-10 w-full bg-emerald-100 rounded-xl" />
            </div>
          </aside>

          {/* Center Panel */}
          <main className="lg:col-span-6 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-4">
              <div className="h-5 w-32 bg-blue-50 rounded-full" />
              <div className="h-7 w-48 bg-slate-200 rounded" />
              <div className="space-y-2">
                <div className="h-3.5 w-full bg-slate-100 rounded" />
                <div className="h-3.5 w-11/12 bg-slate-100 rounded" />
                <div className="h-3.5 w-4/5 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-4">
              <div className="h-5 w-52 bg-slate-200 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 rounded-2xl bg-slate-100" />
                ))}
              </div>
            </div>
          </main>

          {/* Right Panel */}
          <aside className="lg:col-span-3 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
              <div className="h-5 w-24 bg-blue-50 rounded-full" />
              <div className="h-32 w-full bg-slate-100 rounded-xl" />
              <div className="h-4 w-3/4 bg-slate-200 rounded" />
              <div className="h-9 w-full bg-blue-200/70 rounded-xl" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
