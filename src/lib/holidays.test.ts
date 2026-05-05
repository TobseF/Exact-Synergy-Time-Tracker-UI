import { describe, expect, it } from 'vitest';
import { generateBWHolidays } from './holidays';

describe('generateBWHolidays', () => {
  it('berechnet fuer 2027 die BW-Feiertage unveraendert', () => {
    const holidays2027 = generateBWHolidays(2027);

    const expectedDateKeys = [
      '2027-01-01',
      '2027-01-06',
      '2027-03-26',
      '2027-03-29',
      '2027-05-01',
      '2027-05-06',
      '2027-05-17',
      '2027-05-27',
      '2027-10-03',
      '2027-11-01',
      '2027-12-25',
      '2027-12-26',
    ];

    expect(Object.keys(holidays2027).sort()).toEqual(expectedDateKeys);

    for (const key of expectedDateKeys) {
      expect(holidays2027[key]?.active).toBe(true);
    }

    expect(holidays2027['2027-01-01']?.name).toBe('Neujahr');
    expect(holidays2027['2027-01-06']?.name).toBe('Heilige Drei Könige');
    expect(holidays2027['2027-03-26']?.name).toBe('Karfreitag');
    expect(holidays2027['2027-03-29']?.name).toBe('Ostermontag');
    expect(holidays2027['2027-05-01']?.name).toBe('Tag der Arbeit');
    expect(holidays2027['2027-05-06']?.name).toBe('Christi Himmelfahrt');
    expect(holidays2027['2027-05-17']?.name).toBe('Pfingstmontag');
    expect(holidays2027['2027-05-27']?.name).toBe('Fronleichnam');
    expect(holidays2027['2027-10-03']?.name).toBe('Tag der Deutschen Einheit');
    expect(holidays2027['2027-11-01']?.name).toBe('Allerheiligen');
    expect(holidays2027['2027-12-25']?.name).toBe('1. Weihnachtsfeiertag');
    expect(holidays2027['2027-12-26']?.name).toBe('2. Weihnachtsfeiertag');
  });
});

