// App emails (ARCHITECTURE §9): the Service-Hub look, in the recipient's language (RO, US
// English), each with a plain-text part. The Auth emails (confirmation, password reset, email
// change) are the Go templates in supabase/templates, drawn the same way.
//
// Built with tables and inline styles, which is what email programs understand.
import { formatDate, formatDayMonth, formatMoney, formatTime, type Lang } from './format.ts';
import { EMAIL_BUTTON_SIZES } from './emailButtonSizes.ts';
import { LOGO_HEIGHT, LOGO_WIDTH } from './emailLogo.ts';
import {
  areaName,
  BILLING_PATH,
  monthName,
  renderNotification,
  REPORTS_PATH,
  SHOP_REPORTS_PATH,
  SUBSCRIPTION_PATH,
  SUPPORT_REQUESTS_PATHS,
  urlFor,
  type NotificationEvent,
} from './templates.ts';

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const C = {
  bg: '#14161A',
  surface: '#1D2026',
  border: '#2C313A',
  borderLit: '#3A404B',
  surface2: '#242830',
  text: '#EAE8E2',
  muted: '#8A909B',
  amber: '#F5A524',
  ink: '#151515',
};
// One typeface, as in the app (Inter where installed; email programs cannot load web fonts, so
// the system font otherwise). Capitals only in the wordmark.
const FONT = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** A paragraph: plain text, or label + value rows (both escaped here). */
export type Block = { p: string } | { rows: [string, string][] } | { quote: string };

export interface Layout {
  lang: Lang;
  /** The line email programs show next to the subject. */
  preheader: string;
  title: string;
  blocks: Block[];
  button?: { label: string; url: string };
  /** Small print under the card. */
  footer: string;
}

const FOOTER_BRAND: Record<Lang, string> = {
  ro: 'Service-Hub · programări la service auto',
  en: 'Service-Hub · car repair bookings',
};
const LINK_HINT: Record<Lang, string> = {
  ro: 'Dacă butonul nu funcționează, copiază linkul în browser:',
  en: "If the button doesn't work, paste this link into your browser:",
};

// Gmail on iPhone, in dark mode, inverts every color of an email (our dark card turns light
// gray, the amber brown) except images and gradients. So: backgrounds are one-color gradients,
// the wordmark and the buttons are images, and the text sits in two layers (Gmail only,
// `u + .body`) whose blending turns the inverted text colors back; everywhere else those layers
// do nothing.
const GMAIL_STYLE = `<style>
u + .body .gm-screen{background:#000;mix-blend-mode:screen;}
u + .body .gm-diff{background:#000;mix-blend-mode:difference;}
u + .body .gm-link{color:${C.text} !important;}
u + .body .gm-quote{border-left-color:${C.borderLit} !important;background:transparent !important;}
</style>`;

/** A background Gmail keeps (a one-color gradient), with the plain color for the others. */
const fill = (color: string): string => `background-color:${color};background-image:linear-gradient(${color},${color});`;

/** Text Gmail on iPhone would repaint, wrapped in the layers that paint it back. */
const keepColors = (html: string): string => `<div class="gm-screen"><div class="gm-diff">${html}</div></div>`;

/**
 * The project's Supabase address, where the email-logo function answers: SUPABASE_URL in the Edge
 * Functions, the local stack otherwise. The Auth templates are written with the local address; the
 * "Deploy Supabase" Action puts the project's in its place (scripts/auth-email-config.mjs).
 */
export const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321';
function supabaseUrl(): string {
  const deno = (globalThis as { Deno?: { env: { get(name: string): string | undefined } } }).Deno;
  return (deno?.env.get('SUPABASE_URL')?.trim() || LOCAL_SUPABASE_URL).replace(/\/+$/, '');
}

export function wordmarkHtml(): string {
  return (
    `<img src="${supabaseUrl()}/functions/v1/email-logo" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}" alt="SERVICE-HUB" ` +
    `style="display:block;border:0;outline:none;text-decoration:none;font-family:${FONT};font-size:18px;font-weight:800;line-height:${LOGO_HEIGHT}px;color:${C.amber};">`
  );
}

function blockHtml(b: Block): string {
  const p = `margin:0 0 14px;font-family:${FONT};font-size:15px;line-height:1.55;color:${C.text};`;
  if ('p' in b) return `<p style="${p}">${escapeHtml(b.p)}</p>`;
  if ('quote' in b) {
    return (
      `<p class="gm-quote" style="${p}padding:10px 14px;border-left:3px solid ${C.amber};background:${C.surface2};white-space:pre-wrap;">` +
      `${escapeHtml(b.quote)}</p>`
    );
  }
  const rows = b.rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:3px 12px 3px 0;font-family:${FONT};font-size:14px;color:${C.muted};vertical-align:top;white-space:nowrap;">${escapeHtml(k)}</td>` +
        `<td style="padding:3px 0;font-family:${FONT};font-size:14px;color:${C.text};vertical-align:top;">${escapeHtml(v)}</td></tr>`,
    )
    .join('');
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;">${rows}</table>`;
}

/**
 * The button: its picture (scripts/gen-email-buttons.mjs) inside the link, the same size and look
 * as the HTML button; with images off, its text shows in amber instead. A text without a picture
 * (not yet in emailButtonLabels.ts) gets the HTML button.
 */
export function buttonHtml(label: string, url: string): string {
  const img = EMAIL_BUTTON_SIZES[label];
  const cell = img
    ? `<td><a href="${escapeHtml(url)}" style="display:inline-block;text-decoration:none;">` +
      `<img src="${supabaseUrl()}/functions/v1/email-logo?b=${img.slug}" width="${img.width}" height="${img.height}" alt="${escapeHtml(label)}" ` +
      `style="display:block;border:0;outline:none;text-decoration:none;border-radius:10px;font-family:${FONT};font-size:15px;font-weight:bold;line-height:${img.height}px;color:${C.amber};"></a></td>`
    : `<td bgcolor="${C.amber}" style="background:${C.amber};border-radius:10px;">` +
      `<a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 22px;font-family:${FONT};font-size:15px;font-weight:bold;color:${C.ink};text-decoration:none;border-radius:10px;">${escapeHtml(label)}</a></td>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;"><tr>${cell}</tr></table>`;
}

