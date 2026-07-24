import { useConversationSession } from "./hooks/useConversationSession";
import { stageIds } from "./types/conversation";
import { NamesPage } from "./pages/NamesPage";
import { ConversationPage } from "./pages/ConversationPage";

export default function App() {
  const session = useConversationSession();
  const { state, startSession } = session;

  const isNamesStage = state.activeStage === stageIds.s1Names;

  if (isNamesStage) {
    return (
      <NamesPage
        onStartSession={async (primary, partner) => {
          await startSession(primary, partner);
        }}
        backendStatus={state.backendStatus}
        isSubmitting={state.isSubmitting}
        errorMessage={state.errorMessage}
      />
    );
  }

  return <ConversationPage session={session} />;
}
