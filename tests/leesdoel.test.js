import { describe, expect, it } from 'vitest';
import { doelInCijfers, gemiddeldeBladzijden, moetDoelVragen, doelAanmoediging } from '../src/leesdoel.js';

describe('leesdoel', () => {
  it('rekent een doel om naar maand, week en dag', () => {
    expect(doelInCijfers(24, 300)).toEqual({ perMaand: '2 boeken per maand', perWeek: '1 boek per 2 weken', bladzijdenPerDag: 20, minutenPerDag: 25 });
    expect(doelInCijfers(6, 300)).toMatchObject({ perMaand: '1 boek per 2 maanden', perWeek: '1 boek per 9 weken' });
    expect(doelInCijfers(52, 250)).toMatchObject({ perMaand: '4,5 boeken per maand', perWeek: '1 boek per week', bladzijdenPerDag: 36 });
    expect(doelInCijfers(0)).toBeNull();
  });

  it('neemt het gemiddelde van je gelezen boeken, anders 300', () => {
    expect(gemiddeldeBladzijden([])).toBe(300);
    const b = (paginas) => ({ status: 'Gelezen', paginas, leesdata: ['2026-01-01'] });
    expect(gemiddeldeBladzijden([b(200), b(400), b(300), { status: 'Wil ik lezen', paginas: 900 }])).toBe(300);
  });

  it('vraagt alleen in januari, zonder doel, één keer', () => {
    expect(moetDoelVragen(new Date(2027, 0, 1), {}, '')).toBe('2027');
    expect(moetDoelVragen(new Date(2027, 0, 1), { 2027: 20 }, '')).toBe('');
    expect(moetDoelVragen(new Date(2027, 0, 9), {}, '2027')).toBe('');
    expect(moetDoelVragen(new Date(2027, 1, 1), {}, '')).toBe('');
  });

  it('moedigt aan zonder druk', () => {
    expect(doelAanmoediging(20, doelInCijfers(20), 25)).toMatch(/prima/);
    expect(doelAanmoediging(30, doelInCijfers(30), 25)).toMatch(/uitdaging/);
  });
});
