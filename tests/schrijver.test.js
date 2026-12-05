import { describe, expect, it } from 'vitest';
import { commonsFotoUrl, fotosUitAntwoord, teControleren, kiesOpNaam, bioUit, verlopen, schoneTekst, vetgedrukt, zoekNaam, kiesSchrijver, filmsVoorBoek, leesFilms, wikiNaarInfo, zinnenUitExtract } from '../src/schrijver.js';

describe('Over de schrijver', () => {
  it('neemt alleen een pagina over een schrijver', () => {
    const pagina = { title: 'Dan Brown', description: 'Amerikaans schrijver', extract: 'Dan Brown is een Amerikaanse schrijver.', thumbnail: { source: 'https://upload.wikimedia.org/x.jpg' }, content_urls: { mobile: { page: 'https://nl.m.wikipedia.org/wiki/Dan_Brown' } } };
    expect(wikiNaarInfo(pagina, 'nl')).toMatchObject({ naam: 'Dan Brown', foto: 'https://upload.wikimedia.org/x.jpg' });
    expect(wikiNaarInfo({ ...pagina, description: 'Amerikaans voetballer', extract: 'Een voetballer.' }, 'nl')).toBe(null);
    expect(wikiNaarInfo({ ...pagina, type: 'disambiguation' }, 'nl')).toBe(null);
    expect(wikiNaarInfo({ ...pagina, thumbnail: { source: 'javascript:alert(1)' } }, 'nl').foto).toBe('');
  });
  it('vat films samen en koppelt ze aan het boek', () => {
    const v = (x) => ({ value: x });
    const films = leesFilms([
      { werkNl: v('De Da Vinci Code'), werkEn: v('The Da Vinci Code'), filmEn: v('The Da Vinci Code'), jaar: v('2006') },
      { werkEn: v('The Keeper of Lost Causes'), filmNl: v('De vrouw in de kooi'), jaar: v('2014') },
      { werkEn: v('City of Bones'), filmEn: v('Bosch, season 1'), jaar: v('2014') },
      { werkEn: v('The Black Echo'), filmEn: v('Bosch, season 3'), jaar: v('2017') },
    ]);
    expect(films.find((f) => f.titel === 'Bosch')).toMatchObject({ jaar: 2014, serie: true });
    expect(filmsVoorBoek({ titel: 'De Da Vinci Code' }, films).map((f) => f.titel)).toEqual(['The Da Vinci Code']);
    expect(filmsVoorBoek({ titel: 'De vrouw in de kooi' }, films, ['Kvinden i buret', 'The Keeper of Lost Causes'])[0].titel).toBe('De vrouw in de kooi');
    expect(filmsVoorBoek({ titel: 'Inferno' }, films)).toEqual([]);
  });
});

describe('Langere tekst over de schrijver', () => {
  it('haalt kopjes weg en zet alinea\'s achter elkaar', () => {
    expect(zinnenUitExtract('James B. Patterson is een Amerikaans auteur.\n\n\nBiografie\nPatterson werkte in de reclame. Hij schreef meer dan 200 boeken.')).toBe(
      'James B. Patterson is een Amerikaans auteur. Patterson werkte in de reclame. Hij schreef meer dan 200 boeken.'
    );
    expect(zinnenUitExtract('Eerste zin.\n== Leven ==\nTweede zin.')).toBe('Eerste zin. Tweede zin.');
    expect(zinnenUitExtract(undefined)).toBe('');
  });
});

describe('Foto van de schrijver', () => {
  it('maakt van een foto op Wikidata een kleine afbeelding van Commons', () => {
    expect(commonsFotoUrl('Lee Child, Bouchercon 2010.jpg')).toBe('https://commons.wikimedia.org/wiki/Special:FilePath/Lee_Child%2C_Bouchercon_2010.jpg?width=400');
    expect(commonsFotoUrl(undefined)).toBe('');
  });

  it('kiest bij een schuilnaam de schrijver uit de zoekresultaten', () => {
    const resultaten = [
      { id: 'Q4794550', label: 'Arne Dahl', description: 'Wikimedia-doorverwijspagina', match: { type: 'label', text: 'Arne Dahl' } },
      { id: 'Q123', label: 'Arne Dahl', description: 'Noors voetballer', match: { type: 'label', text: 'Arne Dahl' } },
      { id: 'Q1680532', label: 'Jan Arnald', description: 'Zweeds schrijver', match: { type: 'alias', text: 'Arne Dahl' } },
    ];
    expect(kiesSchrijver(resultaten, 'Arne Dahl')).toBe('Q1680532');
    expect(kiesSchrijver([{ id: 'Q25161', label: 'Roald Dahl', description: 'Brits schrijver', match: { type: 'label', text: 'Roald Dahl' } }], 'Dahl')).toBe(null);
    expect(kiesSchrijver(undefined, 'Arne Dahl')).toBe(null);
  });
});

