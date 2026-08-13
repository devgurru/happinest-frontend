import toast, { Toaster } from "react-hot-toast";
import { useEffect, useMemo, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { BriefCard } from "../components/BriefCard";
import { DirectionsView } from "../components/DirectionsView";
import { ChipSuggestions } from "../components/ChipSuggestions";
import { MessageComposer } from "../components/MessageComposer";
import { DevTriageBar } from "../components/DevTriageBar";
import { GuestCountsCard } from "../components/GuestCountsCard";
import { VendorsCard } from "../components/VendorsCard";
import { StageLoadingIndicator } from "../components/StageLoadingIndicator";
import { stageIds, type DirectionOption, type StageId } from "../types/conversation";
import type { useConversationSession } from "../hooks/useConversationSession";
import { isDevelopmentViewEnabled } from "../utils/env";

type ConversationPageProps = {
  session: ReturnType<typeof useConversationSession>;
};

function splitPlannerText(text: string, fallbackTitle: string, fallbackBody: string) {
  const normalized = text ? text.trim() : "";
  if (!normalized) {
    return { title: fallbackTitle, body: fallbackBody };
  }
  const paragraphs = normalized.split(/\n+/);
  if (paragraphs.length > 1) {
    return {
      title: paragraphs[0].trim(),
      body: paragraphs.slice(1).join("\n\n").trim(),
    };
  }
  const match = normalized.match(/^(.+?[.!?])\s+(.+)$/s);
  if (!match) {
    return { title: normalized, body: "" };
  }
  return { title: match[1].trim(), body: match[2].trim() };
}

function getStageFallback(stage: StageId, displayCouple: string) {
  if (stage === stageIds.s3Personality) {
    return {
      eyebrow: "Getting to know you",
      title: "Now tell me what should feel true to both of you.",
      body: "Culture, personality, lifestyle, family, or anything that matters.",
      placeholder: "Warm, modern, family-led, rooted in culture...",
    };
  }
  if (stage === stageIds.s4Vibe) {
    return {
      eyebrow: "Shaping the feeling",
      title: "What should the wedding feel like for guests?",
      body: "Describe the energy, mood, formality, or anything people should sense when they arrive.",
      placeholder: "Elegant but relaxed, high-energy evenings...",
    };
  }
  return {
    eyebrow: "",
    title: `${displayCouple} — congratulations.`,
    body: "I'll ask you a few things to understand your vision. Then I'll put together a complete wedding plan — identity, schedule, budget, vendors — all of it.\n\nLet's start with the basics. Where's the wedding, and roughly when?",
    placeholder: "Delhi, March 2026...",
  };
}

export function ConversationPage({ session }: ConversationPageProps) {
  const { state, submitMessage, activeSelectedChips, fetchLiveMemory } = session;
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [stageChipPool, setStageChipPool] = useState<string[]>([]);
  const [pendingInput, setPendingInput] = useState("");

  const displayCouple = useMemo(() => {
    return state.plannerNotes?.couple ? state.plannerNotes.couple : "Priya & Arjun";
  }, [state.plannerNotes?.couple]);

  const stageFallback = useMemo(
    () => getStageFallback(state.activeStage, displayCouple),
    [displayCouple, state.activeStage],
  );

  const activePlannerText = state.latestMessage?.text ? state.latestMessage.text : state.plannerReply;
  const activePrompt = useMemo(
    () => splitPlannerText(activePlannerText || "", stageFallback.title, stageFallback.body),
    [activePlannerText, stageFallback.body, stageFallback.title],
  );

  // Sync selectedChips & master chipPool when new turn response arrives
  useEffect(() => {
    const initialSelected = activeSelectedChips ? activeSelectedChips : [];
    const suggestions = state.uiHints?.suggestedReplies
      ? state.uiHints.suggestedReplies.map((s) => (typeof s === "string" ? s : (s as any)?.label || ""))
      : [];

    setSelectedChips(initialSelected);

    // Build deduplicated master pool for current stage
    const pool: string[] = [];
    for (const item of [...initialSelected, ...suggestions]) {
      if (item && item.trim() && !pool.some((p) => p.toLowerCase() === item.trim().toLowerCase())) {
        pool.push(item.trim());
      }
    }
    setStageChipPool(pool);
  }, [activeSelectedChips, state.uiHints?.suggestedReplies, state.activeStage]);

  const isDirectionsStage = state.activeStage === stageIds.s6Directions;
  const isGuestsStage = state.activeStage === stageIds.s8Guests;
  const isVendorsStage = state.activeStage === stageIds.s10Vendors;
  const directionOptions = (state.artifactContent?.directionOptions ? state.artifactContent.directionOptions : []) as DirectionOption[];
  const composerPlaceholder = state.uiHints?.composerPlaceholder ? state.uiHints.composerPlaceholder : stageFallback.placeholder;

  function toggleChip(chipLabel: string) {
    if (state.activeStage === stageIds.s2Basics) {
      setSelectedChips((prev) => {
        const exists = prev.some((c) => c.toLowerCase() === chipLabel.toLowerCase());
        return exists ? [] : [chipLabel];
      });
      return;
    }

    const isS3OrS4 = state.activeStage === stageIds.s3Personality || state.activeStage === stageIds.s4Vibe;
    const exists = selectedChips.some((c) => c.toLowerCase() === chipLabel.toLowerCase());

    if (isS3OrS4 && !exists && selectedChips.length >= 3) {
      toast.error("You can select up to 3 options. Please uncheck one to choose another.", {
        id: "max-chips-error",
        duration: 3500,
        position: "top-right",
        style: {
          borderRadius: "12px",
          background: "#1e293b",
          color: "#fff",
          fontSize: "14px",
          fontWeight: "500",
          padding: "12px 16px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
        },
        iconTheme: {
          primary: "#f43f5e",
          secondary: "#fff",
        },
      });
      return;
    }

    setSelectedChips((prev) => {
      if (exists) {
        return prev.filter((c) => c.toLowerCase() !== chipLabel.toLowerCase());
      }
      return [...prev, chipLabel];
    });
  }

  function handleDirectionSelect(directionId: string) {
    if (directionId === "rethink") {
      void handleMessageSubmit("None of these directions work for me, let's try something different");
    } else {
      const direction = directionOptions.find((d) => d.id === directionId);
      if (direction) {
        void handleMessageSubmit(`I'd like to go with ${direction.name}`);
      }
    }
  }

  async function handleMessageSubmit(messageText: string, file?: File) {
    const combinedParts = [...selectedChips];
    if (messageText.trim()) {
      combinedParts.push(messageText.trim());
    }
    const submittedMessage = combinedParts.join(", ");
    setPendingInput(submittedMessage || (file ? file.name : ""));

    try {
      await submitMessage(submittedMessage, file);
    } finally {
      setPendingInput("");
    }
  }

  return (
    <main className="h-screen overflow-hidden bg-[#faf8fc] text-[#1d1d1f]">
      <Toaster position="top-right" />
      <div className="grid h-screen grid-cols-[260px_1fr] overflow-hidden">
        <Sidebar displayCouple={displayCouple} plannerNotes={state.plannerNotes} />

        <section className="relative flex flex-col h-screen overflow-hidden bg-gradient-to-br from-white via-white to-[#fff4fb]">
          <div className="absolute right-[41px] top-[36px] z-20 text-[14px] leading-6 text-[#9aa3b4]">
            Already have an account?{" "}
            <a href="#" className="font-medium text-accent">Sign in</a>
          </div>

          <div className="flex-1 overflow-y-auto w-full">
            <div
              className={`mx-auto flex min-h-full w-full flex-col justify-start md:justify-center pb-[40px] pt-[80px] ${
                isDirectionsStage ? "max-w-[1200px] px-8" : "max-w-[760px] px-4"
              }`}
            >
            <div className="min-h-[270px]">
              <div
                className={`mb-[24px] max-w-[800px] rounded-[14px] border px-[26px] py-[24px] transition-all ${
                  state.latestTriage?.decision === "request_clarification"
                    ? "border-[#f0c7c7] bg-[#fffafa]"
                    : "border-[#e7dfeb] bg-white shadow-[0_24px_70px_rgba(37,25,45,0.075)]"
                }`}
              >
                {state.latestTriage?.decision === "request_clarification" ? (
                  <div className="mb-[12px] text-[12px] font-extrabold uppercase tracking-[0.13em] text-[#a36386]">
                    Clarification Needed
                  </div>
                ) : null}

                {stageFallback.eyebrow ? (
                  <div className="mb-[16px] text-[14px] font-medium text-accent">
                    {stageFallback.eyebrow}
                  </div>
                ) : null}

                <h1 className="text-[22px] font-bold leading-[1.25] tracking-[-0.03em] text-ink">
                  {activePrompt.title}
                </h1>

                {activePrompt.body ? (
                  <div className="mt-[14px] whitespace-pre-line text-[16px] leading-[1.58] text-[#424a5b]">
                    {activePrompt.body}
                  </div>
                ) : null}

                {/* Developer Triage Bar - only visible when VITE_IS_DEVELOPMENT_VIEW_ENABLED=true */}
                {isDevelopmentViewEnabled() && state.latestTriage ? (
                  <DevTriageBar triage={state.latestTriage} />
                ) : null}
              </div>

              <BriefCard
                briefText={state.artifactContent?.briefText}
                briefQuote={state.artifactContent?.briefQuote}
                onShowDirections={() => handleMessageSubmit("show me directions")}
                isSubmitting={state.isSubmitting}
                showDirectionsCta={state.activeStage === stageIds.s5Brief}
              />

              {isDirectionsStage && directionOptions.length > 0 ? (
                <div className="mt-8">
                  <DirectionsView
                    directions={directionOptions}
                    plannerReply={state.plannerReply || ""}
                    couple={displayCouple}
                    occasion={state.plannerNotes?.occasion ? state.plannerNotes.occasion : ""}
                    onSelectDirection={handleDirectionSelect}
                  />
                </div>
              ) : null}

              {isGuestsStage && (state.artifactContent?.events?.length || state.selectedChipsState?.events?.length) ? (
                <div className="mt-8">
                  <GuestCountsCard
                    events={state.artifactContent?.events || state.selectedChipsState?.events || []}
                    guestCounts={state.artifactContent?.guestCounts || {}}
                    onConfirmCounts={(summary) => handleMessageSubmit(summary)}
                    isSubmitting={state.isSubmitting}
                  />
                </div>
              ) : null}

              {isVendorsStage ? (
                <div className="mt-8">
                  <VendorsCard
                    events={state.artifactContent?.events || state.selectedChipsState?.events || []}
                    guestCounts={state.artifactContent?.guestCounts || {}}
                    budget={state.artifactContent?.budget || {}}
                    eventVendorSuggestions={state.artifactContent?.eventVendorSuggestions || {}}
                    vendorPreferences={state.artifactContent?.vendorPreferences || {}}
                    vendorRecommendations={state.artifactContent?.vendorRecommendations || undefined}
                    onConfirmVendors={(summary) => handleMessageSubmit(summary)}
                    isSubmitting={state.isSubmitting}
                  />
                </div>
              ) : null}

              <ChipSuggestions
                chipPool={stageChipPool}
                selectedChips={selectedChips}
                onToggleChip={toggleChip}
                isSubmitting={state.isSubmitting}
              />

              {state.isSubmitting ? (
                <StageLoadingIndicator
                  stage={state.activeStage}
                  couple={displayCouple}
                  pendingInput={pendingInput}
                />
              ) : null}

              {state.errorMessage ? (
                <div className="mt-[24px] flex items-center justify-between rounded-xl border border-[#f5c6cb] bg-[#f8d7da] px-5 py-3 text-[14px] font-medium text-[#721c24]">
                  <span>{state.errorMessage}</span>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="ml-4 rounded bg-[#721c24] px-3 py-1 text-[12px] text-white hover:bg-[#5a161c]"
                  >
                    Retry
                  </button>
                </div>
              ) : null}
            </div>
          </div>
          </div>

          <MessageComposer
            composerPlaceholder={composerPlaceholder}
            selectedChips={selectedChips}
            onToggleChip={toggleChip}
            onSubmit={handleMessageSubmit}
            canSubmit={state.backendStatus === "ready" && !state.isSubmitting}
            isSubmitting={state.isSubmitting}
            onFetchLiveMemory={fetchLiveMemory}
            debugMemoryData={state.liveMemory || { activeStage: state.activeStage, plannerNotes: state.plannerNotes }}
          />
        </section>
      </div>
    </main>
  );
}
