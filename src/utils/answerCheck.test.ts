import { describe, expect, it } from 'vitest';
import { lesson01 } from '../data/lessons/vol3/lesson01';
import { lesson02 } from '../data/lessons/vol3/lesson02';
import { lesson03 } from '../data/lessons/vol3/lesson03';
import { lesson04 } from '../data/lessons/vol3/lesson04';
import type { LessonDetail, PracticeItem } from '../types/lesson';
import { checkAnswer, normalizeJapaneseAnswer } from './answerCheck';

function findPracticeItem(detail: LessonDetail, id: string): PracticeItem {
  const all = [
    ...detail.grammarPoints.flatMap((gp) => gp.practices.flatMap((p) => p.items)),
    ...detail.review.practices.flatMap((p) => p.items),
  ];
  const found = all.find((i) => i.id === id);
  if (!found) throw new Error(`Practice item ${id} not found`);
  return found;
}

function checkItem(detail: LessonDetail, id: string, input: string): boolean {
  const item = findPracticeItem(detail, id);
  return checkAnswer(input, item.acceptedAnswers, {
    sampleAnswerJp: item.sampleAnswerJp,
    blankBefore: item.blankBefore,
    blankAfter: item.blankAfter,
  });
}

describe('answerCheck utilities', () => {
  it('normalizes whitespace, full-width spaces, and Japanese punctuation', () => {
    expect(normalizeJapaneseAnswer('　今、書いている。 ')).toBe('今書いている');
    expect(normalizeJapaneseAnswer('〜について！')).toBe('〜について');
    expect(normalizeJapaneseAnswer('~について')).toBe('〜について');
  });

  it('matches accepted answers flexibly while rejecting empty or wrong input', () => {
    expect(checkAnswer('  について。 ', ['について'])).toBe(true);
    expect(checkAnswer('についての', ['について'])).toBe(false);
    expect(checkAnswer('', ['について'])).toBe(false);
    expect(checkAnswer('   ', ['について'])).toBe(false);
    expect(checkAnswer('について', undefined)).toBe(false);
    expect(checkAnswer('について', [])).toBe(false);
  });

  it('accepts full-sentence and pure-hiragana reading matches for deterministic drills', () => {
    expect(
      checkAnswer('今から書くところです。', ['今から書く'], {
        sampleAnswerJp: '[今|いま]から[書|か]くところです。',
        blankAfter: 'ところです。',
      })
    ).toBe(true);

    expect(
      checkAnswer('いまからかくところです', ['今から書く'], {
        sampleAnswerJp: '[今|いま]から[書|か]くところです。',
        blankAfter: 'ところです。',
      })
    ).toBe(true);

    expect(
      checkAnswer('書いている', ['今から書く'], {
        sampleAnswerJp: '[今|いま]から[書|か]くところです。',
        blankAfter: 'ところです。',
      })
    ).toBe(false);
  });

  it('normalizes NFKC full-width ASCII/IME inputs and matches assembled reading & natural variants across Lessons 1-4', () => {
    // M4: Full-width ASCII (Japanese IME) on Lesson 2 l2-g1-p1-3
    expect(
      checkItem(
        lesson02,
        'l2-g1-p1-3',
        '現在、ＡチームはＢチームの攻撃に押され気味です。'
      )
    ).toBe(true);
    expect(
      checkItem(lesson02, 'l2-g1-p1-3', '現在aチームはbチームの攻撃に押され気味です')
    ).toBe(true);

    // M4: Pure-hiragana partial and full answers on Lesson 1 l1-g1-p1-2b/2c
    expect(checkItem(lesson01, 'l1-g1-p1-2b', 'ごはんをたべている')).toBe(true);
    expect(checkItem(lesson01, 'l1-g1-p1-2b', 'たべている')).toBe(true);
    expect(checkItem(lesson01, 'l1-g1-p1-2b', 'まだごはんをたべているところだった')).toBe(true);
    expect(checkItem(lesson01, 'l1-g1-p1-2c', 'うちをでる')).toBe(true);
    expect(checkItem(lesson01, 'l1-g1-p1-2c', 'でる')).toBe(true);
    expect(checkItem(lesson01, 'l1-g1-p1-2c', 'いまからうちをでるところだった')).toBe(true);

    // Assembled reading with ruby in blankBefore / blankAfter
    expect(
      checkAnswer('にほんのけいざい', ['[今|いま][日本|にほん]の[経済|けいざい]について'], {
        blankBefore: '[今|いま]、',
        blankAfter: 'について',
      })
    ).toBe(true);

    // M4: Natural variants in Lesson 2 (だから / ですので / このごろ / 学校をサボり気味)
    expect(checkItem(lesson02, 'l2-g1-p1-2', '学校をサボり気味です。')).toBe(true);
    expect(
      checkItem(lesson02, 'l2-g1-p2-1', '風邪気味だから、病院に行ってもいいですか。')
    ).toBe(true);
    expect(
      checkItem(lesson02, 'l2-g1-p2-1', '風邪気味ですので、病院へ行ってもいいですか。')
    ).toBe(true);
    expect(
      checkItem(
        lesson02,
        'l2-g1-p2-3',
        'このごろ、太り気味だからもっと運動しなければなりません。'
      )
    ).toBe(true);

    // M4: Natural variants in Lesson 3 (電話してくれた / 新聞が読めます / 先生の言ったように)
    expect(
      checkItem(
        lesson03,
        'l3-g1-p1-4',
        '今朝、道子さんが電話してくれたおかげで寝坊しないで約束の時間に間に合いました。'
      )
    ).toBe(true);
    expect(
      checkItem(
        lesson03,
        'l3-g1-p1-5',
        '雨の日も風の日も新聞屋さんが新聞を持ってきてくれるおかげで、毎日新聞が読めます。'
      )
    ).toBe(true);
    expect(
      checkItem(lesson03, 'l3-g2-p1-4', '先生の言ったように勉強しました。')
    ).toBe(true);

    // M4: Natural variants in Lesson 4 (けれど / けど / 甘いもの)
    expect(
      checkItem(lesson04, 'l4-g2-p1-1', '遊びたいけど遊ぶわけにはいきません。')
    ).toBe(true);
    expect(
      checkItem(lesson04, 'l4-g2-p1-4', '文句を言いたいけれど言うわけにはいきません。')
    ).toBe(true);
    expect(
      checkItem(lesson04, 'l4-g2-p1-6', 'あの人に甘いものを食べさせるわけにはいかない。')
    ).toBe(true);
    expect(
      checkItem(
        lesson04,
        'l4-g2-p1-6',
        'あの人に甘いものを食べさせたいけれど食べさせるわけにはいきません。'
      )
    ).toBe(true);

    // Negative guard: wrong answers must remain rejected
    expect(checkItem(lesson02, 'l2-g1-p1-3', '押されているところです。')).toBe(false);
    expect(checkItem(lesson04, 'l4-g2-p1-2', '急ぐわけにはいきません。')).toBe(false);
  });
});
