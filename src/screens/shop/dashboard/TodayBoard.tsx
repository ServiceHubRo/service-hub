import { CalendarCheck, CalendarDays, ChevronRight, Printer } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CountUp } from '../../../components/CountUp';
import { Button } from '../../../components/Button';
import { EmptyState } from '../../../components/EmptyState';
import { BookingStatusPill } from '../../../components/StatusPill';
import type { ShopBooking, ShopBookingsData } from '../../../data/shopBookings';
import { useI18n } from '../../../i18n/context';
import { formatDate } from '../../../i18n/format';
import type { MessageKey } from '../../../i18n/ro';
import { plural } from '../../../i18n/translate';
import { rowServicesText } from '../../../lib/bookingServices';
import { motionOn } from '../../../lib/motion';
import { dashboardCounts, todaySchedule, type ShopFilter, type ShopTab } from '../../../lib/shopBookings';
import { useBumps } from '../../../lib/useBumps';
import { formatPhone } from '../../../lib/validators';
import { shopBookingsLink } from '../paths';
import styles from './Dashboard.module.css';
import { StatGrid, StatTile } from '../../../components/StatTile';
import { useShopBookings } from '../bookings/shopBookingsContext';

interface StatCard {
  key: string;
  labelKey: MessageKey;
  n: number;
  tone: 'amber' | 'green' | 'blue';
  to: { tab?: ShopTab; filter?: ShopFilter };
}

function carText(b: ShopBooking): string {
  return [b.car_snapshot.make, b.car_snapshot.model].filter(Boolean).join(' ');
}

/**
 * Panou's live part (FR §4.1, P8b, P8c): the six counters — each one opens Programări already
 * filtered, a zero is not tappable —, the note about quotes waiting for the client, and today's
 * schedule, whose rows open the booking and which prints on its own (P17b).
 */
