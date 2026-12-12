import { useCallback, useEffect, useState } from 'react';
import { LESSON_INDEX } from '../data/lessonIndex.generated';
import type { LessonTab } from '../types/lesson';
import type { SectionProgressMetric } from '../utils/progress';

export type FontScale = 'sm' | 'md' | 'lg';

export interface WritingDraft {
  to?: string;
  cc?: string;
  subject?: string;
  body: string;
  bodyParts?: Record<string, string>;
  attend?: 'attend' | 'absent';
  name?: string;
  address?: string;
  outline?: Record<string, string>;
}

export function hasWritingDraftContent(draft: WritingDraft | undefined): boolean {
  if (!draft) return false;
  return Boolean(
    draft.body.trim() ||
    Object.values(draft.bodyParts ?? {}).some((part) => part.trim()) ||
    draft.to?.trim() ||
    draft.cc?.trim() ||
    draft.subject?.trim() ||
    draft.name?.trim() ||
    draft.address?.trim() ||
    draft.attend ||
    Object.values(draft.outline ?? {}).some((part) => part.trim())
  );
}

export type PracticeStatus = 'correct' | 'wrong' | 'attempted';

export type RecordPracticeResult = (
  lessonId: string,
  itemId: string,
  answer: string,
  status: PracticeStatus,
  parts?: string[]
) => void;

export interface PracticeProgressEntry {
  answer: string;
  parts?: string[];
  status: PracticeStatus;
  updatedAt: string;
}

export interface QuizScoreRecord {
  bestScore: number;
  total: number;
  attempts: number;
  lastDate: string;
}

export interface StudyState {
  schemaVersion: number;
  showFurigana: boolean;
  showVietnamese: boolean;
  fontScale: FontScale;
  completedSections: Record<string, LessonTab[]>;
  reopenedSections: Record<string, LessonTab[]>;
  masteredVocabIds: string[];
  writingDrafts: Record<string, WritingDraft>;
  lastLessonId: string;
  lastLessonTab: LessonTab;
  practiceRecords: Record<string, PracticeProgressEntry>;
  readingAnswers: Record<string, string>;
  pendingReadingIds: string[];
  completedReadingQuestionIds: string[];
  vocabQuizScores: Record<string, QuizScoreRecord>;
  practicedSpeakingTaskIds: string[];
  studyDates: string[];
  lessonLastStudiedAt: Record<string, string>;
}

export const STORAGE_KEY = 'manabou_self_study_v1';
const CURRENT_SCHEMA_VERSION = 2;

const VALID_TABS = new Set<LessonTab>([
  'reading',
  'vocab',
  'grammar',
  'review',
  'speaking',
  'writing',
]);

const VALID_FONT_SCALES = new Set<FontScale>(['sm', 'md', 'lg']);
const VALID_PRACTICE_STATUS = new Set<PracticeStatus>([
  'correct',
  'wrong',
  'attempted',
]);
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_STATE: StudyState = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  showFurigana: true,
  showVietnamese: false, // Full Japanese by default; per-sentence VI reveal on demand
  fontScale: 'md',
  completedSections: {},
  reopenedSections: {},
  masteredVocabIds: [],
  writingDrafts: {},
  lastLessonId: 'v3-l01',
  lastLessonTab: 'reading',
  practiceRecords: {},
  readingAnswers: {},
  pendingReadingIds: [],
  completedReadingQuestionIds: [],
  vocabQuizScores: {},
  practicedSpeakingTaskIds: [],
  studyDates: [],
  lessonLastStudiedAt: {},
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(raw.filter((id): id is string => typeof id === 'string' && id.trim().length > 0))
  );
}

function sanitizeSectionMap(
  raw: unknown
): Record<string, LessonTab[]> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, LessonTab[]> = {};
  for (const [lessonId, value] of Object.entries(raw)) {
    if (!Array.isArray(value)) continue;
    const valid = Array.from(
      new Set(
        value.filter(
          (tab): tab is LessonTab =>
            typeof tab === 'string' && VALID_TABS.has(tab as LessonTab)
        )
      )
    );
    result[lessonId] = valid;
  }
  return result;
}

