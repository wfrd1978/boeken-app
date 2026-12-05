import { describe, expect, it } from 'vitest';
import { schoonProfiel } from '../src/backup.js';

describe('profiel uit een backup', () => {
  it('neemt over wat in de backup staat', () => {
    expect(schoonProfiel({ naam: 'Anna', overMij: 'x', lezersprofiel: 'y', bieb: true })).toEqual({ naam: 'Anna', overMij: 'x', lezersprofiel: 'y', bieb: true });
  });

  it('neemt statistieken en leesdoelen mee, als ze geldig zijn', () => {
    expect(schoonProfiel({ naam: 'C', statsVanaf: '2026-03', leesdoelen: { 2026: 20, x: 3 } })).toEqual({ naam: 'C', statsVanaf: '2026-03', leesdoelen: { 2026: 20 } });
    expect(schoonProfiel({ naam: 'D', statsVanaf: 'maart', overMij: 5 })).toEqual({ naam: 'D' });
  });

  it('laat velden weg die niet in de backup staan (dan blijven de huidige staan)', () => {
    expect(Object.keys(schoonProfiel({ naam: 'E' }))).toEqual(['naam']);
  });

  it('weigert iets dat geen profiel is', () => {
    expect(schoonProfiel(null)).toBeNull();
    expect(schoonProfiel('tekst')).toBeNull();
  });
});
