import { ClipboardList, Download, FileText, History as HistoryIcon, MessageSquare, Phone, SearchX } from 'lucide-react';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLiveSearchParams } from '../../../app/useLiveSearchParams';
import { WarrantyNote } from '../../../components/WarrantyNote';
import { ActionButton } from '../../../components/ActionButton';
import { Button } from '../../../components/Button';
import { DetailPane, ListDetailLayout } from '../../../components/ListDetailLayout';
import { ListRow, ListRows } from '../../../components/ListRow';
import { EmptyState } from '../../../components/EmptyState';
import { ChoiceFilters } from '../../../components/Filters';
import { LoadError } from '../../../components/LoadError';
import { SearchField } from '../../../components/SearchField';
import { ServiceIcon } from '../../../components/ServiceIcon';
import { PageHeader } from '../../../components/PageHeader';
import { SkeletonList } from '../../../components/Skeleton';
import { BookingStatusPill } from '../../../components/StatusPill';
import { downloadHistoryDocument } from '../../../data/jobDocs';
import { subscribeRows } from '../../../data/realtime';
import { canRetryRpc, rpcErrorMessage } from '../../../data/rpc';
import { fetchImportedPage, fetchShopHistory, mergeHistory, type ShopHistoryItem } from '../../../data/shopHistory';
import { useI18n, type I18nValue } from '../../../i18n/context';
import { formatDayMonth, formatKm, formatMoney, ymdInBucharest } from '../../../i18n/format';
import { plural, type Lang } from '../../../i18n/translate';
import {
  changesShopHistory,
  csvAmount,
  csvFormat,
  endedDay,
  filterHistory,
  HISTORY_FILTERS,
  HISTORY_PERIODS,
  historyTotals,
  isHistoryFilter,
  isHistoryPeriod,
} from '../../../lib/history';
import { rowServicesText } from '../../../lib/bookingServices';
import { useListDetail } from '../../../lib/useListDetail';
import { useLoad } from '../../../lib/useLoad';
import { useNow } from '../../../lib/useNow';
import { saveFile } from '../../../lib/saveFile';
import { toXlsx } from '../../../lib/xlsx';
import { formatPhone, normalizePhone } from '../../../lib/validators';
import { HistoryQuote } from '../../history/HistoryQuote';
import { bookingMessagesPath } from '../../messages/paths';
import { JobDocuments } from '../../../components/JobDocuments';
import type { JobDocKind } from '../../../data/jobDocs';
import { MoreActions } from '../../../components/MoreActions';
import styles from '../../history/history.module.css';
import { vehicleFilePath } from '../paths';
import { useIsShopOwner } from '../shopRole';

function carText(b: ShopHistoryItem): string {
  return [b.car_snapshot.make, b.car_snapshot.model, b.car_snapshot.year].filter(Boolean).join(' ');
}

function serviceText(b: ShopHistoryItem, lang: Lang): string {
  return rowServicesText(lang, b);
}

/** A row's title: the services of a booking; for an imported job (T31a) its work, else "Importat". */
function titleText(b: ShopHistoryItem, lang: Lang, t: I18nValue['t']): string {
  if (b.imported) return b.work?.split('\n')[0]?.trim() || t('imp.badge');
  return serviceText(b, lang);
}

/**
 * Istoric reparații (FR §4.3, P16b): every finished job of the shop — done, quote refused or
 * expired, canceled, no-show — newest first. Search by plate, car, client, service or odometer;
 * status and period chips; totals of what is shown; a card opens with the full quote, the work,
 * the odometer, the client's note and the conversation. The filtered list downloads as CSV and
 * prints as a table. Filters live in the address (?q=&filtru=&perioada=), so Back keeps them.
 */
