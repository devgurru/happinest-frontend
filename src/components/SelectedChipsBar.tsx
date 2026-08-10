type SelectedChipsBarProps = {
  selectedChips: string[];
  onRemoveChip: (chipLabel: string) => void;
};

export function SelectedChipsBar({
  selectedChips,
  onRemoveChip,
}: SelectedChipsBarProps) {
  if (!selectedChips || selectedChips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 px-1 pb-1">
      {/* <span className="text-[12px] font-medium text-[#667085]">
        Selected chips:
      </span>
      {selectedChips.map((chip) => (
        <span
          key={chip}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#fde8f3] px-3 py-1 text-[12px] font-medium text-accent border border-[#f9cbe3]"
        >
          {chip}
          <button
            type="button"
            onClick={() => onRemoveChip(chip)}
            className="ml-0.5 font-bold hover:text-ink"
            aria-label={`Remove ${chip}`}
          >
            ×
          </button>
        </span>
      ))} */}
    </div>
  );
}
