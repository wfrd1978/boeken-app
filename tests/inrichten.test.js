import { describe, expect, it } from 'vitest';
import { maakInrichten, ACTUEEL_BLOKKEN, zetBijbelBlok } from '../src/inrichten.js';
import { moetWatIsNieuwTonen, markeerWatIsNieuw, teTonenSchermen, UITGAVE, VERSIE, NIEUW, SCHERMEN } from '../src/watisnieuw.js';

const geheugen = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};

describe('Actueel inrichten', () => {
  it('geeft zonder keuze de vaste volgorde; de profielonderdelen staan standaard uit', () => {
    const i = maakInrichten(geheugen());
    expect(i.indeling().map((b) => b.id)).toEqual(ACTUEEL_BLOKKEN.map((b) => b.id));
    expect(i.indeling().filter((b) => b.aan).map((b) => b.id)).toEqual(['bijbel', 'nu', 'opdezedag', 'nieuws', 'gelezen', 'tips', 'wil']);
    expect(i.ingericht()).toBe(false);
  });
  it('bewaart volgorde en aan/uit, en zet nieuwe blokken achteraan', () => {
    const o = geheugen();
    const i = maakInrichten(o);
    o.setItem('actueelBlokken', JSON.stringify([{ id: 'tips', aan: true }, { id: 'nu', aan: false }, { id: 'onbekend', aan: true }]));
    const ids = i.indeling().map((b) => b.id);
    expect(ids.slice(0, 2)).toEqual(['tips', 'nu']);
    expect(ids).not.toContain('onbekend');
    expect(ids).toHaveLength(ACTUEEL_BLOKKEN.length);
    expect(i.indeling().find((b) => b.id === 'nu').aan).toBe(false);
  });
  it('kan terug naar de vaste indeling, en overleeft kapotte opslag', () => {
    const o = geheugen();
    const i = maakInrichten(o);
    o.setItem('actueelBlokken', '{kapot');
    expect(i.indeling()).toHaveLength(ACTUEEL_BLOKKEN.length);
    i.bewaar(i.indeling().reverse());
    expect(i.ingericht()).toBe(true);
    i.standaard();
    expect(i.ingericht()).toBe(false);
  });
});

describe('Wat is nieuw', () => {
  it('toont een ronde één keer', () => {
    const o = geheugen();
    expect(moetWatIsNieuwTonen(o)).toBe(true);
    markeerWatIsNieuw(o);
    expect(o.getItem('watIsNieuwGezien')).toBe(VERSIE);
    expect(moetWatIsNieuwTonen(o)).toBe(false);
  });
  it('wie de ronde van deze maand al zag, krijgt alleen wat erbij kwam', () => {
    const o = geheugen();
    expect(teTonenSchermen(o)).toBe(SCHERMEN);
    o.setItem('watIsNieuwGezien', UITGAVE);
    expect(moetWatIsNieuwTonen(o)).toBe(true);
    expect(teTonenSchermen(o)).toBe(NIEUW);
  });
  it('zet De Bijbel in twee jaar bovenaan of uit, zonder de rest te verschuiven', () => {
    const eigen = [{ id: 'nu', aan: true }, { id: 'bijbel', aan: true }, { id: 'tips', aan: false }];
    expect(zetBijbelBlok(eigen, true).map((b) => `${b.id}:${b.aan}`)).toEqual(['bijbel:true', 'nu:true', 'tips:false']);
    expect(zetBijbelBlok(eigen, false).map((b) => `${b.id}:${b.aan}`)).toEqual(['nu:true', 'bijbel:false', 'tips:false']);
    expect(zetBijbelBlok(null, false)[0]).toEqual({ id: 'bijbel', aan: false });
    expect(zetBijbelBlok([{ id: 'nu', aan: true }], true)[0]).toEqual({ id: 'bijbel', aan: true });
  });
});
