import { describe, expect, it } from 'vitest';
import { jaarRapport } from '../src/analyse.js';
import { lezersType, wrappedKaarten, samenvattingRegels, wrappedVanzelf, tegelTekst } from '../src/wrapped.js';

const b = (titel, auteur, cat, datum, extra = {}) => ({ titel, auteurs: [auteur], status: 'Gelezen', leesdata: [datum], categorie: cat, ...extra });

describe('Boeken Wrapped', () => {
  const boeken = [
    b('A', 'Jo Nesbø', 'Thriller & spanning', '2026-03-01', { sterren: 5, paginas: 400, leesvorm: 'ebook' }),
    b('B', 'Jo Nesbø', 'Thriller & spanning', '2026-03-20', { sterren: 4, paginas: 300, leesvorm: 'ebook' }),
    b('C', 'Iemand', 'Sport', '2026-07-02', { sterren: 3, paginas: 500, leesvorm: 'papier' }),
    b('D', 'Oud', 'Sport', '2025-05-01'),
    { ...b('E', 'Weg', 'Sport', '2026-08-01'), status: 'Gestopt' },
  ];
  const r = jaarRapport(boeken, '2026');

  it('kiest het lezerstype op het topgenre', () => {
    expect(lezersType(r).naam).toBe('De speurneus');
  });

  it('wordt alleslezer bij een brede smaak', () => {
    const breed = jaarRapport(
      ['Sport', 'Oorlog & geschiedenis', 'Overig', 'Roman & humor'].map((c, i) => b(`T${i}`, `S${i}`, c, '2026-01-01')),
      '2026'
    );
    expect(lezersType(breed).naam).toBe('De alleslezer');
  });

  it('maakt de kaarten in volgorde, met vergelijking en topschrijver', () => {
    const k = wrappedKaarten(r);
    expect(k.map((x) => x.soort)).toEqual(['intro', 'aantal', 'maanden', 'genre', 'schrijvers', 'langste', 'hoogtepunten', 'type', 'slot']);
    expect(k[1]).toMatchObject({ aantal: 3, bladzijden: 1200, vergelijking: '2 meer dan in 2025' });
    expect(k[2].drukste).toBe('maart');
    expect(k[3]).toMatchObject({ naam: 'Thriller & spanning', procent: 67 });
    expect(k[4].top).toEqual({ naam: 'Jo Nesbø', aantal: 2 });
    expect(k[5].langste.paginas).toBe(500);
    expect(k[5].vorm).toEqual({ naam: 'E-book', procent: 67 });
  });

  it('heeft alleen een intro als er niets gelezen is', () => {
    expect(wrappedKaarten(jaarRapport(boeken, '2024')).map((x) => x.soort)).toEqual(['intro']);
  });

  it('zet de samenvatting in regels', () => {
    const slot = wrappedKaarten(r).at(-1);
    expect(samenvattingRegels(slot)).toEqual([
      ['boeken gelezen', '3'],
      ['bladzijden', '1.200'],
      ['topgenre', 'Thriller & spanning'],
      ['meest gelezen schrijver', 'Jo Nesbø'],
      ['boek met vijf sterren', '1'],
    ]);
  });

  it('zet zinnen uit recensies en de boeken die nog wachten op eigen kaarten', () => {
    const met = [...boeken, b('F', 'Nieuw', 'Overig', '2026-09-01', { recensie: 'Wat een boek. Echt.', sterren: 4 })];
    const k = wrappedKaarten(jaarRapport(met, '2026'), { wil: [11, 12] });
    expect(k.find((x) => x.soort === 'quote')).toMatchObject({ titel: 'F', zin: 'Wat een boek.' });
    expect(k.find((x) => x.soort === 'vooruit')).toMatchObject({ volgendJaar: 2027, aantal: 2, ids: [11, 12] });
    expect(k.at(-1).soort).toBe('slot');
  });

  it('opent vanzelf op 31 december en in januari, één keer', () => {
    expect(wrappedVanzelf(new Date(2026, 11, 30))).toBe('');
    expect(wrappedVanzelf(new Date(2026, 11, 31))).toBe('2026');
    expect(wrappedVanzelf(new Date(2027, 0, 5))).toBe('2026');
    expect(wrappedVanzelf(new Date(2027, 0, 5), '2026')).toBe('');
    expect(wrappedVanzelf(new Date(2027, 1, 1))).toBe('');
  });

  it('heeft een tegeltekst voor en na 31 december', () => {
    expect(tegelTekst(new Date(2026, 11, 4)).regel).toContain('over 27 dagen');
    expect(tegelTekst(new Date(2026, 11, 30)).regel).toContain('morgen al');
    expect(tegelTekst(new Date(2026, 11, 31)).kop).toBe('Je leesjaar staat klaar');
  });
});