export function renderLayout(l: Layout): string {
  const button = l.button
    ? buttonHtml(l.button.label, l.button.url) +
      keepColors(
        `<p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.5;color:${C.muted};">${escapeHtml(LINK_HINT[l.lang])}<br>` +
          `<a class="gm-link" href="${escapeHtml(l.button.url)}" style="color:${C.amber};word-break:break-all;">${escapeHtml(l.button.url)}</a></p>`,
      )
    : '';
  return `<!doctype html>
<html lang="${l.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(l.title)}</title>
${GMAIL_STYLE}
</head>
<body class="body" style="margin:0;padding:0;${fill(C.bg)}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(l.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="${fill(C.bg)}">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
<tr><td style="padding:0 4px 16px;">${wordmarkHtml()}</td></tr>
<tr><td bgcolor="${C.border}" style="${fill(C.border)}border-radius:12px;padding:1px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${C.surface}" style="${fill(C.surface)}border-radius:11px;padding:24px 22px;">
${keepColors(`<h1 style="margin:0 0 14px;font-family:${FONT};font-size:22px;line-height:1.25;font-weight:bold;letter-spacing:-.01em;color:${C.text};">${escapeHtml(l.title)}</h1>
${l.blocks.map(blockHtml).join('\n')}`)}
${button}
</td></tr></table>
</td></tr>
<tr><td style="padding:16px 4px 0;">${keepColors(`<p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.5;color:${C.muted};">${escapeHtml(l.footer)}<br>${escapeHtml(FOOTER_BRAND[l.lang])}</p>`)}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function renderText(l: Layout): string {
  const lines: string[] = [l.title, ''];
  for (const b of l.blocks) {
    if ('p' in b) lines.push(b.p, '');
    else if ('quote' in b) lines.push(b.quote.split('\n').map((s) => `> ${s}`).join('\n'), '');
    else lines.push(b.rows.map(([k, v]) => `${k}: ${v}`).join('\n'), '');
  }
  if (l.button) lines.push(`${l.button.label}: ${l.button.url}`, '');
  lines.push('--', l.footer, FOOTER_BRAND[l.lang]);
  return lines.join('\n');
}

function email(subject: string, l: Layout): EmailContent {
  return { subject, html: renderLayout(l), text: renderText(l) };
}

// ------------------------------------------------------------------------------------ staff invitation

export interface InviteData {
  shop: string;
  city: string;
  inviter: string;
  email: string;
  url: string;
}

export function staffInviteEmail(lang: Lang, d: InviteData): EmailContent {
  const who = d.inviter.trim() || d.shop;
  const place = d.city.trim() ? `${d.shop} (${d.city})` : d.shop;
  if (lang === 'en') {
    return email(`${who} invited you to ${d.shop} on Service-Hub`, {
      lang,
      preheader: `Join ${d.shop} on Service-Hub.`,
      title: 'You are invited',
      blocks: [
        { p: `${who} invited you to work in the ${place} account on Service-Hub: bookings, quotes and messages from clients.` },
        { p: `The invitation is for ${d.email} and is valid for 14 days. Create your account from the button below.` },
      ],
      button: { label: 'Accept the invitation', url: d.url },
      footer: "If you weren't expecting this email, you can ignore it.",
    });
  }
  return email(`${who} te invită în ${d.shop} pe Service-Hub`, {
    lang,
    preheader: `Intră în echipa ${d.shop} pe Service-Hub.`,
    title: 'Ai primit o invitație',
    blocks: [
      { p: `${who} te-a invitat să lucrezi în contul ${place} pe Service-Hub: programări, devize și mesaje de la clienți.` },
      { p: `Invitația este pentru ${d.email} și este valabilă 14 zile. Îți poți crea contul din butonul de mai jos.` },
    ],
    button: { label: 'Acceptă invitația', url: d.url },
    footer: 'Dacă nu te așteptai la acest email, îl poți ignora.',
  });
}

// ------------------------------------------------------------------------------------ outbox events

/** What the dispatcher knows about an outbox event with the email channel. */
export interface EmailEvent {
  event: string;
  lang: string;
  params: Record<string, unknown>;
  /** The recipient's side, for an event that reaches both (a request that closed unanswered). */
  role?: string;
}

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');

const REASONS: Record<string, string> = {
  fake: 'Recenzie falsă',
  abusive: 'Limbaj abuziv',
  wrong_shop: 'Se referă la alt service',
  personal_data: 'Conține date personale',
};

