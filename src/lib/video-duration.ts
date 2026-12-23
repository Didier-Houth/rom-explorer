// Durée maximale des vidéos retenues, proposée dans une liste déroulante.
export const DURATION_OPTIONS = [
  { label: "Moins de 2 minutes", seconds: 120 },
  { label: "Moins de 4 minutes", seconds: 240 },
  { label: "Moins de 6 minutes", seconds: 360 },
  { label: "Moins de 8 minutes", seconds: 480 },
] as const;

// "Moins de 4 minutes" est la durée choisie d'office.
export const DEFAULT_MAX_DURATION = 240;

export const MIN_DURATION_SECONDS = 60;

export function durationLabel(seconds: number): string {
  return (
    DURATION_OPTIONS.find((o) => o.seconds === seconds)?.label ??
    "Moins de 4 minutes"
  );
}

// Une vidéo est retenue à partir d'une minute, jusqu'à la limite choisie.
export function isWithinDuration(
  durationSeconds: number,
  maxDurationSeconds: number,
): boolean {
  return durationSeconds >= MIN_DURATION_SECONDS && durationSeconds <= maxDurationSeconds;
}
