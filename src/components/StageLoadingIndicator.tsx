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

  if (isDirections) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
        <div className="mx-4 flex w-full max-w-md flex-col items-center rounded-3xl border border-white/40 bg-white/95 p-8 text-center shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] backdrop-blur-xl animate-in zoom-in-95 duration-300">
          {/* Dual Ring Circular Spinner */}
          <div className="relative flex h-16 w-16 items-center justify-center">
            <div className="absolute h-16 w-16 animate-spin rounded-full border-4 border-accent/20 border-t-accent"></div>
            <div className="h-10 w-10 animate-ping rounded-full bg-accent/20"></div>
            <div className="h-6 w-6 rounded-full bg-accent shadow-lg shadow-accent/40"></div>
          </div>

          <div className="mt-6 text-[12px] font-extrabold uppercase tracking-[0.16em] text-accent">
            Directions & Planning
          </div>

          <h3 className="mt-2 text-[20px] font-bold text-ink">
            {pendingInput ? `Saving direction...` : `Preparing design concepts...`}
          </h3>

          <p className="mt-2 text-[14px] leading-relaxed text-[#64748b]">
            {pendingInput
              ? `Finalizing your chosen aesthetic and setting up the event roadmap for ${couple}.`
              : `Blending your venue, vibe, and personality into custom visual directions.`}
          </p>

          <div className="mt-6 flex items-center gap-2 rounded-full bg-[#faf5f9] px-4 py-1.5 text-[12px] font-semibold text-accent">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent"></span>
            {pendingInput ? `Saving direction` : `Generating concepts`}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 max-w-[760px] animate-in fade-in duration-300">
      {pendingInput ? (
        <div className="mb-4 text-[14px] font-medium text-[#667085]">
          "{pendingInput}"
        </div>
      ) : null}

      {isBrief ? (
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
