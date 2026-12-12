import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  FilePenLine,
  Layers,
  Lock,
  MessageCircle,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { CATALOG_LESSONS, VOLUMES } from '../data/catalog';
import type {
  PracticeProgressEntry,
  RecordPracticeResult,
  QuizScoreRecord,
  WritingDraft,
} from '../hooks/useStudyStore';
import type { CatalogLesson, LessonDetail, LessonTab } from '../types/lesson';
import { getLessonUnlockHint } from '../utils/lessonAccess';
import type { LessonAccess } from '../utils/lessonAccess';
import type { LessonProgressSummary } from '../utils/progress';
import { RubyText } from './RubyText';
import { ViToggleButton, useViReveal } from './ViToggle';
import { GrammarTab } from './sections/GrammarTab';
import { ReadingTab } from './sections/ReadingTab';
import { ReviewTab } from './sections/ReviewTab';
import { SpeakingTab } from './sections/SpeakingTab';
import { VocabTab } from './sections/VocabTab';
import { WritingTab } from './sections/WritingTab';

interface LessonViewProps {
  meta: CatalogLesson;
  detail: LessonDetail;
  activeTab: LessonTab;
  lessonProgress: LessonProgressSummary;
  lessonAccess: LessonAccess;
  masteredVocabIds: string[];
  writingDraft: WritingDraft;
  practiceRecords: Record<string, PracticeProgressEntry>;
  readingAnswers: Record<string, string>;
  quizBest?: QuizScoreRecord;
  practicedSpeakingTaskIds: string[];
  showFurigana: boolean;
  showVietnamese: boolean;
  onChangeTab: (tab: LessonTab) => void;
  onToggleTabCompleted: (tab: LessonTab) => void;
  onToggleVocabMastered: (id: string, lessonId?: string) => void;
  onSaveWritingDraft: (draft: WritingDraft) => void;
  onRecordPractice: RecordPracticeResult;
  onResetPracticeGroup: (itemIds: string[]) => void;
  onSaveReadingAnswer: (lessonId: string, questionId: string, answer: string) => void;
  onMarkQuestionReviewed: (lessonId: string, questionId: string) => void;
  onRecordVocabQuiz: (lessonId: string, score: number, total: number) => void;
  onMarkSpeakingTaskPracticed: (lessonId: string, taskKey: string) => void;
  onToggleSpeakingTaskPracticed: (lessonId: string, taskKey: string) => void;
  onSwitchLesson: (lessonId: string) => void;
  onBackHome: () => void;
}

const TAB_ITEMS: {
  id: LessonTab;
  num: string;
  labelVi: string;
  labelJp: string;
  shortJp: string;
  icon: ReactNode;
}[] = [
  { id: 'reading', num: '1.', labelVi: '1. Bài đọc & Câu hỏi', labelJp: '本文・質問', shortJp: '本文', icon: <BookOpen size={16} /> },
  { id: 'vocab', num: '2.', labelVi: '2. Từ vựng mới', labelJp: '新出語彙', shortJp: '語彙', icon: <Layers size={16} /> },
  { id: 'grammar', num: '3.', labelVi: '3. Ngữ pháp trọng tâm', labelJp: '重要な文型', shortJp: '文型', icon: <BookOpenCheck size={16} /> },
  { id: 'review', num: '4.', labelVi: '4. Ôn tập & Giao tiếp', labelJp: '復習と関連表現', shortJp: '復習', icon: <Compass size={16} /> },
  { id: 'speaking', num: '5.', labelVi: '5. Luyện nói ứng dụng', labelJp: '応用練習・話す', shortJp: '話す', icon: <MessageCircle size={16} /> },
  { id: 'writing', num: '6.', labelVi: '6. Luyện viết ứng dụng', labelJp: '応用練習・書く', shortJp: '書く', icon: <FilePenLine size={16} /> },
];

