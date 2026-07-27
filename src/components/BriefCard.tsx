type BriefCardProps = {
  briefText?: string;
  briefQuote?: string;
  streamedBriefText?: string;
  streamedBriefQuote?: string;
  onShowDirections: () => void;
  isSubmitting: boolean;
  showDirectionsCta: boolean;
};

export function BriefCard({
  briefText,
  briefQuote,
  streamedBriefText,
  streamedBriefQuote,
  onShowDirections,
  isSubmitting,
  showDirectionsCta,
}: BriefCardProps) {
  const textToDisplay = streamedBriefText !== undefined ? streamedBriefText : briefText;
  const quoteToDisplay = streamedBriefQuote !== undefined ? streamedBriefQuote : briefQuote;

  if (!briefText && !showDirectionsCta) {
    return null;
  }

  return (
    <div className="mt-8 max-w-[720px]">
      {briefText || textToDisplay || quoteToDisplay ? (
        <div className="rounded-2xl border border-[#e8d5e5] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all">
          <div className="text-[12px] font-bold uppercase tracking-[0.15em] text-accent">
            Wedding Vision Brief
          </div>
          {quoteToDisplay ? (
            <blockquote className="mt-3 text-[16px] italic leading-[1.6] text-[#4a5568] border-l-2 border-accent pl-4 font-serif">
              "{quoteToDisplay}"
            </blockquote>
          ) : null}
          {textToDisplay ? (
            <div className="mt-4 whitespace-pre-line text-[15px] leading-[1.65] text-[#2d3748]">
              {textToDisplay}
            </div>
          ) : null}
        </div>
      ) : null}

      {showDirectionsCta ? (
        <div className="mt-8">
          <button
            type="button"
            onClick={onShowDirections}
            disabled={isSubmitting}
            className="group inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-[16px] font-semibold text-white transition-all hover:bg-[#c83484] shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Show me directions
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="translate-x-0 transition-transform group-hover:translate-x-1"
            >
              <path
                d="M6 12L10 8L6 4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="mt-3 text-[14px] italic text-[#98a1b2]">
            Or just tell me what to adjust.
          </div>
        </div>
      ) : null}
    </div>
  );
}