function when(lang: Lang, iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${formatDate(lang, d)}, ${formatTime(lang, d)}`;
}

/** Events sent by email only (no push text). */
export const EMAIL_EVENTS: readonly string[] = ['account_suspended', 'account_reactivated', 'review_reported', 'invoice_paid'];

const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};

/** The subscription emails (T14): payment received, free period ending, payment failed, shop inactive. */
function subscriptionEmail(e: EmailEvent, lang: Lang, app: string): EmailContent | null {
  const p = e.params ?? {};
  const shop = str(p.shop_name) || 'Service-Hub';
  const amount = num(p.total);
  const total = amount === null ? '' : formatMoney(lang, amount);
  // A calendar day (YYYY-MM-DD) or an instant (ISO timestamp), as "14 oct" / "Oct 14".
  const day = (v: unknown) => {
    const s = str(v);
    if (!s) return '';
    const value = s.length > 10 ? new Date(s) : s;
    return typeof value === 'string' || !Number.isNaN(value.getTime()) ? formatDayMonth(lang, value) : '';
  };
  const open = { label: lang === 'en' ? 'Open Subscription' : 'Deschide Abonament', url: `${app}${SUBSCRIPTION_PATH}` };
  const footer =
    lang === 'en'
      ? `You are receiving this email as the owner of ${shop} on Service-Hub.`
      : `Primești acest email ca proprietar al service-ului ${shop} pe Service-Hub.`;
  const en = lang === 'en';

  switch (e.event) {
    case 'invoice_paid': {
      const rows: [string, string][] = [
        [en ? 'Shop' : 'Service', shop],
        [en ? 'Amount' : 'Suma', total],
      ];
      if (str(p.paid_at)) rows.push([en ? 'Paid on' : 'Plătit pe', day(p.paid_at)]);
      if (str(p.period_end)) rows.push([en ? 'Active until' : 'Activ până pe', day(p.period_end)]);
      if (str(p.number)) rows.push([en ? 'Payment no.' : 'Nr. plată', str(p.number)]);
      const receipt = str(p.receipt_url);
      return email(en ? `Payment received: ${total}` : `Plată primită: ${total}`, {
        lang,
        preheader: en ? 'Your Service-Hub subscription is active.' : 'Abonamentul Service-Hub este activ.',
        title: en ? 'Payment received' : 'Plată primită',
        blocks: [
          { p: en ? `Thank you. The subscription for ${shop} is active.` : `Mulțumim. Abonamentul pentru ${shop} este activ.` },
          { rows },
          {
            p: en
              ? 'The invoice follows separately. The receipt is on the payment page.'
              : 'Factura vine separat. Chitanța este pe pagina plății.',
          },
        ],
        button: receipt ? { label: en ? 'See the receipt' : 'Vezi chitanța', url: receipt } : open,
        footer,
      });
    }
    case 'referral_reward': {
      const referred = str(p.referred_name) || (en ? 'A shop' : 'Un service');
      const credit = str(p.kind) === 'stripe_credit';
      const days = num(p.days) ?? 30;
      const until = day(p.expiry);
      const reward = credit
        ? en
          ? `Your next payment is ${total} lower, the value of one month of subscription.`
          : `Următoarea ta plată este mai mică cu ${total}, valoarea unei luni de abonament.`
        : en
          ? `Your free period is ${days} days longer${until ? `, until ${until}` : ''}.`
          : `Perioada ta gratuită s-a prelungit cu ${days} de zile${until ? `, până pe ${until}` : ''}.`;
      return email(en ? 'You got a free month' : 'Ai primit o lună gratuită', {
        lang,
        preheader: en ? `${referred} paid its subscription.` : `${referred} a plătit abonamentul.`,
        title: en ? 'Thank you for the referral' : 'Mulțumim pentru recomandare',
        blocks: [
          {
            p: en
              ? `${referred} joined Service-Hub with your code and paid its first subscription.`
              : `${referred} s-a înscris pe Service-Hub cu codul tău și a plătit primul abonament.`,
          },
          { p: reward },
          {
            p: en
              ? 'Each referred shop that pays its subscription earns you another free month, up to 12.'
              : 'Pentru fiecare service recomandat de tine care plătește abonamentul primești încă o lună gratuită, până la 12.',
          },
        ],
        button: open,
        footer,
      });
    }
    case 'referral_revoked': {
      const referred = str(p.referred_name) || (en ? 'A shop' : 'Un service');
      const why =
        str(p.reason) === 'disputed'
          ? en
            ? `${referred} disputed its first payment at the bank.`
            : `${referred} a contestat prima plată la bancă.`
          : en
            ? `${referred}'s first payment was refunded.`
            : `Prima plată a service-ului ${referred} a fost returnată.`;
      return email(en ? 'Your free month was canceled' : 'Luna gratuită s-a anulat', {
        lang,
        preheader: why,
        title: en ? 'Free month canceled' : 'Lună gratuită anulată',
        blocks: [
          { p: why },
          {
            p: en
              ? 'The free month for the referral is canceled. Only the unused days were taken back; nothing extra is charged.'
              : 'Luna gratuită pentru recomandare s-a anulat. Am retras doar zilele nefolosite; nu plătești nimic în plus.',
          },
        ],
        button: open,
        footer,
      });
    }
    case 'trial_ending': {
      const days = num(p.days) ?? 0;
      const price = num(p.price);
      const when = days <= 0 ? (en ? 'today' : 'azi') : day(p.expiry);
      const lead =
        days <= 0
          ? en
            ? 'Your free period on Service-Hub ends today.'
            : 'Perioada gratuită pe Service-Hub se termină azi.'
          : en
            ? `Your free period on Service-Hub ends on ${when}.`
            : `Perioada gratuită pe Service-Hub se termină pe ${when}.`;
      return email(en ? `Your free period ends ${days <= 0 ? 'today' : `on ${when}`}` : `Perioada gratuită se termină ${days <= 0 ? 'azi' : `pe ${when}`}`, {
        lang,
        preheader: en ? 'Activate the subscription to stay in search results.' : 'Activează abonamentul ca să rămâi în căutări.',
        title: en ? 'Your free period is ending' : 'Perioada gratuită se termină',
        blocks: [
          { p: lead },
          {
            p: en
              ? `To keep ${shop} in search results and receive bookings, activate the subscription${price ? ` (${formatMoney(lang, price)} a month)` : ''}. No contract, cancel anytime.`
              : `Ca ${shop} să rămână în căutări și să primească programări, activează abonamentul${price ? ` (${formatMoney(lang, price)} pe lună)` : ''}. Fără contract, anulezi oricând.`,
          },
        ],
        button: { label: en ? 'Activate the subscription' : 'Activează abonamentul', url: open.url },
        footer,
      });
    }
    case 'payment_failed': {
      const next = day(p.expiry);
      const final = p.final === true || !next;
      return email(en ? 'Your subscription payment failed' : 'Plata abonamentului nu a reușit', {
        lang,
        preheader: en ? 'Check or change your card.' : 'Verifică sau schimbă cardul.',
        title: en ? 'Payment failed' : 'Plata nu a reușit',
        blocks: [
          {
            p: en
              ? `The ${total} subscription payment for ${shop} failed.`
              : `Plata abonamentului de ${total} pentru ${shop} nu a reușit.`,
          },
          {
            p: final
              ? en
                ? 'That was the last attempt. Pay under Subscription so the shop stays in search results.'
                : 'A fost ultima încercare. Plătește din Abonament pentru ca service-ul să rămână în căutări.'
              : en
                ? `Next attempt: ${next}. Check or change the card under Subscription → Manage.`
                : `Următoarea încercare: ${next}. Verifică sau schimbă cardul din Abonament → Gestionează.`,
          },
        ],
        button: open,
        footer,
      });
    }
    case 'shop_inactive': {
      const reason = str(p.reason);
      const why =
        reason === 'payment_failed'
          ? en
            ? "The subscription payment didn't go through."
            : 'Plata abonamentului nu a reușit.'
          : reason === 'cancelled'
            ? en
              ? 'Your subscription has ended.'
              : 'Abonamentul s-a încheiat.'
            : en
              ? 'Your free period has ended.'
              : 'Perioada gratuită s-a încheiat.';
      return email(en ? `${shop} is no longer in search results` : `${shop} nu mai apare în căutări`, {
        lang,
        preheader: en ? 'Pay to receive bookings again.' : 'Plătește ca să primești din nou programări.',
        title: en ? 'Shop not in search' : 'Service-ul nu mai apare în căutări',
        blocks: [
          { p: why },
          {
            p: en
              ? `${shop} no longer appears in search and cannot receive new bookings. Bookings already made continue, and all your data is kept. Paying reactivates it at once.`
              : `${shop} nu mai apare în căutări și nu mai poate primi programări noi. Programările deja făcute continuă, iar toate datele rămân. Plata îl reactivează imediat.`,
          },
        ],
        button: { label: en ? 'Pay the subscription' : 'Plătește abonamentul', url: open.url },
        footer,
      });
    }
    default:
      return null;
  }
}

