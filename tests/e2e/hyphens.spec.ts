import { expect, test } from '@playwright/test';
import { measureHyphenBreaks } from './hyphenBreaks';

// A hyphenated word never breaks at the hyphen, on any screen (src/jsx; Eduard, 30 Oct and 4 Dec 2026):
// the public screens, which need no database, in both languages.
const SCREENS = ['/', '/intra', '/cont-nou', '/parola-uitata', '/legal/termeni', '/legal/confidentialitate', '/nu-exista'];

for (const lang of ['ro', 'en']) {
  test(`no hyphenated word breaks at its hyphen on the public screens (${lang})`, async ({ page }) => {
    await page.addInitScript((l) => localStorage.setItem('sh_lang', l), lang);
    for (const path of SCREENS) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(measureHyphenBreaks), `${path} at ${page.viewportSize()?.width} px`).toEqual([]);
    }
  });
}

test('the detector finds a word that does break', async ({ page }) => {
  await page.setContent('<p style="width:60px;font:16px sans-serif">aaaa Service-Hub</p>');
  expect(await page.evaluate(measureHyphenBreaks)).toEqual(['Service-Hub']);
  await page.setContent('<p style="width:60px;font:16px sans-serif">aaaa <span style="white-space:nowrap">Service-Hub</span></p>');
  expect(await page.evaluate(measureHyphenBreaks)).toEqual([]);
});
