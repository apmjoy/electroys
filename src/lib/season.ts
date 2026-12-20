// Seasonal theme. The site is rebuilt every morning, so the season switches on
// and off by itself: Christmas from Nov 20 through Christmas Day, then a
// "gift card" New Year stretch until Jan 6. Times are US Central (Electroys HQ).
// An inline script in Base.astro also drops the theme in the browser the moment
// it ends, in case a visitor has a page cached from the day before.

export type Phase = 'christmas' | 'newyear';

export interface Season {
  phase: Phase;
  /** Sleeps (nights) left until Christmas morning; 0 on Christmas Day. */
  sleeps: number;
  christmas: Date;
  /** When the whole seasonal theme ends (ms since epoch). */
  endsAt: number;
}

const central = (y: number, m: number, d: number) => new Date(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T00:00:00-06:00`);

export function seasonFor(now = new Date()): Season | null {
  // The year as seen in Central time, so New Year's Eve doesn't flip early.
  const y = new Date(now.getTime() - 6 * 3600e3).getUTCFullYear();
  for (const year of [y, y - 1]) {
    const start = central(year, 11, 20);
    const christmas = central(year, 12, 25);
    const boxing = central(year, 12, 26);
    const end = central(year + 1, 1, 7);
    if (now < start || now >= end) continue;
    const phase: Phase = now < boxing ? 'christmas' : 'newyear';
    const sleeps = Math.max(0, Math.ceil((christmas.getTime() - now.getTime()) / 864e5));
    return { phase, sleeps, christmas, endsAt: end.getTime() };
  }
  return null;
}

// SEASON_NOW=2026-12-28T12:00:00Z previews another date locally (dev/build only).
export const season = seasonFor(process.env.SEASON_NOW ? new Date(process.env.SEASON_NOW) : new Date());
