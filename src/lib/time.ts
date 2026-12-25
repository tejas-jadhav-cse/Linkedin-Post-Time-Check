/** Date and timezone formatting. Intl supplies the DST rules, so none are written by hand. */

const FALLBACK_ZONES = [
  'America/Los_Angeles', 'America/New_York', 'America/Sao_Paulo', 'Europe/London',
  'Europe/Paris', 'Africa/Lagos', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore',
  'Asia/Tokyo', 'Australia/Sydney',
];

export function getLocalZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

export function listZones(): string[] {
  return typeof Intl.supportedValuesOf === 'function'
    ? Intl.supportedValuesOf('timeZone')
    : FALLBACK_ZONES;
}

export function isValidZone(zone: string): boolean {
  try {
    Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export function formatDate(time: number, timeZone: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(time);
}

export function formatShortDate(time: number, timeZone: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  }).format(time);
}

export function formatTime(time: number, timeZone: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone, hour: 'numeric', minute: '2-digit', second: '2-digit',
  }).format(time);
}

function zonePart(time: number, timeZone: string, style: 'long' | 'longOffset'): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: style }).formatToParts(time);
  return parts.find((part) => part.type === 'timeZoneName')?.value ?? timeZone;
}

/** UTC offset in force at that moment, e.g. "UTC+05:30". */
export function formatOffset(time: number, timeZone: string): string {
  const offset = zonePart(time, timeZone, 'longOffset').replace('GMT', 'UTC');
  return offset === 'UTC' ? 'UTC+00:00' : offset;
}

/** Zone name in force at that moment, e.g. "Eastern Daylight Time". */
export function formatZoneName(time: number, timeZone: string): string {
  const name = zonePart(time, timeZone, 'long');
  // Browsers without a name for the zone give a bare offset, which says nothing new.
  return /^GMT([+-]|$)/.test(name) ? zoneLabel(timeZone) : name;
}

export function zoneLabel(zone: string): string {
  return zone.replace(/_/g, ' ');
}

export interface Relative {
  /** Null when it happened under a minute ago. */
  amount: number | null;
  unit: string;
  text: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Whole calendar months between two moments, so "1 year ago" lands on the anniversary. */
function monthsBetween(from: number, to: number): number {
  const a = new Date(from);
  const b = new Date(to);
  const months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  const anchor = new Date(from);
  anchor.setUTCDate(1);
  anchor.setUTCMonth(a.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0)).getUTCDate();
  anchor.setUTCDate(Math.min(a.getUTCDate(), lastDay));
  return anchor.getTime() > to ? months - 1 : months;
}

export function getRelative(time: number, now = Date.now()): Relative {
  const elapsed = now - time;
  if (elapsed < MINUTE) return { amount: null, unit: 'just now', text: 'just now' };

  const months = monthsBetween(time, now);
  const [amount, name] =
    elapsed < HOUR ? [Math.floor(elapsed / MINUTE), 'minute']
    : elapsed < DAY ? [Math.floor(elapsed / HOUR), 'hour']
    : months < 1 ? [Math.floor(elapsed / DAY), 'day']
    : months < 12 ? [months, 'month']
    : [Math.floor(months / 12), 'year'];
  const unit = amount === 1 ? name : `${name}s`;
  return { amount, unit, text: `${amount} ${unit} ago` };
}
