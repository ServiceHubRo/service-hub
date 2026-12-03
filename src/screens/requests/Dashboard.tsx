import { Link } from 'react-router-dom';
import type { MessageKey } from '../../i18n/ro';
import type { SupportCounts } from '../../data/supportRequests';
import { useI18n } from '../../i18n/context';
import { formatDecimal } from '../../i18n/format';
import { filterSearch, waitingLevel, waitingSpan, type RequestFilters } from '../../lib/supportRequests';
import adminStyles from '../admin/admin.module.css';
import styles from './requests.module.css';
import { StatusPill } from '../../components/StatusPill';

/** A counter: its number, its words and the one filter it opens the list with. */
interface Tile {
  count: Exclude<keyof SupportCounts, 'holds_due' | 'reviews' | 'reviews_soon'>;
  label: MessageKey;
  filter: keyof RequestFilters;
  value: string;
  /** Shown as a warning when above zero. */
  warn?: 'late' | 'urgent';
  /** Closed work: a quieter number. */
  quiet?: boolean;
}

/** What needs attention first, then the rest, then the finished ones (Panou). */
const TILES: Tile[] = [
  { count: 'new', label: 'support.dash.new', filter: 'status', value: 'new' },
  { count: 'unassigned', label: 'support.dash.unassigned', filter: 'owner', value: 'none' },
  { count: 'mine', label: 'support.dash.mine', filter: 'owner', value: 'mine' },
  { count: 'escalated', label: 'support.dash.escalated', filter: 'owner', value: 'escalated', warn: 'urgent' },
  { count: 'over_24', label: 'support.dash.over24', filter: 'age', value: '24', warn: 'late' },
  { count: 'over_48', label: 'support.dash.over48', filter: 'age', value: '48', warn: 'urgent' },
  { count: 'in_progress', label: 'support.dash.in_progress', filter: 'status', value: 'in_progress' },
  { count: 'waiting_user', label: 'support.dash.waiting_user', filter: 'status', value: 'waiting_user' },
  { count: 'resolved', label: 'support.dash.resolved', filter: 'status', value: 'resolved', quiet: true },
  { count: 'closed', label: 'support.dash.closed', filter: 'status', value: 'closed', quiet: true },
];

/** How long an author has waited, in words; amber over 24 hours, red over 48 (the words say it too). */
export function WaitingPill({ hours }: { hours: number }) {
  const { t, lang } = useI18n();
  const level = waitingLevel(hours);
  const span = waitingSpan(hours);
  const time = span.unit === 'lessThanHour' ? t('support.wait.lessThanHour') : t(`support.wait.${span.unit}`, { n: formatDecimal(lang, span.n) });
  return <StatusPill tone={level === 'urgent' ? 'problem' : level === 'late' ? 'action' : 'closed'}>{t('support.inbox.waitingFor', { time })}</StatusPill>;
}

/**
 * The counters of Panou (A3c1, moved from the top of Solicitări on 2 Dec 2026): each one opens the
 * list with its filter. The warnings at 24 and 48 calendar hours without an answer and the escalated
 * requests are tinted while above zero (the words say it too).
 */
export function SupportCounters({ counts, listPath }: { counts: SupportCounts; listPath: string }) {
  const { t, lang } = useI18n();
  return (
    <section className={styles.dashboard} aria-label={t('support.dash.label')}>
      <ul className={`${adminStyles.stats} ${styles.dashStats}`}>
        {TILES.map((tile) => {
          const n = counts[tile.count];
          const warn = tile.warn && n > 0 ? tile.warn : null;
          return (
            <li key={tile.count}>
              <Link
                to={`${listPath}${filterSearch(tile.filter, tile.value)}`}
                className={[adminStyles.stat, warn === 'late' ? styles.statLate : '', warn === 'urgent' ? styles.statUrgent : '', tile.quiet || n === 0 ? styles.statQuiet : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className={adminStyles.statNumber}>{formatDecimal(lang, n)}</span>
                <span className={adminStyles.statLabel}>{t(tile.label)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
