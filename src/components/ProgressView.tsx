import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  Compass,
  Download,
  FilePenLine,
  Flame,
  Layers,
  Lock,
  MessageCircle,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { CATALOG_LESSONS } from '../data/catalog';
import { toLocalDateKey } from '../hooks/useStudyStore';
import type { StudyState } from '../hooks/useStudyStore';
import type { CatalogLesson, LessonTab } from '../types/lesson';
import { getLessonUnlockHint } from '../utils/lessonAccess';
import type { LessonAccess } from '../utils/lessonAccess';
import type {
  LessonProgressSummary,
  OverallProgressSummary,
} from '../utils/progress';
import { RubyText } from './RubyText';
import { ViToggleButton, useViReveal } from './ViToggle';

interface ProgressViewProps {
  state: StudyState;
  progress: OverallProgressSummary;
  lessonAccess: LessonAccess;
  showFurigana: boolean;
  showVietnamese: boolean;
  onBackHome: () => void;
  onOpenLesson: (lessonId: string, tab?: LessonTab) => void;
  onImportProgress: (raw: unknown) => boolean;
  onResetProgress: () => void;
}

const TAB_META: {
  id: LessonTab;
  jp: string;
  vi: string;
  icon: ReactNode;
}[] = [
  { id: 'reading', jp: '本文・質問', vi: 'Bài đọc', icon: <BookOpen size={14} /> },
  { id: 'vocab', jp: '新出語彙', vi: 'Từ vựng', icon: <Layers size={14} /> },
  { id: 'grammar', jp: '重要な文型', vi: 'Ngữ pháp', icon: <BookOpenCheck size={14} /> },
  { id: 'review', jp: '復習・表現', vi: 'Ôn tập', icon: <Compass size={14} /> },
  { id: 'speaking', jp: '話す', vi: 'Luyện nói', icon: <MessageCircle size={14} /> },
  { id: 'writing', jp: '書く', vi: 'Luyện viết', icon: <FilePenLine size={14} /> },
];

function formatDateShort(iso?: string, showVi?: boolean): string {
  if (!iso) return showVi ? 'Chưa học' : '未学習';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return showVi ? 'Chưa học' : '未学習';
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return showVi ? `${day}/${m}` : `${m}月${day}日`;
}

function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

