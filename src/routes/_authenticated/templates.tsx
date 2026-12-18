import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { TemplateLibraryScreen } from "@/components/designify/TemplateLibraryScreen";

const templateLibrarySearch = z.object({
  q: z.string().default("").catch(""),
  type: z.string().default("all").catch("all"),
  collection: z.string().default("all").catch("all"),
  saved: z.string().default("all").catch("all"),
  tier: z.string().default("all").catch("all"),
  color: z.string().default("all").catch("all"),
});

export const Route = createFileRoute("/_authenticated/templates")({
  validateSearch: templateLibrarySearch,
  head: () => ({
    meta: [
      { title: "Template library — Designify" },
      { name: "description", content: "Search, filter, and save templates for student design projects." },
      { property: "og:title", content: "Template library — Designify" },
      { property: "og:description", content: "Find a template for campus, academic, business, and social designs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TemplatesRoute,
});

function TemplatesRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <TemplateLibraryScreen search={search} onSearchChange={(changes) => { void navigate({ search: (previous) => ({ ...previous, ...changes }) }); }} />;
}