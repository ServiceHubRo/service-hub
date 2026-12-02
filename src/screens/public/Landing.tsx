import {
  BadgeCheck,
  CalendarCheck,
  CarFront,
  Check,
  ClipboardCheck,
  FileCheck2,
  Gauge,
  Mail,
  MessageCircle,
  Search,
  Sparkles,
  Star,
  Percent,
  Tag,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LangSwitch } from '../../app/LangSwitch';
import { LoadingScreen } from '../../app/LoadingScreen';
import { homeOf } from '../../app/roles';
import { useSession } from '../../app/sessionContext';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { AnpcSal } from '../../components/AnpcSal';
import { Banner } from '../../components/Banner';
import { buttonClass } from '../../components/buttonClass';
import { LogoTile } from '../../components/LogoTile';
import { Wordmark } from '../../components/Wordmark';
import { fetchPublicPricing, type PublicPricing } from '../../data/pricing';
import { takeAuthLinkError, takeEmailConfirmed } from '../../data/supabase';
import { useI18n } from '../../i18n/context';
import { formatRating } from '../../i18n/format';
import type { MessageKey } from '../../i18n/ro';
import { CONTACT, whatsappLink } from '../../lib/contact';
import { IS_TEST_BUILD } from '../../lib/env';
import { LEGAL_DOCS } from '../../lib/legal';
import { fromPrerenderedPage } from '../../lib/prerender';
import { includedColleagues, launchSaving } from '../../lib/subscription';
import { formatPhone } from '../../lib/validators';
import { signUpPath } from '../auth/paths';
import { KeepHyphens } from '../../components/KeepHyphens';
import styles from './Landing.module.css';
import { MockNav, ShopMockup, ViewLabel } from './LandingMockups';
import mockups from './LandingMockups.module.css';
import { LANDING_MOTION, startLandingMotion } from './landingMotion';
import { takeOpenAtTop } from '../../lib/afterSignOut';

interface Feature {
  icon: LucideIcon;
  title: MessageKey;
  text: MessageKey;
}

const DRIVER_FEATURES: Feature[] = [
  { icon: Search, title: 'landing.driver1.title', text: 'landing.driver1.text' },
  { icon: ClipboardCheck, title: 'landing.driver2.title', text: 'landing.driver2.text' },
  { icon: CarFront, title: 'landing.driver3.title', text: 'landing.driver3.text' },
];

const SHOP_FEATURES: Feature[] = [
  { icon: CalendarCheck, title: 'landing.shop1.title', text: 'landing.shop1.text' },
  { icon: Gauge, title: 'landing.shop2.title', text: 'landing.shop2.text' },
  { icon: FileCheck2, title: 'landing.shop3.title', text: 'landing.shop3.text' },
];

const STEPS: { title: MessageKey; text: MessageKey }[] = [
  { title: 'landing.step1.title', text: 'landing.step1.text' },
  { title: 'landing.step2.title', text: 'landing.step2.text' },
  { title: 'landing.step3.title', text: 'landing.step3.text' },
  { title: 'landing.step4.title', text: 'landing.step4.text' },
];

type PricingState = { status: 'loading' } | { status: 'ready'; pricing: PublicPricing } | { status: 'error' };

/**
 * The public page at `/` for visitors (P18, T18): what Service-Hub is, for drivers and for shops,
 * with the texts and contact of the earlier "în curând" page. Signed-in users go to their home.
 * No invented figures, testimonials or logos.
 */
