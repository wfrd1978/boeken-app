// Actueel en het profiel inrichten: welke blokken je op Actueel ziet, en in welke volgorde.
// Overgenomen uit de Kijkwijzer. Bewaard op de telefoon (en in de backup) als
// JSON-tekst [{ id, aan }]. Niets ingericht: de vaste volgorde.
// De tegels bovenaan (Wrapped, leesmaand, backup) staan er altijd en schuiven niet mee.

export const ACTUEEL_BLOKKEN = [
  { id: 'bijbel', naam: 'De Bijbel in twee jaar', uitleg: 'Je Bijbelgedeelte van vandaag, met de podcast' },
  { id: 'nu', naam: 'Nu aan het lezen', uitleg: 'Het boek dat je nu leest' },
  { id: 'opdezedag', naam: 'Vandaag, jaren geleden', uitleg: 'Eén regel als je op deze datum eerder een boek uitlas' },
  { id: 'nieuws', naam: 'Boekennieuws', uitleg: 'Elke ochtend vers nieuws' },
  { id: 'gelezen', naam: 'Onlangs gelezen', naamProef: 'Gelezen', uitleg: 'Je laatst gelezen boeken' },
  { id: 'tips', naam: 'Tips voor jou', uitleg: 'Elke keer een andere greep' },
  { id: 'wil', naam: 'Wil ik lezen', uitleg: 'Wat er nog op je wacht' },
  // Uit het profiel; staan standaard uit, je zet ze zelf aan.
  { id: 'leesdoel', naam: 'Leesdoel', uitleg: 'Hoe ver je bent, met je leeslijst (alleen als je een doel hebt)', standaardUit: true },
  { id: 'top', naam: 'Mijn vijfsterrenboeken', uitleg: 'Je beste boeken op een rij', standaardUit: true },
  { id: 'cijfers', naam: 'Je leesjaar in cijfers', uitleg: 'Gelezen, deze maand, gemiddelde sterren', standaardUit: true },
  { id: 'profiel', naam: 'Lezersprofiel en aantekeningen', uitleg: 'De twee tegels van je profiel', standaardUit: true },
  { id: 'terugblik', naam: 'Terugblikken', uitleg: 'Je jaren en maanden', standaardUit: true },
];
// Het profiel richt je op dezelfde manier in. De kop met je foto staat er altijd.
export const PROFIEL_BLOKKEN = [
  { id: 'tegels', naam: 'Lezersprofiel en aantekeningen', uitleg: 'De twee tegels onder je foto' },
  { id: 'leesdoel', naam: 'Leesdoel', uitleg: 'Je doel voor dit jaar, met je leeslijst' },
  { id: 'statistieken', naam: 'Statistieken', uitleg: 'Per maand, per categorie, sterren' },
  { id: 'terugblik', naam: 'Terugblikken', uitleg: 'Je laatste maanden en jaren' },
  { id: 'top', naam: 'Mijn vijfsterrenboeken', uitleg: 'Je beste boeken op een rij' },
];

// Eén keer (december 2026): Terugblikken in een al ingerichte volgorde vóór de vijfsterrenboeken
// zetten, zoals in de nieuwe vaste volgorde. Daarna blijft je eigen indeling staan.
export function terugblikVoorTop(lijst) {
  if (!Array.isArray(lijst)) return lijst;
  const t = lijst.findIndex((x) => x?.id === 'terugblik');
  const top = lijst.findIndex((x) => x?.id === 'top');
  if (t < 0 || top < 0 || t < top) return lijst;
  const uit = lijst.filter((_, i) => i !== t);
  uit.splice(top, 0, lijst[t]);
  return uit;
}

// De Bijbel in twee jaar bovenaan zetten (aan) of uitzetten, in een bestaande indeling.
// Zonder eigen indeling: de vaste volgorde, met 'bijbel' bovenaan; uit = alleen dat blok uit.
export function zetBijbelBlok(lijst, aan) {
  const basis = Array.isArray(lijst) && lijst.length ? lijst : ACTUEEL_BLOKKEN.map((b) => ({ id: b.id, aan: !b.standaardUit }));
  const rest = basis.filter((x) => x?.id !== 'bijbel');
  if (aan) return [{ id: 'bijbel', aan: true }, ...rest];
  const oud = basis.findIndex((x) => x?.id === 'bijbel');
  const uit = [...rest];
  uit.splice(oud < 0 ? 0 : oud, 0, { id: 'bijbel', aan: false });
  return uit;
}

// opslag: localStorage, of in de deelbare app het eigen 'lokaal' (met voorvoegsel).
export function maakInrichten(opslag, BLOKKEN = ACTUEEL_BLOKKEN, SLEUTEL = 'actueelBlokken') {
  const lees = () => {
    try {
      const d = JSON.parse(opslag.getItem(SLEUTEL) || 'null');
      return Array.isArray(d) ? d.filter((x) => BLOKKEN.some((b) => b.id === x?.id)) : null;
    } catch {
      return null;
    }
  };
  // Alle blokken in jouw volgorde, met aan of uit. Nieuwe blokken komen achteraan (aan, tenzij standaardUit).
  const indeling = () => {
    const bewaard = lees();
    const ids = [...(bewaard ?? []).map((x) => x.id), ...BLOKKEN.map((b) => b.id).filter((id) => !bewaard?.some((x) => x.id === id))];
    return ids.map((id) => {
      const blok = BLOKKEN.find((b) => b.id === id);
      const eigen = bewaard?.find((x) => x.id === id);
      return { ...blok, aan: eigen ? eigen.aan !== false : !blok.standaardUit };
    });
  };
  const bewaar = (lijst) => {
    try {
      opslag.setItem(SLEUTEL, JSON.stringify(lijst.map((b) => ({ id: b.id, aan: b.aan }))));
    } catch {
      // Geen opslag: dan blijft het zoals het was.
    }
  };
  const standaard = () => {
    try {
      opslag.removeItem(SLEUTEL);
    } catch {
      // niets
    }
  };
  const ingericht = () => lees() !== null;
  return { indeling, bewaar, standaard, ingericht };
}

