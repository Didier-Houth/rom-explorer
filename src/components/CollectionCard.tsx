import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { savedCollectionsOptions, videoReviewsOptions } from "@/lib/saved-collections";
import type { SavedCollection } from "@/lib/video-reviews";

// Carte d'une collection enregistrée, avec le rangement dans « Collections traitées » et la suppression.
export function CollectionCard({ collection: c }: { collection: SavedCollection }) {
  const queryClient = useQueryClient();
  const processed = Boolean(c.processed_at);

  async function move() {
    const { error } = await supabase.rpc("set_collection_processed", { target_id: c.id, processed: !processed });
    if (error) { toast.error("Le transfert n’a pas pu être fait. Réessayez."); return; }
    toast.success(processed ? "Collection remise dans « Mes collections »" : "Collection transférée dans « Collections traitées »");
    await queryClient.invalidateQueries({ queryKey: savedCollectionsOptions.queryKey });
  }

  async function remove() {
    if (!window.confirm(`Supprimer la collection « ${c.name} » ?`)) return;
    const { error } = await supabase.rpc("delete_collection", { target_id: c.id });
    if (error) { toast.error("La collection n’a pas pu être supprimée. Réessayez."); return; }
    toast.success("Collection supprimée");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: savedCollectionsOptions.queryKey }),
      queryClient.invalidateQueries({ queryKey: videoReviewsOptions.queryKey }),
    ]);
  }

  return (
    <div className="flex flex-col rounded-lg border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary">
      <Link to="/collections/$id" params={{ id: c.id }} className="flex-1">
        <p className="break-words font-display text-lg font-bold text-foreground">{c.contributor_identifier ? `${c.contributor_identifier} — ` : ""}{c.name}</p>
        {c.rome_code !== "LIBRE" && <p className="mt-1 text-sm text-muted-foreground">{c.rome_code} · {c.rome_label}</p>}
        <p className="mt-3 text-sm font-semibold text-primary">
          {c.videos.length} vidéo{c.videos.length > 1 ? "s" : ""} · {processed && c.processed_at ? `traitée le ${new Date(c.processed_at).toLocaleDateString("fr-FR")}` : new Date(c.created_at).toLocaleDateString("fr-FR")}
        </p>
      </Link>
      <Button variant="outline" size="sm" className="mt-4" onClick={() => void move()}>
        {processed ? "↩ Remettre dans Mes collections" : "Transférer vers Collections traitées"}
      </Button>
      <Button variant="outline" size="sm" className="mt-2 text-destructive" onClick={() => void remove()}>
        <Trash2 className="size-4" />Supprimer la collection
      </Button>
    </div>
  );
}
