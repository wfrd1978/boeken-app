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
    expect(roman.slice(0, 2).map((l) => l.naam)).toEqual(['de Volkskrant', 'Trouw']);
    // Volkskrant en Trouw zoeken op hun eigen site.
    expect(roman[0].url).toBe('https://www.volkskrant.nl/zoeken/resultaten/?type=all_articles&sortBy=relevance&query=Het%20diner%20Koch');
    expect(roman[1].url).toBe('https://www.trouw.nl/zoeken/resultaten/?type=all_articles&sortBy=relevance&query=Het%20diner%20Koch');
    const nrc = roman.find((l) => l.naam === 'NRC').url;
    // Direct naar de eerste treffer (DuckDuckGo met \ ervoor).
    expect(nrc.startsWith('https://duckduckgo.com/?q=')).toBe(true);
    expect(decodeURIComponent(nrc.split('q=')[1])).toBe('\\recensie "Het diner" Koch site:nrc.nl');
    expect(decodeURIComponent(roman.find((l) => l.naam === 'Tzum').url)).toContain('site:tzum.info');
    expect(roman.find((l) => l.naam === 'Overal').url.startsWith('https://www.google.com/search?q=')).toBe(true);
    const thriller = recensieLinks({ titel: 'Dertien', auteurs: ['Cavanagh, Steve'], categorie: 'Thriller & spanning' });
    expect(decodeURIComponent(thriller.find((l) => l.naam === 'Thrillzone').url)).toContain('"Dertien" Cavanagh site:thrillzone.nl');
    expect(recensieLinks({ titel: '' })).toEqual([]);
  });
});
