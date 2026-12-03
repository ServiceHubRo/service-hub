import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { adminToken, appToken, createAgent, newPage, rpc, signInAgent, type Agent } from './agent';
import {
  BACKEND,
  SEED,
  SEED_PASSWORD,
  createUser,
  detailPane,
  expectAccessible,
  expectNoHorizontalScroll,
  expectNoRomanianText,
  inboxRow,
  requestTitle,
  rpcAs,
  shot,
  signIn,
  switchLanguage,
  userIdOf,
} from './support';

// C36a — the support manager (Eduard, 3 Dec 2026): the admin appoints one and changes the level in
// Platformă → Echipa de suport; a manager gives a request to a colleague, answers what agents escalated to
// the managers and gives it back; an agent still only takes requests for self and reads what it escalated.
// Every screen at 390 / 820 / 1440 px, in Romanian and English.

const name = () => test.info().project.name;
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });
const stamp = () => Math.random().toString(36).slice(2, 8);

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('sh_test_init')) {
      sessionStorage.setItem('sh_test_init', '1');
      localStorage.setItem('sh_lang', 'ro');
    }
  });
});

/** The manager of a test goes away at its end, so no other test finds a manager in the team. */
async function withdraw(agent: Agent) {
  const id = await userIdOf(agent.email);
  await rpc(await adminToken(), 'admin_revoke_support', { p_user_id: id, p_reason: 'Test C36a', p_request_id: randomUUID() });
}

