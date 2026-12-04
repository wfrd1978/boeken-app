// Wat is nieuw: één keer na een update een venster met een paar schermen om opzij te vegen,
// zoals in de Kijkwijzer. Hooguit één ronde per maand, en alleen als er echt iets nieuws is:
// verander dan UITGAVE (jjjj-mm) en de schermen. Wie de vorige ronde al zag, krijgt de nieuwe
// één keer. Nieuwe gebruikers (nog geen boeken) krijgen hem niet. Altijd terug te zien via
// Instellingen › Wat is nieuw.
export const UITGAVE = '2026-12';
const SLEUTEL = 'watIsNieuwGezien';

// De schermen. 'beeld' is een kleine nagebouwde schets van het onderdeel (geen echte gegevens).
export const SCHERMEN = [
  {
    label: 'Nieuw ontwerp',
    titel: 'Boeken heet nu Uitgelezen',
    tekst: 'Een nieuwe naam en een eigen gezicht: stoere koppen, covers als echte boeken en een gouden legger bij wat je nu leest. Het nieuws heeft beeld, je laatst gelezen boeken heten <b>Net uit</b> en terug gaat met een groot rond knopje linksboven.',
    waar: 'Overal in de app',
    beeld: `
      <div class="wn-schets wn-merk">
        <strong><span>Uit</span>gelezen</strong>
        <small>Boek uit, het verhaal blijft.</small>
      </div>`,
    kleur: ['#1d5a43', '#0b2219'],
  },
  {
    label: 'Actueel',
    titel: 'Een rustige nieuwe start',
    tekst: 'Onderin staan nu <b>Actueel</b>, <b>Boeken</b> en <b>Toevoegen</b>. Op Actueel zie je wat je nu leest, het nieuws en tips. Al je boeken, met zoeken bovenaan, staan bij Boeken.',
    waar: 'In de balk onderin',
    beeld: `
      <div class="wn-schets wn-balk">
        <span class="aan">⌂<small>Actueel</small></span><span>▥<small>Boeken</small></span><span>+<small>Toevoegen</small></span>
      </div>`,
    kleur: ['#2a6b52', '#0b2219'],
  },
  {
    label: 'Actueel',
    titel: 'Richt Actueel zelf in',
    tekst: 'Onderaan Actueel staat <b>Actueel inrichten</b>. Zet blokken aan of uit, en houd <b>⠿</b> vast om een blok met je vinger naar een andere plek te slepen.',
    waar: 'Onderaan Actueel',
    beeld: `
      <div class="wn-schets wn-inrichten">
        <div class="wn-rij wn-opgetild"><i class="wn-knop aan"></i><span>Tips voor jou</span><b>⠿</b></div>
        <div class="wn-rij"><i class="wn-knop aan"></i><span>Nu aan het lezen</span><b>⠿</b></div>
        <div class="wn-rij"><i class="wn-knop"></i><span>Boekennieuws</span><b>⠿</b></div>
      </div>`,
    kleur: ['#3c4f7d', '#141c31'],
  },
  {
    label: 'Tips',
    titel: 'Elke keer andere tips',
    tekst: 'Tips zijn nu <b>kaarten</b> in de kleur van hun genre. Bij elke keer openen kiest de app een <b>nieuwe greep</b> uit wat het best bij je past. Tik op een kaart voor Wil ik lezen of Niet voor mij.',
    waar: 'Op Actueel, bij Tips voor jou',
    beeld: `
      <div class="wn-schets wn-tips">
        <div class="wn-tip" style="--c:#8e3b46"><i></i><span></span></div>
        <div class="wn-tip" style="--c:#2f6f8f"><i></i><span></span></div>
      </div>`,
    kleur: ['#8e3b46', '#3a1218'],
  },
  {
    label: 'Boeken Wrapped',
    titel: 'Je leesjaar in kaarten',
    tekst: 'Op <b>31 december</b> opent je leesjaar vanzelf: je mooiste boeken, zinnen uit je eigen recensies, je lezerstype en wat er nog op je wacht. Nu al kijken? Tik op de tegel bovenaan Actueel.',
    waar: 'Bovenaan Actueel, en via Profiel › Terugblikken',
    beeld: '<div class="wn-schets wn-wrapped"><small>Boeken Wrapped</small><strong>2026</strong></div>',
    kleur: ['#6e4710', '#1b1204'],
  },
];

