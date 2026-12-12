import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  List,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { QuizScoreRecord } from '../../hooks/useStudyStore';
import type { VocabItem } from '../../types/lesson';
import { formatPos } from '../../utils/pos';
import { stripRuby } from '../../utils/ruby';
import { RubyText } from '../RubyText';
import { SpeakButton } from '../SpeakButton';
import { ViToggleButton, useViReveal } from '../ViToggle';

interface VocabTabProps {
  lessonId: string;
  vocabulary: VocabItem[];
  masteredIds: string[];
  quizBest?: QuizScoreRecord;
  onToggleMastered: (id: string, lessonId?: string) => void;
  onRecordQuizResult: (lessonId: string, score: number, total: number) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}

type VocabMode = 'list' | 'flashcard' | 'quiz';
type QuizType = 'reading' | 'meaning';
type SectionFilter = 'all' | 'reading' | 'grammar' | 'review' | 'applied';

function hasKanjiRuby(word: string): boolean {
  return word.includes('[') && word.includes('|');
}

const SECTION_LABELS_VI: Record<SectionFilter, string> = {
  all: 'Tất cả',
  reading: 'Bài đọc',
  grammar: 'Ngữ pháp',
  review: 'Ôn tập',
  applied: 'Nói & Viết',
};

const SECTION_LABELS_JP: Record<SectionFilter, string> = {
  all: 'すべて',
  reading: '本文',
  grammar: '文型',
  review: '復習',
  applied: '応用練習',
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Deterministic FNV-1a 32-bit hash for well-distributed stable quiz distractors */
function hashPair(a: string, b: string): number {
  const combined = `${a}::${b}`;
  let h = 2166136261;
  for (let i = 0; i < combined.length; i += 1) {
    h ^= combined.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function QuizMeaningPeek({
  meaningVi,
  showVietnamese,
}: {
  meaningVi: string;
  showVietnamese: boolean;
}) {
  const reveal = useViReveal(showVietnamese);
  return (
    <span className="quiz-meaning-peek">
      {reveal.showButton && (
        <ViToggleButton
          open={reveal.isLocalOpen}
          onToggle={reveal.toggle}
          label="クイズ語彙のベトナム語訳を表示"
        />
      )}
      {reveal.isShown && <span className="vi-inline">{meaningVi}</span>}
    </span>
  );
}

function VocabCardItem({
  lessonId,
  item,
  isMastered,
  onToggleMastered,
  showFurigana,
  showVietnamese,
}: {
  lessonId: string;
  item: VocabItem;
  isMastered: boolean;
  onToggleMastered: (id: string, lessonId?: string) => void;
  showFurigana: boolean;
  showVietnamese: boolean;
}) {
  const meaningReveal = useViReveal(showVietnamese);
  const sectionLabels = showVietnamese ? SECTION_LABELS_VI : SECTION_LABELS_JP;
  const showSeparateReading =
    !showFurigana && stripRuby(item.word) !== item.reading;

  return (
    <div className={`vocab-card ${isMastered ? 'vocab-card--mastered' : ''}`}>
      <div className="vocab-card__top">
        <div>
          <div className="vocab-card__word jp-text">
            <RubyText text={item.word} showFurigana={showFurigana} />
          </div>
          {showSeparateReading && (
            <div className="vocab-card__reading">{item.reading}</div>
          )}
        </div>
        <div className="vocab-card__actions">
          {meaningReveal.showButton && (
            <ViToggleButton
              open={meaningReveal.isLocalOpen}
              onToggle={meaningReveal.toggle}
              label={`${stripRuby(item.word)}のベトナム語訳を表示`}
            />
          )}
          <SpeakButton
            text={item.word}
            compact
            label={`${stripRuby(item.word)}を聞く`}
          />
          <button
            type="button"
            className={`master-btn ${isMastered ? 'master-btn--active' : ''}`}
            onClick={() => onToggleMastered(item.id, lessonId)}
            aria-label={
              showVietnamese
                ? isMastered
                  ? 'Bỏ đánh dấu đã thuộc'
                  : 'Đánh dấu đã thuộc'
                : isMastered
                  ? '習得済みを解除'
                  : '習得済みにする'
            }
            title={
              showVietnamese
                ? isMastered
                  ? 'Đã thuộc'
                  : 'Đánh dấu đã thuộc'
                : isMastered
                  ? '習得済み'
                  : '覚えた！'
            }
          >
            <Check size={15} />
          </button>
        </div>
      </div>

      {meaningReveal.isShown && (
        <div
          className={`vocab-card__meaning ${
            meaningReveal.isLocalOpen && !showVietnamese
              ? 'vocab-card__meaning--peek'
              : ''
          }`}
        >
          {item.meaningVi}
        </div>
      )}
      {meaningReveal.isShown && item.note && (
        <div className="vi-sub">{item.note}</div>
      )}

      <div className="vocab-card__meta">
        <span className="meta-chip">
          {formatPos(item.pos, showVietnamese)}
        </span>
        <span className="meta-chip meta-chip--subtle">
          {sectionLabels[item.section]} · P.{item.page}
        </span>
      </div>
    </div>
  );
}

export function VocabTab({
  lessonId,
  vocabulary,
  masteredIds,
  quizBest,
  onToggleMastered,
  onRecordQuizResult,
  showFurigana,
  showVietnamese,
}: VocabTabProps) {
  const [mode, setMode] = useState<VocabMode>('list');
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [search, setSearch] = useState('');

  // Flashcard state
  const [cardOrder, setCardOrder] = useState<string[]>(() =>
    vocabulary.map((v) => v.id)
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showFrontFurigana, setShowFrontFurigana] = useState(false);

  // Quiz state (defaults to pure Japanese Kanji->Reading when VI is OFF, Meaning when VI is ON)
  const kanjiVocab = useMemo(() => {
    const filtered = vocabulary.filter(
      (v) => hasKanjiRuby(v.word) && stripRuby(v.word) !== v.reading
    );
    return filtered.length >= 4 ? filtered : vocabulary;
  }, [vocabulary]);

  const [quizType, setQuizType] = useState<QuizType>(() =>
    showVietnamese ? 'meaning' : 'reading'
  );
  const [quizOrder, setQuizOrder] = useState<string[]>(() =>
    shuffleArray((showVietnamese ? vocabulary : kanjiVocab).map((v) => v.id))
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showQuizFuriganaHint, setShowQuizFuriganaHint] = useState(false);

  const prevGlobalViRef = useRef(showVietnamese);
  const quizInProgressRef = useRef(false);
  quizInProgressRef.current = quizIndex > 0 || selectedOption !== null;

  useEffect(() => {
    if (prevGlobalViRef.current !== showVietnamese) {
      prevGlobalViRef.current = showVietnamese;
      // Only auto-align default quiz type before the user has started answering;
      // never discard an in-progress quiz or completed summary when toggling VI訳.
      if (!quizInProgressRef.current) {
        const nextType: QuizType = showVietnamese ? 'meaning' : 'reading';
        const nextPool = nextType === 'reading' ? kanjiVocab : vocabulary;
        setQuizType(nextType);
        setQuizOrder(shuffleArray(nextPool.map((v) => v.id)));
        setShowQuizFuriganaHint(false);
      }
    }
  }, [showVietnamese, kanjiVocab, vocabulary]);

  const sectionLabels = showVietnamese ? SECTION_LABELS_VI : SECTION_LABELS_JP;

  const vocabById = useMemo(
    () => new Map(vocabulary.map((v) => [v.id, v])),
    [vocabulary]
  );

  const masteredCount = useMemo(
    () => vocabulary.filter((v) => masteredIds.includes(v.id)).length,
    [vocabulary, masteredIds]
  );

  const filteredVocab = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocabulary.filter((item) => {
      if (sectionFilter !== 'all' && item.section !== sectionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        stripRuby(item.word).toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaningVi.toLowerCase().includes(q)
      );
    });
  }, [vocabulary, sectionFilter, search]);

  const activeDeck = useMemo(() => {
    const ordered = cardOrder
      .map((id) => vocabById.get(id))
      .filter((v): v is VocabItem => Boolean(v));
    return ordered.length > 0 ? ordered : vocabulary;
  }, [cardOrder, vocabById, vocabulary]);

  const safeCardIdx = Math.min(cardIndex, Math.max(0, activeDeck.length - 1));
  const currentCard = activeDeck[safeCardIdx];

  const activeQuizPool = quizType === 'reading' ? kanjiVocab : vocabulary;

  const quizDeck = useMemo(() => {
    const poolIds = new Set(activeQuizPool.map((v) => v.id));
    const ordered = quizOrder
      .filter((id) => poolIds.has(id))
      .map((id) => vocabById.get(id))
      .filter((v): v is VocabItem => Boolean(v));
    return ordered.length > 0 ? ordered : activeQuizPool;
  }, [quizOrder, vocabById, activeQuizPool]);

  const quizDone = quizIndex >= quizDeck.length;
  const currentQuizItem = !quizDone ? quizDeck[quizIndex] : undefined;

  const quizOptions = useMemo(() => {
    if (!currentQuizItem) return [];
    const getOptionLabel = (item: VocabItem) =>
      quizType === 'reading' ? item.reading : item.meaningVi;

    const correctLabel = getOptionLabel(currentQuizItem);
    const seenLabels = new Set<string>([correctLabel]);
    const distractorCandidates = activeQuizPool
      .filter((v) => v.id !== currentQuizItem.id)
      .slice(0)
      .sort(
        (a, b) =>
          hashPair(a.id, currentQuizItem.id) -
          hashPair(b.id, currentQuizItem.id)
      );

    const distractors: VocabItem[] = [];
    for (const cand of distractorCandidates) {
      const label = getOptionLabel(cand);
      if (seenLabels.has(label)) continue;
      seenLabels.add(label);
      distractors.push(cand);
      if (distractors.length >= 3) break;
    }

    const options = [currentQuizItem, ...distractors];
    options.sort((a, b) =>
      getOptionLabel(a).localeCompare(
        getOptionLabel(b),
        quizType === 'reading' ? 'ja' : 'vi'
      )
    );
    return options;
  }, [currentQuizItem, activeQuizPool, quizType]);

  const handleShuffleCards = () => {
    setCardOrder(shuffleArray(vocabulary.map((v) => v.id)));
    setCardIndex(0);
    setFlipped(false);
    setShowFrontFurigana(false);
  };

  const handleSwitchQuizType = (nextType: QuizType) => {
    const nextPool = nextType === 'reading' ? kanjiVocab : vocabulary;
    setQuizType(nextType);
    setQuizOrder(shuffleArray(nextPool.map((v) => v.id)));
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setShowQuizFuriganaHint(false);
  };

  const handleRestartQuiz = () => {
    setQuizOrder(shuffleArray(activeQuizPool.map((v) => v.id)));
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setShowQuizFuriganaHint(false);
  };

  return (
    <div className="section-stack">
      {/* HEADER BAR + MODE SWITCH */}
      <div className="card vocab-toolbar">
        <div className="vocab-toolbar__top">
          <div>
            <div className="card-header-bar__left">
              <span className="badge-pill badge-pill--warm">新出語彙</span>
              <h2 className="section-title">
                {showVietnamese ? 'Từ vựng mới trong bài' : 'この課の新出語彙'}
              </h2>
            </div>
            <p className="vi-sub">
              {showVietnamese ? (
                <>
                  Đã thuộc <strong>{masteredCount}</strong> / {vocabulary.length} từ
                </>
              ) : (
                <>
                  習得済み <strong>{masteredCount}</strong> / {vocabulary.length} 語
                </>
              )}
              {quizBest && (
                <span className="vocab-quiz-best-inline">
                  {' '}
                  · <Award size={13} />{' '}
                  {showVietnamese
                    ? `Quiz tốt nhất: ${quizBest.bestScore}/${quizBest.total}`
                    : `クイズ最高：${quizBest.bestScore}/${quizBest.total}`}
                </span>
              )}
            </p>
          </div>

          <div
            className="segmented-control"
            role="tablist"
            aria-label={showVietnamese ? 'Chế độ học từ vựng' : '語彙学習モード'}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'list'}
              className={`segmented-btn ${
                mode === 'list' ? 'segmented-btn--active' : ''
              }`}
              onClick={() => setMode('list')}
            >
              <List size={15} />
              <span>{showVietnamese ? 'Danh sách' : 'リスト'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'flashcard'}
              className={`segmented-btn ${
                mode === 'flashcard' ? 'segmented-btn--active' : ''
              }`}
              onClick={() => setMode('flashcard')}
            >
              <Layers size={15} />
              <span>{showVietnamese ? 'Flashcards' : 'カード'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              className={`segmented-btn ${
                mode === 'quiz' ? 'segmented-btn--active' : ''
              }`}
              onClick={() => setMode('quiz')}
            >
              <Sparkles size={15} />
              <span>{showVietnamese ? 'Trắc nghiệm' : 'クイズ'}</span>
            </button>
          </div>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${
                vocabulary.length
                  ? Math.round((masteredCount / vocabulary.length) * 100)
                  : 0
              }%`,
            }}
          />
        </div>
      </div>

      {/* MODE 1: LIST */}
      {mode === 'list' && (
        <div className="card">
          <div className="vocab-filter-bar">
            <div className="filter-pills">
              {(Object.keys(sectionLabels) as SectionFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${
                    sectionFilter === key ? 'filter-pill--active' : ''
                  }`}
                  onClick={() => setSectionFilter(key)}
                >
                  {sectionLabels[key]}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={15} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  showVietnamese
                    ? 'Tìm từ tiếng Nhật hoặc nghĩa Việt...'
                    : '言葉・読み方で検索...'
                }
                aria-label={showVietnamese ? 'Tìm kiếm từ vựng' : '語彙を検索'}
              />
            </div>
          </div>

          {filteredVocab.length === 0 ? (
            <div className="empty-state">
              {showVietnamese
                ? 'Không tìm thấy từ vựng phù hợp với bộ lọc hiện tại.'
                : '条件に一致する語彙が見つかりませんでした。'}
            </div>
          ) : (
            <div className="vocab-grid">
              {filteredVocab.map((item) => (
                <VocabCardItem
                  key={item.id}
                  lessonId={lessonId}
                  item={item}
                  isMastered={masteredIds.includes(item.id)}
                  onToggleMastered={onToggleMastered}
                  showFurigana={showFurigana}
                  showVietnamese={showVietnamese}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: FLASHCARDS */}
      {mode === 'flashcard' && currentCard && (
        <div className="card flashcard-stage">
          <div className="flashcard-topbar">
            <span className="muted-tag">
              {showVietnamese
                ? `Thẻ ${safeCardIdx + 1} / ${activeDeck.length}`
                : `${safeCardIdx + 1} / ${activeDeck.length} 枚目`}
            </span>
            <div className="flashcard-topbar__actions">
              {!flipped && hasKanjiRuby(currentCard.word) && (
                <button
                  type="button"
                  aria-pressed={showFrontFurigana}
                  className={`ghost-btn ghost-btn--sm ${
                    showFrontFurigana ? 'hint-toggle--active' : ''
                  }`}
                  onClick={() => setShowFrontFurigana((v) => !v)}
                >
                  {showFrontFurigana ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>
                    {showVietnamese ? 'Gợi ý furigana' : 'ふりがなヒント'}
                  </span>
                </button>
              )}
              <SpeakButton
                text={currentCard.word}
                label={
                  showVietnamese
                    ? 'Nghe phát âm thẻ hiện tại'
                    : 'このカードの発音を聞く'
                }
              />
              <button
                type="button"
                className="ghost-btn ghost-btn--sm"
                onClick={handleShuffleCards}
              >
                <Shuffle size={14} />
                <span>{showVietnamese ? 'Xáo trộn thẻ' : 'シャッフル'}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            className={`flashcard ${flipped ? 'flashcard--flipped' : ''}`}
            onClick={() => setFlipped((f) => !f)}
            aria-label={showVietnamese ? 'Lật thẻ ghi nhớ' : 'カードをめくる'}
          >
            <div className="flashcard__face">
              <span className="flashcard__label">
                {showVietnamese
                  ? flipped
                    ? 'Mặt sau · Nghĩa tiếng Việt'
                    : 'Mặt trước · Bấm để lật thẻ'
                  : flipped
                    ? '裏面 · 読み方・意味'
                    : '表面 · タップして確認'}
              </span>
              {!flipped ? (
                <div className="flashcard__jp jp-text">
                  <RubyText
                    text={currentCard.word}
                    showFurigana={showFrontFurigana}
                  />
                </div>
              ) : (
                <div className="flashcard__back-content">
                  <div className="flashcard__reading">{currentCard.reading}</div>
                  <div className="flashcard__meaning">{currentCard.meaningVi}</div>
                  <div className="meta-chip">
                    {formatPos(currentCard.pos, showVietnamese)}
                  </div>
                </div>
              )}
              <div className="flashcard__hint">
                <RotateCw size={13} />{' '}
                {showVietnamese ? 'Bấm vào thẻ để lật' : 'クリックで裏返す'}
              </div>
            </div>
          </button>

          <div className="flashcard-controls">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setCardIndex(
                  (idx) => (idx - 1 + activeDeck.length) % activeDeck.length
                );
                setFlipped(false);
                setShowFrontFurigana(false);
              }}
            >
              {showVietnamese ? '← Thẻ trước' : '← 前へ'}
            </button>
            <button
              type="button"
              className={`btn-primary ${
                masteredIds.includes(currentCard.id) ? 'btn-success' : ''
              }`}
              onClick={() => onToggleMastered(currentCard.id, lessonId)}
            >
              <CheckCircle2 size={16} />
              <span>
                {showVietnamese
                  ? masteredIds.includes(currentCard.id)
                    ? 'Đã thuộc'
                    : 'Đánh dấu đã thuộc'
                  : masteredIds.includes(currentCard.id)
                    ? '習得済み'
                    : '覚えた！'}
              </span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setCardIndex((idx) => (idx + 1) % activeDeck.length);
                setFlipped(false);
                setShowFrontFurigana(false);
              }}
            >
              {showVietnamese ? 'Thẻ tiếp →' : '次へ →'}
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: QUIZ */}
      {mode === 'quiz' && (
        <div className="card quiz-stage">
          <div className="quiz-mode-bar">
            <div
              className="filter-pills"
              role="group"
              aria-label={showVietnamese ? 'Chế độ câu hỏi quiz' : 'クイズ出題形式'}
            >
              <button
                type="button"
                className={`filter-pill ${
                  quizType === 'reading' ? 'filter-pill--active' : ''
                }`}
                onClick={() => handleSwitchQuizType('reading')}
              >
                {showVietnamese ? 'Đọc Kanji (漢字→かな)' : '読み方（漢字→かな）'}
              </button>
              <button
                type="button"
                className={`filter-pill ${
                  quizType === 'meaning' ? 'filter-pill--active' : ''
                }`}
                onClick={() => handleSwitchQuizType('meaning')}
              >
                {showVietnamese ? 'Nghĩa tiếng Việt (JP→VI)' : '意味（日本語→VI）'}
              </button>
            </div>
            {quizType === 'meaning' &&
              currentQuizItem &&
              !quizDone &&
              !selectedOption &&
              hasKanjiRuby(currentQuizItem.word) && (
                <button
                  type="button"
                  aria-pressed={showQuizFuriganaHint}
                  className={`ghost-btn ghost-btn--sm ${
                    showQuizFuriganaHint ? 'hint-toggle--active' : ''
                  }`}
                  onClick={() => setShowQuizFuriganaHint((v) => !v)}
                >
                  {showQuizFuriganaHint ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                  <span>
                    {showVietnamese ? 'Gợi ý furigana' : 'ふりがなヒント'}
                  </span>
                </button>
              )}
          </div>

          {quizDone ? (
            <div className="quiz-summary">
              <Sparkles size={32} className="accent-icon" />
              <h3>
                {showVietnamese
                  ? 'Hoàn thành bài kiểm tra từ vựng!'
                  : '語彙クイズ完了！'}
              </h3>
              <p className="quiz-score-big">
                {showVietnamese
                  ? `${score} / ${quizDeck.length} câu đúng`
                  : `${score} / ${quizDeck.length} 問正解`}
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={handleRestartQuiz}
              >
                {showVietnamese ? 'Làm lại bài kiểm tra' : 'もう一度挑戦する'}
              </button>
            </div>
          ) : (
            currentQuizItem && (
              <div>
                <div className="flashcard-topbar">
                  <span className="muted-tag">
                    {showVietnamese
                      ? `Câu ${quizIndex + 1} / ${quizDeck.length}`
                      : `第 ${quizIndex + 1} / ${quizDeck.length} 問`}
                  </span>
                  <span className="muted-tag">
                    {showVietnamese ? `Điểm: ${score}` : `スコア：${score}`}
                  </span>
                </div>

                <div className="quiz-prompt">
                  <div className="quiz-prompt__word-row">
                    <div className="quiz-prompt__word jp-text">
                      <RubyText
                        text={currentQuizItem.word}
                        showFurigana={
                          quizType === 'reading'
                            ? Boolean(selectedOption)
                            : showQuizFuriganaHint || Boolean(selectedOption)
                        }
                      />
                    </div>
                    {(quizType === 'meaning' || Boolean(selectedOption)) && (
                      <SpeakButton
                        text={currentQuizItem.word}
                        compact
                        label={
                          showVietnamese
                            ? 'Nghe từ đang kiểm tra'
                            : '問題の発音を聞く'
                        }
                      />
                    )}
                  </div>
                  <div className="quiz-prompt__sub">
                    {formatPos(currentQuizItem.pos, showVietnamese)}
                  </div>
                </div>

                <div className="quiz-options">
                  {quizOptions.map((opt) => {
                    const isPicked = selectedOption === opt.id;
                    const isCorrect = opt.id === currentQuizItem.id;
                    let cls = 'quiz-option';
                    if (selectedOption) {
                      if (isCorrect) cls += ' quiz-option--correct';
                      else if (isPicked) cls += ' quiz-option--wrong';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`${cls} ${quizType === 'reading' ? 'jp-text' : ''}`}
                        disabled={Boolean(selectedOption)}
                        onClick={() => {
                          setSelectedOption(opt.id);
                          const nextScore =
                            opt.id === currentQuizItem.id ? score + 1 : score;
                          if (opt.id === currentQuizItem.id) {
                            setScore(nextScore);
                          }
                          if (quizIndex + 1 >= quizDeck.length) {
                            onRecordQuizResult(
                              lessonId,
                              nextScore,
                              quizDeck.length
                            );
                          }
                        }}
                      >
                        {quizType === 'reading' ? opt.reading : opt.meaningVi}
                      </button>
                    );
                  })}
                </div>

                {selectedOption && (
                  <div className="quiz-next-bar">
                    <div className="quiz-next-bar__info">
                      <span className="vi-sub">
                        {showVietnamese ? 'Cách đọc: ' : '読み方：'}
                        <strong>{currentQuizItem.reading}</strong>
                      </span>
                      {quizType === 'reading' && (
                        <QuizMeaningPeek
                          key={currentQuizItem.id}
                          meaningVi={currentQuizItem.meaningVi}
                          showVietnamese={showVietnamese}
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        setQuizIndex((i) => i + 1);
                        setSelectedOption(null);
                        setShowQuizFuriganaHint(false);
                      }}
                    >
                      {showVietnamese
                        ? quizIndex + 1 >= quizDeck.length
                          ? 'Xem kết quả'
                          : 'Câu tiếp theo →'
                        : quizIndex + 1 >= quizDeck.length
                          ? '結果を見る'
                          : '次の問題へ →'}
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
