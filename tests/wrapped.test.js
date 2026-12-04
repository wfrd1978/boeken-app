import { describe, expect, it } from 'vitest';
import { jaarRapport } from '../src/analyse.js';
import { lezersType, wrappedKaarten, samenvattingRegels, wrappedVanzelf, tegelTekst, stapel, beginEnEind, genreRace, dunste, leesLeeftijd, quiz } from '../src/wrapped.js';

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
    expect(k.map((x) => x.soort)).toEqual(['intro', 'aantal', 'stapel', 'maanden', 'genre', 'schrijvers', 'langste', 'hoogtepunten', 'type', 'slot']);
    expect(k[1]).toMatchObject({ aantal: 3, bladzijden: 1200, vergelijking: '2 meer dan in 2025' });
    expect(k[2]).toMatchObject({ cm: 9, tekst: '9 centimeter' });
    expect(k[3].drukste).toBe('maart');
    expect(k[4]).toMatchObject({ naam: 'Thriller & spanning', procent: 67 });
    expect(k[5].top).toEqual({ naam: 'Jo Nesbø', aantal: 2 });
    expect(k[6].langste.paginas).toBe(500);
    expect(k[6].vorm).toEqual({ naam: 'E-book', procent: 67 });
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

describe('Wrapped: extra kaarten', () => {
  const v = [
    { id: 1, titel: 'Een', categorie: 'Sport', leesdata: ['2026-01-10'], sterren: 3, paginas: 120, jaar: 1990 },
    { id: 2, titel: 'Twee', categorie: 'Thriller & spanning', leesdata: ['2026-03-05'], sterren: 5, paginas: 600, jaar: 2025 },
    { id: 3, titel: 'Drie', categorie: 'Thriller & spanning', leesdata: ['2026-06-01'], sterren: 4, paginas: 300, jaar: 2020 },
    { id: 4, titel: 'Vier', categorie: 'Sport', leesdata: ['2025-02-01', '2026-11-20'], sterren: 2, paginas: 250, jaar: 2026 },
  ];

  it('rekent de stapel om naar iets bekends', () => {
    expect(stapel(200)).toBeNull();
    expect(stapel(12000)).toMatchObject({ cm: 90, tekst: '90 centimeter', zin: 'Hoger dan een keukentafel.' });
    expect(stapel(28000)).toMatchObject({ tekst: '2,1 meter', zin: 'Bijna zo hoog als een voordeur.' });
  });

  it('vindt het eerste en laatste boek van het jaar, ook bij herlezen', () => {
    expect(beginEnEind(v, '2026')).toEqual({ eerste: { id: 1, datum: '2026-01-10' }, laatste: { id: 4, datum: '2026-11-20' } });
    expect(beginEnEind(v.slice(0, 1), '2026')).toBeNull();
  });

  it('houdt de genre-race bij met wissels van de leiding', () => {
    const race = genreRace(v, '2026');
    expect(race.genres.map((g) => g.naam)).toEqual(['Sport', 'Thriller & spanning']);
    expect(race.wissels).toEqual([
      { genre: 'Sport', maand: '2026-01' },
      { genre: 'Thriller & spanning', maand: '2026-06' },
    ]);
    // In november staat Sport weer gelijk, maar bij gelijke stand blijft de leider voorop.
  });

  it('vindt het dunste boek en de leesleeftijd', () => {
    expect(dunste(v, 2)).toMatchObject({ id: 1, paginas: 120 });
    const l = leesLeeftijd(v, '2026');
    expect(l).toMatchObject({ leeftijd: 11, nieuw: 2, oudste: { id: 1, jaar: 1990 } });
    expect(leesLeeftijd(v.map((b) => ({ ...b, jaar: null })), '2026')).toBeNull();
  });

  it('maakt een quiz met één duidelijke winnaar', () => {
    const q = quiz(v, '2026');
    expect(q.winnaar).toBe(2);
    expect(q.opties.map((o) => o.id).sort()).toEqual([2, 3, 4]);
    expect(quiz(v.map((b) => ({ ...b, sterren: 4 })), '2026')).toBeNull();
  });
});
