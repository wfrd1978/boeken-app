import { describe, it, expect } from 'vitest';
import { kaleTitel, recensieLink } from '../src/recensies.js';

describe('recensies elders', () => {
  it('zoekt op de titel zonder ondertitel', () => {
    expect(kaleTitel('De radicale uitbanning van haast: hoe je emotioneel gezond blijft')).toBe('De radicale uitbanning van haast');
    expect(kaleTitel('Judas - Astrid Holleeder')).toBe('Judas');
    expect(kaleTitel('Vaim Hotel')).toBe('Vaim Hotel');
  });

  it('maakt één Google-link met titel en achternaam', () => {
    expect(recensieLink({ titel: 'Het diner', auteurs: ['Herman Koch'] })).toBe('https://www.google.com/search?q=recensie%20%22Het%20diner%22%20Koch');
    expect(decodeURIComponent(recensieLink({ titel: 'Dertien', auteurs: ['Cavanagh, Steve'] }))).toContain('"Dertien" Cavanagh');
    expect(recensieLink({ titel: '' })).toBe('');
  });
});
