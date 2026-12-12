import {
  ArrowDown,
  CheckCircle2,
  Compass,
  Info,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import type {
  PracticeProgressEntry,
  RecordPracticeResult,
} from '../../hooks/useStudyStore';
import type {
  BilingualLine,
  DialogueLine,
  FlowStep,
  ReviewSection,
  UsageCase,
} from '../../types/lesson';
import { PracticeGroupCard } from '../PracticeGroupCard';
import { RubyText } from '../RubyText';
import { SpeakButton } from '../SpeakButton';
import { ViToggleButton, useViReveal } from '../ViToggle';

interface ReviewTabProps {
  lessonId: string;
  review: ReviewSection;
  practiceRecords: Record<string, PracticeProgressEntry>;
  onRecordPractice: RecordPracticeResult;
  onResetPracticeGroup: (itemIds: string[]) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

function ReviewExampleRow({
  ex,
  index,
  showFurigana,
  showVietnamese,
}: {
  ex: BilingualLine;
  index: number;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <div className="example-line">
      <div className="example-line__top">
        <p className="jp-reading">
          <span className="example-num">
            {['①', '②', '③', '④'][index] ?? `${index + 1}.`}
          </span>{' '}
          <RubyText text={ex.jp} showFurigana={showFurigana} />
        </p>
        <div className="line-action-group">
          <SpeakButton text={ex.jp} compact />
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label={`復習例文${index + 1}のベトナム語訳を表示`}
            />
          )}
        </div>
      </div>
      {reveal.isShown && <p className="example-line__vi">{ex.vi}</p>}
    </div>
  );
}

function OtherExprChip({
  expr,
  showFurigana,
  showVietnamese,
}: {
  expr: BilingualLine;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <div className="expr-chip">
      <div className="line-between">
        <div className="jp-text expr-chip__jp">
          <RubyText text={expr.jp} showFurigana={showFurigana} />
        </div>
        {reveal.showButton && (
          <ViToggleButton
            open={reveal.isLocalOpen}
            onToggle={reveal.toggle}
            label="表現のベトナム語訳を表示"
          />
        )}
      </div>
      {reveal.isShown && <div className="expr-chip__vi">{expr.vi}</div>}
    </div>
  );
}

function UsageDialogueRow({
  line,
  showFurigana,
  showVietnamese,
}: {
  line: DialogueLine;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <div className="usage-line">
      <span className="usage-speaker jp-text">
        <RubyText text={line.speaker} showFurigana={showFurigana} />：
      </span>
      <div className="usage-line__body">
        <div className="line-between">
          <div className="jp-text">
            <RubyText text={line.jp} showFurigana={showFurigana} />
          </div>
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label="会話例のベトナム語訳を表示"
            />
          )}
        </div>
        {reveal.isShown && <div className="vi-sub">{line.vi}</div>}
      </div>
    </div>
  );
}

function UsageCaseCard({
  uc,
  showFurigana,
  showVietnamese,
}: {
  uc: UsageCase;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const headReveal = useViReveal(showVietnamese);
  return (
    <div className={`usage-card usage-card--${uc.tone}`}>
      <div className="usage-card__head">
        <div className="line-between">
          <div className="jp-text usage-card__label">
            <RubyText text={uc.labelJp} showFurigana={showFurigana} />
          </div>
          {headReveal.showButton && (
            <ViToggleButton
              open={headReveal.isLocalOpen}
              onToggle={headReveal.toggle}
              label="場面ラベルのベトナム語訳を表示"
            />
          )}
        </div>
        {headReveal.isShown && (
          <div className="usage-card__sub">{uc.labelVi}</div>
        )}
      </div>
      <div className="usage-lines">
        {uc.lines.map((line, lIdx) => (
          <UsageDialogueRow
            key={lIdx}
            line={line}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
        ))}
      </div>
    </div>
  );
}

function FlowStepCard({
  step,
  showFurigana,
  showVietnamese,
}: {
  step: FlowStep;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <div className="flow-step">
      <div className="flow-step__badge">
        <div className="jp-text flow-step__badge-jp">
          <RubyText text={step.stepJp} showFurigana={showFurigana} />
        </div>
        {reveal.isShown && (
          <div className="flow-step__badge-vi">{step.stepVi}</div>
        )}
      </div>
      <div className="flow-step__content">
        <div className="line-between">
          <div className="jp-reading">
            <RubyText text={step.exampleJp} showFurigana={showFurigana} />
          </div>
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label="手順のベトナム語訳を表示"
            />
          )}
        </div>
        {reveal.isShown && <div className="vi-sub">{step.exampleVi}</div>}
      </div>
    </div>
  );
}

