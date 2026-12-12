import type { LessonDetail, PracticeItem, WritingSection } from '../types/lesson';

export interface ProgressItem {
  id: string;
  deterministic: boolean;
  blanks?: number;
}

export interface LessonSummary {
  readingQuestionIds: string[];
  readingChoice?: { id: string; correctChoiceId?: string };
  vocabularyIds: string[];
  grammarItems: ProgressItem[];
  reviewItems: ProgressItem[];
  speakingTaskIds: string[];
  writingChecklist: WritingSection['checklist'];
}

export interface GrammarIndexItem {
  pattern: string;
  patternVi: string;
  explanationVi: string;
  exampleJp: string;
  exampleVi: string;
}

export interface LessonIndexEntry {
  progress: LessonSummary;
  grammar: GrammarIndexItem[];
  reviewPattern: string;
}

export function isDeterministicPractice(item: PracticeItem): boolean {
  return item.blanks
    ? item.blanks.acceptedAnswers !== undefined
    : Boolean(item.acceptedAnswers?.length);
}

function summarizePractice(item: PracticeItem): ProgressItem {
  return {
    id: item.id,
    deterministic: isDeterministicPractice(item),
    blanks: item.blanks && item.blanks.segments.length - 1,
  };
}

export function summarizeLesson(detail: LessonDetail): LessonSummary {
  const choice = detail.reading.summaryMcq;
  return {
    readingQuestionIds: detail.reading.questions.map(({ id }) => id),
    readingChoice: choice && { id: choice.id, correctChoiceId: choice.correctChoiceId },
    vocabularyIds: detail.vocabulary.map(({ id }) => id),
    grammarItems: detail.grammarPoints.flatMap((point) =>
      point.practices.flatMap((group) => group.items.map(summarizePractice))
    ),
    reviewItems: detail.review.practices.flatMap((group) => group.items.map(summarizePractice)),
    speakingTaskIds: [
      'original',
      ...detail.speaking.tasks.map(({ id }) => id),
      ...(detail.speaking.additionalDialogues ?? []).map(({ id }) => id),
      ...(detail.speaking.presentation ? [detail.speaking.presentation.id] : []),
    ],
    writingChecklist: detail.writing.checklist,
  };
}

export function indexLesson(detail: LessonDetail): LessonIndexEntry {
  return {
    progress: summarizeLesson(detail),
    grammar: detail.grammarPoints.map((point) => ({
      pattern: point.pattern,
      patternVi: point.patternVi,
      explanationVi: point.explanationVi,
      exampleJp: point.subPatterns[0]?.examples[0]?.jp ?? '',
      exampleVi: point.subPatterns[0]?.examples[0]?.vi ?? '',
    })),
    reviewPattern: detail.review.corePattern,
  };
}
