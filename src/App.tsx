import { FormEvent, useMemo, useRef, useState } from "react";
import { useConversationSession } from "./hooks/useConversationSession";
import { stageIds } from "./types/conversation";
import { DirectionsView } from "./components/DirectionsView";

function SendIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12.5L19 5L12.5 19L10.8 13.7L5 12.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M11 13L19 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 14.5C13.7 14.5 15 13.2 15 11.5V6.5C15 4.8 13.7 3.5 12 3.5C10.3 3.5 9 4.8 9 6.5V11.5C9 13.2 10.3 14.5 12 14.5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M6.5 11.5C6.5 14.6 8.9 17 12 17C15.1 17 17.5 14.6 17.5 11.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 17V20.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="5"
        width="16"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 15L10.6 12.4L13 14.8L14.5 13.3L18 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="1.3" fill="currentColor" />
    </svg>
  );
}

function splitPlannerText(
  text: string,
  fallbackTitle: string,
  fallbackBody: string,
) {
  const normalized = text.trim();

  if (!normalized) {
    return {
      title: fallbackTitle,
      body: fallbackBody,
    };
  }

  const paragraphs = normalized.split(/\n+/);
  if (paragraphs.length > 1) {
    return {
      title: paragraphs[0].trim(),
      body: paragraphs.slice(1).join("\n\n").trim(),
    };
  }

  const firstSentenceMatch = normalized.match(/^(.+?[.!?])\s+(.+)$/s);
  if (!firstSentenceMatch) {
    return {
      title: normalized,
      body: "",
    };
  }

  return {
    title: firstSentenceMatch[1].trim(),
    body: firstSentenceMatch[2].trim(),
  };
}