/** The email for an outbox event, or null when the event has none. */
export function emailForEvent(e: EmailEvent, app: string): EmailContent | null {
  const lang: Lang = e.lang === 'en' ? 'en' : 'ro';
  const p = e.params ?? {};
  switch (e.event) {
    case 'review_reported': {
      // To the platform's admin address: always Romanian.
      const shop = str(p.shop_name) || 'Service';
      const rating = str(p.rating);
      const rows: [string, string][] = [
        ['Service', [shop, str(p.shop_city), str(p.shop_display_id)].filter(Boolean).join(' · ')],
        ['Motiv', REASONS[str(p.reason)] ?? str(p.reason)],
        ['Nota', rating ? `${rating} din 5` : '—'],
        ['Client', str(p.client_name) || 'cont șters'],
      ];
      if (str(p.ref)) rows.push(['Programarea', str(p.ref)]);
      if (str(p.review_at)) rows.push(['Scrisă', when('ro', str(p.review_at))]);
      if (str(p.reported_at)) rows.push(['Raportată', when('ro', str(p.reported_at))]);
      return email(`Recenzie raportată: ${shop}${rating ? ` (${rating}★)` : ''}`, {
        lang: 'ro',
        preheader: `${shop} a raportat o recenzie.`,
        title: 'Recenzie raportată',
        blocks: [
          { p: `${shop} a raportat o recenzie. Recenzia rămâne publică până decizi.` },
          { rows },
          ...(str(p.text) ? [{ quote: str(p.text) }] : [{ p: 'Recenzia nu are text.' }]),
          { p: 'Termen de răspuns către service: cel mult 5 zile lucrătoare.' },
        ],
        button: { label: 'Deschide Service-Hub', url: `${app}/intra` },
        footer: 'Primești acest email ca administrator Service-Hub (ADMIN_EMAIL).',
      });
    }
    case 'account_suspended': {
      const shop = str(p.shop_name);
      const isShop = str(p.kind) === 'shop';
      if (lang === 'en') {
        return email(isShop ? `Your shop ${shop} is suspended` : 'Your Service-Hub account is suspended', {
          lang,
          preheader: 'Reply to this email for details.',
          title: isShop ? 'Shop suspended' : 'Account suspended',
          blocks: [
            {
              p: isShop
                ? `The Service-Hub team suspended ${shop}. It no longer appears in search and cannot receive bookings.`
                : 'The Service-Hub team suspended your account. You cannot make or change bookings for now.',
            },
            { p: 'Reply to this email if you want to know why or think it is a mistake.' },
          ],
          footer: 'You are receiving this email because you have a Service-Hub account.',
        });
      }
      return email(isShop ? `Service-ul ${shop} este suspendat` : 'Contul tău Service-Hub este suspendat', {
        lang,
        preheader: 'Răspunde la acest email pentru detalii.',
        title: isShop ? 'Service suspendat' : 'Cont suspendat',
        blocks: [
          {
            p: isShop
              ? `Echipa Service-Hub a suspendat ${shop}. Nu mai apare în căutări și nu mai poate primi programări.`
              : 'Echipa Service-Hub ți-a suspendat contul. Deocamdată nu poți face sau schimba programări.',
          },
          { p: 'Răspunde la acest email dacă vrei să afli de ce sau crezi că este o greșeală.' },
        ],
        footer: 'Primești acest email pentru că ai un cont Service-Hub.',
      });
    }
    case 'account_reactivated': {
      const shop = str(p.shop_name);
      const isShop = str(p.kind) === 'shop';
      if (lang === 'en') {
        return email(isShop ? `Your shop ${shop} is active again` : 'Your Service-Hub account is active again', {
          lang,
          preheader: isShop ? 'It appears in search and can take bookings.' : 'You can use Service-Hub as before.',
          title: isShop ? 'Shop reactivated' : 'Account reactivated',
          blocks: [
            {
              p: isShop
                ? `The Service-Hub team reactivated ${shop}. It appears in search again and can take bookings.`
                : 'The Service-Hub team reactivated your account. You can book, send messages and write reviews as before.',
            },
          ],
          button: { label: 'Open Service-Hub', url: `${app}/intra` },
          footer: 'You are receiving this email because you have a Service-Hub account.',
        });
      }
      return email(isShop ? `Service-ul ${shop} este din nou activ` : 'Contul tău Service-Hub este din nou activ', {
        lang,
        preheader: isShop ? 'Apare în căutări și poate primi programări.' : 'Poți folosi Service-Hub ca înainte.',
        title: isShop ? 'Service reactivat' : 'Cont reactivat',
        blocks: [
          {
            p: isShop
              ? `Echipa Service-Hub a reactivat ${shop}. Apare din nou în căutări și poate primi programări.`
              : 'Echipa Service-Hub ți-a reactivat contul. Poți face programări, trimite mesaje și lăsa recenzii ca înainte.',
          },
        ],
        button: { label: 'Deschide Service-Hub', url: `${app}/intra` },
        footer: 'Primești acest email pentru că ai un cont Service-Hub.',
      });
    }
    case 'report_ready': {
      // To the client who bought a history report (T15).
      const en = lang === 'en';
      const car = [str(p.make), str(p.model)].filter(Boolean).join(' ') || (en ? 'your car' : 'mașina ta');
      const plate = str(p.plate);
      const code = str(p.code);
      const rows: [string, string][] = [[en ? 'Car' : 'Mașina', plate ? `${car} · ${plate}` : car]];
      if (code) rows.push([en ? 'Report code' : 'Codul raportului', code]);
      return email(en ? `Your history report is ready: ${code}` : `Raportul de istoric este gata: ${code}`, {
        lang,
        preheader: en ? 'Download it anytime from My reports, free.' : 'Îl descarci oricând din Rapoartele mele, gratuit.',
        title: en ? 'Your report is ready' : 'Raportul este gata',
        blocks: [
          { p: en ? `Thank you. The history report for ${car} is ready.` : `Mulțumim. Raportul de istoric pentru ${car} este gata.` },
          { rows },
          {
            p: en
              ? 'Download it from Account → My reports, as often as you like. A buyer can check the code on the verification page, without an account.'
              : 'Îl descarci din Cont → Rapoartele mele, de câte ori vrei. Cumpărătorul poate verifica codul pe pagina de verificare, fără cont.',
          },
        ],
        button: { label: en ? 'Open My reports' : 'Deschide Rapoartele mele', url: `${app}${REPORTS_PATH}` },
        footer: en
          ? 'You are receiving this email because you bought a report on Service-Hub.'
          : 'Primești acest email pentru că ai cumpărat un raport pe Service-Hub.',
      });
    }
    case 'monthly_report':
      return monthlyReportEmail(p, lang, app);
    case 'company_problem':
    case 'company_name_mismatch':
    case 'company_hidden':
    case 'company_ok':
      return companyEmail(e, lang, app);
    case 'request_expired':
    case 'booking_request_last_call':
      return requestExpiredEmail(e, lang, app);
    case 'admin_digest':
      return adminDigestEmail(p, app);
    case 'walk_in_invite':
      return walkInInviteEmail(p, lang, app);
    case 'area_launched':
      return areaLaunchedEmail(p, lang, app);
    case 'report_credit':
      return reportCreditEmail(p, lang, app);
    case 'billing_changed':
      return billingChangedEmail(p, lang, app);
    case 'support_reply':
    case 'support_resolved':
      return supportRequestEmail(e, lang, app);
    case 'support_escalated':
      return supportEscalatedEmail(p, app);
    case 'support_escalated_manager':
      return supportEscalatedManagerEmail(p, app);
    default:
      return subscriptionEmail(e, lang, app);
  }
}