export function ShopHistoryScreen() {
  const { t, lang } = useI18n();
  const { state, reload, setData } = useLoad(fetchShopHistory);
  const [params, setParams] = useLiveSearchParams();
  const filterParam = params.get('filtru');
  const periodParam = params.get('perioada');
  const filter = isHistoryFilter(filterParam) ? filterParam : 'all';
  const period = isHistoryPeriod(periodParam) ? periodParam : 'all';
  const now = useNow();
  const today = ymdInBucharest(now);

  // Changes start from the address as it is right now, so a chip tapped while the typing timer
  // fires never loses either change.
  const setParamsRef = useRef(setParams);
  useEffect(() => {
    setParamsRef.current = setParams;
  }, [setParams]);
  const setParam = useCallback((changes: Record<string, string | null>) => {
    const current = window.location.search.replace(/^\?/, '');
    const next = new URLSearchParams(current);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (next.toString() !== current) setParamsRef.current(next, { replace: true });
  }, []);

  const [text, setText] = useState(() => params.get('q') ?? '');
  useEffect(() => {
    const id = window.setTimeout(() => setParam({ q: text.trim() ? text : null }), 250);
    return () => window.clearTimeout(id);
  }, [text, setParam]);
  // The list follows the typing without holding the field back on a long history.
  const query = useDeferredValue(text);

  // Live (CLAUDE.md §6.9): a job finished, refused or canceled on another device shows up here;
  // several changes in a row cost one read, and an older answer never replaces a newer one.
  const shopId = state.status === 'ready' ? state.data.shop.id : null;
  useEffect(() => {
    if (!shopId) return;
    let timer: number | undefined;
    let latest = 0;
    let alive = true;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const mine = ++latest;
        fetchShopHistory().then(
          (data) => {
            if (alive && mine === latest) setData(data);
          },
          () => {}, // the list on screen stays; the next change or reconnect reads again
        );
      }, 300);
    };
    const unsubscribe = subscribeRows({
      channel: `shop-history:${shopId}`,
      table: 'bookings',
      filter: `shop_id=eq.${shopId}`,
      // A8: a booking still in progress is not in Istoric; only an ended one reads it again.
      onChange: (change) => {
        if (changesShopHistory(change)) refresh();
      },
      onResync: refresh,
    });
    return () => {
      alive = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [shopId, setData]);

  // T31a: imported jobs come in pages; with a search, the database searches them (the address's
  // `q`, already debounced). `pages` holds what was read beyond the first page, for one search.
  const data = state.status === 'ready' ? state.data : null;
  const serverQuery = (params.get('q') ?? '').trim();
  const hasImported = (data?.importedTotal ?? 0) > 0;
  const [pages, setPages] = useState<{ key: string; items: ShopHistoryItem[]; more: boolean } | null>(null);
  const [pageState, setPageState] = useState<'idle' | 'loading' | 'error'>('idle');
  useEffect(() => {
    if (!serverQuery || !hasImported) return;
    let alive = true;
    fetchImportedPage(serverQuery).then(
      (page) => {
        if (alive) setPages({ key: serverQuery, ...page });
      },
      () => {
        if (alive) setPages({ key: serverQuery, items: [], more: false });
      },
    );
    return () => {
      alive = false;
    };
  }, [serverQuery, hasImported]);
  const imported = useMemo(() => {
    if (!data) return { items: [] as ShopHistoryItem[], more: false };
    const extra = pages?.key === serverQuery ? pages : null;
    if (serverQuery) return extra ?? { items: [], more: false };
    return {
      items: [...data.imported, ...(extra?.items ?? [])],
      more: extra ? extra.more : data.imported.length < data.importedTotal,
    };
  }, [data, pages, serverQuery]);
  const loadMore = () => {
    const last = imported.items[imported.items.length - 1];
    setPageState('loading');
    fetchImportedPage(serverQuery, last).then(
      (page) => {
        setPages((prev) => ({
          key: serverQuery,
          items: [...(prev?.key === serverQuery ? prev.items : []), ...page.items],
          more: page.more,
        }));
        setPageState('idle');
      },
      () => setPageState('error'),
    );
  };

  const all = data ? data.bookings : null;
  const shown = useMemo(
    () =>
      all
        ? mergeHistory(
            filterHistory(all, { query, filter, period, today }),
            // The database already matched the search; the status and period apply here.
            filterHistory(imported.items, { query: '', filter, period, today }),
          )
        : [],
    [all, imported, query, filter, period, today],
  );
  const anything = !!data && (data.bookings.length > 0 || data.importedTotal > 0);
  const totals = historyTotals(shown);
  // The takings are the owner's: a colleague sees how many jobs, each job's amount, no total, no CSV.
  const isOwner = useIsShopOwner();

  // Page template A (docs/MODEL_DE_FOLOSIRE.md P8): one row per job; the chosen one beside the list
  // from 1024 px, on the whole screen below (`?reparatie=` in the address).
  const { wide, selectedId, open, select } = useListDetail(
    shown.map((b) => b.id),
    'reparatie',
  );
  const chosen = shown.find((b) => b.id === selectedId) ?? null;
  const { pathname } = useLocation();
  const backParams = new URLSearchParams(params);
  backParams.delete('reparatie');
  const backTo = `${pathname}${backParams.size ? `?${backParams.toString()}` : ''}`;

  const clearFilters = () => {
    setText('');
    setParam({ q: null, filtru: null, perioada: null });
  };

  const filtered = text.trim() !== '' || filter !== 'all' || period !== 'all';
  // How the PDF names what the list was narrowed to (the screen's own words).
  const filtersLabel =
    [
      filter !== 'all' ? `${t('hist.filter.label')}: ${t(`hist.filter.${filter}`)}` : '',
      period !== 'all' ? `${t('hist.period.label')}: ${t(`hist.period.${period}`)}` : '',
      text.trim() ? `${t('hist.search.label')}: „${text.trim()}”` : '',
    ]
      .filter(Boolean)
      .join(' · ') || null;

  const header = (
    <>
    <div>
      <PageHeader
        title={t('hist.title')}
        subtitle={
          anything
            ? isOwner
              ? t('hist.totals', { jobs: plural(lang, 'unit.repairs', totals.jobs), amount: formatMoney(lang, totals.revenue) })
              : plural(lang, 'unit.repairs', totals.jobs)
            : undefined
        }
      />
      {shown.some((b) => b.imported) && <p className={`${styles.sub} no-print`}>{t('imp.histNote')}</p>}
      {state.status === 'ready' && (
        <p className={`${styles.sub} print-only`}>
          {t('hist.printedOn', { shop: state.data.shop.name, date: formatDayMonth(lang, now) })}
        </p>
      )}
    </div>
      {anything && (
      <div className={`${styles.controls} no-print`}>
        <SearchField
          id="history-q"
          label={t('hist.search.label')}
          placeholder={t('hist.search.placeholder')}
          value={text}
          onChange={setText}
          onClear={() => {
            setText('');
            setParam({ q: null });
          }}
          clearLabel={t('hist.search.clear')}
        />
        <ChoiceFilters
          alignToList
          groups={[
            {
              key: 'filtru',
              title: t('hist.filter.label'),
              options: HISTORY_FILTERS.map((f) => ({ value: f, label: t(`hist.filter.${f}`) })),
              value: filter,
              defaultValue: 'all',
              onChange: (v) => setParam({ filtru: v === 'all' ? null : v }),
            },
            {
              key: 'perioada',
              title: t('hist.period.label'),
              options: HISTORY_PERIODS.map((p) => ({ value: p, label: t(`hist.period.${p}`) })),
              value: period,
              defaultValue: 'all',
              onChange: (v) => setParam({ perioada: v === 'all' ? null : v }),
            },
          ]}
          end={
            shown.length > 0 ? (
              <div className={styles.tools}>
                {isOwner && (
                  <Button variant="ghost" className={styles.tool} onClick={() => void downloadCsv(shown, lang, t, today)}>
                    <Download size={18} aria-hidden="true" />
                    {t('hist.download')}
                  </Button>
                )}
                {/* SH_to_fix (26 Nov 2026): the list as a PDF in the quote's format, to save or print. */}
                <ActionButton
                  variant="ghost"
                  block={false}
                  className={styles.tool}
                  onAction={async () => {
                    const blob = await downloadHistoryDocument(
                      shown.map((b) => b.id),
                      filtersLabel,
                      lang,
                    );
                    await saveFile(blob, `${lang === 'en' ? 'repair-history' : 'istoric-reparatii'}-${today}.pdf`);
                  }}
                  errorMessage={(e) => rpcErrorMessage(lang, e)}
                  canRetry={canRetryRpc}
                >
                  <FileText size={18} aria-hidden="true" />
                  {t('hist.pdf')}
                </ActionButton>
              </div>
            ) : undefined
          }
        />
      </div>
      )}
    </>
  );

  let list;
  if (state.status === 'loading') list = <SkeletonList />;
  else if (state.status === 'error') list = <LoadError message={t('hist.loadError')} onRetry={reload} />;
  else if (data && !anything) list = <EmptyState icon={HistoryIcon} title={t('hist.empty')} body={t('hist.emptyBody')} />;
  else if (shown.length === 0)
    list = (
          <EmptyState
            icon={SearchX}
            title={text.trim() ? t('hist.noResults', { query: text.trim() }) : t('hist.noResultsFilters')}
            action={
              filtered ? (
                <Button variant="primary" onClick={clearFilters}>
                  {t('hist.clearFilters')}
                </Button>
              ) : undefined
            }
          />
    );
  else
    list = (
      <>
        <ListRows label={t('hist.title')}>
          {shown.map((b) => (
            <ListRow
              key={b.id}
              icon={<ServiceIcon name={b.service_icon} size={20} />}
              title={titleText(b, lang, t)}
              detail={[formatDayMonth(lang, endedDay(b)), b.imported ? t('imp.badge') : null, [carText(b), b.car_snapshot.plate].filter(Boolean).join(' · '), b.client_name]
                .filter(Boolean)
                .join(' · ')}
              status={b.status === 'done' ? (b.cost !== null ? <span className="mono">{formatMoney(lang, b.cost)}</span> : undefined) : <BookingStatusPill status={b.status} viewer="shop" />}
              selected={wide && b.id === selectedId}
              onSelect={() => select(b.id)}
            />
          ))}
        </ListRows>
        <PrintTable items={shown} />
        {imported.more && (
          <div className={`${styles.more} no-print`}>
            <Button variant="secondary" onClick={loadMore} disabled={pageState === 'loading'}>
              {t('imp.more')}
            </Button>
            {pageState === 'error' && (
              <p className={styles.sub} role="alert">
                {t('imp.moreError')}
              </p>
            )}
          </div>
        )}
      </>
    );

  return (
    <ListDetailLayout
      wide={wide}
      open={open}
      backTo={backTo}
      backLabel={t('hist.title')}
      header={header}
      list={list}
      detail={chosen && <HistoryDetail item={chosen} />}
    />
  );
}

