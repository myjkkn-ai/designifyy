import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { AssistantScreen } from "@/components/designify/WorkspaceScreens";

const assistantSearch = z.object({
  category: z.string().default("birthday").catch("birthday"),
  q: z.string().default("").catch(""),
  saved: z.string().default("all").catch("all"),
});

export const Route = createFileRoute("/_authenticated/assistant")({
  validateSearch: assistantSearch,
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
  component: AssistantRoute,
});

function AssistantRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <AssistantScreen search={search} onSearchChange={(changes) => { void navigate({ search: (previous) => ({ ...previous, ...changes }) }); }} />;
}