/**
 * To a client who asked to be told when Service-Hub starts in their zone (Eduard, 8 Oct). By email
 * too, because the app may be long gone from the phone.
 */
function areaLaunchedEmail(p: Record<string, unknown>, lang: Lang, app: string): EmailContent | null {
  const area = areaName(lang, p);
  if (!area) return null;
  const en = lang === 'en';
  return email(en ? `Service-Hub is now available in ${area}` : `Service-Hub este disponibil în ${area}`, {
    lang,
    preheader: en ? 'You can book a car shop near you online.' : 'Te poți programa online la un service aproape de tine.',
    title: en ? 'Service-Hub is now available in your area' : 'Service-Hub este disponibil în zona ta',
    blocks: [
      {
        p: en
          ? `You asked to be notified when Service-Hub reaches ${area}. Starting today, shops there take bookings in the app.`
          : `Ai cerut să fii anunțat când Service-Hub ajunge în ${area}. De azi, service-urile de acolo primesc programări prin aplicație.`,
      },
      {
        p: en
          ? 'Pick a time that suits you, get the quote in the app and approve it before any work starts.'
          : 'Alegi ora care îți convine, primești devizul în aplicație și îl aprobi înainte să înceapă lucrarea.',
      },
    ],
    button: { label: en ? 'Find a shop' : 'Caută un service', url: `${app}/c/cauta` },
    footer: en
      ? 'You are receiving this email because you asked to be told when Service-Hub reaches your area. This is the only one.'
      : 'Primești acest email pentru că ai cerut să fii anunțat când Service-Hub ajunge în zona ta. Este singurul.',
  });
}

