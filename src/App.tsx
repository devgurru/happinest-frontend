import { FormEvent, useMemo, useState } from "react";
import { useConversationSession } from "./hooks/useConversationSession";
import { stageIds } from "./types/conversation";

export default function App() {
  const { state, submitMessage } = useConversationSession();
  const [primaryName, setPrimaryName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [basicsMessage, setBasicsMessage] = useState("");

  const isNamesStage = state.activeStage === stageIds.s1Names;
  const isBasicsStage = state.activeStage === stageIds.s2Basics;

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
    if (state.errorMessage) {
      return state.errorMessage;
    }

    if (state.backendStatus === "checking") {
      return "Connecting to your planner...";
    }

    if (state.backendStatus === "unavailable") {
      return "The planner service is not available yet. Start the backend and database to continue.";
    }

    if (state.plannerReply) {
      return state.plannerReply;
    }

    return "Your names personalise everything from here.";
  }, [state.backendStatus, state.errorMessage, state.plannerReply]);

  async function handleNamesSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitNames) {
      return;
    }

    await submitMessage(`We're ${primaryName.trim()} and ${partnerName.trim()}.`);
  }

  async function handleBasicsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitBasics) {
      return;
    }

    await submitMessage(basicsMessage.trim());
  }

  return (
    <main className="min-h-screen bg-white text-ink">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[40.3%_59.7%]">
        <section className="relative flex min-h-screen overflow-hidden border-b border-border px-8 py-8 sm:px-12 lg:px-16 xl:border-b-0 xl:border-r">
          <div className="flex min-h-full w-full flex-col">
            <div className="pt-4">
              <span className="text-[17px] font-semibold tracking-[-0.01em] text-accent">
                happinest
              </span>
            </div>

            <div className="flex flex-1 items-center">
              <div className="max-w-[370px]">
                <h1 className="text-[48px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink sm:text-[56px]">
                  {isBasicsStage ? "Begin with the basics" : "Who's getting married?"}
                </h1>
                <p className="mt-6 text-[18px] leading-8 text-muted">
                  {isBasicsStage
                    ? "Place and timing first. The rest gets easier from there."
                    : "Start with your names - everything else follows."}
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
                {isNamesStage ? (
                  <>
                    <div>
                      <h2 className="text-[25px] font-semibold tracking-[-0.02em] text-ink">
                        Tell us your names
                      </h2>
                      <p className="mt-4 text-[17px] leading-8 text-muted">
                        We'll use these to personalise every part of your experience.
                      </p>
                    </div>

                    <form className="mt-10" onSubmit={handleNamesSubmit}>
                      <div>
                        <label htmlFor="primary-name" className="block text-[14px] font-medium text-ink">
                          Your name
                        </label>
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
                        <label htmlFor="partner-name" className="block text-[14px] font-medium text-ink">
                          Their name
                        </label>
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
                        {state.backendStatus === "checking"
                          ? "Connecting..."
                          : state.isSubmitting
                            ? "Working..."
                            : "This is us ->"}
                      </button>

                      <p
                        className={`mt-5 text-[15px] leading-7 ${
                          state.errorMessage ? "text-[#c14f6a]" : "text-[#b0b7c7]"
                        }`}
                      >
                        {helperText}
                      </p>
                    </form>
                  </>
                ) : (
                  <>
                    <div>
                      <h2 className="text-[25px] font-semibold tracking-[-0.02em] text-ink">
                        {state.plannerNotes.couple || "Tell me the essentials"}
                      </h2>
                      <p className="mt-4 text-[17px] leading-8 text-muted">
                        {state.plannerReply ||
                          "Tell me where you're hoping to celebrate, and roughly when."}
                      </p>
                    </div>

                    <form className="mt-10" onSubmit={handleBasicsSubmit}>
                      <label htmlFor="basics-message" className="block text-[14px] font-medium text-ink">
                        Where and when
                      </label>
                      <textarea
                        id="basics-message"
                        value={basicsMessage}
                        onChange={(event) => setBasicsMessage(event.target.value)}
                        placeholder="e.g. We'd love a beach wedding in early 2027."
                        className="mt-3 min-h-[132px] w-full rounded-[12px] border border-border px-4 py-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:border-[#ef4d9a] focus:ring-0"
                      />

                      <button
                        type="submit"
                        disabled={!canSubmitBasics}
                        className="mt-8 flex h-[50px] w-full items-center justify-center rounded-[10px] bg-accent px-6 text-[17px] font-semibold text-white transition hover:bg-[#c83484] disabled:cursor-not-allowed disabled:bg-[#ef9dc5]"
                      >
                        {state.isSubmitting ? "Working..." : "Continue ->"}
                      </button>

                      <p
                        className={`mt-5 text-[15px] leading-7 ${
                          state.errorMessage ? "text-[#c14f6a]" : "text-[#b0b7c7]"
                        }`}
                      >
                        {helperText}
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
