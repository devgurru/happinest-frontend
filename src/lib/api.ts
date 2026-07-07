import type { ConversationRequest, ConversationResponse } from "../types/conversation";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export async function getBackendHealth(): Promise<{ status: string }> {
  const response = await fetch(`${apiBaseUrl}/health`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Backend health check failed with status ${response.status}.`);
  }

  return (await response.json()) as { status: string };
}

export async function postConversationTurn(
  request: ConversationRequest,
): Promise<ConversationResponse> {
  let response: Response;

  try {
    response = await fetch(`${apiBaseUrl}/api/conversation/turn`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
  } catch {
    throw new Error("The planner service is not available yet.");
  }

  if (!response.ok) {
    throw new Error(`Conversation request failed with status ${response.status}.`);
  }

  return (await response.json()) as ConversationResponse;
}
