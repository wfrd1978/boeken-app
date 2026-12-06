// Een aantekening schrijven op een eigen scherm, zoals in een notitie-app: bovenaan Annuleer en Bewaar,
// daaronder waar de aantekening bij hoort en de datum, dan een rustig vel zonder kaders.
// De opmaakknoppen staan op een telefoon in de balk boven het toetsenbord (src/opmaak.js).
import { opmaakVeldHtml, opmaakUitHtml } from './opmaak.js';

const veilig = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function datumTekst(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}

// opties: { kop, sub, tekst, op, pagina (undefined: geen veld), plaatshouder, verwijder }
// Uitkomst: { tekst, pagina, deel } | { verwijder: true } | null (geannuleerd).
// deel: true als je op Deel tikte; de aanroeper bewaart eerst en opent dan het deelvenster.
export function openNotitie({ kop = '', sub = '', tekst = '', op = null, pagina, plaatshouder = 'Schrijf je aantekening…', verwijder = false } = {}) {
  document.querySelector('.notitie-scherm')?.remove();
  const scherm = document.createElement('div');
  scherm.className = 'notitie-scherm';
  scherm.setAttribute('role', 'dialog');
  scherm.setAttribute('aria-label', 'Aantekening');
  scherm.innerHTML = `
    <header class="ns-kop">
      <button type="button" class="ns-knop" data-ns="annuleer">Annuleer</button>
      <span class="ns-titel">${veilig(tekst ? 'Aantekening' : 'Nieuwe aantekening')}</span>
      <span class="ns-rechts">
        <button type="button" class="ns-deel" data-ns="deel" aria-label="Bewaren en delen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v7A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"/></svg></button>
        <button type="button" class="ns-knop ns-bewaar" data-ns="bewaar">Bewaar</button>
      </span>
    </header>
    <div class="ns-vel">
      <div class="ns-bij">
        ${kop ? `<strong>${veilig(kop)}</strong>` : ''}
        <span>${[sub, datumTekst(op)].filter(Boolean).map(veilig).join(' · ')}</span>
      </div>
      ${
        pagina !== undefined
          ? `<label class="ns-pagina"><span>Blz.</span><input type="number" inputmode="numeric" min="1" value="${pagina ?? ''}" placeholder="–" aria-label="Bladzijde (niet verplicht)" /></label>`
          : ''
      }
      ${opmaakVeldHtml('', tekst, plaatshouder, 'ns-veld')}
      ${verwijder ? '<button type="button" class="ns-weg" data-ns="weg">Verwijder deze aantekening</button>' : ''}
    </div>`;
  document.body.append(scherm);
  document.documentElement.classList.add('notitie-open');
  const veld = scherm.querySelector('.opmaak-tekst');
  requestAnimationFrame(() => {
    scherm.classList.add('open');
    veld.focus();
    // Cursor aan het eind van een bestaande tekst.
    const sel = window.getSelection();
    if (sel && veld.lastChild) {
      sel.selectAllChildren(veld);
      sel.collapseToEnd();
    }
  });
  return new Promise((klaar) => {
    const sluit = (uit) => {
      document.documentElement.classList.remove('notitie-open');
      scherm.remove();
      klaar(uit);
    };
    scherm.addEventListener('click', (e) => {
      const knop = e.target.closest('[data-ns]');
      if (!knop) {
        // Tik je onder de tekst op het lege vel, dan schrijf je verder.
        if (e.target.classList.contains('ns-vel')) veld.focus();
        return;
      }
      const doe = knop.dataset.ns;
      if (doe === 'annuleer') {
        const nieuw = opmaakUitHtml(veld).trim();
        if (nieuw && nieuw !== tekst.trim() && !confirm('Je wijzigingen weggooien?')) return;
        return sluit(null);
      }
      if (doe === 'weg') return confirm('Deze aantekening verwijderen?') && sluit({ verwijder: true });
      if (doe === 'bewaar' || doe === 'deel') {
        const t = opmaakUitHtml(veld).trim();
        if (!t) return veld.focus();
        const p = Number.parseInt(scherm.querySelector('.ns-pagina input')?.value ?? '', 10);
        return sluit({ tekst: t, pagina: p > 0 ? p : null, deel: doe === 'deel' });
      }
    });
  });
}
