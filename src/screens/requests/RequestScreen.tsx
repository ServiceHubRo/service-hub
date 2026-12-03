import { MessageSquare, SearchX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useSession } from '../../app/sessionContext';
import { ActionButton } from '../../components/ActionButton';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { LoadError } from '../../components/LoadError';
import { SelectField } from '../../components/SelectField';
import { EmptyState } from '../../components/EmptyState';
import { DetailPane } from '../../components/ListDetailLayout';
import { ListRowsSkeleton } from '../../components/ListRow';
import { TextArea } from '../../components/TextArea';
import { subscribeRows } from '../../data/realtime';
import { canRetryRpc, rpcErrorMessage, toRpcError } from '../../data/rpc';
import {
  addNote,
  assignRequest,
  escalateRequest,
  fetchSupportCategories,
  getRequest,
  listStaff,
  REQUEST_BODY_MAX,
  replyRequest,
  returnRequest,
  setRequestStatus,
  settableStatuses,
  takeRequest,
  type RequestStatus,
  type StaffRef,
  type StaffRequestDetail,
} from '../../data/supportRequests';
import { useI18n } from '../../i18n/context';
import type { MessageKey } from '../../i18n/ro';
import { ro } from '../../i18n/ro';
import { useLoad } from '../../lib/useLoad';
import { ConfirmPanel } from '../admin/ActionPanels';
import { day } from '../admin/format';
import { HoldForm } from '../admin/LegalHoldsScreen';
import { basisLabel } from '../admin/legalHoldText';
import { adminClientPath, adminHoldPath, adminRequestPath } from '../admin/paths';
import adminStyles from '../admin/admin.module.css';
import { RelevantProcedures } from '../procedures/RelevantProcedures';
import { supportAccountPath, supportRequestPath } from '../support/paths';
import { categoryName, dayText, whenText } from './format';
import { AttachmentPicker } from './Attachments';
import { Conversation, RequestStatusPill, type ConversationItem } from './parts';
import styles from './requests.module.css';
import { StatusPill } from '../../components/StatusPill';
import { toneOf } from '../../lib/statusTone';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const staffName = (s: Partial<StaffRef> | null | undefined) => [s?.display_id, s?.name].filter(Boolean).join(' · ');

/**
 * One request for the team (A3a), beside the list of Solicitări since C7: who wrote it (as an agent may see the account), the booking's
 * minimal reference, the conversation with which member answered, the internal notes (never the
 * author's), and the work: take, assign, answer, change the state, note, escalate (agent) or give back
 * (admin). An escalated request is read-only for an agent; a closed one for everybody. Every opening
 * and every action is in the audit log (the database writes it). Live since A3c1. The procedures that
 * fit its category are shown under the facts (A5), read only.
 */
