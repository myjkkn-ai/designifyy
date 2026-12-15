GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.designs TO authenticated;
GRANT ALL ON public.profiles, public.designs TO service_role;
ALTER TABLE public.designs DROP CONSTRAINT designs_user_id_fkey;
ALTER TABLE public.designs ADD CONSTRAINT designs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;