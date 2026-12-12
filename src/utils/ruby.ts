export type RubyToken =
  | { type: 'text'; value: string }
  | { type: 'ruby'; base: string; reading: string };

/**
 * Parses inline furigana notation `[漢字|かんじ]` into structured tokens.
 * Unmatched brackets or malformed segments fall back safely to plain text.
 */
export function parseRuby(input: string): RubyToken[] {
  if (!input) return [];

  const tokens: RubyToken[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    const openIdx = input.indexOf('[', cursor);
    if (openIdx === -1) {
      tokens.push({ type: 'text', value: input.slice(cursor) });
      break;
    }

    if (openIdx > cursor) {
      tokens.push({ type: 'text', value: input.slice(cursor, openIdx) });
    }

    const closeIdx = input.indexOf(']', openIdx + 1);
    if (closeIdx === -1) {
      tokens.push({ type: 'text', value: input.slice(openIdx) });
      break;
    }

    const inner = input.slice(openIdx + 1, closeIdx);
    const pipeIdx = inner.indexOf('|');

    if (pipeIdx <= 0 || pipeIdx === inner.length - 1 || inner.includes('[')) {
      tokens.push({ type: 'text', value: input.slice(openIdx, closeIdx + 1) });
    } else {
      const base = inner.slice(0, pipeIdx);
      const reading = inner.slice(pipeIdx + 1);
      tokens.push({ type: 'ruby', base, reading });
    }

    cursor = closeIdx + 1;
  }

  return tokens;
}

/**
 * Removes ruby annotations, leaving plain Japanese text (kanji/kana).
 */
export function stripRuby(input: string): string {
  return parseRuby(input)
    .map((token) => (token.type === 'ruby' ? token.base : token.value))
    .join('');
}

/**
 * Converts ruby-annotated text into its hiragana/reading form.
 */
export function toReading(input: string): string {
  return parseRuby(input)
    .map((token) => (token.type === 'ruby' ? token.reading : token.value))
    .join('');
}
