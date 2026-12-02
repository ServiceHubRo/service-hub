import { strFromU8, unzipSync } from 'fflate';
import { expect, test, type Page } from '@playwright/test';
import {
  BACKEND,
  PASSWORD,
  SEED,
  SEED_PASSWORD,
  createUser,
  expectNoHorizontalScroll,
  isDesktop,
  latestEmail,
  openAccount,
  revokeSessions,
  shot,
  signIn,
  uniqueEmail,
  uniquePhone,
  switchLanguage,
  serviceRest,
  userIdOf,
} from './support';

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('sh_test_init')) {
      sessionStorage.setItem('sh_test_init', '1');
      localStorage.setItem('sh_lang', 'ro');
    }
  });
});

const name = () => test.info().project.name;

// ------------------------------------------------------------------------------------ no backend needed

test('sign-in and sign-up screens, RO and EN', async ({ page }) => {
  await page.goto('/intra');
  await expect(page.getByText('Programări auto, fără telefoane')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Autentificare' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Ține-mă minte' })).toBeChecked();
  await expect(page.getByRole('link', { name: 'Ai uitat parola?' })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await shot(page, 'auth-signin-ro', name());

  await page.getByRole('link', { name: 'Creează cont' }).click();
  await expect(page).toHaveURL(/\/cont-nou$/);
  await expect(page.getByRole('combobox', { name: 'Tip cont' })).toBeVisible();
  await expect(page.getByLabel('Numele service-ului')).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('shop');
  await expect(page.getByRole('combobox', { name: 'Tip cont' })).toHaveValue('shop');
  await expect(page.getByLabel('Numele service-ului')).toBeVisible();
  await expect(page.getByLabel('Oraș')).toBeVisible();
  await expectNoHorizontalScroll(page);
  await shot(page, 'auth-signup-shop-ro', name());

  await switchLanguage(page, 'en');
  await expect(page.getByText('Car service booking, no phone calls')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Account type' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
  await shot(page, 'auth-signup-shop-en', name());
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: 'Keep me signed in' })).toBeChecked();
  await shot(page, 'auth-signin-en', name());
});

test('sign-up refuses missing data with a specific message per field', async ({ page }) => {
  await page.goto('/cont-nou');
  await page.getByRole('button', { name: 'Creează cont' }).click();
  await expect(page.getByText('Alege dacă ești client sau service.')).toBeVisible();
  await expect(page.getByText('Scrie numele.')).toBeVisible();
  await expect(page.getByText('Număr de telefon invalid. Exemplu: 07xx xxx xxx.')).toBeVisible();
  await expect(page.getByText('Adresa de email nu este validă.')).toBeVisible();
  await expect(page.getByText('Parola trebuie să aibă cel puțin 8 caractere.')).toBeVisible();
  await expect(page.getByText('Ca să creezi contul, trebuie să accepți Termenii și Politica de confidențialitate.')).toBeVisible();
  await shot(page, 'auth-signup-errors', name());

  // A shop without a city.
  await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('shop');
  await page.getByLabel('Nume și prenume').fill('Ion Popescu');
  await page.getByLabel('Numele service-ului').fill('Atelier Nou');
  await page.getByLabel('Telefon').fill('0723 375 248');
  await page.getByLabel('Email').fill('ion@example.com');
  await page.getByLabel('Parolă', { exact: true }).fill('parolalunga1');
  await page.getByLabel('Repetă parola').fill('parolalunga1');
  await expect(page.getByText('Parolă medie')).toBeVisible();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Creează cont' }).click();
  await expect(page.getByText('Scrie orașul service-ului.')).toBeVisible();
  await expect(page.getByLabel('Oraș')).toBeFocused();
  await expect(page.getByText('Scrie numele.')).toHaveCount(0);

  // The password typed twice must match.
  await page.getByLabel('Oraș').fill('Codlea');
  await page.getByLabel('Repetă parola').fill('parolalunga2');
  await page.getByRole('button', { name: 'Creează cont' }).click();
  await expect(page.getByText('Parolele nu coincid.')).toBeVisible();
  await expect(page.getByLabel('Repetă parola')).toBeFocused();
  await shot(page, 'auth-signup-mismatch', name());
});

