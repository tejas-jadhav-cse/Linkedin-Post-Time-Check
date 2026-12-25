import { describe, expect, it } from 'vitest';
import { formatDate, formatOffset, formatTime, formatZoneName, getRelative, isValidZone, listZones } from '../src/lib/time';

const NY = 'America/New_York';
const at = (iso: string) => Date.parse(iso);
const time = (iso: string, zone: string) => formatTime(at(iso), zone, 'en-GB');

describe('timezone conversion', () => {
  it('jumps an hour when US clocks go forward', () => {
    expect(time('2024-03-10T06:59:59Z', NY)).toBe('1:59:59');
    expect(time('2024-03-10T07:00:00Z', NY)).toBe('3:00:00');
    expect(formatOffset(at('2024-03-10T06:59:59Z'), NY)).toBe('UTC-05:00');
    expect(formatOffset(at('2024-03-10T07:00:00Z'), NY)).toBe('UTC-04:00');
  });

  it('tells the repeated hour apart when US clocks go back', () => {
    const [first, second] = ['2024-11-03T05:30:00Z', '2024-11-03T06:30:00Z'];
    expect(time(first, NY)).toBe(time(second, NY));
    expect(formatZoneName(at(first), NY)).toBe('Eastern Daylight Time');
    expect(formatZoneName(at(second), NY)).toBe('Eastern Standard Time');
  });

  it('uses the offset at publication, not today’s', () => {
    expect(formatOffset(at('2024-01-15T12:00:00Z'), 'Europe/London')).toBe('UTC+00:00');
    expect(formatOffset(at('2024-07-15T12:00:00Z'), 'Europe/London')).toBe('UTC+01:00');
  });

  it('handles half-hour offsets and the date changing', () => {
    expect(formatOffset(at('2024-06-12T20:00:00Z'), 'Asia/Kolkata')).toBe('UTC+05:30');
    expect(formatDate(at('2024-06-12T20:00:00Z'), 'Asia/Kolkata', 'en-GB')).toContain('13 June 2024');
    expect(formatDate(at('2024-06-12T20:00:00Z'), 'UTC', 'en-GB')).toContain('12 June 2024');
  });

  it('never uses a bare offset as a zone name', () => {
    const names = listZones().map((zone) => formatZoneName(at('2024-01-15T12:00:00Z'), zone));
    expect(names.filter((name) => /^GMT([+-]|$)/.test(name))).toEqual([]);
  });

  it('only offers zones it can format', () => {
    expect(listZones().every(isValidZone)).toBe(true);
    expect(isValidZone('Mars/Olympus')).toBe(false);
  });
});

describe('getRelative', () => {
  const now = at('2024-03-31T12:00:00Z');
  it.each([
    ['2024-03-31T12:02:00Z', 'just now'],
    ['2024-03-31T11:59:01Z', 'just now'],
    ['2024-03-31T11:59:00Z', '1 minute ago'],
    ['2024-03-31T10:00:00Z', '2 hours ago'],
    ['2024-03-28T12:00:00Z', '3 days ago'],
    ['2024-03-01T12:00:00Z', '30 days ago'],
    ['2024-02-29T12:00:00Z', '1 month ago'],
    ['2023-03-31T12:00:01Z', '11 months ago'],
    ['2023-03-31T12:00:00Z', '1 year ago'],
    ['2021-12-01T00:00:00Z', '2 years ago'],
  ])('%s is %s', (iso, expected) => {
    expect(getRelative(at(iso), now).text).toBe(expected);
  });
});
