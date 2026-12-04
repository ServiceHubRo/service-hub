import { ChevronDown } from 'lucide-react';
import { useId, type Ref, type SelectHTMLAttributes } from 'react';
import { useTouchSelect } from '../lib/touchSelect';
import styles from './Field.module.css';

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string | null;
  /** The select element (to focus it). */
  ref?: Ref<HTMLSelectElement>;
  options: { value: string; label: string }[];
  /** Options under headings (`<optgroup>`), after `options`. */
  groups?: { label: string; options: { value: string; label: string }[] }[];
  /** Options after the groups (an "Other…" entry that ends the list). */
  after?: { value: string; label: string }[];
  /** Label on the left, select on the right (a row of a section card). */
  inline?: boolean;
}

/** Label + native select (the phone's own picker) + hint. Lets go of the focus after a tap choice (useTouchSelect). */
export function SelectField({ label, hint, error, options, groups, after, inline, className, onChange, ...rest }: SelectFieldProps) {
  const id = useId();
  const touch = useTouchSelect(onChange);
  const hintId = hint && !error ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div data-ui="select" className={`${styles.field} ${inline ? styles.inline : ''} ${className ?? ''}`}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.selectWrap}>
        <select id={id} className={`${styles.input} ${styles.select}`} aria-invalid={error ? true : undefined} aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined} {...rest} {...touch}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
          {groups?.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </optgroup>
          ))}
          {after?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={18} className={styles.selectIcon} aria-hidden="true" />
      </div>
      {hint && !error && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
