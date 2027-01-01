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
    expect(l.map((x) => x.naam)).toEqual(expect.arrayContaining(['Nederlands Dagblad', 'Reformatorisch Dagblad', 'CIP', 'De Nieuwe Koers', 'EO Visie', 'CVandaag', 'Hebban', 'Thrillzone']));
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

import { isRecensie, gevondenRecensies } from '../src/recensies.js';
describe('recensies die de app vooraf vindt', () => {
  const boek = { titel: 'Het diner', auteurs: ['Herman Koch'] };
  it('herkent een recensie aan titel en achternaam', () => {
    expect(isRecensie({ title: { rendered: 'Recensie: Herman Koch &#8211; <em>Het diner</em>' }, link: 'https://www.tzum.info/2026/11/recensie-herman-koch-het-diner-2/' }, boek)).toBe(true);
    expect(isRecensie({ title: { rendered: 'Doelloos' }, link: 'https://www.literairnederland.nl/recensie-herman-koch-het-diner/' }, boek)).toBe(true);
    expect(isRecensie({ title: { rendered: 'Podcast: Herman Koch over Het diner' }, link: 'https://www.tzum.info/podcast-herman-koch/' }, boek)).toBe(false);
    expect(isRecensie({ title: { rendered: 'Recensie: Leo Pleysier – Sta bij' }, link: 'https://www.tzum.info/recensie-leo-pleysier-sta-bij/' }, boek)).toBe(false);
  });
  it('geeft alleen bronnen met een recensie terug', async () => {
    const haal = async (url) => ({ ok: true, json: async () => url.includes('tzum')
      ? [{ title: { rendered: 'Recensie: Herman Koch – Het diner' }, link: 'https://www.tzum.info/recensie-herman-koch-het-diner/' }]
      : [{ title: { rendered: 'Beste boeken' }, link: 'https://www.literairnederland.nl/beste-boeken/' }] });
    expect(await gevondenRecensies(boek, haal)).toEqual([{ naam: 'Tzum', url: 'https://www.tzum.info/recensie-herman-koch-het-diner/' }]);
  });
});
