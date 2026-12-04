import { describe, expect, it } from 'vitest';
import { jaarRapport } from '../src/analyse.js';
import { lezersType, wrappedKaarten, samenvattingRegels } from '../src/wrapped.js';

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
});