function sanitizeWritingDrafts(raw: unknown): Record<string, WritingDraft> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, WritingDraft> = {};
  for (const [lessonId, value] of Object.entries(raw)) {
    if (!isPlainObject(value)) continue;
    const outlineRaw = value.outline;
    let outline: Record<string, string> | undefined;
    if (isPlainObject(outlineRaw)) {
      outline = {};
      for (const [k, v] of Object.entries(outlineRaw)) {
        if (typeof v === 'string') outline[k] = v;
      }
    }
    const attend =
      value.attend === 'attend' || value.attend === 'absent'
        ? value.attend
        : undefined;
    result[lessonId] = {
      to: typeof value.to === 'string' ? value.to : undefined,
      cc: typeof value.cc === 'string' ? value.cc : undefined,
      subject: typeof value.subject === 'string' ? value.subject : undefined,
      body: typeof value.body === 'string' ? value.body : '',
      ...(isPlainObject(value.bodyParts) ? { bodyParts: sanitizeStringRecord(value.bodyParts) } : {}),
      attend,
      name: typeof value.name === 'string' ? value.name : undefined,
      address: typeof value.address === 'string' ? value.address : undefined,
      outline,
    };
  }
  return result;
}

function sanitizePracticeRecords(
  raw: unknown
): Record<string, PracticeProgressEntry> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, PracticeProgressEntry> = {};
  for (const [itemId, value] of Object.entries(raw)) {
    if (!isPlainObject(value)) continue;
    if (typeof value.answer !== 'string') continue;
    if (
      typeof value.status !== 'string' ||
      !VALID_PRACTICE_STATUS.has(value.status as PracticeStatus)
    ) {
      continue;
    }
    result[itemId] = {
      answer: value.answer,
      ...(Array.isArray(value.parts) && value.parts.every((part) => typeof part === 'string')
        ? { parts: value.parts }
        : {}),
      status: value.status as PracticeStatus,
      updatedAt:
        typeof value.updatedAt === 'string'
          ? value.updatedAt
          : new Date().toISOString(),
    };
  }
  return result;
}

function sanitizeStringRecord(raw: unknown): Record<string, string> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string') {
      result[k] = v;
    }
  }
  return result;
}

function sanitizeQuizScores(raw: unknown): Record<string, QuizScoreRecord> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, QuizScoreRecord> = {};
  for (const [lessonId, value] of Object.entries(raw)) {
    if (!isPlainObject(value)) continue;
    const bestScore =
      typeof value.bestScore === 'number' && Number.isFinite(value.bestScore) && value.bestScore >= 0
        ? Math.floor(value.bestScore)
        : 0;
    const total =
      typeof value.total === 'number' && Number.isFinite(value.total) && value.total > 0
        ? Math.floor(value.total)
        : 0;
    const attempts =
      typeof value.attempts === 'number' && Number.isFinite(value.attempts) && value.attempts > 0
        ? Math.floor(value.attempts)
        : 1;
    if (total === 0) continue;
    result[lessonId] = {
      bestScore: Math.min(bestScore, total),
      total,
      attempts,
      lastDate: isValidDateKey(value.lastDate)
        ? value.lastDate
        : toLocalDateKey(),
    };
  }
  return result;
}

function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

function sanitizeStudyDates(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(new Set(raw.filter(isValidDateKey))).sort();
}

const PROGRESS_ARRAY_KEYS = [
  'masteredVocabIds',
  'pendingReadingIds',
  'completedReadingQuestionIds',
  'practicedSpeakingTaskIds',
  'studyDates',
] as const;

const PROGRESS_OBJECT_KEYS = [
  'completedSections',
  'reopenedSections',
  'writingDrafts',
  'practiceRecords',
  'readingAnswers',
  'vocabQuizScores',
  'lessonLastStudiedAt',
] as const;

function restartReading(state: StudyState, lessonId: string): StudyState {
  const lesson = LESSON_INDEX[lessonId]?.progress;
  if (!lesson) return state;

  const ids = new Set(lesson.readingQuestionIds);
  if (lesson.readingChoice) ids.add(lesson.readingChoice.id);
  // Keep saved text visible as a draft until the learner uses it again.
  return {
    ...state,
    completedReadingQuestionIds: state.completedReadingQuestionIds.filter((id) => !ids.has(id)),
    pendingReadingIds: [...new Set([...state.pendingReadingIds, ...ids])],
    completedSections: {
      ...state.completedSections,
      [lessonId]: (state.completedSections[lessonId] ?? []).filter((tab) => tab !== 'reading'),
    },
    reopenedSections: {
      ...state.reopenedSections,
      [lessonId]: (state.reopenedSections[lessonId] ?? []).filter((tab) => tab !== 'reading'),
    },
  };
}