export function RequestDetail({ mode, requestId, onChanged }: { mode: 'support' | 'admin'; requestId: string; onChanged: () => void }) {
  const { t, lang } = useI18n();
  const session = useSession();
  const me = session.profile?.id ?? '';
  const valid = UUID.test(requestId);
  const load = useCallback(
    () => (valid ? Promise.all([getRequest(requestId), fetchSupportCategories(), listStaff()]) : Promise.reject(new Error('invalid id'))),
    [valid, requestId],
  );
  const { state, reload, setData } = useLoad(load);
  const changed = useRef(onChanged);
  useEffect(() => {
    changed.current = onChanged;
  });

  // After an action: the request again, quietly (no skeleton; the page stays where it is).
  const lastRead = useRef(0);
  const refresh = useCallback(async () => {
    lastRead.current = Date.now();
    const fresh = await getRequest(requestId).catch(() => null);
    if (fresh) setData(([, cats, staff]) => [fresh, cats, staff]);
    // The row in the list follows (its state, who is responsible).
    changed.current();
  }, [requestId, setData]);

  // A3c1 — live: someone else answered, noted, took or escalated it. The signal names only the
  // request. Each read is an opening in the audit log, so changes in a row cost one read, at most
  // one read every 2 s (a change right after a read waits for the rest of the 2 s, it is never
  // dropped), and none when the subscription first starts.
  const ready = state.status === 'ready';
  useEffect(() => {
    if (!ready || !valid) return;
    let timer: number | undefined;
    let started = false;
    const fire = () => {
      window.clearTimeout(timer);
      const wait = Math.max(300, 2000 - (Date.now() - lastRead.current));
      timer = window.setTimeout(() => void refresh(), wait);
    };
    const off = subscribeRows({
      channel: `support-request:${requestId}`,
      table: 'support_signals',
      filter: `suggestion_id=eq.${requestId}`,
      onChange: fire,
      onResync: () => {
        if (started) fire();
        started = true;
      },
    });
    return () => {
      window.clearTimeout(timer);
      off();
    };
  }, [ready, valid, requestId, refresh]);

  if (!valid || (state.status === 'error' && toRpcError(state.error).code === 'request_not_found'))
    return <EmptyState icon={SearchX} title={t('support.detail.notFound')} />;
  if (state.status === 'loading') return <ListRowsSkeleton count={3} label={t('common.loading')} />;
  if (state.status === 'error') return <LoadError message={t('support.detail.loadError')} onRetry={reload} />;

  const [r, categories, staff] = state.data;
  const closed = r.status === 'closed';
  const escalated = r.escalated_at !== null;
  // A manager (C36a) gives requests to colleagues and answers what agents escalated to the managers; the
  // database says whether the caller may act on this one.
  const manager = mode === 'support' && session.profile?.support_level === 'manager';
  const lead = mode === 'admin' || manager;
  const mayAct = r.can_act ?? (mode === 'admin' || !escalated);
  const editable = !closed && mayAct;
  const authorName = r.author
    ? [r.author.display_id, r.author.name].filter(Boolean).join(' · ')
    : r.former_author
      ? t('admin.holds.req.formerAuthor', { id: r.former_author.display_id })
      : t('support.detail.deletedAuthor');
  const held = (r.legal_holds?.length ?? 0) > 0;
  const items: ConversationItem[] = [
    { id: 'first', side: 'author', who: authorName, when: whenText(lang, r.created_at), body: r.body, files: r.files.filter((f) => !f.message_id) },
    ...r.messages.map((m) => ({
      files: r.files.filter((f) => f.message_id === m.id),
      id: m.id,
      side: m.from_staff ? ('team' as const) : ('author' as const),
      who: m.from_staff ? staffName(m.by) || t('support.req.team') : authorName,
      when: whenText(lang, m.created_at),
      body: m.body,
    })),
  ];
  const authorLink =
    r.author && r.author.state !== 'deleted'
      ? mode === 'admin'
        ? r.author.role === 'client'
          ? adminClientPath(r.author.id)
          : null
        : supportAccountPath(r.author.id)
      : null;
  const bookingStatus = r.booking && `status.${r.booking.status}` in ro ? t(`status.${r.booking.status}` as MessageKey) : r.booking?.status;

  return (
    <DetailPane
      id={r.id}
      icon={<MessageSquare size={20} />}
      title={r.title}
      detail={categoryName(categories, r.category, lang)}
      status={
        <span className={styles.meta}>
          <RequestStatusPill status={r.status} staff />
          {escalated && <StatusPill tone={toneOf('red')}>{t('support.inbox.escalated')}</StatusPill>}
          {held && <StatusPill tone={toneOf('amber')}>{t('admin.holds.pill')}</StatusPill>}
        </span>
      }
    >

      {escalated && (
        <div className={styles.banner} data-tone="escalated" role="note">
          <strong>{t('support.detail.escalatedBanner', { who: staffName(r.escalated_by) || '—', date: whenText(lang, r.escalated_at!) })}</strong>
          {r.escalation_reason && <span>{t('support.detail.escalatedReason', { reason: r.escalation_reason })}</span>}
          {mode === 'support' && !mayAct && (
            <span className={styles.muted}>{t(r.escalated_to === 'manager' ? 'support.detail.escalatedManagers' : 'support.detail.escalatedAgent')}</span>
          )}
          {((mode === 'admin' && !held) || (manager && mayAct)) && <ReturnAction request={r} onDone={refresh} />}
        </div>
      )}

      <Card>
        <dl className={styles.facts}>
          <dt>{t('support.detail.author')}</dt>
          <dd>
            {authorLink ? (
              <Link to={authorLink} className={styles.factLink}>
                {authorName}
              </Link>
            ) : (
              authorName
            )}
            {r.author?.email_masked && <span className={styles.muted}> · {r.author.email_masked}</span>}
          </dd>
          <dt>{t('support.detail.created')}</dt>
          <dd>{whenText(lang, r.created_at)}</dd>
          {r.booking && (
            <>
              <dt>{t('support.detail.booking')}</dt>
              <dd>
                <span className="mono">{r.booking.ref}</span> · {dayText(lang, r.booking.date)} · {r.booking.shop_name} · {bookingStatus}
              </dd>
            </>
          )}
          <dt>{t('support.detail.responsible')}</dt>
          <dd>{r.assigned ? staffName(r.assigned) : t('support.inbox.unassigned')}</dd>
        </dl>
        {editable && <Responsible request={r} me={me} staff={staff} admin={mode === 'admin'} lead={lead} onDone={refresh} />}
      </Card>

      {/* A5: the team's procedures for this kind of request, read in place. */}
      <RelevantProcedures requestId={r.id} mode={mode} />

      <section className={styles.form} aria-label={t('support.req.conversation')}>
        <h2 className={adminStyles.sectionTitle}>{t('support.req.conversation')}</h2>
        <Conversation items={items} label={t('support.req.conversation')} showOpens={mode === 'admin'} />
      </section>

      {closed && <p className={styles.muted}>{t('support.detail.closedNote')}</p>}
      {editable && r.author && <ReplyForm request={r} onDone={refresh} />}
      {editable && <StatusForm request={r} onDone={refresh} />}

      <Notes request={r} canWrite={mayAct} onDone={refresh} />

      {mode === 'support' && editable && <EscalateAction request={r} toManagers={!manager && staff.some((s) => s.level === 'manager')} onDone={refresh} />}
      {mode === 'admin' && <HoldSection request={r} onDone={refresh} />}
    </DetailPane>
  );
}