export function Landing() {
  const { t } = useI18n();
  const session = useSession();
  const location = useLocation();
  const state = location.state as { accountDeleted?: boolean; leaving?: boolean } | null;
  const accountDeleted = state?.accountDeleted;
  const [linkError] = useState(takeAuthLinkError);
  const [emailConfirmed] = useState(takeEmailConfirmed);
  useDocumentTitle(t('landing.title'));
  // The page's motion starts once the session check is over, as when the page is drawn only then:
  // on the page drawn at build time (T46) the check runs with the page already on screen, and an
  // icon drawing itself meanwhile stalls and shows its end at once. Before paint, so nothing blinks.
  const [pageEl, setPageEl] = useState<HTMLDivElement | null>(null);
  const sessionChecked = session.status !== 'loading';
  useLayoutEffect(() => (pageEl && sessionChecked ? startLandingMotion(pageEl) : undefined), [pageEl, sessionChecked]);
  // Just signed out: the page opens at its very top, header and hero in view (src/lib/afterSignOut.ts).
  // Before paint, once; a reload keeps the browser's place.
  useLayoutEffect(() => {
    if (takeOpenAtTop()) window.scrollTo(0, 0);
  }, []);

  // Arrived drawn at build time (T46): the page stays while the session is checked.
  if (session.status === 'loading' && !fromPrerenderedPage()) return <LoadingScreen />;
  // The link that confirms a new account: no session was taken from it; to sign in (Eduard, 2 Dec 2026).
  if (emailConfirmed && session.status === 'signedOut') {
    return <Navigate to="/intra" replace state={{ emailConfirmed: true }} />;
  }
  // Just logged out (the session ends a moment after we arrive): stay here.
  if (session.status === 'signedIn' && session.role && !state?.leaving) {
    return <Navigate to={homeOf(session.role)} replace />;
  }
  // An expired or used email link lands here: explain it on the sign-in screen.
  if (linkError && session.status === 'signedOut' && !accountDeleted) {
    return <Navigate to="/intra" replace state={{ linkError: true }} />;
  }

  return (
    <div ref={setPageEl} className={styles.page} data-landing={LANDING_MOTION ? 'motion' : ''}>
      <div className="status-backdrop" aria-hidden="true" />
      <div className="nav-backdrop" aria-hidden="true" />
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerRow}`}>
          <Link to="/" className={styles.brand} aria-label={t('app.title')}>
            <LogoTile size={34} />
            <Wordmark size={21} />
          </Link>
          <div className={styles.headerEnd}>
            <LangSwitch />
            <div className={styles.headerAuth}>
              <Link to="/intra" className={buttonClass('secondary', false, styles.headerButton)}>
                {t('landing.signIn')}
              </Link>
              <Link to={signUpPath()} className={buttonClass('primary', false, styles.headerButton)}>
                {t('landing.signUp')}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="landing-title">
          <div className={`${styles.wrap} ${styles.heroGrid}`}>
            <div className={styles.heroText}>
              {accountDeleted && <Banner>{t('account.deleted')}</Banner>}
              <h1 id="landing-title" className={styles.heroTitle}>
                {t('landing.heroTitle')} <span className={styles.highlight}>{t('landing.heroHighlight')}</span>
              </h1>
              <p className={styles.lead}>
                <KeepHyphens>{t('landing.heroText')}</KeepHyphens>
              </p>
              <p className={styles.free}>
                <Check size={18} aria-hidden="true" className={styles.freeIcon} />
                <span>{t('landing.drivers')}</span>
              </p>
            </div>
            <PhoneMockup />
          </div>
        </section>

        <FeatureSection
          id="soferi"
          eyebrow={t('landing.forDrivers')}
          title={t('landing.driversTitle')}
          features={DRIVER_FEATURES}
        />

        <section className={`${styles.section} ${styles.dark}`} id="service" aria-labelledby="landing-shops">
          <div className={styles.wrap}>
            {/* The shop's own phone, on the other side from the driver's (T44). */}
            <div className={styles.shopIntro}>
              <div className={styles.shopIntroText}>
                <p className={styles.eyebrow} data-reveal="">
                  {t('landing.forShops')}
                </p>
                <h2 id="landing-shops" className={styles.h2} data-reveal="" style={order(1)}>
                  {t('landing.shopsTitle')}
                </h2>
                <p className={styles.sub} data-reveal="" style={order(2)}>
                  <KeepHyphens>{t('landing.shopsText')}</KeepHyphens>
                </p>
              </div>
              <ShopMockup />
            </div>
            <FeatureCards features={SHOP_FEATURES} />
            <PriceBlock />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="landing-how">
          <div className={styles.wrap}>
            <p className={styles.eyebrow} data-reveal="">
              {t('landing.howEyebrow')}
            </p>
            <h2 id="landing-how" className={styles.h2} data-reveal="" style={order(1)}>
              {t('landing.howTitle')}
            </h2>
            <ol className={styles.steps}>
              {STEPS.map((step, i) => (
                <li key={step.title} className={styles.step} data-reveal="" style={order(i)}>
                  <span className={styles.stepNum} aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className={styles.h3}>{t(step.title)}</h3>
                  <p className={styles.cardText}>
                    <KeepHyphens>{t(step.text)}</KeepHyphens>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="landing-trust">
          <div className={styles.wrap}>
            <div className={styles.trust} data-reveal="">
              <span className={styles.trustIcon} aria-hidden="true">
                <BadgeCheck size={30} />
              </span>
              <div>
                <span className={styles.trustStars} aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} size={20} fill="currentColor" style={{ '--i': i } as CSSProperties} />
                  ))}
                </span>
                <h2 id="landing-trust" className={styles.trustTitle}>
                  {t('landing.trustTitle')}
                </h2>
                <p className={styles.trustText}>
                  <KeepHyphens>{t('landing.trustText')}</KeepHyphens>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerGrid}`}>
          <div className={styles.footerCol}>
            <h2 className={styles.footerTitle}>{t('landing.contact')}</h2>
            <a href={`mailto:${CONTACT.email}`} className={styles.footerLink} aria-label={t('landing.emailLabel', { email: CONTACT.email })}>
              <Mail size={16} aria-hidden="true" />
              {CONTACT.email}
            </a>
            <a
              href={whatsappLink(CONTACT.phone)}
              className={styles.footerLink}
              aria-label={t('landing.phoneLabel', { phone: formatPhone(CONTACT.phone) })}
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span className="mono">{formatPhone(CONTACT.phone)}</span>
            </a>
          </div>
          <nav className={styles.footerCol} aria-labelledby="landing-legal">
            <h2 id="landing-legal" className={styles.footerTitle}>
              {t('account.legal')}
            </h2>
            {LEGAL_DOCS.map((doc) => (
              <Link key={doc.id} to={`/legal/${doc.id}`} className={styles.footerLink}>
                {t(doc.titleKey)}
              </Link>
            ))}
            <Link to="/verifica" className={styles.footerLink}>
              {t('landing.verifyReport')}
            </Link>
            {IS_TEST_BUILD && (
              <Link to="/dev/componente" className={styles.footerLink}>
                {t('landing.components')}
              </Link>
            )}
            <div className={styles.footerSal}>
              <AnpcSal />
            </div>
          </nav>
          <p className={styles.footerNote}>{t('landing.footerNote')}</p>
        </div>
      </footer>
    </div>
  );
}

