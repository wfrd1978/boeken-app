// Wanneer je aan een boek begon, en hoe lang je erover deed. Alleen rekenen, geen opslag.
// Een boek heeft een lijst 'startdata' (jjjj-mm-dd), net als 'leesdata': bij herlezen
// komt er een nieuwe startdatum bij. Elke leesdatum hoort bij de laatste startdatum ervoor.

const DAG = /^\d{4}-\d{2}-\d{2}$/;

export function vandaagIso(nu = new Date()) {
  return `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, '0')}-${String(nu.getDate()).padStart(2, '0')}`;
}

// Aantal dagen van begin tot uit; begin en uit op dezelfde dag telt als één dag.
export function dagenTussen(van, tot) {
  const d = (s) => Date.UTC(...s.split('-').map((x, i) => Number(x) - (i === 1 ? 1 : 0)));
  return Math.round((d(tot) - d(van)) / 86400000) + 1;
}

// De startdatum van de lezing die nu loopt: later dan (of gelijk aan) de laatste leesdatum.
// Geen lopende lezing: ''.
export function lopendeStart(boek) {
  const starts = [...(boek.startdata ?? [])].sort();
  const laatste = starts.at(-1);
  if (!laatste) return '';
  const uit = [...(boek.leesdata ?? [])].sort().at(-1) ?? '';
  // Een leesdatum met alleen een maand ('2026-10') vergelijken we op de maand.
  const later = uit.length === 7 ? laatste.slice(0, 7) > uit : laatste > uit;
  return later ? laatste : '';
}

// Zet je een boek op Aan het lezen, dan noteert de app vandaag als startdatum,
// tenzij er al een lopende lezing is. Geeft de nieuwe lijst, of null als er niets verandert.
export function startBijBezig(boek, nu = new Date()) {
  if (lopendeStart(boek)) return null;
  const dag = vandaagIso(nu);
  return [...(boek.startdata ?? []), dag].sort();
}

// Elke uitgelezen keer met een start ervoor: { start, uit, dagen }.
// Alleen volledige datums tellen; een leesdatum met alleen een maand slaan we over.
export function lezingenMetDuur(boek) {
  const starts = [...(boek.startdata ?? [])].filter((d) => DAG.test(d)).sort();
  const uitData = [...(boek.leesdata ?? [])].sort();
  const uit = [];
  let vorige = '';
  for (const d of uitData) {
    if (DAG.test(d)) {
      const start = starts.filter((s) => s <= d && s > vorige).at(-1);
      if (start) uit.push({ start, uit: d, dagen: dagenTussen(start, d) });
    }
    vorige = d;
  }
  return uit;
}

// Cijfers voor de statistieken: alleen lezingen die uit zijn vanaf de startmaand.
export function leestijdStatistiek(boeken, vanaf) {
  const lezingen = [];
  for (const b of boeken) {
    if (b.status === 'Gestopt') continue;
    for (const l of lezingenMetDuur(b)) if (l.uit.slice(0, 7) >= vanaf) lezingen.push({ boek: b, ...l });
  }
  if (!lezingen.length) return null;
  const gesorteerd = [...lezingen].sort((a, b) => a.dagen - b.dagen);
  const metPaginas = lezingen.filter((l) => l.boek.paginas);
  const paginasPerDag = metPaginas.length
    ? metPaginas.reduce((s, l) => s + l.boek.paginas, 0) / metPaginas.reduce((s, l) => s + l.dagen, 0)
    : null;
  return {
    aantal: lezingen.length,
    gemiddeldDagen: lezingen.reduce((s, l) => s + l.dagen, 0) / lezingen.length,
    snelste: gesorteerd[0],
    langste: gesorteerd.length > 1 ? gesorteerd.at(-1) : null,
    paginasPerDag,
    metPaginas: metPaginas.length,
  };
}
