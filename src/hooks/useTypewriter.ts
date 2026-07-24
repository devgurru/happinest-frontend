import { useEffect, useState } from "react";

export function useTypewriter(fullText: string, speedMs = 14) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayedText("");
      setIsTyping(false);
      return;
    }

    // If text is very long or already typed, start streaming
    setIsTyping(true);
    let index = 0;
    setDisplayedText("");

    // Calculate step length for long paragraphs so streaming completes quickly
    const stepSize = fullText.length > 300 ? 4 : fullText.length > 150 ? 2 : 1;

    const interval = setInterval(() => {
      index += stepSize;
      if (index >= fullText.length) {
        setDisplayedText(fullText);
        setIsTyping(false);
        clearInterval(interval);
      } else {
        setDisplayedText(fullText.slice(0, index));
      }
    }, speedMs);

    return () => {
      clearInterval(interval);
    };
  }, [fullText, speedMs]);

  return { displayedText, isTyping };
}
