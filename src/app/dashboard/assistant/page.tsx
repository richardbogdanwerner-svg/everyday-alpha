import type { Metadata } from "next";
import { AssistantChat } from "@/components/dashboard/assistant-chat";

export const metadata: Metadata = { title: "AI assistant" };
export const dynamic = "force-dynamic";

export default function AssistantPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI assistant</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ask about writing, study, planning or which tool to use. Answers stream in and use your plan credits.
        </p>
      </div>
      <AssistantChat />
    </div>
  );
}