function getStageFallback(stage: string, displayCouple: string) {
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

export default function App() {
  const { state, startSession, submitMessage } = useConversationSession();
  const [primaryName, setPrimaryName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [basicsMessage, setBasicsMessage] = useState("");
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pendingPlannerInput, setPendingPlannerInput] = useState("");
  const referenceInputRef = useRef<HTMLInputElement | null>(null);

  const isNamesStage = state.activeStage === stageIds.s1Names;
  const isConversationStage = !isNamesStage;

  const displayCouple = useMemo(() => {
    const first = primaryName.trim();
    const second = partnerName.trim();
    if (first && second) return `${first} & ${second}`;
    return state.plannerNotes.couple || "Priya & Arjun";
  }, [partnerName, primaryName, state.plannerNotes.couple]);

  const canSubmitNames =
    primaryName.trim().length > 0 &&
    partnerName.trim().length > 0 &&
    state.backendStatus === "ready" &&
    !state.isSubmitting;

  const canSubmitBasics =
    (basicsMessage.trim().length > 0 ||
      selectedChips.length > 0 ||
      Boolean(selectedFile)) &&
    state.backendStatus === "ready" &&
    !state.isSubmitting;

  const helperText = useMemo(() => {
    if (state.errorMessage) return state.errorMessage;
    if (state.backendStatus === "checking")
      return "Connecting to your planner...";
    if (state.backendStatus === "unavailable") {
      return "The planner service is not available yet. Start the backend and database to continue.";
    }
    if (state.plannerReply) return state.plannerReply;
    return "Your names personalise everything from here.";
  }, [state.backendStatus, state.errorMessage, state.plannerReply]);

  const stageFallback = useMemo(
    () => getStageFallback(state.activeStage, displayCouple),
    [displayCouple, state.activeStage],
  );

  const activePlannerText = state.latestMessage?.text ?? state.plannerReply;
  const activePrompt = useMemo(
    () =>
      splitPlannerText(
        activePlannerText,
        stageFallback.title,
        stageFallback.body,
      ),
    [activePlannerText, stageFallback.body, stageFallback.title],
  );

  const composerPlaceholder =
    state.uiHints.composerPlaceholder || stageFallback.placeholder;
  const suggestionReplies = state.uiHints.suggestedReplies ?? [];
  const plannerWaitMessage =
    state.activeStage === stageIds.s5Brief
      ? "Let me pull this together..."
      : "Let me think about that...";

  const sidebarOccasion = state.plannerNotes.occasion;
  const sidebarFeeling = state.plannerNotes.feeling;
  const sidebarDirection = state.plannerNotes.direction;

  // Check if we're on S6 and have direction options
  const isDirectionsStage = state.activeStage === stageIds.s6Directions;
  const directionOptions = state.artifactContent?.directionOptions || [];

  function toggleChip(chip: string) {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  }

  function handleDirectionSelect(directionId: string) {
    if (directionId === "rethink") {
      setBasicsMessage(
        "None of these directions work for me, let's try something different",
      );
    } else {
      const direction = directionOptions.find((d) => d.id === directionId);
      if (direction) {
        // Send the selection as a message
        setBasicsMessage(`I'd like to go with ${direction.name}`);
      }
    }
  }

  async function handleNamesSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitNames) return;
    await startSession(primaryName.trim(), partnerName.trim());
  }

  async function handleBasicsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitBasics) return;

    const trimmedInput = basicsMessage.trim();
    const combinedParts = [...selectedChips];
    if (trimmedInput) {
      combinedParts.push(trimmedInput);
    }
    const submittedMessage = combinedParts.join(", ");
    const fileToUpload = selectedFile;

    setBasicsMessage("");
    setSelectedChips([]);
    setSelectedFile(null);
    if (referenceInputRef.current) {
      referenceInputRef.current.value = "";
    }
    setPendingPlannerInput(
      submittedMessage || (fileToUpload ? fileToUpload.name : ""),
    );

    try {
      await submitMessage(submittedMessage, fileToUpload || undefined);
    } finally {
      setPendingPlannerInput("");
    }
  }

  if (isConversationStage) {
    return (
      <main className="min-h-screen bg-[#fffafd] text-ink">
        <div className="grid min-h-screen grid-cols-[260px_1fr]">
          <aside className="relative min-h-screen border-r border-[#e5e8ef] bg-white px-[32px] py-[54px]">
            <div className="text-[20px] font-semibold tracking-[-0.02em] text-accent">
              happinest
            </div>
            <div className="mt-[11px] text-[13px] italic leading-[1.5] text-[#667085]">
              {displayCouple}
              {sidebarOccasion ? ` · ${sidebarOccasion}` : ""}
            </div>
            <div className="mt-[41px] h-[4px] w-[203px] rounded-full bg-[#e3e7ee]">
              <div className="h-full w-[44px] rounded-full bg-accent" />
            </div>

            <div className="mt-[40px] space-y-[26px]">
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
                  The Couple
                </div>
                <div className="mt-[9px] text-[14px] italic leading-[1.5] text-[#2f3748]">
                  {displayCouple}
                </div>
              </div>

              {sidebarOccasion ? (
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
                    The Occasion
                  </div>
                  <div className="mt-[9px] text-[14px] italic leading-[1.5] text-[#2f3748]">
                    {sidebarOccasion}
                  </div>
                </div>
              ) : null}

              {sidebarFeeling ? (
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
                    The Feeling
                  </div>
                  <div className="mt-[9px] text-[14px] italic leading-[1.5] text-[#2f3748]">
                    {sidebarFeeling}
                  </div>
                </div>
              ) : null}

              {sidebarDirection ? (
                <div>
                  <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5f6878]">
                    The Direction
                  </div>
                  <div className="mt-[9px] text-[14px] italic leading-[1.5] text-[#2f3748]">
                    {sidebarDirection}
                  </div>
                </div>
              ) : null}
            </div>

            <button className="absolute bottom-[36px] left-[32px] text-[12px] italic tracking-[0.01em] text-[#7f8898] hover:text-accent">
              What is a wedding brief?
            </button>
          </aside>

          <section className="relative min-h-screen overflow-y-auto bg-gradient-to-br from-white via-white to-[#fff4fb]">
            <div className="absolute right-[41px] top-[36px] text-[14px] leading-6 text-[#9aa3b4]">
              Already have an account?{" "}
              <a href="#" className="font-medium text-accent">
                Sign in
              </a>
            </div>

            <div
              className={`mx-auto flex min-h-screen w-full flex-col justify-center pb-[160px] pt-[96px] ${
                isDirectionsStage ? "max-w-[1200px] px-8" : "max-w-[760px]"
              }`}
            >
              <div className="min-h-[270px]">
                {stageFallback.eyebrow ? (
                  <div className="mb-[25px] text-[16px] font-medium text-accent">
                    {stageFallback.eyebrow}
                  </div>
                ) : null}

                <h1 className="max-w-[720px] text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                  {activePrompt.title}
                </h1>

                {activePrompt.body ? (
                  <div className="mt-[18px] max-w-[720px] whitespace-pre-line text-[18px] leading-[1.55] text-[#3f4658]">
                    {activePrompt.body}
                  </div>
                ) : null}

                {state.artifactContent?.briefText ? (
                  <div className="mt-8 max-w-[720px] rounded-2xl border border-[#e8d5e5] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <div className="text-[12px] font-bold uppercase tracking-[0.15em] text-accent">
                      Wedding Vision Brief
                    </div>
                    {state.artifactContent.briefQuote ? (
                      <blockquote className="mt-3 text-[16px] italic leading-[1.6] text-[#4a5568] border-l-2 border-accent pl-4 font-serif">
                        "{String(state.artifactContent.briefQuote)}"
                      </blockquote>
                    ) : null}
                    <div className="mt-4 whitespace-pre-line text-[15px] leading-[1.65] text-[#2d3748]">
                      {String(state.artifactContent.briefText)}
                    </div>
                  </div>
                ) : null}

                {/* Directions View for S6 Stage */}
                {isDirectionsStage && directionOptions.length > 0 ? (
                  <div className="mt-8">
                    <DirectionsView
                      directions={directionOptions}
                      plannerReply={state.plannerReply || ""}
                      couple={displayCouple || ""}
                      occasion={sidebarOccasion || ""}
                      onSelectDirection={handleDirectionSelect}
                    />
                  </div>
                ) : null}

                {/* Show me directions CTA on S5 */}
                {state.activeStage === stageIds.s5Brief &&
                state.artifactContent?.briefText &&
                !state.isSubmitting &&
                !isDirectionsStage ? (
                  <div className="mt-8 max-w-[720px]">
                    <button
                      onClick={() => {
                        const message = "show me directions";
                        setBasicsMessage(message);
                        submitMessage(message).catch((err) => {
                          console.error("Failed to request directions:", err);
                        });
                      }}
                      disabled={state.isSubmitting}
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

                {suggestionReplies.length > 0 ? (
                  <div className="mt-[28px] flex max-w-[760px] flex-wrap gap-[12px]">
                    {suggestionReplies.map((reply) => {
                      const isSelected = selectedChips.includes(reply);
                      return (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => toggleChip(reply)}
                          disabled={state.isSubmitting}
                          className={`h-[38px] rounded-full px-[18px] text-[14px] font-medium transition-all shadow-[0_5px_16px_rgba(30,41,59,0.04)] disabled:cursor-not-allowed disabled:opacity-60 ${
                            isSelected
                              ? "bg-accent text-white border border-accent"
                              : "border border-[#dfe3eb] bg-white text-[#344054] hover:border-accent hover:text-accent"
                          }`}
                        >
                          {isSelected ? `✓ ${reply}` : reply}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {state.isSubmitting && pendingPlannerInput ? (
                  <div className="mt-[36px] max-w-[720px]">
                    <div className="text-[14px] font-medium leading-[1.45] tracking-[-0.01em] text-[#667085]">
                      {pendingPlannerInput}
                    </div>
                    <div className="mt-[12px] text-[15px] italic leading-[1.45] text-[#98a1b2]">
                      {plannerWaitMessage}
                    </div>
                  </div>
                ) : null}

                {state.errorMessage ? (
                  <div className="mt-[24px] text-[15px] leading-7 text-[#c14f6a]">
                    {state.errorMessage}
                  </div>
                ) : null}
              </div>
            </div>

            <form
              onSubmit={handleBasicsSubmit}
              className="absolute bottom-0 left-0 right-0 border-t border-[#e4e7ee] bg-white/90 px-[40px] py-[16px] backdrop-blur"
            >
              <div className="mx-auto flex max-w-[760px] flex-col gap-[8px]">
                {selectedChips.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 px-1">
                    <span className="text-[12px] font-medium text-[#667085]">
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
                          onClick={() => toggleChip(chip)}
                          className="ml-0.5 font-bold hover:text-ink"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="flex items-center gap-[16px]">
                  <div className="relative min-w-0 flex-1">
                    <input
                      value={basicsMessage}
                      onChange={(event) => setBasicsMessage(event.target.value)}
                      placeholder={composerPlaceholder}
                      className="h-[56px] w-full rounded-[11px] border border-[#dfe3eb] bg-white py-0 pl-[16px] pr-[86px] text-[15px] text-ink outline-none placeholder:text-[#a9b1c0] focus:border-accent"
                    />
                    <input
                      ref={referenceInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          setSelectedFile(file);
                          setBasicsMessage((current) =>
                            current
                              ? `${current} · Reference: ${file.name}`
                              : `Reference: ${file.name}`,
                          );
                        }
                      }}
                    />
                    <div className="absolute right-[18px] top-1/2 flex -translate-y-1/2 items-center gap-[18px] text-[#8f99aa]">
                      <button
                        type="button"
                        aria-label="Voice input"
                        onClick={() =>
                          window.alert("Voice input will be added next.")
                        }
                        className="flex h-[24px] w-[22px] items-center justify-center hover:text-accent"
                      >
                        <MicIcon />
                      </button>
                      <button
                        type="button"
                        aria-label="Upload reference"
                        onClick={() => referenceInputRef.current?.click()}
                        className="flex h-[24px] w-[22px] items-center justify-center hover:text-accent"
                      >
                        <ImageIcon />
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={!canSubmitBasics}
                    className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[10px] bg-accent text-white disabled:bg-[#ef9dc5]"
                    aria-label="Send"
                  >
                    <SendIcon />
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-ink">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[40.3%_59.7%]">
        <section className="relative flex min-h-screen overflow-hidden border-b border-border px-8 py-8 sm:px-12 lg:px-16 lg:border-b-0 lg:border-r">
          <div className="flex min-h-full w-full flex-col">
            <div className="pt-4">
              <span className="text-[17px] font-semibold tracking-[-0.01em] text-accent">
                happinest
              </span>
            </div>

            <div className="flex flex-1 items-center">
              <div className="max-w-[370px]">
                <h1 className="text-[48px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink sm:text-[56px]">
                  Who's getting married?
                </h1>
                <p className="mt-6 text-[18px] leading-8 text-muted">
                  Start with your names - everything else follows.
                </p>
              </div>
            </div>

            <p className="pb-4 text-[15px] text-[#b0b7c7]">
              Join 2,400+ couples building their dream celebrations
            </p>
          </div>
        </section>

        <section className="relative flex min-h-screen px-8 py-8 sm:px-12 lg:px-16 xl:px-20">
          <div className="flex min-h-full w-full flex-col">
            <div className="flex justify-end pt-1">
              <p className="text-[15px] leading-6 text-[#a3acbc]">
                Already have an account?{" "}
                <a href="#" className="font-medium text-accent">
                  Sign in
                </a>
              </p>
            </div>

            <div className="flex flex-1 items-center justify-center">
              <div className="w-full max-w-[444px] pb-20 xl:-translate-y-4">
                <div>
                  <h2 className="text-[25px] font-semibold tracking-[-0.02em] text-ink">
                    Tell us your names
                  </h2>
                  <p className="mt-4 text-[17px] leading-8 text-muted">
                    We'll use these to personalise every part of your
                    experience.
                  </p>
                </div>

                <form className="mt-10" onSubmit={handleNamesSubmit}>
                  <div>
                    <label
                      htmlFor="primary-name"
                      className="block text-[14px] font-medium text-ink"
                    >
                      Groom name
                    </label>
                    <input
                      id="primary-name"
                      value={primaryName}
                      onChange={(event) => setPrimaryName(event.target.value)}
                      placeholder="e.g. Arjun"
                      autoComplete="given-name"
                      className="mt-3 h-[54px] w-full rounded-[12px] border border-[#ef4d9a] px-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:ring-0"
                    />
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="partner-name"
                      className="block text-[14px] font-medium text-ink"
                    >
                      Bride name
                    </label>
                    <input
                      id="partner-name"
                      value={partnerName}
                      onChange={(event) => setPartnerName(event.target.value)}
                      placeholder="e.g. Priya"
                      autoComplete="additional-name"
                      className="mt-3 h-[54px] w-full rounded-[12px] border border-border px-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:border-[#ef4d9a] focus:ring-0"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!canSubmitNames}
                    className="mt-11 flex h-[50px] w-full items-center justify-center rounded-[10px] bg-accent px-6 text-[17px] font-semibold text-white transition hover:bg-[#c83484] disabled:cursor-not-allowed disabled:bg-[#ef9dc5]"
                  >
                    {state.backendStatus === "checking"
                      ? "Connecting..."
                      : state.isSubmitting
                        ? "Working..."
                        : "This is us ->"}
                  </button>

                  <p
                    className={`mt-5 text-[15px] leading-7 ${state.errorMessage ? "text-[#c14f6a]" : "text-[#b0b7c7]"}`}
                  >
                    {helperText}
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
