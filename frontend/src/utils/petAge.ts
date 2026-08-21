export function ageInWeeks(birthDate: string): number {
  const ms = Date.now() - new Date(birthDate).getTime();
  return Math.max(0, Math.floor(ms / (7 * 24 * 60 * 60 * 1000)));
}

export function formatAge(birthDate: string): string {
  const weeks = ageInWeeks(birthDate);
  if (weeks < 8) return `${weeks} hafta`;
  const months = Math.floor(weeks / 4.345);
  if (months < 24) return `${months} ay`;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths === 0 ? `${years} yaş` : `${years} yaş ${remMonths} ay`;
}

export function formatWeeksAsDuration(weeks: number): string {
  if (weeks < 8) return `${weeks} hafta`;
  const months = Math.round(weeks / 4.345);
  if (months < 24) return `${months} ay`;
  const years = Math.round(months / 12);
  return `${years} yıl`;
}

export type CareItemStatus = "upcoming" | "due" | "recurring";

export function careItemStatus(ageWeeks: number, minAgeWeeks: number, recurring?: boolean): CareItemStatus {
  if (ageWeeks < minAgeWeeks) return "upcoming";
  return recurring ? "recurring" : "due";
}