/** To a client whose invited friend finished a first job (T35): one history report without paying. */
function reportCreditEmail(p: Record<string, unknown>, lang: Lang, app: string): EmailContent {
  const en = lang === 'en';
  // Given by the admin (Eduard, 15 Oct): the same report, without the friend.
  const fromAdmin = p.source === 'admin';
  const how = {
    p: en
      ? 'You have one service history report without paying, for any car in your Garage with finished jobs. Open the car, tap "History report" and choose "Use the free report".'
      : 'Ai un raport de istoric service fără plată, pentru oricare mașină din Garaj cu lucrări finalizate. Deschizi mașina, apeși „Raport istoric” și alegi „Folosește raportul gratuit”.',
  };
  return email(en ? 'You got a free report' : 'Ai primit un raport gratuit', {
    lang,
    preheader: fromAdmin
      ? en
        ? 'A service history report, without paying.'
        : 'Un raport de istoric service, fără plată.'
      : en
        ? 'Thank you for inviting a friend to Service-Hub.'
        : 'Mulțumim că ai invitat un prieten pe Service-Hub.',
    title: en ? 'You got a free report' : 'Ai primit un raport gratuit',
    blocks: fromAdmin
      ? [how]
      : [
          {
            p: en
              ? 'A friend you invited finished their first job at a shop on Service-Hub. Thank you.'
              : 'Un prieten invitat de tine a terminat prima lucrare la un service din Service-Hub. Mulțumim.',
          },
          how,
        ],
    button: { label: en ? 'Open My reports' : 'Deschide Rapoartele mele', url: `${app}${REPORTS_PATH}` },
    footer: fromAdmin
      ? en
        ? 'You are receiving this email because you have a client account on Service-Hub.'
        : 'Primești acest email pentru că ai cont de client pe Service-Hub.'
      : en
        ? 'You are receiving this email because a friend signed up with your invitation code.'
        : 'Primești acest email pentru că un prieten și-a făcut cont cu codul tău de invitare.',
  });
}

/**
 * A6: the team changed the shop's IBAN or billing email (admin_update_shop). Only which fields
 * changed and the last 4 characters of a new IBAN: never the whole IBAN, never the old values.
 */
function billingChangedEmail(p: Record<string, unknown>, lang: Lang, app: string): EmailContent {
  const en = lang === 'en';
  const fields = Array.isArray(p.fields) ? p.fields.map(String) : [];
  const ibanEnd = str(p.iban_end).replace(/[^0-9A-Za-z]/g, '').slice(-4).toUpperCase();
  const shop = str(p.shop_name) || 'Service-Hub';
  const lines: Block[] = [];
  if (fields.includes('iban')) {
    lines.push({
      p: ibanEnd
        ? en
          ? `IBAN: changed. The new one ends in ${ibanEnd}.`
          : `IBAN: schimbat. Noul IBAN se termină cu ${ibanEnd}.`
        : en
          ? 'IBAN: removed.'
          : 'IBAN: șters.',
    });
  }
  if (fields.includes('billing_email')) lines.push({ p: en ? 'Billing email: changed.' : 'Emailul de facturare: schimbat.' });
  return email(en ? 'Your billing details changed' : 'Datele de facturare s-au schimbat', {
    lang,
    preheader: en ? `The Service-Hub team changed the billing details for ${shop}.` : `Echipa Service-Hub a schimbat datele de facturare pentru ${shop}.`,
    title: en ? 'Billing details changed' : 'Date de facturare schimbate',
    blocks: [
      { p: en ? `The Service-Hub team changed the billing details for ${shop}:` : `Echipa Service-Hub a schimbat datele de facturare pentru ${shop}:` },
      ...lines,
      {
        p: en
          ? 'If you did not ask for this change, write to the Service-Hub team from Help and contact.'
          : 'Dacă nu ai cerut această schimbare, scrie echipei Service-Hub din Ajutor și contact.',
      },
    ],
    button: { label: en ? 'Open Billing details' : 'Deschide Date de facturare', url: `${app}${BILLING_PATH}` },
    footer: en
      ? `You are receiving this email as the owner of ${shop} on Service-Hub.`
      : `Primești acest email ca proprietar al service-ului ${shop} pe Service-Hub.`,
  });
}

/** The month before, to the owner on the 1st (T24): what came through Service-Hub. */
function monthlyReportEmail(p: Record<string, unknown>, lang: Lang, app: string): EmailContent {
  const en = lang === 'en';
  const shop = str(p.shop_name) || 'Service-Hub';
  const month = monthName(lang, str(p.month));
  const n = (v: unknown) => String(num(v) ?? 0);
  const rows: [string, string][] = [
    [en ? 'Requests' : 'Cereri primite', n(p.requests)],
    [en ? 'Jobs done' : 'Lucrări finalizate', n(p.done)],
    [en ? 'Revenue from those jobs' : 'Încasări din aceste lucrări', formatMoney(lang, num(p.revenue) ?? 0)],
    [en ? 'New clients' : 'Clienți noi', n(p.new_clients)],
  ];
  const reviews = num(p.reviews) ?? 0;
  const rating = num(p.rating);
  rows.push([
    en ? 'New reviews' : 'Recenzii noi',
    reviews > 0 && rating !== null ? `${reviews} (${en ? 'average' : 'media'} ${rating.toLocaleString(en ? 'en-US' : 'ro-RO')})` : String(reviews),
  ]);
  const title = en ? `Your ${month} on Service-Hub` : `Luna ${month} pe Service-Hub`;
  return email(en ? `${shop}: your ${month} on Service-Hub` : `${shop}: luna ${month} pe Service-Hub`, {
    lang,
    preheader: en ? `Jobs done in ${month}: ${n(p.done)}.` : `Lucrări finalizate în ${month}: ${n(p.done)}.`,
    title,
    blocks: [
      { p: en ? `Here is what came to ${shop} through Service-Hub in ${month}.` : `Iată activitatea service-ului ${shop} prin Service-Hub în luna ${month}.` },
      { rows },
      {
        p: en
          ? 'The full report, with charts and the comparison with the month before, is under Account → Reports.'
          : 'Raportul complet, cu grafice și comparația cu luna dinainte, este în Cont → Rapoarte.',
      },
    ],
    button: { label: en ? 'Open Reports' : 'Deschide Rapoarte', url: `${app}${SHOP_REPORTS_PATH}` },
    footer: en
      ? `You are receiving this email as the owner of ${shop} on Service-Hub. Turn it off under Account → Notifications.`
      : `Primești acest email ca proprietar al service-ului ${shop} pe Service-Hub. Îl poți opri din Cont → Notificări.`,
  });
}