/**
 * The detail of one finished job (P16b; page template A, 15 Nov 2026): what, when, car, client and
 * the amount or status in its head; how it ended, the work, the notes, the quote, the documents;
 * the phone and „Mai multe” last.
 */
function HistoryDetail({ item: b }: { item: ShopHistoryItem }) {
  const { t, lang } = useI18n();
  const car = [carText(b), b.car_snapshot.plate].filter(Boolean).join(' · ');
  const phone = b.client_phone;
  const docs: JobDocKind[] = b.imported
    ? []
    : [
        ...(b.status === 'done' && b.quote ? (['final'] as const) : []),
        ...(b.quote ? (['quote'] as const) : []),
        ...(b.intake_sent_at ? (['intake'] as const) : []),
      ];
  const work = b.work && !b.imported ? b.work : null;
  return (
    <DetailPane
      id={b.id}
      icon={<ServiceIcon name={b.service_icon} size={20} />}
      title={titleText(b, lang, t)}
      detail={[formatDayMonth(lang, endedDay(b)), car || t('sb.card.noCar')].join(' · ')}
      status={b.status === 'done' ? (b.cost !== null ? <span className={`mono ${styles.amount}`}>{formatMoney(lang, b.cost)}</span> : undefined) : <BookingStatusPill status={b.status} viewer="shop" />}
      documents={docs.length > 0 ? <JobDocuments bookingId={b.id} bookingRef={b.ref} quoteNumber={b.quote_number} kinds={docs} /> : undefined}
      actions={
        <>
          {phone && (
            <a
              className={`mono ${styles.phone}`}
              href={`tel:${normalizePhone(phone) ?? phone.replace(/[^\d+]/g, '')}`}
              aria-label={t('sb.card.call', { name: b.client_name ?? '', phone: formatPhone(phone) })}
            >
              <Phone size={15} aria-hidden="true" />
              {formatPhone(phone)}
            </a>
          )}
          <MoreActions
            items={[
              ...(b.has_client
                ? [{ key: 'message', label: t('msg.button'), icon: <MessageSquare size={18} aria-hidden="true" />, to: bookingMessagesPath('shop', b.id) }]
                : []),
              ...(!b.imported
                ? [{ key: 'file', label: t('vf.title'), icon: <ClipboardList size={18} aria-hidden="true" />, to: vehicleFilePath(b.id, 'history') }]
                : []),
            ]}
          />
        </>
      }
    >
      {OUTCOME_STATUSES.has(b.status) && <Outcome item={b} />}
      <dl className={styles.facts}>
        <div>
          <dt>{t('hist.card.client')}</dt>
          <dd>
            {b.client_name || t('sb.card.deletedClient')}
            {b.odometer !== null && <span className={`mono ${styles.nowrap}`}> · {formatKm(lang, b.odometer)}</span>}
          </dd>
        </div>
        {b.note && (
          <div>
            <dt>{t('hist.card.clientNote')}</dt>
            <dd className={styles.note}>{b.note}</dd>
          </div>
        )}
        {b.work_by && (
          <div>
            <dt>{t('sb.complete.workBy')}</dt>
            <dd>{b.work_by}</dd>
          </div>
        )}
        {b.checked_by && (
          <div>
            <dt>{t('sb.complete.checkedBy')}</dt>
            <dd>{b.checked_by}</dd>
          </div>
        )}
      </dl>
      {work && <p className={styles.work}>{work}</p>}
      {b.imported && b.work && b.work.trim() !== titleText(b, lang, t) && <p className={styles.work}>{b.work}</p>}
      <WarrantyNote months={b.warranty_months} until={b.warranty_until} />
      {!b.imported && <p className={`mono ${styles.muted}`}>{t('hist.card.booking', { ref: b.ref, when: `${formatDayMonth(lang, b.date)}, ${b.slot}` })}</p>}
      {b.quote && <HistoryQuote quote={b.quote} />}
    </DetailPane>
  );
}

