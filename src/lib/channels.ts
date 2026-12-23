export type Channel = { name: string; desc: string; note?: string };

export const CHANNELS: Channel[] = [
  { name: "AFDAS", desc: "Culture, communication, médias, sport et loisirs" },
  { name: "AFPA", desc: "Métiers et formations dans des secteurs très variés" },
  { name: "AFPI Centre Val de Loire - Trajectoire Industrie", desc: "Métiers et formations de l’industrie" },
  { name: "AFT", desc: "Transport et logistique" },
  { name: "Agence de l'Orientation et des Métiers", desc: "Découverte des métiers et témoignages" },
  { name: "Association La place des métiers", desc: "Différents métiers et parcours" },
  { name: "Avec l'Industrie Automobile", desc: "Industrie automobile" },
  { name: "Avec l'Industrie", desc: "Métiers de l’industrie" },
  { name: "BTP CFA HAUTS-DE-FRANCE", desc: "Bâtiment et travaux publics" },
  { name: "Cap Métiers Nouvelle-Aquitaine", desc: "Métiers, secteurs et orientation" },
  { name: "Construction BTP", desc: "Construction et BTP" },
  { name: "FEDERATION DES INDUSTRIES NAUTIQUES", desc: "Industrie nautique" },
  { name: "FFB - Fédération Française du Bâtiment", desc: "Bâtiment" },
  { name: "FIB Fédération des Industriels de la préfa Béton", desc: "Béton préfabriqué" },
  { name: "France Travail", desc: "Métiers, secteurs et parcours", note: "À privilégier" },
  { name: "Grâce à la Chimie", desc: "Filière chimie" },
  { name: "Hellowork", desc: "Témoignages emploi et métiers", note: "Très riche" },
  { name: "Ici c'est ma place", desc: "Métiers, entreprises, opportunités", note: "Vidéos longues, qualitatives" },
  { name: "J'investis l'avenir", desc: "Secteurs d’avenir" },
  { name: "Le Forem", desc: "Secteurs variés", note: "Vidéos souvent anciennes" },
  { name: "LeemFrance", desc: "Industrie pharmaceutique" },
  { name: "LetudiantTV", desc: "Métiers et témoignages" },
  { name: "Metiers - services auto", desc: "Services de l’automobile" },
  { name: "Métiers-Hôtel-Resto", desc: "Hôtellerie-restauration" },
  { name: "Ministère de la Culture", desc: "Secteur culturel" },
  { name: "Ministère de l'Économie et des Finances", desc: "Administrations économiques et financières" },
  { name: "Ministère de l'Intérieur", desc: "Sécurité intérieure et administration" },
  { name: "Ministère du Travail", desc: "Emploi, formation, insertion" },
  { name: "Ministère Éducation nationale", desc: "Métiers de l’éducation" },
  { name: "Ministère Enseignement supérieur et Recherche", desc: "Enseignement supérieur et recherche" },
  { name: "Myfuture replays", desc: "Témoignages de professionnels" },
  { name: "OPCO 2i", desc: "Industries" },
  { name: "Opco Atlas", desc: "Finance, conseil, numérique, ingénierie" },
  { name: "Opco EP", desc: "Entreprises de proximité" },
  { name: "OPCO Mobilités", desc: "Transport, logistique, mobilité" },
  { name: "OPCO Santé", desc: "Santé" },
  { name: "OPCO Santé Occitanie", desc: "Sanitaire, social, médico-social" },
  { name: "Orientation Centre-Val de Loire", desc: "Métiers et formations de la région" },
  { name: "Ouest-France", desc: "Métiers divers" },
  { name: "Parcours Métiers TV", desc: "Vidéos métiers et parcours professionnels (parcoursmetiers.tv)" },
  { name: "Parlons Verre", desc: "Filière du verre" },
  { name: "Pôle formation UIMM Occitanie", desc: "Industrie" },
  { name: "SERCE", desc: "Transition énergétique et numérique" },
  { name: "UIMM La Fabrique de l'Avenir", desc: "Industrie" },
  { name: "UNICEM", desc: "Carrières et matériaux de construction" },
  { name: "UVED", desc: "Environnement et développement durable" },
  { name: "WorldSkills France", desc: "Métiers artisanaux" },
  { name: "WorldSkills, La Série", desc: "Métiers artisanaux" },
];

export function buildYoutubeUrl(job: string, channel: string) {
  const q = [job.trim(), channel ? `"${channel}"` : "", channel ? "" : "métier"].filter(Boolean).join(" ");
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

export function buildQuery(job: string, channel: string) {
  return [job.trim(), channel ? `"${channel}"` : "métier"].filter(Boolean).join(" ");
}
