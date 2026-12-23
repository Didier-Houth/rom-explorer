import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FolderCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { CollectionCard } from "@/components/CollectionCard";
import { Button } from "@/components/ui/button";
import { useContributorAuth } from "@/components/ContributorAuth";
import { savedCollectionsOptions } from "@/lib/saved-collections";

export const Route = createFileRoute("/collections/traitees")({
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(savedCollectionsOptions),
  head: () => ({
    meta: [
      { title: "Collections traitées — France Travail" },
      { name: "description", content: "Les collections de vidéos métiers déjà traitées." },
      { property: "og:title", content: "Collections traitées — France Travail" },
      { property: "og:description", content: "Les collections de vidéos métiers déjà traitées." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: ({ error }) => <p role="alert" className="p-6">{error instanceof Error ? error.message : "Erreur de chargement."}</p>,
  notFoundComponent: () => <p className="p-6">Page introuvable.</p>,
  component: TraiteesPage,
});

function TraiteesPage() {
  const { data: rows } = useSuspenseQuery(savedCollectionsOptions);
  const { user } = useContributorAuth();
  const done = rows.filter((c) => c.processed_at);
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild className="h-12 px-6 font-bold uppercase"><Link to="/">← Formulaire recherche</Link></Button>
          <Button asChild variant="link"><Link to="/collections">← Collections enregistrées</Link></Button>
        </div>
        <h1 className="mt-6 flex items-center gap-3 font-display text-4xl font-extrabold text-primary">
          <FolderCheck className="size-9" /> Collections traitées
        </h1>
        {!user && <p className="mt-6 rounded-lg border border-border bg-card p-5">Connectez-vous en haut de la page pour voir vos collections.</p>}
        {user && done.length === 0 && <p className="mt-6 text-muted-foreground">Aucune collection traitée pour l’instant.</p>}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {done.map((c) => <CollectionCard key={c.id} collection={c} />)}
        </div>
      </main>
    </div>
  );
}
