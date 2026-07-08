import { FormEvent, useMemo, useRef, useState } from "react";
import { useConversationSession } from "./hooks/useConversationSession";
import { stageIds, type PlannerConversationMessage } from "./types/conversation";

function SendIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5L19 5L12.5 19L10.8 13.7L5 12.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M11 13L19 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 14.5C13.7 14.5 15 13.2 15 11.5V6.5C15 4.8 13.7 3.5 12 3.5C10.3 3.5 9 4.8 9 6.5V11.5C9 13.2 10.3 14.5 12 14.5Z" stroke="currentColor" strokeWidth="2" />
      <path d="M6.5 11.5C6.5 14.6 8.9 17 12 17C15.1 17 17.5 14.6 17.5 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 17V20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 15L10.6 12.4L13 14.8L14.5 13.3L18 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="9" r="1.3" fill="currentColor" />
    </svg>
  );
}

type ConversationMessage = PlannerConversationMessage & {
  id: string;
  role: "planner" | "user" | "system";
};

function getConversationPrompt(stage: string) {
  if (stage === stageIds.s3Personality) {
    return "Now tell me what should feel true to both of you — culture, personality, lifestyle, family, or anything that matters.";
  }

  if (stage === stageIds.s4Vibe) {
    return "What should the wedding feel like for guests when they arrive?";
  }

  return "Let's start with the basics. Where's the wedding, and roughly when?";
}

function getConversationPlaceholder(stage: string) {
  if (stage === stageIds.s3Personality) {
    return "Warm, modern, family-led, rooted in culture...";
  }

  if (stage === stageIds.s4Vibe) {
    return "Elegant but relaxed, high-energy evenings...";
  }

  return "Beach destination in winter 2026...";
}

function toPlannerConversationMessage(requestId: string, message: PlannerConversationMessage): ConversationMessage {
  return {
    id: `${message.role}-${requestId}`,
    ...message,
  };
}

function toUserConversationMessage(text: string): ConversationMessage {
  return {
    id: `user-${Date.now()}`,
    role: "user",
    stage: "client_input",
    messageType: "user_reply",
    displayFormat: "plain_user_bubble",
    text,
  };
}

