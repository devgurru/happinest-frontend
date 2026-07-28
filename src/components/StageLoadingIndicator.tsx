import { stageIds } from "../types/conversation";

type StageLoadingIndicatorProps = {
  stage: string;
  couple: string;
  pendingInput?: string;
};

export function StageLoadingIndicator({
  stage,
  couple,
  pendingInput,
}: StageLoadingIndicatorProps) {
  const isDirections = stage === stageIds.s6Directions;
  const isBrief = stage === stageIds.s5Brief;

  return (
    <div className="mt-8 max-w-[760px] animate-in fade-in duration-300">
      {pendingInput ? (
        <div className="mb-4 text-[14px] font-medium text-[#667085]">
          "{pendingInput}"
        </div>
      ) : null}

      {isDirections ? (
        <div className="rounded-2xl border border-[#e8d5e5] bg-gradient-to-r from-white via-[#faf5f9] to-white p-6 shadow-[0_8px_30px_rgba(200,52,132,0.06)]">
          <div className="flex items-center gap-3">
            <div className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent"></span>
            </div>
            <span className="text-[14px] font-extrabold uppercase tracking-[0.14em] text-accent">
              Concept Generation
            </span>
          </div>

          <h3 className="mt-3 text-[18px] font-bold text-ink">
            Curating 3 distinct design concepts for {couple}...
          </h3>
          <p className="mt-1 text-[14px] text-[#64748b]">
            Blending your venue, vibe, and personality into custom visual directions.
          </p>

          {/* Skeleton Concept Cards Grid */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((card) => (
              <div
                key={card}
                className="relative overflow-hidden rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
              >
                <div className="h-28 w-full rounded-lg bg-gradient-to-r from-[#f1f5f9] via-[#e2e8f0] to-[#f1f5f9] animate-pulse"></div>
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-200 animate-pulse"></div>
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      ) : isBrief ? (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"></div>
            <span className="text-[14px] font-extrabold uppercase tracking-[0.14em] text-accent">
              Vision Synthesis
            </span>
          </div>
          <h3 className="mt-2 text-[17px] font-bold text-ink">
            Synthesizing your Wedding Vision Brief...
          </h3>
          <p className="mt-1 text-[14px] text-[#64748b]">
            Organizing couple identity, atmosphere, and occasion details into a unified summary.
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-accent"></div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-[#ede8f0] bg-white px-5 py-4 shadow-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"></div>
          <div className="text-[15px] font-medium text-[#475569]">
            Let me think about that...
          </div>
        </div>
      )}
    </div>
  );
}
