import { describe, expect, it } from 'vitest';
import { boekenVanSchrijver } from '../src/zoeken.js';

describe('andere boeken van een schrijver', () => {
  const eigen = [{ titel: 'Het ultimatum', auteurs: ['Lee Child'] }];
  const gevonden = [
    { titel: 'Het ultimatum', auteurs: ['Lee Child'], jaar: 2010, coverUrl: 'https://x/1' },
    { titel: 'Tegenspel', auteurs: ['Lee Child'], jaar: 2012 },
    { titel: 'Tegenspel: een Jack Reacher-thriller', auteurs: ['Lee Child'], jaar: 2013, coverUrl: 'https://x/2', isbn: '9789021' },
    { titel: 'Jack Reacher omnibus 1', auteurs: ['Lee Child'], jaar: 2015 },
    { titel: 'Doelwit', auteurs: ['Lee Child', 'Andrew Child'], jaar: 2022, coverUrl: 'https://x/3' },
    { titel: 'Iets anders', auteurs: ['Andrew Child'], jaar: 2023 },
  ];
  it('laat eigen boeken, bundels, andere schrijvers en dubbele titels weg', () => {
    const uit = boekenVanSchrijver(gevonden, 'Lee Child', eigen);
    expect(uit.map((b) => b.titel)).toEqual(['Doelwit', 'Tegenspel']);
    expect(uit[1]).toMatchObject({ coverUrl: 'https://x/2', isbn: '9789021' });
  });
});

describe('Nederlands eerst', () => {
  it('zet Nederlandse uitgaven vooraan', () => {
    const gevonden = [
      { titel: 'Killing Floor', auteurs: ['Lee Child'], taal: 'en', jaar: 2020, coverUrl: 'x' },
      { titel: 'Der Anschlag', auteurs: ['Lee Child'], taal: 'de', jaar: 2022, coverUrl: 'x' },
      { titel: 'Tegenspel', auteurs: ['Lee Child'], taal: 'nl', jaar: 2010 },
    ];
    expect(boekenVanSchrijver(gevonden, 'Lee Child').map((b) => b.taal)).toEqual(['nl', 'en', 'de']);
  });
});
