import { useEffect, useMemo, useState } from "react";
import { getBackendHealth, postConversationTurn } from "../lib/api";
import {
  eventTypes,
  stageIds,
  type ConversationResponse,
  type PlannerNotesView,
  type StageId,
} from "../types/conversation";

const emptyNotes: PlannerNotesView = {
  couple: "",
  occasion: "",
  feeling: "",
  direction: "",
  plan: "",
};

export function useConversationSession() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [activeStage, setActiveStage] = useState<StageId>(stageIds.s1Names);
  const [plannerReply, setPlannerReply] = useState("");
  const [plannerNotes, setPlannerNotes] = useState<PlannerNotesView>(emptyNotes);
  const [openQuestions, setOpenQuestions] = useState<string[]>([]);
  const [staleSections, setStaleSections] = useState<string[]>([]);
  const [memoryVersion, setMemoryVersion] = useState(0);
  const [responseSource, setResponseSource] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [backendStatus, setBackendStatus] = useState<"checking" | "ready" | "unavailable">("checking");

  useEffect(() => {
    let isMounted = true;

    async function checkBackend() {
      try {
        const health = await getBackendHealth();
        if (!isMounted) {
          return;
        }

        setBackendStatus(health.status === "ok" ? "ready" : "unavailable");
      } catch {
        if (!isMounted) {
          return;
        }

        setBackendStatus("unavailable");
      }
    }

    void checkBackend();
    const timer = window.setInterval(() => {
      void checkBackend();
    }, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const state = useMemo(
    () => ({
      sessionId,
      activeStage,
      plannerReply,
      plannerNotes,
      openQuestions,
      staleSections,
      memoryVersion,
      responseSource,
      isSubmitting,
      errorMessage,
      backendStatus,
    }),
    [
      sessionId,
      activeStage,
      plannerReply,
      plannerNotes,
      openQuestions,
      staleSections,
      memoryVersion,
      responseSource,
      isSubmitting,
      errorMessage,
      backendStatus,
    ],
  );

  async function submitMessage(message: string) {
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      return null;
    }

    if (backendStatus !== "ready") {
      setErrorMessage("The planner service is still starting up.");
      return null;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await postConversationTurn({
        sessionId,
        eventType: eventTypes.conversationTurn,
        stage: activeStage,
        payload: {
          message: trimmedMessage,
        },
      });

      applyResponse(response);
      return response;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to reach the planner right now.");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  function applyResponse(response: ConversationResponse) {
    setPlannerReply(response.plannerReply);
    setPlannerNotes(response.plannerNotesView);
    setOpenQuestions(response.openQuestions);
    setStaleSections(response.staleSections);
    setMemoryVersion(response.updatedMemoryVersion);
    setResponseSource(response.responseSource);
    setActiveStage(response.stageDecision.stage as StageId);
  }

  return {
    state,
    submitMessage,
  };
}