export function inrichtenHtml(indeling, veilig) {
  return `<ul class="inrichten-lijst">${indeling
    .map(
      (b) => `
    <li class="${b.aan ? '' : 'is-uit'}" data-blok="${b.id}">
      <button class="inrichten-aan" data-zet="${b.id}" role="switch" aria-checked="${b.aan}" aria-label="${veilig(b.naam)} ${b.aan ? 'uitzetten' : 'aanzetten'}"><span></span></button>
      <span class="inrichten-wat"><strong>${b.naamProef ? `<span class="naam-nu">${veilig(b.naam)}</span><span class="naam-proef">${veilig(b.naamProef)}</span>` : veilig(b.naam)}</strong><small>${veilig(b.uitleg)}</small></span>
      <button class="inrichten-greep" data-greep="${b.id}" aria-label="${veilig(b.naam)} verschuiven: houd vast en sleep, of gebruik de pijltoetsen"><span aria-hidden="true">⠿</span></button>
    </li>`
    )
    .join('')}</ul>
    <button class="link-knop inrichten-terug" data-standaard>Terug naar de vaste indeling</button>`;
}

// Aan/uit en schuiven; na elke wijziging bewaren en (via naWijziging) opnieuw tekenen.
// Schuiven met je vinger: houd het greepje (⠿) vast en sleep het blok naar zijn nieuwe plek.
export function koppelInrichten(vak, inrichten, naWijziging) {
  const volgordeInBeeld = () => [...vak.querySelectorAll('.inrichten-lijst li')].map((li) => li.dataset.blok);
  const bewaarVolgorde = (ids) => {
    const alle = inrichten.indeling();
    inrichten.bewaar(ids.map((id) => alle.find((b) => b.id === id)).filter(Boolean));
  };

  vak.addEventListener('click', (e) => {
    if (e.target.closest('[data-standaard]')) {
      inrichten.standaard();
      naWijziging();
      return;
    }
    const zet = e.target.closest('[data-zet]');
    if (!zet) return;
    const alle = inrichten.indeling();
    const b = alle.find((x) => x.id === zet.dataset.zet);
    b.aan = !b.aan;
    inrichten.bewaar(alle);
    naWijziging(`[data-zet="${b.id}"]`);
  });

  // Met het toetsenbord (of een schermlezer): pijl omhoog of omlaag op het greepje.
  vak.addEventListener('keydown', (e) => {
    const greep = e.target.closest('[data-greep]');
    if (!greep || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const ids = volgordeInBeeld();
    const i = ids.indexOf(greep.dataset.greep);
    const j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    bewaarVolgorde(ids);
    naWijziging(`[data-greep="${greep.dataset.greep}"]`);
  });

  // Slepen met de vinger (of muis).
  let sleep = null;
  vak.addEventListener('pointerdown', (e) => {
    const greep = e.target.closest('[data-greep]');
    if (!greep || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const li = greep.closest('li');
    const lijst = li.parentElement;
    greep.setPointerCapture(e.pointerId);
    sleep = { li, lijst, greep, start: e.clientY, top0: li.getBoundingClientRect().top, voor: volgordeInBeeld().join() };
    li.classList.add('sleept');
    lijst.classList.add('bij-slepen');
  });
  vak.addEventListener('pointermove', (e) => {
    if (!sleep) return;
    const { li, lijst } = sleep;
    // Het blok volgt de vinger; schuift het voorbij het midden van een buur, dan wisselen ze.
    const y = e.clientY;
    for (const ander of lijst.children) {
      if (ander === li) continue;
      const r = ander.getBoundingClientRect();
      const midden = r.top + r.height / 2;
      const voorLi = li.compareDocumentPosition(ander) & Node.DOCUMENT_POSITION_PRECEDING;
      if (voorLi && y < midden) {
        lijst.insertBefore(li, ander);
        break;
      }
      if (!voorLi && y > midden) {
        lijst.insertBefore(li, ander.nextSibling);
        break;
      }
    }
    const nu = li.getBoundingClientRect().top - (parseFloat(li.style.transform.replace(/[^-\d.]/g, '')) || 0);
    li.style.transform = `translateY(${y - sleep.start - (nu - sleep.top0)}px)`;
  });
  const stopSlepen = () => {
    if (!sleep) return;
    const { li, lijst, greep, voor } = sleep;
    sleep = null;
    li.style.transform = '';
    li.classList.remove('sleept');
    lijst.classList.remove('bij-slepen');
    const na = volgordeInBeeld();
    if (na.join() === voor) return;
    bewaarVolgorde(na);
    naWijziging(`[data-greep="${greep.dataset.greep}"]`);
  };
  vak.addEventListener('pointerup', stopSlepen);
  vak.addEventListener('pointercancel', stopSlepen);
}