/** The statuses Outcome has a line for. */
const OUTCOME_STATUSES = new Set(['quote_refused', 'expired', 'no_show', 'cancelled']);

/** How a job that did not finish ended, in one line. */
function Outcome({ item: b }: { item: ShopHistoryItem }) {
  const { t, lang } = useI18n();
  switch (b.status) {
    case 'quote_refused': {
      const fee = b.cost ?? b.quote?.inspection_fee ?? 0;
      return (
        <p className={styles.muted}>{fee > 0 ? t('hist.card.fee', { fee: formatMoney(lang, fee) }) : t('hist.card.noFee')}</p>
      );
    }
    case 'expired':
      return (
        <p className={styles.muted}>{t(b.closed_reason === 'not_updated' ? 'hist.card.notUpdated' : 'hist.card.expired')}</p>
      );
    case 'no_show':
      return (
        <p className={styles.muted}>
          {t('hist.card.noShow')}
          {b.no_show_dispute && <> {t(`hist.card.dispute.${b.no_show_dispute}`)}</>}
        </p>
      );
    case 'cancelled':
      return (
        <p className={styles.muted}>
          {b.cancelled_by && t(`hist.card.cancelled.${b.cancelled_by}`)}
          {b.cancel_reason && <> {t('hist.card.reason', { reason: b.cancel_reason })}</>}
        </p>
      );
    default:
      return null;
  }
}

