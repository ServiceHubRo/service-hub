import { Fragment, jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';
import { withKeptHyphens } from './keepHyphens';

/** The development twin of jsx-runtime.ts (see there). */
export { Fragment };
export type { JSX } from 'react/jsx-dev-runtime';

export const jsxDEV: typeof reactJsxDEV = (type, props, key, isStatic, source, self) =>
  reactJsxDEV(type, withKeptHyphens(type, props), key, isStatic, source, self);
