import { stripRuby, toReading } from './ruby';

function cleanJapaneseText(raw: string): string {
  return raw
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '')
    .replace(/[。、.,!?！？「」『』（）()]+/g, '')
    .replace(/[～~]/g, '〜');
}

/**
 * Normalizes Japanese user input for flexible self-study checking:
 * - Normalizes full-width/half-width compatibility forms (NFKC) and ASCII case
 * - Strips ruby annotations, spaces (ASCII & full-width)
 * - Strips Japanese/ASCII punctuation (。、.,!?！？「」『』（）())
 * - Normalizes tilde/dash variants
 */
export function normalizeJapaneseAnswer(raw: string): string {
  return cleanJapaneseText(stripRuby(raw));
}

export function normalizeJapaneseReading(raw: string): string {
  return cleanJapaneseText(toReading(raw));
}

export interface CheckAnswerOptions {
  sampleAnswerJp?: string;
  blankBefore?: string;
  blankAfter?: string;
}

export function checkAnswer(
  userInput: string,
  acceptedAnswers?: string[],
  options?: CheckAnswerOptions
): boolean {
  if (!acceptedAnswers || acceptedAnswers.length === 0) return false;
  const normalizedUser = normalizeJapaneseAnswer(userInput);
  if (!normalizedUser) return false;

  const candidates = new Set<string>();
  for (const ans of acceptedAnswers) {
    const norm = normalizeJapaneseAnswer(ans);
    if (norm) candidates.add(norm);
    const reading = normalizeJapaneseReading(ans);
    if (reading) candidates.add(reading);
  }

  if (options?.sampleAnswerJp) {
    const sampleNorm = normalizeJapaneseAnswer(options.sampleAnswerJp);
    if (sampleNorm) candidates.add(sampleNorm);
    const sampleReading = normalizeJapaneseReading(options.sampleAnswerJp);
    if (sampleReading) candidates.add(sampleReading);
  }

  if (candidates.has(normalizedUser)) return true;

  if (options?.blankBefore || options?.blankAfter) {
    const rawAssembled = `${options.blankBefore ?? ''}${userInput}${options.blankAfter ?? ''}`;
    const assembled = normalizeJapaneseAnswer(rawAssembled);
    if (assembled && candidates.has(assembled)) return true;
    const assembledReading = normalizeJapaneseReading(rawAssembled);
    if (assembledReading && candidates.has(assembledReading)) return true;
  }

  return false;
}
