import { describe, expect, it } from 'vitest';
import { berekenStatistiek, telWoorden, hoeAfgevinkt, maandAanmoediging, schoneStatistiek, leegStatistiek } from '../src/bijbelstats.js';

const rooster = [
  { d: 1, ot: 'Genesis 1', nt: 'Matteüs 1', s: 600 },
  { d: 2, ot: 'Genesis 2', nt: 'Matteüs 2', s: 600 },
  { d: 3, ot: 'Genesis 3', nt: 'Matteüs 3', s: 600 },
  { d: 4, ot: 'Genesis 4', nt: 'Matteüs 4', s: 600 },
];

describe('statistieken leesplan', () => {
  const voortgang = {
    1: { ot: '2026-12-01', nt: '2026-12-01' },
    2: { ot: '2026-12-02', nt: '2026-12-02' },
    3: { ot: '2026-12-06', nt: '2026-12-06' },
  };
  const stats = {
    ...leegStatistiek(),
    gedeelten: {
      '2:ot': { hoe: 'gelezen', vertaling: 'NBV21', tijd: '2026-12-02T07:10:00' },
      '2:nt': { hoe: 'gelezen', vertaling: 'BGT', tijd: '2026-12-02T07:20:00' },
      '3:ot': { hoe: 'geluisterd', vertaling: 'BB', tijd: '2026-12-06T21:00:00' },
      '3:nt': { hoe: 'geluisterd', vertaling: 'BB', tijd: '2026-12-06T21:00:00' },
    },
    luisteren: { '2026-12-06': 610, '2026-11-30': 300 },
    podcast: { 3: 610 },
    woorden: { '2:ot': 900, '2:nt': 450, '3:ot': 800 },
  };
  const st = berekenStatistiek({ rooster, voortgang, stats, vandaag: '2026-12-09' });

  it('telt dagen, manieren en vertalingen', () => {
    expect(st.dagen).toBe(3);
    expect(st.hoe).toEqual({ gelezen: 2, geluisterd: 2, elders: 0, onbekend: 2 });
    expect(st.vertalingen).toEqual({ NBV21: 1, BGT: 1, BB: 2 });
  });
  it('minuten luisteren en bladzijden (geluisterde tekst telt niet als gelezen)', () => {
    expect(st.minuten).toBe(15);
    expect(st.woorden).toBe(1350);
    expect(st.bladzijden).toBe(3);
  });
  it('pauzes tussen leesdagen, ook de pauze die nu loopt', () => {
    expect(st.pauzes.map((p) => [p.van, p.tot, p.dagen])).toEqual([
      ['2026-12-03', '2026-12-05', 3],
      ['2026-12-07', '2026-12-09', 3],
    ]);
    expect(st.zonderLezen).toBe(6);
    expect(st.start).toBe('2026-12-01');
    expect(st.sindsStart).toBe(9);
  });
  it('per maand: alleen wat in die maand viel', () => {
    const nov = berekenStatistiek({ rooster, voortgang, stats, vandaag: '2026-12-09', van: '2026-11-01', tot: '2026-11-30' });
    expect(nov.dagen).toBe(0);
    expect(nov.minuten).toBe(5);
    const dec = berekenStatistiek({ rooster, voortgang, stats, vandaag: '2026-12-09', van: '2026-12-01', tot: '2026-12-31' });
    expect(dec.dagen).toBe(3);
    expect(dec.periodeDagen).toBe(9);
  });
  it('een Bijbelboek is uit als al zijn gedeelten gelezen zijn', () => {
    const r = [
      { d: 1, ot: 'Ruth 1-2', nt: 'Judas 1' },
      { d: 2, ot: 'Ruth 3-4', nt: '' },
    ];
    const v = { 1: { ot: '2026-12-01', nt: '2026-12-01' }, 2: { ot: '2026-12-03' } };
    expect(berekenStatistiek({ rooster: r, voortgang: v, vandaag: '2026-12-09' }).boekenUit.map((b) => b.code)).toEqual(['RUT', 'JUD']);
  });
  it('dagdeel waarop je het vaakst leest', () => {
    expect(st.dagdelen.ochtend).toBe(2);
    expect(['ochtend', 'avond']).toContain(st.vaakst);
  });
});

describe('woorden tellen', () => {
  const blokken = [
    { k: 'p', v: [[1, 'In het begin schiep God'], [2, 'de hemel en de aarde.']] },
    { k: 'q', r: [[[3, 'Er was licht']], [[null, 'en het was goed']]] },
  ];
  it('hele hoofdstuk en een paar verzen', () => {
    expect(telWoorden(blokken)).toBe(17);
    expect(telWoorden(blokken, '2-3')).toBe(12);
    expect(telWoorden(null)).toBe(0);
  });
});

describe('afvinken en aanmoediging', () => {
  it('podcast (bijna) helemaal gehoord: geluisterd', () => {
    expect(hoeAfgevinkt({ podcast: { 1: 500 } }, rooster[0])).toBe('geluisterd');
    expect(hoeAfgevinkt({ podcast: { 1: 100 } }, rooster[0])).toBe('elders');
  });
  it('vriendelijk, ook als je niet las', () => {
    expect(maandAanmoediging({ dagen: 0, boekenUit: [], zonderLezen: 30, minuten: 0 }, 10)).toMatch(/geeft niets/);
    expect(maandAanmoediging({ dagen: 12, boekenUit: [{ naam: 'Ruth' }, { naam: 'Judas' }], zonderLezen: 3, minuten: 0 }, 50)).toMatch(/Ruth en Judas/);
  });
  it('schoonmaken bij terugzetten', () => {
    const s = schoneStatistiek({ gedeelten: { '1:ot': { hoe: 'gelezen', tijd: 'x' }, kapot: { hoe: 'gelezen' }, '2:nt': { hoe: 'raar' } }, luisteren: { '2026-12-01': 60, nee: 5 } });
    expect(Object.keys(s.gedeelten)).toEqual(['1:ot']);
    expect(s.luisteren).toEqual({ '2026-12-01': 60 });
    expect(schoneStatistiek(null)).toBe(null);
  });
});

describe('geluisterde dagen tellen met de lengte van de podcast', () => {
  it('aangevuld tot de lengte van de aflevering, niet dubbel', () => {
    const r = [{ d: 1, ot: 'Genesis 1', nt: 'Matteüs 1', s: 600 }, { d: 2, ot: 'Genesis 2', nt: 'Matteüs 2', s: 900 }];
    const v = { 1: { ot: '2026-12-05', nt: '2026-12-05' }, 2: { ot: '2026-12-09', nt: '2026-12-09' } };
    const stats = { gedeelten: { '1:ot': { hoe: 'geluisterd' }, '1:nt': { hoe: 'geluisterd' }, '2:ot': { hoe: 'geluisterd' }, '2:nt': { hoe: 'geluisterd' } }, luisteren: { '2026-12-09': 840 }, podcast: { 2: 840 }, woorden: {} };
    expect(berekenStatistiek({ rooster: r, voortgang: v, stats, vandaag: '2026-12-09' }).minuten).toBe(25);
  });
});
