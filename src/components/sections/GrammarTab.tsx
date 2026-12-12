import { BookOpenCheck } from 'lucide-react';
import type {
  PracticeProgressEntry,
  RecordPracticeResult,
} from '../../hooks/useStudyStore';
import type {
  BilingualLine,
  GrammarPoint,
  GrammarSubPattern,
} from '../../types/lesson';
import { PracticeGroupCard } from '../PracticeGroupCard';
import { RubyText } from '../RubyText';
import { SpeakButton } from '../SpeakButton';
import { TextbookFigure } from '../TextbookFigure';
import { ViToggleButton, useViReveal } from '../ViToggle';

interface GrammarTabProps {
  lessonId: string;
  grammarPoints: GrammarPoint[];
  practiceRecords: Record<string, PracticeProgressEntry>;
  onRecordPractice: RecordPracticeResult;
  onResetPracticeGroup: (itemIds: string[]) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

function GrammarExampleLine({
  ex,
  showFurigana,
  showVietnamese,
}: {
  ex: BilingualLine;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <div className="example-line">
      <div className="example-line__top">
        <p className="jp-reading">
          <RubyText text={ex.jp} showFurigana={showFurigana} />
        </p>
        <div className="line-action-group">
          <SpeakButton text={ex.jp} compact />
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label="例文のベトナム語訳を表示"
            />
          )}
        </div>
      </div>
      {reveal.isShown && <p className="example-line__vi">{ex.vi}</p>}
    </div>
  );
}

function GrammarSubPatternBlock({
  sub,
  showFurigana,
  showVietnamese,
}: {
  sub: GrammarSubPattern;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const nuanceReveal = useViReveal(showVietnamese);
  return (
    <div className="subpattern-block">
      <div className="subpattern-head">
        <span className="badge-pill badge-pill--warm">{sub.label}</span>
        <span className="formula-pill jp-text">
          <RubyText text={sub.formula} showFurigana={showFurigana} />
        </span>
        <span className="nuance-jp jp-text">
          <RubyText text={sub.nuanceJp} showFurigana={showFurigana} />
        </span>
        {nuanceReveal.showButton && (
          <ViToggleButton
            open={nuanceReveal.isLocalOpen}
            onToggle={nuanceReveal.toggle}
            label={`${sub.label}の説明のベトナム語訳を表示`}
          />
        )}
      </div>
      {nuanceReveal.isShown && <p className="subpattern-vi">{sub.nuanceVi}</p>}

      <div className="example-box">
        {sub.examples.map((ex, eIdx) => (
          <GrammarExampleLine
            key={eIdx}
            ex={ex}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
        ))}
      </div>
    </div>
  );
}

function GrammarPointCard({
  lessonId,
  gp,
  practiceRecords,
  onRecordPractice,
  onResetPracticeGroup,
  showFurigana,
  showVietnamese,
}: {
  lessonId: string;
  gp: GrammarPoint;
  practiceRecords: Record<string, PracticeProgressEntry>;
  onRecordPractice: RecordPracticeResult;
  onResetPracticeGroup: (itemIds: string[]) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const explainReveal = useViReveal(showVietnamese);

  return (
    <article className="card grammar-card">
      <div className="grammar-card__banner grammar-card__banner--between">
        <div className="grammar-card__banner-left">
          <span className="grammar-num-box">{gp.number}</span>
          <div>
            <h3 className="grammar-pattern jp-text">
              <RubyText text={gp.pattern} showFurigana={showFurigana} />
            </h3>
            {explainReveal.isShown && (
              <p className="grammar-pattern-vi">{gp.patternVi}</p>
            )}
          </div>
        </div>
        {explainReveal.showButton && (
          <ViToggleButton
            open={explainReveal.isLocalOpen}
            onToggle={explainReveal.toggle}
            compact={false}
            text="解説訳"
            label={`文型${gp.number}のベトナム語解説を表示`}
          />
        )}
      </div>

      {explainReveal.isShown && (
        <div className="grammar-explain-box">{gp.explanationVi}</div>
      )}

      <div className="subpattern-list">
        {gp.subPatterns.map((sub, idx) => (
          <GrammarSubPatternBlock
            key={idx}
            sub={sub}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
        ))}
      </div>

      {gp.illustration && (
        <div className="grammar-figure-wrap">
          <TextbookFigure
            illustration={gp.illustration}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
            compact
          />
        </div>
      )}

      <div className="grammar-practices">
        {gp.practices.map((practice) => (
          <PracticeGroupCard
            key={practice.id}
            lessonId={lessonId}
            group={practice}
            practiceRecords={practiceRecords}
            onRecordPractice={onRecordPractice}
            onResetPracticeGroup={onResetPracticeGroup}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
        ))}
      </div>
    </article>
  );
}

export function GrammarTab({
  lessonId,
  grammarPoints,
  practiceRecords,
  onRecordPractice,
  onResetPracticeGroup,
  showFurigana,
  showVietnamese,
}: GrammarTabProps) {
  return (
    <div className="section-stack">
      <div className="section-banner">
        <BookOpenCheck size={20} className="accent-icon" />
        <div>
          <h2 className="section-title">
            {showVietnamese
              ? '重要な文型と表現 — Ngữ pháp & Mẫu câu trọng tâm'
              : '重要な文型と表現'}
          </h2>
          <p className="vi-sub">
            {showVietnamese
              ? 'Mỗi mẫu câu gồm công thức kết hợp, ví dụ gốc trong sách Manabou và bài tập vận dụng trực tiếp.'
              : '接続の形・例文を確認しながら、下の練習問題で使い方を身につけましょう。'}
          </p>
        </div>
      </div>

      {grammarPoints.map((gp) => (
        <GrammarPointCard
          key={gp.id}
          lessonId={lessonId}
          gp={gp}
          practiceRecords={practiceRecords}
          onRecordPractice={onRecordPractice}
          onResetPracticeGroup={onResetPracticeGroup}
          showFurigana={showFurigana}
          showVietnamese={showVietnamese}
        />
      ))}
    </div>
  );
}
