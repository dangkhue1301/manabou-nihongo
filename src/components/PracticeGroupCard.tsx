import { Fragment, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type {
  PracticeProgressEntry,
  RecordPracticeResult,
} from '../hooks/useStudyStore';
import type { PracticeGroup, PracticeItem } from '../types/lesson';
import { checkAnswer } from '../utils/answerCheck';
import { stripRuby } from '../utils/ruby';
import { isDeterministicPractice } from '../data/lessonSummary';
import { RubyText } from './RubyText';
import { ViToggleButton, useViReveal } from './ViToggle';

interface PracticeGroupCardProps {
  lessonId: string;
  group: PracticeGroup;
  practiceRecords: Record<string, PracticeProgressEntry>;
  onRecordPractice: RecordPracticeResult;
  onResetPracticeGroup: (itemIds: string[]) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

interface PracticeItemRowProps {
  lessonId: string;
  item: PracticeItem;
  saved?: PracticeProgressEntry;
  resetNonce: number;
  showFurigana: boolean;
  showVietnamese: boolean;
  onRecordPractice: RecordPracticeResult;
}

function PracticeItemRow({
  lessonId,
  item,
  saved,
  resetNonce,
  showFurigana,
  showVietnamese,
  onRecordPractice,
}: PracticeItemRowProps) {
  const [inputValue, setInputValue] = useState<string>(saved?.answer ?? '');
  const [localStatus, setLocalStatus] = useState<'correct' | 'wrong' | undefined>(
    saved?.status === 'correct' || saved?.status === 'wrong'
      ? saved.status
      : undefined
  );
  const [isOpen, setIsOpen] = useState(false);

  const promptViReveal = useViReveal(showVietnamese);
  const sampleViReveal = useViReveal(showVietnamese);

  // Sync if store was reset externally (e.g. group reset or progress reset)
  useEffect(() => {
    if (!saved) {
      setInputValue('');
      setLocalStatus(undefined);
    } else {
      setInputValue(saved.answer);
      setLocalStatus(
        saved.status === 'correct' || saved.status === 'wrong'
          ? saved.status
          : undefined
      );
    }
  }, [saved]);

  // Clear local unsaved input, status badge, and open sample answers on explicit group reset
  useEffect(() => {
    if (resetNonce === 0) return;
    setInputValue('');
    setLocalStatus(undefined);
    setIsOpen(false);
  }, [resetNonce]);

  const hasDeterministicCheck = isDeterministicPractice(item);
  const hasPromptTranslation = Boolean(item.contextVi || item.promptVi);
  const blankCount = item.blanks ? item.blanks.segments.length - 1 : 0;
  const parts = Array.from({ length: blankCount }, (_, index) => saved?.parts?.[index] ?? '');
  const canCheck = item.blanks ? parts.every((part) => part.trim()) : Boolean(inputValue.trim());

  const saveParts = (values: string[], status: 'attempted' | 'correct' | 'wrong') => {
    onRecordPractice(lessonId, item.id, values.join(' '), status, values);
  };

  const handleCheck = () => {
    if (item.blanks) {
      const accepted = item.blanks.acceptedAnswers;
      if (!accepted || !canCheck) return;
      saveParts(parts, parts.every((part, i) => checkAnswer(part, accepted[i])) ? 'correct' : 'wrong');
      return;
    }
    const isCorrect = checkAnswer(inputValue, item.acceptedAnswers, {
      sampleAnswerJp: item.sampleAnswerJp,
      blankBefore: item.blankBefore,
      blankAfter: item.blankAfter,
    });
    const nextStatus = isCorrect ? 'correct' : 'wrong';
    setLocalStatus(nextStatus);
    onRecordPractice(lessonId, item.id, inputValue, nextStatus);
  };

  const handleChoiceSelect = (choice: string) => {
    setInputValue(choice);
    const isCorrect = checkAnswer(choice, item.acceptedAnswers);
    const nextStatus = isCorrect ? 'correct' : 'wrong';
    setLocalStatus(nextStatus);
    onRecordPractice(lessonId, item.id, choice, nextStatus);
  };

  return (
    <div
      className={`practice-item ${
        localStatus === 'correct'
          ? 'practice-item--correct'
          : localStatus === 'wrong'
            ? 'practice-item--wrong'
            : ''
      }`}
    >
      {item.contextJp && (
        <div className="practice-item__context">
          <div className="jp-text">
            <RubyText text={item.contextJp} showFurigana={showFurigana} />
          </div>
          {promptViReveal.isShown && item.contextVi && (
            <div className="vi-sub">{item.contextVi}</div>
          )}
        </div>
      )}

      <div className="practice-item__prompt">
        <span className="practice-item__num">{item.numberLabel}</span>
        <div className="practice-item__body">
          <div className="practice-item__jp-row">
            <div className="jp-text">
              {item.promptParts ? (
                item.promptParts.map((part, pIdx) => (
                  <span
                    key={pIdx}
                    className={part.underlined ? 'jp-underline' : undefined}
                  >
                    <RubyText text={part.text} showFurigana={showFurigana} />
                  </span>
                ))
              ) : (
                <RubyText text={item.promptJp} showFurigana={showFurigana} />
              )}
            </div>
            {hasPromptTranslation && promptViReveal.showButton && (
              <ViToggleButton
                open={promptViReveal.isLocalOpen}
                onToggle={promptViReveal.toggle}
                label={`${item.numberLabel}のベトナム語訳を表示`}
              />
            )}
          </div>

          {promptViReveal.isShown && item.promptVi && (
            <div className="vi-callout vi-callout--compact">{item.promptVi}</div>
          )}

          {item.choices && item.choices.length > 0 ? (
            <div
              className="choice-row"
              role="group"
              aria-label={
                showVietnamese
                  ? `Lựa chọn ${item.numberLabel}`
                  : `選択肢 ${item.numberLabel}`
              }
            >
              {item.choices.map((choice) => {
                const selected = inputValue === choice;
                const choiceStatus =
                  selected && localStatus
                    ? localStatus === 'correct'
                      ? 'choice-btn--correct'
                      : 'choice-btn--wrong'
                    : '';
                return (
                  <button
                    key={choice}
                    type="button"
                    className={`choice-btn ${
                      selected ? 'choice-btn--selected' : ''
                    } ${choiceStatus}`}
                    onClick={() => handleChoiceSelect(choice)}
                  >
                    <RubyText text={choice} showFurigana={showFurigana} />
                  </button>
                );
              })}
            </div>
          ) : item.blanks ? (
            <div className="practice-input-row practice-input-row--multiple">
              {item.blanks.segments.map((segment, index) => (
                <Fragment key={index}>
                  {segment && <span className="jp-text"><RubyText text={segment} showFurigana={showFurigana} /></span>}
                  {index < blankCount && (
                    <input
                      type="text"
                      className="text-input"
                      aria-label={showVietnamese
                        ? `Câu ${item.numberLabel}, ô ${index + 1}`
                        : `解答 ${item.numberLabel}・空欄 ${index + 1}`}
                      value={parts[index]}
                      onChange={(event) => {
                        const value = event.target.value;
                        saveParts(parts.map((part, i) => i === index ? value : part), 'attempted');
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229 && hasDeterministicCheck) {
                          handleCheck();
                        }
                      }}
                    />
                  )}
                </Fragment>
              ))}
            </div>
          ) : (
            <div className="practice-input-row">
              {item.blankBefore && (
                <span className="blank-affix jp-text">
                  <RubyText text={item.blankBefore} showFurigana={showFurigana} />
                </span>
              )}
              <input
                type="text"
                className="text-input practice-input"
                value={inputValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  if (localStatus) {
                    setLocalStatus(undefined);
                  }
                  if (!hasDeterministicCheck || saved) {
                    onRecordPractice(lessonId, item.id, val, 'attempted');
                  }
                }}
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !e.nativeEvent.isComposing &&
                    e.keyCode !== 229 &&
                    hasDeterministicCheck &&
                    inputValue.trim()
                  ) {
                    handleCheck();
                  }
                }}
                placeholder={
                  showVietnamese
                    ? hasDeterministicCheck
                      ? 'Nhập câu tiếng Nhật...'
                      : 'Tự nhập câu thực hành của bạn...'
                    : hasDeterministicCheck
                      ? '日本語で入力...'
                      : '自由に文を作ってみましょう...'
                }
                aria-label={
                  showVietnamese
                    ? `Câu trả lời ${item.numberLabel}`
                    : `解答 ${item.numberLabel}`
                }
              />
              {item.blankAfter && (
                <span className="blank-affix jp-text">
                  <RubyText text={item.blankAfter} showFurigana={showFurigana} />
                </span>
              )}
            </div>
          )}

          <div className="practice-actions">
            {hasDeterministicCheck && !item.choices && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={handleCheck}
                disabled={!canCheck}
              >
                {showVietnamese ? 'Kiểm tra' : '答え合わせ'}
              </button>
            )}

            {item.sampleAnswerJp && <button
              type="button"
              className="ghost-btn ghost-btn--sm"
              onClick={() => setIsOpen((v) => !v)}
            >
              {isOpen ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>
                {showVietnamese
                  ? isOpen
                    ? 'Ẩn đáp án mẫu'
                    : 'Xem đáp án mẫu'
                  : isOpen
                    ? '解答例を隠す'
                    : '解答例を見る'}
              </span>
            </button>}

            {item.hint && !isOpen && (
              <span className="hint-chip jp-text">
                <HelpCircle size={13} />
                <RubyText text={item.hint} showFurigana={showFurigana} />
              </span>
            )}

            {localStatus === 'correct' && (
              <span className="status-badge status-badge--ok">
                <CheckCircle2 size={15} />{' '}
                {showVietnamese ? 'Chính xác!' : '正解！'}
              </span>
            )}
            {localStatus === 'wrong' && (
              <span className="status-badge status-badge--err">
                <XCircle size={15} />{' '}
                {showVietnamese
                  ? 'Chưa khớp — thử lại hoặc xem mẫu'
                  : 'もう一度確認しましょう'}
              </span>
            )}
          </div>

          {isOpen && (
            <div className="sample-answer-box">
              <div className="sample-answer-box__top">
                <div className="sample-answer-box__label">
                  {showVietnamese ? 'Đáp án / Gợi ý mẫu' : '解答例'}
                </div>
                {sampleViReveal.showButton && item.sampleAnswerVi && (
                  <ViToggleButton
                    open={sampleViReveal.isLocalOpen}
                    onToggle={sampleViReveal.toggle}
                    label={`${item.numberLabel}解答例のベトナム語訳を表示`}
                  />
                )}
              </div>
              <div className="jp-text sample-answer-box__jp">
                <RubyText
                  text={item.sampleAnswerJp}
                  showFurigana={showFurigana}
                />
              </div>
              {sampleViReveal.isShown && (
                <div className="sample-answer-box__vi">
                  {item.sampleAnswerVi}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PracticeGroupCard({
  lessonId,
  group,
  practiceRecords,
  onRecordPractice,
  onResetPracticeGroup,
  showFurigana,
  showVietnamese,
}: PracticeGroupCardProps) {
  const instrViReveal = useViReveal(showVietnamese);
  const [resetNonce, setResetNonce] = useState(0);

  const solvedCount = group.items.filter((item) => {
    const rec = practiceRecords[item.id];
    if (!rec) return false;
    if (isDeterministicPractice(item)) return rec.status === 'correct';
    if (!item.blanks) return rec.answer.trim().length > 0;
    return rec.parts?.length === item.blanks.segments.length - 1 &&
      rec.parts.every((part) => part.trim());
  }).length;

  return (
    <div className="practice-card">
      <div className="practice-card__header">
        <div className="practice-card__title-row">
          <span className="badge-pill badge-pill--warm">{stripRuby(group.titleJp)}</span>
          <p className="practice-card__instruction jp-text">
            <RubyText text={group.instructionJp} showFurigana={showFurigana} />
          </p>
          {instrViReveal.showButton && (
            <ViToggleButton
              open={instrViReveal.isLocalOpen}
              onToggle={instrViReveal.toggle}
              label={`${stripRuby(group.titleJp)}の説明のベトナム語訳を表示`}
            />
          )}
        </div>
        <div className="practice-card__header-right">
          <span className="meta-chip">
            {solvedCount}/{group.items.length}
          </span>
          <button
            type="button"
            className="ghost-btn ghost-btn--sm"
            onClick={() => {
              onResetPracticeGroup(group.items.map((item) => item.id));
              setResetNonce((n) => n + 1);
            }}
            title={showVietnamese ? 'Làm lại phần này' : 'この練習をやり直す'}
          >
            <RotateCcw size={14} />
            <span>{showVietnamese ? 'Làm lại' : 'やり直す'}</span>
          </button>
        </div>
      </div>
      {instrViReveal.isShown && (
        <p className="practice-card__instruction-vi">{group.instructionVi}</p>
      )}
      {group.example && (
        <div className="vi-callout vi-callout--compact">
          <p className="jp-text"><RubyText text={group.example.jp} showFurigana={showFurigana} /></p>
          {instrViReveal.isShown && <p className="vi-sub" lang="vi">{group.example.vi}</p>}
        </div>
      )}

      <div className="practice-list">
        {group.items.map((item) => (
          <PracticeItemRow
            key={item.id}
            lessonId={lessonId}
            item={item}
            saved={practiceRecords[item.id]}
            resetNonce={resetNonce}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
            onRecordPractice={onRecordPractice}
          />
        ))}
      </div>
    </div>
  );
}
