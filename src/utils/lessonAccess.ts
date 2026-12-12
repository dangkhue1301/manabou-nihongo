import { CATALOG_LESSONS } from '../data/catalog';
import type { CatalogLesson } from '../types/lesson';
import type { OverallProgressSummary } from './progress';

export interface LessonAccess {
  unlockedIds: ReadonlySet<string>;
  nextLesson?: CatalogLesson;
}

const publishedLessons = CATALOG_LESSONS.filter((lesson) => lesson.available);

export function getLessonAccess({ perLesson }: OverallProgressSummary): LessonAccess {
  const nextLesson = publishedLessons.find((lesson) => perLesson[lesson.id]?.overallPercent !== 100);
  const unlockedIds = new Set<string>();

  for (const lesson of publishedLessons) {
    if (
      !nextLesson ||
      lesson.lessonNumber <= nextLesson.lessonNumber ||
      perLesson[lesson.id]?.hasStudyActivity
    ) {
      unlockedIds.add(lesson.id);
    }
  }

  return { nextLesson, unlockedIds };
}

export function getLessonUnlockHint(lessonNumber: number, showVietnamese: boolean): string {
  return showVietnamese
    ? `Hoàn thành đủ 6 mục của Bài ${lessonNumber} để mở bài kế tiếp.`
    : `第${lessonNumber}課の全6セクションを完了すると、次の課が開きます。`;
}
