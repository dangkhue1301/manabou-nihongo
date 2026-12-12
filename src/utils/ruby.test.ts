import { describe, expect, it } from 'vitest';
import { parseRuby, stripRuby, toReading } from './ruby';

describe('ruby parser utilities', () => {
  it('returns empty array/string for empty input', () => {
    expect(parseRuby('')).toEqual([]);
    expect(stripRuby('')).toBe('');
    expect(toReading('')).toBe('');
  });

  it('parses standard kanji with furigana', () => {
    const tokens = parseRuby('[山田|やまだ][先生|せんせい]、お[久|ひさ]しぶりです。');
    expect(tokens).toEqual([
      { type: 'ruby', base: '山田', reading: 'やまだ' },
      { type: 'ruby', base: '先生', reading: 'せんせい' },
      { type: 'text', value: '、お' },
      { type: 'ruby', base: '久', reading: 'ひさ' },
      { type: 'text', value: 'しぶりです。' },
    ]);
    expect(stripRuby('[山田|やまだ][先生|せんせい]、お[久|ひさ]しぶりです。')).toBe(
      '山田先生、お久しぶりです。'
    );
    expect(toReading('[山田|やまだ][先生|せんせい]、お[久|ひさ]しぶりです。')).toBe(
      'やまだせんせい、おひさしぶりです。'
    );
  });

  it('safely handles malformed brackets as plain text', () => {
    expect(parseRuby('unclosed [漢字|かんじ')).toEqual([
      { type: 'text', value: 'unclosed ' },
      { type: 'text', value: '[漢字|かんじ' },
    ]);
    expect(parseRuby('[no-pipe] and [|empty] and [empty|]')).toEqual([
      { type: 'text', value: '[no-pipe]' },
      { type: 'text', value: ' and ' },
      { type: 'text', value: '[|empty]' },
      { type: 'text', value: ' and ' },
      { type: 'text', value: '[empty|]' },
    ]);
    expect(stripRuby('nested [[漢|かん]字]')).toBe('nested [[漢|かん]字]');
  });
});
