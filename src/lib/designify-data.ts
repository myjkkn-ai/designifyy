import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { getFavoriteTemplateKeys, withFavoriteTemplateKeys, withPreferredLanguage, type DesignActivityRow, type DesignRow, type DesignStatus, type ProfileRow } from "@/lib/designify";
import type { DesignifyLanguage } from "@/lib/designify-i18n";
import type { Json } from "@/integrations/supabase/types";

export const profileQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["designify", "profile", userId],
    queryFn: async (): Promise<ProfileRow | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    staleTime: 30_000,
  });

export const designsQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["designify", "designs", userId],
    queryFn: async (): Promise<DesignRow[]> => {
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
    staleTime: 15_000,
  });

export const designQueryOptions = (id: string, userId: string) =>
  queryOptions({
    queryKey: ["designify", "design", userId, id],
    queryFn: async (): Promise<DesignRow | null> => {
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    staleTime: 15_000,
  });

export async function toggleFavoriteTemplate(userId: string, templateKey: string) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("preferences")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw new Error("Your student profile could not be found.");

  const current = getFavoriteTemplateKeys(profile.preferences);
  const next = current.includes(templateKey)
    ? current.filter((key) => key !== templateKey)
    : [...current, templateKey];
  const { error: updateError } = await supabase
    .from("profiles")
    .update({ preferences: withFavoriteTemplateKeys(profile.preferences, next) })
    .eq("user_id", userId);
  if (updateError) throw updateError;
  return next;
}

export async function savePreferredLanguage(userId: string, language: DesignifyLanguage) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("preferences")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw new Error("Your student profile could not be found.");

  const preferences = withPreferredLanguage(profile.preferences, language);
  const { data, error: updateError } = await supabase
    .from("profiles")
    .update({ preferences })
    .eq("user_id", userId)
    .select("*")
    .single();
  if (updateError) throw updateError;
  return data;
}

async function countDesigns(userId: string, status?: DesignStatus) {
  let query = supabase.from("designs").select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (status) query = query.eq("status", status);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export const designStatsQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["designify", "stats", userId],
    queryFn: async () => {
      const [total, pending, inProgress, completed, downloads] = await Promise.all([
        countDesigns(userId),
        countDesigns(userId, "Pending"),
        countDesigns(userId, "In Progress"),
        countDesigns(userId, "Completed"),
        supabase.from("design_activity").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("event_type", "downloaded"),
      ]);
      if ("error" in downloads && downloads.error) throw downloads.error;
      return { total, pending, inProgress, completed, downloads: downloads.count ?? 0 };
    },
    staleTime: 15_000,
  });

export const designActivityQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["designify", "activity", userId],
    queryFn: async (): Promise<DesignActivityRow[]> => {
      const { data, error } = await supabase
        .from("design_activity")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(8);
      if (error) throw error;
      return data;
    },
    staleTime: 15_000,
  });

export type DesignActivityEvent = "created" | "updated" | "duplicated" | "downloaded";

export async function recordDesignActivity(
  userId: string,
  designId: string | null,
  eventType: DesignActivityEvent,
  designTitle: string,
  designType: string,
  details: NonNullable<Json> = {},
) {
  const { error } = await supabase.from("design_activity").insert({
    user_id: userId,
    design_id: designId,
    event_type: eventType,
    design_title: designTitle,
    design_type: designType,
    details,
  });
  if (error) throw error;
}