function ExtraNoteItemRow({
  item,
  showFurigana,
  showVietnamese,
}: {
  item: { jp: string; vi: string; badge?: 'ok' | 'ng' | 'tip' };
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <div className={`extra-note-item extra-note-item--${item.badge ?? 'tip'}`}>
      {item.badge === 'ok' && <CheckCircle2 size={18} className="badge-ok-icon" />}
      {item.badge === 'ng' && <XCircle size={18} className="badge-ng-icon" />}
      <div className="extra-note-item__body">
        <div className="line-between">
          <div className="jp-text">
            <RubyText text={item.jp} showFurigana={showFurigana} />
          </div>
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label="ポイントのベトナム語訳を表示"
            />
          )}
        </div>
        {reveal.isShown && <div className="vi-sub">{item.vi}</div>}
      </div>
    </div>
  );
}

export function ReviewTab({
  lessonId,
  review,
  practiceRecords,
  onRecordPractice,
  onResetPracticeGroup,
  showFurigana,
  showVietnamese,
}: ReviewTabProps) {
  const topicReveal = useViReveal(showVietnamese);
  const usageTitleReveal = useViReveal(showVietnamese);
  const adviceReveal = useViReveal(showVietnamese);
  const extraNoteReveal = useViReveal(showVietnamese);

  return (
    <div className="section-stack">
      {/* CORE REVIEW BOX */}
      <div className="card">
        <div className="review-banner review-banner--between">
          <div className="review-banner__left">
            <span className="badge-pill badge-pill--warm">復習</span>
            <div className="jp-text review-banner__topic">
              <RubyText text={review.reviewTopicJp} showFurigana={showFurigana} />
            </div>
          </div>
          {topicReveal.showButton && (
            <ViToggleButton
              open={topicReveal.isLocalOpen}
              onToggle={topicReveal.toggle}
              label="復習テーマのベトナム語訳を表示"
            />
          )}
        </div>
        {topicReveal.isShown && (
          <p className="vi-sub review-topic-vi">{review.reviewTopicVi}</p>
        )}

        <div className="review-core-box">
          <div className="review-core-pattern jp-text">
            <RubyText text={review.corePattern} showFurigana={showFurigana} />
          </div>
          <div className="formula-row">
            {review.formulas.map((f, i) => (
              <span key={i} className="formula-pill jp-text">
                <RubyText text={f} showFurigana={showFurigana} />
              </span>
            ))}
          </div>

          <div className="example-box">
            {review.examples.map((ex, i) => (
              <ReviewExampleRow
                key={i}
                ex={ex}
                index={i}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
            ))}
          </div>
        </div>

        {/* OTHER EXPRESSIONS */}
        <div className="subsection-block">
          <h3 className="subsection-title">
            {showVietnamese
              ? '【そのほかの表現】 Các cách diễn đạt liên quan'
              : '【そのほかの表現】'}
          </h3>
          <div className="expr-grid">
            {review.otherExpressions.map((expr, i) => (
              <OtherExprChip
                key={i}
                expr={expr}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
            ))}
          </div>
        </div>

        {/* USAGE COMPARISON */}
        <div className="subsection-block">
          <div className="line-between subsection-head-row">
            <h3 className="subsection-title">
              【<RubyText text={review.usageTitleJp} showFurigana={showFurigana} />】{' '}
              {usageTitleReveal.isShown && <span>{review.usageTitleVi}</span>}
            </h3>
            {usageTitleReveal.showButton && (
              <ViToggleButton
                open={usageTitleReveal.isLocalOpen}
                onToggle={usageTitleReveal.toggle}
                label="使い方見出しのベトナム語訳を表示"
              />
            )}
          </div>
          <div className="usage-grid">
            {review.usageCases.map((uc, idx) => (
              <UsageCaseCard
                key={idx}
                uc={uc}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
            ))}
          </div>
        </div>
      </div>

      {/* COMMUNICATION ADVICE FLOWCARD (上手な〜) */}
      <div className="card advice-card">
        <div className="advice-card__header advice-card__header--between">
          <div className="card-header-bar__left">
            <Compass size={20} className="accent-icon" />
            <div>
              <h3 className="section-title jp-text">
                <RubyText text={review.adviceTitleJp} showFurigana={showFurigana} />
              </h3>
              {adviceReveal.isShown && (
                <p className="vi-sub">{review.adviceTitleVi}</p>
              )}
            </div>
          </div>
          {adviceReveal.showButton && (
            <ViToggleButton
              open={adviceReveal.isLocalOpen}
              onToggle={adviceReveal.toggle}
              label="アドバイスのベトナム語訳を表示"
            />
          )}
        </div>

        <div className="advice-rule">
          <Lightbulb size={18} className="advice-rule__icon" />
          <div>
            <div className="jp-text advice-rule__jp">
              <RubyText text={review.adviceRuleJp} showFurigana={showFurigana} />
            </div>
            {adviceReveal.isShown && (
              <div className="advice-rule__vi">{review.adviceRuleVi}</div>
            )}
          </div>
        </div>

        {/* STEP FLOWCHART */}
        <div className="flow-diagram">
          {review.flowSteps.map((step, idx) => (
            <div key={idx} className="flow-step-wrap">
              <FlowStepCard
                step={step}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
              {idx < review.flowSteps.length - 1 && (
                <div className="flow-arrow" aria-hidden="true">
                  <ArrowDown size={18} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* EXTRA CULTURAL / GRAMMAR NOTE */}
        {review.extraNote && (
          <div className="extra-note-box">
            <div className="extra-note-box__head extra-note-box__head--between">
              <div className="card-header-bar__left">
                <Info size={16} />
                <div>
                  <div className="jp-text extra-note-box__title">
                    <RubyText
                      text={review.extraNote.titleJp}
                      showFurigana={showFurigana}
                    />
                  </div>
                  {extraNoteReveal.isShown && (
                    <div className="vi-sub">{review.extraNote.titleVi}</div>
                  )}
                </div>
              </div>
              {extraNoteReveal.showButton && (
                <ViToggleButton
                  open={extraNoteReveal.isLocalOpen}
                  onToggle={extraNoteReveal.toggle}
                  label="コラムのベトナム語訳を表示"
                />
              )}
            </div>

            {review.extraNote.descriptionJp && (
              <div className="extra-note-desc">
                <p className="jp-reading">
                  <RubyText
                    text={review.extraNote.descriptionJp}
                    showFurigana={showFurigana}
                  />
                </p>
                {extraNoteReveal.isShown && review.extraNote.descriptionVi && (
                  <p className="vi-sub">{review.extraNote.descriptionVi}</p>
                )}
              </div>
            )}

            {review.extraNote.items && (
              <div className="extra-note-list">
                {review.extraNote.items.map((item, idx) => (
                  <ExtraNoteItemRow
                    key={idx}
                    item={item}
                    showFurigana={showFurigana}
                    showVietnamese={showVietnamese}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* REVIEW PRACTICES */}
      <div className="card">
        <div className="card-header-bar">
          <div className="card-header-bar__left">
            <span className="badge-pill badge-pill--warm">実践練習</span>
            <h3 className="section-title">
              {showVietnamese
                ? 'Luyện tập ứng dụng giao tiếp'
                : 'クラスの友達と練習しましょう'}
            </h3>
          </div>
        </div>
        <div className="section-stack">
          {review.practices.map((practice) => (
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
      </div>
    </div>
  );
}
