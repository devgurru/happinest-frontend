import type { ConversationResponse } from "../types/conversation";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export async function getBackendHealth(): Promise<{ status: string }> {
  const response = await fetch(`${apiBaseUrl}/health`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Backend health check failed with status ${response.status}.`,
    );
  }

  return (await response.json()) as { status: string };
}

export async function createSession(
  primaryName: string,
  partnerName: string,
): Promise<ConversationResponse> {
  let response: Response;

  try {
    response = await fetch(`${apiBaseUrl}/api/v2/sessions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        groomName: primaryName,
        brideName: partnerName,
      }),
    });
  } catch {
    throw new Error("The planner service is not available yet.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: "" }));
    const detail =
      errorData.detail ||
      `Session creation failed with status ${response.status}.`;
    throw new Error(
      typeof detail === "string" ? detail : JSON.stringify(detail),
    );
  }

  return (await response.json()) as ConversationResponse;
}

export async function postConversationTurn(
  sessionId: string,
  message: string,
  images?: File[],
): Promise<ConversationResponse> {
  let response: Response;

  const formData = new FormData();
  formData.append("eventType", "conversation_turn");
  formData.append("message", message);

  if (images && images.length > 0) {
    images.forEach((file) => {
      formData.append("images", file);
    });
  }

  try {
    response = await fetch(`${apiBaseUrl}/api/v2/sessions/${sessionId}/turn`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("The planner service is not available yet.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: "" }));
    const detail =
      errorData.detail ||
      `Conversation request failed with status ${response.status}.`;
    throw new Error(
      typeof detail === "string" ? detail : JSON.stringify(detail),
    );
  }

  return (await response.json()) as ConversationResponse;
}

export async function getSessionMemory(
  sessionId: string,
): Promise<{ sessionId: string; versionNo: number; memory: Record<string, unknown> }> {
  const response = await fetch(`${apiBaseUrl}/api/v2/sessions/${sessionId}/memory`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch session memory (${response.status})`);
  }

  return (await response.json()) as {
    sessionId: string;
    versionNo: number;
    memory: Record<string, unknown>;
  };
}