describe('foto\'s voor het schrijversoverzicht', () => {
  const antwoord = {
    query: {
      normalized: [{ from: 'jo nesbø', to: 'Jo nesbø' }],
      redirects: [{ from: 'Jo nesbø', to: 'Jo Nesbø' }],
      pages: [
        { title: 'Jo Nesbø', thumbnail: { source: 'https://thumb.wikimedia.org/a.jpg' }, description: 'Noors schrijver' },
        { title: 'Arne Dahl', description: 'Wikimedia-doorverwijspagina' },
        { title: 'Peter Jansen', thumbnail: { source: 'https://thumb.wikimedia.org/b.jpg' }, description: 'Nederlands voetballer' },
        { title: 'Onbekend', missing: true },
      ],
    },
  };
  it('volgt doorverwijzingen en neemt alleen schrijvers met een foto', () => {
    const uit = fotosUitAntwoord(antwoord, ['jo nesbø', 'Arne Dahl', 'Peter Jansen', 'Onbekend']);
    expect([...uit]).toEqual([['jo nesbø', 'https://thumb.wikimedia.org/a.jpg']]);
  });
  it('kan tegen een leeg of vreemd antwoord', () => {
    expect(fotosUitAntwoord(null, ['X']).size).toBe(0);
    expect(fotosUitAntwoord({ query: { pages: 'x' } }, ['X']).size).toBe(0);
  });
});

describe('zoeknaam', () => {
  it('draait "Achternaam, Voornaam" om', () => {
    expect(zoekNaam('Koch, Herman')).toBe('Herman Koch');
    expect(zoekNaam('Lee  Child')).toBe('Lee Child');
    expect(zoekNaam('Dahl, Arne, jr')).toBe('Dahl, Arne, jr');
  });
});

describe('ook schrijvers die geen schrijver van beroep zijn', () => {
  it('pagina met foto zonder schrijverwoord gaat langs Wikidata', () => {
    const d = { query: { redirects: [{ from: 'André Agassi', to: 'Andre Agassi' }], pages: [
      { title: 'Andre Agassi', description: 'Amerikaans tennisser', thumbnail: { source: 'https://thumb.wikimedia.org/a.jpg' }, pageprops: { wikibase_item: 'Q7407' } },
      { title: 'Herman Koch', description: 'Nederlands schrijver', thumbnail: { source: 'https://thumb.wikimedia.org/k.jpg' }, pageprops: { wikibase_item: 'Q1' } },
      { title: 'Parijs', description: 'doorverwijspagina', thumbnail: { source: 'https://thumb.wikimedia.org/p.jpg' }, pageprops: { wikibase_item: 'Q2', disambiguation: '' } },
    ] } };
    const uit = teControleren(d, ['André Agassi', 'Herman Koch', 'Parijs']);
    expect([...uit.keys()]).toEqual(['André Agassi']);
    expect(uit.get('André Agassi')).toEqual({ foto: 'https://thumb.wikimedia.org/a.jpg', id: 'Q7407' });
  });
  it('kiesOpNaam neemt alleen precies dezelfde naam', () => {
    const r = [{ id: 'Q7407', label: 'Andre Agassi', description: 'Amerikaans tennisser' }, { id: 'Q9', label: 'Agassi', description: 'achternaam' }];
    expect(kiesOpNaam(r, 'André Agassi')).toEqual(['Q7407']);
    expect(kiesOpNaam(null, 'x')).toEqual([]);
  });
  it('wikiNaarInfo met mens: geen schrijverwoord nodig', () => {
    const d = { type: 'standard', title: 'Andre Agassi', extract: 'Andre Agassi is een Amerikaans voormalig tennisser.', description: 'Amerikaans tennisser' };
    expect(wikiNaarInfo(d, 'nl')).toBe(null);
    expect(wikiNaarInfo(d, 'nl', { mens: true })?.naam).toBe('Andre Agassi');
  });
});

describe('bio van Open Library', () => {
  it('haalt bronvermeldingen en links weg', () => {
    expect(bioUit({ bio: { type: '/type/text', value: 'Jan is a [Dutch](https://x.nl) writer. ([Source][1])\n\n[1]: https://nl.wikipedia.org/' } })).toBe('Jan is a Dutch writer.');
    expect(bioUit({ bio: 'Gewoon tekst.' })).toBe('Gewoon tekst.');
    expect(bioUit({})).toBe('');
  });
});

describe('opnieuw zoeken', () => {
  const dag = 86400000;
  const nu = Date.parse('2026-12-05T12:00:00Z');
  const op = (dagen) => new Date(nu - dagen * dag).toISOString();
  it('compleet: een maand goed, zonder foto of tekst: een week', () => {
    const v = 10;
    expect(verlopen(undefined, nu)).toBe(true);
    expect(verlopen({ v, op: op(20), info: { tekst: 'x' }, foto: 'f' }, nu)).toBe(false);
    expect(verlopen({ v, op: op(31), info: { tekst: 'x' }, foto: 'f' }, nu)).toBe(true);
    expect(verlopen({ v, op: op(5), info: null, foto: '' }, nu)).toBe(false);
    expect(verlopen({ v, op: op(8), info: null, foto: '' }, nu)).toBe(true);
    expect(verlopen({ v, op: op(8), info: { tekst: 'x' }, foto: '' }, nu)).toBe(true);
    expect(verlopen({ v: 1, op: op(1), info: { tekst: 'x' }, foto: 'f' }, nu)).toBe(true);
  });
});

describe('schone tekst', () => {
  it('trekt opmaak gelijk en maakt *woorden* vet', () => {
    const veilig = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    expect(schoneTekst('**Open** en _Gewoon_ verschenen.')).toBe('*Open* en *Gewoon* verschenen.');
    expect(vetgedrukt('*Gewoon Estavana* is zijn debuut <b>', veilig)).toBe('<strong>Gewoon Estavana</strong> is zijn debuut &lt;b>');
    expect(vetgedrukt('Prijs 3 * 4', veilig)).toBe('Prijs 3 * 4');
  });
});
