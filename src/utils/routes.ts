import { CATALOG_LESSONS } from '../data/catalog';
import type { LessonTab } from '../types/lesson';

export type AppView =
  | { kind: 'home' }
  | { kind: 'grammar-index' }
  | { kind: 'progress' }
  | { kind: 'lesson'; lessonId: string; tab: LessonTab };

const tabs = new Set<string>(['reading', 'vocab', 'grammar', 'review', 'speaking', 'writing']);

export function parseRoute(hash: string): AppView {
  if (hash === '#/progress') return { kind: 'progress' };
  if (hash === '#/grammar-index') return { kind: 'grammar-index' };
  const match = /^#\/lesson\/(v[34]-l\d{2})(?:\/([^/]*))?\/?$/.exec(hash);
  const lessonId = match?.[1];
  if (!lessonId || !CATALOG_LESSONS.some((lesson) => lesson.id === lessonId && lesson.available)) {
    return { kind: 'home' };
  }
  const tab = match?.[2];
  return { kind: 'lesson', lessonId, tab: tab && tabs.has(tab) ? tab as LessonTab : 'reading' };
}

export function formatRoute(view: AppView): string {
  if (view.kind === 'lesson') return `#/lesson/${view.lessonId}/${view.tab}`;
  if (view.kind === 'home') return '#/';
  return `#/${view.kind}`;
}
