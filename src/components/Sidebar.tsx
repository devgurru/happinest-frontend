import type { PlannerNotesView } from "../types/conversation";

type SidebarProps = {
  displayCouple: string;
  plannerNotes: PlannerNotesView;
};

export function Sidebar({ displayCouple, plannerNotes }: SidebarProps) {
  const coupleText = plannerNotes.couple || displayCouple;
  const { occasion, personality, feeling, brief, direction, plan } = plannerNotes;

  return (
    <aside className="h-screen flex flex-col shrink-0 border-r border-[#e5e8ef] bg-white px-[32px] py-[44px] overflow-hidden">
      <div className="shrink-0">
        <div className="text-[20px] font-semibold tracking-[-0.02em] text-accent">
          happinest
        </div>
        <div className="mt-[8px] text-[13px] italic leading-[1.5] text-[#667085]">
          {coupleText}
          {occasion ? ` · ${occasion}` : ""}
        </div>

        <div className="mt-[24px] h-[4px] w-[203px] rounded-full bg-[#e3e7ee]">
          <div className="h-full w-[44px] rounded-full bg-accent" />
        </div>
      </div>

      <div className="mt-[32px] flex-1 space-y-[22px] overflow-y-auto pr-1">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
            The Couple
          </div>
          <div className="mt-[6px] text-[14px] font-medium italic leading-[1.4] text-[#2f3748]">
            {coupleText}
          </div>
        </div>

        {occasion ? (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
              The Occasion
            </div>
            <div className="mt-[6px] text-[14px] italic leading-[1.4] text-[#2f3748]">
              {occasion}
            </div>
          </div>
        ) : null}

        {personality ? (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
              Personality & Texture
            </div>
            <div className="mt-[6px] text-[14px] italic leading-[1.4] text-[#2f3748]">
              {personality}
            </div>
          </div>
        ) : null}

        {feeling ? (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
              The Feeling
            </div>
            <div className="mt-[6px] text-[14px] italic leading-[1.4] text-[#2f3748]">
              {feeling}
            </div>
          </div>
        ) : null}

        {brief ? (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
              Vision Brief
            </div>
            <div className="mt-[6px] text-[13px] leading-[1.45] text-[#4a5568] line-clamp-4 italic">
              "{brief}"
            </div>
          </div>
        ) : null}

        {direction ? (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
              The Direction
            </div>
            <div className="mt-[6px] text-[14px] italic leading-[1.4] text-[#2f3748]">
              {direction}
            </div>
          </div>
        ) : null}

        {plan ? (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
              Event Plan
            </div>
            <div className="mt-[6px] text-[14px] italic leading-[1.4] text-[#2f3748]">
              {plan}
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
