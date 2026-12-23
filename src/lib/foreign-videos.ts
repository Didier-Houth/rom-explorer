// Écarte les vidéos produites hors de France (métropole et outre-mer) : Belgique, Suisse, Québec/Canada, Maghreb, Afrique…
const FOREIGN_CHANNELS = [
  "le forem", "actiris", "ifapme", "province de luxembourg", "chu ucl namur", "cdm namur", "fun radio belgique",
  "bodarwe", "rtbf", "orientation.ch", "villelausanne", "essr - ecole de sante de suisse romande", "rts",
  "radio-canada", "forces armees canadiennes", "skills ontario", "montreal international", "fed group canada",
  "agenda du quebec", "michaudville", "josee legault", "csmoca", "emploi quebec", "tele-quebec", "onf",
  "ingecoform morocco", "bouebdelli university", "congo digit", "bicec", "longonya", "souriresdegypte", "le yemen",
  "monaco chpg", "tekna design srl",
];
const FOREIGN_WORDS = [
  "belgique", "wallonie", "bruxelles", "suisse romande", "geneve", "lausanne", "quebec", "canada", "montreal",
  "ontario", "maroc", "morocco", "algerie", "tunisie", "senegal", "cote d'ivoire", "cameroun", "congo", "kinshasa",
  "madagascar", "haiti", "luxembourg (be)",
];

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function isForeignVideo(v: { title: string; channelTitle?: string; description?: string }): boolean {
  const channel = normalize(v.channelTitle ?? "");
  if (FOREIGN_CHANNELS.some((c) => channel.includes(c))) return true;
  const text = normalize(`${v.title} ${channel} ${v.description ?? ""}`);
  return FOREIGN_WORDS.some((w) => new RegExp(`\\b${w}\\b`).test(text));
}
