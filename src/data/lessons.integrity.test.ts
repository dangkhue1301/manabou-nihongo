import { beforeAll, describe, expect, it } from 'vitest';
import { CATALOG_LESSONS, VOLUMES } from './catalog';
import { loadLessonDetail } from './lessons';
import { LESSON_INDEX } from './lessonIndex.generated';
import { indexLesson } from './lessonSummary';
import type { LessonDetail } from '../types/lesson';
import { grammarTagToReading } from '../components/HomeView';
import { evaluateWritingChecklist } from '../utils/progress';
import { parseRuby, stripRuby } from '../utils/ruby';

const PUBLIC_IMAGE_FILES = import.meta.glob('../../public/images/**/*.webp');
const VIETNAMESE_DIACRITIC_RE =
  /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;
const KANJI_RE = /[\u4e00-\u9faf\u3400-\u4dbf]/;
const lessonDetails: Record<string, LessonDetail> = {};

beforeAll(async () => {
  const details = await Promise.all(
    CATALOG_LESSONS.filter((lesson) => lesson.available).map(({ id }) => loadLessonDetail(id))
  );
  for (const detail of details) lessonDetails[detail.id] = detail;
});

const getLessonDetail = (id: string) => lessonDetails[id];

const VI_FIELD_KEYS = new Set([
  'titleVi',
  'goalVi',
  'commThemeVi',
  'subtitleVi',
  'subjectVi',
  'salutationVi',
  'captionVi',
  'vi',
  'meaningVi',
  'note',
  'pos',
  'patternVi',
  'explanationVi',
  'nuanceVi',
  'instructionVi',
  'contextVi',
  'promptVi',
  'sampleAnswerVi',
  'reviewTopicVi',
  'usageTitleVi',
  'labelVi',
  'adviceTitleVi',
  'adviceRuleVi',
  'stepVi',
  'exampleVi',
  'descriptionVi',
  'situationVi',
  'questionVi',
  'sampleVi',
  'hours',
  'lessonRange',
]);

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

function collectNonViStrings(
  value: unknown,
  path = 'root'
): { path: string; value: string }[] {
  if (typeof value === 'string') return [{ path, value }];
  if (Array.isArray(value)) {
    return value.flatMap((v, idx) => collectNonViStrings(v, `${path}[${idx}]`));
  }
  if (value && typeof value === 'object') {
    const entries: { path: string; value: string }[] = [];
    for (const [k, v] of Object.entries(value)) {
      if (VI_FIELD_KEYS.has(k)) continue;
      // Writing checklist `label` is the Vietnamese description paired with `labelJp`
      if (k === 'label' && path.includes('.checklist[')) continue;
      entries.push(...collectNonViStrings(v, `${path}.${k}`));
    }
    return entries;
  }
  return [];
}