export default function App() {
  const { state, submitMessage } = useConversationSession();
  const [primaryName, setPrimaryName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [basicsMessage, setBasicsMessage] = useState("");
  const [conversationMessages, setConversationMessages] = useState<ConversationMessage[]>([]);
  const referenceInputRef = useRef<HTMLInputElement | null>(null);

  const isNamesStage = state.activeStage === stageIds.s1Names;
  const isBasicsStage = state.activeStage === stageIds.s2Basics;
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
    basicsMessage.trim().length > 0 &&
    state.backendStatus === "ready" &&
    !state.isSubmitting;

  const helperText = useMemo(() => {
    if (state.errorMessage) return state.errorMessage;
    if (state.backendStatus === "checking") return "Connecting to your planner...";
    if (state.backendStatus === "unavailable") {
      return "The planner service is not available yet. Start the backend and database to continue.";
    }
    if (state.plannerReply) return state.plannerReply;
    return "Your names personalise everything from here.";
  }, [state.backendStatus, state.errorMessage, state.plannerReply]);

  const conversationPrompt = useMemo(() => getConversationPrompt(state.activeStage), [state.activeStage]);
  const conversationPlaceholder = useMemo(
    () => state.uiHints.composerPlaceholder ?? getConversationPlaceholder(state.activeStage),
    [state.activeStage, state.uiHints.composerPlaceholder],
  );

  async function handleNamesSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitNames) return;

    const response = await submitMessage(`We're ${primaryName.trim()} and ${partnerName.trim()}.`);
    if (response?.message) {
      setConversationMessages([toPlannerConversationMessage(response.requestId, response.message ?? {
          role: "planner" as const,
          stage: response.stageDecision.stage,
          messageType: "planner_response",
          displayFormat: "planner_fallback_block",
          text: response.plannerReply,
        })]);
    }
  }

  async function handleBasicsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitBasics) return;

    const submittedMessage = basicsMessage.trim();
    setBasicsMessage("");
    setConversationMessages((current) => [...current, toUserConversationMessage(submittedMessage)]);

    const response = await submitMessage(submittedMessage);
    if (response?.message) {
      setConversationMessages((current) => [
        ...current,
        toPlannerConversationMessage(response.requestId, response.message ?? {
          role: "planner" as const,
          stage: response.stageDecision.stage,
          messageType: "planner_response",
          displayFormat: "planner_fallback_block",
          text: response.plannerReply,
        }),
      ]);
    }
  }

  if (isConversationStage) {
    return (
      <main className="min-h-screen bg-[#fffafd] text-ink">
        <div className="grid min-h-screen grid-cols-[260px_1fr]">
          <aside className="relative min-h-screen border-r border-[#e5e8ef] bg-white px-[32px] py-[54px]">
            <div className="text-[20px] font-semibold tracking-[-0.02em] text-accent">happinest</div>
            <div className="mt-[18px] text-[13px] italic leading-[1.5] text-[#8e98aa]">{displayCouple}</div>
            <div className="mt-[48px] h-[4px] w-[203px] rounded-full bg-[#e3e7ee]">
              <div className="h-full w-[22px] rounded-full bg-accent" />
            </div>
            <button className="absolute bottom-[36px] left-[32px] text-[12px] italic tracking-[0.01em] text-[#98a1b2]">
              What is a wedding brief?
            </button>
          </aside>

          <section className="relative flex min-h-screen flex-col items-center overflow-y-auto bg-gradient-to-br from-white via-white to-[#fff4fb]">
            <div className="absolute right-[41px] top-[36px] text-[14px] leading-6 text-[#9aa3b4]">
              Already have an account? <a href="#" className="font-medium text-accent">Sign in</a>
            </div>

            <div className="w-full max-w-[720px] px-[24px] pt-[166px]">
              <h1 className="text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                {displayCouple} — congratulations.
              </h1>
              <p className="mt-[17px] max-w-[690px] text-[18px] leading-[1.55] text-[#3f4658]">
                I'll ask you a few things to understand your vision. Then I'll put together a complete wedding plan — identity, schedule, budget, vendors — all of it.
              </p>
              <p className="mt-[20px] text-[18px] leading-[1.5] text-[#737b8d]">
                {conversationPrompt}
              </p>
            </div>

            <div className="w-full max-w-[720px] space-y-[18px] px-[24px] pb-[120px] pt-[34px]">
              {conversationMessages.map((message) => (
                <div
                  key={message.id}
                  data-message-type={message.messageType}
                  data-display-format={message.displayFormat}
                  className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  {message.role === "planner" ? (
                    <div className="max-w-[580px]">
                      <div className="mb-[7px] text-[12px] font-medium tracking-[-0.01em] text-[#8f98aa]">
                        Happinest Planner
                      </div>
                      <div className="whitespace-pre-line rounded-[18px] rounded-bl-[6px] bg-white px-[18px] py-[14px] text-[15px] leading-[1.55] text-[#4f5868] shadow-[0_8px_24px_rgba(30,41,59,0.08)] ring-1 ring-[#eceff5]">
                        {message.text}
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-[520px] rounded-[18px] rounded-br-[6px] bg-accent px-[18px] py-[14px] text-[15px] leading-[1.55] text-white shadow-[0_8px_24px_rgba(210,54,142,0.16)]">
                      {message.text}
                    </div>
                  )}
                </div>
              ))}

              {state.isSubmitting ? (
                <div className="flex justify-start">
                  <div className="max-w-[320px]">
                    <div className="mb-[7px] text-[12px] font-medium tracking-[-0.01em] text-[#8f98aa]">
                      Happinest Planner
                    </div>
                    <div className="rounded-[18px] rounded-bl-[6px] bg-white px-[18px] py-[14px] text-[15px] leading-[1.55] text-[#8f98aa] shadow-[0_8px_24px_rgba(30,41,59,0.08)] ring-1 ring-[#eceff5]">
                      Reading this...
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <form onSubmit={handleBasicsSubmit} className="sticky bottom-0 mt-auto w-full border-t border-[#e4e7ee] bg-white/90 px-[24px] py-[16px] backdrop-blur">
              <div className="mx-auto flex w-full max-w-[720px] items-center gap-[16px]">
                <div className="relative min-w-0 flex-1">
                  <input
                    value={basicsMessage}
                    onChange={(event) => setBasicsMessage(event.target.value)}
                    placeholder={conversationPlaceholder}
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
                        setBasicsMessage((current) =>
                          current ? `${current} · Reference: ${file.name}` : `Reference: ${file.name}`,
                        );
                      }
                    }}
                  />
                  <div className="absolute right-[18px] top-1/2 flex -translate-y-1/2 items-center gap-[18px] text-[#8f99aa]">
                    <button
                      type="button"
                      aria-label="Voice input"
                      onClick={() => window.alert("Voice input will be added next.")}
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
            </form>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-ink">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[40.3%_59.7%]">
        <section className="relative flex min-h-screen overflow-hidden border-b border-border px-8 py-8 sm:px-12 lg:px-16 xl:border-b-0 xl:border-r">
          <div className="flex min-h-full w-full flex-col">
            <div className="pt-4">
              <span className="text-[17px] font-semibold tracking-[-0.01em] text-accent">happinest</span>
            </div>

            <div className="flex flex-1 items-center">
              <div className="max-w-[370px]">
                <h1 className="text-[48px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink sm:text-[56px]">
                  {isBasicsStage ? "Begin with the basics" : "Who's getting married?"}
                </h1>
                <p className="mt-6 text-[18px] leading-8 text-muted">
                  {isBasicsStage ? "Place and timing first. The rest gets easier from there." : "Start with your names - everything else follows."}
                </p>
              </div>
            </div>

            <p className="pb-4 text-[15px] text-[#b0b7c7]">Join 2,400+ couples building their dream celebrations</p>
          </div>
        </section>

        <section className="relative flex min-h-screen px-8 py-8 sm:px-12 lg:px-16 xl:px-20">
          <div className="flex min-h-full w-full flex-col">
            <div className="flex justify-end pt-1">
              <p className="text-[15px] leading-6 text-[#a3acbc]">
                Already have an account? <a href="#" className="font-medium text-accent">Sign in</a>
              </p>
            </div>

            <div className="flex flex-1 items-center justify-center">
              <div className="w-full max-w-[444px] pb-20 xl:-translate-y-4">
                {isNamesStage ? (
                  <>
                    <div>
                      <h2 className="text-[25px] font-semibold tracking-[-0.02em] text-ink">Tell us your names</h2>
                      <p className="mt-4 text-[17px] leading-8 text-muted">We'll use these to personalise every part of your experience.</p>
                    </div>

                    <form className="mt-10" onSubmit={handleNamesSubmit}>
                      <div>
                        <label htmlFor="primary-name" className="block text-[14px] font-medium text-ink">Your name</label>
                        <input
                          id="primary-name"
                          value={primaryName}
                          onChange={(event) => setPrimaryName(event.target.value)}
                          placeholder="e.g. Priya"
                          autoComplete="given-name"
                          className="mt-3 h-[54px] w-full rounded-[12px] border border-[#ef4d9a] px-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:ring-0"
                        />
                      </div>

                      <div className="mt-6">
                        <label htmlFor="partner-name" className="block text-[14px] font-medium text-ink">Their name</label>
                        <input
                          id="partner-name"
                          value={partnerName}
                          onChange={(event) => setPartnerName(event.target.value)}
                          placeholder="e.g. Arjun"
                          autoComplete="additional-name"
                          className="mt-3 h-[54px] w-full rounded-[12px] border border-border px-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:border-[#ef4d9a] focus:ring-0"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!canSubmitNames}
                        className="mt-11 flex h-[50px] w-full items-center justify-center rounded-[10px] bg-accent px-6 text-[17px] font-semibold text-white transition hover:bg-[#c83484] disabled:cursor-not-allowed disabled:bg-[#ef9dc5]"
                      >
                        {state.backendStatus === "checking" ? "Connecting..." : state.isSubmitting ? "Working..." : "This is us ->"}
                      </button>

                      <p className={`mt-5 text-[15px] leading-7 ${state.errorMessage ? "text-[#c14f6a]" : "text-[#b0b7c7]"}`}>{helperText}</p>
                    </form>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