// opslag: localStorage, of in de deelbare app het eigen 'lokaal' (met voorvoegsel).
export function moetWatIsNieuwTonen(opslag) {
  try {
    return opslag.getItem(SLEUTEL) !== UITGAVE;
  } catch {
    return false;
  }
}
export function markeerWatIsNieuw(opslag) {
  try {
    opslag.setItem(SLEUTEL, UITGAVE);
  } catch {
    // Geen opslag: dan zie je hem volgende keer opnieuw.
  }
}

// Toont het venster. Sluiten (Klaar, Overslaan, Escape of buiten tikken) markeert hem als gezien.
export function toonWatIsNieuw(opslag, { app = 'Boeken' } = {}) {
  if (document.querySelector('.wn-laag')) return;
  const schermen = SCHERMEN;
  const laag = document.createElement('div');
  laag.className = 'wn-laag';
  laag.innerHTML = `
    <div class="wn-venster" role="dialog" aria-modal="true" aria-labelledby="wn-titel-0">
      <div class="wn-boven"><span class="wn-nieuw">Nieuw in ${app}</span><button class="wn-sluit" aria-label="Sluiten">✕</button></div>
      <div class="wn-schermen" tabindex="-1">${schermen
        .map(
          (s, i) => `
        <section class="wn-scherm" aria-label="${i + 1} van ${schermen.length}">
          <div class="wn-beeld" style="--van:${s.kleur[0]};--tot:${s.kleur[1]}">${s.beeld}</div>
          <p class="wn-label">${s.label}</p>
          <h2 id="wn-titel-${i}">${s.titel}</h2>
          <p class="wn-tekst">${s.tekst}</p>
          <p class="wn-waar">${s.waar}</p>
        </section>`
        )
        .join('')}</div>
      <div class="wn-onder">
        <div class="wn-stippen" aria-hidden="true">${schermen.map((_, i) => `<span${i ? '' : ' class="aan"'}></span>`).join('')}</div>
        <button class="hoofdknop wn-verder">Volgende</button>
      </div>
    </div>`;
  document.body.append(laag);
  document.documentElement.classList.add('wn-open');
  const rij = laag.querySelector('.wn-schermen');
  const verder = laag.querySelector('.wn-verder');
  const stippen = [...laag.querySelectorAll('.wn-stippen span')];
  const nu = () => Math.round(rij.scrollLeft / rij.clientWidth);
  const bij = () => {
    const i = nu();
    stippen.forEach((s, k) => s.classList.toggle('aan', k === i));
    verder.textContent = i === schermen.length - 1 ? 'Aan de slag' : 'Volgende';
  };
  rij.addEventListener('scroll', () => requestAnimationFrame(bij), { passive: true });
  const sluit = () => {
    markeerWatIsNieuw(opslag);
    document.removeEventListener('keydown', toets);
    document.documentElement.classList.remove('wn-open');
    laag.classList.add('weg');
    setTimeout(() => laag.remove(), 200);
  };
  const toets = (e) => {
    if (e.key === 'Escape') sluit();
    if (e.key === 'ArrowRight') rij.scrollBy({ left: rij.clientWidth, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') rij.scrollBy({ left: -rij.clientWidth, behavior: 'smooth' });
  };
  document.addEventListener('keydown', toets);
  verder.addEventListener('click', () => (nu() >= schermen.length - 1 ? sluit() : rij.scrollTo({ left: (nu() + 1) * rij.clientWidth, behavior: 'smooth' })));
  laag.querySelector('.wn-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());
  verder.focus();
}
