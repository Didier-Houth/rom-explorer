CREATE OR REPLACE FUNCTION public.restore_one_video(target_video_id text, target_identifier text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE moved integer;
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin') AND (target_identifier IS NULL OR target_identifier IS DISTINCT FROM public.current_identifier()) THEN
   RAISE EXCEPTION 'Accès refusé';
 END IF;
 -- Un-archive the approvals first: without an origin collection the archive must stay untouched.
 UPDATE public.collection_video_reviews r SET archived_at=NULL FROM public.collections_videos c
 WHERE c.id=r.collection_id AND r.video_id=target_video_id AND r.status='approved' AND r.archived_at IS NOT NULL AND (target_identifier IS NULL OR c.contributor_identifier=target_identifier);
 GET DIAGNOSTICS moved=ROW_COUNT;
 IF moved = 0 THEN
   RAISE EXCEPTION 'Cette vidéo reste dans les archives : sa collection d''origine n''existe plus.';
 END IF;
 UPDATE public.validated_video_archives a SET videos=COALESCE((SELECT jsonb_agg(x) FROM jsonb_array_elements(a.videos) x WHERE x->>'video_id' IS DISTINCT FROM target_video_id),'[]'::jsonb)
 WHERE (target_identifier IS NULL OR a.contributor_identifier=target_identifier) AND EXISTS (SELECT 1 FROM jsonb_array_elements(a.videos) y WHERE y->>'video_id'=target_video_id);
 DELETE FROM public.validated_video_archives a WHERE jsonb_array_length(a.videos)=0 AND (target_identifier IS NULL OR a.contributor_identifier=target_identifier);
 RETURN moved;
END $f$;

REVOKE ALL ON FUNCTION public.restore_one_video(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.restore_one_video(text,text) TO authenticated;