import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  FilePenLine,
  RotateCcw,
} from 'lucide-react';
import type { WritingDraft } from '../../hooks/useStudyStore';
import type { WritingOutlineQuestion, WritingSection } from '../../types/lesson';
import { evaluateWritingChecklist } from '../../utils/progress';
import { stripRuby } from '../../utils/ruby';
import { RubyText } from '../RubyText';
import { TextbookFigure } from '../TextbookFigure';
import { ViToggleButton, useViReveal } from '../ViToggle';

interface WritingTabProps {
  writing: WritingSection;
  draft: WritingDraft;
  onSaveDraft: (draft: WritingDraft) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

function OutlineQuestionRow({
  oq,
  idx,
  value,
  onChange,
  showFurigana,
  showVietnamese,
}: {
  oq: WritingOutlineQuestion;
  idx: number;
  value: string;
  onChange: (val: string) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  const inputId = `outline-q-${idx}`;

  return (
    <div className="outline-row">
      <div className="outline-label">
        <div className="line-between">
          <label htmlFor={inputId} className="jp-text">
            {oq.num}{' '}
            <RubyText text={oq.questionJp} showFurigana={showFurigana} />
          </label>
          {reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label={`質問${oq.num}のベトナム語訳を表示`}
            />
          )}
        </div>
        {reveal.isShown && <span className="vi-sub">{oq.questionVi}</span>}
      </div>
      <input
        id={inputId}
        type="text"
        className="text-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          oq.exampleJp
            ? `${showVietnamese ? 'Ví dụ sách: ' : '例：'}${stripRuby(oq.exampleJp)}`
            : showVietnamese
              ? 'Ghi chú ý tưởng của bạn...'
              : 'メモを書きましょう...'
        }
      />
    </div>
  );
}

function ChecklistRow({
  item,
  matched,
  showFurigana,
  showVietnamese,
}: {
  item: WritingSection['checklist'][number];
  matched: boolean;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <li
      className={
        matched ? 'checklist-item checklist-item--done' : 'checklist-item'
      }
    >
      {matched ? (
        <CheckCircle2 size={16} className="badge-ok-icon" />
      ) : (
        <Circle size={16} className="muted-icon" />
      )}
      <div className="checklist-item__body">
        <div className="line-between">
          <span className="jp-text">
            {item.labelJp ? (
              <RubyText text={item.labelJp} showFurigana={showFurigana} />
            ) : (
              item.label
            )}
          </span>
          {item.labelJp && reveal.showButton && (
            <ViToggleButton
              open={reveal.isLocalOpen}
              onToggle={reveal.toggle}
              label="チェック項目のベトナム語訳を表示"
            />
          )}
        </div>
        {item.labelJp && reveal.isShown && (
          <div className="vi-sub">{item.label}</div>
        )}
      </div>
    </li>
  );
}

