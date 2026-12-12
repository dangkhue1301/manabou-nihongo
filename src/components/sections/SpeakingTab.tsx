import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, MessageCircle, Users } from 'lucide-react';
import type { SpeakingLine, SpeakingSection, SpeakingSlot, SpeakingTask } from '../../types/lesson';
import type { PracticeProgressEntry, RecordPracticeResult } from '../../hooks/useStudyStore';
import { getSpeakingTaskKey } from '../../utils/progress';
import { stripRuby } from '../../utils/ruby';
import { RubyText } from '../RubyText';
import { PracticeGroupCard } from '../PracticeGroupCard';
import { SpeakButton } from '../SpeakButton';
import { TextbookFigure } from '../TextbookFigure';
import { ViToggleButton, useViReveal } from '../ViToggle';

interface SpeakingTabProps {
  lessonId: string;
  speaking: SpeakingSection;
  practicedTaskIds: string[];
  practiceRecords: Record<string, PracticeProgressEntry>;
  onRecordPractice: RecordPracticeResult;
  onResetPracticeGroup: (ids: string[]) => void;
  onMarkTaskPracticed: (lessonId: string, taskKey: string) => void;
  onToggleTaskPracticed: (lessonId: string, taskKey: string) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

type SlotKey = SpeakingSlot;
const slotsInOrder: SlotKey[] = ['a', 'b', 'c', 'd', 'e'];

function getTemplateSlotKeys(templateJp?: string): SlotKey[] {
  if (!templateJp) return [];
  const matches = templateJp.matchAll(/\{\{([a-e])\}\}/g);
  const keys: SlotKey[] = [];
  for (const m of matches) {
    const k = m[1] as SlotKey;
    if (!keys.includes(k)) keys.push(k);
  }
  return keys;
}

function renderTemplateParts(
  line: SpeakingLine,
  slots: Partial<Record<SlotKey, string>>,
  showFurigana: boolean
) {
  if (!line.templateJp) {
    return <RubyText text={line.jp} showFurigana={showFurigana} />;
  }

  const parts = line.templateJp.split(/(\{\{[a-e]\}\})/g);
  return parts.map((part, idx) => {
    const match = part.match(/^\{\{([a-e])\}\}$/);
    if (!match) {
      return <RubyText key={idx} text={part} showFurigana={showFurigana} />;
    }
    const key = match[1] as SlotKey;
    const replacement = slots[key] ?? '';
    return (
      <span key={idx} className="speaking-slot">
        <span className="speaking-slot__key">({key})</span>{' '}
        <RubyText text={replacement} showFurigana={showFurigana} />
      </span>
    );
  });
}

function resolvePlainSpeakingLine(
  line: SpeakingLine,
  slots: Partial<Record<SlotKey, string>>
): string {
  if (!line.templateJp) return line.jp;
  return line.templateJp.replace(
    /\{\{([a-e])\}\}/g,
    (_, k: SlotKey) => slots[k] ?? ''
  );
}

function SpeakingTaskBanner({
  task,
  showFurigana,
  showVietnamese,
}: {
  task: SpeakingTask;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const taskBannerReveal = useViReveal(showVietnamese);

  return (
    <div className="task-preview-banner">
      <div className="line-between">
        <div className="task-preview-banner__title jp-text">
          <strong>{task.label}：</strong>
          {task.titleJp ? (
            <RubyText text={task.titleJp} showFurigana={showFurigana} />
          ) : (
            task.titleVi
          )}
        </div>
        {taskBannerReveal.showButton && (
          <ViToggleButton
            open={taskBannerReveal.isLocalOpen}
            onToggle={taskBannerReveal.toggle}
            label={`${task.label}のベトナム語訳を表示`}
          />
        )}
      </div>
      {taskBannerReveal.isShown && (
        <div className="vi-sub">{task.titleVi}</div>
      )}
      <div className="task-slot-list">
        {slotsInOrder.map((key) => {
          const rep = task.replacements[key];
          if (!rep) return null;
          return (
            <div key={key} className="task-slot-chip">
              <span className="speaking-slot__key">({key})</span>
              <span className="jp-text">
                <RubyText text={rep.jp} showFurigana={showFurigana} />
              </span>
              {taskBannerReveal.isShown && (
                <span className="vi-inline">— {rep.vi}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SpeakingDialogueBubble({
  line,
  idx,
  speakerIdx,
  isHidden,
  canRehide,
  activeSlots,
  activeTask,
  onPeek,
  onRehide,
  showFurigana,
  showVietnamese,
}: {
  line: SpeakingLine;
  idx: number;
  speakerIdx: number;
  isHidden: boolean;
  canRehide: boolean;
  activeSlots: Partial<Record<SlotKey, string>>;
  activeTask?: SpeakingTask;
  onPeek: () => void;
  onRehide: () => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const lineViReveal = useViReveal(showVietnamese);
  const resolvedSpeech = resolvePlainSpeakingLine(line, activeSlots);
  const slotKeysInLine =
    activeTask && line.templateJp ? getTemplateSlotKeys(line.templateJp) : [];
  const activeSlotTranslations = slotKeysInLine
    .map((k) => {
      const rep = activeTask?.replacements[k];
      return rep ? { key: k, vi: rep.vi } : null;
    })
    .filter((entry): entry is { key: SlotKey; vi: string } => Boolean(entry));

  return (
    <div
      className={`speaking-bubble ${
        speakerIdx === 0 ? 'speaking-bubble--a' : 'speaking-bubble--b'
      }`}
    >
      <div className="speaking-bubble__speaker jp-text">
        <RubyText text={line.speaker} showFurigana={showFurigana} />
      </div>

      <div className="speaking-bubble__body">
        {isHidden ? (
          <button type="button" className="peek-btn" onClick={onPeek}>
            <Eye size={15} />
            <span>
              {showVietnamese
                ? 'Tự nói to câu của bạn rồi bấm để xem gợi ý'
                : '声に出して言ってみましょう（クリックで確認）'}
            </span>
          </button>
        ) : (
          <>
            <div className="dialogue-content__top">
              <p className="jp-reading">
                {renderTemplateParts(line, activeSlots, showFurigana)}
              </p>
              <div className="speaking-line-actions">
                <SpeakButton text={resolvedSpeech} compact />
                {lineViReveal.showButton && (
                  <ViToggleButton
                    open={lineViReveal.isLocalOpen}
                    onToggle={lineViReveal.toggle}
                    label={`会話${idx + 1}のベトナム語訳を表示`}
                  />
                )}
                {canRehide && (
                  <button
                    type="button"
                    className="ghost-btn ghost-btn--sm"
                    onClick={onRehide}
                    title={showVietnamese ? 'Ẩn lại' : 'もう一度隠す'}
                  >
                    <EyeOff size={14} />
                  </button>
                )}
              </div>
            </div>
            {lineViReveal.isShown && (
              activeSlotTranslations.length > 0 ? (
                <div className="dialogue-vi dialogue-vi--substituted">
                  <div>
                    <strong>
                      {showVietnamese ? 'Nội dung thay thế: ' : '入れ替え部分：'}
                    </strong>
                    {activeSlotTranslations
                      .map((entry) => `(${entry.key}) ${entry.vi}`)
                      .join(' · ')}
                  </div>
                  <div className="vi-sub">
                    {showVietnamese ? 'Mẫu câu gốc: ' : '元の会話訳：'}
                    {line.vi}
                  </div>
                </div>
              ) : (
                <p className="dialogue-vi">{line.vi}</p>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function SpeakingTab({
  lessonId,
  speaking,
  practicedTaskIds,
  practiceRecords,
  onRecordPractice,
  onResetPracticeGroup,
  onMarkTaskPracticed,
  onToggleTaskPracticed,
  showFurigana,
  showVietnamese,
}: SpeakingTabProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string>('original');
  const [hiddenSpeaker, setHiddenSpeaker] = useState<string | null>(null);
  const [peekedLines, setPeekedLines] = useState<Record<number, boolean>>({});

  const introReveal = useViReveal(showVietnamese);

  const activeDialogue = speaking.additionalDialogues?.find(({ id }) => id === selectedTaskId);
  const lines = activeDialogue?.lines ?? speaking.dialogue;
  const speakers = useMemo(() => [...new Set(lines.map((line) => line.speaker))], [lines]);

  const activeTask = speaking.tasks.find((t) => t.id === selectedTaskId);

  const activeSlots: Partial<Record<SlotKey, string>> = useMemo(() => {
    if (!activeTask) return speaking.originalSlots;
    const merged: Partial<Record<SlotKey, string>> = { ...speaking.originalSlots };
    slotsInOrder.forEach((key) => {
      const rep = activeTask.replacements[key];
      if (rep) merged[key] = rep.spokenJp ?? rep.jp;
    });
    return merged;
  }, [activeTask, speaking.originalSlots]);

  const currentTaskKey = getSpeakingTaskKey(lessonId, selectedTaskId);
  const isCurrentPracticed = practicedTaskIds.includes(currentTaskKey);

  const handleSelectTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    if (speaking.additionalDialogues?.some(({ id }) => id === selectedTaskId || id === taskId)) {
      setHiddenSpeaker(null);
    }
    setPeekedLines({});
  };

  return (
    <div className="section-stack">
      {/* HEADER + ROLEPLAY CONTROLS */}
      <div className="card">
        <div className="card-header-bar">
          <div className="card-header-bar__left">
            <MessageCircle size={19} className="accent-icon" />
            <h2 className="section-title">
              {showVietnamese
                ? '応用練習 ー話すー · Luyện hội thoại nhập vai'
                : '応用練習 ー話すー'}
            </h2>
          </div>

          <button
            type="button"
            aria-pressed={isCurrentPracticed}
            className={`btn-secondary btn-sm ${
              isCurrentPracticed ? 'btn-completed' : ''
            }`}
            onClick={() => onToggleTaskPracticed(lessonId, currentTaskKey)}
          >
            <CheckCircle2 size={14} />
            <span>
              {showVietnamese
                ? isCurrentPracticed
                  ? 'Đã luyện kịch bản này'
                  : 'Đánh dấu đã luyện'
                : isCurrentPracticed
                  ? '練習済み'
                  : '練習済みにする'}
            </span>
          </button>
        </div>

        <div className="speaking-intro-row">
          <div className="speaking-intro-text">
            {speaking.situationJp && (
              <p className="jp-text speaking-intro-jp">
                <RubyText
                  text={speaking.situationJp}
                  showFurigana={showFurigana}
                />
              </p>
            )}
            {introReveal.isShown && (
              <p className="vi-sub">{speaking.situationVi}</p>
            )}
            <p className="jp-text speaking-instruction-jp">
              <RubyText
                text={speaking.instructionJp}
                showFurigana={showFurigana}
              />
            </p>
            {introReveal.isShown && speaking.instructionVi && (
              <p className="vi-sub">{speaking.instructionVi}</p>
            )}
          </div>
          {introReveal.showButton && (
            <ViToggleButton
              open={introReveal.isLocalOpen}
              onToggle={introReveal.toggle}
              label="場面説明のベトナム語訳を表示"
            />
          )}
        </div>

        {/* TASK SWITCHER */}
        <div className="speaking-controls">
          <div>
            <div className="control-label">
              {showVietnamese
                ? 'Chọn kịch bản thay thế (課題):'
                : '入れ替え練習（課題）：'}
            </div>
            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${
                  selectedTaskId === 'original' ? 'filter-pill--active' : ''
                }`}
                onClick={() => handleSelectTask('original')}
              >
                {speaking.additionalDialogues?.length
                  ? (showVietnamese ? 'Hội thoại I' : '会話 I')
                  : (showVietnamese ? 'Hội thoại gốc' : '元の会話')}
                {practicedTaskIds.includes(
                  getSpeakingTaskKey(lessonId, 'original')
                ) && <CheckCircle2 size={12} className="inline-check-icon" />}
              </button>
              {speaking.tasks.map((task) => {
                const done = practicedTaskIds.includes(
                  getSpeakingTaskKey(lessonId, task.id)
                );
                return (
                  <button
                    key={task.id}
                    type="button"
                    className={`filter-pill ${
                      selectedTaskId === task.id ? 'filter-pill--active' : ''
                    }`}
                    onClick={() => handleSelectTask(task.id)}
                  >
                    {task.label}
                    {done && <CheckCircle2 size={12} className="inline-check-icon" />}
                  </button>
                );
              })}
              {speaking.additionalDialogues?.map((dialogue) => (
                <button key={dialogue.id} type="button"
                  aria-label={stripRuby(dialogue.titleJp)}
                  className={`filter-pill ${selectedTaskId === dialogue.id ? 'filter-pill--active' : ''}`}
                  onClick={() => handleSelectTask(dialogue.id)}>
                  <RubyText text={dialogue.titleJp} showFurigana={showFurigana} />
                  {practicedTaskIds.includes(getSpeakingTaskKey(lessonId, dialogue.id)) &&
                    <CheckCircle2 size={12} className="inline-check-icon" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="control-label">
              <Users size={14} />{' '}
              {showVietnamese
                ? 'Chế độ tự luyện nói (Ẩn 1 vai):'
                : 'ロールプレイ練習（片方を隠す）：'}
            </div>
            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${
                  hiddenSpeaker === null ? 'filter-pill--active' : ''
                }`}
                onClick={() => {
                  setHiddenSpeaker(null);
                  setPeekedLines({});
                }}
              >
                {showVietnamese ? 'Hiện cả 2 vai' : '両方表示'}
              </button>
              {speakers.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className={`filter-pill ${
                    hiddenSpeaker === sp ? 'filter-pill--active' : ''
                  }`}
                  onClick={() => {
                    setHiddenSpeaker(sp);
                    setPeekedLines({});
                  }}
                >
                  {showVietnamese
                    ? `Ẩn vai ${stripRuby(sp)}`
                    : `${stripRuby(sp)}を隠す`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ACTIVE TASK SUMMARY */}
        {activeTask && (
          <SpeakingTaskBanner
            key={activeTask.id}
            task={activeTask}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
        )}

        {/* DIALOGUE LINES */}
        <div className="dialogue-list speaking-dialogue">
          {lines.map((line, idx) => (
            <SpeakingDialogueBubble
              key={`${selectedTaskId}-${idx}`}
              line={line}
              idx={idx}
              speakerIdx={speakers.indexOf(line.speaker)}
              isHidden={hiddenSpeaker === line.speaker && !peekedLines[idx]}
              canRehide={hiddenSpeaker === line.speaker}
              activeSlots={activeSlots}
              activeTask={activeTask}
              onPeek={() => {
                setPeekedLines((prev) => ({ ...prev, [idx]: true }));
                onMarkTaskPracticed(lessonId, currentTaskKey);
              }}
              onRehide={() =>
                setPeekedLines((prev) => ({ ...prev, [idx]: false }))
              }
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          ))}
        </div>

        {/* TEXTBOOK ILLUSTRATION */}
        {speaking.illustration && (
          <div className="reading-figure-wrap">
            <TextbookFigure
              illustration={speaking.illustration}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
              compact
            />
          </div>
        )}
      </div>
      {speaking.presentation && (
        <div className="card">
          <div className="card-header-bar">
            <h3 className="section-title">{showVietnamese ? 'Luyện thuyết trình' : '発表練習'}</h3>
            <button type="button" className="btn-secondary btn-sm"
              aria-pressed={practicedTaskIds.includes(getSpeakingTaskKey(lessonId, speaking.presentation.id))}
              onClick={() => {
                if (speaking.presentation) onToggleTaskPracticed(
                  lessonId, getSpeakingTaskKey(lessonId, speaking.presentation.id)
                );
              }}>
              {practicedTaskIds.includes(getSpeakingTaskKey(lessonId, speaking.presentation.id))
                ? (showVietnamese ? 'Đã luyện thuyết trình' : '発表練習済み')
                : (showVietnamese ? 'Đánh dấu đã luyện' : '発表を練習済みにする')}
            </button>
          </div>
          <PracticeGroupCard
            lessonId={lessonId}
            group={speaking.presentation}
            practiceRecords={practiceRecords}
            onRecordPractice={onRecordPractice}
            onResetPracticeGroup={onResetPracticeGroup}
            showFurigana={showFurigana}
            showVietnamese={showVietnamese}
          />
        </div>
      )}
    </div>
  );
}
