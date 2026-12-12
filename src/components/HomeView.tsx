import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Flame,
  Lock,
  Search,
  Sparkles,
} from 'lucide-react';
import { CATALOG_LESSONS, VOLUMES } from '../data/catalog';
import { LESSON_INDEX } from '../data/lessonIndex.generated';
import type { CatalogLesson, LessonTab, VolumeId } from '../types/lesson';
import { getLessonUnlockHint } from '../utils/lessonAccess';
import type { LessonAccess } from '../utils/lessonAccess';
import type {
  LessonProgressSummary,
  OverallProgressSummary,
} from '../utils/progress';
import { stripRuby, toReading } from '../utils/ruby';
import { RubyText } from './RubyText';
import { ViToggleButton, useViReveal } from './ViToggle';

const GRAMMAR_TAG_READINGS: [string, string][] = [
  ['気味', 'ぎみ'],
  ['最中', 'さいちゅう'],
  ['比べて', 'くらべて'],
  ['次第', 'しだい'],
  ['思います', 'おもいます'],
  ['思うと', 'おもうと'],
  ['通じて', 'つうじて'],
  ['対して', 'たいして'],
  ['以来', 'いらい'],
  ['伴って', 'ともなって'],
  ['一方', 'いっぽう'],
  ['中心', 'ちゅうしん'],
  ['応じて', 'おうじて'],
  ['問わず', 'とわず'],
  ['始める', 'はじめる'],
  ['終わる', 'おわる'],
  ['以上', 'いじょう'],
  ['上で', 'うえで'],
  ['得ない', 'えない'],
  ['得る', 'える'],
  ['通りに', 'とおりに'],
  ['関して', 'かんして'],
  ['関する', 'かんする'],
  ['基づいて', 'もとづいて'],
  ['末に', 'すえに'],
  ['先立って', 'さきだって'],
  ['際して', 'さいして'],
  ['違いない', 'ちがいない'],
  ['反面', 'はんめん'],
  ['反して', 'はんして'],
  ['関わらず', 'かかわらず'],
  ['限って', 'かぎって'],
  ['限り', 'かぎり'],
];

export function grammarTagToReading(tag: string): string {
  let out = toReading(tag);
  for (const [kanji, reading] of GRAMMAR_TAG_READINGS) {
    out = out.replaceAll(kanji, reading);
  }
  return out.toLowerCase();
}

interface HomeViewProps {
  progress: OverallProgressSummary;
  lessonAccess: LessonAccess;
  lastLessonId: string;
  lastLessonTab: LessonTab;
  showFurigana: boolean;
  showVietnamese: boolean;
  onOpenLesson: (lessonId: string, tab?: LessonTab) => void;
  onOpenGrammarIndex: () => void;
  onOpenProgress: () => void;
}

const MINI_SECTIONS: { id: LessonTab; jp: string; vi: string }[] = [
  { id: 'reading', jp: '読', vi: 'Đọc' },
  { id: 'vocab', jp: '語', vi: 'Từ' },
  { id: 'grammar', jp: '文', vi: 'NP' },
  { id: 'review', jp: '復', vi: 'Ôn' },
  { id: 'speaking', jp: '話', vi: 'Nói' },
  { id: 'writing', jp: '書', vi: 'Viết' },
];