/** The filtered list as it prints: dark on white, with borders (P17b). */
function PrintTable({ items }: { items: ShopHistoryItem[] }) {
  const { t, lang } = useI18n();
  return (
    <table className={`${styles.printTable} print-only`}>
      <thead>
        <tr>
          <th>{t('hist.col.date')}</th>
          <th>{t('hist.col.car')}</th>
          <th>{t('hist.col.client')}</th>
          <th>{t('hist.col.service')}</th>
          <th>{t('hist.col.odometer')}</th>
          <th>{t('hist.col.work')}</th>
          <th>{t('hist.col.amount')}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((b) => (
          <tr key={b.id}>
            <td className="mono">{formatDayMonth(lang, endedDay(b))}</td>
            <td>
              {carText(b)}
              {b.car_snapshot.plate && <div className="mono">{b.car_snapshot.plate}</div>}
            </td>
            <td>{b.client_name}</td>
            <td>
              {b.imported ? t('imp.badge') : serviceText(b, lang)}
              {b.status !== 'done' && <div>{t(`status.${b.status}`)}</div>}
            </td>
            <td className="mono">{b.odometer !== null ? formatKm(lang, b.odometer) : ''}</td>
            <td>{b.work}</td>
            <td className="mono">{b.cost !== null ? formatMoney(lang, b.cost) : ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The filtered list as a CSV file for the accountant (P16b), in the interface's language. */
function downloadCsv(items: readonly ShopHistoryItem[], lang: Lang, t: I18nValue['t'], today: string) {
  const { decimal } = csvFormat(lang);
  const header = (['date', 'ref', 'status', 'plate', 'car', 'client', 'service', 'odometer', 'work', 'amount'] as const).map(
    (c) => t(`hist.col.${c}`),
  );
  const rows = items.map((b) => [
    endedDay(b),
    b.ref,
    b.imported ? t('imp.badge') : t(`status.${b.status}`),
    b.car_snapshot.plate ?? '',
    carText(b),
    b.client_name ?? '',
    b.imported ? '' : serviceText(b, lang),
    b.odometer !== null ? String(b.odometer) : '',
    b.work ?? '',
    csvAmount(b.cost, decimal),
  ]);
  return saveFile(toXlsx([header, ...rows], t('hist.title')), `${t('hist.csv.file')}-${today}.xlsx`);
}
