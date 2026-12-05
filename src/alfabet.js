// Letterbalk rechts naast een lijst op alfabet, zoals bij Contacten op de iPhone:
// tik of veeg over de letters en de lijst springt naar die letter.
import { kaal } from './dubbel.js';

export const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];

// De letter waaronder een tekst valt: 'Ëlla' bij de E, '1984' bij de #.
export function letterVan(tekst) {
  const eerste = kaal(String(tekst ?? '')).trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(eerste) ? eerste : '#';
}

// De eerste regel bij deze letter, of anders bij de eerstvolgende letter die er wel is
// (en anders de laatste daarvóór), zodat elke tik ergens heen gaat.
export function doelVoor(letter, aanwezig) {
  const i = LETTERS.indexOf(letter);
  for (let j = i; j < LETTERS.length; j++) if (aanwezig.has(LETTERS[j])) return LETTERS[j];
  for (let j = i - 1; j >= 0; j--) if (aanwezig.has(LETTERS[j])) return LETTERS[j];
  return null;
}

// Zet de balk neer bij een lijst waarvan de regels een data-letter hebben.
// Geeft een functie terug om hem weer weg te halen.
let vorige = null;
export function haalAlfabetWeg() {
  vorige?.();
  vorige = null;
}

export function maakAlfabet(lijst) {
  haalAlfabetWeg();
  const balk = document.createElement('nav');
  balk.className = 'alfabet';
  balk.setAttribute('aria-label', 'Spring naar letter');
  balk.innerHTML = LETTERS.map((l) => `<button type="button" data-letter="${l}" tabindex="-1">${l}</button>`).join('');
  const bel = document.createElement('div');
  bel.className = 'alfabet-bel';
  bel.setAttribute('aria-hidden', 'true');
  document.body.append(balk, bel);

  let laatste = '';
  let belTimer = 0;
  const spring = (letter) => {
    if (!letter || letter === laatste) return;
    laatste = letter;
    const regels = [...lijst.querySelectorAll('[data-letter]')];
    const doel = doelVoor(letter, new Set(regels.map((r) => r.dataset.letter)));
    const regel = doel && regels.find((r) => r.dataset.letter === doel);
    if (regel) window.scrollTo(0, regel.getBoundingClientRect().top + window.scrollY - 12);
    bel.textContent = letter;
    bel.classList.add('zichtbaar');
    clearTimeout(belTimer);
    belTimer = setTimeout(() => bel.classList.remove('zichtbaar'), 600);
  };
  const onder = (x, y) => document.elementFromPoint(x, y)?.closest?.('.alfabet button')?.dataset.letter;

  balk.addEventListener('touchstart', (e) => {
    laatste = '';
    const t = e.touches[0];
    spring(onder(t.clientX, t.clientY));
    e.preventDefault();
  }, { passive: false });
  balk.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    // Een beetje naast de balk vegen mag ook: dan meten we midden in de balk.
    const r = balk.getBoundingClientRect();
    spring(onder(r.left + r.width / 2, t.clientY));
    e.preventDefault();
  }, { passive: false });
  // Op een computer: gewoon klikken.
  balk.addEventListener('click', (e) => {
    laatste = '';
    spring(e.target.closest('button')?.dataset.letter);
  });

  const weg = () => {
    balk.remove();
    bel.remove();
    window.removeEventListener('hashchange', weg);
  };
  window.addEventListener('hashchange', weg);
  vorige = weg;
  return weg;
}
