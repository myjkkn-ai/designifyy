import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { AppShell } from "@/components/designify/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { getPreferredLanguage, withPreferredLanguage } from "@/lib/designify";
import { isDesignifyLanguage } from "@/lib/designify-i18n";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    const user = data.user;
    if (error || !user) throw redirect({ to: "/auth" });

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("user_id, preferences")
      .eq("user_id", user.id)
      .maybeSingle();
    if (profileError) throw new Error("Your student profile couldn't be loaded. Please try again.");
    if (!profile) {
      const metadataName = user.user_metadata["display_name"];
      const fullName = user.user_metadata["full_name"];
      const displayName = typeof metadataName === "string"
        ? metadataName
        : typeof fullName === "string"
          ? fullName
          : user.email?.split("@")[0] ?? "Student";
      const { error: createProfileError } = await supabase.from("profiles").insert({ user_id: user.id, display_name: displayName });
      if (createProfileError) throw new Error("Your student profile couldn't be created. Please try again.");
    }

    let language = profile ? getPreferredLanguage(profile.preferences) : null;
    if (!language) {
      let browserLanguage: string | null = null;
      try {
        browserLanguage = window.localStorage.getItem("designify-language");
      } catch {
        browserLanguage = null;
      }
      language = isDesignifyLanguage(browserLanguage) ? browserLanguage : "en";
      const { error: languageError } = await supabase.from("profiles")
        .update({ preferences: withPreferredLanguage(profile?.preferences ?? {}, language) })
        .eq("user_id", user.id);
      if (languageError) throw new Error("Your language preference couldn't be saved. Please try again.");
    }

    const metadataName = user.user_metadata["display_name"];
    const fullName = user.user_metadata["full_name"];
    return {
      user: {
        id: user.id,
        email: user.email ?? "",
        language,
        displayName: typeof metadataName === "string"
          ? metadataName
          : typeof fullName === "string"
            ? fullName
            : user.email?.split("@")[0] ?? "Student",
      },
    };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user } = Route.useRouteContext();
  return <AppShell user={user}><Outlet /></AppShell>;
}
