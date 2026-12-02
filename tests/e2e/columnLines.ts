/**
 * Column lines (docs/ARCHITECTURE.md §17): on a desktop, the split between two blocks standing side by
 * side falls on the same vertical line as the split between two blocks above or below them, or on none
 * at all. A split that is a few pixels off another one (a list of 1.7fr beside five tiles) reads as a
 * mistake. `measureColumnLines` runs in the page and lists those near misses. Used by the visual audit
 * (tests/visual/audit.spec.ts) and by the tests of screens that follow the rule.
 */
export function measureColumnLines(): string[] {
  interface Gutter {
    x: number;
    top: number;
    bottom: number;
    owner: Element;
    label: string;
  }
  const main = document.querySelector('main') ?? document.body;
  const label = (el: Element) => {
    const t = (el.getAttribute('aria-label') ?? el.querySelector('h1,h2,h3,[class*="Title"]')?.textContent ?? el.textContent ?? '').trim().replace(/\s+/g, ' ');
    return t.slice(0, 24);
  };
  const scrollY = window.scrollY;
  const gutters: Gutter[] = [];
  for (const el of Array.from(main.querySelectorAll('*'))) {
    const cs = getComputedStyle(el);
    if (cs.display !== 'grid' && cs.display !== 'flex' && cs.display !== 'inline-flex') continue;
    if (cs.display !== 'grid' && cs.flexDirection.startsWith('column')) continue;
    const kids = Array.from(el.children)
      .map((k) => ({ k, r: k.getBoundingClientRect(), s: getComputedStyle(k) }))
      .filter(({ r, s }) => r.width >= 120 && r.height >= 40 && s.position !== 'absolute' && s.position !== 'fixed' && s.display !== 'none');
    if (kids.length < 2) continue;
    // Children of one row: the same top (a wrapped flex or a grid has several rows).
    const rows = new Map<number, typeof kids>();
    for (const kid of kids) {
      const key = Math.round(kid.r.top / 8) * 8;
      rows.set(key, [...(rows.get(key) ?? []), kid]);
    }
    for (const row of rows.values()) {
      row.sort((a, b) => a.r.left - b.r.left);
      for (let i = 0; i + 1 < row.length; i++) {
        const a = row[i]!;
        const b = row[i + 1]!;
        const gap = b.r.left - a.r.right;
        if (gap < 4 || gap > 80) continue;
        gutters.push({
          x: Math.round((a.r.right + b.r.left) / 2),
          top: a.r.top + scrollY,
          bottom: Math.max(a.r.bottom, b.r.bottom) + scrollY,
          owner: el,
          label: `${label(a.k)} | ${label(b.k)}`,
        });
      }
    }
  }
  const found: string[] = [];
  for (let i = 0; i < gutters.length; i++) {
    for (let j = i + 1; j < gutters.length; j++) {
      const a = gutters[i]!;
      const b = gutters[j]!;
      if (a.owner === b.owner || a.owner.contains(b.owner) || b.owner.contains(a.owner)) continue;
      // Stacked, not side by side: one ends before the other starts.
      if (a.bottom > b.top && b.bottom > a.top) continue;
      const d = Math.abs(a.x - b.x);
      if (d >= 3 && d <= 80) found.push(`x=${a.x} [${a.label}] vs x=${b.x} [${b.label}] (${d}px)`);
    }
  }
  return [...new Set(found)].slice(0, 12);
}
