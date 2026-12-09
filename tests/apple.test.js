import { describe, expect, it } from 'vitest';

// Geen browser in de test: een eenvoudige DOMParser die alleen de tags weghaalt.
globalThis.DOMParser ??= class {
  parseFromString(html) {
    return { body: { textContent: html.replace(/<[^>]+>/g, '') } };
  }
};
import { kiesAppleTekst, appleZoekUrl } from '../src/zoeken.js';

// Verzonnen boeken en teksten.
const boek = { titel: 'De stille haven: een roman', auteurs: ['Anna de Vries'] };
const tekst = 'In een klein vissersdorp komt een vrouw terug naar het huis van haar jeugd en ontdekt wat er al die jaren verzwegen is.';

describe('synopsis van Apple Books', () => {
  it('neemt alleen een treffer met dezelfde titel en schrijver', () => {
    const r = [
      { trackName: 'Een ander boek', artistName: 'Anna de Vries', description: tekst },
      { trackName: 'De stille haven', artistName: 'Piet Jansen', description: tekst },
      { trackName: 'De stille haven', artistName: 'Anna de Vries', description: `<p>${tekst}</p>` },
    ];
    expect(kiesAppleTekst(boek, r)).toBe(tekst);
  });
  it('geeft niets bij alleen verkeerde treffers of een te korte tekst', () => {
    expect(kiesAppleTekst(boek, [{ trackName: 'Een ander boek', artistName: 'Anna de Vries', description: tekst }])).toBe('');
    expect(kiesAppleTekst(boek, [{ trackName: 'De stille haven', artistName: 'Anna de Vries', description: 'Kort.' }])).toBe('');
    expect(kiesAppleTekst(boek, undefined)).toBe('');
  });
  it('zoekt in de Nederlandse winkel', () => {
    expect(appleZoekUrl('De stille haven Anna de Vries', 'ebook')).toContain('country=nl&media=ebook');
  });
});
