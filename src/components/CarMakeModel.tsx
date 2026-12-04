import { useState, type RefObject } from 'react';
import { useI18n } from '../i18n/context';
import { FREQUENT_MAKES, OTHER_MAKES, findMake, findModel } from '../lib/carCatalog';
import { Field } from './Field';
import { SelectField } from './SelectField';
import styles from './CarMakeModel.module.css';

const OTHER = '__other';

export interface CarMakeModelProps {
  make: string;
  model: string;
  /** The new pair; the model is emptied when the make changes. */
  onChange: (next: { make: string; model: string }) => void;
  makeError?: string | null;
  modelError?: string | null;
  /** Where the form puts the focus when its check refuses the make or the model. */
  makeRef?: RefObject<HTMLElement | null>;
  modelRef?: RefObject<HTMLElement | null>;
}

/**
 * Make and model as two lists (Eduard, 4 Dec 2026), in the app's dropdown style: the model list shows
 * the models of the chosen make. „Altă marcă” and „Alt model” open a text field, and a car saved as
 * plain text before the list opens that way too. Gives two cells for the form's grid.
 */
export function CarMakeModel({ make, model, onChange, makeError, modelError, makeRef, modelRef }: CarMakeModelProps) {
  const { t } = useI18n();
  const known = findMake(make);
  const knownModel = known ? findModel(known, model) : null;
  // What the person typed in a text field; while the text is still that, the field stays open even
  // when it already spells a make of the list ("Dacia"), so typing is never interrupted.
  const [typedMake, setTypedMake] = useState<string | null>(null);
  const [typedModel, setTypedModel] = useState<string | null>(null);
  // "Other" was chosen and nothing is typed yet.
  const [pickedOtherMake, setPickedOtherMake] = useState(false);
  const [pickedOtherModel, setPickedOtherModel] = useState(false);

  const otherMake = make.trim() ? !known || make === typedMake : pickedOtherMake;
  const otherModel = !known ? true : model.trim() ? !knownModel || model === typedModel : pickedOtherModel;
  const hold = (ref: RefObject<HTMLElement | null> | undefined) => (el: HTMLElement | null) => {
    if (ref) ref.current = el;
  };

  const makeOption = (m: { name: string }) => ({ value: m.name, label: m.name });

  return (
    <>
      <div className={styles.cell}>
        <SelectField
          ref={!otherMake ? hold(makeRef) : undefined}
          label={t('car.make')}
          error={makeError}
          value={otherMake ? OTHER : (known?.name ?? '')}
          options={[{ value: '', label: t('car.makeChoose') }]}
          groups={[
            { label: t('car.makeFrequent'), options: FREQUENT_MAKES.map(makeOption) },
            { label: t('car.makeOthers'), options: OTHER_MAKES.map(makeOption) },
          ]}
          after={[{ value: OTHER, label: t('car.makeOther') }]}
          onChange={(e) => {
            const v = e.target.value;
            setTypedMake(null);
            setTypedModel(null);
            setPickedOtherModel(false);
            setPickedOtherMake(v === OTHER);
            onChange({ make: v === OTHER ? '' : v, model: '' });
          }}
        />
        {otherMake && (
          <Field
            ref={hold(makeRef)}
            label={t('car.makeWrite')}
            placeholder={t('car.makePlaceholder')}
            value={make}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => {
              setTypedMake(e.target.value);
              onChange({ make: e.target.value, model });
            }}
          />
        )}
      </div>
      <div className={styles.cell}>
        {known && !otherMake ? (
          <SelectField
            ref={!otherModel ? hold(modelRef) : undefined}
            label={t('car.model')}
            error={modelError}
            value={otherModel ? OTHER : (knownModel ?? '')}
            options={[{ value: '', label: t('car.modelChoose') }, ...known.models.map((m) => ({ value: m, label: m }))]}
            after={[{ value: OTHER, label: t('car.modelOther') }]}
            onChange={(e) => {
              const v = e.target.value;
              setTypedModel(null);
              setPickedOtherModel(v === OTHER);
              onChange({ make, model: v === OTHER ? '' : v });
            }}
          />
        ) : otherMake ? null : (
          <SelectField
            label={t('car.model')}
            error={modelError}
            value=""
            disabled
            options={[{ value: '', label: t('car.modelFirst') }]}
            onChange={() => undefined}
          />
        )}
        {(otherMake || (known && otherModel)) && (
          <Field
            ref={hold(modelRef)}
            label={otherMake ? t('car.model') : t('car.modelWrite')}
            error={otherMake ? modelError : null}
            placeholder={t('car.modelPlaceholder')}
            value={model}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => {
              setTypedModel(e.target.value);
              onChange({ make, model: e.target.value });
            }}
          />
        )}
      </div>
    </>
  );
}