/**
 * The company at ANAF (Raport ANAF, automated): the same words as the push — not confirmed (with the
 * deadline), another name, out of the search, confirmed again — and the way to Date de facturare.
 */
function companyEmail(e: EmailEvent, lang: Lang, app: string): EmailContent | null {
  const en = lang === 'en';
  const p = e.params ?? {};
  const shop = str(p.shop_name) || 'Service-Hub';
  const text = renderNotification({ event: e.event, role: 'shop', lang, params: p, booking_id: null });
  if (!text) return null;
  return email(`${shop}: ${text.title}`, {
    lang,
    preheader: text.body,
    title: text.title,
    blocks: [{ p: text.body }],
    button: { label: en ? 'Open Billing details' : 'Deschide Date de facturare', url: `${app}${BILLING_PATH}` },
    footer: en
      ? `You are receiving this email as the owner of ${shop} on Service-Hub.`
      : `Primești acest email ca proprietar al service-ului ${shop} pe Service-Hub.`,
  });
}

/**
 * A request that closed because the shop never answered: to the client, with other shops for the
 * same kind of work nearby; to the shop's owner, with the way to the requests. The last reminder
 * before it closes (booking_request_last_call) reaches the owner the same way.
 */
function requestExpiredEmail(e: EmailEvent, lang: Lang, app: string): EmailContent | null {
  const en = lang === 'en';
  const p = e.params ?? {};
  const side = e.role === 'shop' ? 'shop' : 'client';
  // The dispatcher's event carries the service's names (for "({service})").
  const service = (e as { service?: NotificationEvent['service'] }).service ?? null;
  const n: NotificationEvent = { event: e.event, role: side, lang, params: p, booking_id: null, service };
  const text = renderNotification(n);
  if (!text) return null;
  const shop = str(p.shop_name) || 'Service-Hub';
  if (side === 'client') {
    const search = `${app}${urlFor('client', n)}`;
    return email(en ? 'Your booking request has closed' : 'Cererea ta de programare s-a închis', {
      lang,
      preheader: text.body,
      title: text.title,
      blocks: [
        { p: text.body },
      ],
      button: { label: en ? 'Find another shop' : 'Caută alt service', url: search },
      footer: en
        ? 'You are receiving this email because you sent a booking request on Service-Hub.'
        : 'Primești acest email pentru că ai trimis o cerere de programare pe Service-Hub.',
    });
  }
  return email(`${shop}: ${text.title}`, {
    lang,
    preheader: text.body,
    title: text.title,
    blocks: [
      { p: text.body },
      {
        p: en
          ? 'Turn on phone notifications to receive new requests right away.'
          : 'Activează notificările pe telefon ca să primești imediat cererile noi.',
      },
    ],
    button: { label: en ? 'Open Bookings' : 'Deschide Programări', url: `${app}/s/programari?tab=cereri` },
    footer: en
      ? `You are receiving this email as the owner of ${shop} on Service-Hub.`
      : `Primești acest email ca proprietar al service-ului ${shop} pe Service-Hub.`,
  });
}

/**
 * The admin's morning email (to ADMIN_EMAIL, in Romanian): what waits, then the last 24 hours.
 * Sent only when something waits (send_admin_digest).
 */
function adminDigestEmail(p: Record<string, unknown>, app: string): EmailContent {
  const n = (v: unknown) => num(v) ?? 0;
  const waiting: [string, number][] = [
    ['Recenzii raportate', n(p.reports)],
    ['Recenzii suspecte', n(p.suspect)],
    ['Plăți eșuate la abonament', n(p.past_due)],
    ['Firme în termenul de corectare (ANAF)', n(p.company_waiting)],
    ['Service-uri ascunse din căutări (ANAF)', n(p.company_hidden)],
    ['Cereri închise fără răspuns (ultimele 24 de ore)', n(p.unanswered)],
    ['Contestații la neprezentări', n(p.no_show_disputes)],
    ['Notificări de flotă eșuate', n(p.fleet_failed)],
    ['Notificări de flotă netrimise (ultimele 24 de ore)', n(p.fleet_gave_up)],
  ];
  const rows: [string, string][] = waiting.filter(([, count]) => count > 0).map(([what, count]) => [what, String(count)]);
  const total = waiting.reduce((sum, [, count]) => sum + count, 0);
  const day: [string, string][] = [
    ['Service-uri noi', String(n(p.new_shops))],
    ['Clienți noi', String(n(p.new_clients))],
    ['Programări noi', String(n(p.new_bookings))],
    ['Lucrări finalizate', String(n(p.done))],
  ];
  return email(`Service-Hub: de rezolvat azi (${total})`, {
    lang: 'ro',
    preheader: rows.map(([what, count]) => `${what}: ${count}`).join(' · '),
    title: 'Rezumat zilnic',
    blocks: [
      { p: 'De rezolvat azi:' },
      { rows },
      { p: 'Ultimele 24 de ore pe platformă:' },
      { rows: day },
      { p: 'Detalii în panoul de admin: Moderare, Abonamente și Raport ANAF.' },
    ],
    button: { label: 'Deschide Service-Hub', url: `${app}/intra` },
    footer: 'Primești acest email ca administrator Service-Hub (ADMIN_EMAIL), doar în zilele în care ceva te așteaptă.',
  });
}

/**
 * A booking the shop added for a client without an account (T29): when and where, and the way to
 * see it, with the car's history, in an account.
 */
