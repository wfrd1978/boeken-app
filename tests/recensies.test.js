import { describe, it, expect } from 'vitest';
import { kaleTitel, recensieLinks, ZICHTBAAR } from '../src/recensies.js';

describe('recensies elders', () => {
  it('zoekt op de titel zonder ondertitel', () => {
    expect(kaleTitel('De radicale uitbanning van haast: hoe je emotioneel gezond blijft')).toBe('De radicale uitbanning van haast');
    expect(kaleTitel('Judas - Astrid Holleeder')).toBe('Judas');
    expect(kaleTitel('Vaim Hotel')).toBe('Vaim Hotel');
  });

  it('eerst Volkskrant, Trouw en Google (AI), de rest achter Meer', () => {
    const l = recensieLinks({ titel: 'Het diner', auteurs: ['Herman Koch'] });
    expect(ZICHTBAAR).toBe(3);
    expect(l.slice(0, 5).map((x) => x.naam)).toEqual(['de Volkskrant', 'Trouw', 'Google (AI)', 'AD', 'Het Parool']);
    expect(l.map((x) => x.naam)).toEqual(expect.arrayContaining(['Nederlands Dagblad', 'Reformatorisch Dagblad', 'CIP', 'De Nieuwe Koers', 'EO Visie', 'CVandaag', 'Hebban', 'Tzum', 'Literair Nederland', 'Thrillzone']));
    expect(l[0].url).toBe('https://www.volkskrant.nl/zoeken/resultaten/?type=all_articles&sortBy=relevance&query=Het%20diner%20Koch');
    expect(l[3].url).toBe('https://www.ad.nl/zoeken/?query=Het%20diner%20Koch');
    expect(l[2].url.startsWith('https://www.google.com/search?q=')).toBe(true);
    const rd = l.find((x) => x.naam === 'Reformatorisch Dagblad').url;
    expect(rd.startsWith('https://duckduckgo.com/?q=')).toBe(true);
    expect(decodeURIComponent(rd.split('q=')[1])).toBe('\\recensie "Het diner" Koch site:rd.nl');
    const dertien = recensieLinks({ titel: 'Dertien', auteurs: ['Cavanagh, Steve'] });
    expect(decodeURIComponent(dertien.find((x) => x.naam === 'Thrillzone').url)).toContain('"Dertien" Cavanagh site:thrillzone.nl');
    expect(recensieLinks({ titel: '' })).toEqual([]);
  });
});
