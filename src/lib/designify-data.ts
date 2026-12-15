import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { DesignRow, ProfileRow } from "@/lib/designify";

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