test('the terms open as a screen of their own and the form keeps what was typed', async ({ page }) => {
  await page.goto('/cont-nou');
  await page.getByLabel('Nume și prenume').fill('Maria Pop');
  await page.getByRole('button', { name: 'Termenii și condițiile' }).click();
  await expect(page).toHaveURL(/\/cont-nou\?document=termeni$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Termeni și condiții' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '1. Ce este Service-Hub' })).toBeVisible();
  // Nothing of the form under the document, even at the very end of it.
  await expect(page.getByLabel('Nume și prenume')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Creează cont' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'Creează cont' })).toBeHidden();
  await expectNoHorizontalScroll(page);
  await shot(page, 'auth-terms-screen', name());
  await page.getByRole('button', { name: 'Înapoi la formular' }).last().click();
  await expect(page).toHaveURL(/\/cont-nou$/);
  await expect(page.getByLabel('Nume și prenume')).toHaveValue('Maria Pop');
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  await expect(page.getByRole('checkbox')).toBeFocused();

  // The phone's Back gesture closes the document too, and the form is still filled in.
  await page.getByRole('button', { name: 'Politica de confidențialitate' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Politica de confidențialitate' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/cont-nou$/);
  await expect(page.getByLabel('Nume și prenume')).toHaveValue('Maria Pop');
});

test('legal documents are public, with tables and headings', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Politica de confidențialitate' }).click();
  await expect(page).toHaveURL(/\/legal\/confidentialitate$/);
  await expect(page.getByRole('table').first()).toBeVisible();
  await expectNoHorizontalScroll(page);
  await shot(page, 'legal-privacy', name());
  // The operator's data: the contact from the landing page, a visible mark for what is not filled in yet.
  await expect(page.getByText('contact@service-hub.ro').first()).toBeVisible();
  await switchLanguage(page, 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '7. Your rights' })).toBeVisible();
  await expect(page.getByText('Your position is used only on your device')).toBeVisible();
  await expectNoHorizontalScroll(page);
  await shot(page, 'legal-privacy-en', name());
  await page.goto('/legal/cookies');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/cookie/i);
  await expect(page.getByRole('cell', { name: 'sh_lang' })).toBeVisible();
  await switchLanguage(page, 'ro');
  await expect(page.getByRole('heading', { level: 2, name: '2. Ce păstrăm în browser' })).toBeVisible();
  await page.goto('/legal/termeni');
  await expect(page.getByRole('heading', { level: 2, name: '3. Pentru Clienți' })).toBeVisible();
  await shot(page, 'legal-terms', name());
});

test('forgot password checks the address before sending', async ({ page }) => {
  await page.goto('/intra');
  await page.getByLabel('Email').fill('nu-e-email');
  await page.getByRole('link', { name: 'Ai uitat parola?' }).click();
  await expect(page).toHaveURL(/\/parola-uitata$/);
  await expect(page.getByLabel('Email')).toHaveValue('nu-e-email');
  await page.getByRole('button', { name: 'Trimite linkul' }).click();
  await expect(page.getByText('Adresa de email nu este validă.')).toBeVisible();
  await expectNoHorizontalScroll(page);
  await shot(page, 'auth-forgot', name());
});

test('a reset link that is missing or expired says so', async ({ page }) => {
  await page.goto('/parola-noua');
  await expect(page.getByText('Linkul de resetare a expirat sau a fost deja folosit. Cere unul nou.')).toBeVisible();
  await page.getByRole('link', { name: 'Cere alt link' }).click();
  await expect(page).toHaveURL(/\/parola-uitata$/);
});

// ------------------------------------------------------------------------------------ with the local Supabase stack

