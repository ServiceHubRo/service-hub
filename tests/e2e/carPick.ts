import type { Locator, Page } from '@playwright/test';

const LABELS = {
  ro: { make: 'Marcă', model: 'Model', other: 'Alt model', write: 'Scrie modelul' },
  en: { make: 'Make', model: 'Model', other: 'Other model', write: 'Type the model' },
} as const;

/**
 * Chooses a car in the make and model lists of the car forms (4 Dec 2026). A model that is not in
 * the list is written under „Alt model”, as a person would.
 */
export async function pickCar(scope: Page | Locator, make: string, model: string, lang: 'ro' | 'en' = 'ro'): Promise<void> {
  const l = LABELS[lang];
  await scope.getByLabel(l.make, { exact: true }).selectOption(make);
  const models = scope.getByLabel(l.model, { exact: true });
  const inList = await models.locator('option', { hasText: new RegExp(`^${model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).count();
  if (inList) {
    await models.selectOption(model);
  } else {
    await models.selectOption({ label: l.other });
    await scope.getByLabel(l.write).fill(model);
  }
}