/** The place of a part in its group: each one starts a moment after the one before (landingMotion.ts). */
function order(i: number): CSSProperties {
  return { '--i': i } as CSSProperties;
}

function FeatureSection({ id, eyebrow, title, features }: { id: string; eyebrow: string; title: string; features: Feature[] }) {
  return (
    <section className={styles.section} id={id} aria-labelledby={`${id}-title`}>
      <div className={styles.wrap}>
        <p className={styles.eyebrow} data-reveal="">
          {eyebrow}
        </p>
        <h2 id={`${id}-title`} className={styles.h2} data-reveal="" style={order(1)}>
          {title}
        </h2>
        <FeatureCards features={features} />
      </div>
    </section>
  );
}

function FeatureCards({ features }: { features: Feature[] }) {
  const { t } = useI18n();
  const list = useRef<HTMLUListElement>(null);
  // Every line of the icons counts as length 1, so short and long ones draw over the whole
  // animation, as in EmptyState (with real lengths the short ones showed all at once at the end).
  useLayoutEffect(() => {
    list.current?.querySelectorAll('svg > *').forEach((el) => el.setAttribute('pathLength', '1'));
  }, []);
  return (
    <ul ref={list} className={styles.cards}>
      {features.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className={styles.card} data-reveal="" style={order(i)}>
          <span className={styles.cardIcon} aria-hidden="true">
            <Icon size={22} />
          </span>
          <h3 className={styles.h3}>{t(title)}</h3>
          <p className={styles.cardText}>
            <KeepHyphens>{t(text)}</KeepHyphens>
          </p>
        </li>
      ))}
    </ul>
  );
}