export function TodayBoard({ data, today }: { data: ShopBookingsData; today: string }) {
  const { t, lang } = useI18n();
  const counts = dashboardCounts(data.bookings, today);
  const { newInstant } = useShopBookings();
  const schedule = todaySchedule(data.bookings, today);
  // A request arriving live lights up the number of "Cereri noi" (src/lib/motion.ts,
  // newRequestGlow); the number keeps counting from where it was.
  const newRequests = useBumps(counts.requests);
  const requestsNumber = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (newRequests === 0 || !motionOn('newRequestGlow')) return;
    requestsNumber.current?.animate(
      // Grows and lights up smoothly, settles, then the glow fades (CLAUDE.md §10: never a jump).
      [
        { textShadow: '0 0 0 rgba(245, 165, 36, 0)', transform: 'none' },
        { textShadow: '0 0 16px rgba(245, 165, 36, 0.95)', transform: 'scale(1.12)', offset: 0.15 },
        { textShadow: '0 0 16px rgba(245, 165, 36, 0.95)', transform: 'none', offset: 0.32 },
        { textShadow: '0 0 0 rgba(245, 165, 36, 0)', transform: 'none' },
      ],
      { duration: 2400, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    );
  }, [newRequests]);

  const cards: StatCard[] = [
    { key: 'requests', labelKey: 'dash.card.requests', n: counts.requests, tone: 'amber', to: { tab: 'cereri' } },
    { key: 'today', labelKey: 'dash.card.today', n: counts.today, tone: 'green', to: { filter: 'azi' } },
    { key: 'week', labelKey: 'dash.card.week', n: counts.week, tone: 'blue', to: { filter: '7zile' } },
    { key: 'inspection', labelKey: 'dash.card.inspection', n: counts.inspection, tone: 'amber', to: { filter: 'constatare' } },
    { key: 'quote', labelKey: 'dash.card.quote', n: counts.quote, tone: 'amber', to: { filter: 'deviz' } },
    { key: 'work', labelKey: 'dash.card.work', n: counts.work, tone: 'green', to: { filter: 'lucru' } },
  ];

  return (
    <>
      {/* The figures in the shared boxes of every dashboard (docs/MODEL_DE_FOLOSIRE.md): amber what
          waits for the shop; a box opens Programări filtered once there is something to open. */}
      <StatGrid label={t('dash.counters')} className="no-print" tour="dashboard">
        {cards.map((c) => (
          <StatTile
            key={c.key}
            valueRef={c.key === 'requests' ? requestsNumber : undefined}
            value={<CountUp value={c.n} />}
            label={t(c.labelKey)}
            attention={c.tone === 'amber' && c.n > 0}
            to={c.n > 0 ? shopBookingsLink(c.to) : undefined}
          />
        ))}
      </StatGrid>

      {/* A booking confirmed on the spot needs no answer, so it is not a request: this line shows it
          until Programate has shown it (like the badge on Programări). */}
      {newInstant.length > 0 && (
        <Link to={shopBookingsLink({ tab: 'programate' })} className={`${styles.capacity} no-print`}>
          <CalendarCheck size={20} className={styles.capacityIcon} aria-hidden="true" />
          <span className={styles.capacityText}>{plural(lang, 'unit.instantBookings', newInstant.length)}</span>
          <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />
        </Link>
      )}

      {counts.quote > 0 && (
        <p className={`${styles.quoteNote} no-print`}>
          {t('dash.quoteNote', {
            quotes: plural(lang, 'unit.quotes', counts.quote),
            days: plural(lang, 'unit.days', data.quote_expiry_days),
          })}
        </p>
      )}

      <section className={styles.today} aria-labelledby="dash-today">
        <div className={styles.todayHead}>
          <h2 id="dash-today" className={styles.sectionTitle}>
            {t('dash.today.title')}
            <span className="print-only"> — {formatDate(lang, today)} · {data.shop.name}</span>
          </h2>
          {schedule.length > 0 && (
            <Button variant="ghost" className="no-print" onClick={() => window.print()}>
              <Printer size={18} aria-hidden="true" />
              {t('dash.today.print')}
            </Button>
          )}
        </div>
        {schedule.length === 0 ? (
          <div className="no-print">
            <EmptyState icon={CalendarDays} title={t('dash.today.empty')} />
          </div>
        ) : (
          <>
            <ul className={`${styles.todayList} no-print`}>
              {schedule.map((b) => (
                <li key={b.id}>
                  <Link to={shopBookingsLink({ tab: 'programate', booking: b.id })} className={styles.todayRow}>
                    <span className={`mono ${styles.todayTime}`}>{b.slot}</span>
                    <span className={styles.todayWhat}>
                      <span className={styles.todayService}>{rowServicesText(lang, b)}</span>
                      <span className={styles.todayMeta}>
                        {[carText(b), b.car_snapshot.plate, b.client_name].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <BookingStatusPill status={b.status} viewer="shop" />
                  </Link>
                </li>
              ))}
            </ul>
            <table className={`${styles.printTable} print-only`}>
              <thead>
                <tr>
                  <th>{t('dash.print.time')}</th>
                  <th>{t('dash.print.service')}</th>
                  <th>{t('dash.print.car')}</th>
                  <th>{t('dash.print.client')}</th>
                  <th>{t('dash.print.status')}</th>
                  <th>{t('dash.print.note')}</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((b) => (
                  <tr key={b.id}>
                    <td className="mono">{b.slot}</td>
                    <td>{rowServicesText(lang, b)}</td>
                    <td>
                      {carText(b)}
                      {b.car_snapshot.plate && <div className="mono">{b.car_snapshot.plate}</div>}
                    </td>
                    <td>
                      {b.client_name}
                      {b.client_phone && <div className="mono">{formatPhone(b.client_phone)}</div>}
                    </td>
                    <td>{t(`status.${b.status}`)}</td>
                    <td>{b.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </>
  );
}
