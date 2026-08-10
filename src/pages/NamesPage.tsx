import { FormEvent, useState } from "react";

type NamesPageProps = {
  onStartSession: (primaryName: string, partnerName: string) => Promise<void>;
  backendStatus: "checking" | "ready" | "unavailable";
  isSubmitting: boolean;
  errorMessage: string;
};

export function NamesPage({
  onStartSession,
  backendStatus,
  isSubmitting,
  errorMessage,
}: NamesPageProps) {
  const [primaryName, setPrimaryName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [primaryTouched, setPrimaryTouched] = useState(false);
  const [partnerTouched, setPartnerTouched] = useState(false);

  const cleanPrimary = primaryName.trim();
  const cleanPartner = partnerName.trim();

  const isPrimaryValid = cleanPrimary.length >= 3 && !/[0-9]/.test(cleanPrimary);
  const isPartnerValid = cleanPartner.length >= 3 && !/[0-9]/.test(cleanPartner);

  const canSubmitNames =
    isPrimaryValid &&
    isPartnerValid &&
    backendStatus === "ready" &&
    !isSubmitting;

  function handleNameChange(value: string, setter: (val: string) => void) {
    // Strip out all numbers (digits 0-9)
    const sanitized = value.replace(/[0-9]/g, "");
    setter(sanitized);
  }

  const helperText = errorMessage
    ? errorMessage
    : backendStatus === "checking"
    ? "Connecting to your planner..."
    : backendStatus === "unavailable"
    ? "The planner service is not available yet. Start the backend to continue."
    : "Your names personalise everything from here.";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPrimaryTouched(true);
    setPartnerTouched(true);
    if (!canSubmitNames) return;
    await onStartSession(cleanPrimary, cleanPartner);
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
                    We'll use these to personalise every part of your experience.
                  </p>
                </div>

                <form className="mt-10" onSubmit={handleSubmit}>
                  <div>
                    <label
                      htmlFor="primary-name"
                      className="block text-[14px] font-medium text-ink"
                    >
                      Client name
                    </label>
                    <input
                      id="primary-name"
                      value={primaryName}
                      onChange={(e) => handleNameChange(e.target.value, setPrimaryName)}
                      onBlur={() => setPrimaryTouched(true)}
                      placeholder="e.g. Arjun"
                      autoComplete="given-name"
                      className="mt-3 h-[54px] w-full rounded-[12px] border border-[#ef4d9a] px-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:ring-0"
                    />
                    {primaryTouched && primaryName.length > 0 && !isPrimaryValid && (
                      <p className="mt-1 text-xs text-[#c14f6a]">
                        Name must be at least 3 characters long (no numbers).
                      </p>
                    )}
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="partner-name"
                      className="block text-[14px] font-medium text-ink"
                    >
                      Partner's name
                    </label>
                    <input
                      id="partner-name"
                      value={partnerName}
                      onChange={(e) => handleNameChange(e.target.value, setPartnerName)}
                      onBlur={() => setPartnerTouched(true)}
                      placeholder="e.g. Priya"
                      autoComplete="additional-name"
                      className="mt-3 h-[54px] w-full rounded-[12px] border border-border px-4 text-[17px] text-ink outline-none placeholder:text-[#b6bdcb] focus:border-[#ef4d9a] focus:ring-0"
                    />
                    {partnerTouched && partnerName.length > 0 && !isPartnerValid && (
                      <p className="mt-1 text-xs text-[#c14f6a]">
                        Name must be at least 3 characters long (no numbers).
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!canSubmitNames}
                    className="mt-11 flex h-[50px] w-full items-center justify-center rounded-[10px] bg-accent px-6 text-[17px] font-semibold text-white transition hover:bg-[#c83484] disabled:cursor-not-allowed disabled:bg-[#ef9dc5]"
                  >
                    {backendStatus === "checking"
                      ? "Connecting..."
                      : isSubmitting
                      ? "Working..."
                      : "This is us ->"}
                  </button>

                  <p
                    className={`mt-5 text-[15px] leading-7 ${
                      errorMessage ? "text-[#c14f6a]" : "text-[#b0b7c7]"
                    }`}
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
