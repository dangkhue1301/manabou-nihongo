import { describe, expect, it } from 'vitest';
import { lesson01 } from '../data/lessons/vol3/lesson01';
import { lesson02 } from '../data/lessons/vol3/lesson02';
import { lesson04 } from '../data/lessons/vol3/lesson04';
import { DEFAULT_STATE, sanitizeImportedState } from '../hooks/useStudyStore';
import type { StudyState } from '../hooks/useStudyStore';
import { getLessonAccess } from './lessonAccess';
import {
  calculateStudyStreak,
  computeLessonProgress,
  computeOverallProgress,
  evaluateWritingChecklist,
  getSpeakingTaskKey,
} from './progress';

describe('progress tracking calculations', () => {
  it('handles empty, active, yesterday-alive, broken, and year-boundary study streaks', () => {
    const empty = calculateStudyStreak([], new Date(2026, 11, 12));
    expect(empty.currentStreak).toBe(0);
    expect(empty.longestStreak).toBe(0);
    expect(empty.totalDays).toBe(0);
    expect(empty.studiedToday).toBe(false);
    expect(empty.last14Days).toHaveLength(14);
    expect(empty.last14Days[13].isToday).toBe(true);

    // Consecutive ending today across month boundary
    const active = calculateStudyStreak(
      ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-01', 'invalid-date'],
      new Date(2027, 0, 1)
    );
    expect(active.currentStreak).toBe(3);
    expect(active.longestStreak).toBe(3);
    expect(active.totalDays).toBe(3);
    expect(active.studiedToday).toBe(true);

    // Yesterday keeps streak alive even before today's session
    const yesterdayAlive = calculateStudyStreak(
      ['2026-12-10', '2026-12-11'],
      new Date(2026, 11, 12)
    );
    expect(yesterdayAlive.currentStreak).toBe(2);
    expect(yesterdayAlive.studiedToday).toBe(false);

    // Gap of 2 days breaks current streak but preserves longestStreak
    const broken = calculateStudyStreak(
      ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-09'],
      new Date(2026, 11, 12)
    );
    expect(broken.currentStreak).toBe(0);
    expect(broken.longestStreak).toBe(4);
    expect(broken.totalDays).toBe(5);
  });

  it('computes fine-grained per-section and overall lesson progress accurately', () => {
    const emptyRes = computeLessonProgress(lesson01, DEFAULT_STATE);
    expect(emptyRes.overallPercent).toBe(0);
    expect(emptyRes.vocabMastered).toBe(0);
    expect(emptyRes.practiceCompleted).toBe(0);

    const state: StudyState = {
      ...DEFAULT_STATE,
      completedReadingQuestionIds: ['l1-q1', 'l1-q2', 'l1-q3'],
      masteredVocabIds: ['l1-v01', 'l1-v02', 'fake-vocab-id'], // 2 valid
      practiceRecords: {
        // Deterministic item correct -> counts
        'l1-g1-p1-1a': {
          answer: '今から書く',
          status: 'correct',
          updatedAt: '2026-12-12T00:00:00.000Z',
        },
        // Deterministic item wrong -> does NOT count as completed
        'l1-g1-p1-1b': {
          answer: 'まちがい',
          status: 'wrong',
          updatedAt: '2026-12-12T00:00:00.000Z',
        },
        // Open-ended item with non-empty answer -> counts as completed
        'l1-g1-p1-3': {
          answer: '今から出かけるところです。',
          status: 'attempted',
          updatedAt: '2026-12-12T00:00:00.000Z',
        },
      },
      practicedSpeakingTaskIds: [getSpeakingTaskKey('v3-l01', 'original')],
      writingDrafts: {
        'v3-l01': {
          body: 'お久しぶりです。いい本を紹介していただけませんか。よろしくお願いします。',
        },
      },
      vocabQuizScores: {
        'v3-l01': {
          bestScore: 30,
          total: 39,
          attempts: 2,
          lastDate: '2026-12-12',
        },
      },
    };

    const res = computeLessonProgress(lesson01, state);
    expect(res.sections.reading.ratio).toBe(1);
    expect(res.sections.reading.isCompleted).toBe(true);
    expect(res.vocabMastered).toBe(2);
    expect(res.practiceCompleted).toBe(2); // 1 deterministic correct + 1 open attempted
    expect(res.speakingDone).toBe(1);
    expect(res.speakingTotal).toBe(3); // original + 2 tasks
    expect(res.writingDone).toBe(3); // c1, c3, c4 matched (c2 needs ので/ですが/から -> wait: 漢字 is in c2!)
    expect(res.overallPercent).toBeGreaterThan(25);
    expect(res.overallPercent).toBeLessThan(100);
    expect(res.quizBest?.bestScore).toBe(30);

    const overall = computeOverallProgress(state, new Date(2026, 11, 12));
    expect(overall.lessonsAvailable).toBe(40);
    expect(overall.maxTabsTotal).toBe(240);
    expect(overall.vocabMasteredTotal).toBe(2);
    expect(overall.practiceCompletedTotal).toBe(2);
    expect(overall.completedTabsTotal).toBe(1);
  });

  it('requires actual reading progress even when an old backup marks all sections complete', () => {
    const partial: StudyState = {
      ...DEFAULT_STATE,
      completedSections: {
        'v3-l01': ['reading', 'vocab', 'grammar', 'review', 'speaking', 'writing'],
      },
      completedReadingQuestionIds: ['l1-q1', 'l3-q1'],
      readingAnswers: { 'l1-q1': '確認', 'l1-q2': '  ' },
    };
    const progress = computeOverallProgress(partial);
    const lesson = progress.perLesson['v3-l01'];
    expect(lesson.sections.reading).toMatchObject({
      done: 1, total: 3, ratio: 1 / 3, isCompleted: false, markedCompleted: false,
    });
    expect(lesson.completedTabs).toHaveLength(5);
    expect(progress.lessonsCompleted).toBe(0);
    expect(getLessonAccess(progress).unlockedIds.has('v3-l02')).toBe(false);
    expect(getLessonAccess(progress).nextLesson?.id).toBe('v3-l01');

    const finished = computeOverallProgress({
      ...partial,
      readingAnswers: { 'l1-q2': '先生', 'l1-q3': '来週' },
    });
    expect(finished.perLesson['v3-l01'].sections.reading.isCompleted).toBe(true);
    expect(getLessonAccess(finished).unlockedIds.has('v3-l02')).toBe(true);
    expect(getLessonAccess(finished).nextLesson?.id).toBe('v3-l02');
  });

  it('evaluates Lesson 4 reply postcard checklist with attendance requirement strictly', () => {
    const noAttend = evaluateWritingChecklist(lesson04.writing, {
      body: 'ご招待ありがとうございます。面接があるものですから申し訳ありません。',
    });
    expect(noAttend.matchedIds.has('c1')).toBe(false);
    expect(noAttend.done).toBe(2);

    const wrongAttend = evaluateWritingChecklist(lesson04.writing, {
      attend: 'attend',
      body: 'ご招待ありがとうございます。面接があるものですから申し訳ありません。',
    });
    expect(wrongAttend.matchedIds.has('c1')).toBe(false);

    const absentOk = evaluateWritingChecklist(lesson04.writing, {
      attend: 'absent',
      body: 'ご招待ありがとうございます。面接があるものですから申し訳ありません。',
    });
    expect(absentOk.done).toBe(3);
  });

  it('unifies natural 100% section completion, prevents 0% rounding on started lessons, and separates deterministic accuracy from open attempts', () => {
    // H3.2: Completing all 3 Reading questions naturally marks Reading completed everywhere
    const naturalReadingState: StudyState = {
      ...DEFAULT_STATE,
      completedReadingQuestionIds: ['l1-q1', 'l1-q2', 'l1-q3'],
    };
    const natRes = computeLessonProgress(lesson01, naturalReadingState);
    expect(natRes.sections.reading.markedCompleted).toBe(false);
    expect(natRes.sections.reading.isCompleted).toBe(true);
    expect(natRes.completedTabs).toContain('reading');
    const natOverall = computeOverallProgress(naturalReadingState);
    expect(natOverall.completedTabsTotal).toBe(1);

    // H3.3: Mastering just 1/39 vocab rounds up to at least 1% (never 0%)
    const singleVocabState: StudyState = {
      ...DEFAULT_STATE,
      masteredVocabIds: ['l1-v01'],
    };
    const svRes = computeLessonProgress(lesson01, singleVocabState);
    expect(svRes.overallPercent).toBe(1);
    const svOverall = computeOverallProgress(singleVocabState);
    expect(svOverall.overallPercent).toBe(1);

    // H3.3 upper-bound guard: 5/6 sections + 38/39 vocab must be 99%, NOT falsely 100% / completed
    const almostDoneState: StudyState = {
      ...DEFAULT_STATE,
      completedSections: {
        'v3-l01': ['grammar', 'review', 'speaking', 'writing'],
      },
      completedReadingQuestionIds: ['l1-q1', 'l1-q2', 'l1-q3'],
      masteredVocabIds: lesson01.vocabulary.slice(0, 38).map((v) => v.id),
    };
    const almostRes = computeLessonProgress(lesson01, almostDoneState);
    expect(almostRes.overallPercent).toBe(99);
    expect(almostRes.completedTabs).toHaveLength(5);
    const almostOverall = computeOverallProgress(almostDoneState);
    expect(almostOverall.lessonsCompleted).toBe(0);

    // H3.4: Open-ended practice increments practiceCompleted but NOT practiceCorrect
    const practiceState: StudyState = {
      ...DEFAULT_STATE,
      practiceRecords: {
        'l1-g1-p1-1a': {
          answer: '今から書く',
          status: 'correct',
          updatedAt: '2026-12-12T00:00:00.000Z',
        },
        'l1-g1-p1-3': {
          answer: '今から出かけるところです。',
          status: 'attempted',
          updatedAt: '2026-12-12T00:00:00.000Z',
        },
      },
    };
    const pRes = computeLessonProgress(lesson01, practiceState);
    expect(pRes.practiceCompleted).toBe(2);
    expect(pRes.practiceCorrect).toBe(1);
    expect(pRes.practiceDeterministicTotal).toBe(10); // 6 fill-in + 4 choice in L1
    const pOverall = computeOverallProgress(practiceState);
    expect(pOverall.practiceCompletedTotal).toBe(2);
    expect(pOverall.practiceCorrectTotal).toBe(1);
    expect(pOverall.practiceDeterministicTotal).toBeGreaterThan(0);
  });

  it('ignores outline scratch notes in writing checklist and sanitizes imported JSON backups strictly', () => {
    // M1: Outline note with "から" and empty body yields 0/3 on Lesson 2
    const outlineOnly = evaluateWritingChecklist(lesson02.writing, {
      body: '',
      outline: { '③': '成績が下がってきたから' },
    });
    expect(outlineOnly.done).toBe(0);

    // M1: Bare "から" in body matches only c2 (reason), NOT c1 (situation/気味)
    const bareKaraBody = evaluateWritingChecklist(lesson02.writing, {
      body: 'から',
    });
    expect(bareKaraBody.done).toBe(1);
    expect(bareKaraBody.matchedIds.has('c2')).toBe(true);
    expect(bareKaraBody.matchedIds.has('c1')).toBe(false);

    // M1: Hiragana このごろ also matches Lesson 2 c1
    const hiraganaL2 = evaluateWritingChecklist(lesson02.writing, {
      body: 'このごろ疲れているので、休ませていただけませんか。',
    });
    expect(hiraganaL2.matchedIds.has('c1')).toBe(true);
    expect(hiraganaL2.done).toBe(3);

    // L3: sanitizeImportedState rejects arbitrary/malformed payloads and clamps quiz scores
    expect(sanitizeImportedState(null)).toBeNull();
    expect(sanitizeImportedState([])).toBeNull();
    expect(sanitizeImportedState({})).toBeNull();
    expect(sanitizeImportedState({ unrelated: true })).toBeNull();
    expect(sanitizeImportedState({ schemaVersion: 2 })).toBeNull();
    expect(sanitizeImportedState({ completedSections: 'corrupted' })).toBeNull();
    expect(sanitizeImportedState({ masteredVocabIds: 12345 })).toBeNull();

    const imported = sanitizeImportedState({
      schemaVersion: 2,
      masteredVocabIds: ['l1-v01', 'l1-v01', 42],
      studyDates: ['2026-12-12', '2026-02-31', '9999-99-99'],
      vocabQuizScores: {
        'v3-l01': { bestScore: 99, total: 32, attempts: 2, lastDate: '2026-02-31' },
      },
    });
    expect(imported).not.toBeNull();
    expect(imported?.masteredVocabIds).toEqual(['l1-v01']);
    expect(imported?.studyDates).toEqual(['2026-12-12']);
    expect(imported?.vocabQuizScores['v3-l01']?.bestScore).toBe(32);
    expect(imported?.vocabQuizScores['v3-l01']?.total).toBe(32);
    expect(imported?.vocabQuizScores['v3-l01']?.lastDate).not.toBe('2026-02-31');
  });
});
