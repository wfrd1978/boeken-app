import { describe, it, expect } from 'vitest';
import { vlag, telLanden, landNaam } from '../src/landen.js';
import { wrappedKaarten } from '../src/wrapped.js';
import { jaarRapport } from '../src/analyse.js';

describe('landen van schrijvers', () => {
  it('maakt een vlaggetje van een landcode', () => {
    expect(vlag('SE')).toBe('🇸🇪');
    expect(vlag('')).toBe('');
  });
  it('telt schrijvers per land, meeste eerst; onbekend telt niet', () => {
    expect(telLanden({ a: 'US', b: 'NL', c: 'US', d: '' })).toEqual([{ code: 'US', aantal: 2 }, { code: 'NL', aantal: 1 }]);
  });
  it('geeft de Nederlandse naam van een land', () => {
    expect(landNaam('NO')).toBe('Noorwegen');
  });
});

describe('Wrapped met landen en verfilmingen', () => {
  const boeken = [1, 2, 3].map((i) => ({ id: i, titel: `Boek ${i}`, auteurs: [`Schrijver ${i}`], status: 'Gelezen', leesdata: [`2026-0${i}-10`] }));
  const r = jaarRapport(boeken, '2026');
  it('toont de landenkaart pas vanaf twee landen', () => {
    expect(wrappedKaarten(r, { landen: [{ code: 'NL', aantal: 3 }] }).some((k) => k.soort === 'landen')).toBe(false);
    expect(wrappedKaarten(r, { landen: [{ code: 'NL', aantal: 2 }, { code: 'SE', aantal: 1 }] }).find((k) => k.soort === 'landen').aantal).toBe(2);
  });
  it('toont verfilmde boeken, hooguit vier', () => {
    const films = Array.from({ length: 6 }, (_, i) => ({ id: i, titel: `Boek ${i}`, film: `Film ${i}`, jaar: 2020, serie: false }));
    const k = wrappedKaarten(r, { films }).find((x) => x.soort === 'films');
    expect(k.aantal).toBe(6);
    expect(k.films).toHaveLength(4);
  });
});

describe('land in een zin', () => {
  it('zet er een lidwoord bij waar dat hoort', async () => {
    const { landInZin } = await import('../src/landen.js');
    expect(landInZin('US')).toBe('de Verenigde Staten');
    expect(landInZin('SE')).toBe('Zweden');
  });
});