/** An old address of one request (`…/solicitari/<id>`: e-mails, the audit log): the list with it chosen. */
export function RequestRedirect({ mode }: { mode: 'support' | 'admin' }) {
  const { requestId = '' } = useParams();
  return <Navigate replace to={mode === 'admin' ? adminRequestPath(requestId) : supportRequestPath(requestId)} />;
}

/** A3c2a, admin only: the legal holds covering the request, or placing one on it. */
function HoldSection({ request, onDone }: { request: StaffRequestDetail; onDone: () => Promise<void> }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const placeRef = useRef<HTMLButtonElement>(null);
  const holds = request.legal_holds ?? [];
  return (
    <section className={styles.form} aria-labelledby="hold-title">
      <h2 id="hold-title" className={adminStyles.sectionTitle}>
        {t('admin.holds.title')}
      </h2>
      <Card>
        {holds.length > 0 ? (
          <>
            <p className={styles.muted}>{t('admin.holds.req.desc')}</p>
            <ul className={adminStyles.list}>
              {holds.map((h) => (
                <li key={h.id} className={adminStyles.rowMeta}>
                  <span>{t(`admin.holds.scope.${h.scope}`)}</span>
                  <span>{basisLabel(t, h.basis)}</span>
                  <span>{t('admin.holds.reviewDue', { date: day(lang, h.review_due_at) })}</span>
                  <Link className={adminStyles.link} to={adminHoldPath(h.id)}>
                    {t('admin.holds.view')}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className={styles.muted}>{t('admin.holds.req.none')}</p>
        )}
        {holds.every((h) => h.scope !== 'request') &&
          (open ? (
            <HoldForm
              request={request.id}
              onPlaced={async () => {
                setOpen(false);
                await onDone();
              }}
              onCancel={() => {
                setOpen(false);
                requestAnimationFrame(() => placeRef.current?.focus());
              }}
            />
          ) : (
            <div className={styles.actions} style={{ marginTop: 12 }}>
              <Button ref={placeRef} variant="secondary" onClick={() => setOpen(true)}>
                {t('admin.holds.place')}
              </Button>
            </div>
          ))}
      </Card>
    </section>
  );
}

/**
 * Who is responsible. An agent takes a request nobody has, or one already theirs; giving a request
 * to someone, or taking it from a colleague, is the admin's and the manager's (Eduard, 2 and 3 Dec 2026);
 * a manager gives to the team, never to an admin.
 */
function Responsible({
  request,
  me,
  staff,
  admin,
  lead,
  onDone,
}: {
  request: StaffRequestDetail;
  me: string;
  staff: StaffRef[];
  admin: boolean;
  lead: boolean;
  onDone: () => Promise<void>;
}) {
  const { t, lang } = useI18n();
  const others = staff.filter((s) => s.id !== request.assigned?.id && (admin || s.role !== 'admin'));
  const [to, setTo] = useState(others[0]?.id ?? '');
  const chosen = others.some((s) => s.id === to) ? to : (others[0]?.id ?? '');
  const canTake = request.assigned?.id !== me && (lead || !request.assigned);
  const canGive = lead && others.length > 0;
  if (!canTake && !canGive) return null;
  return (
    <div className={styles.actions} style={{ marginTop: 12 }}>
      {canTake && (
        <ActionButton
          variant="secondary"
          block={false}
          onAction={async (requestId) => {
            await takeRequest(request.id, requestId);
            await onDone();
          }}
          errorMessage={(e) => rpcErrorMessage(lang, e)}
          canRetry={canRetryRpc}
        >
          {t('support.detail.take')}
        </ActionButton>
      )}
      {canGive && (
        <>
          <SelectField
            className={styles.assignPick}
            label={t('support.detail.assignTo')}
            value={chosen}
            onChange={(e) => setTo(e.target.value)}
            options={others.map((s) => ({ value: s.id, label: staffName(s) }))}
          />
          <ActionButton
            variant="secondary"
            block={false}
            onAction={async (requestId) => {
              await assignRequest(request.id, chosen, requestId);
              await onDone();
            }}
            errorMessage={(e) => rpcErrorMessage(lang, e)}
            canRetry={canRetryRpc}
          >
            {t('support.detail.assign')}
          </ActionButton>
        </>
      )}
    </div>
  );
}

function ReplyForm({ request, onDone }: { request: StaffRequestDetail; onDone: () => Promise<void> }) {
  const { t, lang } = useI18n();
  const [text, setText] = useState('');
  const [fileIds, setFileIds] = useState<string[]>([]);
  const [pickerKey, setPickerKey] = useState(0);
  const [after, setAfter] = useState<RequestStatus | ''>(request.category === 'suggestions' ? '' : 'waiting_user');
  return (
    <Card>
      <form className={styles.form} noValidate onSubmit={(e) => e.preventDefault()}>
        <TextArea
          label={t('support.detail.reply')}
          hint={t('support.detail.replyHint')}
          rows={4}
          maxLength={REQUEST_BODY_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <SelectField
          label={t('support.detail.after')}
          value={after}
          onChange={(e) => setAfter(e.target.value as RequestStatus | '')}
          options={[
            { value: '', label: t('support.detail.keep') },
            ...settableStatuses(request.category)
              .filter((s) => s !== 'closed' && s !== request.status)
              .map((s) => ({ value: s, label: t(`support.staffStatus.${s}`) })),
          ]}
        />
        <AttachmentPicker key={pickerKey} onChange={setFileIds} />
        <ActionButton
          submit
          disabled={!text.trim()}
          onAction={async (requestId) => {
            await replyRequest(request.id, text.trim(), after || null, requestId, fileIds);
            setText('');
            setFileIds([]);
            setPickerKey((k) => k + 1);
            await onDone();
          }}
          errorMessage={(e) => rpcErrorMessage(lang, e)}
          canRetry={canRetryRpc}
        >
          {t('support.detail.sendReply')}
        </ActionButton>
      </form>
    </Card>
  );
}

function StatusForm({ request, onDone }: { request: StaffRequestDetail; onDone: () => Promise<void> }) {
  const { t, lang } = useI18n();
  const options = settableStatuses(request.category).filter((s) => s !== request.status);
  const [next, setNext] = useState<RequestStatus>(options[0]!);
  const chosen = options.includes(next) ? next : options[0]!;
  return (
    <div className={styles.actions}>
      <SelectField
        label={t('support.detail.status')}
        value={chosen}
        onChange={(e) => setNext(e.target.value as RequestStatus)}
        options={options.map((s) => ({ value: s, label: t(`support.staffStatus.${s}`) }))}
      />
      <ActionButton
        variant="secondary"
        block={false}
        onAction={async (requestId) => {
          await setRequestStatus(request.id, chosen, requestId);
          await onDone();
        }}
        errorMessage={(e) => rpcErrorMessage(lang, e)}
        canRetry={canRetryRpc}
      >
        {t('support.detail.setStatus')}
      </ActionButton>
    </div>
  );
}

function Notes({ request, canWrite, onDone }: { request: StaffRequestDetail; canWrite: boolean; onDone: () => Promise<void> }) {
  const { t, lang } = useI18n();
  const [text, setText] = useState('');
  return (
    <section className={styles.notes} aria-label={t('support.detail.notes')}>
      <h2 className={adminStyles.sectionTitle}>{t('support.detail.notes')}</h2>
      <p className={styles.muted}>{t('support.detail.notesHint')}</p>
      {request.notes.length === 0 ? (
        <p className={styles.muted}>{t('support.detail.noNotes')}</p>
      ) : (
        <ul className={styles.list}>
          {request.notes.map((n) => (
            <li key={n.id} className={styles.note}>
              <span className={styles.messageHead}>
                <span className={styles.messageWho}>{staffName(n.by)}</span>
                <span>{whenText(lang, n.created_at)}</span>
              </span>
              <p className={styles.messageBody}>{n.body}</p>
            </li>
          ))}
        </ul>
      )}
      {canWrite && (
        <form className={styles.form} noValidate onSubmit={(e) => e.preventDefault()}>
          <TextArea label={t('support.detail.noteField')} rows={3} maxLength={REQUEST_BODY_MAX} value={text} onChange={(e) => setText(e.target.value)} />
          <ActionButton
            submit
            variant="secondary"
            disabled={!text.trim()}
            onAction={async (requestId) => {
              await addNote(request.id, text.trim(), requestId);
              setText('');
              await onDone();
            }}
            errorMessage={(e) => rpcErrorMessage(lang, e)}
            canRetry={canRetryRpc}
          >
            {t('support.detail.addNote')}
          </ActionButton>
        </form>
      )}
    </section>
  );
}

function EscalateAction({ request, toManagers, onDone }: { request: StaffRequestDetail; toManagers: boolean; onDone: () => Promise<void> }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return open ? (
    <ConfirmPanel
      title={t('support.detail.escalate')}
      body={t(toManagers ? 'support.detail.escalateBodyManagers' : 'support.detail.escalateBody')}
      textLabel={t('support.detail.reason')}
      textRequired
      confirmLabel={t('support.detail.escalate')}
      danger
      onConfirm={async (reason, requestId) => {
        await escalateRequest(request.id, reason, requestId);
        setOpen(false);
        await onDone();
      }}
      onCancel={() => {
        setOpen(false);
        requestAnimationFrame(() => ref.current?.focus());
      }}
    />
  ) : (
    <div className={styles.actions}>
      <Button ref={ref} variant="secondary" onClick={() => setOpen(true)}>
        {t('support.detail.escalate')}
      </Button>
    </div>
  );
}

function ReturnAction({ request, onDone }: { request: StaffRequestDetail; onDone: () => Promise<void> }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return open ? (
    <ConfirmPanel
      title={t('support.detail.return')}
      body={t('support.detail.returnBody')}
      textLabel={t('support.detail.reason')}
      textRequired
      confirmLabel={t('support.detail.return')}
      onConfirm={async (reason, requestId) => {
        await returnRequest(request.id, reason, requestId);
        setOpen(false);
        await onDone();
      }}
      onCancel={() => {
        setOpen(false);
        requestAnimationFrame(() => ref.current?.focus());
      }}
    />
  ) : (
    <div className={styles.actions}>
      <Button ref={ref} variant="secondary" onClick={() => setOpen(true)}>
        {t('support.detail.return')}
      </Button>
    </div>
  );
}
