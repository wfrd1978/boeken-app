import { describe, it, expect } from 'vitest';
import { terugblikVoorTop, PROFIEL_BLOKKEN } from '../src/inrichten.js';

describe('Terugblikken boven de vijfsterrenboeken', () => {
  it('staat zo in de vaste volgorde', () => {
    const ids = PROFIEL_BLOKKEN.map((b) => b.id);
    expect(ids.indexOf('terugblik')).toBeLessThan(ids.indexOf('top'));
  });
  it('zet een eigen indeling één plek goed en laat de rest staan', () => {
    const uit = terugblikVoorTop([{ id: 'tegels', aan: true }, { id: 'top', aan: true }, { id: 'leesdoel', aan: false }, { id: 'terugblik', aan: true }]);
    expect(uit.map((x) => x.id)).toEqual(['tegels', 'terugblik', 'top', 'leesdoel']);
    expect(uit.find((x) => x.id === 'leesdoel').aan).toBe(false);
  });
  it('verandert niets als het al goed staat of een blok ontbreekt', () => {
    const goed = [{ id: 'terugblik', aan: true }, { id: 'top', aan: true }];
    expect(terugblikVoorTop(goed)).toEqual(goed);
    expect(terugblikVoorTop([{ id: 'top', aan: true }])).toEqual([{ id: 'top', aan: true }]);
  });
});