test.describe('with accounts', () => {
  test.skip(!BACKEND, 'needs the local Supabase stack');

  async function confirmFromEmail(page: Page, email: string) {
    const { link } = await latestEmail(email, /confirm/i);
    expect(link).toContain('/auth/v1/verify');
    await page.goto(link);
    // The link only confirms the email: the person is not signed in by it but sent to sign in
    // (Eduard, 2 Dec 2026), and then signs in with the password.
    await expect(page).toHaveURL(/\/intra$/);
    await expect(page.getByText('Adresa de email a fost confirmată.')).toBeVisible();
    expect(await page.evaluate(() => Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter((k) => /auth-token/.test(k)))).toEqual([]);
    expect(page.url()).not.toContain('access_token');
    await expectNoHorizontalScroll(page);
    await shot(page, 'auth-email-confirmed', name());
    await signIn(page, email, PASSWORD);
  }

  test('client: a phone from another country, picked with its prefix, kept and edited in Cont', async ({ page }) => {
    const email = uniqueEmail('client-intl');
    await page.goto('/cont-nou');
    await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('client');
    await page.getByLabel('Nume și prenume').fill('Anna Weber');
    await expect(page.getByLabel('Telefon')).toHaveAttribute('placeholder', '07xx xxx xxx');
    await page.getByLabel('Prefixul țării').selectOption('DE');
    await expect(page.getByText('+49', { exact: true })).toBeVisible();
    await page.getByLabel('Telefon').fill('12');
    await page.getByRole('button', { name: 'Creează cont' }).click();
    await expect(page.getByText('Număr de telefon invalid pentru țara aleasă.')).toBeVisible();
    await page.getByLabel('Telefon').fill('0151 2345 6789');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await page.getByLabel('Repetă parola').fill(PASSWORD);
    await page.getByRole('checkbox').check();
    await expectNoHorizontalScroll(page);
    await shot(page, 'auth-signup-intl-phone', name());
    await page.getByRole('button', { name: 'Creează cont' }).click();
    await expect(page).toHaveURL(/\/confirma-email$/);

    await confirmFromEmail(page, email);
    await expect(page).toHaveURL(/\/c\/cauta$/);
    await openAccount(page);
    await expect(page.getByText('+4915123456789')).toBeVisible();
    // Editing opens on the same country.
    await page.getByRole('button', { name: 'Editează numele și telefonul' }).click();
    await expect(page.getByLabel('Prefixul țării')).toHaveValue('DE');
    await expect(page.getByLabel('Telefon')).toHaveValue('15123456789');
  });

  test('a temporary email address is refused with its own message', async ({ page }) => {
    await page.goto('/cont-nou');
    await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('client');
    await page.getByLabel('Nume și prenume').fill('Ion Test');
    await page.getByLabel('Telefon').fill(uniquePhone().national);
    await page.getByLabel('Email').fill(`ion.${Date.now()}@sharklasers.com`);
    await page.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await page.getByLabel('Repetă parola').fill(PASSWORD);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Creează cont' }).click();
    await expect(page.getByText('Adresele de email temporare nu sunt acceptate. Folosește o adresă permanentă.')).toBeVisible();
    await expect(page).toHaveURL(/\/cont-nou$/);
    await shot(page, 'auth-signup-disposable', name());
  });

  test('client: sign up, confirm the email, land on Caută, see the account ID', async ({ page }) => {
    const email = uniqueEmail('client-ui');
    const phone = uniquePhone();
    await page.goto('/cont-nou');
    await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('client');
    await page.getByLabel('Nume și prenume').fill('Andreea Ionescu');
    await page.getByLabel('Telefon').fill(phone.national);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await page.getByLabel('Repetă parola').fill(PASSWORD);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Creează cont' }).click();

    await expect(page).toHaveURL(/\/confirma-email$/);
    await expect(page.getByText(`Un link a fost trimis la ${email}.`, { exact: false })).toBeVisible();
    await shot(page, 'auth-check-email', name());
    // "Retrimite" waits 60 s after the first email.
    await expect(page.getByRole('button', { name: /Retrimite emailul în \d+ s/ })).toBeDisabled();

    // Before confirming, signing in explains what is missing.
    await signIn(page, email, PASSWORD);
    await expect(page.getByText(`Adresa ${email} nu este confirmată încă.`, { exact: false })).toBeVisible();
    await page.evaluate(() => localStorage.removeItem('sh_email_log')); // skip the 60 s wait
    await page.waitForTimeout(1100); // the local Auth server allows one email per second
    await page.getByRole('button', { name: 'Retrimite emailul' }).click();
    await expect(page.getByText(`Un link nou a fost trimis la ${email}.`)).toBeVisible();
    await expect(page.getByRole('button', { name: /Retrimite emailul în \d+ s/ })).toBeDisabled();
    await shot(page, 'auth-unconfirmed', name());

    await confirmFromEmail(page, email);
    await expect(page).toHaveURL(/\/c\/cauta$/);
    await openAccount(page);
    await expect(page.getByText('Cont de client')).toBeVisible();
    await expect(page.getByText('Andreea Ionescu')).toBeVisible();
    await expect(page.getByText(phone.national)).toBeVisible();
    // The account ID (also in the invitation card, T35).
    await expect(page.getByText(/^C-\d{5}$/).first()).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, 'account-client', name());
  });

  test('shop: sign up with shop name and city, land on Panou', async ({ page }) => {
    const email = uniqueEmail('shop-ui');
    await page.goto('/cont-nou');
    await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('shop');
    await page.getByLabel('Nume și prenume').fill('Ion Popescu');
    await page.getByLabel('Numele service-ului').fill('Atelier Nou');
    await page.getByLabel('Oraș').fill('Codlea');
    await page.getByLabel('Telefon').fill(uniquePhone().national);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await page.getByLabel('Repetă parola').fill(PASSWORD);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Creează cont' }).click();
    await expect(page).toHaveURL(/\/confirma-email$/);
    await confirmFromEmail(page, email);
    await expect(page).toHaveURL(/\/s\/panou$/);
    await openAccount(page);
    await expect(page.getByText('Cont de service')).toBeVisible();
    await expect(page.getByText('Atelier Nou · Codlea')).toBeVisible();
    await expect(page.getByText(/^S-\d{5}$/)).toBeVisible();
    await shot(page, 'account-shop', name());
  });

  test('an address that already has an account is refused clearly', async ({ page }) => {
    await page.goto('/cont-nou');
    await page.getByRole('combobox', { name: 'Tip cont' }).selectOption('client');
    await page.getByLabel('Nume și prenume').fill('Andrei Marin');
    await page.getByLabel('Telefon').fill('0723 375 248');
    await page.getByLabel('Email').fill(SEED.client);
    await page.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await page.getByLabel('Repetă parola').fill(PASSWORD);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Creează cont' }).click();
    await expect(page.getByText('Există deja un cont cu acest email. Intră în cont sau resetează parola.')).toBeVisible();
  });

  test('wrong password: specific message, no pointless "Încearcă din nou"', async ({ page }) => {
    await signIn(page, SEED.client, 'parola-gresita');
    await expect(page.getByText('Email sau parolă greșită.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Încearcă din nou' })).toHaveCount(0);
    await shot(page, 'auth-wrong-password', name());
  });

  test('"Ține-mă minte" ticked keeps the session after the browser closes; unticked does not', async ({ page, browser }) => {
    const reopen = async (from: Page) => {
      // A browser restart keeps localStorage and cookies, never sessionStorage.
      const state = await from.context().storageState();
      const context = await browser.newContext({ storageState: state, baseURL: test.info().project.use.baseURL });
      const reopened = await context.newPage();
      await reopened.goto('/c/cauta');
      return { context, reopened };
    };

    const kept = await createUser('client');
    await signIn(page, kept, PASSWORD);
    await expect(page).toHaveURL(/\/c\/cauta$/);
    const a = await reopen(page);
    await expect(a.reopened).toHaveURL(/\/c\/cauta$/);
    await a.context.close();

    // Let Caută finish loading first: wiping the session under requests still in flight sends
    // them without it (the database refuses them, and the error reports caught exactly that).
    await expect(page.getByRole('heading', { level: 1, name: 'Caută' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await page.context().clearCookies();
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) if (key.startsWith('sb-')) localStorage.removeItem(key);
    });
    const once = await createUser('client');
    await signIn(page, once, PASSWORD, { remember: false });
    await expect(page).toHaveURL(/\/c\/cauta$/);
    await page.reload(); // same tab: still signed in
    await expect(page).toHaveURL(/\/c\/cauta$/);
    const b = await reopen(page);
    await expect(b.reopened).toHaveURL(/\/intra$/);
    await b.context.close();
  });

  test('password reset: neutral answer, link, new password, signed in', async ({ page }) => {
    const email = await createUser('shop');
    await page.goto('/parola-uitata');
    await page.getByLabel('Email').fill(uniqueEmail('nimeni'));
    await page.getByRole('button', { name: 'Trimite linkul' }).click();
    const neutral = page.getByText('Dacă adresa există, a fost trimis un link de resetare.');
    await expect(neutral).toBeVisible();

    await page.getByLabel('Email').fill(email);
    await page.getByRole('button', { name: 'Trimite linkul' }).click();
    await expect(neutral).toBeVisible();
    await shot(page, 'auth-forgot-sent', name());

    const { link } = await latestEmail(email, /reset/i);
    await page.goto(link);
    await expect(page).toHaveURL(/\/parola-noua/);
    await page.getByLabel('Parola nouă', { exact: true }).fill('scurta');
    await page.getByRole('button', { name: 'Salvează parola' }).click();
    await expect(page.getByText('Parola trebuie să aibă cel puțin 8 caractere.')).toBeVisible();
    await page.getByLabel('Parola nouă', { exact: true }).fill('Alta-Parola-2026!');
    await page.getByLabel('Repetă parola nouă').fill('Alta-Parola-2026?');
    await page.getByRole('button', { name: 'Salvează parola' }).click();
    await expect(page.getByText('Parolele nu coincid.')).toBeVisible();
    await page.getByLabel('Repetă parola nouă').fill('Alta-Parola-2026!');
    await shot(page, 'auth-new-password', name());
    await page.getByRole('button', { name: 'Salvează parola' }).click();
    await expect(page).toHaveURL(/\/s\/panou$/);

    // The new password works.
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
    await page.evaluate(() => localStorage.setItem('sh_lang', 'ro'));
    await signIn(page, email, 'Alta-Parola-2026!');
    await expect(page).toHaveURL(/\/s\/panou$/);
  });

  test('the language chosen before signing in stays after signing in, and is saved on the profile', async ({ page }) => {
    const email = await createUser('client');
    // The account's saved language is Romanian; the person picks English on the sign-in page.
    await page.goto('/intra');
    await switchLanguage(page, 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/c\/cauta/);
    await expect(page.getByRole('link', { name: 'Search' }).first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Search' })).toBeVisible();
    // Saved on the profile: a fresh browser signing in without choosing anything gets English too.
    await expect.poll(async () => (await serviceRest<{ lang: string }[]>(`profiles?id=eq.${await userIdOf(email)}&select=lang`, 'GET'))[0]?.lang).toBe('en');
  });

  test('Cont: name and phone, language saved on the profile, legal documents, data export', async ({ page, browser }) => {
    const email = await createUser('client');
    await signIn(page, email, PASSWORD);
    await openAccount(page);

    await page.getByRole('button', { name: 'Editează numele și telefonul' }).click();
    await page.getByLabel('Nume și prenume').fill('Maria Pop-Ionescu');
    await page.getByLabel('Telefon').fill('123');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(page.getByText('Număr de telefon invalid. Exemplu: 07xx xxx xxx.')).toBeVisible();
    await page.getByLabel('Telefon').fill('0744 123 456');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(page.getByText('Maria Pop-Ionescu')).toBeVisible();
    await expect(page.getByText('0744 123 456')).toBeVisible();

    // Legal document inside Cont, with a way back.
    await page.getByRole('link', { name: 'Politica de cookies' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Politica de cookies' })).toBeVisible();
    await shot(page, 'account-legal', name());
    await page.getByRole('link', { name: 'Cont', exact: true }).filter({ visible: true }).first().click();

    // Export.
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descarcă datele mele' }).click();
    const download = await downloadPromise;
    // An Excel file anyone can open: the account sheet first, in the reader's language.
    expect(download.suggestedFilename()).toMatch(/^service-hub-datele-mele-C-\d{5}-\d{4}-\d{2}-\d{2}\.xlsx$/);
    const files = unzipSync(new Uint8Array(Buffer.concat(await (await download.createReadStream()).toArray())));
    expect(strFromU8(files['xl/workbook.xml']!)).toContain('<sheet name="Cont"');
    const accountSheet = strFromU8(files['xl/worksheets/sheet1.xml']!);
    expect(accountSheet).toContain('Maria Pop-Ionescu');
    expect(accountSheet).toContain(email);
    expect(accountSheet).toContain('Cod cont');

    // Language: saved on the profile, so it follows the account to another browser.
    await switchLanguage(page, 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Account' })).toBeVisible();
    await shot(page, 'account-client-en', name());
    const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport: page.viewportSize() });
    await context.addInitScript(() => localStorage.setItem('sh_lang', 'ro'));
    const other = await context.newPage();
    await signIn(other, email, PASSWORD);
    await expect(other.getByRole('heading', { level: 1, name: 'Search' })).toBeVisible();
    await context.close();
  });

  test('Cont: change password (wrong current refused), change email and cancel it', async ({ page }) => {
    const email = await createUser('shop');
    await signIn(page, email, PASSWORD);
    await openAccount(page);

    await page.getByRole('button', { name: 'Schimbă parola' }).click();
    await page.getByLabel('Parola actuală').fill('nu-e-asta');
    await page.getByLabel('Parola nouă', { exact: true }).fill('Parola-Buna-2027');
    await page.getByLabel('Repetă parola nouă').fill('Parola-Buna-2027');
    await page.getByRole('button', { name: 'Salvează parola nouă' }).click();
    await expect(page.getByText('Parola actuală nu este corectă.')).toBeVisible();
    await shot(page, 'account-password-wrong', name());
    await page.getByLabel('Parola actuală').fill(PASSWORD);
    await page.getByRole('button', { name: 'Salvează parola nouă' }).click();
    await expect(page.getByText('Parola a fost schimbată.')).toBeVisible();

    const next = uniqueEmail('nou');
    await page.getByRole('button', { name: 'Schimbă emailul' }).click();
    await page.getByLabel('Emailul nou').fill(email);
    await page.getByRole('button', { name: 'Trimite verificarea' }).click();
    await expect(page.getByText('Aceasta este adresa pe care o folosești deja.')).toBeVisible();
    await page.getByLabel('Emailul nou').fill(next);
    await page.getByRole('button', { name: 'Trimite verificarea' }).click();
    await expect(page.getByText(`Deschide linkul trimis la ${next}.`, { exact: false })).toBeVisible();
    await shot(page, 'account-email-pending', name());
    await latestEmail(next, /email/i);
    await page.getByRole('button', { name: 'Anulează schimbarea' }).click();
    await expect(page.getByRole('button', { name: 'Schimbă emailul' })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
  });

  test('delete account: refused with active bookings; otherwise gone for good', async ({ page }) => {
    // The seed client has active bookings.
    await signIn(page, SEED.client, SEED_PASSWORD);
    await openAccount(page);
    await page.getByRole('button', { name: 'Șterge contul' }).click();
    const confirm = page.getByRole('button', { name: 'Șterge definitiv' });
    await expect(confirm).toBeDisabled();
    await page.getByText('Înțeleg că ștergerea este definitivă').click();
    await shot(page, 'account-delete-confirm', name());
    await confirm.click();
    await expect(page.getByText('Ai programări active.', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Renunță' }).click();
    await expect(page.getByRole('button', { name: 'Șterge definitiv' })).toHaveCount(0);

    // A fresh client with nothing active.
    const email = await createUser('client');
    await page.context().clearCookies();
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) if (key.startsWith('sb-')) localStorage.removeItem(key);
    });
    await signIn(page, email, PASSWORD);
    await openAccount(page);
    await page.getByRole('button', { name: 'Șterge contul' }).click();
    await page.getByText('Înțeleg că ștergerea este definitivă').click();
    await page.getByRole('button', { name: 'Șterge definitiv' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText('Contul tău a fost șters.')).toBeVisible();
    await signIn(page, email, PASSWORD);
    await expect(page.getByText('Email sau parolă greșită.')).toBeVisible();
  });

  test('admin: Cont without account deletion', async ({ page }) => {
    await signIn(page, SEED.admin, SEED_PASSWORD);
    await expect(page).toHaveURL(/\/admin\/panou$/);
    await openAccount(page);
    await expect(page.getByText('Cont de administrator')).toBeVisible();
    await expect(page.getByText(/^A-\d{5}$/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Șterge contul' })).toHaveCount(0);
    await shot(page, 'account-admin', name());
  });

  test('session ended mid-edit: sign in again without losing what was typed', async ({ page }) => {
    const email = await createUser('client');
    await signIn(page, email, PASSWORD);
    await openAccount(page);
    await page.getByRole('button', { name: 'Editează numele și telefonul' }).click();
    await page.getByLabel('Nume și prenume').fill('Nume scris înainte');

    // The session is revoked elsewhere and the access token runs out.
    const key = await page.evaluate(() => Object.keys(localStorage).find((k) => k.startsWith('sb-') && k.endsWith('-auth-token')));
    const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k!)!), key);
    await revokeSessions(stored.access_token);
    await page.evaluate(
      ([k, value]) => localStorage.setItem(k!, value!),
      [key, JSON.stringify({ ...stored, expires_at: Math.floor(Date.now() / 1000) - 10 })],
    );
    // What the browser does when the tab comes back to the front.
    await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));

    const panel = page.getByRole('dialog', { name: 'Sesiunea a expirat' });
    await expect(panel).toBeVisible({ timeout: 40_000 });
    await expect(panel.getByLabel('Email')).toHaveValue(email);
    await shot(page, 'session-expired', name());
    await panel.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await panel.getByRole('button', { name: 'Intră în cont' }).click();
    await expect(panel).toHaveCount(0);
    await expect(page.getByLabel('Nume și prenume')).toHaveValue('Nume scris înainte');
    if (!isDesktop(page)) await expect(page.getByRole('navigation', { name: 'Navigare principală' })).toBeVisible();
  });
});
