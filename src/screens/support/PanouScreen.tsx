import { ClipboardList, FileSearch, MessageSquare, Users } from 'lucide-react';
import { useSession } from '../../app/sessionContext';
import { LoadError } from '../../components/LoadError';
import { ListRow, ListRows, ListRowsSkeleton } from '../../components/ListRow';
import { EmptyState } from '../../components/EmptyState';
import { PageHeader } from '../../components/PageHeader';
import { SkeletonList } from '../../components/Skeleton';
import { StatusPill } from '../../components/StatusPill';
import { fetchSupportCategories, fetchSupportDashboard, fetchTeamLoad, type LongestWaiting, type TeamMember } from '../../data/supportRequests';
import { useI18n } from '../../i18n/context';
import { formatDecimal } from '../../i18n/format';
import { toneOf } from '../../lib/statusTone';
import { useLoad } from '../../lib/useLoad';
import adminStyles from '../admin/admin.module.css';
import { useLiveData } from '../admin/useLiveData';
import { categoryName } from '../requests/format';
import { SupportCounters, WaitingPill } from '../requests/Dashboard';
import { RequestStatusPill } from '../requests/parts';
import { TEAM_SIGNALS } from '../requests/useInbox';
import { SUPPORT_PROCEDURES_PATH, SUPPORT_REQUESTS_PATH, SUPPORT_TEXT_REVIEWS_PATH, supportRequestPath } from './paths';
import styles from './support.module.css';

/**
 * Panou of the support agent (Eduard, 2 Dec 2026): the overview that Solicitări used to carry above
 * its list. Every counter opens Solicitări with its filter; the five requests whose authors have
 * waited longest open one with a tap; the suggestions to check and the procedures are one tap away.
 * Live, like the list (support_signals).
 */
export function PanouScreen() {
  const { t, lang } = useI18n();
  const session = useSession();
  const manager = session.profile?.support_level === 'manager';
  const { state, reload } = useLiveData(fetchSupportDashboard, TEAM_SIGNALS, 'support-panou');
  const categories = useLoad(fetchSupportCategories);
  const names = categories.state.status === 'ready' ? categories.state.data : null;

  return (
    <div className={adminStyles.page}>
      <PageHeader title={t('nav.support.panou')} />
      {state.status === 'loading' && (
        <>
          <SkeletonList count={2} />
          <ListRowsSkeleton label={t('common.loading')} />
        </>
      )}
      {state.status === 'error' && <LoadError message={t('support.panou.loadError')} onRetry={reload} />}
      {state.status === 'ready' && (
        <>
          <SupportCounters counts={state.data.counts} listPath={SUPPORT_REQUESTS_PATH} />
          <div className={styles.panouGrid}>
            <section className={`${adminStyles.section} ${styles.panouMain}`} aria-labelledby="panou-longest">
              <h2 id="panou-longest" className={adminStyles.sectionTitle}>
                {t('support.panou.longest')}
              </h2>
              {state.data.longest.length === 0 ? (
                <EmptyState icon={MessageSquare} title={t('support.panou.longestEmpty')} />
              ) : (
                <ListRows label={t('support.panou.longest')}>
                  {state.data.longest.map((r) => (
                    <LongestRow key={r.id} r={r} now={new Date(state.data.now)} categoryLabel={categoryName(names, r.category, lang)} />
                  ))}
                </ListRows>
              )}
            </section>
            <section className={`${adminStyles.section} ${styles.panouSide}`} aria-labelledby="panou-shortcuts">
              <h2 id="panou-shortcuts" className={adminStyles.sectionTitle}>
                {t('support.panou.shortcuts')}
              </h2>
              <ListRows label={t('support.panou.shortcuts')}>
                <ListRow
                  icon={<FileSearch size={20} />}
                  title={t('support.textReview.title')}
                  detail={t('support.dash.reviews', { count: formatDecimal(lang, state.data.counts.reviews ?? 0) })}
                  status={
                    (state.data.counts.reviews_soon ?? 0) > 0 ? (
                      <StatusPill tone={toneOf('amber')}>{t('support.dash.reviewsSoon', { count: formatDecimal(lang, state.data.counts.reviews_soon ?? 0) })}</StatusPill>
                    ) : undefined
                  }
                  to={SUPPORT_TEXT_REVIEWS_PATH}
                />
                <ListRow icon={<ClipboardList size={20} />} title={t('proc.title')} detail={t('proc.tileHint')} to={SUPPORT_PROCEDURES_PATH} />
              </ListRows>
            </section>
            {manager && <TeamLoad />}
          </div>
        </>
      )}
    </div>
  );
}

/** C36b, managers: what each member of the team has open, waiting and late; a row opens that member's requests. */
function TeamLoad() {
  const { t } = useI18n();
  const { state, reload } = useLiveData(fetchTeamLoad, TEAM_SIGNALS, 'support-team-load');
  return (
    <section className={`${adminStyles.section} ${styles.panouTeam}`} aria-labelledby="panou-team">
      <h2 id="panou-team" className={adminStyles.sectionTitle}>
        {t('support.team.title')}
      </h2>
      {state.status === 'loading' && <ListRowsSkeleton count={2} label={t('common.loading')} />}
      {state.status === 'error' && <LoadError message={t('support.team.loadError')} onRetry={reload} />}
      {state.status === 'ready' && (
        <ListRows label={t('support.team.title')}>
          {state.data.members.map((m) => (
            <MemberRow key={m.id} m={m} />
          ))}
        </ListRows>
      )}
    </section>
  );
}

function MemberRow({ m }: { m: TeamMember }) {
  const { t, lang } = useI18n();
  return (
    <ListRow
      icon={<Users size={20} />}
      title={m.name || m.display_id}
      detail={[m.display_id, t(`admin.team.level.${m.level}`)].join(' · ')}
      status={
        <>
          <StatusPill tone={toneOf('grey')}>{t('support.team.open', { n: formatDecimal(lang, m.open) })}</StatusPill>
          <StatusPill tone={toneOf('grey')}>{t('support.team.waiting', { n: formatDecimal(lang, m.waiting) })}</StatusPill>
          {m.over_24 > 0 && <StatusPill tone={toneOf('amber')}>{t('support.team.late', { n: formatDecimal(lang, m.over_24) })}</StatusPill>}
        </>
      }
      to={`${SUPPORT_REQUESTS_PATH}?responsabil=${m.id}`}
    />
  );
}

function LongestRow({ r, now, categoryLabel }: { r: LongestWaiting; now: Date; categoryLabel: string }) {
  const { t } = useI18n();
  const hours = Math.max(0, (now.getTime() - new Date(r.waiting_since).getTime()) / 3_600_000);
  const who =
    r.author.role === 'shop' && r.shop_name
      ? [r.author.display_id, r.shop_name].filter(Boolean).join(' · ')
      : [r.author.display_id, r.author.name].filter(Boolean).join(' · ');
  const assigned = r.assigned
    ? t('support.inbox.assigned', { who: [r.assigned.display_id, r.assigned.name].filter(Boolean).join(' · ') })
    : t('support.inbox.unassigned');
  return (
    <ListRow
      icon={<MessageSquare size={20} />}
      title={r.title}
      detail={[categoryLabel, who, assigned].filter(Boolean).join(' · ')}
      status={
        <>
          <RequestStatusPill status={r.status} staff />
          {r.escalated && <StatusPill tone={toneOf('red')}>{t('support.inbox.escalated')}</StatusPill>}
          <WaitingPill hours={hours} />
        </>
      }
      attention={r.status === 'new'}
      to={supportRequestPath(r.id)}
    />
  );
}
