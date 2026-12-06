import { describe, expect, it } from 'vitest';
import { lijktEngels, vreemdeTaal, inStukken, vertaalNaarNl, VertaalPauze } from '../src/vertalen.js';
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

describe('vreemdeTaal', () => {
  it('herkent Frans, Duits en Spaans, en laat Nederlands staan', () => {
    expect(vreemdeTaal('Un jeune homme de 26 ans, condamné par la maladie, souhaite partir pour un ultime voyage avec une compagne.')).toBe('fr');
    expect(vreemdeTaal('Die Geschichte eines jungen Mannes, der mit seiner Freundin auf eine Reise geht und sich nicht erinnert.')).toBe('de');
    expect(vreemdeTaal('Una historia sobre el amor y la muerte, con un joven que se va de viaje por la montaña.')).toBe('es');
    expect(vreemdeTaal('Een jonge man krijgt te horen dat hij nog twee jaar heeft. Er is weinig tijd, maar hij wil die reis toch maken.')).toBe('');
  });
  it('vraagt de vertaling in de juiste taal', async () => {
    let adres = '';
    const haal = async (url) => {
      adres = url;
      return { ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'Hallo wereld.' } }) };
    };
    const opslag = { getItem: () => null, setItem: () => {} };
    expect(await vertaalNaarNl('Bonjour le monde.', opslag, haal, 'fr')).toBe('Hallo wereld.');
    expect(adres).toContain('langpair=fr|nl');
  });
});
