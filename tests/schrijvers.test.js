import { describe, expect, it } from 'vitest';
import { achternaam, schrijversUit, sorteerSchrijvers } from '../src/schrijvers.js';

describe('overzicht van schrijvers', () => {
  const boeken = [
    { titel: 'A', auteurs: ['Lee Child'], status: 'Gelezen', sterren: 4, leesdata: ['2025-02-01'] },
    { titel: 'B', auteurs: ['Lee Child'], status: 'Gelezen', sterren: 5, leesdata: ['2026-03-01'] },
    { titel: 'C', auteurs: ['lee child'], status: 'Wil ik lezen' },
    { titel: 'D', auteurs: ['Nicci French & Sean French'], status: 'Gelezen', sterren: 3, leesdata: ['2026-11-01'] },
    { titel: 'E', auteurs: ['Herman de Vries'], status: 'Bezig' },
  ];

  it('telt boeken, gelezen en sterren per schrijver, ook bij samenwerkingen', () => {
    const lijst = schrijversUit(boeken);
    const lee = lijst.find((s) => s.naam === 'Lee Child');
    expect(lee).toMatchObject({ boeken: 3, gelezen: 2, sterren: 4.5, laatst: '2026-03-01' });
    expect(lijst.map((s) => s.naam).sort()).toEqual(['Herman de Vries', 'Lee Child', 'Nicci French', 'Sean French']);
  });

  it('sorteert op aantal, achternaam, sterren en laatst gelezen', () => {
    const lijst = schrijversUit(boeken);
    expect(sorteerSchrijvers(lijst, 'boeken')[0].naam).toBe('Lee Child');
    expect(sorteerSchrijvers(lijst, 'naam').map((s) => s.naam)).toEqual(['Lee Child', 'Nicci French', 'Sean French', 'Herman de Vries']);
    expect(sorteerSchrijvers(lijst, 'sterren')[0].naam).toBe('Lee Child');
    expect(sorteerSchrijvers(lijst, 'recent')[0].naam).toBe('Nicci French');
  });

  it('vindt de achternaam zonder tussenvoegsel', () => {
    expect(achternaam('Herman de Vries')).toBe('Vries');
    expect(achternaam('Ludwig van Beethoven')).toBe('Beethoven');
    expect(achternaam('Martin Luther King Jr.')).toBe('King');
    expect(achternaam('Plato')).toBe('Plato');
  });
});