describe('Manabou curriculum data integrity', () => {
  it('contains 40 catalog lessons split across Vol. 3 (1-20) and Vol. 4 (21-40)', () => {
    expect(CATALOG_LESSONS).toHaveLength(40);
    const vol3 = CATALOG_LESSONS.filter((l) => l.volume === 'vol3');
    const vol4 = CATALOG_LESSONS.filter((l) => l.volume === 'vol4');
    expect(vol3).toHaveLength(20);
    expect(vol4).toHaveLength(20);
    expect(vol3[0].lessonNumber).toBe(1);
    expect(vol3[19].lessonNumber).toBe(20);
    expect(vol4[0].lessonNumber).toBe(21);
    expect(vol4[19].lessonNumber).toBe(40);
  });

  it('opens all 40 lessons with six populated sections and an up-to-date index', () => {
    const available = CATALOG_LESSONS.filter((l) => l.available);
    expect(available).toHaveLength(40);
    expect(Object.keys(LESSON_INDEX).sort()).toEqual(available.map(({ id }) => id).sort());

    const seenVocabIds = new Set<string>();
    for (const item of available) {
      const detail = getLessonDetail(item.id);
      expect(detail).toBeDefined();
      if (!detail) continue;
      expect(LESSON_INDEX[item.id]).toEqual(JSON.parse(JSON.stringify(indexLesson(detail))));

      const generated = detail.contentReview === 'machine';
      expect(detail.reading.questions.length, detail.id).toBeGreaterThan(0);
      for (const question of detail.reading.questions) {
        expect(question.sampleAnswerJp.trim(), detail.id).not.toBe('');
      }
      const choice = detail.reading.summaryMcq;
      if (item.volume === 'vol4') {
        expect(choice?.choices, detail.id).toHaveLength(3);
        expect(choice?.choices.map(({ id }) => id), detail.id).toContain(choice?.correctChoiceId);
        expect(detail.speaking.additionalDialogues?.[0]?.lines.length).toBeGreaterThan(0);
        expect(detail.speaking.presentation?.items.length).toBeGreaterThan(0);
      }
      expect(detail.vocabulary.length, detail.id).toBeGreaterThanOrEqual(generated ? 10 : 15);
      expect(detail.grammarPoints.length, detail.id).toBeGreaterThanOrEqual(2);
      expect(detail.grammarPoints.flatMap(({ practices }) => practices).length, detail.id).toBeGreaterThan(0);
      expect(detail.review.flowSteps.length + (detail.review.extraNote?.items?.length ?? 0), detail.id).toBeGreaterThanOrEqual(2);
      expect(detail.review.practices.length, detail.id).toBeGreaterThanOrEqual(generated ? 2 : 3);
      expect(detail.speaking.dialogue.length, detail.id).toBeGreaterThanOrEqual(8);
      expect(detail.speaking.tasks.length, detail.id).toBeGreaterThanOrEqual(generated ? 1 : 2);
      expect(detail.writing.checklist.length, detail.id).toBeGreaterThanOrEqual(generated ? 1 : 3);
      expect(detail.writing.promptJp.trim(), detail.id).not.toBe('');
      expect(detail.writing.sampleJp.trim().length, detail.id).toBeGreaterThan(20);

      for (const vocab of detail.vocabulary) {
        expect(seenVocabIds.has(vocab.id)).toBe(false);
        seenVocabIds.add(vocab.id);
      }

      // Verify speaking templates resolve cleanly without leftover placeholders or conjugation hints
      for (const task of detail.speaking.tasks) {
        for (const line of detail.speaking.dialogue) {
          if (!line.templateJp) continue;
          const resolved = line.templateJp.replace(
            /\{\{([a-e])\}\}/g,
            (_, k: 'a' | 'b' | 'c' | 'd' | 'e') => {
              const rep = task.replacements[k];
              return rep?.spokenJp ?? rep?.jp ?? detail.speaking.originalSlots[k] ?? '';
            }
          );
          expect(resolved).not.toMatch(/\{\{[a-e]\}\}/);
          expect(resolved).not.toContain('（な）');
          expect(resolved).not.toContain('（[早|はや]く');
        }
      }
    }

    // Verify Vol. 3 Lesson 12 TOC grammar tags match textbook p.10
    const l12 = CATALOG_LESSONS.find((l) => l.id === 'v3-l12');
    expect(l12?.grammarTags).not.toContain('〜に対して');
    expect(l12?.grammarTags).toContain('〜と思います');
  });

  it('has zero malformed ruby brackets across catalog and lessons', () => {
    const allTexts = [
      ...collectStrings(CATALOG_LESSONS),
      ...collectStrings(lessonDetails),
    ];

    for (const text of allTexts) {
      // Every '[' must close with ']' and contain a single '|'
      const matches = text.match(/\[[^\]]*$/g);
      expect(matches, `Unclosed ruby bracket in: ${text}`).toBeNull();

      const bracketSegments = text.match(/\[[^\]]+\]/g) ?? [];
      for (const seg of bracketSegments) {
        // Allow plain English label like [tên] or [Vắng mặt] in Vietnamese text
        if (seg.includes('|')) {
          const inner = seg.slice(1, -1);
          const parts = inner.split('|');
          expect(parts, `Malformed ruby segment ${seg}`).toHaveLength(2);
          expect(parts[0].length, `Empty base in ${seg}`).toBeGreaterThan(0);
          expect(parts[1].length, `Empty reading in ${seg}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('has valid textbook illustration files on disk and complete sentence/Japanese metadata', () => {
    const existingKeys = new Set(Object.keys(PUBLIC_IMAGE_FILES));
    const referencedImages: string[] = [];

    for (const vol of Object.values(VOLUMES)) {
      referencedImages.push(vol.coverImage);
    }

    for (const cat of CATALOG_LESSONS) {
      if (cat.previewImage) referencedImages.push(cat.previewImage);
      if (!cat.available) continue;

      const detail = getLessonDetail(cat.id);
      expect(detail).toBeDefined();
      if (!detail) continue;

      if (detail.reading.illustration) {
        referencedImages.push(detail.reading.illustration.src);
      }
      for (const illustration of detail.reading.additionalIllustrations ?? []) {
        referencedImages.push(illustration.src);
      }
      for (const gp of detail.grammarPoints) {
        if (gp.illustration) referencedImages.push(gp.illustration.src);
        // Formulas must not leak Vietnamese instructions in full-Japanese mode
        for (const sub of gp.subPatterns) {
          expect(sub.formula).not.toMatch(/bỏ|thể thường/i);
        }
      }
      if (detail.speaking.illustration) {
        referencedImages.push(detail.speaking.illustration.src);
      }
      if (detail.writing.illustration) {
        referencedImages.push(detail.writing.illustration.src);
      }

      // Email/letter paragraphs must provide 1-to-1 sentence breakdowns matching paragraph text
      if (detail.reading.paragraphs) {
        for (const para of detail.reading.paragraphs) {
          expect(para.sentences?.length).toBeGreaterThanOrEqual(1);
          const joinedJp = para.sentences!.map((s) => s.jp).join('');
          expect(joinedJp).toBe(para.jp);
          for (const s of para.sentences!) {
            expect(s.vi.trim().length).toBeGreaterThan(0);
          }
        }
      }

      // Every writing checklist item must have Japanese label for full-JP mode
      for (const item of detail.writing.checklist) {
        expect(item.labelJp?.trim().length).toBeGreaterThan(0);
      }
    }

    expect(referencedImages.length).toBeGreaterThanOrEqual(12);
    for (const relSrc of referencedImages) {
      const normalized = relSrc.replace(/^\.\//, '');
      const globKey = `../../public/${normalized}`;
      expect(existingKeys.has(globKey), `Missing image asset: ${globKey}`).toBe(true);
    }
  });

  it('guards all Japanese/non-VI data fields against Vietnamese diacritic leaks and enforces textbook accuracy', () => {
    const nonViEntries = [
      ...collectNonViStrings(VOLUMES, 'VOLUMES'),
      ...collectNonViStrings(CATALOG_LESSONS, 'CATALOG_LESSONS'),
      ...collectNonViStrings(lessonDetails, 'lessons'),
    ];

    for (const entry of nonViEntries) {
      expect(
        VIETNAMESE_DIACRITIC_RE.test(entry.value),
        `Vietnamese text leaked into JP field ${entry.path}: "${entry.value}"`
      ).toBe(false);
    }

    // H1: Lesson 1 open ところです drills use Group-1-safe blankAfter and pure JP promptJp
    const l1 = getLessonDetail('v3-l01')!;
    const l1Items = l1.grammarPoints[0].practices[0].items;
    for (const id of ['l1-g1-p1-3', 'l1-g1-p1-4', 'l1-g1-p1-5']) {
      const item = l1Items.find((i) => i.id === id);
      expect(item).toBeDefined();
      expect(item?.blankAfter).toBe('ところです。');
      expect(item?.promptVi?.trim().length).toBeGreaterThan(0);
    }

    // H4: Lesson 4 postcard recipient must not combine double honorifics (先生 + 様)
    const l4 = getLessonDetail('v3-l04')!;
    expect(l4.writing.postcardMeta?.recipientName).toBe('山田 先生');
    expect(l4.writing.postcardMeta?.recipientName).not.toMatch(/先生.*様|様.*先生/);

    // L2: Lesson 2 p.22 underline aligns with 学校をサボっています
    const l2 = getLessonDetail('v3-l02')!;
    const l2Item2 = l2.grammarPoints[0].practices[0].items.find(
      (i) => i.id === 'l2-g1-p1-2'
    );
    const underlinedPart = l2Item2?.promptParts?.find((p) => p.underlined);
    expect(stripRuby(underlinedPart?.text ?? '')).toBe('学校をサボっています');

    // L2: Lesson 3 Speaking tasks use polite humble いただいた in spoken dialogue
    const l3 = getLessonDetail('v3-l03')!;
    expect(stripRuby(l3.speaking.tasks[0].replacements.b?.spokenJp ?? '')).toContain(
      '教えていただいた'
    );
    expect(stripRuby(l3.speaking.tasks[1].replacements.b?.spokenJp ?? '')).toContain(
      '紹介していただいた'
    );

    // M1 & L1: Every lesson's writing sample has furigana & passes 100% of its checklist;
    // Lesson 2 c1 does not overlap with bare から/ので
    const l2C1 = l2.writing.checklist.find((c) => c.id === 'c1');
    expect(l2C1?.keywords).not.toContain('から');
    expect(l2C1?.keywords).not.toContain('ので');

    for (const detail of Object.values(lessonDetails)) {
      expect(detail.writing.sampleJp).toContain('[');
      expect(detail.writing.sampleJp).toContain('|');

      const samplePlain = stripRuby(detail.writing.sampleJp);
      const evalRes = evaluateWritingChecklist(detail.writing, {
        body: samplePlain,
        attend: detail.writing.format === 'postcard' ? 'absent' : undefined,
      });
      expect(
        evalRes.done,
        `${detail.id} sample essay must satisfy all checklist items`
      ).toBe(evalRes.total);

      // Every blankBefore/blankAfter, choice, hint, and checklist labelJp containing kanji should carry furigana
      const assertNoBareKanji = (label: string, text?: string) => {
        if (!text) return;
        const bareTokens = parseRuby(text).filter(
          (t) => t.type === 'text' && KANJI_RE.test(t.value)
        );
        expect(
          bareTokens,
          `Missing furigana in ${label}: "${text}"`
        ).toHaveLength(0);
      };

      if (!detail.contentReview) {
        assertNoBareKanji(`${detail.id} writing.sampleJp`, detail.writing.sampleJp);
      }
      for (const c of detail.writing.checklist) {
        assertNoBareKanji(`${detail.id} checklist.${c.id}.labelJp`, c.labelJp);
      }

      const allPracticeItems = [
        ...detail.grammarPoints.flatMap((g) => g.practices.flatMap((p) => p.items)),
        ...detail.review.practices.flatMap((p) => p.items),
      ];
      for (const item of allPracticeItems) {
        assertNoBareKanji(`${item.id}.blankBefore`, item.blankBefore);
        assertNoBareKanji(`${item.id}.blankAfter`, item.blankAfter);
        assertNoBareKanji(`${item.id}.hint`, item.hint);
        for (const [idx, ch] of (item.choices ?? []).entries()) {
          assertNoBareKanji(`${item.id}.choices[${idx}]`, ch);
        }
      }
    }

    // L4: Every catalog grammarTag across all 40 lessons must convert cleanly to kana for hiragana search
    for (const cat of CATALOG_LESSONS) {
      for (const tag of cat.grammarTags) {
        const reading = grammarTagToReading(tag);
        expect(
          KANJI_RE.test(reading),
          `Unmapped kanji in catalog grammarTag (${cat.id}): "${tag}" -> "${reading}"`
        ).toBe(false);
      }
    }
  });
});
