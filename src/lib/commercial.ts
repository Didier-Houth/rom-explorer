// Repère les vidéos à caractère commercial (publicité, promotion, vente) pour les placer en fin de liste.
const COMMERCIAL_WORDS = [
  "publicite", "pub ", "promo", "promotion", "code promo", "reduction", "soldes", "offre speciale",
  "achetez", "acheter", "commandez", "boutique", "shop", "sponsor", "sponsorise", "partenariat",
  "unboxing", "test produit", "avis produit", "meilleur prix", "black friday", "abonnez-vous a notre offre",
  "franchise", "devenir franchise", "formation payante", "inscrivez-vous", "lien en description",
];

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function commercialScore(v: { title: string; description?: string; channelTitle?: string }): number {
  const text = ` ${normalize(`${v.title} ${v.description ?? ""} ${v.channelTitle ?? ""}`)} `;
  return COMMERCIAL_WORDS.reduce((n, w) => (text.includes(w) ? n + 1 : n), 0);
}

export function isCommercial(v: { title: string; description?: string; channelTitle?: string }): boolean {
  return commercialScore(v) > 0;
}

/** Non commerciales d'abord, puis par durée croissante. */
export function compareNonCommercialFirst<T extends { title: string; description?: string; channelTitle?: string; durationSeconds: number }>(a: T, b: T): number {
  const d = Number(isCommercial(a)) - Number(isCommercial(b));
  return d !== 0 ? d : a.durationSeconds - b.durationSeconds;
}
