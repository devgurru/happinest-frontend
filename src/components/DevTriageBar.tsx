import type { DevTriageInfo } from "../types/conversation";

type DevTriageBarProps = {
  triage: DevTriageInfo;
};

export function DevTriageBar({ triage }: DevTriageBarProps) {
  const tags: [string, string][] = [
    ["Stage", triage.stage || "s2_basics"],
    ["Decision", triage.decision || "stay"],
    ["Next", triage.next || triage.stage || "s2_basics"],
    ["Memory", triage.memory || "none"],
  ];

  return (
    <div className="mt-4 border-t border-dashed border-[#ead7e4] pt-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tags.map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-[#eadde7] bg-[#fffafd] px-2.5 py-2 text-[11px] leading-snug text-[#4d5565]"
          >
            <b className="block text-[9px] font-bold uppercase tracking-wider text-[#9a7b8d]">
              {label}
            </b>
            <span className="font-mono text-[11px] text-[#2c3340]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
