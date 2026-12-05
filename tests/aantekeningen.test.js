import { describe, it, expect } from 'vitest';
import { normaliseerBoek, schoneAantekeningen } from '../src/db.js';

describe('Aantekeningen', () => {
  it('bewaart goede aantekeningen en ruimt rommel op', () => {
    const lijst = schoneAantekeningen([
      { id: 'a1', tekst: '  Haast is de vijand van liefde.  ', pagina: 42, op: '2026-12-05T10:00:00.000Z' },
      { id: 'a2', tekst: '', pagina: 3 },
      { tekst: 'Zonder id en bladzijde', pagina: -5, op: 'gisteren' },
      'onzin',
      null,
    ]);
    expect(lijst).toHaveLength(2);
    expect(lijst[0]).toEqual({ id: 'a1', tekst: 'Haast is de vijand van liefde.', pagina: 42, op: '2026-12-05T10:00:00.000Z' });
    expect(lijst[1].id).toMatch(/^a\w+/);
    expect(lijst[1].pagina).toBeNull();
    expect(Date.parse(lijst[1].op)).not.toBeNaN();
  });

  it('gaan mee in een backup en komen er weer uit', () => {
    const boek = normaliseerBoek({ titel: 'De radicale uitbanning van haast', aantekeningen: [{ id: 'x', tekst: 'Rust is een vorm van vertrouwen.', pagina: 12, op: '2026-12-01T08:00:00.000Z' }] });
    expect(boek.aantekeningen).toEqual([{ id: 'x', tekst: 'Rust is een vorm van vertrouwen.', pagina: 12, op: '2026-12-01T08:00:00.000Z' }]);
    expect(normaliseerBoek({ titel: 'Oud boek uit een oude backup' }).aantekeningen).toEqual([]);
  });
});
