import { useEffect, useState } from "react";

type StreamItems = {
  title: string;
  body: string;
  briefText?: string;
  briefQuote?: string;
};

export function useSequentialTypewriter(items: StreamItems, speedMs = 12) {
  const [streamedTitle, setStreamedTitle] = useState("");
  const [streamedBody, setStreamedBody] = useState("");
  const [streamedBriefQuote, setStreamedBriefQuote] = useState("");
  const [streamedBriefText, setStreamedBriefText] = useState("");
  const [isTitleDone, setIsTitleDone] = useState(false);
  const [isBodyDone, setIsBodyDone] = useState(false);
  const [isBriefDone, setIsBriefDone] = useState(false);

  const { title, body, briefText = "", briefQuote = "" } = items;

  // 1. Stream Title first
  useEffect(() => {
    if (!title) {
      setStreamedTitle("");
      setIsTitleDone(true);
      return;
    }

    setIsTitleDone(false);
    setStreamedTitle("");
    let idx = 0;
    const step = title.length > 200 ? 3 : 1;

    const interval = setInterval(() => {
      idx += step;
      if (idx >= title.length) {
        setStreamedTitle(title);
        setIsTitleDone(true);
        clearInterval(interval);
      } else {
        setStreamedTitle(title.slice(0, idx));
      }
    }, speedMs);

    return () => clearInterval(interval);
  }, [title, speedMs]);

  // 2. Stream Body second (starts only after Title finishes)
  useEffect(() => {
    if (!isTitleDone) {
      setStreamedBody("");
      setIsBodyDone(false);
      return;
    }

    if (!body) {
      setStreamedBody("");
      setIsBodyDone(true);
      return;
    }

    setIsBodyDone(false);
    setStreamedBody("");
    let idx = 0;
    const step = body.length > 300 ? 4 : body.length > 150 ? 2 : 1;

    const interval = setInterval(() => {
      idx += step;
      if (idx >= body.length) {
        setStreamedBody(body);
        setIsBodyDone(true);
        clearInterval(interval);
      } else {
        setStreamedBody(body.slice(0, idx));
      }
    }, speedMs);

    return () => clearInterval(interval);
  }, [body, isTitleDone, speedMs]);

  // 3. Stream Brief Quote third (starts after Body finishes)
  useEffect(() => {
    if (!isBodyDone) {
      setStreamedBriefQuote("");
      return;
    }
    if (!briefQuote) {
      setStreamedBriefQuote("");
      return;
    }

    setStreamedBriefQuote("");
    let idx = 0;
    const interval = setInterval(() => {
      idx += 2;
      if (idx >= briefQuote.length) {
        setStreamedBriefQuote(briefQuote);
        clearInterval(interval);
      } else {
        setStreamedBriefQuote(briefQuote.slice(0, idx));
      }
    }, speedMs);

    return () => clearInterval(interval);
  }, [briefQuote, isBodyDone, speedMs]);

  // 4. Stream Brief Text fourth (starts after Body finishes)
  useEffect(() => {
    if (!isBodyDone) {
      setStreamedBriefText("");
      setIsBriefDone(false);
      return;
    }
    if (!briefText) {
      setStreamedBriefText("");
      setIsBriefDone(true);
      return;
    }

    setIsBriefDone(false);
    setStreamedBriefText("");
    let idx = 0;
    const step = briefText.length > 300 ? 5 : 2;

    const interval = setInterval(() => {
      idx += step;
      if (idx >= briefText.length) {
        setStreamedBriefText(briefText);
        setIsBriefDone(true);
        clearInterval(interval);
      } else {
        setStreamedBriefText(briefText.slice(0, idx));
      }
    }, speedMs);

    return () => clearInterval(interval);
  }, [briefText, isBodyDone, speedMs]);

  const allStreamingDone = isTitleDone && isBodyDone && (briefText ? isBriefDone : true);

  return {
    streamedTitle,
    streamedBody,
    streamedBriefQuote,
    streamedBriefText,
    isTitleDone,
    isBodyDone,
    isBriefDone,
    allStreamingDone,
  };
}
