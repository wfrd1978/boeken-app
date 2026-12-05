import { describe, expect, it } from 'vitest';
import { boekenVanSchrijver, zonderVertalingen } from '../src/zoeken.js';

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

describe('zonderVertalingen', () => {
  const nl = { titel: 'Het meisje met de drakentattoo', isbn: '9789056723452', taal: 'nl' };
  const en = { titel: 'The Girl with the Dragon Tattoo: Millennium 1', isbn: '9780307454546', taal: 'en' };
  const de = { titel: 'Verblendung', isbn: '1', taal: 'de' };
  const los = { titel: 'Een ander boek', isbn: '2', taal: 'nl' };
  const origineel = { '9789056723452': 'Män som hatar kvinnor', '9780307454546': '' };

  it('laat een Engelse uitgave weg als de Nederlandse vertaling er al staat', () => {
    const o = { '9789056723452': 'The girl with the dragon tattoo' };
    expect(zonderVertalingen([nl, en, los], [], o)).toEqual([nl, los]);
  });

  it('laat een vertaling weg van een boek dat je al hebt', () => {
    const eigen = [{ titel: 'Män som hatar kvinnor', isbn: '' }];
    expect(zonderVertalingen([nl, los], eigen, origineel)).toEqual([los]);
  });

  it('laat een tweede vertaling van hetzelfde origineel weg', () => {
    const nl2 = { titel: 'Mannen die vrouwen haten', isbn: '3', taal: 'nl' };
    expect(zonderVertalingen([nl, nl2, de], [], { ...origineel, 3: 'Män som hatar kvinnor' })).toEqual([nl, de]);
  });

  it('laat een Engelse uitgave weg als je de Nederlandse al hebt', () => {
    const eigen = [{ titel: 'Het meisje met de drakentattoo', isbn: '9789056723452' }];
    expect(zonderVertalingen([en, los], eigen, { '9789056723452': 'The Girl with the Dragon Tattoo' })).toEqual([los]);
  });
});
