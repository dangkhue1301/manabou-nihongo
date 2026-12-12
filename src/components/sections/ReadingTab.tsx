import { Fragment, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  Eye,
  EyeOff,
  Languages,
  Mail,
  MessageSquare,
  ScrollText,
  X,
} from 'lucide-react';
import type {
  DialogueLine,
  ReadingParagraph,
  ReadingQuestion,
  ReadingSection,
  ReadingSummaryChoice,
  TextbookTable,
} from '../../types/lesson';
import { RubyText } from '../RubyText';
import { SpeakButton } from '../SpeakButton';
import { TextbookFigure } from '../TextbookFigure';
import { ViToggleButton, useViReveal } from '../ViToggle';

interface ReadingTabProps {
  lessonId: string;
  reading: ReadingSection;
  savedAnswers: Record<string, string>;
  summaryAnswer?: string;
  completedQuestionIds: string[];
  onSaveAnswer: (lessonId: string, questionId: string, answer: string) => void;
  onMarkQuestionReviewed: (lessonId: string, questionId: string) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

function ReadingTable({ table, showFurigana, showVietnamese }: {
  table: TextbookTable;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  const cell = (value: TextbookTable['title']) => (
    <>
      <RubyText text={value.jp} showFurigana={showFurigana} />
      {reveal.isShown && value.vi && <span className="vi-sub" lang="vi">{value.vi}</span>}
    </>
  );
  return (
    <div className="reading-table">
      <div className="line-between">
        <h3 className="subsection-title">{cell(table.title)}</h3>
        {reveal.showButton && <ViToggleButton
          open={reveal.isLocalOpen}
          onToggle={reveal.toggle}
          label="表のベトナム語訳を表示"
        />}
      </div>
      <table>
        {table.columns && <thead><tr>
          {table.columns.map((column, index) => <th scope="col" key={index}>{cell(column)}</th>)}
        </tr></thead>}
        <tbody>
          {table.rows.map((row, index) => <tr key={index}>
            {row.map((value, column) => column === 0
              ? <th scope="row" key={column}>{cell(value)}</th>
              : <td key={column}>{cell(value)}</td>)}
          </tr>)}
        </tbody>
      </table>
      {table.note && <p className="jp-text">{cell(table.note)}</p>}
    </div>
  );
}

function ReadingSummaryCard({
  summary, answer, onSelect, showFurigana, showVietnamese,
}: {
  summary: ReadingSummaryChoice;
  answer?: string;
  onSelect: (id: string) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  const graded = Boolean(summary.correctChoiceId);
  const correct = graded && answer === summary.correctChoiceId;
  return (
    <section className="card" aria-labelledby="reading-summary">
      <div className="line-between">
        <h3 id="reading-summary" className="section-title">まとめ</h3>
        {reveal.showButton && <ViToggleButton
          open={reveal.isLocalOpen}
          onToggle={reveal.toggle}
          label="まとめのベトナム語訳を表示"
        />}
      </div>
      <p className="jp-text"><RubyText text={summary.instruction.jp} showFurigana={showFurigana} /></p>
      {reveal.isShown && <p className="vi-sub" lang="vi">{summary.instruction.vi}</p>}
      <div className="reading-summary-choices" role="group" aria-labelledby="reading-summary">
        {summary.choices.map((choice) => (
          <button key={choice.id} type="button"
            aria-pressed={answer === choice.id}
            onClick={() => onSelect(choice.id)}
            className={`choice-btn ${answer === choice.id
              ? (graded ? (correct ? 'choice-btn--correct' : 'choice-btn--wrong') : 'choice-btn--selected') : ''}`}>
            <span className="jp-text">{choice.label} <RubyText text={choice.jp} showFurigana={showFurigana} /></span>
            {reveal.isShown && <span className="vi-sub" lang="vi">{choice.vi}</span>}
          </button>
        ))}
      </div>
      {answer && <p role="status" className={`status-badge ${graded ? (correct ? 'status-badge--ok' : 'status-badge--err') : ''}`}>
        {graded
          ? (correct ? (showVietnamese ? 'Chính xác!' : '正解！') : (showVietnamese ? 'Hãy thử lại' : 'もう一度確認しましょう'))
          : (showVietnamese ? 'Đã lưu lựa chọn' : '回答を保存しました')}
      </p>}
      {correct && summary.explanation && <>
        <p className="jp-text"><RubyText text={summary.explanation.jp} showFurigana={showFurigana} /></p>
        {reveal.isShown && <p className="vi-sub" lang="vi">{summary.explanation.vi}</p>}
      </>}
    </section>
  );
}

function ReadingParagraphBlock({
  para,
  index,
  showFurigana,
  showVietnamese,
}: {
  para: ReadingParagraph;
  index: number;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const fullReveal = useViReveal(showVietnamese);
  const [openSentenceIndices, setOpenSentenceIndices] = useState<number[]>([]);
  const prevGlobalRef = useRef(showVietnamese);

  useEffect(() => {
    if (prevGlobalRef.current && !showVietnamese) {
      setOpenSentenceIndices([]);
    }
    prevGlobalRef.current = showVietnamese;
  }, [showVietnamese]);

  const toggleSentence = (sIdx: number) => {
    setOpenSentenceIndices((prev) =>
      prev.includes(sIdx)
        ? prev.filter((i) => i !== sIdx)
        : [...prev, sIdx].sort((a, b) => a - b)
    );
  };

  const hasSentences = Boolean(para.sentences && para.sentences.length > 0);
  const handleToggleFullReveal = () => {
    if (!fullReveal.isLocalOpen) {
      setOpenSentenceIndices([]);
    }
    fullReveal.toggle();
  };

  return (
    <div className="reading-paragraph">
      <div className="reading-paragraph__jp-row">
        <p className="jp-reading">
          {hasSentences && !showVietnamese && !fullReveal.isLocalOpen
            ? para.sentences!.map((s, sIdx) => {
                const isOpen = openSentenceIndices.includes(sIdx);
                return (
                  <span
                    key={sIdx}
                    role="button"
                    tabIndex={0}
                    className={`sentence-trigger ${
                      isOpen ? 'sentence-trigger--active' : ''
                    }`}
                    onClick={() => toggleSentence(sIdx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleSentence(sIdx);
                      }
                    }}
                    aria-pressed={isOpen}
                    aria-label={`段落${index + 1}・第${sIdx + 1}文のベトナム語訳を切り替え`}
                    title="クリックしてこの文のベトナム語訳を表示／非表示"
                  >
                    <RubyText text={s.jp} showFurigana={showFurigana} />
                  </span>
                );
              })
            : <RubyText text={para.jp} showFurigana={showFurigana} />}
        </p>

        <div className="line-action-group">
          <SpeakButton
            text={para.jp}
            compact
            label={
              showVietnamese ? `Nghe đoạn ${index + 1}` : `第${index + 1}段落を聞く`
            }
          />
          {fullReveal.showButton && (
            <ViToggleButton
              open={fullReveal.isLocalOpen}
              onToggle={handleToggleFullReveal}
              text={hasSentences ? '段落訳' : '訳'}
              label={`第${index + 1}段落全体のベトナム語訳を表示`}
            />
          )}
        </div>
      </div>

      {/* Individual toggled sentences when global VI is OFF and whole paragraph is not open */}
      {!showVietnamese &&
        !fullReveal.isLocalOpen &&
        hasSentences &&
        openSentenceIndices.length > 0 && (
          <div className="sentence-vi-stack">
            {openSentenceIndices.map((sIdx) => {
              const s = para.sentences![sIdx];
              if (!s) return null;
              return (
                <div key={sIdx} className="sentence-vi-card">
                  <span className="sentence-vi-card__idx">文{sIdx + 1}</span>
                  <span className="sentence-vi-card__text">{s.vi}</span>
                  <button
                    type="button"
                    className="sentence-vi-card__close"
                    onClick={() => toggleSentence(sIdx)}
                    aria-label={`文${sIdx + 1}の訳を閉じる`}
                  >
                    <X size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

      {/* Full paragraph translation when global VI is ON or user toggled 段落訳 */}
      {fullReveal.isShown && (
        <p className="reading-paragraph__vi">{para.vi}</p>
      )}
    </div>
  );
}

function ReadingDialogueRow({
  line,
  index,
  showFurigana,
  showVietnamese,
}: {
  line: DialogueLine;
  index: number;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);

  return (
    <div className="dialogue-row">
      <div className="dialogue-speaker jp-text">
        <RubyText text={line.speaker} showFurigana={showFurigana} />
      </div>
      <div className="dialogue-content">
        <div className="dialogue-content__top">
          <p className="jp-reading">
            <RubyText text={line.jp} showFurigana={showFurigana} />
          </p>
          <div className="line-action-group">
            <SpeakButton
              text={line.jp}
              compact
              label={
                showVietnamese ? `Nghe câu ${index + 1}` : `セリフ${index + 1}を聞く`
              }
            />
            {reveal.showButton && (
              <ViToggleButton
                open={reveal.isLocalOpen}
                onToggle={reveal.toggle}
                label={`セリフ${index + 1}のベトナム語訳を表示`}
              />
            )}
          </div>
        </div>
        {reveal.isShown && <p className="dialogue-vi">{line.vi}</p>}
        {reveal.isShown && line.note && <p className="vi-sub">{line.note}</p>}
      </div>
    </div>
  );
}

function ReadingQuestionRow({
  lessonId,
  q,
  answer,
  isCompleted,
  onSaveAnswer,
  onMarkQuestionReviewed,
  showFurigana,
  showVietnamese,
}: {
  lessonId: string;
  q: ReadingQuestion;
  answer: string;
  isCompleted: boolean;
  onSaveAnswer: (lessonId: string, questionId: string, answer: string) => void;
  onMarkQuestionReviewed: (lessonId: string, questionId: string) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const [isShown, setIsShown] = useState(false);
  const qViReveal = useViReveal(showVietnamese);
  const ansViReveal = useViReveal(showVietnamese);

  useEffect(() => {
    if (!isCompleted) setIsShown(false);
  }, [isCompleted]);

  return (
    <div className={`question-item ${isCompleted ? 'question-item--done' : ''}`}>
      <div className="question-item__head">
        <span className="question-circle">{q.number}</span>
        <div className="question-item__text-wrap">
          <div className="question-item__jp-row">
            <div className="jp-text question-item__jp">
              <RubyText text={q.jp} showFurigana={showFurigana} />
            </div>
            <div className="line-action-group">
              {isCompleted && (
                <CheckCircle2
                  size={15}
                  className="badge-ok-icon"
                  aria-label={showVietnamese ? 'Đã hoàn thành' : '確認済み'}
                />
              )}
              {qViReveal.showButton && (
                <ViToggleButton
                  open={qViReveal.isLocalOpen}
                  onToggle={qViReveal.toggle}
                  label={`質問${q.number}のベトナム語訳を表示`}
                />
              )}
            </div>
          </div>
          {qViReveal.isShown && <div className="vi-sub">{q.vi}</div>}
        </div>
      </div>

      <div className="question-item__controls">
        <input
          type="text"
          className="text-input"
          value={answer}
          onChange={(e) => onSaveAnswer(lessonId, q.id, e.target.value)}
          placeholder={
            showVietnamese
              ? 'Ghi nhanh câu trả lời của bạn để tự kiểm tra...'
              : '自分の答えをメモしてみましょう...'
          }
          aria-label={
            showVietnamese
              ? `Trả lời câu hỏi ${q.number}`
              : `質問${q.number}の解答`
          }
        />
        {!isCompleted && answer.trim() && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onSaveAnswer(lessonId, q.id, answer)}
          >
            {showVietnamese ? 'Dùng lại câu trả lời' : '前の解答を使う'}
          </button>
        )}
        {q.sampleAnswerJp && (
          <button type="button" className="btn-secondary btn-sm" onClick={() => {
            const next = !isShown;
            setIsShown(next);
            if (next) onMarkQuestionReviewed(lessonId, q.id);
          }}>
            {isShown ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{showVietnamese ? (isShown ? 'Ẩn đáp án' : 'Xem đáp án')
              : (isShown ? '解答例を隠す' : '解答例を見る')}</span>
          </button>
        )}
      </div>

      {isShown && (
        <div className="sample-answer-box">
          <div className="sample-answer-box__top">
            <div className="sample-answer-box__label">
              {showVietnamese ? 'Câu trả lời gợi ý' : '解答例'}
            </div>
            {ansViReveal.showButton && (
              <ViToggleButton
                open={ansViReveal.isLocalOpen}
                onToggle={ansViReveal.toggle}
                label={`質問${q.number}解答例のベトナム語訳を表示`}
              />
            )}
          </div>
          <div className="jp-text sample-answer-box__jp">
            <RubyText text={q.sampleAnswerJp} showFurigana={showFurigana} />
          </div>
          {ansViReveal.isShown && (
            <div className="sample-answer-box__vi">{q.sampleAnswerVi}</div>
          )}
        </div>
      )}
    </div>
  );
}

function CafeMenuBox({
  cafeMenu,
  page,
  showFurigana,
  showVietnamese,
}: {
  cafeMenu: NonNullable<ReadingSection['cafeMenu']>;
  page?: number;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const menuReveal = useViReveal(showVietnamese);

  return (
    <div className="cafe-menu-box">
      <div className="cafe-menu-box__head">
        <div className="cafe-menu-box__title">
          <Coffee size={16} />
          <span>
            {menuReveal.isShown
              ? `メニュー (Thực đơn quán cà phê${page ? ` — P.${page}` : ''})`
              : `メニュー${page ? `（テキスト P.${page}）` : ''}`}
          </span>
        </div>
        {menuReveal.showButton && (
          <ViToggleButton
            open={menuReveal.isLocalOpen}
            onToggle={menuReveal.toggle}
            label="メニューのベトナム語訳を表示"
          />
        )}
      </div>
      <div className="cafe-menu-grid">
        <div>
          <h4>
            {menuReveal.isShown ? 'お飲みもの (Đồ uống)' : 'お飲みもの'}
          </h4>
          <ul>
            {cafeMenu.drinks.map((item) => (
              <li key={item.name}>
                <span>
                  <RubyText text={item.name} showFurigana={showFurigana} />
                </span>
                <span className="menu-dots" />
                <span className="mono">{item.price}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>{menuReveal.isShown ? '食べもの (Đồ ăn)' : '食べもの'}</h4>
          <ul>
            {cafeMenu.foods.map((item) => (
              <li key={item.name}>
                <span>
                  <RubyText text={item.name} showFurigana={showFurigana} />
                </span>
                <span className="menu-dots" />
                <span className="mono">{item.price}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ReadingTab({
  lessonId,
  reading,
  savedAnswers,
  summaryAnswer,
  completedQuestionIds,
  onSaveAnswer,
  onMarkQuestionReviewed,
  showFurigana,
  showVietnamese,
}: ReadingTabProps) {
  const subjectViReveal = useViReveal(showVietnamese);
  const salutationViReveal = useViReveal(showVietnamese);
  const subtitleViReveal = useViReveal(showVietnamese);

  const hasClickableSentences = Boolean(
    reading.paragraphs?.some((p) => p.sentences && p.sentences.length > 0)
  );
  const summary = reading.summaryMcq;
  const renderTables = (paragraphCount: number) => reading.tables
    ?.filter(({ afterParagraph }) => (afterParagraph ?? 0) === paragraphCount)
    .map((table) => (
      <ReadingTable key={table.title.jp} table={table} showFurigana={showFurigana} showVietnamese={showVietnamese} />
    ));
  const paragraphs = reading.paragraphs?.map((para, i) => (
    <Fragment key={i}>
      <ReadingParagraphBlock para={para} index={i} showFurigana={showFurigana} showVietnamese={showVietnamese} />
      {renderTables(i + 1)}
    </Fragment>
  ));

  return (
    <div className="section-stack">
      <div className="card reading-card">
        <div className="card-header-bar">
          <div className="card-header-bar__left">
            {reading.format === 'email' && <Mail size={18} className="accent-icon" />}
            {reading.format === 'dialogue' && (
              <MessageSquare size={18} className="accent-icon" />
            )}
            {(reading.format === 'letter' || reading.format === 'article') && (
              <ScrollText size={18} className="accent-icon" />
            )}
            <h2 className="section-title">
              {showVietnamese ? '本文 — Bài đọc chính' : '本文'}
              {reading.subtitle && (
                <span className="reading-subtitle jp-text">
                  {' '}
                  <RubyText text={reading.subtitle} showFurigana={showFurigana} />
                </span>
              )}
            </h2>
          </div>
          <div className="line-action-group">
            {reading.subtitleVi && subtitleViReveal.showButton && (
              <ViToggleButton
                open={subtitleViReveal.isLocalOpen}
                onToggle={subtitleViReveal.toggle}
                label="タイトルのベトナム語訳を表示"
              />
            )}
            {subtitleViReveal.isShown && reading.subtitleVi && (
              <span className="muted-tag">{reading.subtitleVi}</span>
            )}
          </div>
        </div>

        {/* Helpful subtle hint in full-Japanese mode */}
        {!showVietnamese && (
          <div className="jp-mode-tip">
            <Languages size={14} />
            <span>
              {hasClickableSentences
                ? '分からない文をクリック、または「訳」ボタンでその部分だけベトナム語訳を表示できます。'
                : reading.format === 'dialogue'
                  ? '分からないセリフの「訳」ボタンを押すと、その文だけベトナム語訳を表示できます。'
                  : '分からない段落の「訳」ボタンを押すと、その部分だけベトナム語訳を表示できます。'}
            </span>
          </div>
        )}

        {renderTables(0)}

        {/* EMAIL FORMAT */}
        {reading.format === 'email' && reading.emailMeta && (
          <div className="email-frame">
            <div className="email-meta">
              <div className="email-meta__row">
                <span className="email-meta__label">
                  {showVietnamese ? '宛先 (Đến):' : '宛先：'}
                </span>
                <span className="email-meta__val mono">{reading.emailMeta.to}</span>
              </div>
              <div className="email-meta__row">
                <span className="email-meta__label">CC：</span>
                <span className="email-meta__val">{reading.emailMeta.cc || '—'}</span>
              </div>
              <div className="email-meta__row">
                <span className="email-meta__label">
                  {showVietnamese ? '件名 (Tiêu đề):' : '件名：'}
                </span>
                <span className="email-meta__val jp-text email-meta__subject-row">
                  <span>
                    <RubyText
                      text={reading.emailMeta.subject}
                      showFurigana={showFurigana}
                    />
                    {subjectViReveal.isShown && (
                      <span className="email-subject-vi">
                        {' '}
                        — {reading.emailMeta.subjectVi}
                      </span>
                    )}
                  </span>
                  {subjectViReveal.showButton && (
                    <ViToggleButton
                      open={subjectViReveal.isLocalOpen}
                      onToggle={subjectViReveal.toggle}
                      label="件名のベトナム語訳を表示"
                    />
                  )}
                </span>
              </div>
            </div>
            <div className="email-body">
              {reading.salutation && (
                <div className="letter-salutation">
                  <div className="line-between">
                    <div className="jp-text">
                      <RubyText text={reading.salutation} showFurigana={showFurigana} />
                    </div>
                    {reading.salutationVi && salutationViReveal.showButton && (
                      <ViToggleButton
                        open={salutationViReveal.isLocalOpen}
                        onToggle={salutationViReveal.toggle}
                        label="宛名のベトナム語訳を表示"
                      />
                    )}
                  </div>
                  {salutationViReveal.isShown && reading.salutationVi && (
                    <div className="vi-sub">{reading.salutationVi}</div>
                  )}
                </div>
              )}
              {paragraphs}
              {reading.signature && (
                <div className="letter-signature jp-text">
                  <RubyText text={reading.signature} showFurigana={showFurigana} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* LETTER / ARTICLE FORMAT */}
        {(reading.format === 'letter' || reading.format === 'article') && (
          <div className="letter-frame">
            {reading.salutation && (
              <div className="letter-salutation">
                <div className="line-between">
                  <div className="jp-text">
                    <RubyText text={reading.salutation} showFurigana={showFurigana} />
                  </div>
                  {reading.salutationVi && salutationViReveal.showButton && (
                    <ViToggleButton
                      open={salutationViReveal.isLocalOpen}
                      onToggle={salutationViReveal.toggle}
                      label="宛名のベトナム語訳を表示"
                    />
                  )}
                </div>
                {salutationViReveal.isShown && reading.salutationVi && (
                  <div className="vi-sub">{reading.salutationVi}</div>
                )}
              </div>
            )}
            {paragraphs}
            {reading.signature && (
              <div className="letter-signature jp-text">
                <RubyText text={reading.signature} showFurigana={showFurigana} />
              </div>
            )}
          </div>
        )}

        {/* DIALOGUE FORMAT */}
        {reading.format === 'dialogue' && reading.dialogue && (
          <div className="dialogue-list">
            {reading.dialogue.map((line, i) => (
              <ReadingDialogueRow
                key={i}
                line={line}
                index={i}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
            ))}
          </div>
        )}

        {/* TEXTBOOK ILLUSTRATION + OPTIONAL CAFE MENU */}
        {reading.illustration && reading.cafeMenu ? (
          <div className="reading-media-grid">
            <TextbookFigure
              illustration={reading.illustration}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
            <CafeMenuBox
              cafeMenu={reading.cafeMenu}
              page={reading.illustration.page}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          </div>
        ) : (
          <>
            {reading.illustration && (
              <div className="reading-figure-wrap">
                <TextbookFigure
                  illustration={reading.illustration}
                  showFurigana={showFurigana}
                  showVietnamese={showVietnamese}
                />
              </div>
            )}
            {reading.cafeMenu && (
              <CafeMenuBox
                cafeMenu={reading.cafeMenu}
                page={reading.illustration?.page}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
            )}
          </>
        )}
        {reading.additionalIllustrations?.map((illustration) => (
          <div className="reading-figure-wrap" key={illustration.src}>
            <TextbookFigure illustration={illustration} showFurigana={showFurigana} showVietnamese={showVietnamese} />
          </div>
        ))}
      </div>

      {/* COMPREHENSION QUESTIONS (質問) */}
      <div className="card">
        <div className="card-header-bar">
          <div className="card-header-bar__left">
            <span className="badge-pill badge-pill--warm">質問</span>
            <h3 className="section-title">
              {showVietnamese
                ? 'Câu hỏi đọc hiểu nội dung bài'
                : '本文の質問に答えましょう'}
            </h3>
          </div>
          <span className="meta-chip">
            {completedQuestionIds.length}/{reading.questions.length}
          </span>
        </div>

        <div className="question-list">
          {reading.questions.map((q) => (
            <ReadingQuestionRow
              key={q.id}
              lessonId={lessonId}
              q={q}
              answer={savedAnswers[q.id] ?? ''}
              isCompleted={completedQuestionIds.includes(q.id)}
              onSaveAnswer={onSaveAnswer}
              onMarkQuestionReviewed={onMarkQuestionReviewed}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
            />
          ))}
        </div>
      </div>
      {summary && (
        <ReadingSummaryCard
          summary={summary}
          answer={summaryAnswer}
          onSelect={(id) => onSaveAnswer(lessonId, summary.id, id)}
          showFurigana={showFurigana}
          showVietnamese={showVietnamese}
        />
      )}
    </div>
  );
}
