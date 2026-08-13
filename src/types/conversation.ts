export const stageIds = {
  s1Names: "s1_names",
  s2Basics: "s2_basics",
  s3Personality: "s3_personality",
  s4Vibe: "s4_vibe",
  s5Brief: "s5_brief",
  s6Directions: "s6_directions",
  s7Events: "s7_events",
  s8Guests: "s8_guests",
  s9Budget: "s9_budget",
  s10Vendors: "s10_vendors",
  s11Summary: "s11_summary",
} as const;

export type StageId = (typeof stageIds)[keyof typeof stageIds];

export const eventTypes = {
  conversationTurn: "conversation_turn",
  draftUpdate: "draft_update",
  synthesisRequest: "synthesis_request",
  systemRecompute: "system_recompute",
} as const;

export type EventType = (typeof eventTypes)[keyof typeof eventTypes];

export type PlannerNotesView = {
  couple: string;
  occasion: string;
  personality?: string;
  feeling: string;
  brief?: string;
  direction: string;
  plan: string;
};

export type SelectedChipsView = {
  personality?: string[];
  vibe?: string[];
  events?: string[];
  directionId?: string;
  directionName?: string;
};

export type StageDecision = {
  type: string;
  stage: StageId | string;
};

export type PlannerConversationMessage = {
  role: "planner" | "user" | "system";
  stage: StageId | string;
  messageType: string;
  displayFormat: string;
  text: string;
};

export type ConversationUiHints = {
  composerPlaceholder: string | null;
  suggestedReplies: string[];
};

export type ConversationRequest = {
  sessionId: string;
  eventType: EventType;
  stage: StageId | string;
  payload: {
    message?: string;
    synthesisType?: string;
  };
};

export type SuggestionItem = {
  label: string;
  category?: string | null;
};

export type DirectionOption = {
  id: string;
  name: string;
  rankOrder: number;
  fitScore: number | null;
  reasonText: string;
  siteType: string;
  shortDescription: string;
  profileJson: {
    styleTags?: string[];
    vibeTags?: string[];
    seasonTags?: string[];
    audienceFit?: string[];
    luxuryLevel?: string;
    settingTags?: string[];
    spatialMood?: string[];
    colorSignals?: string[];
    personaSignals?: string[];
    culturalSignals?: string[];
    narrativeSignals?: string[];
    plannerInterpretation?: string;
  };
  heroImageUrl: string | null;
  galleryJson: string[];
  isActive: boolean;
  seedVersion: string | null;
  styleTags: string[];
  vibeTags: string[];
};

export type RecommendedVendor = {
  id: string;
  slug: string;
  name: string;
  vendorType: string;
  city: string;
  region: string;
  description: string;
  pricingSummary: string;
  isPreferred: boolean;
  similarity: number;
};

export type VendorRecInfo = {
  suggestions: RecommendedVendor[];
  offset: number;
  selected: { id: string; slug: string; name: string } | null;
};

export type ArtifactContent = {
  briefText?: string;
  briefQuote?: string;
  directionOptions?: DirectionOption[];
  summaryText?: string;
  events?: string[];
  guestCounts?: Record<string, number>;
  budget?: {
    range?: string;
    currency?: string;
  };
  eventVendorSuggestions?: Record<string, string[]>;
  vendorPreferences?: Record<string, string[] | string>;
  vendorRecommendations?: Record<string, VendorRecInfo>;
};

export type DevTriageInfo = {
  stage: string;
  decision: string;
  next: string;
  memory: string;
};

export type ConversationResponse = {
  requestId: string;
  sessionId: string;
  responseSource: string;
  plannerReply: string;
  updatedMemoryVersion?: number;
  stageDecision: StageDecision;
  memoryPatch?: Record<string, unknown>;
  staleSections?: string[];
  openQuestions?: string[];
  plannerNotesView: PlannerNotesView;
  selectedChips?: SelectedChipsView;
  suggestions?: (SuggestionItem | string)[];
  message?: PlannerConversationMessage;
  uiHints?: ConversationUiHints;
  artifactContent?: ArtifactContent | null;
  triage?: DevTriageInfo;
};
