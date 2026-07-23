import type { DirectionOption } from "../types/conversation";

interface DirectionCardProps {
  direction: DirectionOption;
  isTopRecommendation?: boolean;
  onSelect?: (directionId: string) => void;
}

export function DirectionCard({
  direction,
  isTopRecommendation = false,
  onSelect,
}: DirectionCardProps) {
  const colorPalette = direction.profileJson.colorSignals || [];
  const vibeTags = direction.vibeTags || [];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#e5e8ef] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
      {isTopRecommendation && (
        <div className="absolute right-4 top-4 z-10 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-white shadow-lg">
          My Recommendation
        </div>
      )}

      {/* Hero Image */}
      {direction.heroImageUrl && (
        <div className="relative h-[280px] w-full overflow-hidden">
          <img
            src={direction.heroImageUrl}
            alt={direction.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
          {direction.name}
        </h3>

        <p className="mt-3 text-[15px] leading-[1.6] text-[#4a5568]">
          {direction.shortDescription}
        </p>

        {/* Reason Text */}
        <div className="mt-4 rounded-lg bg-[#faf8fb] p-4">
          <p className="text-[13px] italic leading-[1.55] text-[#5f6878]">
            {direction.reasonText}
          </p>
        </div>

        {/* Color Palette */}
        {colorPalette.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8f99aa]">
              Color Palette
            </div>
            <div className="flex gap-2">
              {colorPalette.slice(0, 5).map((color, idx) => (
                <div
                  key={idx}
                  className="h-8 flex-1 rounded-md border border-[#e5e8ef]"
                  style={{
                    backgroundColor: getColorHex(color),
                  }}
                  title={color}
                />
              ))}
            </div>
          </div>
        )}

        {/* Vibe Tags */}
        {vibeTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {vibeTags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#e8d5e5] bg-white px-3 py-1 text-[12px] font-medium text-[#5f6878]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Gallery Preview */}
        {direction.galleryJson && direction.galleryJson.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-2">
            {direction.galleryJson.slice(0, 3).map((imageUrl, idx) => (
              <div
                key={idx}
                className="aspect-square overflow-hidden rounded-lg"
              >
                <img
                  src={imageUrl}
                  alt={`${direction.name} gallery ${idx + 1}`}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-110"
                />
              </div>
            ))}
          </div>
        )}

        {/* CTA Button */}
        <button
          onClick={() => onSelect?.(direction.id)}
          className="mt-6 w-full rounded-lg border-2 border-accent bg-white py-3 text-[15px] font-semibold text-accent transition-all hover:bg-accent hover:text-white"
        >
          Preview {direction.name} →
        </button>
      </div>
    </div>
  );
}

// Helper function to map color names to hex values
function getColorHex(colorName: string): string {
  const colorMap: Record<string, string> = {
    // Golds & Yellows
    gold: "#FFD700",
    marigold: "#FFA500",
    mustard: "#FFDB58",
    ivory: "#FFFFF0",

    // Reds & Pinks
    "deep red": "#8B0000",
    "chinar red": "#C41E3A",

    // Greens
    emerald: "#50C878",
    "pine green": "#01796F",

    // Blues
    "deep blue": "#00008B",

    // Neutrals
    silver: "#C0C0C0",
    grey: "#808080",
    gray: "#808080",
    "walnut brown": "#5C4033",
    rust: "#B7410E",
  };

  const normalized = colorName.toLowerCase().trim();
  return colorMap[normalized] || "#E5E7EB"; // Default gray
}
