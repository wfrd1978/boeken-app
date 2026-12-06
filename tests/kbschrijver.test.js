import { describe, it, expect } from 'vitest';
import { naamDelen } from '../src/kb.js';

describe('naamDelen (schrijver opzoeken bij de KB)', () => {
  it('splitst voornaam en achternaam', () => {
    expect(naamDelen('Jussi Adler-Olsen')).toEqual({ voornaam: 'Jussi', familie: ['Adler-Olsen'] });
  });
  it('kent tussenvoegsels in de schrijfwijzen van de KB', () => {
    expect(naamDelen('Michel van Egmond')).toEqual({ voornaam: 'Michel', familie: ['Egmond', 'van Egmond', 'Egmond, van'] });
  });
  it('neemt bij een middelste naam alles na de voornaam als achternaam', () => {
    expect(naamDelen('Joel C. Rosenberg').voornaam).toBe('Joel');
  });
  it('geeft niets bij één woord', () => {
    expect(naamDelen('Anoniem')).toBeNull();
  });
});
