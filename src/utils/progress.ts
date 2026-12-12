import { CATALOG_LESSONS } from '../data/catalog';
import { LESSON_INDEX } from '../data/lessonIndex.generated';
import { summarizeLesson } from '../data/lessonSummary';
import type { LessonSummary, ProgressItem } from '../data/lessonSummary';
import type {
  QuizScoreRecord,
  StudyState,
  WritingDraft,
} from '../hooks/useStudyStore';
import { hasWritingDraftContent, toLocalDateKey } from '../hooks/useStudyStore';
import type {
  LessonDetail,
  LessonTab,
  WritingSection,
} from '../types/lesson';

export interface WritingChecklistEval {
  done: number;
  total: number;
  matchedIds: Set<string>;
}

export interface SectionProgressMetric {
  tab: LessonTab;
  done: number;
  total: number;
  ratio: number; // 0..1
  markedCompleted: boolean;
  isCompleted: boolean;
  isReopened: boolean;
}

export interface LessonProgressSummary {
  lessonId: string;
  completedTabs: LessonTab[];
  sections: Record<LessonTab, SectionProgressMetric>;
  vocabMastered: number;
  vocabTotal: number;
  practiceCorrect: number;
  practiceDeterministicTotal: number;
  practiceCompleted: number; // deterministic correct + open attempted
  practiceTotal: number;
  completedReadingQuestionIds: string[];
  readingSummaryAnswer?: string;
  readingDone: number;
  readingTotal: number;
  speakingDone: number;
  speakingTotal: number;
  writingDone: number;
  writingTotal: number;
  quizBest?: QuizScoreRecord;
  overallPercent: number; // 0..100
  hasStudyActivity: boolean;
  lastStudiedAt?: string;
}

export interface StudyStreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  studiedToday: boolean;
  last14Days: {
    date: string;
    dayNum: string;
    weekdayJp: string;
    studied: boolean;
    isToday: boolean;
  }[];
}

export interface OverallProgressSummary {
  lessonsAvailable: number;
  lessonsCompleted: number;
  completedTabsTotal: number;
  maxTabsTotal: number;
  vocabMasteredTotal: number;
  vocabTotal: number;
  practiceCorrectTotal: number;
  practiceDeterministicTotal: number;
  practiceCompletedTotal: number;
  practiceTotal: number;
  overallPercent: number;
  perLesson: Record<string, LessonProgressSummary>;
  streak: StudyStreakSummary;
}

const WEEKDAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];
const LESSON_TAB_ORDER: LessonTab[] = [
  'reading',
  'vocab',
  'grammar',
  'review',
  'speaking',
  'writing',
];

export function getSpeakingTaskKey(lessonId: string, taskId: string): string {
  return `${lessonId}::${taskId}`;
}

export function evaluateWritingChecklist(
  writing: Pick<WritingSection, 'checklist'>,
  draft?: WritingDraft
): WritingChecklistEval {
  // Evaluate strictly against the written composition (subject + body), not outline scratchpad notes
  const body = [
    draft?.body ?? '',
    ...Object.values(draft?.bodyParts ?? {}),
  ].join(' ');
  const combinedText = [draft?.subject ?? '', body].join(' ');

  const matchedIds = new Set<string>();
  for (const item of writing.checklist) {
    const attendOk =
      !item.requireAttend || draft?.attend === item.requireAttend;
    const keywordOk =
      item.keywords.length === 0 ||
      item.keywords.some((kw) => combinedText.includes(kw));
    if (attendOk && keywordOk && (!item.requireBody || body.trim())) {
      matchedIds.add(item.id);
    }
  }
  return {
    done: matchedIds.size,
    total: writing.checklist.length,
    matchedIds,
  };
}

function isPracticeItemCompleted(
  item: ProgressItem,
  state: StudyState
): { completed: boolean; correct: boolean; isDeterministic: boolean } {
  const hasDeterministic = item.deterministic;
  const rec = state.practiceRecords[item.id];
  if (!rec) {
    return { completed: false, correct: false, isDeterministic: hasDeterministic };
  }
  if (hasDeterministic) {
    const isCorrect = rec.status === 'correct';
    return {
      completed: isCorrect,
      correct: isCorrect,
      isDeterministic: true,
    };
  }
  const hasAnswer = item.blanks !== undefined
    ? rec.parts?.length === item.blanks && rec.parts.every((part) => part.trim())
    : rec.answer.trim().length > 0;
  return { completed: hasAnswer, correct: false, isDeterministic: false };
}

function summarizePracticeItems(items: ProgressItem[], state: StudyState) {
  let completed = 0;
  let correct = 0;
  let deterministicTotal = 0;
  for (const item of items) {
    const res = isPracticeItemCompleted(item, state);
    if (res.completed) completed += 1;
    if (res.correct) correct += 1;
    if (res.isDeterministic) deterministicTotal += 1;
  }
  return { completed, correct, deterministicTotal, total: items.length };
}