test.describe('support manager (C36a)', () => {
  test.skip(!BACKEND, 'needs the local Supabase stack');

  test('the admin appoints a manager, then changes the level of an account', async ({ page }) => {
    test.setTimeout(180_000);
    const email = await createUser('client');
    await signIn(page, SEED.admin, SEED_PASSWORD);
    await expect(page).toHaveURL(/\/admin\//);
    await page.goto('/admin/platforma/echipa');
    await expect(h1(page)).toHaveText('Echipa de suport');
    await page.getByRole('button', { name: 'Numește în echipă' }).click();
    await page.getByLabel('ID cont sau email').fill(email);
    await page.getByLabel('Nivel').selectOption({ label: 'Manager' });
    await page.getByLabel('Motiv').fill('Coordonează echipa de suport');
    await expectNoHorizontalScroll(page);
    await shot(page, 'c36a-team-grant', name());
    await page.getByRole('button', { name: 'Numește', exact: true }).click();
    const notice = page.getByText(/este acum manager de suport\./);
    await expect(notice).toBeVisible();
    // This account's row, not another test's manager (several run at the same time).
    const displayId = /E-\d{5}/.exec((await notice.textContent()) ?? '')![0];
    const id = await userIdOf(email);
    try {
      // The row says Manager; the detail offers to make it an agent, with a reason.
      const row = page.locator('[data-ui="list-row"]').filter({ hasText: displayId });
      await expect(row).toContainText('Manager');
      await row.getByRole('button').or(row).first().click();
      await page.getByRole('button', { name: 'Fă agent' }).click();
      await page.getByRole('button', { name: 'Fă agent' }).last().click();
      await expect(page.getByText('Scrie motivul.')).toBeVisible();
      await page.getByLabel('Motiv').last().fill('Revine la agent');
      await page.getByRole('button', { name: 'Fă agent' }).last().click();
      // The notice stands over the list: beside it on a laptop, not on the detail's own screen.
      if (name().startsWith('desktop')) await expect(page.getByText(/este acum agent de suport\./)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Fă manager' })).toBeVisible();
      await expectNoHorizontalScroll(page);
      await expectAccessible(page, 'Echipa de suport (manager)');
      await shot(page, 'c36a-team-level', name());

      await switchLanguage(page, 'en');
      await expect(page.getByRole('button', { name: 'Make manager' })).toBeVisible();
      await expectNoRomanianText(page, 'Echipa de suport (EN)');
      await switchLanguage(page, 'ro');
    } finally {
      await rpc(await adminToken(), 'admin_revoke_support', { p_user_id: id, p_reason: 'Test C36a', p_request_id: randomUUID() });
    }
  });

  test('a manager gives a request to a colleague, answers what an agent escalated to the managers and gives it back', async ({ browser }) => {
    test.setTimeout(240_000);
    const manager = await createAgent('manager');
    const agent = await createAgent();
    try {
      const client = await createUser('client');
      const title = `Nu primesc notificări ${stamp()}`;
      await rpcAs(client, 'create_support_request', {
        p_category: 'technical',
        p_title: title,
        p_body: 'Nimic pe telefon.',
        p_booking_ref: null,
        p_request_id: randomUUID(),
      });

      // The manager gives it to the agent: the pick and the button an agent never sees.
      const mgPage = await newPage(browser);
      await signInAgent(mgPage, manager);
      await mgPage.goto('/suport/solicitari');
      await expect(h1(mgPage)).toHaveText('Solicitări');
      await inboxRow(mgPage, title).click();
      await expect(requestTitle(mgPage)).toHaveText(title);
      const pick = mgPage.getByLabel('Atribuie lui');
      await expect(pick).toBeVisible();
      const value = await pick.locator('option', { hasText: agent.displayId }).getAttribute('value');
      await pick.selectOption(value!);
      await mgPage.getByRole('button', { name: 'Atribuie', exact: true }).click();
      await expect(detailPane(mgPage).getByText(agent.displayId).first()).toBeVisible();
      await expectNoHorizontalScroll(mgPage);
      await expectAccessible(mgPage, 'Solicitare (manager)');
      await shot(mgPage, 'c36a-manager-request', name());

      // The agent has it, takes no request from a colleague and escalates: to the managers.
      const agPage = await newPage(browser);
      await signInAgent(agPage, agent);
      await agPage.goto('/suport/solicitari');
      await inboxRow(agPage, title).click();
      await expect(requestTitle(agPage)).toHaveText(title);
      await expect(agPage.getByRole('button', { name: 'Atribuie', exact: true })).toHaveCount(0);
      await agPage.getByRole('button', { name: 'Escaladează' }).click();
      await expect(detailPane(agPage).getByText('Solicitarea trece la manageri.', { exact: false })).toBeVisible();
      await agPage.getByLabel('Motiv').fill('Nu știu cum se rezolvă');
      await agPage.getByRole('button', { name: 'Escaladează' }).last().click();
      await expect(detailPane(agPage).getByText('Doar un manager sau administratorul o poate modifica.')).toBeVisible();
      await expect(agPage.getByLabel('Răspuns către utilizator')).toHaveCount(0);

      // The manager answers it and gives it back to the agent.
      await mgPage.reload();
      await expect(detailPane(mgPage).getByText(/^Escaladată de/)).toBeVisible();
      await expect(mgPage.getByLabel('Răspuns către utilizator')).toBeVisible();
      await mgPage.getByLabel('Răspuns către utilizator').fill('Verifică setările de notificări.');
      await mgPage.getByRole('button', { name: 'Trimite răspunsul' }).click();
      await expect(detailPane(mgPage).getByText('Verifică setările de notificări.')).toBeVisible();
      await mgPage.getByRole('button', { name: 'Returnează echipei' }).click();
      await mgPage.getByLabel('Motiv').fill('Mergi mai departe cu pașii din procedură');
      await mgPage.getByRole('button', { name: 'Returnează echipei' }).last().click();
      await expect(detailPane(mgPage).getByText(/^Escaladată de/)).toHaveCount(0);
      await agPage.reload();
      await expect(agPage.getByLabel('Răspuns către utilizator')).toBeVisible();
      await mgPage.close();
      await agPage.close();
    } finally {
      await withdraw(manager);
    }
  });

  test('a manager sees the load of the team in Panou and approves a procedure an agent proposed', async ({ browser }) => {
    test.setTimeout(240_000);
    const manager = await createAgent('manager');
    const agent = await createAgent();
    try {
      // The agent proposes a procedure and sends it for approval (as the app does, through the API).
      const agPage = await newPage(browser);
      await signInAgent(agPage, agent);
      const token = await appToken(agPage);
      const title = `Procedură de test ${stamp()}`;
      const created = await rpc(token, 'staff_procedure_create', {
        p_procedure: { category: 'access' },
        p_content_ro: {
          title,
          applies_when: 'Când un client raportează situația de test.',
          purpose: 'Situația este tratată la fel de fiecare membru al echipei.',
          steps: ['Verifică solicitarea și contul.', 'Răspunde clientului cu pașii din aplicație.'],
          escalation: 'Escaladează când situația cere o decizie a administratorului.',
        },
        p_content_en: null,
        p_request_id: randomUUID(),
      });
      expect(created.ok, JSON.stringify(created.body)).toBe(true);
      const { id, version_id } = created.body as { id: string; version_id: string };
      const sent = await rpc(token, 'staff_procedure_step', { p_version_id: version_id, p_step: 'submit', p_request_id: randomUUID() });
      expect(sent.ok, JSON.stringify(sent.body)).toBe(true);

      // The manager: its Panou lists the team with each member's load, and a row opens that member's requests.
      const mgPage = await newPage(browser);
      await signInAgent(mgPage, manager);
      await expect(h1(mgPage)).toHaveText('Panou');
      const team = mgPage.getByRole('region', { name: 'Echipa' });
      await expect(team).toBeVisible();
      await expect(team.getByRole('listitem').filter({ hasText: agent.displayId })).toContainText('Deschise: 0');
      await expectNoHorizontalScroll(mgPage);
      await expectAccessible(mgPage, 'Panou (manager)');
      await shot(mgPage, 'c36b-manager-panou', name());
      await team.getByRole('link').filter({ hasText: agent.displayId }).click();
      await expect(mgPage).toHaveURL(/\/suport\/solicitari\?responsabil=/);

      // It approves and publishes the procedure; the agent reads it.
      await mgPage.goto(`/suport/proceduri/${id}`);
      await expect(mgPage.getByRole('heading', { name: 'De aprobat' })).toBeVisible();
      await expectNoHorizontalScroll(mgPage);
      await shot(mgPage, 'c36b-manager-review', name());
      await mgPage.getByRole('button', { name: 'Aprobă și publică' }).click();
      await expect(mgPage.getByRole('heading', { name: 'De aprobat' })).toHaveCount(0);
      await agPage.goto(`/suport/proceduri/${id}`);
      await expect(agPage.getByRole('heading', { name: title })).toBeVisible();
      await expect(agPage.getByRole('heading', { name: 'De aprobat' })).toHaveCount(0);
      await mgPage.close();
      await agPage.close();
    } finally {
      await withdraw(manager);
    }
  });
});
