ALTER TABLE public.collections_videos ADD COLUMN IF NOT EXISTS processed_at timestamptz;

CREATE OR REPLACE FUNCTION public.can_manage_collection(target_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.collections_videos c
    WHERE c.id = target_id
      AND (c.contributor_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role))
  );
$$;

CREATE OR REPLACE FUNCTION public.set_collection_processed(target_id uuid, processed boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.can_manage_collection(target_id) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  UPDATE public.collections_videos
    SET processed_at = CASE WHEN processed THEN now() ELSE NULL END
    WHERE id = target_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.append_collection_video(target_id uuid, video jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  c public.collections_videos%ROWTYPE;
  vid text;
  entry jsonb;
BEGIN
  IF NOT public.can_manage_collection(target_id) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF jsonb_typeof(video) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid video'; END IF;
  vid := video->>'video_id';
  IF vid IS NULL OR vid !~ '^[A-Za-z0-9_-]{11}$'
     OR length(coalesce(video->>'title','')) NOT BETWEEN 1 AND 500
     OR length(coalesce(video->>'channel_title','')) > 500 THEN
    RAISE EXCEPTION 'Invalid video';
  END IF;
  SELECT * INTO c FROM public.collections_videos WHERE id = target_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Collection not found'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(c.videos) v WHERE v->>'video_id' = vid) THEN RETURN false; END IF;
  IF jsonb_array_length(c.videos) >= 100 THEN RAISE EXCEPTION 'Collection full'; END IF;
  entry := jsonb_build_object(
    'rome_code', c.rome_code, 'rome_label', c.rome_label,
    'video_id', vid, 'title', video->>'title', 'channel_title', coalesce(video->>'channel_title',''),
    'duration_seconds', 0, 'long_link', 'https://youtu.be/' || vid,
    'watch_link', 'https://www.youtube.com/watch?v=' || vid,
    'thumbnail_url', 'https://i.ytimg.com/vi/' || vid || '/hqdefault.jpg',
    'description', '', 'transcript', NULL, 'summary', ''
  );
  UPDATE public.collections_videos SET videos = videos || jsonb_build_array(entry) WHERE id = target_id;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_collection(target_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.can_manage_collection(target_id) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  DELETE FROM public.collection_video_reviews WHERE collection_id = target_id;
  DELETE FROM public.collections_videos WHERE id = target_id;
END;
$$;

REVOKE ALL ON FUNCTION public.can_manage_collection(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_collection_processed(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.append_collection_video(uuid, jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_collection(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_collection(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.set_collection_processed(uuid, boolean) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.append_collection_video(uuid, jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.delete_collection(uuid) TO authenticated, service_role;