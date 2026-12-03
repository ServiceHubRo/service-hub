import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { adminToken, appToken, createAgent, newPage, rpc, signInAgent } from './agent';
import {
  BACKEND,
  PASSWORD,
  SEED,
  SEED_PASSWORD,
  adminOpen,
  backToList,
  createUser,
  detailPane,
  expectAccessible,
  expectNoHorizontalScroll,
  expectNoRomanianText,
  inboxRow,
  requestTitle,
  isDesktop,
  rpcAs,
  shot,
  signIn,
  switchLanguage,
  totp,
} from './support';

// A2 — the support agent: appointed and withdrawn by the admin from the app (reason required, both in
// the audit log); no access before the second step of sign-in; three sections (Solicitări, Căutare,
// Cont); no admin, client or shop screen, whatever address is typed; the account search shows only
// what an agent needs; withdrawing the role ends the agent's sessions and API access at once.

const API = process.env.VITE_SUPABASE_URL ?? 'http://127.0.0.1:54321';
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY ?? '';
const name = () => test.info().project.name;
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });
const nav = (page: Page) => page.getByRole('navigation', { name: /^(Navigare principală|Main navigation)$/ }).filter({ visible: true });

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('sh_test_init')) {
      sessionStorage.setItem('sh_test_init', '1');
      localStorage.setItem('sh_lang', 'ro');
    }
  });
});

