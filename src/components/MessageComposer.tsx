import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { ImageIcon, MicIcon, SendIcon } from "./icons";
import { SelectedChipsBar } from "./SelectedChipsBar";
import { isDevelopmentViewEnabled } from "../utils/env";

type MessageComposerProps = {
  composerPlaceholder: string;
  selectedChips: string[];
  onToggleChip: (chipLabel: string) => void;
  onSubmit: (messageText: string, file?: File) => Promise<void>;
  canSubmit: boolean;
  isSubmitting: boolean;
  onFetchLiveMemory?: () => Promise<unknown>;
  debugMemoryData?: Record<string, unknown> | null;
};

export function MessageComposer({
  composerPlaceholder,
  selectedChips,
  onToggleChip,
  onSubmit,
  canSubmit,
  isSubmitting,
  onFetchLiveMemory,
  debugMemoryData,
}: MessageComposerProps) {
  const [inputText, setInputText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const imagePreviewUrl = useMemo(() => {
    if (!selectedFile) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  const hasContent =
    inputText.trim().length > 0 ||
    selectedChips.length > 0 ||
    Boolean(selectedFile);
  const submitDisabled = !canSubmit || !hasContent || isSubmitting;

  // Auto-expand textarea height dynamically
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    }
  }, [inputText]);

  async function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    if (event) {
      event.preventDefault();
    }
    if (submitDisabled) return;

    const textToSubmit = inputText.trim();
    const fileToUpload = selectedFile;

    setInputText("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    await onSubmit(textToSubmit, fileToUpload || undefined);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  }

  const [showDebug, setShowDebug] = useState(false);

  return (
    <form
      onSubmit={handleSubmit}
      className="absolute bottom-0 left-0 right-0 border-t border-[#e4e7ee] bg-white/95 px-[40px] py-[14px] backdrop-blur"
    >
      <div className="mx-auto flex max-w-[760px] flex-col gap-[8px]">
        <SelectedChipsBar
          selectedChips={selectedChips}
          onRemoveChip={onToggleChip}
        />

        {/* ChatGPT-style Image Attachment Preview Badge */}
        {selectedFile && imagePreviewUrl ? (
          <div className="flex items-center gap-2">
            <div className="relative inline-flex items-center gap-2.5 rounded-xl border border-[#e5e8ef] bg-[#fafafa] p-1.5 pr-3 shadow-sm">
              <img
                src={imagePreviewUrl}
                alt="Uploaded reference preview"
                className="h-10 w-10 rounded-lg object-cover border border-[#e0e0e0]"
              />
              <div className="min-w-0 max-w-[180px]">
                <div className="truncate text-[12px] font-medium text-[#344054]">
                  {selectedFile.name}
                </div>
                <div className="text-[10px] text-[#8a94a6]">
                  {(selectedFile.size / 1024).toFixed(0)} KB
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#eaecf0] text-[12px] font-bold text-[#667085] hover:bg-[#d0d5dd] hover:text-[#1d2939] transition-all"
                aria-label="Remove image"
              >
                ×
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex items-end gap-[16px]">
          <div className="relative min-w-0 flex-1">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={composerPlaceholder}
              disabled={isSubmitting}
              className="min-h-[56px] max-h-[160px] w-full resize-none rounded-[11px] border border-[#dfe3eb] bg-white py-[16px] pl-[16px] pr-[86px] text-[15px] leading-[1.4] text-ink outline-none placeholder:text-[#a9b1c0] focus:border-accent disabled:opacity-60 overflow-y-auto"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSelectedFile(file);
                }
              }}
            />
            <div className="absolute right-[18px] bottom-[16px] flex items-center gap-[18px] text-[#8f99aa]">
              <button
                type="button"
                aria-label="Voice input"
                onClick={() =>
                  window.alert("Voice input feature coming soon.")
                }
                className="flex h-[24px] w-[22px] items-center justify-center hover:text-accent"
              >
                <MicIcon />
              </button>
              <button
                type="button"
                aria-label="Upload reference image"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-[24px] w-[22px] items-center justify-center hover:text-accent"
              >
                <ImageIcon />
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitDisabled}
            className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[10px] bg-accent text-white disabled:bg-[#ef9dc5] transition-all hover:bg-[#c83484] mb-[3px]"
            aria-label="Send"
          >
            <SendIcon />
          </button>
        </div>

        <div className="flex flex-col items-start pt-1">
          {isDevelopmentViewEnabled() ? (
            <>
              <button
                type="button"
                onClick={async () => {
                  const nextState = !showDebug;
                  setShowDebug(nextState);
                  if (nextState && onFetchLiveMemory) {
                    await onFetchLiveMemory();
                  }
                }}
                className="text-[11px] text-[#8f96a5] underline hover:text-accent"
              >
                {showDebug ? "Hide memory" : "Show memory"}
              </button>

              {showDebug ? (
                <pre className="mt-2 max-h-[220px] w-full overflow-auto rounded-lg bg-[#151927] p-3 text-[11px] leading-relaxed text-[#f8edf4]">
                  {JSON.stringify(debugMemoryData || {}, null, 2)}
                </pre>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </form>
  );
}
