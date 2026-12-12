import type { LessonDetail } from '../../types/lesson';

const modules = import.meta.glob<Record<string, LessonDetail>>('./vol*/lesson??.ts');
const cache = new Map<string, Promise<LessonDetail>>();

export function loadLessonDetail(lessonId: string): Promise<LessonDetail> {
  const match = /^v([34])-l(\d{2})$/.exec(lessonId);
  const volume = match?.[1];
  const number = match?.[2];
  const load = modules[`./vol${volume}/lesson${number}.ts`];
  if (!load) return Promise.reject(new Error(`Unknown lesson: ${lessonId}`));

  const cached = cache.get(lessonId);
  if (cached) return cached;

  const promise = load().then((module) => {
    const detail = module[`lesson${number}`];
    if (detail?.id !== lessonId) throw new Error(`Invalid lesson: ${lessonId}`);
    return detail;
  }).catch((error: unknown) => {
    cache.delete(lessonId);
    throw error;
  });
  cache.set(lessonId, promise);
  return promise;
}
