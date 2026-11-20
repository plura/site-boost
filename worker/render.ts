/* Fills an e-mail template compiled from emails/*.mjml. */

/** Template values; a missing or empty value removes its {{#key}} block. */
export type Vars = Record<string, string | undefined>;

/**
 * Escapes text for HTML (element content and quoted attributes).
 * @param value Raw text.
 * @returns Escaped text.
 */
export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Renders a template: {{#key}}...{{/key}} kept only when key is set, {{^key}}...{{/key}} only when it is not,
 * {{{key}}} inserted as is, {{key}} escaped.
 * @param template Compiled HTML.
 * @param vars Values.
 * @returns The finished HTML.
 */
export function render(template: string, vars: Vars): string {
  return template
    .replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, kind: string, key: string, inner: string) =>
      Boolean(vars[key]) === (kind === '#') ? inner : '')
    .replace(/\{\{\{(\w+)\}\}\}/g, (_, key: string) => vars[key] ?? '')
    .replace(/\{\{(\w+)\}\}/g, (_, key: string) => escapeHtml(vars[key] ?? ''));
}
