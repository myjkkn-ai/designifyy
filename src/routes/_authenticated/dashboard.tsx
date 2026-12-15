import { createFileRoute } from "@tanstack/react-router";

import { DashboardScreen } from "@/components/designify/WorkspaceScreens";
import { designsQueryOptions, profileQueryOptions } from "@/lib/designify-data";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(profileQueryOptions(context.user.id)),
      context.queryClient.ensureQueryData(designsQueryOptions(context.user.id)),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Your creative space — Designify" },
      { name: "description", content: "Choose a student design tool and keep your latest projects close." },
      { property: "og:title", content: "Your creative space — Designify" },
      { property: "og:description", content: "Start a new student design or pick up where you left off." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => <div className="route-pending">Opening your creative space…</div>,
  component: DashboardScreen,
});
