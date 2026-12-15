import { createFileRoute } from "@tanstack/react-router";

import { ProfileScreen } from "@/components/designify/WorkspaceScreens";
import { profileQueryOptions } from "@/lib/designify-data";

export const Route = createFileRoute("/_authenticated/profile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQueryOptions(context.user.id)),
  head: () => ({
    meta: [
      { title: "Student profile — Designify" },
      { name: "description", content: "Keep the student details you reuse across your Designify projects." },
      { property: "og:title", content: "Student profile — Designify" },
      { property: "og:description", content: "Manage your private student profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => <div className="route-pending">Opening your profile…</div>,
  component: ProfileScreen,
});