function walkInInviteEmail(p: Record<string, unknown>, lang: Lang, app: string): EmailContent | null {
  const token = str(p.token);
  if (!token) return null;
  const en = lang === 'en';
  const shop = str(p.shop_name) || 'Service-Hub';
  const date = str(p.date);
  const at = [date ? formatDate(lang, date) : '', str(p.slot)].filter(Boolean).join(', ');
  return email(en ? `Your booking at ${shop}` : `Programarea ta la ${shop}`, {
    lang,
    preheader: at,
    title: en ? 'Your booking' : 'Programarea ta',
    blocks: [
      {
        p: en
          ? `${shop} booked you in for ${at} on Service-Hub.`
          : `${shop} ți-a făcut programarea pentru ${at} pe Service-Hub.`,
      },
      {
        p: en
          ? 'With a free account you see the quote and the progress, talk to the shop and keep your car’s history in one place.'
          : 'Cu un cont gratuit vezi devizul și stadiul lucrării, vorbești cu service-ul și ai istoricul mașinii într-un singur loc.',
      },
    ],
    button: { label: en ? 'See the booking' : 'Vezi programarea', url: `${app}/p/${token}` },
    footer: en
      ? `You are receiving this email because ${shop} entered your booking on Service-Hub.`
      : `Primești acest email pentru că ${shop} ți-a trecut programarea pe Service-Hub.`,
  });
}

/**
 * A3a: the Service-Hub team answered a support request, or marked it solved. The answer itself stays
 * in the app (the email only leads there), so nothing the team wrote travels by email.
 */
function supportRequestEmail(e: EmailEvent, lang: Lang, app: string): EmailContent {
  const p = e.params ?? {};
  const title = str(p.title);
  const base = e.role === 'shop' ? SUPPORT_REQUESTS_PATHS.shop : SUPPORT_REQUESTS_PATHS.client;
  const url = `${app}${str(p.request_id) ? `${base}/${str(p.request_id)}` : base}`;
  const en = lang === 'en';
  const solved = e.event === 'support_resolved';
  const quoted = en ? `"${title}"` : `„${title}”`;
  return email(
    solved ? (en ? 'Your request is resolved' : 'Solicitarea ta este rezolvată') : en ? 'Answer to your request' : 'Răspuns la solicitarea ta',
    {
      lang,
      preheader: solved
        ? en
          ? `Your request ${quoted} is resolved.`
          : `Solicitarea ${quoted} este rezolvată.`
        : en
          ? `The Service-Hub team answered your request ${quoted}.`
          : `Echipa Service-Hub a răspuns la solicitarea ${quoted}.`,
      title: solved ? (en ? 'Request resolved' : 'Solicitare rezolvată') : en ? 'New answer' : 'Răspuns nou',
      blocks: solved
        ? [
            { p: en ? `Your request ${quoted} is resolved.` : `Solicitarea ${quoted} este rezolvată.` },
            {
              p: en
                ? 'If the problem continues, write a message in the request within 14 days and it reopens.'
                : 'Dacă problema continuă, scrie un mesaj în solicitare în cel mult 14 zile și se redeschide.',
            },
          ]
        : [
            { p: en ? `The Service-Hub team answered your request ${quoted}.` : `Echipa Service-Hub a răspuns la solicitarea ${quoted}.` },
            { p: en ? 'The answer is in the app, in Account → Help and contact.' : 'Răspunsul este în aplicație, în Cont → Ajutor și contact.' },
          ],
      button: { label: en ? 'Open Service-Hub' : 'Deschide Service-Hub', url },
      footer: en
        ? 'You are receiving this email because you wrote to the Service-Hub team.'
        : 'Primești acest email pentru că ai scris echipei Service-Hub.',
    },
  );
}

/** A3a: an agent escalated a request; to the platform's admin address, in Romanian. */
/** To a support manager: an agent escalated a request to the managers (C36b). */
function supportEscalatedManagerEmail(p: Record<string, unknown>, app: string): EmailContent {
  const title = str(p.title) || 'Solicitare';
  const rows: [string, string][] = [
    ['Solicitarea', title],
    ['Categorie', str(p.category)],
    ['Agent', str(p.agent)],
  ];
  return email(`Solicitare escaladată către manageri: ${title}`, {
    lang: 'ro',
    preheader: `${str(p.agent) || 'Un agent'} a escaladat o solicitare către manageri.`,
    title: 'Solicitare escaladată către manageri',
    blocks: [
      { p: 'Un agent de suport a escaladat o solicitare. Până o rezolvi sau o returnezi echipei, agentul doar o poate citi.' },
      { rows },
      ...(str(p.reason) ? [{ quote: str(p.reason) }] : []),
    ],
    button: {
      label: 'Deschide Service-Hub',
      url: `${app}/suport/solicitari${str(p.request_id) ? `/${str(p.request_id)}` : ''}`,
    },
    footer: 'Primești acest email ca manager de suport Service-Hub.',
  });
}

function supportEscalatedEmail(p: Record<string, unknown>, app: string): EmailContent {
  const title = str(p.title) || 'Solicitare';
  const rows: [string, string][] = [
    ['Solicitarea', title],
    ['Categorie', str(p.category)],
    ['Agent', str(p.agent)],
  ];
  return email(`Solicitare escaladată: ${title}`, {
    lang: 'ro',
    preheader: `${str(p.agent) || 'Un agent'} a escaladat o solicitare.`,
    title: 'Solicitare escaladată',
    blocks: [
      { p: 'Un agent de suport a escaladat o solicitare. Până o rezolvi sau o returnezi, agentul doar o poate citi.' },
      { rows },
      ...(str(p.reason) ? [{ quote: str(p.reason) }] : []),
    ],
    button: {
      label: 'Deschide Service-Hub',
      url: `${app}/admin/suport/solicitari${str(p.request_id) ? `/${str(p.request_id)}` : ''}`,
    },
    footer: 'Primești acest email ca administrator Service-Hub (ADMIN_EMAIL).',
  });
}
