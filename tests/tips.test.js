import { describe, expect, it } from 'vitest';
import { ordenTips, smaak, kiesMetToeval } from '../src/tips.js';

describe('tips ordenen naar smaak', () => {
  const tips = [
    { id: 'a', categorie: 'Roman & humor', soort: 'nieuw' },
    { id: 'b', categorie: 'Sport', soort: 'nieuw' },
    { id: 'c', categorie: 'Thriller & spanning', soort: 'parel' },
    { id: 'd', categorie: 'Sport', soort: 'parel' },
  ];

  it('zet categorieën die je toevoegde bovenaan en die je afwees onderaan', () => {
    const score = smaak({
      x: { reactie: 'wil', categorie: 'Sport', soort: 'nieuw' },
      y: { reactie: 'nee', categorie: 'Roman & humor', soort: 'nieuw' },
    });
    expect(ordenTips(tips, score).map((t) => t.id)).toEqual(['b', 'd', 'c', 'a']);
  });

  it('zonder reacties blijft de volgorde gelijk', () => {
    expect(ordenTips(tips, smaak({})).map((t) => t.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('vijfsterrenboeken tellen licht mee', () => {
    const score = smaak({}, [{ sterren: 5, categorie: 'Thriller & spanning' }]);
    expect(ordenTips(tips, score)[0].id).toBe('c');
  });
});

import { normaliseerTip } from '../src/tips.js';

describe('tips controleren', () => {
  it('maakt een tip met verkeerde velden veilig, of laat hem weg', () => {
    expect(normaliseerTip({ id: 'x', titel: 'Boek', auteurs: 'Jan Jansen', jaar: '2020' })).toMatchObject({
      auteurs: ['Jan Jansen'],
      jaar: undefined,
      soort: 'nieuw',
    });
    expect(normaliseerTip({ id: 'x' })).toBeNull();
    expect(normaliseerTip({ titel: 'Boek' })).toBeNull();
    expect(normaliseerTip(null)).toBeNull();
  });
});

describe('kiesMetToeval', () => {
  const lijst = Array.from({ length: 20 }, (_, i) => i);
  it('kiest het gevraagde aantal, zonder dubbele, uit de bovenste helft', () => {
    const k = kiesMetToeval(lijst, 8);
    expect(k).toHaveLength(8);
    expect(new Set(k).size).toBe(8);
    expect(Math.max(...k)).toBeLessThan(16);
  });
  it('geeft bij een andere toevalsreeks een andere greep', () => {
    let a = 0.1;
    let b = 0.9;
    expect(kiesMetToeval(lijst, 8, () => (a = (a * 7.3) % 1))).not.toEqual(kiesMetToeval(lijst, 8, () => (b = (b * 3.7) % 1)));
  });
  it('werkt ook met minder tips dan gevraagd', () => {
    expect(kiesMetToeval([1, 2, 3], 8).sort()).toEqual([1, 2, 3]);
  });
});
