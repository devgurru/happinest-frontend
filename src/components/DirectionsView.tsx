import { useState } from "react";
import type { DirectionOption } from "../types/conversation";
import { DirectionCard } from "./DirectionCard";

interface DirectionsViewProps {
  directions: DirectionOption[];
  plannerReply: string;
  couple: string;
  occasion: string;
  onSelectDirection?: (directionId: string) => void;
}

export function DirectionsView({
  directions,
  plannerReply,
  couple,
  occasion,
  onSelectDirection,
}: DirectionsViewProps) {
  const [selectedDirectionId, setSelectedDirectionId] = useState<string | null>(
    null,
  );

  const handleSelectDirection = (directionId: string) => {
    setSelectedDirectionId(directionId);
    onSelectDirection?.(directionId);
  };

  if (!directions || directions.length === 0) {
    return null;
  }

  const topRecommendation = directions[0];
  const otherDirections = directions.slice(1);

  return (
    <div className="w-full">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
          Here are three directions built from your brief.
        </h1>
        <p className="mt-4 text-[17px] leading-[1.6] text-[#4a5568]">
          {plannerReply}
        </p>
      </div>

      {/* Your Names & Details */}
      <div className="mb-8 rounded-xl border border-[#e8d5e5] bg-gradient-to-br from-white to-[#fff8fc] p-6">
        <div className="text-[13px] font-semibold uppercase tracking-[0.15em] text-[#8f99aa]">
          Your Names in this Direction
        </div>
        <div className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-ink">
          {couple}
        </div>
        <div className="mt-1 text-[15px] italic text-[#667085]">{occasion}</div>
      </div>

      {/* Top Recommendation */}
      <div className="mb-6">
        <DirectionCard
          direction={topRecommendation}
          isTopRecommendation={true}
          onSelect={handleSelectDirection}
        />
      </div>

      {/* Other Directions */}
      {otherDirections.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          {otherDirections.map((direction) => (
            <DirectionCard
              key={direction.id}
              direction={direction}
              onSelect={handleSelectDirection}
            />
          ))}
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="mt-8 flex flex-wrap gap-3">
        {directions.map((dir) => (
          <button
            key={dir.id}
            onClick={() => handleSelectDirection(dir.id)}
            className={`rounded-full px-5 py-2.5 text-[14px] font-medium transition-all ${
              selectedDirectionId === dir.id
                ? "bg-accent text-white shadow-md"
                : "border border-[#dfe3eb] bg-white text-[#344054] hover:border-accent hover:text-accent"
            }`}
          >
            {dir.name}
          </button>
        ))}
        <button
          onClick={() => handleSelectDirection("rethink")}
          className="rounded-full border border-[#dfe3eb] bg-white px-5 py-2.5 text-[14px] font-medium text-[#667085] transition-all hover:border-[#8f99aa] hover:text-ink"
        >
          None of these — let's rethink
        </button>
      </div>
    </div>
  );
}
