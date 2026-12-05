/**
 * Strict XSS input sanitizer for optional student display names and form inputs.
 * Never passes user input into innerHTML; strips HTML/script metacharacters.
 */

const DANGEROUS_CHARS_RE = /[<>"'`\\/;&]/g;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizeUserName(raw: string, maxLength = 48): string {
  return raw
    .replace(CONTROL_CHARS_RE, '')
    .replace(DANGEROUS_CHARS_RE, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}
