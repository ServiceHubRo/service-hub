import { Fragment } from 'react';
import { jsx as reactJsx } from 'react/jsx-runtime';
import type { ReactNode } from 'react';
import styles from '../components/KeepHyphens.module.css';

// A word with a hyphen between letters, with what sticks to it: „service-uri”, „Service-Hub.”, „s-a”.
const HYPHENATED = /(\S*\p{L}-\p{L}\S*)/u;

/**
 * The longest word kept whole. Longer ones (an address, a link, an email written in text) are left to
 * break, or on a phone they would push the page wider than the screen.
 */
export const MAX_KEPT = 28;

/**
 * The elements whose text is kept: the ones that hold running text, and a fragment (a text drawn by a
 * component, like the legal documents' inline text). Never the ones whose child must stay plain text
 * (option, textarea, title, script, style) or SVG text.
 */
export const TEXT_TAGS = new Set([
  'a', 'abbr', 'address', 'b', 'blockquote', 'button', 'caption', 'cite', 'dd', 'div', 'dt', 'em', 'figcaption',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'i', 'label', 'legend', 'li', 'p', 'small', 'span', 'strong', 'summary',
  'td', 'th', 'time',
]);

/**
 * The text as one element, each hyphenated word in a piece that never breaks (white-space: nowrap);
 * null when there is none. One element around the whole text: inside a flex row (a button, an icon and
 * its label) the pieces stay one item, without the row's gap between them.
 */
export function keepHyphens(text: string, key?: string): ReactNode {
  if (!text.includes('-')) return null;
  const parts = text.split(HYPHENATED);
  if (parts.length === 1) return null;
  let kept = false;
  const pieces = parts.map((part, i) => {
    if (i % 2 === 0 || part.length > MAX_KEPT) return part;
    kept = true;
    return reactJsx('span', { className: styles.keep, children: part }, String(i));
  });
  return kept ? reactJsx('span', { children: pieces }, key) : null;
}

/**
 * The props of an element with its text kept whole: the text itself is unchanged, only a span is added
 * around each hyphenated word. Anything that is not text in a text element is returned as it came.
 */
export function withKeptHyphens<P>(type: unknown, props: P): P {
  const holdsText = type === Fragment || (typeof type === 'string' && TEXT_TAGS.has(type));
  if (!holdsText || typeof props !== 'object' || props === null) return props;
  const children = (props as { children?: ReactNode }).children;
  if (typeof children === 'string') {
    const kept = keepHyphens(children);
    return kept ? { ...props, children: kept } : props;
  }
  if (Array.isArray(children)) {
    let changed = false;
    const next = children.map((child: ReactNode, i: number) => {
      if (typeof child !== 'string') return child;
      const kept = keepHyphens(child, `kh${i}`);
      if (!kept) return child;
      changed = true;
      return kept;
    });
    return changed ? { ...props, children: next } : props;
  }
  return props;
}
