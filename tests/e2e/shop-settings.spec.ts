import { expect, test, type Page } from '@playwright/test';
import {
  BACKEND,
  bucharestDay,
  PASSWORD,
  createBookableShop,
  createUser,
  expectNoHorizontalScroll,
  latestEmail,
  openAccount,
  scrollTopOf,
  shot,
  signIn,
  serviceRest,
  uniqueEmail,
  userIdOf,
  verifyPhoneByAdmin,
} from './support';

// T05 — shop settings, the first-run checklist on Panou, staff invitations.

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('sh_test_init')) {
      sessionStorage.setItem('sh_test_init', '1');
      localStorage.setItem('sh_lang', 'ro');
    }
  });
});

const name = () => test.info().project.name;

const inDays = bucharestDay;

async function openSettings(page: Page, tile: string) {
  await openAccount(page);
  await page.getByRole('link', { name: /Setări service/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Setări service' })).toBeVisible();
  await page.getByRole('link', { name: new RegExp(tile) }).click();
}

/** Clicks something that is already on screen and checks the page did not jump. */
/** Brings a row to the top of the screen, clear of the sticky save bar at the bottom. */
async function toTop(target: ReturnType<Page['getByRole']>) {
  await target.evaluate((el) => el.scrollIntoView({ block: 'start' }));
}

async function clickInPlace(page: Page, target: ReturnType<Page['getByRole']>) {
  await target.scrollIntoViewIfNeeded();
  const before = await scrollTopOf(page);
  await target.click();
  expect(await scrollTopOf(page)).toBe(before);
}

test.describe('shop settings', () => {
  test.skip(!BACKEND, 'needs the local Supabase stack');

  test('new shop: the four steps, services, hours, days off, capacity and fee; the page never jumps', async ({ page }) => {
    const email = await createUser('shop');
    await signIn(page, email, PASSWORD);
    await expect(page).toHaveURL(/\/s\/panou$/);

    // Panou: checklist 0 of 4 and why the shop is not in search.
    await expect(page.getByRole('heading', { name: 'Pregătește service-ul pentru programări' })).toBeVisible();
    await expect(page.getByText('0 din 4', { exact: true })).toBeVisible();
    await expect(page.getByText('Service-ul tău nu apare încă în căutări.')).toBeVisible();
    await expect(page.getByText('Alege cel puțin un serviciu.')).toBeVisible();
    await expect(page.getByText(/^Un cod de 6 cifre va fi trimis prin SMS la 07\d{2} \d{3} \d{3}\.$/)).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-panou-new', name());

    // 1. Services: a kind of workshop, the categories as closed rows, search without diacritics, save.
    await page.getByRole('link', { name: /Alege serviciile pe care le faci/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Servicii oferite' })).toBeVisible();
    await expect(page.getByText('Selectate: 0 din 151')).toBeVisible();
    const kind = page.getByLabel('Pornește de la tipul service-ului');
    await kind.selectOption('tires');
    await expect(page.getByRole('status').filter({ hasText: 'Vulcanizare: 7 servicii bifate.' })).toBeVisible();
    await expect(page.getByText('Selectate: 7 din 151')).toBeVisible();
    await expect(kind).toHaveValue('');
    const wide = (page.viewportSize()?.width ?? 0) >= 1024;
    if (wide) {
      // From 1024 px (C9) the categories are rows on the left and the chosen one's services stand on the right.
      const rows = page.getByRole('list', { name: 'Servicii oferite' }).locator(':scope > li');
      await rows.filter({ hasText: 'Anvelope & Jante' }).getByRole('button').click();
      const allTires = page.getByRole('checkbox', { name: 'Toate: Anvelope & Jante' });
      await expect(allTires).toBeChecked();
      await allTires.click();
      await expect(page.getByText('Selectate: 1 din 151')).toBeVisible();
      await expect(rows.filter({ hasText: 'Anvelope & Jante' })).toContainText('0/6');
      await rows.filter({ hasText: 'Geometrie & Punte' }).getByRole('button').click();
      await expect(page.getByRole('checkbox', { name: 'Toate: Geometrie & Punte' })).toBeChecked({ indeterminate: true });
      await page.getByRole('checkbox', { name: 'Geometrie roți (2D/3D)' }).click();
      await expect(page.getByText('Selectate: 0 din 151')).toBeVisible();
      await rows.filter({ hasText: 'Revizii & Întreținere' }).getByRole('button').click();
      await page.getByRole('checkbox', { name: 'Lamele ștergătoare' }).click();
      await page.getByRole('checkbox', { name: 'Schimb ulei + filtru ulei' }).click();
      await expect(page.getByText('Selectate: 2 din 151')).toBeVisible();
    } else {
      // Closed rows with how many are ticked; "Toate" is the first line of an opened one.
      const tires = page.getByRole('button', { name: /^Anvelope & Jante / });
      await expect(tires).toHaveAccessibleName('Anvelope & Jante 6/6');
      await expect(tires).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('checkbox', { name: 'Montaj + echilibrare anvelope' })).toHaveCount(0);
      await clickInPlace(page, tires);
      await toTop(tires);
      const allTires = page.getByRole('checkbox', { name: 'Toate: Anvelope & Jante' });
      await expect(allTires).toBeChecked();
      await clickInPlace(page, allTires);
      await expect(page.getByText('Selectate: 1 din 151')).toBeVisible();
      await expect(tires).toHaveAccessibleName('Anvelope & Jante 0/6');
      // Closing it near the end of the page makes the page shorter: the browser has to move up.
      await tires.click();
      await expect(tires).toHaveAttribute('aria-expanded', 'false');
      const alignment = page.getByRole('button', { name: /^Geometrie & Punte 1\/3$/ });
      await clickInPlace(page, alignment);
      await toTop(alignment);
      await expect(page.getByRole('checkbox', { name: 'Toate: Geometrie & Punte' })).toBeChecked({ indeterminate: true });
      await clickInPlace(page, page.getByRole('checkbox', { name: 'Geometrie roți (2D/3D)' }));
      await expect(page.getByText('Selectate: 0 din 151')).toBeVisible();
      const maintenance = page.getByRole('button', { name: /^Revizii & Întreținere 0\/11$/ });
      await clickInPlace(page, maintenance);
      await expect(maintenance).toHaveAttribute('aria-expanded', 'true');
      await toTop(maintenance);
      await clickInPlace(page, page.getByRole('checkbox', { name: 'Lamele ștergătoare' }));
      await clickInPlace(page, page.getByRole('checkbox', { name: 'Schimb ulei + filtru ulei' }));
      await expect(page.getByText('Selectate: 2 din 151')).toBeVisible();
    }
    await page.getByLabel('Caută un serviciu').fill('frane');
    // Beside the categories only the ones with a match are left: the Frânare row opens its matches.
    if (wide) await page.getByRole('list', { name: 'Servicii oferite' }).locator(':scope > li').filter({ hasText: 'Frânare' }).getByRole('button').click();
    await expect(page.getByRole('checkbox', { name: 'Plăcuțe de frână' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Schimb ulei + filtru ulei' })).toHaveCount(0);
    await page.getByLabel('Caută un serviciu').fill('xyz nimic');
    await expect(page.getByText('Nu există servicii pentru „xyz nimic”.')).toBeVisible();
    await page.getByRole('button', { name: 'Șterge căutarea' }).click();
    await page.getByLabel('Caută un serviciu').fill('frâne');
    await clickInPlace(page, page.getByRole('checkbox', { name: 'Plăcuțe de frână' }));
    await expect(page.getByText('Selectate: 3 din 151')).toBeVisible();
    await expect(page.getByText('Ai modificări nesalvate.')).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-services', name());
    await page.getByRole('button', { name: 'Salvează serviciile' }).click();
    await expect(page.getByRole('button', { name: 'Salvat' })).toBeVisible();
    await page.reload();
    await expect(page.getByText('Selectate: 3 din 151')).toBeVisible();

    // 2. Hours: short Saturday, 09:00–13:00.
    await page.getByRole('link', { name: 'Setări service' }).click();
    await page.getByRole('link', { name: /Program și zile libere/ }).click();
    const saturday = page.getByRole('group', { name: 'Sâmbătă' });
    await expect(saturday.getByRole('switch')).not.toBeChecked();
    await clickInPlace(page, saturday.getByRole('switch'));
    await expect(saturday.getByText('08:00')).toBeVisible();
    for (let i = 0; i < 2; i++) await clickInPlace(page, saturday.getByRole('button', { name: 'Sâmbătă · Crește: Deschide' }));
    for (let i = 0; i < 8; i++) await clickInPlace(page, saturday.getByRole('button', { name: 'Sâmbătă · Scade: Închide' }));
    await expect(saturday.getByText('09:00')).toBeVisible();
    await expect(saturday.getByText('13:00')).toBeVisible();
    await page.getByRole('button', { name: 'Salvează programul' }).click();
    await expect(page.getByRole('button', { name: 'Salvat' })).toBeVisible();

    // Days off: 3 days, then edit the label, then it stays after a reload.
    await page.getByRole('button', { name: 'Adaugă zile libere' }).click();
    await page.getByLabel('De la').fill(inDays(10));
    await page.getByLabel('Până la (inclusiv)').fill(inDays(12));
    await page.getByLabel('Motiv (opțional)').fill('Concediu');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(page.getByText('3 zile · Concediu')).toBeVisible();
    await page.getByRole('button', { name: 'Adaugă zile libere' }).click();
    await page.getByLabel('De la').fill(inDays(20));
    await page.getByLabel('Până la (inclusiv)').fill(inDays(19));
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(page.getByText('Data de sfârșit este înaintea celei de început.')).toBeVisible();
    await page.getByRole('button', { name: 'Renunță' }).click();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-hours', name());
    await page.reload();
    await expect(page.getByRole('group', { name: 'Sâmbătă' }).getByText('13:00')).toBeVisible();
    await expect(page.getByText('3 zile · Concediu')).toBeVisible();

    // 3. Rules: 6 cars a day, inspection fee 80 lei.
    await page.getByRole('link', { name: 'Setări service' }).click();
    await page.getByRole('link', { name: /Reguli de programare/ }).click();
    await clickInPlace(page, page.getByRole('button', { name: 'Crește: Mașini pe zi' }));
    await expect(page.locator('#capacitate output')).toHaveText('6');
    await page.getByLabel('Taxă de constatare (lei)').fill('8o');
    await page.getByRole('button', { name: 'Salvează regulile' }).click();
    await expect(page.getByText('Scrie o sumă între 0 și 10.000 lei.')).toBeVisible();
    await page.getByLabel('Taxă de constatare (lei)').fill('80');
    await page.getByRole('button', { name: 'Salvează regulile' }).click();
    await expect(page.getByRole('button', { name: 'Salvat' })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-rules', name());

    // Panou: 3 of 4, phone not confirmed. After the manual phone check (SMS: email-sms.spec): checklist gone, shop visible.
    await page.getByRole('link', { name: 'Panou' }).filter({ visible: true }).first().click();
    await expect(page.getByText('3 din 4', { exact: true })).toBeVisible();
    await expect(page.getByText('Service-ul tău nu apare încă în căutări.')).toBeVisible();
    await expect(page.getByText('Mașini pe zi: 6')).toBeVisible();
    await verifyPhoneByAdmin(email);
    await page.reload();
    await expect(page.getByText('Mașini pe zi: 6')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pregătește service-ul pentru programări' })).toHaveCount(0);
    await expect(page.getByText('Service-ul tău nu apare încă în căutări.')).toHaveCount(0);
    await shot(page, 't05-panou-done', name());

    // "Mașini pe zi" goes straight to the capacity stepper.
    await page.getByRole('link', { name: /Mașini pe zi: 6/ }).click();
    await expect(page).toHaveURL(/\/s\/cont\/setari\/reguli#capacitate$/);
    await expect(page.locator('#capacitate')).toBeInViewport();
  });

  test('public profile and billing: validation, "Copiază adresa service-ului", saved values', async ({ page }) => {
    const email = await createUser('shop');
    await signIn(page, email, PASSWORD);
    await openSettings(page, 'Profil public');
    await expect(page.getByRole('heading', { level: 1, name: 'Profil public' })).toBeVisible();
    await page.getByLabel('Stradă și număr').fill('Str. Lungă 42');
    await page.getByLabel('Județ').fill('Brașov');
    await page.getByLabel('Cod poștal').fill('50005');
    await page.getByLabel('Site (opțional)').fill('atelier');
    await page.getByRole('button', { name: 'Salvează profilul' }).click();
    await expect(page.getByText('Codul poștal are exact 6 cifre.')).toBeVisible();
    await expect(page.getByText('Adresă invalidă. Exemplu: www.service-ul-meu.ro')).toBeVisible();
    await page.getByLabel('Cod poștal').fill('500059');
    await page.getByLabel('Site (opțional)').fill('www.atelier-test.ro');
    await page.getByLabel('Descriere scurtă').fill('Service auto multimarcă.');
    await page.getByRole('button', { name: 'Salvează profilul' }).click();
    await expect(page.getByRole('button', { name: 'Salvat' })).toBeVisible();
    // The map lookup answers one way or another (the test stack may have no internet).
    await expect(page.getByText(/Adresa a fost găsită|A fost găsit doar orașul|Adresa nu a fost găsită|Harta nu răspunde/)).toBeVisible({ timeout: 30_000 });
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-profile', name());
    await page.reload();
    await expect(page.getByLabel('Site (opțional)')).toHaveValue('https://www.atelier-test.ro');

    await page.getByRole('link', { name: 'Setări service' }).click();
    await page.getByRole('link', { name: /Date de facturare/ }).click();
    await expect(page.getByText('Obligatorii până la sfârșitul perioadei gratuite.', { exact: false })).toBeVisible();
    await page.getByLabel('Denumire sau nume').fill('AUTO TEST S.R.L.');
    await page.getByLabel('CUI (opțional)').fill('14872302');
    await page.getByLabel('Nr. Registrul Comerțului').fill('J08/1234/2015');
    await page.getByLabel('IBAN').fill('RO49AAAA1B31007593840001');
    await page.getByRole('button', { name: 'Salvează datele de facturare' }).click();
    await expect(page.getByText('CUI invalid. Verifică cifrele (ex. RO14872301).')).toBeVisible();
    await expect(page.getByText('IBAN invalid.', { exact: false })).toBeVisible();
    await expect(page.getByLabel('CUI (opțional)')).toBeFocused();
    await page.getByLabel('CUI (opțional)').fill('RO14872301');
    await page.getByLabel('IBAN').fill('RO49 AAAA 1B31 0075 9384 0000');
    await page.getByRole('button', { name: 'Copiază adresa service-ului' }).click();
    await expect(page.getByLabel('Adresa de facturare')).toHaveValue('Str. Lungă 42, Brașov, Brașov');
    await page.getByRole('switch', { name: 'Plătitor de TVA' }).check();
    await page.getByRole('button', { name: 'Salvează datele de facturare' }).click();
    await expect(page.getByRole('button', { name: 'Salvat' })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-billing', name());
    await page.reload();
    await expect(page.getByLabel('IBAN')).toHaveValue('RO49AAAA1B31007593840000');
    await expect(page.getByLabel('CUI (opțional)')).toHaveValue('RO14872301');
    await expect(page.getByRole('switch', { name: 'Plătitor de TVA' })).toBeChecked();
  });

  test('a changed shop phone needs a new code: the panel shows, the shop is out of search until then', async ({ page }) => {
    const { email } = await createBookableShop(`Atelier telefon ${Date.now()}`, ['ulei']);
    const owner = await userIdOf(email);
    await signIn(page, email, PASSWORD);
    await expect(page).toHaveURL(/\/s\//);
    await openSettings(page, 'Profil public');
    await expect(page.getByRole('heading', { level: 1, name: 'Profil public' })).toBeVisible();
    await expect(page.getByText('Un telefon schimbat se confirmă cu un cod prin SMS')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Confirmă numărul de telefon' })).toHaveCount(0);
    await page.getByLabel('Telefonul service-ului').fill('0268 400 500');
    await page.getByRole('button', { name: 'Salvează profilul' }).click();
    await expect(page.getByRole('button', { name: 'Salvat' })).toBeVisible();
    const panel = page.getByRole('region', { name: 'Confirmă numărul de telefon' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Trimite codul' })).toBeVisible();
    await panel.scrollIntoViewIfNeeded();
    await expectNoHorizontalScroll(page);
    await shot(page, 't54-shop-phone', name());
    const [profile] = await serviceRest<{ phone_verified_at: string | null; phone_verified_by_admin: boolean }[]>(
      `profiles?id=eq.${owner}&select=phone_verified_at,phone_verified_by_admin`,
      'GET',
    );
    expect(profile).toMatchObject({ phone_verified_at: null, phone_verified_by_admin: false });
    // Panou says why the shop is out of search, with the way to the code.
    await page.goto('/s/panou');
    await expect(page.getByRole('link', { name: 'Confirmă numărul de telefon.' })).toHaveAttribute('href', '/s/cont');
  });

  test('staff: invitation link, sign-up through it, same shop without billing; removal', async ({ page, browser }) => {
    const owner = await createUser('shop');
    await signIn(page, owner, PASSWORD);
    await openSettings(page, 'Personal');
    await expect(page.getByRole('list', { name: 'Echipa' }).getByText('Proprietar', { exact: true })).toBeVisible();

    const colleague = uniqueEmail('coleg');
    // „Invită un coleg”, top right (P12), opens the invitation in the page.
    await page.getByRole('button', { name: 'Invită un coleg' }).click();
    await page.getByLabel('Emailul colegului').fill('nu-e-email');
    await page.getByRole('button', { name: 'Trimite invitația' }).click();
    await expect(page.getByText('Adresa de email nu este validă.')).toBeVisible();
    await page.getByLabel('Emailul colegului').fill(colleague);
    await page.getByRole('button', { name: 'Trimite invitația' }).click();
    const linkField = page.getByLabel('Linkul de invitație');
    await expect(linkField).toHaveValue(/\/invitatie\/[0-9a-f]{64}$/);
    await expect(page.getByText(/Invitat .*, încă fără cont/)).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-staff-invited', name());
    const link = new URL(await linkField.inputValue()).pathname;

    // The colleague opens the link signed out and creates the account.
    const other = await browser.newContext({ viewport: page.viewportSize()!, locale: 'ro-RO' });
    const guest = await other.newPage();
    await guest.goto(link);
    await expect(guest.getByRole('heading', { name: 'Invitație în echipă' })).toBeVisible();
    await expect(guest.getByText(/Atelier Test din Brașov te-a invitat/)).toBeVisible();
    await expect(guest.getByLabel('Email')).toHaveValue(colleague);
    await expect(guest.getByLabel('Numele service-ului')).toHaveCount(0);
    await expectNoHorizontalScroll(guest);
    await shot(guest, 't05-invite', name());
    await guest.getByLabel('Nume și prenume').fill('Mihai Coleg');
    await guest.getByLabel('Telefon').fill('0723 111 222');
    await guest.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await guest.getByLabel('Repetă parola').fill(PASSWORD);
    await guest.getByRole('checkbox').check();
    await guest.getByRole('button', { name: 'Creează cont' }).click();
    await expect(guest).toHaveURL(/\/confirma-email$/);
    const { link: confirm } = await latestEmail(colleague, /confirm/i);
    await guest.goto(confirm);
    // The confirmation link sends to sign-in (Eduard, 2 Dec 2026), not into the account.
    await expect(guest).toHaveURL(/\/intra$/);
    await signIn(guest, colleague, PASSWORD);
    await expect(guest).toHaveURL(/\/s\/panou$/);
    await openAccount(guest);
    await expect(guest.getByText('Atelier Test · Brașov')).toBeVisible();
    // A colleague works with bookings, quotes, messages and the history; the settings are the owner's.
    // Notifications live in Cont → Notificări, for the colleague too.
    await expect(guest.getByRole('link', { name: /^Notificări/ })).toBeVisible();
    await guest.getByRole('link', { name: /Setări service/ }).click();
    await expect(guest.getByText(/^Setările le schimbă proprietarul/)).toBeVisible();
    for (const section of [/Notificări/, /Program și zile libere/, /Servicii oferite/, /Date de facturare/, /Personal/]) {
      await expect(guest.getByRole('link', { name: section })).toHaveCount(0);
    }
    await expectNoHorizontalScroll(guest);
    await shot(guest, 'staff-settings', name());
    for (const path of ['facturare', 'program', 'servicii', 'reguli', 'profil']) {
      await guest.goto(`/s/cont/setari/${path}`);
      await expect(guest.getByText('Doar proprietarul service-ului vede această secțiune.')).toBeVisible();
    }
    await guest.goto('/s/cont/notificari');
    await expect(guest.getByText('Rezumatul zilnic și raportul lunii le alege proprietarul service-ului.')).toBeVisible();
    await expect(guest.getByRole('checkbox')).toHaveCount(0);
    // Istoric: the jobs, no total of the takings, no CSV; Recenzii: read, no reply.
    await guest.goto('/s/istoric');
    await expect(guest.getByRole('heading', { level: 1, name: 'Istoric reparații' })).toBeVisible();
    await expect(guest.getByRole('button', { name: 'Descarcă istoricul' })).toHaveCount(0);
    await expect(guest.getByText(/încasat/)).toHaveCount(0);
    await guest.goto('/s/cont/recenzii');
    await expect(guest.getByText('Răspunsurile la recenzii și raportările le face proprietarul service-ului.')).toBeVisible();
    await expect(guest.getByRole('button', { name: /Răspunde|Raportează/ })).toHaveCount(0);

    // A used link says so.
    const third = await (await browser.newContext({ locale: 'ro-RO' })).newPage();
    await third.goto(link);
    await expect(third.getByText(/Linkul nu mai e valabil/)).toBeVisible();

    // The owner sees the colleague and removes them.
    await page.reload();
    // One row per colleague (page template A): the chosen one holds „Elimină”.
    await page.getByRole('button', { name: /Mihai Coleg/ }).click();
    await page.getByRole('button', { name: 'Elimină' }).click();
    await expect(page.getByText('Elimini din echipă: Mihai Coleg?', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Da, elimină' }).click();
    await expect(page.getByText('Mihai Coleg')).toHaveCount(0);
    await guest.goto('/s/panou');
    await expect(guest.getByText('Contul tău nu mai este legat de niciun service.', { exact: false })).toBeVisible();
    await other.close();
  });

  test('English: Panou and settings', async ({ page }) => {
    const email = await createUser('shop', { lang: 'en' });
    await signIn(page, email, PASSWORD);
    await expect(page).toHaveURL(/\/s\/panou$/);
    await expect(page.getByRole('heading', { name: 'Get your shop ready for bookings' })).toBeVisible();
    await expect(page.getByText('0 of 4', { exact: true })).toBeVisible();
    await expect(page.getByText("Your shop doesn't appear in search yet.")).toBeVisible();
    await shot(page, 't05-panou-en', name());
    await page.getByRole('link', { name: /Check your opening hours/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Hours and days off' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Monday' }).getByText('08:00')).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 't05-hours-en', name());
    await page.getByRole('link', { name: 'Shop settings' }).click();
    await page.getByRole('link', { name: /Booking rules/ }).click();
    await expect(page.getByText('Cars per day', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Minimum notice')).toHaveValue('2');
    await expect(page.getByLabel('Minimum notice').locator('option:checked')).toHaveText('2 hours');
    await shot(page, 't05-rules-en', name());
  });
});

test('an unknown invitation link says it is not valid', async ({ page }) => {
  test.skip(!BACKEND, 'needs the local Supabase stack');
  await page.goto(`/invitatie/${'0'.repeat(64)}`);
  await expect(page.getByText(/Linkul nu mai e valabil/)).toBeVisible();
});