export function WritingTab({
  writing,
  draft,
  onSaveDraft,
  showFurigana,
  showVietnamese,
}: WritingTabProps) {
  const [showSample, setShowSample] = useState(false);

  const promptReveal = useViReveal(showVietnamese);
  const outlineExReveal = useViReveal(showVietnamese);
  const sampleReveal = useViReveal(showVietnamese);

  const checklistEval = evaluateWritingChecklist(writing, draft);
  const charCount = [draft.body, ...Object.values(draft.bodyParts ?? {})].join('').replace(/\s/g, '').length;

  const updateDraft = (patch: Partial<WritingDraft>) => {
    onSaveDraft({ ...draft, ...patch });
  };

  const handleClear = () => {
    onSaveDraft({
      to: '',
      cc: '',
      subject: '',
      body: '',
      bodyParts: {},
      attend: undefined,
      name: '',
      address: '',
      outline: {},
    });
  };

  return (
    <div className="section-stack">
      <div className="card">
        <div className="card-header-bar">
          <div className="card-header-bar__left">
            <FilePenLine size={19} className="accent-icon" />
            <h2 className="section-title">
              {showVietnamese
                ? '応用練習 ー書くー · Luyện viết ứng dụng'
                : '応用練習 ー書くー'}
            </h2>
          </div>
          <button
            type="button"
            className="ghost-btn ghost-btn--sm"
            onClick={handleClear}
          >
            <RotateCcw size={14} />
            <span>{showVietnamese ? 'Xóa nháp' : '下書きを消す'}</span>
          </button>
        </div>

        {/* PROMPT */}
        <div className="writing-prompt-box">
          {writing.titleJp && (
            <div className="writing-prompt-box__title jp-text">
              <RubyText text={writing.titleJp} showFurigana={showFurigana} />
            </div>
          )}
          <div className="line-between">
            <p className="jp-reading">
              <RubyText text={writing.promptJp} showFurigana={showFurigana} />
            </p>
            {promptReveal.showButton && (
              <ViToggleButton
                open={promptReveal.isLocalOpen}
                onToggle={promptReveal.toggle}
                label="課題文のベトナム語訳を表示"
              />
            )}
          </div>
          {promptReveal.isShown && (
            <p className="writing-prompt-box__vi">{writing.promptVi}</p>
          )}
        </div>

        {/* ILLUSTRATION (Compact reference for email/outline; collapsible reference for postcard) */}
        {writing.illustration && writing.format !== 'postcard' && (
          <div className="writing-figure-wrap">
            <TextbookFigure
              illustration={writing.illustration}
              showFurigana={showFurigana}
              showVietnamese={showVietnamese}
              compact
            />
          </div>
        )}

        {/* FORMAT A: EMAIL */}
        {writing.format === 'email' && (
          <div className="email-composer">
            <div className="email-composer__field">
              <label htmlFor="email-to">
                {showVietnamese ? '宛先 (Đến):' : '宛先：'}
              </label>
              <input
                id="email-to"
                type="text"
                className="text-input"
                value={draft.to ?? ''}
                onChange={(e) => updateDraft({ to: e.target.value })}
                placeholder={
                  showVietnamese
                    ? 'Địa chỉ email người nhận...'
                    : '宛先メールアドレスを入力...'
                }
              />
            </div>
            <div className="email-composer__field">
              <label htmlFor="email-cc">CC：</label>
              <input
                id="email-cc"
                type="text"
                className="text-input"
                value={draft.cc ?? ''}
                onChange={(e) => updateDraft({ cc: e.target.value })}
                placeholder={showVietnamese ? '(Không bắt buộc)' : '（任意）'}
              />
            </div>
            <div className="email-composer__field">
              <label htmlFor="email-subject">
                {showVietnamese ? '件名 (Tiêu đề):' : '件名：'}
              </label>
              <input
                id="email-subject"
                type="text"
                className="text-input"
                value={draft.subject ?? ''}
                onChange={(e) => updateDraft({ subject: e.target.value })}
                placeholder={
                  showVietnamese ? 'Nhập tiêu đề email...' : '件名を入力...'
                }
              />
            </div>
            <textarea
              className="writing-textarea"
              rows={9}
              value={draft.body}
              onChange={(e) => updateDraft({ body: e.target.value })}
              placeholder={
                showVietnamese
                  ? 'Viết nội dung email tiếng Nhật tại đây...'
                  : 'ここにメール本文を書いてみましょう...'
              }
              aria-label={
                showVietnamese
                  ? 'Nội dung email tiếng Nhật'
                  : 'メール本文（日本語）'
              }
            />
          </div>
        )}

        {/* OUTLINE OR FREE COMPOSITION */}
        {(writing.format === 'letter-outline' || writing.format === 'free') && (
          <div className="outline-composer">
            {writing.outlineQuestions && (
              <div className="outline-box">
                <h3 className="subsection-title">
                  {showVietnamese
                    ? '書く前にまとめましょう · Lập dàn ý trước khi viết'
                    : '書く前にまとめましょう。'}
                </h3>
                <div className="outline-grid">
                  {writing.outlineQuestions.map((oq, idx) => (
                    <OutlineQuestionRow
                      key={oq.num}
                      oq={oq}
                      idx={idx}
                      value={draft.outline?.[oq.num] ?? ''}
                      onChange={(val) =>
                        updateDraft({
                          outline: {
                            ...(draft.outline ?? {}),
                            [oq.num]: val,
                          },
                        })
                      }
                      showFurigana={showFurigana}
                      showVietnamese={showVietnamese}
                    />
                  ))}
                </div>

                {writing.outlineExampleSentence && (
                  <div className="outline-sample-note">
                    <div className="line-between">
                      <span className="badge-pill badge-pill--warm">
                        {showVietnamese ? 'Ví dụ trong sách' : 'テキストの例'}
                      </span>
                      {outlineExReveal.showButton && (
                        <ViToggleButton
                          open={outlineExReveal.isLocalOpen}
                          onToggle={outlineExReveal.toggle}
                          label="例のベトナム語訳を表示"
                        />
                      )}
                    </div>
                    <p className="jp-reading">
                      <RubyText
                        text={writing.outlineExampleSentence.jp}
                        showFurigana={showFurigana}
                      />
                    </p>
                    {outlineExReveal.isShown && (
                      <p className="vi-sub">
                        {writing.outlineExampleSentence.vi}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {writing.bodyFields?.length ? (
              <div className="section-stack">
                {writing.bodyFields.map((field) => (
                  <label key={field.id} className="writing-body-field">
                    <span className="jp-text"><RubyText text={field.titleJp} showFurigana={showFurigana} /></span>
                    {showVietnamese && <span className="vi-sub" lang="vi">{field.titleVi}</span>}
                    <textarea
                      className="writing-textarea"
                      rows={5}
                      value={draft.bodyParts?.[field.id] ?? ''}
                      onChange={(event) => updateDraft({
                        bodyParts: { ...draft.bodyParts, [field.id]: event.target.value },
                      })}
                    />
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                className="writing-textarea"
                rows={8}
                value={draft.body}
                onChange={(e) => updateDraft({ body: e.target.value })}
                placeholder={
                  showVietnamese
                    ? 'Viết bài của bạn tại đây...'
                    : 'ここに本文を書いてみましょう。'
                }
                aria-label={showVietnamese ? 'Bài viết tiếng Nhật'
                  : writing.format === 'letter-outline' ? '手紙の本文' : '作文の本文'}
              />
            )}
          </div>
        )}

        {/* FORMAT C: JAPANESE REPLY POSTCARD (返信用はがき) */}
        {writing.format === 'postcard' && writing.postcardMeta && (
          <div className="section-stack">
            <div className="postcard-grid">
              <div className="postcard-left">
                <div className="postcard-note">
                  {showVietnamese
                    ? 'どちらかを○で囲んでください。(Chọn 1 ô)'
                    : 'どちらかを○で囲んでください。'}
                </div>
                <div className="postcard-attendance">
                  <button
                    type="button"
                    aria-pressed={draft.attend === 'attend'}
                    className={`attend-choice ${
                      draft.attend === 'attend' ? 'attend-choice--circled' : ''
                    }`}
                    onClick={() => updateDraft({ attend: 'attend' })}
                  >
                    <span className="jp-text">ご出席</span>
                    <span className="attend-en">Attend</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={draft.attend === 'absent'}
                    className={`attend-choice ${
                      draft.attend === 'absent' ? 'attend-choice--circled' : ''
                    }`}
                    onClick={() => updateDraft({ attend: 'absent' })}
                  >
                    <span className="jp-text">ご欠席</span>
                    <span className="attend-en">Not Attend</span>
                  </button>
                </div>

                <div className="postcard-field">
                  <label htmlFor="pc-name">お名前 Name</label>
                  <input
                    id="pc-name"
                    type="text"
                    className="text-input"
                    value={draft.name ?? ''}
                    onChange={(e) => updateDraft({ name: e.target.value })}
                    placeholder={showVietnamese ? 'Tên của bạn' : 'お名前'}
                  />
                </div>

                <div className="postcard-field">
                  <label htmlFor="pc-address">ご住所 Address</label>
                  <input
                    id="pc-address"
                    type="text"
                    className="text-input"
                    value={draft.address ?? ''}
                    onChange={(e) => updateDraft({ address: e.target.value })}
                    placeholder={showVietnamese ? 'Địa chỉ' : 'ご住所'}
                  />
                </div>

                <div className="postcard-field">
                  <label htmlFor="pc-msg">メッセージ Message</label>
                  <textarea
                    id="pc-msg"
                    className="writing-textarea"
                    rows={6}
                    value={draft.body}
                    onChange={(e) => updateDraft({ body: e.target.value })}
                    placeholder={
                      showVietnamese
                        ? 'Viết lời nhắn hồi âm bằng tiếng Nhật...'
                        : 'ここにメッセージを書いてみましょう...'
                    }
                  />
                </div>
              </div>

              <div
                className="postcard-right"
                aria-label={
                  showVietnamese
                    ? 'Mặt địa chỉ bưu thiếp hồi âm'
                    : '返信用はがきの宛名面'
                }
              >
                <div className="postal-boxes">
                  {writing.postcardMeta.postalCode
                    .replace('-', '')
                    .split('')
                    .map((digit, i) => (
                      <span key={i} className="postal-box">
                        {digit}
                      </span>
                    ))}
                </div>
                <div className="postcard-vertical">
                  <div className="postcard-vertical__addr">
                    {writing.postcardMeta.recipientAddress}
                  </div>
                  <div className="postcard-vertical__name">
                    {writing.postcardMeta.recipientName}
                  </div>
                </div>
              </div>
            </div>

            {writing.illustration && (
              <TextbookFigure
                illustration={writing.illustration}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
                compact
                collapsibleLabelJp={`テキスト原本のはがき画像を見る（P.${writing.illustration.page}）`}
                collapsibleLabelVi={`Xem ảnh gốc bưu thiếp trong sách (P.${writing.illustration.page})`}
                defaultCollapsed
              />
            )}
          </div>
        )}

        {/* FOOTER META + SELF-CHECKLIST */}
        <div className="writing-meta-bar">
          <span className="muted-tag">
            {showVietnamese ? (
              <>
                Số ký tự: <strong>{charCount}</strong> chữ · Tự động lưu vào trình duyệt
              </>
            ) : (
              <>
                文字数：<strong>{charCount}</strong> 字 · 自動保存済み
              </>
            )}
          </span>
          {writing.sampleJp && <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setShowSample((s) => !s)}
          >
            {showSample ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>
              {showVietnamese
                ? showSample
                  ? 'Ẩn bài mẫu'
                  : 'Xem bài mẫu tham khảo'
                : showSample
                  ? '解答例を隠す'
                  : '解答例を見る'}
            </span>
          </button>}
        </div>

        <div className="checklist-box">
          <div className="line-between">
            <h3 className="subsection-title">
              {showVietnamese
                ? 'Checklist tự đánh giá (tự động nhận diện từ khóa)'
                : 'セルフチェックリスト（自動判定）'}
            </h3>
            <span className="meta-chip">
              {checklistEval.done}/{checklistEval.total}
            </span>
          </div>
          <ul className="checklist">
            {writing.checklist.map((item) => (
              <ChecklistRow
                key={item.id}
                item={item}
                matched={checklistEval.matchedIds.has(item.id)}
                showFurigana={showFurigana}
                showVietnamese={showVietnamese}
              />
            ))}
          </ul>
        </div>

        {showSample && (
          <div className="sample-answer-box sample-essay-box">
            <div className="sample-answer-box__top">
              <div className="sample-answer-box__label">
                {showVietnamese ? 'Bài viết mẫu tham khảo' : '解答例'}
              </div>
              {sampleReveal.showButton && (
                <ViToggleButton
                  open={sampleReveal.isLocalOpen}
                  onToggle={sampleReveal.toggle}
                  label="解答例のベトナム語訳を表示"
                />
              )}
            </div>
            <div className="sample-essay-jp">
              <RubyText text={writing.sampleJp} showFurigana={showFurigana} />
            </div>
            {sampleReveal.isShown && (
              <div className="sample-essay-vi">{writing.sampleVi}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
