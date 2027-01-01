import { describe, it, expect } from 'vitest';
import { lopendeStart, startBijBezig, lezingenMetDuur, dagenTussen, leestijdStatistiek } from '../src/leestijd.js';

describe('leestijd', () => {
  it('telt begin en uit op dezelfde dag als één dag', () => {
    expect(dagenTussen('2027-01-01', '2027-01-01')).toBe(1);
    expect(dagenTussen('2026-12-25', '2027-01-03')).toBe(10);
  });

  it('zet bij Aan het lezen vandaag als start, behalve als je al bezig bent', () => {
    const nu = new Date(2027, 0, 5);
    expect(startBijBezig({ leesdata: [] }, nu)).toEqual(['2027-01-05']);
    expect(startBijBezig({ startdata: ['2027-01-02'], leesdata: [] }, nu)).toBeNull();
    // Al eens uitgelezen: herlezen krijgt een nieuwe start.
    expect(startBijBezig({ startdata: ['2026-03-01'], leesdata: ['2026-03-20'] }, nu)).toEqual(['2026-03-01', '2027-01-05']);
  });

  it('weet of er een lezing loopt', () => {
    expect(lopendeStart({ startdata: ['2026-03-01'], leesdata: ['2026-03-20'] })).toBe('');
    expect(lopendeStart({ startdata: ['2026-03-01'], leesdata: [] })).toBe('2026-03-01');
    expect(lopendeStart({ startdata: ['2026-10-05'], leesdata: ['2026-10'] })).toBe('');
  });

  it('koppelt elke leesdatum aan de laatste start ervoor', () => {
    const b = { startdata: ['2025-01-01', '2026-06-01'], leesdata: ['2025-01-10', '2026-06-05'] };
    expect(lezingenMetDuur(b).map((l) => l.dagen)).toEqual([10, 5]);
    // Alleen een maand, of geen start: telt niet mee.
    expect(lezingenMetDuur({ startdata: ['2026-10-01'], leesdata: ['2026-10'] })).toEqual([]);
    expect(lezingenMetDuur({ leesdata: ['2026-10-03'] })).toEqual([]);
  });

  it('rekent gemiddelde, snelste, langste en bladzijden per dag', () => {
    const boeken = [
      { id: 1, titel: 'A', paginas: 300, startdata: ['2026-01-01'], leesdata: ['2026-01-10'] },
      { id: 2, titel: 'B', paginas: 100, startdata: ['2026-02-01'], leesdata: ['2026-02-10'] },
      { id: 3, titel: 'C', status: 'Gestopt', startdata: ['2026-03-01'], leesdata: ['2026-03-02'] },
      { id: 4, titel: 'D', startdata: ['2025-01-01'], leesdata: ['2025-01-02'] },
    ];
    const lt = leestijdStatistiek(boeken, '2026-01');
    expect(lt.aantal).toBe(2);
    expect(lt.gemiddeldDagen).toBe(10);
    expect(lt.paginasPerDag).toBe(20);
    expect(leestijdStatistiek([], '2026-01')).toBeNull();
  });
});
