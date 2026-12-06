import { describe, expect, it } from 'vitest';
import { dagKlaar, huidigeDag, vandaagIso, telKlaar, schoneVoortgang, versLabel, sorteerAantekeningen, schoneBijbelAantekeningen } from '../src/bijbelplan.js';

const rooster = [
  { d: 1, ot: 'Genesis 1', nt: 'Matteüs 1' },
  { d: 2, ot: 'Genesis 2', nt: 'Matteüs 2' },
  { d: 3, ot: 'Genesis 3', nt: '' },
  { d: 4, ot: 'Genesis 4', nt: 'Matteüs 4' },
];

describe('voortgang Bijbel in twee jaar', () => {
  const v = { 1: { ot: '2027-01-01', nt: '2027-01-01' }, 2: { ot: '2027-01-02' }, 3: { ot: '2027-01-03' } };
  it('een dag is klaar als alle gedeelten gelezen zijn', () => {
    expect(dagKlaar(v, rooster[0])).toBe(true);
    expect(dagKlaar(v, rooster[1])).toBe(false);
    expect(dagKlaar(v, rooster[2])).toBe(true); // alleen Oude Testament die dag
  });
  it('op dagen: de eerste ongelezen dag, of de dag die je vandaag hebt voltooid (tot morgen)', () => {
    expect(huidigeDag(rooster, v, '2027-01-05')).toEqual({ dag: 2, klaar: false, volgende: 2 });
    const w = { ...v, 2: { ot: '2027-01-02', nt: '2027-01-05' } };
    expect(huidigeDag(rooster, w, '2027-01-05')).toEqual({ dag: 2, klaar: true, volgende: 4 });
    expect(huidigeDag(rooster, w, '2027-01-06')).toEqual({ dag: 4, klaar: false, volgende: 4 });
  });
  it('alles gelezen', () => {
    const alles = { 1: { ot: 'a', nt: 'a' }, 2: { ot: 'a', nt: 'a' }, 3: { ot: 'a' }, 4: { ot: 'a', nt: 'a' } };
    expect(huidigeDag(rooster, alles, '2030-01-01')).toEqual({ dag: 4, klaar: true, volgende: 0 });
  });
  it('tellen', () => {
    expect(telKlaar(rooster, v)).toBe(2);
  });
  it('datum van vandaag op de telefoon', () => {
    expect(vandaagIso(new Date(2027, 0, 5, 23, 30))).toBe('2027-01-05');
  });
  it('backup: alleen geldige dagen en datums', () => {
    expect(schoneVoortgang({ 1: { ot: '2027-01-01T10:00', nt: 5 }, 999: { ot: '2027-01-01' }, x: {} })).toEqual({ 1: { ot: '2027-01-01' } });
    expect(schoneVoortgang('kapot')).toBe(null);
  });
});

describe('aantekeningen bij de Bijbel', () => {
  it('verzen samenvatten', () => {
    expect(versLabel([7, 5, 6])).toBe('5-7');
    expect(versLabel(['3'])).toBe('3');
    expect(versLabel([])).toBe('');
  });
  it('in de volgorde van de Bijbel', () => {
    const l = [
      { code: 'MAT', hoofdstuk: 5, vers: '3', datum: 'a' },
      { code: 'GEN', hoofdstuk: 6, vers: '', datum: 'b' },
      { code: 'GEN', hoofdstuk: 1, vers: '10-12', datum: 'c' },
      { code: 'GEN', hoofdstuk: 1, vers: '2', datum: 'd' },
    ];
    expect(sorteerAantekeningen(l).map((a) => `${a.code}${a.hoofdstuk}:${a.vers}`)).toEqual(['GEN1:2', 'GEN1:10-12', 'GEN6:', 'MAT5:3']);
  });
  it('backup: kapotte aantekeningen vallen weg', () => {
    const s = schoneBijbelAantekeningen([
      { id: 'a', code: 'GEN', hoofdstuk: 1, vers: '1-3', tekst: 'Licht', datum: '2027-01-01' },
      { code: 'XXX', hoofdstuk: 1, tekst: 'nee' },
      { code: 'GEN', hoofdstuk: 1, vers: 'kapot', tekst: 'wel, zonder vers' },
      { code: 'GEN', hoofdstuk: 1, tekst: '   ' },
    ]);
    expect(s.length).toBe(2);
    expect(s[1].vers).toBe('');
  });
});

describe('vertaling bij een aantekening', () => {
  it('blijft bewaard bij het schoonmaken van een backup', () => {
    const [a] = schoneBijbelAantekeningen([{ id: 'x', code: 'GEN', hoofdstuk: 1, vers: '1', tekst: 'Licht', datum: '2027-01-01', vertaling: 'HSV' }]);
    expect(a.vertaling).toBe('HSV');
  });
});

describe('start van het leesplan', () => {
  it('de vroegste afgevinkte datum, anders vandaag', async () => {
    const { startDatum } = await import('../src/bijbelplan.js');
    expect(startDatum({}, '2026-12-07')).toBe('2026-12-07');
    expect(startDatum({ 2: { ot: '2026-12-09' }, 1: { ot: '2026-12-08', nt: '2026-12-10' } }, '2026-12-20')).toBe('2026-12-08');
  });
});
