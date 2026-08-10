import { useEffect, useMemo, useState } from "react";
import {
  createSession,
  getBackendHealth,
  postConversationTurn,
} from "../lib/api";
import {
  stageIds,
  type ArtifactContent,
  type ConversationResponse,
  type ConversationUiHints,
  type DevTriageInfo,
  type PlannerConversationMessage,
  type PlannerNotesView,
  type SelectedChipsView,
  type StageId,
} from "../types/conversation";

const emptyNotes: PlannerNotesView = {
  couple: "",
  occasion: "",
  personality: "",
  feeling: "",
  brief: "",
  direction: "",
  plan: "",
};

const emptyUiHints: ConversationUiHints = {
  composerPlaceholder: null,
  suggestedReplies: [],
};

const emptySelectedChips: SelectedChipsView = {
  personality: [],
  vibe: [],
  events: [],
  directionId: "",
  directionName: "",
};

export function useConversationSession() {
  const [sessionId, setSessionId] = useState<string>("");
  const [activeStage, setActiveStage] = useState<StageId>(stageIds.s1Names);
  const [plannerReply, setPlannerReply] = useState("");
  const [latestMessage, setLatestMessage] =
    useState<PlannerConversationMessage | null>(null);
  const [uiHints, setUiHints] = useState<ConversationUiHints>(emptyUiHints);
  const [plannerNotes, setPlannerNotes] =
    useState<PlannerNotesView>(emptyNotes);
  const [selectedChipsState, setSelectedChipsState] =
    useState<SelectedChipsView>(emptySelectedChips);
  const [artifactContent, setArtifactContent] =
    useState<ArtifactContent | null>(null);
  const [openQuestions, setOpenQuestions] = useState<string[]>([]);
  const [staleSections, setStaleSections] = useState<string[]>([]);
  const [memoryVersion, setMemoryVersion] = useState(0);
  const [responseSource, setResponseSource] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "ready" | "unavailable"
  >("checking");

  useEffect(() => {
    let isMounted = true;

    async function checkBackend() {
      try {
        const health = await getBackendHealth();
        if (!isMounted) return;
        setBackendStatus(health.status === "ok" ? "ready" : "unavailable");
      } catch {
        if (!isMounted) return;
        setBackendStatus("unavailable");
      }
    }

    void checkBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  const [latestTriage, setLatestTriage] = useState<DevTriageInfo | null>(null);
  const [liveMemory, setLiveMemory] = useState<Record<string, unknown> | null>(null);

  const activeSelectedChips = useMemo(() => {
    const list: string[] = [];
    if (selectedChipsState.personality && Array.isArray(selectedChipsState.personality)) {
      list.push(...selectedChipsState.personality);
    }
    if (selectedChipsState.vibe && Array.isArray(selectedChipsState.vibe)) {
      list.push(...selectedChipsState.vibe);
    }
    if (selectedChipsState.events && Array.isArray(selectedChipsState.events)) {
      list.push(...selectedChipsState.events);
    }
    return list;
  }, [selectedChipsState]);

  const state = useMemo(
    () => ({
      sessionId,
      activeStage,
      plannerReply,
      latestMessage,
      latestTriage,
      liveMemory,
      uiHints,
      plannerNotes,
      selectedChipsState,
      activeSelectedChips,
      artifactContent,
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
      latestMessage,
      latestTriage,
      liveMemory,
      uiHints,
      plannerNotes,
      selectedChipsState,
      activeSelectedChips,
      artifactContent,
      openQuestions,
      staleSections,
      memoryVersion,
      responseSource,
      isSubmitting,
      errorMessage,
      backendStatus,
    ],
  );

  async function fetchLiveMemory() {
    if (!sessionId) return null;
    try {
      const { getSessionMemory } = await import("../lib/api");
      const res = await getSessionMemory(sessionId);
      setLiveMemory(res.memory);
      return res.memory;
    } catch {
      return null;
    }
  }

  async function startSession(primaryName: string, partnerName: string) {
    if (backendStatus !== "ready") {
      setErrorMessage("The planner service is still starting up.");
      return null;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await createSession(primaryName, partnerName);
      applyResponse(response);
      return response;
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to start session right now.",
      );
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitMessage(message: string, imageFile?: File) {
    const trimmedMessage = message.trim();
    if (!trimmedMessage && !imageFile) {
      return null;
    }

    if (backendStatus !== "ready") {
      setErrorMessage("The planner service is still starting up.");
      return null;
    }

    if (!sessionId) {
      setErrorMessage("Session has not been initialized yet.");
      return null;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await postConversationTurn(
        sessionId,
        trimmedMessage,
        imageFile ? [imageFile] : undefined,
      );

      applyResponse(response);
      return response;
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to reach the planner right now.",
      );
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  function applyResponse(response: ConversationResponse) {
    const suggestedReplies: string[] = response.suggestions
      ? response.suggestions.map((s) => (typeof s === "string" ? s : s.label))
      : (response.uiHints?.suggestedReplies ?? []);

    const responseMessage = response.message ?? {
      role: "planner" as const,
      stage: response.stageDecision.stage,
      messageType: "planner_response",
      displayFormat: "planner_fallback_block",
      text: response.plannerReply,
    };

    if (response.sessionId) {
      setSessionId(response.sessionId);
    }
    setPlannerReply(response.plannerReply);
    setLatestMessage(responseMessage);
    setArtifactContent(response.artifactContent ?? null);
    setUiHints({
      composerPlaceholder: response.uiHints?.composerPlaceholder ?? null,
      suggestedReplies,
    });
    if (response.plannerNotesView) {
      setPlannerNotes(response.plannerNotesView);
    }
    setSelectedChipsState(
      response.selectedChips ? response.selectedChips : emptySelectedChips,
    );
    setOpenQuestions(response.openQuestions ?? []);
    setStaleSections(response.staleSections ?? []);

    if (typeof response.updatedMemoryVersion === "number") {
      setMemoryVersion(response.updatedMemoryVersion);
    }
    setResponseSource(response.responseSource);

    const decType = response.stageDecision?.type || "stay";
    const targetStage = (response.stageDecision?.stage || activeStage) as StageId;

    const STAGE_ORDER: StageId[] = [
      stageIds.s1Names,
      stageIds.s2Basics,
      stageIds.s3Personality,
      stageIds.s4Vibe,
      stageIds.s5Brief,
      stageIds.s6Directions,
      stageIds.s7Events,
      stageIds.s8Guests,
      stageIds.s9Budget,
      stageIds.s10Vendors,
      stageIds.s11Summary,
    ];

    const idx = STAGE_ORDER.indexOf(targetStage);
    const nextInSeq = idx >= 0 && idx < STAGE_ORDER.length - 1 ? STAGE_ORDER[idx + 1] : targetStage;

    const currentStg = targetStage;
    const nextStg = nextInSeq;

    const memoryMap: Record<string, string> = {
      s1_names: "identity",
      s2_basics: "occasion",
      s3_personality: "personality",
      s4_vibe: "vibe",
      s5_brief: "brief",
      s6_directions: "directions",
      s7_events: "events",
      s8_guests: "guestCounts",
      s9_budget: "budget",
      s10_vendors: "vendors",
      s11_summary: "summary",
    };

    setLatestTriage({
      stage: currentStg,
      decision: decType,
      next: nextStg,
      memory: memoryMap[currentStg] || "none",
    });

    if (response.stageDecision?.stage) {
      setActiveStage(response.stageDecision.stage as StageId);
    }
  }

  return {
    state,
    startSession,
    submitMessage,
    fetchLiveMemory,
    activeSelectedChips,
  };
}
