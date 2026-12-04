import { describe, expect, it } from 'vitest';
import { ALL_MAKES, FREQUENT_MAKES, OTHER_MAKES, findMake, findModel } from '../../src/lib/carCatalog';

describe('car catalog', () => {
  it('has no make or model twice, and no stray spaces', () => {
    const names = ALL_MAKES.map((m) => m.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    for (const m of ALL_MAKES) {
      expect(m.name).toBe(m.name.trim());
      expect(m.name.length).toBeLessThanOrEqual(60);
      expect(m.models.length).toBeGreaterThan(0);
      const models = m.models.map((x) => x.toLowerCase());
      expect(new Set(models).size, m.name).toBe(models.length);
      for (const model of m.models) {
        expect(model).toBe(model.trim());
        expect(model.length).toBeLessThanOrEqual(60);
      }
    }
  });

  it('shows the frequent makes first and the others alphabetically', () => {
    expect(FREQUENT_MAKES[0]?.name).toBe('Dacia');
    const others = OTHER_MAKES.map((m) => m.name);
    expect(others).toEqual([...others].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('recognizes the make a text means', () => {
    expect(findMake('Dacia')?.name).toBe('Dacia');
    expect(findMake('  volkswagen ')?.name).toBe('Volkswagen');
    expect(findMake('VW')?.name).toBe('Volkswagen');
    expect(findMake('Mercedes')?.name).toBe('Mercedes-Benz');
    expect(findMake('Škoda')?.name).toBe('Skoda');
    expect(findMake('Zastava')).toBeNull();
    expect(findMake('')).toBeNull();
  });

  it('recognizes a model of its make only', () => {
    const vw = findMake('Volkswagen')!;
    expect(findModel(vw, 'golf')).toBe('Golf');
    expect(findModel(vw, 'Golf 7')).toBeNull();
    expect(findModel(vw, 'Logan')).toBeNull();
  });
});