function ProgressLessonCard({
  lesson,
  lp,
  resumeTab,
  isUnlocked,
  unlockHint,
  showFurigana,
  showVietnamese,
  onOpenLesson,
}: {
  lesson: CatalogLesson;
  lp: LessonProgressSummary;
  resumeTab: LessonTab;
  isUnlocked: boolean;
  unlockHint?: string;
  showFurigana: boolean;
  showVietnamese: boolean;
  onOpenLesson: (lessonId: string, tab?: LessonTab) => void;
}) {
  const titleReveal = useViReveal(showVietnamese);

  return (
    <article className="card progress-lesson-card">
      <div className="progress-lesson-card__top">
        <div className="progress-lesson-card__main">
          <div className="progress-lesson-card__meta">
            <span className="lesson-num-pill">
              {showVietnamese
                ? `第${lesson.lessonNumber}課 · Bài ${lesson.lessonNumber}`
                : `第${lesson.lessonNumber}課`}
            </span>
            <span className="muted-tag">
              {showVietnamese ? 'Học gần nhất: ' : '最終学習：'}
              {formatDateShort(lp.lastStudiedAt, showVietnamese)}
            </span>
            {lp.quizBest && (
              <span className="meta-chip">
                {showVietnamese
                  ? `Quiz tốt nhất: ${lp.quizBest.bestScore}/${lp.quizBest.total}`
                  : `語彙クイズ最高：${lp.quizBest.bestScore}/${lp.quizBest.total}`}
              </span>
            )}
          </div>
          <div className="progress-lesson-card__title-row">
            <h3 className="progress-lesson-card__title jp-serif">
              <RubyText text={lesson.title} showFurigana={showFurigana} />
            </h3>
            {titleReveal.showButton && (
              <ViToggleButton
                open={titleReveal.isLocalOpen}
                onToggle={titleReveal.toggle}
                label={`第${lesson.lessonNumber}課タイトルのベトナム語訳を表示`}
              />
            )}
          </div>
          {titleReveal.isShown && <p className="vi-sub">{lesson.titleVi}</p>}
        </div>

        <div className="progress-lesson-card__right">
          <div className="progress-lesson-pct">{lp.overallPercent}%</div>
          {isUnlocked ? (
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => onOpenLesson(lesson.id, resumeTab)}
            >
              <span>{showVietnamese ? 'Mở bài học' : '学習を開く'}</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <span className="locked-pill" title={unlockHint}>
              <Lock size={12} aria-hidden="true" />
              {showVietnamese ? 'Đang khóa' : 'ロック中'}
            </span>
          )}
        </div>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${lp.overallPercent}%` }}
        />
      </div>

      <div className="progress-skill-grid">
        {TAB_META.map((t) => {
          const sec = lp.sections[t.id];
          const pct = sec.isCompleted
            ? 100
            : sec.ratio > 0
              ? Math.min(99, Math.max(1, Math.round(sec.ratio * 100)))
              : 0;
          return (
            <button
              key={t.id}
              type="button"
              className={`skill-progress-tile ${
                sec.isCompleted
                  ? 'skill-progress-tile--done'
                  : sec.isReopened || pct > 0
                    ? 'skill-progress-tile--started'
                    : ''
              }`}
              disabled={!isUnlocked}
              onClick={() => onOpenLesson(lesson.id, t.id)}
            >
              <div className="skill-progress-tile__head">
                <span className="skill-progress-tile__label">
                  {t.icon}
                  <span>{showVietnamese ? t.vi : t.jp}</span>
                </span>
                {sec.isCompleted && (
                  <CheckCircle2 size={14} className="badge-ok-icon" />
                )}
              </div>
              <div className="skill-progress-tile__nums">
                <strong>
                  {sec.done}/{sec.total}
                </strong>
                <span>{sec.isReopened ? (showVietnamese ? 'Đang ôn' : '復習中') : `${pct}%`}</span>
              </div>
            </button>
          );
        })}
      </div>
    </article>
  );
}

export function ProgressView({
  state,
  progress,
  lessonAccess,
  showFurigana,
  showVietnamese,
  onBackHome,
  onOpenLesson,
  onImportProgress,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>(
    'idle'
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const availableLessons = CATALOG_LESSONS.filter((l) => l.available);
  const { nextLesson, unlockedIds } = lessonAccess;
  const unlockHint = nextLesson && getLessonUnlockHint(nextLesson.lessonNumber, showVietnamese);

  const handleExportJson = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `manabou-progress-${toLocalDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Ignore in headless/non-DOM environments
    }
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await readFileText(file);
      const parsed: unknown = JSON.parse(text);
      const ok = onImportProgress(parsed);
      setImportStatus(ok ? 'success' : 'error');
    } catch {
      setImportStatus('error');
    }
  };

  return (
    <div className="home-container">
      <div className="subpage-header">
        <button type="button" className="ghost-btn" onClick={onBackHome}>
          <ArrowLeft size={16} />
          <span>{showVietnamese ? 'Quay lại danh sách bài' : 'コース一覧へ戻る'}</span>
        </button>
      </div>

      {/* OVERVIEW HEADER + KPI CARDS */}
      <section className="card progress-hero-card">
        <div className="progress-hero__top">
          <div>
            <div className="card-header-bar__left">
              <BarChart3 size={20} className="accent-icon" />
              <h1 className="section-title">
                {showVietnamese
                  ? '学習進捗 · Bảng theo dõi tiến độ học tập'
                  : '学習進捗ダッシュボード'}
              </h1>
            </div>
            <p className="vi-sub">
              {showVietnamese
                ? 'Tự động ghi nhận kết quả bài tập, từ vựng đã thuộc, điểm quiz, hội thoại đã luyện và bài viết của bạn.'
                : '本文の質問・語彙習得・文型練習・クイズ結果・会話練習・作文の進捗を自動で記録します。'}
            </p>
          </div>

          <div className="progress-overall-ring" aria-label="総合進捗率">
            <strong>{progress.overallPercent}%</strong>
            <span>{showVietnamese ? 'Tổng tiến độ' : '総合進捗'}</span>
          </div>
        </div>

        <div className="progress-kpi-grid">
          <div className="kpi-card">
            <div className="kpi-card__head">
              <Flame size={16} className="accent-icon" />
              <span>{showVietnamese ? 'Chuỗi ngày học' : '連続学習'}</span>
            </div>
            <strong className="kpi-card__val">
              {progress.streak.currentStreak}
              <small>{showVietnamese ? ' ngày' : ' 日'}</small>
            </strong>
            <span className="kpi-card__sub">
              {showVietnamese
                ? `Tổng ${progress.streak.totalDays} ngày · Kỷ lục ${progress.streak.longestStreak} ngày`
                : `累計 ${progress.streak.totalDays}日 · 最長 ${progress.streak.longestStreak}日`}
            </span>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__head">
              <CheckCircle2 size={16} className="badge-ok-icon" />
              <span>{showVietnamese ? 'Mục đã hoàn thành' : '完了セクション'}</span>
            </div>
            <strong className="kpi-card__val">
              {progress.completedTabsTotal}
              <small> / {progress.maxTabsTotal}</small>
            </strong>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    progress.maxTabsTotal
                      ? Math.round(
                          (progress.completedTabsTotal / progress.maxTabsTotal) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__head">
              <Layers size={16} className="accent-icon" />
              <span>{showVietnamese ? 'Từ vựng đã thuộc' : '習得済み語彙'}</span>
            </div>
            <strong className="kpi-card__val">
              {progress.vocabMasteredTotal}
              <small> / {progress.vocabTotal}</small>
            </strong>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    progress.vocabTotal
                      ? Math.round(
                          (progress.vocabMasteredTotal / progress.vocabTotal) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__head">
              <Award size={16} className="accent-icon" />
              <span>{showVietnamese ? 'Bài tập đã hoàn thành' : '練習問題の達成'}</span>
            </div>
            <strong className="kpi-card__val">
              {progress.practiceCompletedTotal}
              <small> / {progress.practiceTotal}</small>
            </strong>
            <span className="kpi-card__sub">
              {showVietnamese
                ? `Tự chấm đúng: ${progress.practiceCorrectTotal}/${progress.practiceDeterministicTotal} câu`
                : `自動採点 正解：${progress.practiceCorrectTotal}/${progress.practiceDeterministicTotal}問`}
            </span>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    progress.practiceTotal
                      ? Math.round(
                          (progress.practiceCompletedTotal /
                            progress.practiceTotal) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* 14-DAY ACTIVITY CALENDAR */}
        <div className="activity-strip-block">
          <div className="activity-strip__head">
            <CalendarDays size={15} className="accent-icon" />
            <span>
              {showVietnamese
                ? 'Lịch sử học tập 14 ngày gần nhất'
                : '直近14日間の学習カレンダー'}
            </span>
          </div>
          <div className="activity-days-grid" role="list" aria-label="14日間の学習記録">
            {progress.streak.last14Days.map((day) => (
              <div
                key={day.date}
                role="listitem"
                className={`activity-day ${day.studied ? 'activity-day--active' : ''} ${
                  day.isToday ? 'activity-day--today' : ''
                }`}
                title={`${day.date} (${day.weekdayJp})`}
              >
                <span className="activity-day__wd">{day.weekdayJp}</span>
                <strong className="activity-day__num">{day.dayNum}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PER-LESSON BREAKDOWN */}
      <section className="section-stack">
        <h2 className="section-title">
          {showVietnamese
            ? '課別の学習状況 · Chi tiết tiến độ từng bài'
            : '課別の学習状況'}
        </h2>
        {unlockedIds.size < availableLessons.length && <p className="vi-sub">{unlockHint}</p>}

        {availableLessons.map((lesson) => {
          const lp = progress.perLesson[lesson.id];
          if (!lp) return null;
          return (
            <ProgressLessonCard
              key={lesson.id}
              lesson={lesson}
              lp={lp}
              isUnlocked={unlockedIds.has(lesson.id)}
              unlockHint={unlockHint}
              resumeTab={
                lesson.id === state.lastLessonId ? state.lastLessonTab : 'reading'
              }
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
              onOpenLesson={onOpenLesson}
            />
          );
        })}
      </section>

      {/* DATA MANAGEMENT FOOTER */}
      <section className="card progress-manage-card">
        <div>
          <h3 className="subsection-title">
            {showVietnamese ? 'Quản lý dữ liệu tiến độ' : '学習データの管理'}
          </h3>
          <p className="vi-sub">
            {showVietnamese
              ? 'Dữ liệu học tập được lưu cục bộ trong trình duyệt. Bạn có thể xuất sao lưu, nhập khôi phục JSON hoặc đặt lại từ đầu.'
              : '学習記録はお使いのブラウザに自動保存されています。バックアップ出力・JSON復元・リセットができます。'}
          </p>
          {importStatus === 'success' && (
            <p className="import-feedback import-feedback--ok" role="status">
              {showVietnamese
                ? 'Đã khôi phục dữ liệu học tập thành công!'
                : '学習データを復元しました！'}
            </p>
          )}
          {importStatus === 'error' && (
            <p className="import-feedback import-feedback--err" role="alert">
              {showVietnamese
                ? 'Tệp JSON không hợp lệ. Vui lòng chọn đúng tệp sao lưu Manabou.'
                : 'JSONファイルを読み込めませんでした。正しいバックアップファイルを選択してください。'}
            </p>
          )}
        </div>

        <div className="progress-manage-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only-input"
            aria-label={
              showVietnamese
                ? 'Chọn tệp JSON sao lưu để khôi phục'
                : '復元するJSONファイルを選択'
            }
            onChange={handleImportChange}
          />
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={handleExportJson}
          >
            <Download size={14} />
            <span>{showVietnamese ? 'Xuất JSON sao lưu' : 'JSONで保存'}</span>
          </button>

          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} />
            <span>{showVietnamese ? 'Nhập JSON khôi phục' : 'JSONから復元'}</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className="ghost-btn ghost-btn--sm danger-ghost-btn"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={14} />
              <span>{showVietnamese ? 'Đặt lại tiến độ' : '進捗をリセット'}</span>
            </button>
          ) : (
            <div className="reset-confirm-inline">
              <span className="vi-sub">
                {showVietnamese ? 'Xóa toàn bộ tiến độ?' : 'すべての記録を削除しますか？'}
              </span>
              <button
                type="button"
                className="btn-danger btn-sm"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setImportStatus('idle');
                }}
              >
                <Trash2 size={14} />
                <span>{showVietnamese ? 'Xác nhận xóa' : '削除する'}</span>
              </button>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                {showVietnamese ? 'Hủy' : 'キャンセル'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
