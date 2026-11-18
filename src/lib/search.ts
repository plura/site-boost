/* Search normalisation, shared by the build (index) and the browser (query) so both sides match the same way. */

/**
 * Lower-case, accent-free words of any text, nested lists included.
 * @param parts Strings, or lists of them, in any nesting; empty values are skipped.
 * @returns The words, unique, joined by single spaces.
 */
export function searchWords(...parts: unknown[]): string {
  /* a markdown link keeps its label; its address is not searchable text */
  const text = parts.flat(Infinity).filter(p => typeof p === 'string').join(' ').replace(/\]\([^)]*\)/g, ']');
  return [...new Set(wordsOf(text))].join(' ');
}

/**
 * Splits text into lower-case, accent-free words.
 * @param text Any text.
 * @returns Words (letters and digits).
 */
export function wordsOf(text: string): string[] {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}
