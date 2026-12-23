import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getVideoFromLink } from "@/lib/youtube.functions";
import { savedCollectionsOptions } from "@/lib/saved-collections";

export function AddCollectionVideo({ collectionId }: { collectionId: string }) {
  const getVideo = useServerFn(getVideoFromLink);
  const queryClient = useQueryClient();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function addVideo() {
    if (busy || !link.trim()) return;
    setBusy(true); setError(null); setMessage(null);
    try {
      const video = await getVideo({ data: { link: link.trim() } });
      const { data: added, error: dbError } = await supabase.rpc("append_collection_video", {
        target_id: collectionId,
        video: { video_id: video.videoId, title: video.title, channel_title: video.channelTitle },
      });
      if (dbError) throw new Error("La vidéo n’a pas pu être ajoutée à la collection. Réessayez.");
      await queryClient.invalidateQueries({ queryKey: savedCollectionsOptions.queryKey });
      setLink("");
      setMessage(added ? "Vidéo ajoutée à la collection." : "Cette vidéo est déjà dans la collection.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "La vidéo n’a pas pu être ajoutée.");
    } finally { setBusy(false); }
  }

  return <form className="mt-6 space-y-2" onSubmit={(e) => { e.preventDefault(); void addVideo(); }}>
    <label htmlFor="collection-video-link" className="text-sm font-bold text-foreground">Vidéo à visionner</label>
    <div className="flex flex-col gap-2 sm:flex-row">
      <input id="collection-video-link" type="url" value={link} onChange={(e) => setLink(e.target.value)} disabled={busy} placeholder="Collez ici un lien YouTube" className="h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 text-sm text-foreground" required />
      <Button type="submit" disabled={busy || !link.trim()} className="h-11 shrink-0">{busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}{busy ? "Ajout…" : "Ajouter à la collection"}</Button>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {message && <p role="status" className="text-sm text-foreground">{message}</p>}
  </form>;
}