function LessonHeroHeader({
  meta,
  volumeLabel,
  showFurigana,
  showVietnamese,
}: {
  meta: CatalogLesson;
  volumeLabel: string;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const heroViReveal = useViReveal(showVietnamese);

  return (
    <>
      <div className="lesson-hero__top">
        <span className="lesson-hero__badge">
          {volumeLabel} · 第{meta.lessonNumber}課（P.{meta.bookPageStart}–
          {meta.bookPageStart + 7}）
        </span>
        <div className="line-action-group">
          <span className="lesson-hero__comm">
            <RubyText text={meta.commTheme} showFurigana={showFurigana} />
            {heroViReveal.isShown && ` · ${meta.commThemeVi}`}
          </span>
          {heroViReveal.showButton && (
            <ViToggleButton
              open={heroViReveal.isLocalOpen}
              onToggle={heroViReveal.toggle}
              label={`第${meta.lessonNumber}課タイトルと目標のベトナム語訳を表示`}
            />
          )}
        </div>
      </div>

      <h1 className="lesson-hero__title jp-serif">
        <RubyText text={meta.title} showFurigana={showFurigana} />
      </h1>
      {heroViReveal.isShown && (
        <p className="lesson-hero__title-vi">{meta.titleVi}</p>
      )}

      <div className="lesson-hero__goal">
        <span className="goal-tag">目標</span>
        <div>
          <div className="jp-text">
            <RubyText text={meta.goal} showFurigana={showFurigana} />
          </div>
          {heroViReveal.isShown && (
            <div className="vi-sub">{meta.goalVi}</div>
          )}
        </div>
      </div>
    </>
  );
}

function readingHint(remaining: number, showVietnamese: boolean): string {
  if (remaining === 0) {
    return showVietnamese
      ? 'Chọn đáp án đúng cho câu tổng kết (まとめ) để hoàn thành mục Đọc.'
      : '「まとめ」で正しい答えを選ぶと、このセクションが完了します。';
  }
  return showVietnamese
    ? `Còn ${remaining} câu đọc hiểu. Hãy trả lời hoặc xem đáp án từng câu.`
    : `本文の質問はあと${remaining}問です。答えを入力するか、解答例を確認しましょう。`;
}

function undoHint(tab: LessonTab, showVietnamese: boolean): string {
  if (tab === 'reading') {
    return showVietnamese
      ? 'Học lại từ câu đầu và giữ câu trả lời làm bản nháp'
      : '入力した解答を下書きに戻し、最初の質問からやり直す';
  }
  return showVietnamese
    ? 'Bỏ đánh dấu hoàn thành và giữ lại bài làm'
    : '解答を残して完了を取り消す';
}

export function LessonView({
  meta,
  detail,
  activeTab,
  lessonProgress,
  lessonAccess,
  masteredVocabIds,
  writingDraft,
  practiceRecords,
  readingAnswers,
  quizBest,
  practicedSpeakingTaskIds,
  showFurigana,
  showVietnamese,
  onChangeTab,
  onToggleTabCompleted,
  onToggleVocabMastered,
  onSaveWritingDraft,
  onRecordPractice,
  onResetPracticeGroup,
  onSaveReadingAnswer,
  onMarkQuestionReviewed,
  onRecordVocabQuiz,
  onMarkSpeakingTaskPracticed,
  onToggleSpeakingTaskPracticed,
  onSwitchLesson,
  onBackHome,
}: LessonViewProps) {
  const mobilePillsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = mobilePillsRef.current;
    const active = strip?.querySelector<HTMLElement>('.mobile-lesson-pill--active');
    if (!strip || !active) return;
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
  }, [meta.id]);
  const availableLessons = CATALOG_LESSONS.filter((l) => l.available);
  const volumeLabel =
    meta.volume === 'vol3' ? 'Vol. 3 初中級' : 'Vol. 4 中級';
  const volumeShort = VOLUMES[meta.volume].id === 'vol3' ? 'Vol. 3' : 'Vol. 4';
  const volumeLessons = availableLessons.filter((l) => l.volume === meta.volume);
  const currentTabIdx = TAB_ITEMS.findIndex((t) => t.id === activeTab);
  const nextTab = TAB_ITEMS[currentTabIdx + 1];
  const { isCompleted: isCurrentDone, isReopened, done, total } = lessonProgress.sections[activeTab];
  const readingIncomplete = activeTab === 'reading' && done < total;

  const currentLessonIdx = availableLessons.findIndex((l) => l.id === meta.id);
  const nextLesson = availableLessons[currentLessonIdx + 1];
  const { unlockedIds } = lessonAccess;
  const nextLessonLocked = nextLesson && !unlockedIds.has(nextLesson.id);
  const unlockHint = lessonAccess.nextLesson &&
    getLessonUnlockHint(lessonAccess.nextLesson.lessonNumber, showVietnamese);

  return (
    <div className="lesson-shell">
      {/* LEFT SIDEBAR (DESKTOP) */}
      <aside
        className="lesson-sidebar"
        aria-label={showVietnamese ? 'Điều hướng bài học' : '学習ナビゲーション'}
      >
        <button type="button" className="sidebar-back-btn" onClick={onBackHome}>
          <ArrowLeft size={15} />
          <span>{showVietnamese ? 'Tất cả các bài học' : 'コース一覧へ'}</span>
        </button>

        {/* LESSON PROGRESS MINI CARD */}
        <div className="sidebar-block sidebar-progress-card">
          <div className="line-between">
            <span className="sidebar-heading sidebar-heading--flush">
              {showVietnamese
                ? `Tiến độ Bài ${meta.lessonNumber}`
                : `第${meta.lessonNumber}課の進捗`}
            </span>
            <strong className="sidebar-progress-pct">
              {lessonProgress.overallPercent}%
            </strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${lessonProgress.overallPercent}%` }}
            />
          </div>
        </div>

        <div className="sidebar-block">
          <div className="sidebar-heading">
            {showVietnamese
              ? `Nội dung Bài ${meta.lessonNumber}`
              : `第${meta.lessonNumber}課の構成`}
          </div>
          <nav className="sidebar-nav">
            {TAB_ITEMS.map((tab) => {
              const active = tab.id === activeTab;
              const sec = lessonProgress.sections[tab.id];
              const done = sec.isCompleted;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  className={`sidebar-nav-btn ${
                    active ? 'sidebar-nav-btn--active' : ''
                  }`}
                  onClick={() => onChangeTab(tab.id)}
                >
                  <span className="sidebar-nav-btn__icon">{tab.icon}</span>
                  <span className="sidebar-nav-btn__text">
                    <strong>
                      {showVietnamese
                        ? tab.labelVi
                        : `${tab.num} ${tab.labelJp}`}
                    </strong>
                    <small>
                      {showVietnamese
                        ? `${tab.labelJp} · ${sec.done}/${sec.total}`
                        : `${sec.done} / ${sec.total}`}
                    </small>
                  </span>
                  {done && <CheckCircle2 size={15} className="badge-ok-icon" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-block">
          <div className="sidebar-heading">
            {showVietnamese
              ? `Chuyển nhanh bài học (${volumeShort})`
              : `課を切り替え（${volumeShort}）`}
          </div>
          <div className="quick-lesson-list">
            {volumeLessons.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`quick-lesson-btn ${
                  l.id === meta.id ? 'quick-lesson-btn--active' : ''
                }`}
                disabled={!unlockedIds.has(l.id)}
                title={!unlockedIds.has(l.id) ? unlockHint : undefined}
                onClick={() => onSwitchLesson(l.id)}
              >
                <span className="quick-lesson-btn__num">
                  {showVietnamese
                    ? `第${l.lessonNumber}課 · Bài ${l.lessonNumber}`
                    : `第${l.lessonNumber}課`}
                  {!unlockedIds.has(l.id) && <Lock size={11} aria-hidden="true" />}
                </span>
                <span className="quick-lesson-btn__theme jp-text">
                  {showVietnamese ? (
                    l.commThemeVi
                  ) : (
                    <RubyText text={l.commTheme} showFurigana={false} />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* MAIN STUDY COLUMN */}
      <div className="lesson-main">
        {/* MOBILE QUICK BACK & LESSON SWITCHER (<= 960px) */}
        <div
          className="mobile-lesson-nav"
          aria-label={showVietnamese ? 'Chuyển bài trên di động' : '課の切り替え'}
        >
          <button
            type="button"
            className="ghost-btn ghost-btn--sm"
            onClick={onBackHome}
          >
            <ArrowLeft size={14} />
            <span>{showVietnamese ? 'Tất cả bài' : '一覧'}</span>
          </button>
          <div className="mobile-lesson-pills" ref={mobilePillsRef}>
            {volumeLessons.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`mobile-lesson-pill ${
                  l.id === meta.id ? 'mobile-lesson-pill--active' : ''
                }`}
                aria-current={l.id === meta.id ? 'page' : undefined}
                disabled={!unlockedIds.has(l.id)}
                title={!unlockedIds.has(l.id) ? unlockHint : undefined}
                onClick={() => onSwitchLesson(l.id)}
              >
                {showVietnamese ? `Bài ${l.lessonNumber}` : `第${l.lessonNumber}課`}
                {!unlockedIds.has(l.id) && <Lock size={11} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>

        {/* LESSON HEADER BANNER */}
        <header className="lesson-hero">
          <LessonHeroHeader
            key={meta.id}
            meta={meta}
            volumeLabel={volumeLabel}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
          {detail.contentReview === 'machine' && (
            <p className="lesson-review-notice">
              {showVietnamese
                ? 'Nội dung và bản dịch được tạo tự động từ sách scan. Có thể còn lỗi nhận dạng hoặc dịch.'
                : 'スキャンから文字起こしと翻訳を行った教材です。読み取りや訳に誤りがある場合があります。'}
            </p>
          )}

          {/* MOBILE TAB STRIP */}
          <div
            className="mobile-tab-strip"
            role="tablist"
            aria-label={showVietnamese ? 'Các mục học' : '学習セクション'}
          >
            {TAB_ITEMS.map((tab) => {
              const active = tab.id === activeTab;
              const done = lessonProgress.sections[tab.id].isCompleted;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`mobile-tab-btn ${
                    active ? 'mobile-tab-btn--active' : ''
                  }`}
                  onClick={() => onChangeTab(tab.id)}
                >
                  {tab.icon}
                  <span>
                    {showVietnamese
                      ? tab.labelVi.replace(/^\d+\.\s*/, '')
                      : tab.shortJp}
                  </span>
                  {done && <CheckCircle2 size={13} className="badge-ok-icon" />}
                </button>
              );
            })}
          </div>
        </header>

        {/* ACTIVE TAB CONTENT */}
        <div className="lesson-content-area">
          {activeTab === 'reading' && (
            <ReadingTab
              key={detail.id}
              lessonId={detail.id}
              reading={detail.reading}
              savedAnswers={readingAnswers}
              summaryAnswer={lessonProgress.readingSummaryAnswer}
              completedQuestionIds={lessonProgress.completedReadingQuestionIds}
              onSaveAnswer={onSaveReadingAnswer}
              onMarkQuestionReviewed={onMarkQuestionReviewed}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          )}
          {activeTab === 'vocab' && (
            <VocabTab
              key={detail.id}
              lessonId={detail.id}
              vocabulary={detail.vocabulary}
              masteredIds={masteredVocabIds}
              quizBest={quizBest}
              onToggleMastered={onToggleVocabMastered}
              onRecordQuizResult={onRecordVocabQuiz}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          )}
          {activeTab === 'grammar' && (
            <GrammarTab
              key={detail.id}
              lessonId={detail.id}
              grammarPoints={detail.grammarPoints}
              practiceRecords={practiceRecords}
              onRecordPractice={onRecordPractice}
              onResetPracticeGroup={onResetPracticeGroup}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          )}
          {activeTab === 'review' && (
            <ReviewTab
              key={detail.id}
              lessonId={detail.id}
              review={detail.review}
              practiceRecords={practiceRecords}
              onRecordPractice={onRecordPractice}
              onResetPracticeGroup={onResetPracticeGroup}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          )}
          {activeTab === 'speaking' && (
            <SpeakingTab
              key={detail.id}
              lessonId={detail.id}
              speaking={detail.speaking}
              practiceRecords={practiceRecords}
              onRecordPractice={onRecordPractice}
              onResetPracticeGroup={onResetPracticeGroup}
              practicedTaskIds={practicedSpeakingTaskIds}
              onMarkTaskPracticed={onMarkSpeakingTaskPracticed}
              onToggleTaskPracticed={onToggleSpeakingTaskPracticed}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          )}
          {activeTab === 'writing' && (
            <WritingTab
              key={detail.id}
              writing={detail.writing}
              draft={writingDraft}
              onSaveDraft={onSaveWritingDraft}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          )}
        </div>

        {/* BOTTOM PROGRESSION BAR */}
        <footer className="lesson-footer-bar">
          {readingIncomplete ? (
            <span role="status" className="vi-sub">
              {readingHint(
                detail.reading.questions.length - lessonProgress.completedReadingQuestionIds.length,
                showVietnamese
              )}
            </span>
          ) : (
            <button
              type="button"
              className={`btn-secondary ${isCurrentDone ? 'btn-completed' : ''}`}
              aria-pressed={isCurrentDone}
              title={isCurrentDone ? undoHint(activeTab, showVietnamese) : undefined}
              onClick={() => onToggleTabCompleted(activeTab)}
            >
              <CheckCircle2 size={16} />
              <span>
                {showVietnamese
                  ? isCurrentDone
                    ? 'Đã hoàn thành mục này'
                    : 'Đánh dấu hoàn thành mục này'
                  : isCurrentDone
                    ? 'このセクションは完了済み'
                    : 'このセクションを完了にする'}
              </span>
              {isCurrentDone && <Undo2 size={16} aria-hidden="true" />}
            </button>
          )}

          {nextTab ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => onChangeTab(nextTab.id)}
            >
              <span>
                {showVietnamese
                  ? `Tiếp theo: ${nextTab.labelVi}`
                  : `次へ：${nextTab.num} ${nextTab.labelJp}`}
              </span>
              <ArrowRight size={16} />
            </button>
          ) : nextLesson ? (
            <button
              type="button"
              className="btn-primary"
              disabled={nextLessonLocked}
              onClick={() => onSwitchLesson(nextLesson.id)}
            >
              <span>
                {showVietnamese
                  ? `Chuyển sang Bài ${nextLesson.lessonNumber}`
                  : `第${nextLesson.lessonNumber}課へ進む`}
              </span>
              {nextLessonLocked ? <Lock size={16} aria-hidden="true" /> : <ArrowRight size={16} />}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={onBackHome}
            >
              <span>
                {showVietnamese ? 'Về trang chủ' : 'コース一覧へ戻る'}
              </span>
              <ArrowRight size={16} />
            </button>
          )}
          {isReopened && !readingIncomplete && (
            <p role="status" className="lesson-footer-bar__hint vi-sub">
              {showVietnamese
                ? 'Đã bỏ đánh dấu hoàn thành. Bài làm của bạn vẫn được lưu.'
                : '完了を取り消しました。解答は保存されています。'}
            </p>
          )}
          {!nextTab && nextLessonLocked && (
            <p className="lesson-footer-bar__hint vi-sub">{unlockHint}</p>
          )}
        </footer>
      </div>
    </div>
  );
}
