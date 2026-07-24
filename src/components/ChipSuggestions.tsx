type ChipSuggestionsProps = {
  chipPool: string[];
  selectedChips: string[];
  onToggleChip: (chipLabel: string) => void;
  isSubmitting: boolean;
};

export function ChipSuggestions({
  chipPool,
  selectedChips,
  onToggleChip,
  isSubmitting,
}: ChipSuggestionsProps) {
  const safeChipPool = chipPool ? chipPool : [];
  const safeSelected = selectedChips ? selectedChips : [];

  if (safeChipPool.length === 0) {
    return null;
  }

  // Sort chipPool so selected chips appear first, followed by unselected chips
  const sortedChips = [...safeChipPool].sort((a, b) => {
    const aSel = safeSelected.some((s) => s.toLowerCase() === a.toLowerCase());
    const bSel = safeSelected.some((s) => s.toLowerCase() === b.toLowerCase());
    if (aSel && !bSel) return -1;
    if (!aSel && bSel) return 1;
    return 0;
  });

  return (
    <div className="mt-[28px] flex max-w-[760px] flex-wrap gap-[10px] items-center">
      {sortedChips.map((chip) => {
        const isSelected = safeSelected.some(
          (sel) => sel.toLowerCase() === chip.toLowerCase(),
        );

        return (
          <button
            key={chip}
            type="button"
            onClick={() => onToggleChip(chip)}
            disabled={isSubmitting}
            className={`h-[38px] rounded-full px-[18px] text-[14px] font-medium transition-all border disabled:cursor-not-allowed disabled:opacity-60 inline-flex items-center gap-1.5 ${
              isSelected
                ? "bg-accent text-white border-accent hover:bg-[#c83484] shadow-[0_5px_16px_rgba(200,52,132,0.2)]"
                : "border-[#dfe3eb] bg-white text-[#344054] hover:border-accent hover:text-accent shadow-[0_5px_16px_rgba(30,41,59,0.04)]"
            }`}
          >
            {isSelected ? <span>✓</span> : null}
            <span>{chip}</span>
          </button>
        );
      })}
    </div>
  );
}
