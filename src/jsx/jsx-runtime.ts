import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import { withKeptHyphens } from './keepHyphens';

/**
 * React's JSX runtime with one addition (Eduard, 4 Dec 2026): a word with a hyphen between letters
 * („Service-Hub”, „service-uri”, „s-a”) never breaks at the hyphen, in any text of the app. Every
 * element goes through here, so no screen has to remember to ask for it (docs/ARCHITECTURE.md §17).
 * The build uses it through `jsxImportSource` (vite.config.ts, tsconfig.app.json); the unit tests keep
 * React's own.
 */
export { Fragment };
export type { JSX } from 'react/jsx-runtime';

export const jsx: typeof reactJsx = (type, props, key) => reactJsx(type, withKeptHyphens(type, props), key);
export const jsxs: typeof reactJsxs = (type, props, key) => reactJsxs(type, withKeptHyphens(type, props), key);
