import { CalendarDays, ChevronRight, LayoutTemplate } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { LangSwitch } from '../../app/LangSwitch';
import { ActionButton } from '../../components/ActionButton';
import { BackLink } from '../../components/BackLink';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { CarMakeModel } from '../../components/CarMakeModel';
import { ActionSwitch } from '../../components/ActionSwitch';
import { Checkbox } from '../../components/Checkbox';
import { Chip, ChipRow } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { Field } from '../../components/Field';
import { SkeletonList } from '../../components/Skeleton';
import { BookingStatusPill } from '../../components/StatusPill';
import { Link } from 'react-router-dom';
import { TEMPLATE_SLUGS, TEMPLATES_PATH } from './paths';
import { BOOKING_STATUSES } from '../../lib/status';
import { Stepper } from '../../components/Stepper';
import { ViewSelect } from '../../components/ViewSelect';
import { Switch } from '../../components/Switch';
import { useI18n } from '../../i18n/context';
import { captureError, monitoringEnabled } from '../../lib/monitoring';
import styles from './ComponentGallery.module.css';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>{title}</h2>
      {children}
    </section>
  );
}

const TEMPLATE_NAME = {
  lista: 'demo.tpl.list',
  grila: 'demo.tpl.grid',
  formular: 'demo.tpl.form',
  panou: 'demo.tpl.panel',
  citit: 'demo.tpl.reading',
} as const;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Throws while drawing: shows the "something went wrong" screen and sends the error (T19). */
function Broken(): never {
  throw new Error('Service-Hub test: screen broken on purpose');
}

