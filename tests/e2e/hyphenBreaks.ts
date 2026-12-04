/**
 * A word with a hyphen between letters („Service-Hub”, „service-uri”) never breaks at the hyphen
 * (Eduard, 30 Oct and 4 Dec 2026; src/jsx). `measureHyphenBreaks` runs in the page and lists every such
 * word whose hyphen ends a line while the rest of the word starts the next one. Words longer than
 * `maxKept` (a link, an address) are left to break. Used by the visual audit and by tests/e2e/hyphens.spec.ts.
 */
export function measureHyphenBreaks(): string[] {
  const maxKept = 28; // MAX_KEPT of src/jsx/keepHyphens.ts (this runs in the page, without imports)
  const found: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const word = /\S*\p{L}-\p{L}\S*/gu;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    if (!text.includes('-')) continue;
    const parent = node.parentElement;
    if (!parent || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA|TITLE)$/.test(parent.tagName)) continue;
    const style = getComputedStyle(parent);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    for (const match of text.matchAll(word)) {
      if (match[0].length > maxKept) continue;
      const start = match.index ?? 0;
      const hyphen = start + match[0].indexOf('-');
      const range = document.createRange();
      range.setStart(node, hyphen);
      range.setEnd(node, hyphen + 1);
      const before = range.getClientRects()[0];
      range.setStart(node, hyphen + 1);
      range.setEnd(node, hyphen + 2);
      const after = range.getClientRects()[0];
      if (!before || !after || before.width === 0 || after.width === 0) continue;
      // Another line: the next letter starts below the hyphen's line.
      if (after.top - before.top > before.height / 2) found.push(match[0]);
    }
  }
  return [...new Set(found)];
}
