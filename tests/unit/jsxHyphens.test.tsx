import { cleanup, render } from '@testing-library/react';
import { Fragment } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { jsx, jsxs } from '../../src/jsx/jsx-runtime';
import { keepHyphens, MAX_KEPT, withKeptHyphens } from '../../src/jsx/keepHyphens';

afterEach(cleanup);

// The app's own JSX runtime (src/jsx): every text element keeps a hyphenated word whole.
describe('hyphenated words in every text', () => {
  const kept = (container: HTMLElement) => [...container.querySelectorAll('p span span')].map((s) => s.textContent);

  it('keeps a hyphenated word whole in a paragraph, the text unchanged', () => {
    const text = 'Primești o notificare când Service-Hub ajunge în județul Brașov';
    const { container } = render(jsx('p', { children: text }));
    expect(container.textContent).toBe(text);
    expect(kept(container)).toEqual(['Service-Hub']);
    // One element around the text, so a flex row sees one item.
    expect(container.querySelectorAll('p > span')).toHaveLength(1);
  });

  it('keeps each word in text among other elements', () => {
    const { container } = render(
      jsxs('p', { children: ['Service-uri s-a ', jsx('b', { children: 'bold' }), ' și Auto-test.'] }),
    );
    expect(container.textContent).toBe('Service-uri s-a bold și Auto-test.');
    expect(kept(container)).toEqual(['Service-uri', 's-a', 'Auto-test.']);
  });

  it('leaves text without a hyphenated word, and any other hyphen, as it is', () => {
    expect(keepHyphens('Preț – 80 lei, 9-18, -5 °C')).toBeNull();
    const { container } = render(jsx('p', { children: 'Fără cratimă' }));
    expect(container.querySelector('span')).toBeNull();
  });

  it('leaves alone what must stay plain text', () => {
    const props = { children: 'Service-Hub' };
    for (const type of ['option', 'textarea', 'title', 'script', 'style', 'text', 'tspan']) {
      expect(withKeptHyphens(type, props)).toBe(props);
    }
    const { container } = render(jsx('select', { children: jsx('option', { children: 'Service-Hub' }) }));
    expect(container.querySelector('option')?.children).toHaveLength(0);
  });

  it('keeps a hyphenated word whole in the text of a fragment', () => {
    const { container } = render(jsx('p', { children: jsx(Fragment, { children: 'Scrie-ne la Service-Hub' }) }));
    expect(container.textContent).toBe('Scrie-ne la Service-Hub');
    expect(kept(container)).toEqual(['Scrie-ne', 'Service-Hub']);
  });

  it('does not push a long word (an address, a link) wider than the screen', () => {
    const link = 'deploy-preview-164--service-hubapp.netlify.app';
    expect(link.length).toBeGreaterThan(MAX_KEPT);
    expect(keepHyphens(link)).toBeNull();
    expect(keepHyphens(`Vezi ${link} acum`)).toBeNull();
  });

  it('takes a text that is not a string or a component as it came', () => {
    const props = { children: 12 };
    expect(withKeptHyphens('p', props)).toBe(props);
    expect(withKeptHyphens(() => null, { children: 'Service-Hub' })).toEqual({ children: 'Service-Hub' });
  });
});
