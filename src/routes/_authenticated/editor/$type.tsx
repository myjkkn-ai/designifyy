import { createFileRoute, notFound } from "@tanstack/react-router";

import { EditorScreen } from "@/components/designify/EditorScreen";
import { DESIGN_TYPES, type DesignType } from "@/lib/designify";
import { designQueryOptions, profileQueryOptions } from "@/lib/designify-data";

export const Route = createFileRoute("/_authenticated/editor/$type")({
  validateSearch: (search: Record<string, unknown>): { id?: string; template?: string } => {
    const id = search["id"];
    const template = search["template"];
    return {
      ...(typeof id === "string" ? { id } : {}),
      ...(typeof template === "string" ? { template } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ id: search.id }),
  beforeLoad: ({ params }) => {
    if (!DESIGN_TYPES.some((entry) => entry.type === params.type)) throw notFound();
  },
  loader: async ({ context, deps }) => {
    await context.queryClient.ensureQueryData(profileQueryOptions(context.user.id));
    if (deps.id) await context.queryClient.ensureQueryData(designQueryOptions(deps.id, context.user.id));
  },
  head: () => ({
    meta: [
      { title: "Design editor — Designify" },
      { name: "description", content: "Customize a student design, save your project, and prepare it to download." },
      { property: "og:title", content: "Design editor — Designify" },
      { property: "og:description", content: "Make your poster, presentation, resume, or cover page your own." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => <div className="route-pending">Setting up your canvas…</div>,
  component: EditorRoute,
});

function EditorRoute() {
  const { type } = Route.useParams();
  const search = Route.useSearch();
  const { user } = Route.useRouteContext();
  const designType = DESIGN_TYPES.find((entry) => entry.type === type)?.type ?? ("poster" satisfies DesignType);
  return <EditorScreen type={designType} userId={user.id} designId={search.id ?? null} initialTemplateKey={search.template ?? null} />;
}
