import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookMarked, Search } from 'lucide-react';
import { CATALOG_LESSONS } from '../data/catalog';
import { LESSON_INDEX } from '../data/lessonIndex.generated';
import type { LessonTab } from '../types/lesson';
import type { LessonAccess } from '../utils/lessonAccess';
import { stripRuby, toReading } from '../utils/ruby';
import { RubyText } from './RubyText';
import { ViToggleButton, useViReveal } from './ViToggle';

interface GrammarIndexViewProps {
  lessonAccess: LessonAccess;
  showFurigana: boolean;
  showVietnamese: boolean;
  onBackHome: () => void;
  onOpenLesson: (lessonId: string, tab?: LessonTab) => void;
}

interface GrammarEntry {
  lessonId: string;
  lessonNumber: number;
  pattern: string;
  patternVi: string;
  explanationVi: string;
  exampleJp: string;
  exampleVi: string;
}

function GrammarIndexRow({
  item,
  showFurigana,
  showVietnamese,
  onOpenLesson,
}: {
  item: GrammarEntry;
  showFurigana: boolean;
  showVietnamese: boolean;
  onOpenLesson: (lessonId: string, tab?: LessonTab) => void;
}) {
  const reveal = useViReveal(showVietnamese);

  return (
    <div className="grammar-index-row">
      <div className="grammar-index-row__main">
        <div className="grammar-index-row__top">
          <span className="lesson-num-pill">
            {showVietnamese
              ? `第${item.lessonNumber}課 · Bài ${item.lessonNumber}`
              : `第${item.lessonNumber}課`}
          </span>
          <h3 className="jp-text grammar-index-row__pattern">
            <RubyText text={item.pattern} showFurigana={showFurigana} />
          </h3>
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label={`${stripRuby(item.pattern)}のベトナム語訳を表示`}
            />
          )}
        </div>
        {reveal.isShown && (
          <p className="grammar-index-row__meaning">{item.patternVi}</p>
        )}
        {item.exampleJp && (
          <div className="grammar-index-row__ex">
            <div className="jp-text">
              <RubyText text={item.exampleJp} showFurigana={showFurigana} />
            </div>
            {reveal.isShown && <div className="vi-sub">{item.exampleVi}</div>}
          </div>
        )}
      </div>

      <button
        type="button"
        className="btn-secondary btn-sm"
        onClick={() => onOpenLesson(item.lessonId, 'grammar')}
      >
        <span>
          {showVietnamese
            ? `Học bài ${item.lessonNumber}`
            : `第${item.lessonNumber}課へ`}
        </span>
        <ArrowRight size={14} />
      </button>
    </div>
  );
}

export function GrammarIndexView({
  lessonAccess,
  showFurigana,
  showVietnamese,
  onBackHome,
  onOpenLesson,
}: GrammarIndexViewProps) {
  const [query, setQuery] = useState('');

  const entries = useMemo(() => {
    const list: GrammarEntry[] = [];

    for (const cat of CATALOG_LESSONS) {
      if (!lessonAccess.unlockedIds.has(cat.id)) continue;
      const entry = LESSON_INDEX[cat.id];
      if (!entry) continue;
      for (const point of entry.grammar) {
        list.push({
          lessonId: cat.id,
          lessonNumber: cat.lessonNumber,
          ...point,
        });
      }
    }
    return list;
  }, [lessonAccess.unlockedIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        stripRuby(e.pattern).toLowerCase().includes(q) ||
        toReading(e.pattern).toLowerCase().includes(q) ||
        e.patternVi.toLowerCase().includes(q) ||
        e.explanationVi.toLowerCase().includes(q) ||
        `bài ${e.lessonNumber}`.includes(q) ||
        `第${e.lessonNumber}課`.includes(q)
    );
  }, [entries, query]);

  return (
    <div className="home-container">
      <div className="subpage-header">
        <button type="button" className="ghost-btn" onClick={onBackHome}>
          <ArrowLeft size={16} />
          <span>
            {showVietnamese ? 'Quay lại danh sách bài' : 'コース一覧へ戻る'}
          </span>
        </button>
      </div>

      <div className="card">
        <div className="vocab-toolbar__top">
          <div>
            <div className="card-header-bar__left">
              <BookMarked size={20} className="accent-icon" />
              <h1 className="section-title">
                {showVietnamese
                  ? '新出文型一覧 · Tổng hợp ngữ pháp trọng tâm'
                  : '新出文型一覧'}
              </h1>
            </div>
            <p className="vi-sub">
              {showVietnamese
                ? 'Tra cứu nhanh toàn bộ mẫu câu mới trong các bài đã mở và mở thẳng vào bài tập luyện.'
                : '学習できる課の重要な文型を一覧で確認し、該当課の練習へ移動できます。'}
            </p>
          </div>
          <div className="search-box">
            <Search size={15} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                showVietnamese ? 'Lọc mẫu ngữ pháp...' : '文型を検索...'
              }
              aria-label={showVietnamese ? 'Lọc mẫu ngữ pháp' : '文型を検索'}
            />
          </div>
        </div>

        <div className="grammar-index-list">
          {filtered.length === 0 ? (
            <div className="empty-state">
              {showVietnamese
                ? 'Không tìm thấy mẫu ngữ pháp nào khớp.'
                : '一致する文型が見つかりませんでした。'}
            </div>
          ) : (
            filtered.map((item) => (
              <GrammarIndexRow
                key={`${item.lessonId}-${item.pattern}`}
                item={item}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
                onOpenLesson={onOpenLesson}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