export function computeLessonProgress(
  detail: LessonDetail,
  state: StudyState
): LessonProgressSummary {
  return computeProgressFromSummary(detail.id, summarizeLesson(detail), state);
}

function computeProgressFromSummary(
  lessonId: string,
  lesson: LessonSummary,
  state: StudyState
): LessonProgressSummary {
  const manualCompletedTabs = state.completedSections[lessonId] ?? [];
  const reopenedTabs = state.reopenedSections[lessonId] ?? [];

  // 1. Reading
  const { readingChoice } = lesson;
  const currentAnswer = (id: string) =>
    state.pendingReadingIds.includes(id) ? undefined : state.readingAnswers[id];
  const completedReadingQuestionIds = lesson.readingQuestionIds.filter(
    (id) => state.completedReadingQuestionIds.includes(id) || Boolean(currentAnswer(id)?.trim())
  );
  const summaryAnswer = readingChoice && currentAnswer(readingChoice.id);
  const summaryDone = readingChoice?.correctChoiceId
    ? summaryAnswer === readingChoice.correctChoiceId
    : Boolean(summaryAnswer?.trim());
  const readingTotal = lesson.readingQuestionIds.length + Number(Boolean(readingChoice));
  const readingDone = completedReadingQuestionIds.length + Number(summaryDone);

  // 2. Vocab
  const vocabTotal = lesson.vocabularyIds.length;
  const vocabMastered = lesson.vocabularyIds.filter((id) =>
    state.masteredVocabIds.includes(id)
  ).length;

  // 3. Grammar practices
  const grammarStats = summarizePracticeItems(lesson.grammarItems, state);

  // 4. Review practices
  const reviewStats = summarizePracticeItems(lesson.reviewItems, state);

  // 5. Speaking scenarios (original + each task)
  const speakingTaskKeys = lesson.speakingTaskIds.map((id) => getSpeakingTaskKey(lessonId, id));
  const speakingTotal = speakingTaskKeys.length;
  const speakingDone = speakingTaskKeys.filter((k) =>
    state.practicedSpeakingTaskIds.includes(k)
  ).length;

  // 6. Writing checklist
  const draft = state.writingDrafts[lessonId];
  const writingEval = evaluateWritingChecklist(
    { checklist: lesson.writingChecklist },
    draft
  );

  const buildMetric = (
    tab: LessonTab,
    done: number,
    total: number
  ): SectionProgressMetric => {
    // Older saves allowed marking reading complete before all questions were reviewed.
    const markedCompleted = tab !== 'reading' && manualCompletedTabs.includes(tab);
    const autoRatio = total > 0 ? Math.min(1, done / total) : 0;
    // Keep this section out of the completion total until the learner confirms it again.
    const isReopened = reopenedTabs.includes(tab);
    const isCompleted = !isReopened && (markedCompleted || autoRatio === 1);
    return {
      tab,
      done,
      total,
      ratio: isReopened ? 0 : isCompleted ? 1 : autoRatio,
      markedCompleted,
      isCompleted,
      isReopened,
    };
  };

  const sections: Record<LessonTab, SectionProgressMetric> = {
    reading: buildMetric('reading', readingDone, readingTotal),
    vocab: buildMetric('vocab', vocabMastered, vocabTotal),
    grammar: buildMetric('grammar', grammarStats.completed, grammarStats.total),
    review: buildMetric('review', reviewStats.completed, reviewStats.total),
    speaking: buildMetric('speaking', speakingDone, speakingTotal),
    writing: buildMetric('writing', writingEval.done, writingEval.total),
  };

  const completedTabs = LESSON_TAB_ORDER.filter((t) => sections[t].isCompleted);
  const tabValues = Object.values(sections);
  const avgRatio =
    tabValues.reduce((sum, s) => sum + s.ratio, 0) / tabValues.length;
  const allCompleted = completedTabs.length === tabValues.length;
  const hasAnyProgress = avgRatio > 0 || completedTabs.length > 0;
  const overallPercent = allCompleted
    ? 100
    : hasAnyProgress
      ? Math.min(99, Math.max(1, Math.round(avgRatio * 100)))
      : 0;
  const lastStudiedAt = state.lessonLastStudiedAt[lessonId];
  const quizBest = state.vocabQuizScores[lessonId];
  // Older backups may contain attempts or drafts without a last-studied timestamp.
  const hasStudyActivity = hasAnyProgress || Boolean(
    lastStudiedAt ||
    manualCompletedTabs.includes('reading') ||
    reopenedTabs.length > 0 ||
    quizBest ||
    hasWritingDraftContent(draft) ||
    lesson.readingQuestionIds.some((id) => state.pendingReadingIds.includes(id)) ||
    summaryAnswer?.trim() ||
    lesson.grammarItems.some(({ id }) => state.practiceRecords[id]) ||
    lesson.reviewItems.some(({ id }) => state.practiceRecords[id])
  );

  return {
    lessonId,
    completedTabs,
    sections,
    vocabMastered,
    vocabTotal,
    practiceCorrect: grammarStats.correct + reviewStats.correct,
    practiceDeterministicTotal:
      grammarStats.deterministicTotal + reviewStats.deterministicTotal,
    practiceCompleted: grammarStats.completed + reviewStats.completed,
    practiceTotal: grammarStats.total + reviewStats.total,
    completedReadingQuestionIds,
    readingSummaryAnswer: summaryAnswer,
    readingDone,
    readingTotal,
    speakingDone,
    speakingTotal,
    writingDone: writingEval.done,
    writingTotal: writingEval.total,
    quizBest,
    overallPercent,
    hasStudyActivity,
    lastStudiedAt,
  };
}