function sanitizeStudyStateObject(
  parsed: Record<string, unknown>,
  fallbackPrefs?: Pick<StudyState, 'showFurigana' | 'showVietnamese' | 'fontScale'>
): StudyState {
  const storedVersion =
    typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;

  // Migrate v1 -> v2: preserve all progress, switch default to full Japanese (showVietnamese: false)
  const showVietnamese =
    storedVersion >= CURRENT_SCHEMA_VERSION &&
    typeof parsed.showVietnamese === 'boolean'
      ? parsed.showVietnamese
      : (fallbackPrefs?.showVietnamese ?? DEFAULT_STATE.showVietnamese);

  let state: StudyState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    showFurigana:
      typeof parsed.showFurigana === 'boolean'
        ? parsed.showFurigana
        : (fallbackPrefs?.showFurigana ?? DEFAULT_STATE.showFurigana),
    showVietnamese,
    fontScale:
      typeof parsed.fontScale === 'string' &&
      VALID_FONT_SCALES.has(parsed.fontScale as FontScale)
        ? (parsed.fontScale as FontScale)
        : (fallbackPrefs?.fontScale ?? DEFAULT_STATE.fontScale),
    completedSections: sanitizeSectionMap(parsed.completedSections),
    reopenedSections: sanitizeSectionMap(parsed.reopenedSections),
    masteredVocabIds: sanitizeStringArray(parsed.masteredVocabIds),
    writingDrafts: sanitizeWritingDrafts(parsed.writingDrafts),
    lastLessonId:
      typeof parsed.lastLessonId === 'string' && parsed.lastLessonId.trim()
        ? parsed.lastLessonId
        : DEFAULT_STATE.lastLessonId,
    lastLessonTab:
      typeof parsed.lastLessonTab === 'string' &&
      VALID_TABS.has(parsed.lastLessonTab as LessonTab)
        ? (parsed.lastLessonTab as LessonTab)
        : DEFAULT_STATE.lastLessonTab,
    practiceRecords: sanitizePracticeRecords(parsed.practiceRecords),
    readingAnswers: sanitizeStringRecord(parsed.readingAnswers),
    pendingReadingIds: sanitizeStringArray(parsed.pendingReadingIds),
    completedReadingQuestionIds: sanitizeStringArray(
      parsed.completedReadingQuestionIds
    ),
    vocabQuizScores: sanitizeQuizScores(parsed.vocabQuizScores),
    practicedSpeakingTaskIds: sanitizeStringArray(
      parsed.practicedSpeakingTaskIds
    ),
    studyDates: sanitizeStudyDates(parsed.studyDates),
    lessonLastStudiedAt: sanitizeStringRecord(parsed.lessonLastStudiedAt),
  };

  // Earlier versions kept the completed questions when undoing an entire reading section.
  for (const [lessonId, tabs] of Object.entries(state.reopenedSections)) {
    if (tabs.includes('reading')) state = restartReading(state, lessonId);
  }
  return state;
}

export function sanitizeImportedState(
  raw: unknown,
  fallbackPrefs?: Pick<StudyState, 'showFurigana' | 'showVietnamese' | 'fontScale'>
): StudyState | null {
  if (!isPlainObject(raw)) return null;

  let recognizedProgressFields = 0;
  for (const key of PROGRESS_ARRAY_KEYS) {
    if (key in raw) {
      if (!Array.isArray(raw[key])) return null;
      recognizedProgressFields += 1;
    }
  }
  for (const key of PROGRESS_OBJECT_KEYS) {
    if (key in raw) {
      if (!isPlainObject(raw[key])) return null;
      recognizedProgressFields += 1;
    }
  }

  if (recognizedProgressFields === 0) return null;
  return sanitizeStudyStateObject(raw, fallbackPrefs);
}

function loadInitialState(): StudyState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return DEFAULT_STATE;
    return sanitizeStudyStateObject(parsed);
  } catch {
    return DEFAULT_STATE;
  }
}

function withActivity(prev: StudyState, lessonId?: string): Pick<
  StudyState,
  'studyDates' | 'lessonLastStudiedAt'
