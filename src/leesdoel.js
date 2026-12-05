// Leesdoel: een aantal boeken per jaar, vertaald naar een tempo dat je je kunt voorstellen.
// Geen schema en geen 'achter lopen': alleen een richting.

export const STANDAARD_BLADZIJDEN = 300;

// Gemiddeld aantal bladzijden van je gelezen boeken (de laatste 60 met bladzijden), anders 300.
export function gemiddeldeBladzijden(boeken = []) {
  const met = boeken
    .filter((b) => b.status === 'Gelezen' && Number.isInteger(b.paginas) && b.paginas >= 40 && b.paginas <= 2000)
    .sort((a, b) => String(b.leesdata?.at(-1) ?? '').localeCompare(String(a.leesdata?.at(-1) ?? '')))
    .slice(0, 60);
  if (met.length < 3) return STANDAARD_BLADZIJDEN;
  return Math.round(met.reduce((s, b) => s + b.paginas, 0) / met.length);
}

const komma = (x) => x.toLocaleString('nl-NL', { maximumFractionDigits: 1 });

// '1 boek per 2 weken', '2 boeken per maand', '1,5 boek per week'.
function tempo(perEenheid, eenheid, meervoud) {
  if (perEenheid >= 0.95) {
    const n = perEenheid >= 10 ? Math.round(perEenheid) : Math.round(perEenheid * 2) / 2;
    return `${komma(n)} ${n === 1 ? 'boek' : 'boeken'} per ${eenheid}`;
  }
  const om = Math.round(1 / perEenheid);
  return om <= 1 ? `1 boek per ${eenheid}` : `1 boek per ${om} ${meervoud}`;
}

// Het doel in maand, week en bladzijden per dag; minuten bij zo'n 1,2 minuut per bladzijde.
export function doelInCijfers(doel, bladzijden = STANDAARD_BLADZIJDEN) {
  const n = Number(doel);
  if (!Number.isFinite(n) || n < 1) return null;
  const perDag = Math.max(1, Math.round((n * bladzijden) / 365));
  return {
    perMaand: tempo(n / 12, 'maand', 'maanden'),
    perWeek: tempo(n / 52, 'week', 'weken'),
    bladzijdenPerDag: perDag,
    minutenPerDag: Math.max(5, Math.round((perDag * 1.2) / 5) * 5),
  };
}

// Een frisse, positieve zin bij het doel, met een knipoog naar vorig jaar.
export function doelAanmoediging(doel, cijfers, vorigJaar = 0) {
  if (!cijfers) return '';
  const m = cijfers.minutenPerDag;
  const tijd =
    m <= 15
      ? `Zo'n ${m} minuten per dag: een hoofdstuk bij de koffie of voor het slapen, en de boeken stapelen zich vanzelf op.`
      : m <= 35
        ? `Zo'n ${m} minuten per dag. Een vast leesmoment, en je bent elke week een stukje verder.`
        : `Zo'n ${m} minuten per dag: een echt leesjaar. Zoek een fijne stoel en laat je meenemen.`;
  let vergelijk = '';
  if (vorigJaar > 0) {
    if (doel > vorigJaar) vergelijk = ` Vorig jaar las je er ${vorigJaar}; dit is een mooie uitdaging.`;
    else if (doel === vorigJaar) vergelijk = ` Net als vorig jaar: een ritme dat bij je past.`;
    else vergelijk = ` Iets minder dan vorig jaar (${vorigJaar}), en dat is prima: meer ruimte voor elk boek.`;
  }
  return `${tijd}${vergelijk}`;
}

// In januari één keer vragen naar een nieuw doel, als je er voor dit jaar nog geen hebt.
export function moetDoelVragen(nu = new Date(), leesdoelen = {}, gevraagd = '') {
  if (nu.getMonth() !== 0) return '';
  const jaar = String(nu.getFullYear());
  if (leesdoelen?.[jaar] || gevraagd === jaar) return '';
  return jaar;
}