function LessonCatalogCard({
  lesson,
  lp,
  isUnlocked,
  unlockHint,
  resumeTab,
  showFurigana,
  showVietnamese,
  onOpenLesson,
}: {
  lesson: CatalogLesson;
  lp?: LessonProgressSummary;
  isUnlocked: boolean;
  unlockHint?: string;
  resumeTab: LessonTab;
  showFurigana: boolean;
  showVietnamese: boolean;
  onOpenLesson: (lessonId: string, tab?: LessonTab) => void;
}) {
  const cardViReveal = useViReveal(showVietnamese);
  const pct = lp?.overallPercent ?? 0;
  const doneTabs = lp?.completedTabs.length ?? 0;
  const isFinished = doneTabs >= 6;
  const canResume = pct > 0 || (lp && Object.values(lp.sections).some((section) => section.isReopened));

  return (
    <article
      className={`lesson-card ${
        isUnlocked ? 'lesson-card--available' : 'lesson-card--locked'
      }`}
    >
      <div className="lesson-card__top">
        <div className="lesson-card__number-row">
          <span className="lesson-num-pill">
            {showVietnamese
              ? `第${lesson.lessonNumber}課 · Bài ${lesson.lessonNumber}`
              : `第${lesson.lessonNumber}課`}
          </span>
          <span className="page-ref">
            {showVietnamese
              ? `tr.${lesson.bookPageStart}`
              : `P.${lesson.bookPageStart}`}
          </span>
        </div>
        <div className="line-action-group">
          {cardViReveal.showButton && (
            <ViToggleButton
              open={cardViReveal.isLocalOpen}
              onToggle={cardViReveal.toggle}
              label={`第${lesson.lessonNumber}課のベトナム語訳を表示`}
            />
          )}
          {isUnlocked ? (
            isFinished ? (
              <span className="ready-pill ready-pill--done">
                <CheckCircle2 size={13} />{' '}
                {showVietnamese ? 'Hoàn thành' : '完了'}
              </span>
            ) : (
              <span className="ready-pill">
                {showVietnamese ? 'Sẵn sàng học' : '学習可能'}
              </span>
            )
          ) : (
            <span className="locked-pill">
              <Lock size={12} aria-hidden="true" />{' '}
              {lesson.available
                ? (showVietnamese ? 'Đang khóa' : 'ロック中')
                : (showVietnamese ? 'Sắp cập nhật' : '準備中')}
            </span>
          )}
        </div>
      </div>

      {lesson.previewImage && (
        <div className="lesson-card__thumb">
          <img
            src={lesson.previewImage}
            alt={`第${lesson.lessonNumber}課 テキストイラスト`}
            loading="lazy"
          />
        </div>
      )}

      <h3 className="lesson-card__title jp-serif">
        <RubyText text={lesson.title} showFurigana={showFurigana} />
      </h3>
      {cardViReveal.isShown && (
        <p className="lesson-card__title-vi">{lesson.titleVi}</p>
      )}

      <div className="lesson-card__goal">
        <span className="goal-tag">目標</span>
        <div>
          <div className="jp-text">
            <RubyText text={lesson.goal} showFurigana={showFurigana} />
          </div>
          {cardViReveal.isShown && (
            <div className="vi-sub">{lesson.goalVi}</div>
          )}
        </div>
      </div>

      <div className="grammar-tag-row">
        {lesson.grammarTags.map((tag) => (
          <span key={tag} className="grammar-tag">
            {tag}
          </span>
        ))}
      </div>

      {isUnlocked ? (
        <div className="lesson-card__footer lesson-card__footer--stack">
          <div className="lesson-card__mini-row">
            <div className="mini-section-pills" aria-label="各セクションの進捗">
              {MINI_SECTIONS.map((sec) => {
                const m = lp?.sections[sec.id];
                const stateCls = m?.isCompleted
                  ? 'mini-pill--done'
                  : m?.isReopened || (m?.ratio ?? 0) > 0
                    ? 'mini-pill--started'
                    : '';
                return (
                  <span
                    key={sec.id}
                    className={`mini-pill ${stateCls}`}
                    title={
                      showVietnamese
                        ? `${sec.vi}: ${m?.done ?? 0}/${m?.total ?? 0}`
                        : `${sec.jp}：${m?.done ?? 0}/${m?.total ?? 0}`
                    }
                  >
                    {sec.jp}
                  </span>
                );
              })}
            </div>
            <span className="lesson-card__progress-text">
              <strong>{pct}%</strong> · {doneTabs}/6
            </span>
          </div>

          <div className="lesson-card__footer-action-row">
            <div className="lesson-card__progress">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => onOpenLesson(lesson.id, resumeTab)}
            >
              <span>
                {showVietnamese
                  ? canResume
                    ? 'Học tiếp'
                    : 'Vào học'
                  : canResume
                    ? '続きから'
                    : '学習する'}
              </span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      ) : lesson.available && unlockHint && (
        <div className="lesson-card__footer lesson-card__footer--locked">
          <span className="vi-sub">{unlockHint}</span>
        </div>
      )}
    </article>
  );
}