> {
  const today = toLocalDateKey();
  const studyDates = prev.studyDates.includes(today)
    ? prev.studyDates
    : [...prev.studyDates, today].sort();
  const lessonLastStudiedAt = lessonId
    ? { ...prev.lessonLastStudiedAt, [lessonId]: new Date().toISOString() }
    : prev.lessonLastStudiedAt;
  return { studyDates, lessonLastStudiedAt };
}

export function useStudyStore() {
  const [state, setState] = useState<StudyState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / private browsing storage failures cleanly
    }
  }, [state]);

  const toggleFurigana = useCallback(() => {
    setState((prev) => ({ ...prev, showFurigana: !prev.showFurigana }));
  }, []);

  const toggleVietnamese = useCallback(() => {
    setState((prev) => ({ ...prev, showVietnamese: !prev.showVietnamese }));
  }, []);

  const setFontScale = useCallback((fontScale: FontScale) => {
    setState((prev) => ({ ...prev, fontScale }));
  }, []);

  const setLastLesson = useCallback((lastLessonId: string, lastLessonTab: LessonTab) => {
    setState((prev) => ({ ...prev, lastLessonId, lastLessonTab }));
  }, []);

  const toggleSectionCompleted = useCallback(
    (lessonId: string, section: SectionProgressMetric) => {
      const { tab, isCompleted, done, total } = section;
      const allItemsDone = total > 0 && done >= total;
      if (tab === 'reading') {
        if (isCompleted) setState((prev) => restartReading(prev, lessonId));
        return;
      }

      setState((prev) => {
        const completed = (prev.completedSections[lessonId] ?? []).filter((t) => t !== tab);
        const reopened = (prev.reopenedSections[lessonId] ?? []).filter((t) => t !== tab);
        // Override automatic completion without removing the learner's work.
        if (isCompleted && allItemsDone) reopened.push(tab);
        if (!isCompleted && !allItemsDone) completed.push(tab);
        return {
          ...prev,
          ...(isCompleted ? {} : withActivity(prev, lessonId)),
          completedSections: { ...prev.completedSections, [lessonId]: completed },
          reopenedSections: { ...prev.reopenedSections, [lessonId]: reopened },
        };
      });
    },
    []
  );

  const toggleVocabMastered = useCallback((vocabId: string, lessonId?: string) => {
    setState((prev) => {
      const exists = prev.masteredVocabIds.includes(vocabId);
      return {
        ...prev,
        ...(exists ? {} : withActivity(prev, lessonId)),
        masteredVocabIds: exists
          ? prev.masteredVocabIds.filter((id) => id !== vocabId)
          : [...prev.masteredVocabIds, vocabId],
      };
    });
  }, []);

  const saveWritingDraft = useCallback(
    (lessonId: string, draft: WritingDraft) => {
      setState((prev) => ({
        ...prev,
        ...(hasWritingDraftContent(draft) ? withActivity(prev, lessonId) : {}),
        writingDrafts: {
          ...prev.writingDrafts,
          [lessonId]: draft,
        },
      }));
    },
    []
  );

  const recordPracticeResult = useCallback(
    (
      lessonId: string,
      itemId: string,
      answer: string,
      status: PracticeStatus,
      parts?: string[]
    ) => {
      setState((prev) => {
        const trimmed = answer.trim();
        if (!trimmed && status === 'attempted') {
          const nextRecords = { ...prev.practiceRecords };
          delete nextRecords[itemId];
          return { ...prev, practiceRecords: nextRecords };
        }
        return {
          ...prev,
          ...withActivity(prev, lessonId),
          practiceRecords: {
            ...prev.practiceRecords,
            [itemId]: {
              answer,
              ...(parts ? { parts } : {}),
              status,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const resetPracticeGroup = useCallback((itemIds: string[]) => {
    setState((prev) => {
      const nextRecords = { ...prev.practiceRecords };
      for (const id of itemIds) {
        delete nextRecords[id];
      }
      return { ...prev, practiceRecords: nextRecords };
    });
  }, []);

  const saveReadingAnswer = useCallback(
    (lessonId: string, questionId: string, answer: string) => {
      setState((prev) => {
        const hasText = answer.trim().length > 0;
        const nextAnswers = { ...prev.readingAnswers };
        if (hasText) {
          nextAnswers[questionId] = answer;
        } else {
          delete nextAnswers[questionId];
        }
        return {
          ...prev,
          ...(hasText ? withActivity(prev, lessonId) : {}),
          readingAnswers: nextAnswers,
          pendingReadingIds: prev.pendingReadingIds.filter((id) => id !== questionId),
        };
      });
    },
    []
  );

  const markReadingQuestionReviewed = useCallback(
    (lessonId: string, questionId: string) => {
      setState((prev) => {
        if (prev.completedReadingQuestionIds.includes(questionId)) return prev;
        return {
          ...prev,
          ...withActivity(prev, lessonId),
          pendingReadingIds: prev.pendingReadingIds.filter((id) => id !== questionId),
          completedReadingQuestionIds: [
            ...prev.completedReadingQuestionIds,
            questionId,
          ],
        };
      });
    },
    []
  );

  const recordVocabQuizResult = useCallback(
    (lessonId: string, score: number, total: number) => {
      const safeTotal = Math.floor(total);
      if (!Number.isFinite(safeTotal) || safeTotal <= 0) return;
      setState((prev) => {
        const existing = prev.vocabQuizScores[lessonId];
        const safeScore = Math.max(
          0,
          Math.min(Number.isFinite(score) ? Math.floor(score) : 0, safeTotal)
        );
        const existingRatio =
          existing && existing.total > 0
            ? Math.min(existing.bestScore, existing.total) / existing.total
            : -1;
        const nextRatio = safeScore / safeTotal;
        const shouldReplaceBest =
          !existing ||
          nextRatio > existingRatio ||
          (nextRatio === existingRatio && safeScore >= existing.bestScore);
        const bestScore = shouldReplaceBest
          ? safeScore
          : Math.min(existing.bestScore, existing.total);
        const bestTotal = shouldReplaceBest ? safeTotal : existing.total;

        return {
          ...prev,
          ...withActivity(prev, lessonId),
          vocabQuizScores: {
            ...prev.vocabQuizScores,
            [lessonId]: {
              bestScore: Math.min(bestScore, bestTotal),
              total: bestTotal,
              attempts: (existing?.attempts ?? 0) + 1,
              lastDate: toLocalDateKey(),
            },
          },
        };
      });
    },
    []
  );

  const markSpeakingTaskPracticed = useCallback(
    (lessonId: string, taskKey: string) => {
      setState((prev) => {
        if (prev.practicedSpeakingTaskIds.includes(taskKey)) return prev;
        return {
          ...prev,
          ...withActivity(prev, lessonId),
          practicedSpeakingTaskIds: [...prev.practicedSpeakingTaskIds, taskKey],
        };
      });
    },
    []
  );

  const toggleSpeakingTaskPracticed = useCallback(
    (lessonId: string, taskKey: string) => {
      setState((prev) => {
        const exists = prev.practicedSpeakingTaskIds.includes(taskKey);
        return {
          ...prev,
          ...(exists ? {} : withActivity(prev, lessonId)),
          practicedSpeakingTaskIds: exists
            ? prev.practicedSpeakingTaskIds.filter((k) => k !== taskKey)
            : [...prev.practicedSpeakingTaskIds, taskKey],
        };
      });
    },
    []
  );

  const importProgressState = useCallback((raw: unknown): boolean => {
    if (!sanitizeImportedState(raw)) return false;
    setState((prev) => {
      const sanitized = sanitizeImportedState(raw, {
        showFurigana: prev.showFurigana,
        showVietnamese: prev.showVietnamese,
        fontScale: prev.fontScale,
      });
      return sanitized ?? prev;
    });
    return true;
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      showFurigana: prev.showFurigana,
      showVietnamese: prev.showVietnamese,
      fontScale: prev.fontScale,
    }));
  }, []);

  return {
    state,
    toggleFurigana,
    toggleVietnamese,
    setFontScale,
    setLastLesson,
    toggleSectionCompleted,
    toggleVocabMastered,
    saveWritingDraft,
    recordPracticeResult,
    resetPracticeGroup,
    saveReadingAnswer,
    markReadingQuestionReviewed,
    recordVocabQuizResult,
    markSpeakingTaskPracticed,
    toggleSpeakingTaskPracticed,
    importProgressState,
    resetAllProgress,
  };
}
