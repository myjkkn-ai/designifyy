import { createFileRoute } from "@tanstack/react-router";

import { MyDesignsScreen } from "@/components/designify/WorkspaceScreens";
import { designsQueryOptions } from "@/lib/designify-data";

export const Route = createFileRoute("/_authenticated/my-designs")({
  loader: ({ context }) => context.queryClient.ensureQueryData(designsQueryOptions(context.user.id)),
  head: () => ({
    meta: [
      { title: "My designs — Designify" },
      { name: "description", content: "Browse, edit, and organize your saved student designs." },
      { property: "og:title", content: "My designs — Designify" },
      { property: "og:description", content: "Your posters, presentations, resumes, and assignment covers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => <div className="route-pending">Opening your saved designs…</div>,
  component: MyDesignsScreen,
});
