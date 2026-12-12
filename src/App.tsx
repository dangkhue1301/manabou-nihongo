import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Languages,
  Lock,
  Type,
} from 'lucide-react';
import { GrammarIndexView } from './components/GrammarIndexView';
import { HomeView } from './components/HomeView';
import { LessonView } from './components/LessonView';
import { ProgressView } from './components/ProgressView';
import { CATALOG_LESSONS } from './data/catalog';
import { loadLessonDetail } from './data/lessons';
import { useStudyStore } from './hooks/useStudyStore';
import type { FontScale } from './hooks/useStudyStore';
import type { LessonDetail, LessonTab } from './types/lesson';
import { getLessonAccess, getLessonUnlockHint } from './utils/lessonAccess';
import { computeOverallProgress } from './utils/progress';
import { formatRoute, parseRoute } from './utils/routes';
import type { AppView } from './utils/routes';
import { cancelSpeech } from './utils/speech';

const EMPTY_DRAFT = { body: '' };

type LessonLoadResult =
  | { id: string; detail: LessonDetail }
  | { id: string; error: true };

export function App() {
  const {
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
  } = useStudyStore();

  const [hash, setHash] = useState(() => window.location.hash);
  const [lessonLoad, setLessonLoad] = useState<LessonLoadResult>();
  const view = useMemo(() => parseRoute(hash), [hash]);
  const overallProgress = useMemo(() => computeOverallProgress(state), [state]);
  const lessonAccess = useMemo(() => getLessonAccess(overallProgress), [overallProgress]);
  const { nextLesson } = lessonAccess;
  const activeId = view.kind === 'lesson' && lessonAccess.unlockedIds.has(view.lessonId)
    ? view.lessonId
    : undefined;

  useEffect(() => {
    document.documentElement.lang = state.showVietnamese ? 'vi' : 'ja';
    document.title = state.showVietnamese
      ? '学ぼう！にほんご — Tự học tiếng Nhật theo giáo trình Manabou'
      : '学ぼう！にほんご — オンライン自習ノート';
  }, [state.showVietnamese]);

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener('popstate', update);
      cancelSpeech();
    };
  }, []);

  useEffect(() => {
    const canonicalHash = formatRoute(view);
    if (hash && hash !== canonicalHash) window.history.replaceState(null, '', canonicalHash);
    cancelSpeech();
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
    if (activeId && view.kind === 'lesson') setLastLesson(activeId, view.tab);
  }, [hash, view, activeId, setLastLesson]);

  useEffect(() => {
    if (!activeId) return;
    let current = true;
    loadLessonDetail(activeId).then(
      (detail) => { if (current) setLessonLoad({ id: activeId, detail }); },
      () => { if (current) setLessonLoad({ id: activeId, error: true }); }
    );
    return () => { current = false; };
  }, [activeId]);

  const navigateView = (next: AppView) => {
    const nextHash = formatRoute(next);
    if (nextHash === window.location.hash) return;
    window.history.pushState(null, '', nextHash);
    setHash(nextHash);
  };

  const openLesson = (lessonId: string, tab: LessonTab = 'reading') => {
    if (!lessonAccess.unlockedIds.has(lessonId)) return;
    navigateView({ kind: 'lesson', lessonId, tab });
  };

  const cycleFontScale = () => {
    const order: FontScale[] = ['sm', 'md', 'lg'];
    const next = order[(order.indexOf(state.fontScale) + 1) % order.length];
    setFontScale(next);
  };

  const activeLessonMeta =
    view.kind === 'lesson'
      ? CATALOG_LESSONS.find((l) => l.id === view.lessonId)
      : undefined;
  const activeLoad = lessonLoad?.id === activeId ? lessonLoad : undefined;
  const activeLessonDetail = activeLoad && 'detail' in activeLoad ? activeLoad.detail : undefined;
  const activeLessonProgress =
    view.kind === 'lesson'
      ? overallProgress.perLesson[view.lessonId]
      : undefined;

  return (
    <div className={`app-root font-scale--${state.fontScale}`}>
      {/* STICKY TOP NAVBAR */}
      <header className="top-navbar">
        <div className="top-navbar__inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => navigateView({ kind: 'home' })}
          >
            <span className="brand-mark">学</span>
            <span className="brand-text">
              <strong className="jp-serif">学ぼう！にほんご</strong>
              <small>
                {state.showVietnamese
                  ? 'Tự học theo giáo trình Manabou'
                  : '初中級・中級 自習ノート'}
              </small>
            </span>
          </button>

          <div className="navbar-controls">
            <button
              type="button"
              className={`nav-pill-btn ${
                view.kind === 'home' ? 'nav-pill-btn--active' : ''
              }`}
              onClick={() => navigateView({ kind: 'home' })}
              aria-label={state.showVietnamese ? 'Giáo trình' : 'コース一覧'}
              title={state.showVietnamese ? 'Danh sách bài học' : 'コース一覧'}
            >
              <BookOpen size={15} />
              <span className="hide-xs">
                {state.showVietnamese ? 'Giáo trình' : 'コース'}
              </span>
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${
                view.kind === 'grammar-index' ? 'nav-pill-btn--active' : ''
              }`}
              onClick={() => navigateView({ kind: 'grammar-index' })}
              aria-label={state.showVietnamese ? 'Ngữ pháp' : '文型一覧'}
              title={
                state.showVietnamese
                  ? 'Tổng hợp ngữ pháp trọng tâm'
                  : '新出文型一覧'
              }
            >
              <BookMarked size={15} />
              <span className="hide-xs">
                {state.showVietnamese ? 'Ngữ pháp' : '文型'}
              </span>
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${
                view.kind === 'progress' ? 'nav-pill-btn--active' : ''
              }`}
              onClick={() => navigateView({ kind: 'progress' })}
              aria-label={state.showVietnamese ? 'Tiến độ học' : '学習進捗'}
              title={
                state.showVietnamese
                  ? 'Bảng theo dõi tiến độ học tập'
                  : '学習進捗ダッシュボード'
              }
            >
              <BarChart3 size={15} />
              <span className="hide-xs">
                {state.showVietnamese ? 'Tiến độ' : '進捗'}
              </span>
              {overallProgress.overallPercent > 0 && (
                <span className="nav-progress-badge">
                  {overallProgress.overallPercent}%
                </span>
              )}
            </button>

            <span className="navbar-divider" aria-hidden="true" />

            <button
              type="button"
              className={`toggle-pill ${
                state.showFurigana ? 'toggle-pill--on' : ''
              }`}
              onClick={toggleFurigana}
              aria-pressed={state.showFurigana}
              title={
                state.showVietnamese
                  ? 'Bật/tắt phiên âm Furigana trên chữ Kanji'
                  : 'ふりがなの表示／非表示を切り替え'
              }
            >
              <span>ふりがな</span>
              <span className="toggle-dot" />
            </button>

            <button
              type="button"
              className={`toggle-pill ${
                state.showVietnamese ? 'toggle-pill--on' : ''
              }`}
              onClick={toggleVietnamese}
              aria-pressed={state.showVietnamese}
              title={
                state.showVietnamese
                  ? 'Đang bật dịch toàn bộ tiếng Việt (bấm để quay lại full tiếng Nhật)'
                  : 'ベトナム語訳を一括表示'
              }
            >
              <Languages size={14} />
              <span>VI訳</span>
              <span className="toggle-dot" />
            </button>

            <button
              type="button"
              className="toggle-pill"
              onClick={cycleFontScale}
              title={
                state.showVietnamese
                  ? `Cỡ chữ hiện tại: ${state.fontScale.toUpperCase()} (bấm để đổi)`
                  : `文字サイズ：${state.fontScale.toUpperCase()}（クリックで変更）`
              }
              aria-label={state.showVietnamese ? 'Đổi cỡ chữ' : '文字サイズ変更'}
            >
              <Type size={14} />
              <span>
                {state.fontScale === 'sm'
                  ? 'A-'
                  : state.fontScale === 'md'
                    ? 'A'
                    : 'A+'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* PAGE CONTENT */}
      <main className="app-main">
        {view.kind === 'home' && (
          <HomeView
            progress={overallProgress}
            lessonAccess={lessonAccess}
            lastLessonId={state.lastLessonId}
            lastLessonTab={state.lastLessonTab}
            showFurigana={state.showFurigana}
            showVietnamese={state.showVietnamese}
            onOpenLesson={openLesson}
            onOpenGrammarIndex={() => navigateView({ kind: 'grammar-index' })}
            onOpenProgress={() => navigateView({ kind: 'progress' })}
          />
        )}

        {view.kind === 'grammar-index' && (
          <GrammarIndexView
            lessonAccess={lessonAccess}
            showFurigana={state.showFurigana}
            showVietnamese={state.showVietnamese}
            onBackHome={() => navigateView({ kind: 'home' })}
            onOpenLesson={openLesson}
          />
        )}

        {view.kind === 'progress' && (
          <ProgressView
            state={state}
            progress={overallProgress}
            lessonAccess={lessonAccess}
            showFurigana={state.showFurigana}
            showVietnamese={state.showVietnamese}
            onBackHome={() => navigateView({ kind: 'home' })}
            onOpenLesson={openLesson}
            onImportProgress={importProgressState}
            onResetProgress={resetAllProgress}
          />
        )}

        {view.kind === 'lesson' && !activeId && activeLessonMeta && nextLesson && (
          <div className="home-container">
            <div className="card lesson-load-status">
              <div className="card-header-bar__left">
                <Lock size={20} className="accent-icon" aria-hidden="true" />
                <h1 className="section-title">
                  {state.showVietnamese
                    ? `Bài ${activeLessonMeta.lessonNumber} đang khóa`
                    : `第${activeLessonMeta.lessonNumber}課はロックされています`}
                </h1>
              </div>
              <p className="vi-sub" role="status">
                {getLessonUnlockHint(nextLesson.lessonNumber, state.showVietnamese)}
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => openLesson(nextLesson.id)}
              >
                {state.showVietnamese
                  ? `Học Bài ${nextLesson.lessonNumber}`
                  : `第${nextLesson.lessonNumber}課を学習する`}
              </button>
            </div>
          </div>
        )}

        {activeId && !activeLessonDetail && (
          <div className="home-container">
            <div className="card lesson-load-status">
              {activeLoad && 'error' in activeLoad ? (
                <>
                  <p role="alert">{state.showVietnamese ? 'Không tải được bài học.' : '課を読み込めませんでした。'}</p>
                  <button type="button" className="btn-secondary" onClick={() => window.location.reload()}>
                    {state.showVietnamese ? 'Thử lại' : '再試行'}
                  </button>
                </>
              ) : (
                <p role="status">{state.showVietnamese ? 'Đang tải bài học…' : '読み込み中…'}</p>
              )}
            </div>
          </div>
        )}

        {view.kind === 'lesson' &&
          activeLessonMeta &&
          activeLessonDetail &&
          activeLessonProgress && (
            <LessonView
              meta={activeLessonMeta}
              detail={activeLessonDetail}
              activeTab={view.tab}
              lessonProgress={activeLessonProgress}
              lessonAccess={lessonAccess}
              masteredVocabIds={state.masteredVocabIds}
              writingDraft={
                state.writingDrafts[activeLessonMeta.id] ?? EMPTY_DRAFT
              }
              practiceRecords={state.practiceRecords}
              readingAnswers={state.readingAnswers}
              completedReadingQuestionIds={state.completedReadingQuestionIds}
              quizBest={state.vocabQuizScores[activeLessonMeta.id]}
              practicedSpeakingTaskIds={state.practicedSpeakingTaskIds}
              showFurigana={state.showFurigana}
              showVietnamese={state.showVietnamese}
              onChangeTab={(tab) => navigateView({ ...view, tab })}
              onToggleTabCompleted={(tab) =>
                toggleSectionCompleted(activeLessonMeta.id, tab)
              }
              onToggleVocabMastered={toggleVocabMastered}
              onSaveWritingDraft={(draft) =>
                saveWritingDraft(activeLessonMeta.id, draft)
              }
              onRecordPractice={recordPracticeResult}
              onResetPracticeGroup={resetPracticeGroup}
              onSaveReadingAnswer={saveReadingAnswer}
              onMarkQuestionReviewed={markReadingQuestionReviewed}
              onRecordVocabQuiz={recordVocabQuizResult}
              onMarkSpeakingTaskPracticed={markSpeakingTaskPracticed}
              onToggleSpeakingTaskPracticed={toggleSpeakingTaskPracticed}
              onSwitchLesson={(nextId) => openLesson(nextId, 'reading')}
              onBackHome={() => navigateView({ kind: 'home' })}
            />
          )}
      </main>
    </div>
  );
}

export default App;
