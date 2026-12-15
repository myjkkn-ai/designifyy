import { createFileRoute } from "@tanstack/react-router";

import { AssistantScreen } from "@/components/designify/WorkspaceScreens";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({
    meta: [
      { title: "AI design assistant — Designify" },
      { name: "description", content: "Get student-friendly creative ideas, color combinations, and layout guidance." },
      { property: "og:title", content: "AI design assistant — Designify" },
      { property: "og:description", content: "Turn a design brief into a practical creative direction." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantScreen,
});