/** The price as set now in Setări platformă; without it, the offer without figures. */
function PriceBlock() {
  const { t, money, plural, lang } = useI18n();
  const [state, setState] = useState<PricingState>({ status: 'loading' });
  const percent = (n: number) => (lang === 'ro' ? String(n).replace('.', ',') : String(n));
  // The launch offer while places are left: the regular price struck through and the saving,
  // rounded down so it is never more than the real one. It ends on its own (public_pricing).
  const launch =
    state.status === 'ready' && state.pricing.launchRon !== null && state.pricing.launchRon < state.pricing.subscriptionRon
      ? { regular: state.pricing.subscriptionRon, off: launchSaving(state.pricing.launchRon, state.pricing.subscriptionRon) }
      : null;

  useEffect(() => {
    let alive = true;
    fetchPublicPricing().then(
      (pricing) => alive && setState({ status: 'ready', pricing }),
      () => alive && setState({ status: 'error' }),
    );
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={styles.price} data-reveal="">
      <div className={styles.priceText} aria-busy={state.status === 'loading'}>
        {state.status === 'loading' && (
          <>
            <span className="visually-hidden">{t('common.loading')}</span>
            <span className={styles.priceSkeleton} aria-hidden="true" />
          </>
        )}
        {state.status === 'ready' && (
          <>
            {launch && (
              <p className={styles.launchBadge}>
                <Sparkles size={15} aria-hidden="true" />
                {t('landing.launchBadge')}
              </p>
            )}
            <p className={styles.priceMain}>
              {launch && (
                <>
                  <s className={styles.priceOld} aria-hidden="true">
                    {money(launch.regular)}
                  </s>{' '}
                  <span className="visually-hidden">{t('landing.launchRegular', { price: money(launch.regular) })} · </span>
                </>
              )}
              <span className={styles.priceFigure}>
                {t('landing.priceMain', { price: money(state.pricing.launchRon ?? state.pricing.subscriptionRon) })}
              </span>
              {/* Each dot belongs to the item before it, so a line never starts with one (A9). The
                  −33% pill and its dot stay together: a line may break after the pill itself. */}
              {launch && launch.off > 0 ? (
                <>
                  {' '}
                  <span className={styles.keep}>
                    <span className={styles.priceSave} aria-hidden="true">
                      {t('landing.launchSave', { n: launch.off })}
                    </span>
                    <span aria-hidden="true">{'\u00a0·'}</span>
                  </span>
                  <span className="visually-hidden"> · {t('landing.launchSaveLabel', { n: launch.off })}</span>
                </>
              ) : (
                <span aria-hidden="true">{'\u00a0·'}</span>
              )}
              {state.pricing.trialDays > 0 && (
                <>
                  {' '}
                  <span>{t('landing.priceTrial', { days: plural('unit.days', state.pricing.trialDays) })}</span>
                  <span aria-hidden="true">{'\u00a0·'}</span>
                </>
              )}{' '}
              <span>{t('landing.priceNoContract')}</span>
            </p>
            {state.pricing.launchRon !== null && (
              <p className={styles.priceNote}>
                <Tag size={16} aria-hidden="true" />
                <span>
                  <KeepHyphens>{t('landing.priceLaunch')}</KeepHyphens>
                </span>
              </p>
            )}
            {state.pricing.periodDiscounts[12] > 0 && (
              <p className={styles.priceNote}>
                <Percent size={16} aria-hidden="true" />
                <span>
                  {t('landing.pricePeriods', {
                    d3: percent(state.pricing.periodDiscounts[3]),
                    d6: percent(state.pricing.periodDiscounts[6]),
                    d12: percent(state.pricing.periodDiscounts[12]),
                  })}
                </span>
              </p>
            )}
            {state.pricing.seatRon > 0 && (
              <p className={styles.priceNote}>
                <Users size={16} aria-hidden="true" />
                <span>
                  {state.pricing.freeSeats > 0
                    ? t('landing.priceSeatIncluded', {
                        included: includedColleagues(lang, state.pricing.freeSeats),
                        price: money(state.pricing.seatRon),
                      })
                    : t('landing.priceSeat', { price: money(state.pricing.seatRon) })}
                </span>
              </p>
            )}
          </>
        )}
        {state.status === 'error' && <p className={styles.priceMain}>{t('landing.priceFallback')}</p>}
        <p className={styles.priceNote}>
          <Check size={16} aria-hidden="true" />
          <span>{t('landing.noCommission')}</span>
        </p>
      </div>
      <div className={styles.priceActions}>
        <Link to={signUpPath('shop')} className={buttonClass('primary', false, styles.bigButton)}>
          {t(launch ? 'landing.launchCta' : 'landing.joinShop')}
        </Link>
        <a href={whatsappLink(CONTACT.phone)} className={buttonClass('secondary', false, styles.bigButton)}>
          <MessageCircle size={18} aria-hidden="true" />
          {t('landing.whatsapp')}
        </a>
      </div>
    </div>
  );
}

/** A simplified search screen: decoration only, hidden from screen readers (the text says it all). */
function PhoneMockup() {
  const { t, money, lang } = useI18n();
  return (
    <div className={styles.mockWrap} aria-hidden="true">
      <div className={mockups.column}>
        <ViewLabel role="client" />
        <div className={styles.phone}>
          <div className={styles.phoneBar}>
            <LogoTile size={22} />
            <Wordmark size={14} />
          </div>
          <div className={styles.mockSearch}>
            <Search size={15} />
            <span className={styles.mockTyped}>{t('landing.mock.search')}</span>
          </div>
          {[
            { name: t('landing.mock.shop1'), rating: formatRating(lang, 4.8) },
            { name: t('landing.mock.shop2'), rating: formatRating(lang, 4.6) },
          ].map((shop, i) => (
            <div key={shop.name} className={`${styles.mockCard} ${i === 0 ? `${styles.mockCardLit} ${styles.mockShop1}` : styles.mockShop2}`}>
              <div className={styles.mockRow}>
                <span className={styles.mockName}>{shop.name}</span>
                <span className={styles.mockRating}>
                  <Star size={12} fill="currentColor" />
                  {shop.rating}
                </span>
              </div>
              <div className={styles.mockRow}>
                <span className={styles.mockMuted}>{t('landing.mock.slot')}</span>
                <span className={styles.mockBook}>{t('landing.mock.book')}</span>
              </div>
            </div>
          ))}
          <div className={`${styles.mockCard} ${styles.mockCardLit} ${styles.mockQuote}`}>
            <span className={styles.mockPill}>{t('landing.mock.quote')}</span>
            <div className={`${styles.mockLine} ${styles.mockLine1}`}>
              <span>{t('landing.mock.pads')}</span>
              <b>{money(280)}</b>
            </div>
            <div className={`${styles.mockLine} ${styles.mockLine2}`}>
              <span>{t('landing.mock.labor')}</span>
              <b>{money(150)}</b>
            </div>
            <div className={styles.mockTotal}>
              <span>{t('landing.mock.total')}</span>
              <span>{money(430)}</span>
            </div>
            <span className={styles.mockAccept}>{t('landing.mock.accept')}</span>
          </div>
          <MockNav role="client" />
        </div>
      </div>
    </div>
  );
}
