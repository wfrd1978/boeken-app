import { describe, it, expect } from 'vitest';
import { kaleTitel, recensieLinks } from '../src/recensies.js';

describe('recensies elders', () => {
  it('zoekt op de titel zonder ondertitel', () => {
    expect(kaleTitel('De radicale uitbanning van haast: hoe je emotioneel gezond blijft')).toBe('De radicale uitbanning van haast');
    expect(kaleTitel('Judas - Astrid Holleeder')).toBe('Judas');
    expect(kaleTitel('Vaim Hotel')).toBe('Vaim Hotel');
  });

  it('maakt zoeklinks per bron, Thrillzone alleen bij thrillers', () => {
    const roman = recensieLinks({ titel: 'Het diner', auteurs: ['Herman Koch'], categorie: 'Roman & humor' });
    expect(roman.map((l) => l.naam)).not.toContain('Thrillzone');
    const nrc = roman.find((l) => l.naam === 'NRC').url;
    expect(decodeURIComponent(nrc)).toContain('recensie "Het diner" Koch site:nrc.nl');
    expect(roman.find((l) => l.naam === 'Tzum').url).toBe('https://www.tzum.info/?s=Het%20diner');
    const thriller = recensieLinks({ titel: 'Dertien', auteurs: ['Cavanagh, Steve'], categorie: 'Thriller & spanning' });
    expect(decodeURIComponent(thriller.find((l) => l.naam === 'Thrillzone').url)).toContain('"Dertien" Cavanagh site:thrillzone.nl');
    expect(recensieLinks({ titel: '' })).toEqual([]);
  });
});
