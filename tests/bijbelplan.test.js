import { describe, expect, it } from 'vitest';
import { dagKlaar, dagOmTeLezen, telKlaar, achterstand, schoneVoortgang, versLabel, sorteerAantekeningen, schoneBijbelAantekeningen } from '../src/bijbelplan.js';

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
  it('de eerste ongelezen dag tot en met vandaag', () => {
    expect(dagOmTeLezen(rooster, v, 4)).toBe(2);
    expect(dagOmTeLezen(rooster, { ...v, 2: { ot: 'x', nt: 'x' }, 4: { ot: 'x', nt: 'x' } }, 4)).toBe(4);
  });
  it('tellen', () => {
    expect(telKlaar(rooster, v)).toBe(2);
    expect(achterstand(rooster, v, 4)).toBe(2);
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
