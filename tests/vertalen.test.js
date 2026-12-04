import { describe, expect, it } from 'vitest';
import { lijktEngels, inStukken, vertaalNaarNl, VertaalPauze } from '../src/vertalen.js';
import { origineleTitel } from '../src/kb.js';

const geheugen = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const EN = 'Who are you becoming? That was the question nagging the pastor and author. By outward metrics, everything appeared successful.';

describe('vertalen', () => {
  it('herkent Engels en laat Nederlands staan', () => {
    expect(lijktEngels(EN)).toBe(true);
    expect(lijktEngels('Een thriller die je bij de keel grijpt en pas op de laatste bladzijde loslaat.')).toBe(false);
  });
  it('knipt lange tekst in stukken op zinseinden', () => {
    const lang = Array.from({ length: 30 }, (_, i) => `Dit is zin nummer ${i} met wat extra woorden erbij.`).join(' ');
    const stukken = inStukken(lang, 200);
    expect(stukken.every((s) => s.length <= 200)).toBe(true);
    expect(stukken.join(' ').replace(/\s+/g, ' ')).toBe(lang);
  });
  it('vertaalt per stuk en telt de tekens', async () => {
    const o = geheugen();
    const haal = async (url) => ({ ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: `NL(${decodeURIComponent(url.split('q=')[1].split('&')[0]).length}) &#39;ok&#39;` } }) });
    const uit = await vertaalNaarNl(EN, o, haal);
    expect(uit).toContain("'ok'");
    expect(JSON.parse(o.getItem('vertaalTeller')).tekens).toBe(EN.length);
  });
  it('pauzeert bij een waarschuwing of de daglimiet', async () => {
    const haal = async () => ({ ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS' } }) });
    await expect(vertaalNaarNl(EN, geheugen(), haal)).rejects.toBeInstanceOf(VertaalPauze);
    const o = geheugen();
    o.setItem('vertaalTeller', JSON.stringify({ dag: new Date().toISOString().slice(0, 10), tekens: 3990 }));
    await expect(vertaalNaarNl(EN, o, haal)).rejects.toBeInstanceOf(VertaalPauze);
  });
  it('haalt de oorspronkelijke titel uit de KB-omschrijving', () => {
    expect(origineleTitel('The ruthless elimination of hurry. - Waterbrook, ©2019')).toBe('The ruthless elimination of hurry');
    expect(origineleTitel('Practicing the way / John Mark Comer. - 2024')).toBe('Practicing the way');
  });
});