test.describe('support agent (A2)', () => {
  test.skip(!BACKEND, 'needs the local Supabase stack');

  test('three sections, no other role’s screen, the search and the card show only what an agent needs', async ({ page }) => {
    test.setTimeout(150_000);
    const agent = await createAgent();
    // A client with a suggestion, to find and to answer.
    const author = await createUser('client', { name: 'Elena Suportescu' });
    const idea = `Vreau programări recurente ${randomUUID().slice(0, 8)}`;
    await rpcAs(author, 'submit_suggestion', { p_body: idea, p_request_id: randomUUID() });

    await signInAgent(page, agent);
    // The agent lands on Panou (Eduard, 2 Dec 2026).
    await expect(page).toHaveURL(/\/suport\/panou$/);
    await expect(h1(page)).toHaveText('Panou');

    // Exactly its sections: Panou, Solicitări, Căutare and Cont (the sidebar keeps Cont at its bottom).
    // A4: the Help Center joins them („Ajutor” in the phone's bottom bar); A5: Proceduri, in the sidebar
    // only: the phone's bar keeps five buttons and reaches Proceduri from Panou.
    await expect(nav(page).getByRole('link')).toHaveText(
      isDesktop(page)
        ? ['Panou', 'Solicitări', 'Căutare', 'Centrul de ajutor', 'Proceduri interne']
        : ['Panou', 'Solicitări', 'Căutare', 'Ajutor', 'Cont'],
    );
    await expectNoHorizontalScroll(page);
    await expectAccessible(page, 'Panou');
    await shot(page, 'a2-panou', name());
    await page.getByRole('link', { name: 'Proceduri interne' }).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/suport\/proceduri$/);
    await nav(page).getByRole('link', { name: 'Solicitări', exact: true }).click();
    await expect(h1(page)).toHaveText('Solicitări');
    await expectNoHorizontalScroll(page);
    await expectAccessible(page, 'Solicitări');
    await shot(page, 'a2-requests', name());

    // Solicitări (A3a): the suggestion opens beside the list; a state change.
    await inboxRow(page, idea).click();
    await expect(requestTitle(page)).toHaveText(idea);
    await detailPane(page).getByRole('combobox', { name: 'Stare', exact: true }).selectOption({ label: 'Planificată' });
    await page.getByRole('button', { name: 'Schimbă starea' }).click();
    await expect(detailPane(page).getByText('Planificată', { exact: true }).first()).toBeVisible();
    await page.getByRole('link', { name: 'Solicitări' }).filter({ visible: true }).first().click();
    await expect(h1(page)).toHaveText('Solicitări');

    // Every address of another role leads back to its own home; never a screen of the admin, client or shop.
    for (const address of ['/admin/panou', '/admin/platforma/jurnal', '/admin/parteneri/clienti', '/c/cauta', '/c/garaj', '/s/panou', '/c/cont/ajutor']) {
      await page.goto(address);
      await expect(page).toHaveURL(/\/suport\/panou$/);
      await expect(h1(page)).toHaveText('Panou');
    }
    // Inside its own space, an unknown address and an account that is not a client's or a shop's.
    await page.goto('/suport/cautare/00000000-0000-4000-8000-000000000000');
    await expect(h1(page)).not.toHaveText('Date de identificare');

    // Căutare: too short, then by email (exact), the card, Back keeps the list.
    await nav(page).getByRole('link', { name: 'Căutare' }).click();
    await expect(h1(page)).toHaveText('Căutare');
    const field = page.getByLabel('ID cont, email, telefon sau nume');
    await field.fill('ab');
    await page.getByRole('button', { name: 'Caută', exact: true }).click();
    await expect(page.getByText('Scrie cel puțin 3 caractere.')).toBeVisible();
    await expect(field).toBeFocused();
    await field.fill(author);
    await page.getByRole('button', { name: 'Caută', exact: true }).click();
    const row = page.getByRole('link', { name: /Elena Suportescu/ });
    await expect(row).toBeVisible();
    await expect(row).toContainText(`${author[0]}***@`);
    await expect(page.locator('main')).not.toContainText(author);
    await expectNoHorizontalScroll(page);
    await expectAccessible(page, 'Căutare');
    await shot(page, 'a2-search', name());

    await row.click();
    await expect(h1(page)).toHaveText('Elena Suportescu');
    await expect(page.getByText('se termină în')).toBeVisible();
    await expect(page.getByText(idea)).toBeVisible();
    for (const hidden of ['Programări', 'Garaj', 'Mașini', 'Factur', 'Mesaje']) {
      await expect(page.locator('main')).not.toContainText(hidden);
    }
    await expectNoHorizontalScroll(page);
    await expectAccessible(page, 'Fișa contului');
    await shot(page, 'a2-account-card', name());
    await page.goBack();
    await expect(h1(page)).toHaveText('Căutare');
    await expect(page.getByRole('link', { name: /Elena Suportescu/ })).toBeVisible();

    // Its own Cont: no client tools, no Ajutor, no account deletion.
    await page.getByRole('link', { name: 'Cont', exact: true }).filter({ visible: true }).first().click();
    await expect(h1(page)).toHaveText('Cont');
    await expect(page.getByText('Cont de agent de suport')).toBeVisible();
    await expect(page.getByRole('link', { name: /Ajutor și contact/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Șterge contul' })).toHaveCount(0);
    await shot(page, 'a2-account', name());

    // The API answers the same: no admin function, no other person's rows.
    const token = await appToken(page);
    for (const fn of ['admin_overview', 'admin_list_clients', 'admin_list_audit', 'admin_list_support_agents']) {
      const res = await rpc(token, fn, {});
      expect(res.ok, fn).toBe(false);
      expect(JSON.stringify(res.body), fn).toContain('not_allowed');
    }
    const bookings = await fetch(`${API}/rest/v1/bookings?select=id`, { headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` } });
    expect(await bookings.json()).toEqual([]);

    // English: the same sections, nothing left in Romanian.
    await switchLanguage(page, 'en');
    await expect(nav(page).getByRole('link', { name: 'Search' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Search' }).click();
    await expect(h1(page)).toHaveText('Search');
    await page.getByLabel('Account ID, email, phone or name').fill(author);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByRole('link', { name: /Elena Suportescu/ })).toBeVisible();
    await expectNoRomanianText(page, 'Search (EN)');
    await shot(page, 'a2-search-en', name());
    await nav(page).getByRole('link', { name: 'Requests' }).click();
    await expect(h1(page)).toHaveText('Requests');
    await expectNoRomanianText(page, 'Requests (EN)');
    await switchLanguage(page, 'ro');

    // Every search and every opened card is in the admin's audit log, under the agent.
    const audit = await rpc(await adminToken(), 'admin_list_audit', { p_limit: 200 });
    const mine = (audit.body as { action: string; admin_display_id: string; actor_role: string }[]).filter(
      (e) => e.admin_display_id === agent.displayId,
    );
    expect(mine.filter((e) => e.action === 'support_search').length).toBeGreaterThanOrEqual(2);
    expect(mine.some((e) => e.action === 'support_view_account')).toBe(true);
    expect(mine.some((e) => e.action === 'set_request_status')).toBe(true);
    expect(mine.every((e) => e.actor_role === 'support')).toBe(true);
  });

  test('the admin appoints an agent, the agent sets up its second step, withdrawing ends its access at once', async ({ page, browser }) => {
    test.setTimeout(180_000);
    const email = await createUser('client', { name: 'Radu Echipă' });

    await signIn(page, SEED.admin, SEED_PASSWORD);
    await adminOpen(page, 'Platformă', 'Echipa de suport');
    await expect(h1(page)).toHaveText('Echipa de suport');

    // „Numește în echipă” top right opens the form in the page; a reason is required; a shop account is refused.
    await page.getByRole('button', { name: 'Numește în echipă' }).click();
    await page.getByLabel('ID cont sau email').fill(email);
    await page.getByRole('button', { name: 'Numește', exact: true }).click();
    await expect(page.getByText('Scrie motivul.')).toBeVisible();
    await page.getByLabel('ID cont sau email').fill(SEED.shop);
    await page.getByLabel('Motiv').fill('Angajat nou, suport');
    await page.getByRole('button', { name: 'Numește', exact: true }).click();
    await expect(page.getByText('Doar un cont de client poate deveni agent de suport.')).toBeVisible();

    await page.getByLabel('ID cont sau email').fill(email);
    await page.getByRole('button', { name: /^(Numește|Încearcă din nou)$/ }).click();
    const notice = page.getByRole('status').filter({ hasText: /este acum agent de suport/ });
    await expect(notice).toBeVisible();
    const displayId = /E-\d{5}/.exec((await notice.textContent()) ?? '')![0];
    // One row per agent (page template A); the chosen one beside the list, or in its place on a phone.
    const agentCard = page.getByRole('list', { name: 'Agenți' }).locator(':scope > li').filter({ hasText: displayId });
    await expect(agentCard.getByText('Fără verificarea în doi pași, fără acces')).toBeVisible();
    await expectNoHorizontalScroll(page);
    await expectAccessible(page, 'Echipa de suport');
    await shot(page, 'a2-team', name());

    // The agent, in its own browser: the second step set up from the app, then its sections.
    const agentPage = await newPage(browser);
    await agentPage.goto('/intra');
    await agentPage.getByLabel('Email').fill(email);
    await agentPage.getByLabel('Parolă', { exact: true }).fill(PASSWORD);
    await agentPage.getByRole('button', { name: 'Intră în cont' }).click();
    await expect(agentPage.getByText(/Contul de agent de suport cere la fiecare intrare/)).toBeVisible();
    await shot(agentPage, 'a2-mfa-setup', name());
    await agentPage.getByRole('button', { name: 'Pornește configurarea' }).click();
    const secret = ((await agentPage.locator('p.mono').first().textContent()) ?? '').trim();
    expect(secret).toMatch(/^[A-Z2-7]{16,}$/);
    await agentPage.getByLabel('Codul de 6 cifre').fill(totp(secret));
    await agentPage.getByRole('button', { name: 'Activează' }).click();
    await expect(h1(agentPage)).toHaveText('Panou');
    const oldToken = await appToken(agentPage);
    expect((await rpc(oldToken, 'support_list_suggestions', {})).ok).toBe(true);

    // The admin sees it active, then withdraws the role with a reason.
    await page.reload();
    await expect(agentCard.getByText('Activ', { exact: true })).toBeVisible();
    await agentCard.getByRole('button').click();
    const detail = detailPane(page);
    await detail.getByRole('button', { name: 'Retrage rolul' }).click();
    await expect(detail.getByText(`Retragi rolul de agent pentru ${displayId}?`)).toBeVisible();
    const reason = `Contract încheiat ${displayId}`;
    await detail.getByLabel('Motiv').fill(reason);
    await detail.getByRole('button', { name: 'Retrage rolul' }).click();
    await expect(page.getByRole('status').filter({ hasText: `Rolul de agent pentru ${displayId} a fost retras.` })).toBeVisible();
    await backToList(page);
    const formerCard = page.getByRole('list', { name: 'Foști agenți' }).locator('li').filter({ hasText: displayId });
    await expect(formerCard).toBeVisible();
    await expect(formerCard).toContainText(`Motiv: ${reason}`);
    await shot(page, 'a2-team-former', name());

    // At once: the token the agent still holds is refused, and its session cannot be renewed.
    const after = await rpc(oldToken, 'support_list_suggestions', {});
    expect(after.ok).toBe(false);
    expect(JSON.stringify(after.body)).toMatch(/not_allowed|not_signed_in/);
    await agentPage.reload();
    await expect(agentPage).not.toHaveURL(/\/suport\//, { timeout: 15_000 });
    await agentPage.close();

    // Both actions are in the audit log, with their reasons.
    await adminOpen(page, 'Platformă', 'Jurnal de audit');
    await expect(page.getByText('Rol de agent de suport retras').first()).toBeVisible();
    await expect(page.getByText('Agent de suport numit').first()).toBeVisible();
    await expect(page.getByText(reason).first()).toBeVisible();
  });
});