export function HomeView({
  progress,
  lessonAccess,
  lastLessonId,
  lastLessonTab,
  showFurigana,
  showVietnamese,
  onOpenLesson,
  onOpenGrammarIndex,
  onOpenProgress,
}: HomeViewProps) {
  const [activeVolume, setActiveVolume] = useState<VolumeId>('vol3');
  const [query, setQuery] = useState('');

  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_LESSONS.filter((lesson) => {
      if (lesson.volume !== activeVolume) return false;
      if (!q) return true;
      const entry = LESSON_INDEX[lesson.id];
      const detailGrammarMatch = entry
        ? entry.grammar.some(
            (gp) =>
              stripRuby(gp.pattern).toLowerCase().includes(q) ||
              toReading(gp.pattern).toLowerCase().includes(q)
          ) ||
          stripRuby(entry.reviewPattern).toLowerCase().includes(q) ||
          toReading(entry.reviewPattern).toLowerCase().includes(q)
        : false;
      return (
        `bài ${lesson.lessonNumber}`.includes(q) ||
        `第${lesson.lessonNumber}課`.includes(q) ||
        stripRuby(lesson.title).toLowerCase().includes(q) ||
        toReading(lesson.title).toLowerCase().includes(q) ||
        lesson.titleVi.toLowerCase().includes(q) ||
        stripRuby(lesson.commTheme).toLowerCase().includes(q) ||
        toReading(lesson.commTheme).toLowerCase().includes(q) ||
        lesson.commThemeVi.toLowerCase().includes(q) ||
        lesson.grammarTags.some(
          (g) =>
            stripRuby(g).toLowerCase().includes(q) ||
            grammarTagToReading(g).includes(q)
        ) ||
        detailGrammarMatch
      );
    });
  }, [activeVolume, query]);

  const volumeMeta = VOLUMES[activeVolume];

  const { unlockedIds, nextLesson } = lessonAccess;
  const resumeLesson = unlockedIds.has(lastLessonId)
    ? CATALOG_LESSONS.find((lesson) => lesson.id === lastLessonId)
    : nextLesson ?? CATALOG_LESSONS.find((lesson) => lesson.available);
  const unlockHint = nextLesson && getLessonUnlockHint(nextLesson.lessonNumber, showVietnamese);

  return (
    <div className="home-container">
      {/* HERO BANNER */}
      <section className="hero-card">
        <div className="hero-card__content">
          <div className="hero-eyebrow">
            <BookOpen size={15} />
            <span>
              {showVietnamese
                ? 'Giáo trình chính thống · 専門教育出版 (Senmon Kyouiku)'
                : '専門教育出版 · 初級から上級までの一貫シリーズ'}
            </span>
          </div>
          <h1 className="hero-title">
            <span className="hero-title__jp jp-serif">学ぼう！にほんご</span>
            <span className="hero-title__vi">
              {showVietnamese
                ? 'Tự học tiếng Nhật theo lộ trình sách Manabou'
                : '初中級・中級 オンライン自習ノート'}
            </span>
          </h1>
          <p className="hero-desc">
            {showVietnamese ? (
              <>
                Toàn bộ bài đọc, từ vựng, ngữ pháp trọng tâm, bí quyết giao tiếp, luyện nói nhập vai,
                luyện viết và <strong>hình minh họa gốc từ sách Manabou! Nihongo Vol. 3 &amp; 4</strong>.
                Mặc định hiển thị <strong>100% tiếng Nhật</strong> — gặp câu nào chưa hiểu chỉ cần bấm nút{' '}
                <strong>訳</strong> để xem dịch tiếng Việt cho riêng câu đó.
              </>
            ) : (
              <>
                テキスト『<strong>学ぼう！にほんご Vol.3・Vol.4</strong>』の本文・新出語彙・重要な文型・復習と関連表現・応用練習（話す／書く）と
                <strong>テキストイラスト</strong>を完全収録。基本は<strong>日本語のみ</strong>で学習し、分からない文だけ
                <strong>「訳」</strong>ボタンでベトナム語訳を確認できます。
              </>
            )}
          </p>

          <div className="hero-actions">
            {resumeLesson && (
              <button
                type="button"
                className="btn-primary btn-lg"
                onClick={() =>
                  onOpenLesson(
                    resumeLesson.id,
                    resumeLesson.id === lastLessonId ? lastLessonTab : 'reading'
                  )
                }
              >
                <span>
                  {showVietnamese
                    ? `Bắt đầu / Tiếp tục Bài ${resumeLesson.lessonNumber}`
                    : `第${resumeLesson.lessonNumber}課を学習する`}
                </span>
                <ArrowRight size={17} />
              </button>
            )}
            <button
              type="button"
              className="btn-secondary btn-lg"
              onClick={onOpenGrammarIndex}
            >
              <Sparkles size={16} />
              <span>
                {showVietnamese ? 'Tra cứu ngữ pháp' : '新出文型一覧'}
              </span>
            </button>
            <button
              type="button"
              className="btn-secondary btn-lg"
              onClick={onOpenProgress}
            >
              <BarChart3 size={16} />
              <span>
                {showVietnamese
                  ? `Tiến độ (${progress.overallPercent}%)`
                  : `学習進捗（${progress.overallPercent}%）`}
              </span>
            </button>
          </div>
        </div>

        {/* PROGRESS SUMMARY PANEL */}
        <aside className="hero-stats">
          <div className="stat-box">
            <div className="stat-box__top">
              <span className="stat-label">
                {showVietnamese ? 'Tiến độ tổng thể' : '総合学習進捗'}
              </span>
              <span className="streak-pill">
                <Flame size={13} />
                <span>
                  {showVietnamese
                    ? `${progress.streak.currentStreak} ngày liên tiếp`
                    : `${progress.streak.currentStreak}日連続`}
                </span>
              </span>
            </div>
            <strong className="stat-value">
              {progress.overallPercent}%{' '}
              <span className="stat-denom">
                ({progress.completedTabsTotal}/{progress.maxTabsTotal}{' '}
                {showVietnamese ? 'mục' : 'セクション'})
              </span>
            </strong>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress.overallPercent}%` }}
              />
            </div>
          </div>

          <div className="stat-box">
            <span className="stat-label">
              {showVietnamese ? 'Từ vựng đã thuộc' : '習得済み語彙'}
            </span>
            <strong className="stat-value">
              {progress.vocabMasteredTotal}{' '}
              <span className="stat-denom">
                / {progress.vocabTotal} {showVietnamese ? 'từ' : '語'}
              </span>
            </strong>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    progress.vocabTotal
                      ? Math.round(
                          (progress.vocabMasteredTotal / progress.vocabTotal) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="stat-box">
            <span className="stat-label">
              {showVietnamese ? 'Bài tập đã hoàn thành' : '練習問題の達成'}
            </span>
            <strong className="stat-value">
              {progress.practiceCompletedTotal}{' '}
              <span className="stat-denom">
                / {progress.practiceTotal} {showVietnamese ? 'câu' : '問'}
              </span>
            </strong>
            <span className="stat-hint">
              {showVietnamese
                ? `${unlockedIds.size} / ${progress.lessonsAvailable} bài đã mở`
                : `学習可能 ${unlockedIds.size} / ${progress.lessonsAvailable} 課`}
            </span>
          </div>
        </aside>
      </section>

      {/* VOLUME SWITCHER + SEARCH */}
      <section className="catalog-section">
        <div className="catalog-toolbar">
          <div
            className="volume-tabs"
            role="tablist"
            aria-label={showVietnamese ? 'Chọn tập sách' : 'テキスト巻を選択'}
          >
            {(['vol3', 'vol4'] as VolumeId[]).map((vid) => {
              const v = VOLUMES[vid];
              const isActive = activeVolume === vid;
              return (
                <button
                  key={vid}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`volume-tab ${
                    isActive ? 'volume-tab--active' : ''
                  } ${vid === 'vol4' ? 'volume-tab--indigo' : ''}`}
                  onClick={() => setActiveVolume(vid)}
                >
                  <span className="volume-tab__badge">{v.jlpt}</span>
                  <span className="volume-tab__text">
                    <strong>
                      {vid === 'vol3' ? 'Vol. 3 初中級' : 'Vol. 4 中級'}
                    </strong>
                    <small>
                      {showVietnamese ? v.lessonRange : v.lessonRangeJp}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="search-box search-box--catalog">
            <Search size={16} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                showVietnamese
                  ? 'Tìm theo số bài, tiêu đề hoặc mẫu ngữ pháp (vd: 気味, おかげで)...'
                  : '課・タイトル・文型で検索（例：気味、おかげで）...'
              }
              aria-label={showVietnamese ? 'Tìm kiếm bài học' : '課を検索'}
            />
          </div>
        </div>

        <div
          className={`volume-info-strip ${
            activeVolume === 'vol4' ? 'volume-info-strip--indigo' : ''
          }`}
        >
          <div className="volume-info-main">
            <img
              src={volumeMeta.coverImage}
              alt={volumeMeta.titleJp}
              className="volume-cover-thumb"
              loading="lazy"
            />
            <div>
              <h2>{showVietnamese ? volumeMeta.titleVi : volumeMeta.titleJp}</h2>
              <p>
                {showVietnamese
                  ? volumeMeta.descriptionVi
                  : volumeMeta.descriptionJp}
              </p>
            </div>
          </div>
          <div className="volume-info-meta">
            <span className="meta-chip">{volumeMeta.jlpt}</span>
            <span className="meta-chip">
              {showVietnamese ? volumeMeta.hours : volumeMeta.hoursJp}
            </span>
          </div>
        </div>

        {/* LESSON GRID */}
        {filteredLessons.length === 0 ? (
          <div className="card empty-state">
            {showVietnamese
              ? `Không tìm thấy bài học nào khớp với từ khóa "${query}".`
              : `「${query}」に一致する課が見つかりませんでした。`}
          </div>
        ) : (
          <div className="lesson-grid">
            {filteredLessons.map((lesson) => (
              <LessonCatalogCard
                key={lesson.id}
                lesson={lesson}
                lp={progress.perLesson[lesson.id]}
                isUnlocked={unlockedIds.has(lesson.id)}
                unlockHint={unlockHint && getLessonUnlockHint(lesson.lessonNumber - 1, showVietnamese)}
                resumeTab={lesson.id === lastLessonId ? lastLessonTab : 'reading'}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
                onOpenLesson={onOpenLesson}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