/** Test builds only: every shared component on one page, to check look and behavior. */
export function ComponentGallery() {
  const i18n = useI18n();
  const { t } = i18n;
  const [chip, setChip] = useState<'all' | 'bv' | 'cd'>('all');
  const [capacity, setCapacity] = useState(5);
  const [tab, setTab] = useState<'req' | 'sched'>('req');
  const [plate, setPlate] = useState('');
  const [car, setCar] = useState({ make: '', model: '' });
  const [saveCar, setSaveCar] = useState(true);
  const [demoOn, setDemoOn] = useState(true);
  const [demoFailed, setDemoFailed] = useState(false);
  const [sent, setSent] = useState(0);
  const [testErrorSent, setTestErrorSent] = useState(false);
  const [broken, setBroken] = useState(false);

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <BackLink to="/" />
          <LangSwitch />
        </div>
        <h1>{t('demo.title')}</h1>
        <p className={styles.sub}>{t('demo.subtitle')}</p>

        <Section title={t('demo.templates')}>
          <p className={styles.sub}>{t('demo.templatesHint')}</p>
          <ul className={styles.templates}>
            {TEMPLATE_SLUGS.map((slug) => (
              <li key={slug}>
                <Link to={`${TEMPLATES_PATH}/${slug}`} className={styles.template}>
                  <LayoutTemplate size={18} aria-hidden="true" />
                  <span>{t(TEMPLATE_NAME[slug])}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.row}>
            {BOOKING_STATUSES.map((s) => (
              <BookingStatusPill key={s} status={s} viewer="client" />
            ))}
          </div>
        </Section>

        <Section title={t('demo.buttons')}>
          <div className={styles.stack}>
            <Button variant="primary" block>
              {t('demo.primary')}
            </Button>
            <div className={styles.row}>
              <Button variant="secondary">{t('demo.secondary')}</Button>
              <Button variant="success">{t('demo.success')}</Button>
              <Button variant="danger">{t('demo.danger')}</Button>
            </div>
            <ActionButton
              onAction={async () => {
                await wait(1200);
                setSent((n) => n + 1);
              }}
            >
              {t('demo.actionOk')}
            </ActionButton>
            <p className={styles.muted} aria-live="polite">
              {t('demo.actionDone', { n: sent })}
            </p>
            <ActionButton
              variant="secondary"
              onAction={async () => {
                await wait(800);
                throw new Error('demo');
              }}
            >
              {t('demo.actionFail')}
            </ActionButton>
          </div>
        </Section>

        <Section title={t('demo.monitoring')}>
          <div className={styles.stack}>
            <Banner tone={monitoringEnabled() ? 'info' : 'warning'}>
              {t(monitoringEnabled() ? 'demo.monitoringOn' : 'demo.monitoringOff')}
            </Banner>
            <div className={styles.row}>
              <Button
                variant="secondary"
                onClick={() => {
                  captureError(new Error(`Service-Hub test error ${new Date().toISOString()}`), { tags: { test: 'yes' } });
                  setTestErrorSent(true);
                }}
              >
                {t('demo.sendTestError')}
              </Button>
              <Button variant="danger" onClick={() => setBroken(true)}>
                {t('demo.crashScreen')}
              </Button>
            </div>
            <p className={styles.muted} aria-live="polite">
              {testErrorSent ? t('demo.testErrorSent') : ''}
            </p>
            {broken && <Broken />}
          </div>
        </Section>

        <Section title={t('demo.statuses')}>
          <div className={styles.wrap}>
            {BOOKING_STATUSES.map((s) => (
              <BookingStatusPill key={s} status={s} viewer="shop" />
            ))}
          </div>
        </Section>

        <Section title={t('demo.chips')}>
          <ChipRow label={t('demo.chips')}>
            <Chip selected={chip === 'all'} onClick={() => setChip('all')}>
              {t('demo.chipAll')}
            </Chip>
            <Chip selected={chip === 'bv'} onClick={() => setChip('bv')}>
              {t('demo.chipBrasov')}
            </Chip>
            <Chip selected={chip === 'cd'} onClick={() => setChip('cd')}>
              {t('demo.chipCodlea')}
            </Chip>
          </ChipRow>
        </Section>

        <Section title={t('demo.stepper')}>
          <Card>
            <Stepper
              label={t('demo.stepper')}
              value={capacity}
              min={1}
              max={100}
              onChange={setCapacity}
              decreaseLabel={t('demo.stepperMinus')}
              increaseLabel={t('demo.stepperPlus')}
            />
          </Card>
        </Section>

        <Section title={t('demo.tabs')}>
          <ViewSelect
            value={tab}
            onChange={setTab}
            items={[
              { key: 'req', label: t('demo.tabRequests'), count: 2 },
              { key: 'sched', label: t('demo.tabScheduled'), count: 5 },
            ]}
          />
        </Section>

        <Section title={t('demo.fields')}>
          <div className={styles.stack}>
            <Field label={t('demo.name')} autoComplete="name" />
            <Field
              label={t('demo.plate')}
              hint={t('demo.plateHint')}
              mono
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              error={plate.trim() === '' ? t('demo.plateError') : null}
            />
            <Checkbox checked={saveCar} onChange={(e) => setSaveCar(e.target.checked)}>
              {t('demo.checkbox')}
            </Checkbox>
            <Switch checked={saveCar} hint={t('demo.switchHint')} onChange={(e) => setSaveCar(e.target.checked)}>
              {t('demo.switch')}
            </Switch>
            <ActionSwitch
              checked={demoOn}
              hint={t(demoOn ? 'demo.switchOn' : 'demo.switchOff')}
              onToggle={async (next) => {
                await new Promise((r) => setTimeout(r, 600));
                // The first save fails, to show the error and "Încearcă din nou".
                if (!demoFailed) {
                  setDemoFailed(true);
                  throw new Error('demo');
                }
                setDemoOn(next);
              }}
            >
              {t('demo.actionSwitch')}
            </ActionSwitch>
          </div>
        </Section>

        <Section title={`${t('car.make')} · ${t('car.model')}`}>
          <div className={styles.stack}>
            <CarMakeModel make={car.make} model={car.model} onChange={setCar} />
          </div>
        </Section>

        <Section title={t('demo.cards')}>
          <div className={styles.stack}>
            <Card>
              <div className={styles.cardRow}>
                <strong>{t('demo.cardTitle')}</strong>
                <BookingStatusPill status="quote_sent" viewer="shop" />
              </div>
              <p className={styles.muted}>{t('demo.cardBody')}</p>
              <Card inset>
                <div className={styles.cardRow}>
                  <span>{t('demo.cardBody')}</span>
                  <span className="mono">{i18n.money(850)}</span>
                </div>
              </Card>
            </Card>
            <Card highlight>
              <div className={styles.cardRow}>
                <strong>{t('demo.cardTitle')}</strong>
                <BookingStatusPill status="pending" viewer="shop" />
              </div>
            </Card>
          </div>
        </Section>

        <Section title={t('demo.banners')}>
          <div className={styles.stack}>
            <Banner tone="info">{t('demo.bannerInfo')}</Banner>
            <Banner tone="warning">{t('demo.bannerWarn')}</Banner>
            <Banner tone="error">{t('demo.bannerError')}</Banner>
          </div>
        </Section>

        <Section title={t('demo.loading')}>
          <SkeletonList />
        </Section>

        <Section title={t('demo.empty')}>
          <EmptyState
            icon={CalendarDays}
            title={t('demo.emptyTitle')}
            body={t('demo.emptyBody')}
            action={<Button variant="secondary">{t('demo.emptyAction')}</Button>}
          />
        </Section>

        <Section title={t('demo.formats')}>
          <Card>
            <ul className={styles.formats}>
              <li className="mono">{i18n.money(1250)}</li>
              <li className="mono">{i18n.km(105400)}</li>
              <li>{i18n.date('2026-10-14')}</li>
              <li className="mono">{i18n.time(new Date('2026-10-14T06:00:00Z'))}</li>
              <li>{i18n.relDays('2026-10-26', new Date('2026-10-14T09:00:00Z'))}</li>
            </ul>
          </Card>
        </Section>
      </div>
    </div>
  );
}
