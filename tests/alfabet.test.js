import { describe, expect, it } from 'vitest';
import { letterVan, doelVoor } from '../src/alfabet.js';

describe('letterbalk', () => {
  it('letterVan', () => {
    expect(letterVan('Ëlla')).toBe('E');
    expect(letterVan('  dahl')).toBe('D');
    expect(letterVan('1984')).toBe('#');
    expect(letterVan('')).toBe('#');
  });
  it('doelVoor springt naar de eerstvolgende letter die er is', () => {
    const er = new Set(['A', 'D', 'K']);
    expect(doelVoor('D', er)).toBe('D');
    expect(doelVoor('B', er)).toBe('D');
    expect(doelVoor('Z', er)).toBe('K');
    expect(doelVoor('A', new Set())).toBe(null);
  });
});