function addDays(base: Date, deltaDays: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + deltaDays);
  return d;
}

function parseDateKey(key: string): Date | null {
  const match = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function calculateStudyStreak(
  dates: string[],
  today: Date = new Date()
): StudyStreakSummary {
  const validSet = new Set<string>();
  for (const key of dates) {
    if (parseDateKey(key)) validSet.add(key);
  }
  const sorted = Array.from(validSet).sort();
  const todayKey = toLocalDateKey(today);
  const yesterdayKey = toLocalDateKey(addDays(today, -1));
  const studiedToday = validSet.has(todayKey);

  // Current streak: consecutive days ending today, or ending yesterday if not yet studied today
  let currentStreak = 0;
  let cursor = studiedToday
    ? addDays(today, 0)
    : validSet.has(yesterdayKey)
      ? addDays(today, -1)
      : null;

  while (cursor && validSet.has(toLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest streak across all recorded dates
  let longestStreak = 0;
  let running = 0;
  let prevDate: Date | null = null;
  for (const key of sorted) {
    const dt = parseDateKey(key);
    if (!dt) continue;
    if (prevDate && toLocalDateKey(addDays(prevDate, 1)) === key) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevDate = dt;
  }

  // Last 14 calendar days
  const last14Days = [];
  for (let offset = -13; offset <= 0; offset += 1) {
    const d = addDays(today, offset);
    const key = toLocalDateKey(d);
    last14Days.push({
      date: key,
      dayNum: String(d.getDate()),
      weekdayJp: WEEKDAYS_JP[d.getDay()],
      studied: validSet.has(key),
      isToday: offset === 0,
    });
  }

  return {
    currentStreak,
    longestStreak,
    totalDays: validSet.size,
    studiedToday,
    last14Days,
  };
}

export function computeOverallProgress(
  state: StudyState,
  today?: Date
): OverallProgressSummary {
  const availableLessons = CATALOG_LESSONS.filter((l) => l.available);
  const perLesson: Record<string, LessonProgressSummary> = {};

  let completedTabsTotal = 0;
  let vocabMasteredTotal = 0;
  let vocabTotal = 0;
  let practiceCorrectTotal = 0;
  let practiceDeterministicTotal = 0;
  let practiceCompletedTotal = 0;
  let practiceTotal = 0;
  let lessonsCompleted = 0;
  let totalSectionRatio = 0;
  let totalSectionCount = 0;
  let hasAnyProgress = false;

  for (const cat of availableLessons) {
    const entry = LESSON_INDEX[cat.id];
    if (!entry) continue;
    const summary = computeProgressFromSummary(cat.id, entry.progress, state);
    perLesson[cat.id] = summary;

    completedTabsTotal += Math.min(summary.completedTabs.length, 6);
    vocabMasteredTotal += summary.vocabMastered;
    vocabTotal += summary.vocabTotal;
    practiceCorrectTotal += summary.practiceCorrect;
    practiceDeterministicTotal += summary.practiceDeterministicTotal;
    practiceCompletedTotal += summary.practiceCompleted;
    practiceTotal += summary.practiceTotal;
    if (summary.overallPercent > 0) hasAnyProgress = true;

    const sectionList = Object.values(summary.sections);
    for (const s of sectionList) {
      totalSectionRatio += s.ratio;
      totalSectionCount += 1;
    }

    if (summary.completedTabs.length >= 6) {
      lessonsCompleted += 1;
    }
  }

  const lessonsAvailable = availableLessons.length;
  const allCompleted =
    lessonsAvailable > 0 && lessonsCompleted === lessonsAvailable;
  const overallPercent =
    lessonsAvailable === 0
      ? 0
      : allCompleted
        ? 100
        : hasAnyProgress
          ? Math.min(
              99,
              Math.max(
                1,
                Math.round(
                  (totalSectionCount > 0
                    ? totalSectionRatio / totalSectionCount
                    : 0) * 100
                )
              )
            )
          : 0;

  return {
    lessonsAvailable,
    lessonsCompleted,
    completedTabsTotal,
    maxTabsTotal: lessonsAvailable * 6,
    vocabMasteredTotal,
    vocabTotal,
    practiceCorrectTotal,
    practiceDeterministicTotal,
    practiceCompletedTotal,
    practiceTotal,
    overallPercent,
    perLesson,
    streak: calculateStudyStreak(state.studyDates, today),
  };
}
