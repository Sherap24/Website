/**
 * One retrospective NotADegen forecast, copied from public/projects/notadegen/dashboard.png:
 * Coventry City v Newcastle United, 12 October 2026. Dixon-Coles adds up to 100.1 because the
 * dashboard rounds to one decimal place.
 */
export const forecastModels = [
  { name: 'League average', home: 43.0, draw: 25.1, away: 31.9 },
  { name: 'Elo', home: 36.1, draw: 25.2, away: 38.7 },
  { name: 'Poisson', home: 17.0, draw: 22.8, away: 60.2 },
  { name: 'Dixon-Coles', home: 16.0, draw: 25.0, away: 59.1 },
];

/** Log loss when the home side wins: only the share given to the home win counts. */
export const homeWinLoss = (homeShare: number) => -Math.log(homeShare / 100);

/** Maps a share onto Archivo's width axis (62-125), reaching full width at 75%. */
export const shareToWidth = (share: number) => 62 + (Math.min(Math.max(share, 0), 75) / 75) * 63;

function list(names: string[]) {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Plain-language verdict for a visitor's home-win share. */
export function verdict(home: number) {
  const beaten = forecastModels.filter((m) => home > m.home).map((m) => m.name);
  const tied = forecastModels.filter((m) => home === m.home).map((m) => m.name);
  if (beaten.length === forecastModels.length) return 'You beat all four.';
  if (!beaten.length && !tied.length) return 'All four beat you.';
  const parts: string[] = [];
  if (beaten.length) parts.push(`beat ${list(beaten)}`);
  if (tied.length) parts.push(`tied with ${list(tied)}`);
  return `You ${parts.join(' and ')}.`;
}
