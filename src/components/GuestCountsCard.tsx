import { useState, useEffect } from "react";

type GuestCountsCardProps = {
  events: string[];
  guestCounts: Record<string, number>;
  onConfirmCounts: (countsSummary: string) => void;
  isSubmitting: boolean;
};

export function GuestCountsCard({
  events,
  guestCounts,
  onConfirmCounts,
  isSubmitting,
}: GuestCountsCardProps) {
  const [localCounts, setLocalCounts] = useState<Record<string, string>>({});

  useEffect(() => {
    const initialMap: Record<string, string> = {};
    for (const ev of events) {
      const val = guestCounts[ev];
      initialMap[ev] = val !== undefined && val !== null ? String(val) : "";
    }
    setLocalCounts(initialMap);
  }, [events, guestCounts]);

  function handleCountChange(event: string, value: string) {
    const numeric = value.replace(/[^0-9]/g, "");
    setLocalCounts((prev) => ({
      ...prev,
      [event]: numeric,
    }));
  }

  function handleSubmit() {
    const filledParts: string[] = [];
    for (const ev of events) {
      const val = (localCounts[ev] ?? (guestCounts[ev] !== undefined ? String(guestCounts[ev]) : "")).trim();
      if (val) {
        filledParts.push(`${ev}: ${val}`);
      }
    }
    if (filledParts.length > 0) {
      onConfirmCounts(filledParts.join(", "));
    }
  }

  if (!events || events.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 max-w-[800px] rounded-[16px] border border-[#e7dfeb] bg-white p-6 shadow-[0_20px_60px_rgba(37,25,45,0.06)]">
      <div className="mb-2 text-[13px] font-medium text-[#9a7b8d]">
        {events.join(" · ")}
      </div>

      <h2 className="mb-5 text-[20px] font-bold text-ink">
        Enter guest counts for your confirmed events.
      </h2>

      <div className="flex flex-col gap-3">
        {events.map((ev) => {
          const rawVal = localCounts[ev] ?? (guestCounts[ev] !== undefined && guestCounts[ev] !== null ? String(guestCounts[ev]) : "");
          return (
            <div
              key={ev}
              className="flex items-center justify-between rounded-xl border border-[#f0e6ee] bg-[#fffafd] px-4 py-3"
            >
              <span className="text-[15px] font-medium text-[#2c3340]">{ev}</span>
              <div className="flex items-center gap-1">
                <span className="text-[14px] text-[#9a7b8d]">~</span>
                <input
                  type="text"
                  value={rawVal}
                  onChange={(e) => handleCountChange(ev, e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Count"
                  className="w-[100px] rounded-lg border border-[#eadde7] bg-white px-3 py-1.5 text-right text-[15px] font-semibold text-[#2c3340] outline-none focus:border-accent"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="rounded-xl bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-all hover:bg-[#c83484] disabled:opacity-50"
        >
          Confirm guest counts &rarr;
        </button>
      </div>
    </div>
  );
}
