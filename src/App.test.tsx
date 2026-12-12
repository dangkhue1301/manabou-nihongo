import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { LESSON_INDEX } from './data/lessonIndex.generated';
import { computeOverallProgress } from './utils/progress';
import { DEFAULT_STATE, STORAGE_KEY } from './hooks/useStudyStore';
import type { LessonTab } from './types/lesson';

const curriculum = computeOverallProgress(DEFAULT_STATE);
const lessonTabs: LessonTab[] = ['reading', 'vocab', 'grammar', 'review', 'speaking', 'writing'];

function seedPreviouslyStudied(...lessonIds: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
    schemaVersion: DEFAULT_STATE.schemaVersion,
    lessonLastStudiedAt: Object.fromEntries(lessonIds.map((id) => [id, '2026-12-12T00:00:00.000Z'])),
  }));
}

describe('Manabou Self-Study App integration tests', () => {
  it('shows 1/3 as partial when reopening a manually marked reading section and follows answer edits', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: 2,
      showVietnamese: true,
      completedSections: { 'v3-l01': ['reading'] },
      completedReadingQuestionIds: ['l1-q1', 'l3-q1'],
    }));
    window.history.replaceState(null, '', '#/lesson/v3-l01/reading');
    const user = userEvent.setup();
    const { container } = render(<App />);
    const answer = await screen.findByLabelText('Trả lời câu hỏi 2');
    const reading = container.querySelector('.sidebar-nav-btn--active')!;
    expect(screen.getByText('1/3')).toBeVisible();
    expect(reading).toHaveTextContent('1/3');
    expect(reading.querySelector('.badge-ok-icon')).toBeNull();
    expect(container.querySelector('.sidebar-progress-pct')).toHaveTextContent('6%');
    expect(screen.getByRole('status')).toHaveTextContent('Còn 2 câu đọc hiểu');
    expect(screen.queryByRole('button', { name: /hoàn thành mục này/i })).not.toBeInTheDocument();
    await user.type(answer, '先生');
    expect(screen.getByRole('status')).toHaveTextContent('Còn 1 câu đọc hiểu');
    await user.click(screen.getAllByRole('button', { name: 'Xem đáp án' })[2]);
    expect(screen.getByText('3/3')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Đã hoàn thành mục này' })).toBeEnabled();
    expect(reading.querySelector('.badge-ok-icon')).toBeInTheDocument();
    await user.clear(answer);
    expect(screen.getByText('2/3')).toBeVisible();
    expect(reading.querySelector('.badge-ok-icon')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Còn 1 câu đọc hiểu');
  });

  it('can undo automatic completion, preserve answers across reload, and restore access to the next lesson', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: 2,
      completedSections: { 'v3-l01': lessonTabs },
      completedReadingQuestionIds: ['l1-q1', 'l1-q3'],
      readingAnswers: { 'l1-q2': '先生' },
      writingDrafts: { 'v3-l01': { body: '下書きです。' } },
    }));
    window.history.replaceState(null, '', '#/lesson/v3-l01/reading');
    const user = userEvent.setup();
    const first = render(<App />);
    const complete = await screen.findByRole('button', { name: 'このセクションは完了済み' });
    expect(complete).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getAllByRole('button', { name: '解答例を見る' })[0]);
    await user.click(complete);
    expect(screen.getByText('0/3')).toBeVisible();
    expect(first.container.querySelector('.question-item--done')).toBeNull();
    expect(first.container.querySelector('.sample-answer-box')).toBeNull();
    expect(first.container.querySelector('.sidebar-nav-btn--active')).toHaveTextContent('0 / 3');
    expect(screen.getByDisplayValue('先生')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('あと3問');
    expect(first.container.querySelector('.sidebar-progress-pct')).toHaveTextContent('83%');
    expect(first.container.querySelector('.sidebar-nav-btn--active .badge-ok-icon')).toBeNull();
    expect(first.container.querySelector('.mobile-tab-btn--active .badge-ok-icon')).toBeNull();
    first.unmount();

    const reopened = render(<App />);
    const reuse = await screen.findByRole('button', { name: '前の解答を使う' });
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    const lesson2 = within(sidebar).getByRole('button', { name: /^第2課/ });
    expect(screen.getByText('0/3')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'このセクションを完了にする' })).toBeNull();
    expect(lesson2).toBeDisabled();
    await user.click(reuse);
    expect(screen.getByText('1/3')).toBeVisible();
    const answer = screen.getByDisplayValue('先生');
    await user.clear(answer);
    expect(screen.getByText('0/3')).toBeVisible();
    await user.type(answer, '先生');
    const samples = screen.getAllByRole('button', { name: '解答例を見る' });
    await user.click(samples[0]);
    expect(screen.getByText('2/3')).toBeVisible();
    expect(lesson2).toBeDisabled();
    await user.click(samples[2]);
    expect(screen.getByText('3/3')).toBeVisible();
    expect(lesson2).toBeEnabled();
    expect(reopened.container.querySelector('.sidebar-progress-pct')).toHaveTextContent('100%');
    expect(screen.getByDisplayValue('先生')).toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
    expect(saved.writingDrafts['v3-l01'].body).toBe('下書きです。');
    expect(saved.completedReadingQuestionIds).toEqual(['l1-q1', 'l1-q3']);
    expect(saved.pendingReadingIds).toEqual([]);
  });

  it('repairs a previously undone 3/3 section once without resetting other work or new attempts', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: 2,
      showVietnamese: true,
      reopenedSections: { 'v3-l01': ['reading', 'vocab'] },
      completedReadingQuestionIds: ['l1-q1', 'l1-q2', 'l1-q3', 'l2-q1'],
    }));
    window.history.replaceState(null, '', '#/lesson/v3-l01/reading');
    const user = userEvent.setup();
    const first = render(<App />);
    expect(await screen.findByText('0/3')).toBeVisible();
    expect(first.container.querySelector('.question-item--done')).toBeNull();
    expect(first.container.querySelector('.sidebar-progress-pct')).toHaveTextContent('0%');
    await user.click(screen.getAllByRole('button', { name: 'Xem đáp án' })[0]);
    expect(screen.getByText('1/3')).toBeVisible();
    expect(first.container.querySelector('.sidebar-progress-pct')).toHaveTextContent('6%');
    first.unmount();

    const second = render(<App />);
    expect(await screen.findByText('1/3')).toBeVisible();
    expect(second.container.querySelectorAll('.question-item--done')).toHaveLength(1);
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
    expect(saved.completedReadingQuestionIds).toEqual(['l2-q1', 'l1-q1']);
    expect(saved.reopenedSections['v3-l01']).toEqual(['vocab']);
  });

  it('unlocks the next lesson only after all six sections are complete and relocks it after reset', async () => {
    const user = userEvent.setup();
    render(<App />);

    const lesson2 = screen.getByText('第2課').closest('article')!;
    expect(within(lesson2).getByText('ロック中')).toBeInTheDocument();
    expect(within(lesson2).queryByRole('button', { name: '学習する' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '第1課を学習する' }));

    const sidebar = await screen.findByLabelText('学習ナビゲーション');
    const mobile = screen.getByLabelText('課の切り替え');
    const desktopLesson2 = within(sidebar).getByRole('button', { name: /^第2課/ });
    const mobileLesson2 = within(mobile).getByRole('button', { name: '第2課' });
    expect(desktopLesson2).toBeDisabled();
    expect(mobileLesson2).toBeDisabled();

    // Finish reading through its exercises, then mark the other sections complete.
    for (const answer of screen.getAllByRole('button', { name: '解答例を見る' })) {
      await user.click(answer);
    }
    for (let section = 1; section < lessonTabs.length; section++) {
      await user.click(screen.getByRole('button', { name: /^次へ：/ }));
      if (section < lessonTabs.length - 1) {
        await user.click(screen.getByRole('button', { name: 'このセクションを完了にする' }));
      }
    }
    const nextLesson = screen.getByRole('button', { name: '第2課へ進む' });
    expect(nextLesson).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'このセクションを完了にする' }));
    expect(nextLesson).toBeEnabled();
    expect(desktopLesson2).toBeEnabled();
    expect(mobileLesson2).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'このセクションは完了済み' }));
    expect(nextLesson).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'このセクションを完了にする' }));
    expect(nextLesson).toBeEnabled();
    expect(within(sidebar).getByRole('button', { name: /^第3課/ })).toBeDisabled();

    await user.click(nextLesson);
    expect(await screen.findByAltText(/風邪気味の今井さん/)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/v3-l02/reading');

    await user.click(screen.getByRole('button', { name: '学習進捗' }));
    const progress2 = screen.getByText('第2課').closest('article')!;
    expect(within(progress2).getByRole('button', { name: '学習を開く' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: /進捗をリセット/ }));
    await user.click(screen.getByRole('button', { name: /削除する/ }));
    expect(within(progress2).getByText('ロック中')).toBeInTheDocument();
    expect(within(progress2).getByRole('button', { name: /本文・質問/ })).toBeDisabled();
  });

  it('blocks direct links, ignores a locked resume target, and excludes locked lessons from grammar lookup', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lastLessonId: 'v3-l04' }));
    window.history.replaceState(null, '', '#/lesson/v3-l05/grammar');
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: '第5課はロックされています' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('第1課の全6セクション');
    expect(screen.queryByLabelText('学習ナビゲーション')).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).lastLessonId).toBe('v3-l04');
    await user.click(screen.getByRole('button', { name: 'コース一覧' }));
    expect(screen.getByRole('button', { name: '第1課を学習する' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '文型一覧' }));
    expect(screen.getAllByRole('button', { name: '第1課へ' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: '第2課へ' })).not.toBeInTheDocument();
  });

  it('continues from Vol. 3 into Vol. 4 and preserves older work without skipping prerequisite lessons', async () => {
    const user = userEvent.setup();
    const vol3 = Object.entries(LESSON_INDEX).filter(([id]) => id.startsWith('v3-'));
    const backup = {
      schemaVersion: 2,
      completedReadingQuestionIds: vol3.flatMap(([, entry]) => entry.progress.readingQuestionIds),
      completedSections: {
        ...Object.fromEntries(Array.from({ length: 19 }, (_, i) => [
          `v3-l${String(i + 1).padStart(2, '0')}`, lessonTabs,
        ])),
        'v3-l20': lessonTabs.slice(0, -1),
        'v4-l26': lessonTabs,
      },
      writingDrafts: { 'v4-l22': { body: '続きはあとで書きます。' } },
    };
    window.history.replaceState(null, '', '#/progress');
    render(<App />);
    const file = new File([JSON.stringify(backup)], 'progress.json', { type: 'application/json' });
    fireEvent.change(screen.getByLabelText('復元するJSONファイルを選択'), { target: { files: [file] } });
    expect(await screen.findByRole('status')).toHaveTextContent('復元しました');
    const card = (lessonNumber: number) => within(screen.getByText(`第${lessonNumber}課`).closest('article')!);
    expect(card(21).getByText('ロック中')).toBeInTheDocument();
    expect(card(22).getByRole('button', { name: '学習を開く' })).toBeEnabled();
    expect(card(26).getByRole('button', { name: '学習を開く' })).toBeEnabled();
    expect(card(27).getByText('ロック中')).toBeInTheDocument();
    await user.click(card(20).getByRole('button', { name: /^書く/ }));
    const nextLesson = await screen.findByRole('button', { name: '第21課へ進む' });
    expect(nextLesson).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'このセクションを完了にする' }));
    await user.click(nextLesson);
    expect(await screen.findByRole('region', { name: 'まとめ' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/v4-l21/reading');
  });

  it('opens lesson 40 from the Vol. 4 catalog and loads its writing tab', async () => {
    seedPreviouslyStudied('v4-l40');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: /Vol\. 4 中級/i }));
    const card = screen.getByText('第40課').closest('article')!;
    await user.click(within(card).getByRole('button', { name: '学習する' }));
    expect(await screen.findByRole('region', { name: 'まとめ' })).toBeInTheDocument();
    const nav = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(nav).getByRole('button', { name: /6\. 応用練習・書く/ }));
    expect(window.location.hash).toBe('#/lesson/v4-l40/writing');
    expect(screen.getByRole('textbox', { name: '作文の本文' })).toBeInTheDocument();
  });
  it('restores a deep link and grades the Vol. 4 reading summary', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      completedSections: { 'v4-l21': ['reading'] },
      completedReadingQuestionIds: LESSON_INDEX['v4-l21'].progress.readingQuestionIds,
    }));
    window.history.replaceState(null, '', '#/lesson/v4-l21/invalid-tab');
    const user = userEvent.setup();
    render(<App />);

    const summary = await screen.findByRole('region', { name: 'まとめ' });
    expect(window.location.hash).toBe('#/lesson/v4-l21/reading');
    const options = within(summary).getAllByRole('button', { name: /^[①②③]/ });
    await user.click(options[0]);
    expect(within(summary).getByRole('status')).toHaveTextContent('もう一度確認しましょう');
    expect(screen.getByText(/「まとめ」で正しい答えを選ぶ/)).toBeInTheDocument();
    expect(screen.queryByText('このセクションは完了済み')).not.toBeInTheDocument();
    await user.click(options[2]);
    expect(within(summary).getByRole('status')).toHaveTextContent('正解！');
    expect(screen.getByRole('button', { name: 'このセクションは完了済み' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: '学習進捗' }));
    expect(window.location.hash).toBe('#/progress');
    window.history.back();
    await waitFor(() => expect(window.location.hash).toBe('#/lesson/v4-l21/reading'));
    expect(await screen.findByRole('region', { name: 'まとめ' })).toBeInTheDocument();
    expect(screen.getByText('正解！')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'このセクションは完了済み' }));
    expect(screen.getByText('0/2')).toBeVisible();
    expect(screen.queryByText('正解！')).toBeNull();
    const resetSummary = screen.getByRole('region', { name: 'まとめ' });
    expect(within(resetSummary).queryByRole('button', { pressed: true })).toBeNull();
    for (const btn of screen.getAllByRole('button', { name: '解答例を見る' })) {
      await user.click(btn);
    }
    expect(screen.getByText(/「まとめ」で正しい答えを選ぶ/)).toBeInTheDocument();
    await user.click(within(resetSummary).getByRole('button', { name: /^③/ }));
    expect(screen.getByRole('button', { name: 'このセクションは完了済み' })).toBeEnabled();
  });

  it('preserves separate grammar blanks, writing fields, and the two speaking dialogues', async () => {
    seedPreviouslyStudied('v3-l05', 'v4-l21');
    window.history.replaceState(null, '', '#/lesson/v3-l05/grammar');
    const user = userEvent.setup();
    const app = render(<App />);
    const inputs = await screen.findAllByRole('textbox', { name: /解答 （1）・空欄 [12]/ });
    const firstDouble = inputs.find((input, i) =>
      input.getAttribute('aria-label')?.endsWith(' 1') &&
      inputs[i + 1]?.getAttribute('aria-label')?.endsWith(' 2')
    )!;
    const pair = within(firstDouble.closest('.practice-item') as HTMLElement).getAllByRole('textbox');
    await user.type(pair[0], '沖縄');
    await user.type(pair[1], '北海道');
    app.unmount();
    const reopened = render(<App />);
    expect(await screen.findByDisplayValue('沖縄')).toBeInTheDocument();
    expect(screen.getByDisplayValue('北海道')).toBeInTheDocument();

    const nav = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(nav).getByRole('button', { name: /6\. 応用練習・書く/ }));
    await user.type(screen.getByRole('textbox', { name: /基本/ }), '雨季と乾季');
    await user.type(screen.getByRole('textbox', { name: /旅行/ }), '鉄道');
    expect(screen.getByDisplayValue('雨季と乾季')).toBeInTheDocument();
    expect(screen.getByDisplayValue('鉄道')).toBeInTheDocument();

    // The sidebar switcher lists only the current volume, so Vol. 3 shows no 第21課 button.
    expect(within(nav).queryByRole('button', { name: /第21課/ })).toBeNull();
    window.location.hash = '#/lesson/v4-l21/reading';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await screen.findAllByRole('button', { name: /第21課/ });
    const newNav = await screen.findByLabelText('学習ナビゲーション');
    await user.click(within(newNav).getByRole('button', { name: /5\. 応用練習・話す/ }));
    await user.click(screen.getByRole('button', { name: '会話 II' }));
    expect(reopened.container.querySelector('.speaking-dialogue')).toHaveTextContent(/JCテレビに/);
    expect(screen.getAllByRole('textbox', { name: /空欄/ })).toHaveLength(4);
  });
  it('defaults to full Japanese mode and supports global VI toggle + Vol. 3/4 switcher & search edge cases', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Default mode is full Japanese (showVietnamese: false)
    expect(screen.getByText('初中級・中級 オンライン自習ノート')).toBeInTheDocument();
    expect(screen.getByText('第1課')).toBeInTheDocument();
    expect(screen.getByText('第4課')).toBeInTheDocument();
    expect(screen.queryByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')).not.toBeInTheDocument();

    // Textbook book cover & lesson illustration thumbnails render on Home
    expect(screen.getByAltText('学ぼう！にほんご Vol.3 初中級')).toBeInTheDocument();
    expect(screen.getByAltText('第1課 テキストイラスト')).toBeInTheDocument();

    // Per-card Vietnamese toggle reveals ONLY Lesson 1 translation without revealing Lesson 2
    await user.click(screen.getByLabelText('第1課のベトナム語訳を表示'));
    expect(screen.getByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')).toBeInTheDocument();
    expect(screen.queryByText('Hôm nay anh có thể cho em về sớm được không ạ?')).not.toBeInTheDocument();

    // Switch to Vol. 4 tab
    await user.click(screen.getByRole('tab', { name: /Vol\. 4 中級/i }));
    expect(screen.getByAltText('学ぼう！にほんご Vol.4 中級')).toBeInTheDocument();
    expect(screen.getByText('第21課')).toBeInTheDocument();

    // Switch back to Vol. 3 and test search matching + empty state
    await user.click(screen.getByRole('tab', { name: /Vol\. 3 初中級/i }));
    const searchInput = screen.getByLabelText('課を検索');
    await user.type(searchInput, 'おかげで');
    expect(screen.getByText('第3課')).toBeInTheDocument();
    expect(screen.queryByText('第1課')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'khong-ton-tai-xyz');
    expect(screen.getByText(/一致する課が見つかりませんでした/)).toBeInTheDocument();
  });

  it('toggles global Furigana, global Vietnamese translation ON/OFF, and font scale', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Initially furigana (<rt>) is visible and global VI is OFF
    expect(container.querySelectorAll('rt').length).toBeGreaterThan(0);
    const viBtn = screen.getByRole('button', { name: /VI訳/ });
    expect(viBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText('Tự học tiếng Nhật theo lộ trình sách Manabou')).not.toBeInTheDocument();

    // Toggle Furigana off
    await user.click(screen.getByRole('button', { name: /ふりがな/ }));
    expect(container.querySelectorAll('rt').length).toBe(0);

    // Toggle global Vietnamese ON -> bilingual Vietnamese appears
    await user.click(viBtn);
    expect(viBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Tự học tiếng Nhật theo lộ trình sách Manabou')).toBeInTheDocument();
    expect(screen.getByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')).toBeInTheDocument();

    // Toggle global Vietnamese back OFF -> returns to clean full Japanese
    await user.click(viBtn);
    expect(viBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')).not.toBeInTheDocument();

    // Font scale button cycles A -> A+ -> A-
    const fontBtn = screen.getByLabelText('文字サイズ変更');
    expect(fontBtn).toHaveTextContent('A');
    await user.click(fontBtn);
    expect(fontBtn).toHaveTextContent('A+');
    await user.click(fontBtn);
    expect(fontBtn).toHaveTextContent('A-');
  });

  it('supports per-sentence and per-item Vietnamese reveal across Reading, Vocab, Grammar, Review, Speaking, Writing + illustrations & lightbox', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Lesson 1 in default full Japanese mode
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));

    // Confirm no Choukai section exists
    expect(screen.queryByText(/聴解|Choukai/i)).not.toBeInTheDocument();

    // 1. Reading: email metadata, NO Vietnamese shown by default, textbook illustration visible
    expect(screen.getByText(/yamada@/)).toBeInTheDocument();
    expect(screen.queryByText(/Lâu rồi em không liên lạc với thầy\./)).not.toBeInTheDocument();
    expect(screen.getByAltText(/西と東の方言について説明している授業のイラスト/)).toBeInTheDocument();

    // Click ONLY sentence 1 of paragraph 1 -> reveals ONLY sentence 1's Vietnamese!
    await user.click(screen.getByLabelText('段落1・第1文のベトナム語訳を切り替え'));
    expect(screen.getByText('Lâu rồi em không liên lạc với thầy.')).toBeInTheDocument();
    expect(screen.queryByText(/Không chỉ tiếng Nhật mà cả môn chuyên ngành/)).not.toBeInTheDocument();

    // Open illustration zoom lightbox and close with Escape
    await user.click(screen.getByLabelText('P.13のイラストを拡大表示'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Reveal sample answer for Question 1 (in JP first, then click 訳 to see VI)
    const revealButtons = screen.getAllByRole('button', { name: '解答例を見る' });
    await user.click(revealButtons[0]);
    expect(screen.queryByText(/Vì không chỉ tiếng Nhật mà cả việc học chuyên ngành/)).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('質問1解答例のベトナム語訳を表示'));
    expect(screen.getByText(/Vì không chỉ tiếng Nhật mà cả việc học chuyên ngành/)).toBeInTheDocument();

    const sidebar = screen.getByLabelText('学習ナビゲーション');

    // 2. Vocab: meanings hidden by default in full JP mode, per-word 訳 reveals ONLY that word
    await user.click(within(sidebar).getByRole('button', { name: /2\. 新出語彙/i }));
    expect(screen.queryByText('Mục tiêu')).not.toBeInTheDocument();
    expect(screen.queryByText('Địa chỉ người nhận (email/thư)')).not.toBeInTheDocument();

    await user.click(screen.getByLabelText('目標のベトナム語訳を表示'));
    expect(screen.getByText('Mục tiêu')).toBeInTheDocument();
    expect(screen.queryByText('Địa chỉ người nhận (email/thư)')).not.toBeInTheDocument();

    // Mark mastered -> flashcard flip -> quiz
    const masterButtons = screen.getAllByLabelText('習得済みにする');
    await user.click(masterButtons[0]);
    expect(screen.getByText(/習得済み/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /カード/i }));
    await user.click(screen.getByLabelText('カードをめくる'));
    expect(screen.getByText(/裏面 · 読み方・意味/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /クイズ/i }));
    expect(screen.getByText(/第 1 \//)).toBeInTheDocument();

    // 3. Grammar: explanations hidden until 解説訳 clicked; choice exercise right & wrong feedback persists
    await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));
    expect(screen.queryByText(/Biểu thị hành động đang ở giai đoạn nào/)).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('文型1のベトナム語解説を表示'));
    expect(screen.getByText(/Biểu thị hành động đang ở giai đoạn nào/)).toBeInTheDocument();

    const firstChoiceGroup = screen.getByRole('group', { name: '選択肢 (1)' });
    await user.click(within(firstChoiceGroup).getByRole('button', { name: 'についての' }));
    expect(screen.getByText(/もう一度確認しましょう/)).toBeInTheDocument();
    await user.click(within(firstChoiceGroup).getByRole('button', { name: 'について' }));
    expect(screen.getByText(/正解！/)).toBeInTheDocument();

    // 4. Review: flowchart visible in Japanese, Vietnamese revealed on demand
    await user.click(within(sidebar).getByRole('button', { name: /4\. 復習と関連表現/i }));
    expect(screen.queryByText('Hoàn cảnh')).not.toBeInTheDocument();
    const stepTranslateBtns = screen.getAllByLabelText('手順のベトナム語訳を表示');
    await user.click(stepTranslateBtns[0]);
    expect(screen.getByText('Hoàn cảnh')).toBeInTheDocument();

    // 5. Speaking: telephone illustration visible, task substitution + hide speaker + peek + progress tracking
    await user.click(within(sidebar).getByRole('button', { name: /5\. 応用練習・話す/i }));
    expect(screen.getByAltText(/携帯電話で話しているイラスト/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '課題 (1)' }));
    expect(screen.getAllByText(/アルバイトをやめたい/).length).toBeGreaterThanOrEqual(2);
    await user.click(screen.getByRole('button', { name: /アランを隠す/ }));
    const peekBtns = screen.getAllByRole('button', { name: /声に出して言ってみましょう/ });
    expect(peekBtns.length).toBeGreaterThan(0);
    await user.click(peekBtns[0]);
    expect(screen.getByRole('button', { name: /練習済み/ })).toBeInTheDocument();

    // 6. Writing: Kanji test 51点 illustration + Japanese checklist + live persistence
    await user.click(within(sidebar).getByRole('button', { name: /6\. 応用練習・書く/i }));
    expect(screen.getByAltText(/漢字テスト51点/)).toBeInTheDocument();
    const textarea = screen.getByLabelText('メール本文（日本語）');
    const sampleEmail = 'お久しぶりです。漢字の本を紹介していただけませんか。よろしくお願いします。';
    await user.type(textarea, sampleEmail);
    expect(screen.getByText(/文字数：/).textContent).toContain(String(sampleEmail.length));

    // Check saved in localStorage including rich progress tracking
    const savedRaw = window.localStorage.getItem('manabou_self_study_v1');
    expect(savedRaw).toContain('漢字の本を紹介していただけませんか');
    expect(savedRaw).toContain('l1-g2-p1-1'); // grammar choice result persisted
    expect(savedRaw).toContain('v3-l01::l1-s-t1'); // speaking task practiced persisted
  });

  it('tracks learning progress end-to-end and displays it in ProgressView with safe two-step reset', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Complete the reading questions, one grammar choice and one vocabulary item.
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));
    for (const answer of screen.getAllByRole('button', { name: '解答例を見る' })) {
      await user.click(answer);
    }

    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));
    const firstChoiceGroup = screen.getByRole('group', { name: '選択肢 (1)' });
    await user.click(within(firstChoiceGroup).getByRole('button', { name: 'について' }));

    // Switch away to Vocab and back to Grammar -> answer must STILL be persisted!
    await user.click(within(sidebar).getByRole('button', { name: /2\. 新出語彙/i }));
    await user.click(screen.getAllByLabelText('習得済みにする')[0]);
    await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));
    expect(screen.getByText(/正解！/)).toBeInTheDocument();

    // Open Progress Dashboard from navbar
    await user.click(screen.getByRole('button', { name: /学習進捗/i }));
    expect(screen.getByText('学習進捗ダッシュボード')).toBeInTheDocument();
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.maxTabsTotal}`);
    expect(screen.getByText(`/ ${curriculum.vocabTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.vocabTotal}`);
    expect(screen.getByLabelText('14日間の学習記録')).toBeInTheDocument();

    // Two-step reset cancels safely first, then confirms reset cleanly
    await user.click(screen.getByRole('button', { name: /進捗をリセット/ }));
    await user.click(screen.getByRole('button', { name: /キャンセル/ }));
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.maxTabsTotal}`);

    await user.click(screen.getByRole('button', { name: /進捗をリセット/ }));
    await user.click(screen.getByRole('button', { name: /削除する/ }));
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`0 / ${curriculum.maxTabsTotal}`);
    expect(screen.getByText(`/ ${curriculum.vocabTotal}`).parentElement).toHaveTextContent(`0 / ${curriculum.vocabTotal}`);
  });

  it('switches cleanly across Lessons 2, 3, and 4 verifying authentic textbook illustrations, sections, and corrupted localStorage recovery', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken-json!!!');
    const user = userEvent.setup();
    const fallback = render(<App />);
    expect(screen.getByRole('button', { name: '第1課を学習する' })).toBeInTheDocument();
    expect(within(screen.getByText('第2課').closest('article')!).getByText('ロック中')).toBeInTheDocument();
    fallback.unmount();
    seedPreviouslyStudied('v3-l02', 'v3-l03', 'v3-l04');
    render(<App />);

    // Open Lesson 2 from Home -> check office illustration & soccer grammar illustration
    const studyBtns = screen.getAllByRole('button', { name: /学習する/i });
    await user.click(studyBtns[2]); // [0] is hero resume Lesson 1, [1] is card Lesson 1, [2] is card Lesson 2
    expect(screen.getAllByText(/風邪気味/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByAltText(/風邪気味の今井さん/)).toBeInTheDocument();

    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));
    expect(screen.getByAltText(/サッカーの試合でAチームがBチームに0対3/)).toBeInTheDocument();

    await user.click(within(sidebar).getByRole('button', { name: /4\. 復習と関連表現/i }));
    expect(screen.getByText(/「どうぞ」/)).toBeInTheDocument();

    // Switch to Lesson 3 -> check hospital illustration & per-sentence translation
    await user.click(within(sidebar).getByRole('button', { name: /第3課/i }));
    expect(await screen.findByAltText(/病院のベッドにいる大輔さん/)).toBeInTheDocument();
    await user.click(screen.getByLabelText('段落1・第2文のベトナム語訳を切り替え'));
    expect(screen.getByText('Em vui lắm ạ.')).toBeInTheDocument();

    // Open Grammar Index and jump directly to Lesson 4 grammar -> check Café Menu illustration & Postcard
    await user.click(screen.getByRole('button', { name: /文型一覧/i }));
    await user.click(screen.getAllByRole('button', { name: /第4課へ/i })[0]);

    const sidebar4 = await screen.findByLabelText('学習ナビゲーション');
    await user.click(within(sidebar4).getByRole('button', { name: /1\. 本文・質問/i }));
    expect(screen.getByText(/Aランチセット/)).toBeInTheDocument();
    expect(screen.getByAltText(/喫茶店のメニュー表/)).toBeInTheDocument();

    await user.click(within(sidebar4).getByRole('button', { name: /6\. 応用練習・書く/i }));
    expect(screen.getByText('ご出席')).toBeInTheDocument();
    expect(screen.getByText('ご欠席')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /テキスト原本のはがき画像を見る/ }));
    expect(screen.getByAltText(/返信用はがきの原本フォーマット/)).toBeInTheDocument();
  });

  it('migrates legacy v1 localStorage to full-Japanese default and sanitizes malformed fields without inflating progress', async () => {
    window.localStorage.setItem(
      'manabou_self_study_v1',
      JSON.stringify({
        showVietnamese: true, // legacy v1 without schemaVersion -> migrates cleanly to false!
        completedSections: {
          'v3-l01': 'not-an-array',
          'v3-l02': ['reading', 'vocab', 'vocab', 'nonexistent-tab'],
        },
        masteredVocabIds: ['fake-vocab-1', 'fake-vocab-2'],
        writingDrafts: { 'v3-l01': null },
        practiceRecords: { 'bad-item': { answer: 123, status: 'bogus' } },
        studyDates: ['not-a-date', '2026-12-12'],
        fontScale: 'invalid-scale',
      })
    );
    const user = userEvent.setup();
    render(<App />);

    // Migrated to full Japanese default
    expect(screen.getByRole('button', { name: /VI訳/ })).toHaveAttribute('aria-pressed', 'false');
    // Only the manual vocab mark counts. The old reading mark has no questions behind it.
    expect(screen.getByText(`(1/${curriculum.maxTabsTotal} セクション)`)).toBeInTheDocument();
    expect(screen.getByText(`/ ${curriculum.vocabTotal} 語`).parentElement).toHaveTextContent(`0 / ${curriculum.vocabTotal} 語`);
    expect(screen.getByLabelText('文字サイズ変更')).toHaveTextContent('A');

    // Open Lesson 1 and toggle manual completion on Vocabulary.
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));
    await user.click(screen.getByRole('button', { name: /次へ：2\. 新出語彙/i }));
    await user.click(screen.getByRole('button', { name: /このセクションを完了にする/i }));
    expect(screen.getByRole('button', { name: /このセクションは完了済み/i })).toBeInTheDocument();
  });

  it('ignores Enter key during Japanese IME composition and supports hiragana search', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Hiragana search finds Lesson 2 (風邪気味 / かえらせて)
    const searchInput = screen.getByLabelText('課を検索');
    await user.type(searchInput, 'かえらせて');
    expect(screen.getByText('第2課')).toBeInTheDocument();
    expect(screen.queryByText('第1課')).not.toBeInTheDocument();

    // Open Lesson 1 Grammar and test IME composition Enter guard
    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));

    const firstInput = screen.getByLabelText('解答 (1)-a');
    await user.type(firstInput, 'いまから');
    // Simulate IME composition Enter (keyCode 229) — must NOT trigger grading
    fireEvent.keyDown(firstInput, { key: 'Enter', keyCode: 229 });
    expect(screen.queryByText(/もう一度確認しましょう/)).not.toBeInTheDocument();

    // Complete full sentence + non-composing Enter — must grade as correct!
    await user.clear(firstInput);
    await user.type(firstInput, '今から書くところです。');
    fireEvent.keyDown(firstInput, { key: 'Enter', keyCode: 13 });
    expect(screen.getByText(/正解！/)).toBeInTheDocument();
    expect(container.querySelector('.practice-item--correct')).not.toBeNull();
  });

  it('renders grammatical Lesson 2 Speaking tasks (with per-line VI toggle) and accurate Lesson 4 Postcard checklist', async () => {
    seedPreviouslyStudied('v3-l02', 'v3-l04');
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Open Lesson 2 -> Speaking -> 課題 (1)
    const studyBtns = screen.getAllByRole('button', { name: /学習する/i });
    await user.click(studyBtns[2]); // Lesson 2
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /5\. 応用練習・話す/i }));
    await user.click(screen.getByRole('button', { name: '課題 (1)' }));

    const dialogueEl = container.querySelector('.speaking-dialogue');
    expect(dialogueEl?.textContent).not.toContain('（な）');
    expect(dialogueEl?.textContent).not.toContain('帰りたい（');

    // Line 2 translation hidden by default, revealed ONLY when clicking its 訳 button
    expect(screen.queryByText(/Ừ, em nói đi\./)).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('会話2のベトナム語訳を表示'));
    expect(screen.getByText(/Ừ, em nói đi\./)).toBeInTheDocument();

    // Switch to Lesson 4 Writing (Reply Postcard)
    await user.click(within(sidebar).getByRole('button', { name: /第4課/i }));
    const nextSidebar = await screen.findByLabelText('学習ナビゲーション');
    await user.click(within(nextSidebar).getByRole('button', { name: /6\. 応用練習・書く/i }));

    // Initially neither circled and 0 checklist items done
    expect(container.querySelectorAll('.attend-choice--circled')).toHaveLength(0);
    expect(container.querySelectorAll('.checklist-item--done')).toHaveLength(0);

    // Clicking Clear keeps 0 checklist items done
    await user.click(screen.getByRole('button', { name: /下書きを消す/i }));
    expect(container.querySelectorAll('.checklist-item--done')).toHaveLength(0);

    // Selecting ご欠席 alone does NOT complete c1 or c3
    await user.click(screen.getByRole('button', { name: /ご欠席/ }));
    expect(container.querySelectorAll('.attend-choice--circled')).toHaveLength(1);
    expect(container.querySelectorAll('.checklist-item--done')).toHaveLength(0);

    // Typing full polite refusal checks off all 3 items
    const msgBox = screen.getByLabelText(/メッセージ Message/i);
    await user.type(
      msgBox,
      'ご招待ありがとうございます。面接があるものですから、申し訳ありません。'
    );
    expect(container.querySelectorAll('.checklist-item--done')).toHaveLength(3);
  });

  it('does not auto-complete untouched tabs on Next navigation, unifies natural 100% completion across views, and resumes lastLessonTab on Home card', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // H3.1: Open Lesson 1 and click Next (次へ) without touching Reading -> Reading must stay 0/3 & NOT completed!
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));
    await user.click(screen.getByRole('button', { name: /次へ：2\. 新出語彙/i }));
    expect(screen.getByText('この課の新出語彙')).toBeInTheDocument();

    // H3.3 & M2: Master just 1/39 vocab -> return Home -> card must show 1% (not 0%) and 続きから, and clicking it resumes Vocab tab!
    await user.click(screen.getAllByLabelText('習得済みにする')[0]);
    await user.click(screen.getByRole('button', { name: /コース一覧へ/i }));
    const lesson1Card = screen.getByText('第1課').closest('article')!;
    expect(within(lesson1Card).getByText('1%')).toBeInTheDocument();
    expect(within(lesson1Card).getByText(/0\/6/)).toBeInTheDocument();
    await user.click(within(lesson1Card).getByRole('button', { name: /続きから/i }));
    expect(screen.getByText('この課の新出語彙')).toBeInTheDocument();

    // H3.2: Go to Reading tab, complete all 3 Reading questions naturally -> desktop sidebar, mobile strip, Home, and ProgressView must ALL reflect 1 completed tab
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /1\. 本文・質問/i }));
    const sampleBtns = screen.getAllByRole('button', { name: '解答例を見る' });
    for (const btn of sampleBtns) {
      await user.click(btn);
    }
    expect(
      within(sidebar)
        .getByRole('button', { name: /1\. 本文・質問/i })
        .querySelector('.badge-ok-icon')
    ).not.toBeNull();
    expect(
      screen
        .getByRole('tab', { name: /本文/i })
        .querySelector('.badge-ok-icon')
    ).not.toBeNull();

    // ProgressView shows one completed tab AND tile checkmark + deterministic accuracy sub-metric
    await user.click(screen.getByRole('button', { name: /学習進捗/i }));
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.maxTabsTotal}`);
    expect(screen.getByText(/自動採点 正解：0\//)).toBeInTheDocument();
    const readingTile = screen.getAllByRole('button', { name: /本文・質問/i })[0];
    expect(readingTile).toHaveClass('skill-progress-tile--done');
    expect(readingTile.querySelector('.badge-ok-icon')).not.toBeNull();
    expect(container.querySelector('.progress-lesson-card')).not.toBeNull();
  });

  it('prevents furigana spoilers on Vocab flashcards & quizzes, hides duplicate readings, and runs pure-Japanese Kanji->Reading quiz by default', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /2\. 新出語彙/i }));

    // M5: With default showFurigana ON, list cards do NOT render duplicate .vocab-card__reading
    expect(container.querySelectorAll('.vocab-card__reading')).toHaveLength(0);
    // Toggling global furigana OFF shows .vocab-card__reading for kanji words (e.g. もくひょう) but NOT for pure-kana テーマ
    await user.click(screen.getByRole('button', { name: /ふりがな/ }));
    expect(container.querySelectorAll('.vocab-card__reading').length).toBeGreaterThan(20);
    const themeCard = screen.getByText('テーマ').closest('.vocab-card')!;
    expect(themeCard.querySelector('.vocab-card__reading')).toBeNull();
    // Turn global furigana back ON
    await user.click(screen.getByRole('button', { name: /ふりがな/ }));

    // M5: Flashcard front hides <rt> furigana by default even with global furigana ON; local hint reveals it
    await user.click(screen.getByRole('tab', { name: /カード/i }));
    const flashcardEl = container.querySelector('.flashcard')!;
    expect(flashcardEl.querySelectorAll('rt')).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: /ふりがなヒント/ }));
    expect(flashcardEl.querySelectorAll('rt').length).toBeGreaterThan(0);

    // M5: Quiz defaults to Kanji->Reading (pure JP options, no <rt> before answer, <rt> + 訳 revealed after answer)
    await user.click(screen.getByRole('tab', { name: /クイズ/i }));
    const quizPromptEl = container.querySelector('.quiz-prompt')!;
    expect(quizPromptEl.querySelectorAll('rt')).toHaveLength(0);
    const optionBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('.quiz-option'));
    expect(optionBtns).toHaveLength(4);
    for (const btn of optionBtns) {
      expect(btn.textContent).not.toMatch(/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i);
    }
    await user.click(optionBtns[0]);
    expect(quizPromptEl.querySelectorAll('rt').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('クイズ語彙のベトナム語訳を表示')).toBeInTheDocument();

    // Switching to Meaning quiz mode works cleanly with local furigana hint
    await user.click(screen.getByRole('button', { name: /意味（日本語→VI）/ }));
    expect(container.querySelector('.quiz-prompt')!.querySelectorAll('rt')).toHaveLength(0);
  });

  it('fixes Practice reset & edit invalidation (M6), Reading answer clear & paragraph highlight (M9), Speaking toggle/reset/template VI (M7/M8), and Speech/Scroll on tab switch (M3/L3)', async () => {
    seedPreviouslyStudied('v3-l02');
    const cancelMock = vi.fn();
    const prevSpeechDesc = Object.getOwnPropertyDescriptor(
      window,
      'speechSynthesis'
    );
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { cancel: cancelMock, speak: vi.fn() },
    });
    try {
      const user = userEvent.setup();
      const { container } = render(<App />);

      await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));

      // M9: Reading question typed -> marked done (1/3) -> cleared -> returns to 0/3!
      const q1Input = screen.getByLabelText('質問1の解答');
      await user.type(q1Input, '専門の勉強が難しくなったからです');
      expect(screen.getByText('1/3')).toBeInTheDocument();
      await user.clear(q1Input);
      expect(screen.getByText('0/3')).toBeInTheDocument();

      // M9: Click sentence 1 -> open 段落訳 -> clears sentence highlight cleanly without conflict
      await user.click(screen.getByLabelText('段落1・第1文のベトナム語訳を切り替え'));
      expect(container.querySelectorAll('.sentence-trigger--active')).toHaveLength(1);
      await user.click(screen.getByLabelText('第1段落全体のベトナム語訳を表示'));
      expect(container.querySelectorAll('.sentence-trigger--active')).toHaveLength(0);
      expect(screen.getByText(/Không chỉ tiếng Nhật mà cả môn chuyên ngành/)).toBeInTheDocument();

      // M3 & L3: Switching tabs via sidebar scrolls to top and cancels speechSynthesis
      const scrollMock = window.scrollTo as ReturnType<typeof vi.fn>;
      scrollMock.mockClear();
      cancelMock.mockClear();
      const sidebar = screen.getByLabelText('学習ナビゲーション');
      await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));
      expect(scrollMock).toHaveBeenCalled();
      expect(cancelMock).toHaveBeenCalled();

      // M6: Unsaved input + open 解答例 cleared by やり直す
      const g1Input = screen.getByLabelText('解答 (1)-a');
      await user.type(g1Input, '書きかけ');
      await user.click(screen.getAllByRole('button', { name: '解答例を見る' })[0]);
      expect(container.querySelectorAll('.sample-answer-box')).toHaveLength(1);
      await user.click(screen.getAllByRole('button', { name: 'やり直す' })[0]);
      expect(g1Input).toHaveValue('');
      expect(container.querySelectorAll('.sample-answer-box')).toHaveLength(0);

      // M6: Grade correct (1/9), then edit -> solvedCount drops to 0/9 and does NOT revert on tab switch!
      await user.type(g1Input, '今から書く');
      await user.click(screen.getAllByRole('button', { name: '答え合わせ' })[0]);
      expect(screen.getByText('正解！')).toBeInTheDocument();
      expect(screen.getByText('1/9')).toBeInTheDocument();
      await user.type(g1Input, 'X');
      expect(screen.queryByText('正解！')).not.toBeInTheDocument();
      expect(screen.getByText('0/9')).toBeInTheDocument();
      await user.click(within(sidebar).getByRole('button', { name: /1\. 本文・質問/i }));
      await user.click(within(sidebar).getByRole('button', { name: /3\. 重要な文型/i }));
      expect(screen.queryByText('正解！')).not.toBeInTheDocument();
      expect(screen.getByLabelText('解答 (1)-a')).toHaveValue('今から書くX');

      // M7 & M8: Speaking renders instructionJp, untoggles 練習済み, resets peekedLines & task banner VI on task switch, and keeps 訳 on template lines
      await user.click(within(sidebar).getByRole('button', { name: /5\. 応用練習・話す/i }));
      expect(container.querySelector('.speaking-instruction-jp')).not.toBeNull();
      const practiceToggle = screen.getByRole('button', { name: /練習済みにする/ });
      await user.click(practiceToggle);
      expect(screen.getByRole('button', { name: '練習済み' })).toHaveAttribute('aria-pressed', 'true');
      await user.click(screen.getByRole('button', { name: '練習済み' }));
      expect(screen.getByRole('button', { name: /練習済みにする/ })).toHaveAttribute('aria-pressed', 'false');

      // Task 1: open banner 訳 + peek hidden line + reveal template line 訳
      await user.click(screen.getByRole('button', { name: '課題 (1)' }));
      await user.click(screen.getByLabelText('課題 (1)のベトナム語訳を表示'));
      expect(screen.getByText('Muốn nghỉ việc làm thêm — nhờ thầy tư vấn')).toBeInTheDocument();
      // Template line (line 6, idx 5) keeps its 訳 button during active task!
      await user.click(screen.getByLabelText('会話6のベトナム語訳を表示'));
      const speakingDialogueEl = container.querySelector<HTMLElement>('.speaking-dialogue')!;
      expect(
        within(speakingDialogueEl).getByText(/\(a\) muốn nghỉ làm thêm/)
      ).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /アランを隠す/ }));
      const peekBefore = screen.getAllByRole('button', { name: /声に出して言ってみましょう/ });
      await user.click(peekBefore[0]);
      expect(screen.getAllByRole('button', { name: /声に出して言ってみましょう/ }).length).toBe(
        peekBefore.length - 1
      );

      // Switch to Task 2 -> banner VI resets to hidden AND peekedLines resets cleanly!
      await user.click(screen.getByRole('button', { name: '課題 (2)' }));
      expect(
        screen.queryByText('Làm báo trường — nhờ thầy trả lời phỏng vấn')
      ).not.toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /声に出して言ってみましょう/ }).length).toBe(
        peekBefore.length
      );

      // M7: Hero VI reveal in Lesson 1 must NOT leak when switching to Lesson 2
      await user.click(screen.getByLabelText('第1課タイトルと目標のベトナム語訳を表示'));
      expect(
        screen.getByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')
      ).toBeInTheDocument();
      await user.click(within(sidebar).getByRole('button', { name: /第2課/i }));
      expect(
        screen.queryByText('Hôm nay anh có thể cho em về sớm được không ạ?')
      ).not.toBeInTheDocument();
    } finally {
      if (prevSpeechDesc) {
        Object.defineProperty(window, 'speechSynthesis', prevSpeechDesc);
      } else {
        delete (window as unknown as Record<string, unknown>).speechSynthesis;
      }
    }
  });

  it('supports hiragana grammarTag search, local VI toggles (Review/Progress/CafeMenu), Lightbox scroll lock & focus restoration, and Progress JSON import/restore (L3/L4)', async () => {
    seedPreviouslyStudied('v3-l04');
    const user = userEvent.setup();
    render(<App />);

    // L4: Hiragana search matches grammarTags across the catalog
    const searchInput = screen.getByLabelText('課を検索');
    await user.type(searchInput, 'ぎみ');
    expect(screen.getByText('第2課')).toBeInTheDocument();
    expect(screen.queryByText('第1課')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'さいちゅう');
    expect(screen.getByText('第4課')).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'しだい');
    expect(screen.getByText('第11課')).toBeInTheDocument();

    // L4: Lightbox locks body scroll, moves focus to close button, and restores both on Escape
    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));
    const zoomBtn = screen.getByLabelText('P.13のイラストを拡大表示');
    zoomBtn.focus();
    await user.click(zoomBtn);
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByLabelText('閉じる')).toHaveFocus();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('');
    expect(zoomBtn).toHaveFocus();

    // L4: Local 訳 toggle on Review usageTitleVi
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /4\. 復習と関連表現/i }));
    expect(screen.queryByText('Cách sử dụng theo mức độ thân thiết')).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('使い方見出しのベトナム語訳を表示'));
    expect(screen.getByText('Cách sử dụng theo mức độ thân thiết')).toBeInTheDocument();

    // L4: Local 訳 toggle on Lesson 4 Cafe Menu
    await user.click(within(sidebar).getByRole('button', { name: /第4課/i }));
    expect(screen.queryByText(/Thực đơn quán cà phê/)).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('メニューのベトナム語訳を表示'));
    expect(screen.getByText(/Thực đơn quán cà phê/)).toBeInTheDocument();

    // L3 & L4: ProgressView local lesson title 訳 toggle + JSON Import restore (valid & invalid)
    await user.click(screen.getByRole('button', { name: /学習進捗/i }));
    expect(
      screen.queryByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')
    ).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('第1課タイトルのベトナム語訳を表示'));
    expect(
      screen.getByText('Lần tới thầy/cô có thể chỉ giúp em được không ạ?')
    ).toBeInTheDocument();

    const fileInput = screen.getByLabelText('復元するJSONファイルを選択');
    // Invalid JSON shows error feedback cleanly
    const badFile = new File(['{invalid-json'], 'bad.json', { type: 'application/json' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/読み込めませんでした/);

    // Valid backup JSON restores progress cleanly
    const backupPayload = JSON.stringify({
      schemaVersion: 2,
      completedSections: { 'v3-l01': ['reading', 'vocab'] },
      completedReadingQuestionIds: ['l1-q1', 'l1-q2', 'l1-q3'],
      masteredVocabIds: ['l1-v01', 'l1-v02'],
      vocabQuizScores: {
        'v3-l01': { bestScore: 50, total: 32, attempts: 3, lastDate: '2026-12-12' },
      },
      studyDates: ['2026-12-12'],
    });
    const goodFile = new File([backupPayload], 'backup.json', { type: 'application/json' });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });
    expect(await screen.findByRole('status')).toHaveTextContent(/復元しました/);
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`2 / ${curriculum.maxTabsTotal}`);
    expect(screen.getByText(`/ ${curriculum.vocabTotal}`).parentElement).toHaveTextContent(`2 / ${curriculum.vocabTotal}`);
    // Clamped quiz score (50 clamped to 32/32)
    expect(screen.getByText(/語彙クイズ最高：32\/32/)).toBeInTheDocument();
  });

  it('guards Vol. 4 hiragana grammar search, mid-quiz VI toggle preservation, automatic completion, thumbnail lightbox focus, and safe import rejection', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Vol. 4 hiragana search matches 〜を通じて (Lesson 24) and 〜かと思うと (Lesson 28)
    await user.click(screen.getByRole('tab', { name: /Vol\. 4 中級/i }));
    const searchInput = screen.getByLabelText('課を検索');
    await user.type(searchInput, 'つうじて');
    expect(screen.getByText('第24課')).toBeInTheDocument();
    expect(screen.queryByText('第21課')).not.toBeInTheDocument();
    await user.clear(searchInput);
    await user.type(searchInput, 'おもうと');
    expect(screen.getByText('第28課')).toBeInTheDocument();
    await user.clear(searchInput);

    // Switch back to Vol. 3 and open Lesson 1
    await user.click(screen.getByRole('tab', { name: /Vol\. 3 初中級/i }));
    await user.click(screen.getByRole('button', { name: /第1課を学習する/i }));

    // Clicking image thumbnail opens Lightbox and restores focus to thumbnail on Escape even without pre-focus
    const imgThumbBtn = screen.getByLabelText(/拡大表示：.*西と東の方言/);
    await user.click(imgThumbBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(imgThumbBtn).toHaveFocus();

    // Reading finishes automatically once all three questions have been reviewed.
    expect(screen.queryByRole('button', { name: 'このセクションを完了にする' })).not.toBeInTheDocument();
    for (const btn of screen.getAllByRole('button', { name: '解答例を見る' })) {
      await user.click(btn);
    }
    expect(screen.getByRole('button', { name: /このセクションは完了済み/i })).toBeEnabled();

    // Start Vocab Quiz, answer question 1, advance to question 2 -> toggling global VI訳 must NOT reset quiz progress!
    const sidebar = screen.getByLabelText('学習ナビゲーション');
    await user.click(within(sidebar).getByRole('button', { name: /2\. 新出語彙/i }));
    await user.click(screen.getByRole('tab', { name: /クイズ/i }));
    await user.click(container.querySelectorAll<HTMLButtonElement>('.quiz-option')[0]);
    await user.click(screen.getByRole('button', { name: /次の問題へ/ }));
    expect(screen.getByText(/第 2 \//)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /VI訳/ }));
    expect(screen.getByText(/Câu 2 \//)).toBeInTheDocument();
    // Toggle VI back off
    await user.click(screen.getByRole('button', { name: /VI訳/ }));
    expect(screen.getByText(/第 2 \//)).toBeInTheDocument();

    // ProgressView rejects non-Manabou/corrupted JSON files WITHOUT wiping existing progress!
    await user.click(screen.getByRole('button', { name: /学習進捗/i }));
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.maxTabsTotal}`);
    const fileInput = screen.getByLabelText('復元するJSONファイルを選択');

    const genericJson = new File([JSON.stringify({ schemaVersion: 2 })], 'config.json', {
      type: 'application/json',
    });
    fireEvent.change(fileInput, { target: { files: [genericJson] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/読み込めませんでした/);
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.maxTabsTotal}`);

    const corruptedBackup = new File(
      [JSON.stringify({ schemaVersion: 2, completedSections: 'corrupted' })],
      'corrupt.json',
      { type: 'application/json' }
    );
    fireEvent.change(fileInput, { target: { files: [corruptedBackup] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/読み込めませんでした/);
    expect(screen.getByText(`/ ${curriculum.maxTabsTotal}`).parentElement).toHaveTextContent(`1 / ${curriculum.maxTabsTotal}`);
  });
});
