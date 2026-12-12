import type { LessonDetail } from '../../../types/lesson';

export const lesson01: LessonDetail = {
  id: 'v3-l01',
  reading: {
    format: 'email',
    illustration: {
      src: './images/lessons/l01-reading-dialect.webp',
      page: 13,
      altJp: '日本語学校で先生が西と東の方言について説明している授業のイラスト',
      captionJp: '[日本語学校|にほんごがっこう]で[先生|せんせい]が「[方言|ほうげん]」について[話|はな]した[授業|じゅぎょう]',
      captionVi: 'Tiết học ở trường Nhật ngữ khi thầy Yamada giảng về phương ngữ (miền Tây & miền Đông)',
    },
    emailMeta: {
      to: 'yamada@ ○△□ .com',
      cc: '',
      subject: 'お[元気|げんき]ですか？',
      subjectVi: 'Thầy có khỏe không ạ?',
    },
    salutation: '[山田|やまだ][先生|せんせい]',
    salutationVi: 'Kính gửi thầy Yamada,',
    paragraphs: [
      {
        jp: 'お[久|ひさ]しぶりです。[寒|さむ]くなってきましたが、いかがお[過|す]ごしですか。[私|わたし]は[元気|げんき]です。[勉強|べんきょう]やアルバイトで[忙|いそが]しい[毎日|まいにち]です。[日本語|にほんご]だけでなく、[専門|せんもん]の[勉強|べんきょう]が[難|むずか]しくなってきてちょっと[大変|たいへん]ですが、がんばっています。',
        vi: 'Lâu rồi em không liên lạc với thầy. Trời đã bắt đầu trở lạnh, dạo này thầy thế nào ạ? Em vẫn khỏe. Mỗi ngày của em đều bận rộn với việc học và đi làm thêm. Không chỉ tiếng Nhật mà cả môn chuyên ngành cũng ngày càng khó nên hơi vất vả một chút, nhưng em vẫn đang cố gắng ạ.',
        sentences: [
          { jp: 'お[久|ひさ]しぶりです。', vi: 'Lâu rồi em không liên lạc với thầy.' },
          { jp: '[寒|さむ]くなってきましたが、いかがお[過|す]ごしですか。', vi: 'Trời đã bắt đầu trở lạnh, dạo này thầy sống/sinh hoạt thế nào ạ?' },
          { jp: '[私|わたし]は[元気|げんき]です。', vi: 'Em vẫn khỏe ạ.' },
          { jp: '[勉強|べんきょう]やアルバイトで[忙|いそが]しい[毎日|まいにち]です。', vi: 'Mỗi ngày của em đều bận rộn với việc học và đi làm thêm.' },
          { jp: '[日本語|にほんご]だけでなく、[専門|せんもん]の[勉強|べんきょう]が[難|むずか]しくなってきてちょっと[大変|たいへん]ですが、がんばっています。', vi: 'Không chỉ tiếng Nhật mà cả môn chuyên ngành cũng ngày càng khó nên hơi vất vả một chút, nhưng em vẫn đang cố gắng ạ.' },
        ],
      },
      {
        jp: '[最近|さいきん]は[言語学|げんごがく]の[勉強|べんきょう]が[面白|おもしろ]いです。その[授業|じゅぎょう]で[今度|こんど]、ひとつのテーマについて[学生|がくせい]が[一人|ひとり]ずつ[順番|じゅんばん]に[発表|はっぴょう]をすることになりました。[私|わたし]のテーマは[方言|ほうげん]についてです。このテーマが[自分|じぶん]の[担当|たんとう]になったとき、[先生|せんせい]のことがすぐに[頭|あたま]に[浮|う]かびました。[先生|せんせい]が[前|まえ]、[日本語|にほんご][学校|がっこう]で、[方言|ほうげん]についてのお[話|はなし]をしてくださったときのことを[思|おも]い[出|だ]したんです。',
        vi: 'Gần đây em thấy học Ngôn ngữ học rất thú vị. Trong tiết học đó, sắp tới mỗi sinh viên sẽ lần lượt thuyết trình về một chủ đề. Chủ đề của em là về phương ngữ (tiếng địa phương). Khi được phân công chủ đề này, em đã nghĩ ngay đến thầy. Em nhớ lại hồi trước ở trường Nhật ngữ thầy từng kể cho chúng em nghe về phương ngữ.',
        sentences: [
          { jp: '[最近|さいきん]は[言語学|げんごがく]の[勉強|べんきょう]が[面白|おもしろ]いです。', vi: 'Gần đây em thấy học Ngôn ngữ học rất thú vị.' },
          { jp: 'その[授業|じゅぎょう]で[今度|こんど]、ひとつのテーマについて[学生|がくせい]が[一人|ひとり]ずつ[順番|じゅんばん]に[発表|はっぴょう]をすることになりました。', vi: 'Trong tiết học đó, sắp tới mỗi sinh viên sẽ lần lượt thuyết trình về một chủ đề.' },
          { jp: '[私|わたし]のテーマは[方言|ほうげん]についてです。', vi: 'Chủ đề của em là về phương ngữ (tiếng địa phương).' },
          { jp: 'このテーマが[自分|じぶん]の[担当|たんとう]になったとき、[先生|せんせい]のことがすぐに[頭|あたま]に[浮|う]かびました。', vi: 'Khi được phân công chủ đề này, em đã nghĩ ngay đến thầy.' },
          { jp: '[先生|せんせい]が[前|まえ]、[日本語|にほんご][学校|がっこう]で、[方言|ほうげん]についてのお[話|はなし]をしてくださったときのことを[思|おも]い[出|だ]したんです。', vi: 'Em nhớ lại hồi trước ở trường Nhật ngữ thầy từng kể cho chúng em nghe về phương ngữ.' },
        ],
      },
      {
        jp: '[今|いま]、[私|わたし]も、[図書館|としょかん]やインターネットで[調|しら]べているところですが、[少|すこ]し[分|わ]からないことがあります。[先生|せんせい]にいろいろとお[聞|き]きしたいことがあるのですが、[今度|こんど]ぜひ[教|おし]えていただけませんか。お[忙|いそが]しいとは[思|おも]いますが、いつか[先生|せんせい]のお[時間|じかん]があるときに[学校|がっこう]へうかがいたいと[思|おも]っています。[先生|せんせい]のご[都合|つごう]の[良|よ]いときを[教|おし]えてください。よろしくお[願|ねが]いします。ではお[返事|へんじ]お[待|ま]ちしています。',
        vi: 'Hiện tại em cũng đang tự tra cứu ở thư viện và trên internet, nhưng vẫn có vài chỗ chưa hiểu rõ. Em có nhiều điều muốn hỏi thầy nên lần tới thầy có thể chỉ bảo giúp em được không ạ? Em biết thầy bận nhưng em muốn ghé qua trường khi nào thầy có thời gian. Xin thầy cho em biết lúc nào thầy thuận tiện ạ. Rất mong nhận được sự giúp đỡ của thầy. Em chờ hồi âm của thầy ạ.',
        sentences: [
          { jp: '[今|いま]、[私|わたし]も、[図書館|としょかん]やインターネットで[調|しら]べているところですが、[少|すこ]し[分|わ]からないことがあります。', vi: 'Hiện tại em cũng đang tự tra cứu ở thư viện và trên internet, nhưng vẫn có vài chỗ chưa hiểu rõ.' },
          { jp: '[先生|せんせい]にいろいろとお[聞|き]きしたいことがあるのですが、[今度|こんど]ぜひ[教|おし]えていただけませんか。', vi: 'Em có nhiều điều muốn hỏi thầy nên lần tới thầy có thể chỉ bảo giúp em được không ạ?' },
          { jp: 'お[忙|いそが]しいとは[思|おも]いますが、いつか[先生|せんせい]のお[時間|じかん]があるときに[学校|がっこう]へうかがいたいと[思|おも]っています。', vi: 'Em biết thầy bận nhưng em muốn ghé qua trường khi nào thầy có thời gian.' },
          { jp: '[先生|せんせい]のご[都合|つごう]の[良|よ]いときを[教|おし]えてください。', vi: 'Xin thầy cho em biết lúc nào thầy thuận tiện ạ.' },
          { jp: 'よろしくお[願|ねが]いします。', vi: 'Rất mong nhận được sự giúp đỡ của thầy.' },
          { jp: 'ではお[返事|へんじ]お[待|ま]ちしています。', vi: 'Em chờ hồi âm của thầy ạ.' },
        ],
      },
    ],
    signature: 'マルコ',
    questions: [
      {
        id: 'l1-q1',
        number: 1,
        jp: 'マルコさんは、どうして[大変|たいへん]になってきましたか。',
        vi: 'Tại sao Marco lại thấy ngày càng vất vả?',
        sampleAnswerJp: '[日本語|にほんご]だけでなく、[専門|せんもん]の[勉強|べんきょう]も[難|むずか]しくなってきたからです。',
        sampleAnswerVi: 'Vì không chỉ tiếng Nhật mà cả việc học chuyên ngành cũng trở nên khó hơn.',
      },
      {
        id: 'l1-q2',
        number: 2,
        jp: 'いつ[先生|せんせい]のことが[頭|あたま]に[浮|う]かびましたか。',
        vi: 'Marco đã nghĩ tới thầy Yamada vào lúc nào?',
        sampleAnswerJp: '[方言|ほうげん]というテーマが[自分|じぶん]の[担当|たんとう]になったときです。',
        sampleAnswerVi: 'Vào lúc chủ đề "phương ngữ" được giao cho bạn ấy phụ trách.',
      },
      {
        id: 'l1-q3',
        number: 3,
        jp: 'マルコさんは、いつ[先生|せんせい]の[学校|がっこう]へ[行|い]こうと[思|おも]っていますか。',
        vi: 'Marco dự định đến trường của thầy khi nào?',
        sampleAnswerJp: 'いつか[先生|せんせい]のお[時間|じかん]があるとき（ご[都合|つごう]の[良|よ]いとき）に[行|い]こうと[思|おも]っています。',
        sampleAnswerVi: 'Dự định sẽ đến vào lúc nào đó thầy có thời gian (lúc thầy thuận tiện).',
      },
    ],
  },
  vocabulary: [
    // p.13 Reading vocab
    { id: 'l1-v01', word: '[目標|もくひょう]', reading: 'もくひょう', meaningVi: 'Mục tiêu', pos: 'Danh từ', page: 13, section: 'reading' },
    { id: 'l1-v02', word: '[宛先|あてさき]', reading: 'あてさき', meaningVi: 'Địa chỉ người nhận (email/thư)', pos: 'Danh từ', page: 13, section: 'reading' },
    { id: 'l1-v03', word: 'いかがお[過|す]ごしですか', reading: 'いかがおすごしですか', meaningVi: 'Dạo này ngài sống/sinh hoạt thế nào ạ? (kính ngữ)', pos: 'Cụm từ', page: 13, section: 'reading' },
    { id: 'l1-v04', word: '[専門|せんもん]', reading: 'せんもん', meaningVi: 'Chuyên môn, chuyên ngành', pos: 'Danh từ', page: 13, section: 'reading' },
    { id: 'l1-v05', word: '[言語学|げんごがく]', reading: 'げんごがく', meaningVi: 'Ngôn ngữ học', pos: 'Danh từ', page: 13, section: 'reading' },
    { id: 'l1-v06', word: 'テーマ', reading: 'テーマ', meaningVi: 'Chủ đề, đề tài', pos: 'Danh từ', page: 13, section: 'reading' },
    { id: 'l1-v07', word: '〜ずつ', reading: '〜ずつ', meaningVi: 'Từng ... một (mỗi lần/mỗi người)', pos: 'Trợ từ/Hậu tố', page: 13, section: 'reading' },
    { id: 'l1-v08', word: '[方言|ほうげん]', reading: 'ほうげん', meaningVi: 'Phương ngữ, tiếng địa phương', pos: 'Danh từ', page: 13, section: 'reading' },
    { id: 'l1-v09', word: '[思|おも]い[出|だ]す', reading: 'おもいだす', meaningVi: 'Nhớ ra, hồi tưởng lại', pos: 'Động từ (nhóm 1)', page: 13, section: 'reading' },
    { id: 'l1-v10', word: '[担当|たんとう]（する）', reading: 'たんとう（する）', meaningVi: 'Phụ trách, đảm nhận', pos: 'Danh từ / V-suru', page: 13, section: 'reading' },
    { id: 'l1-v11', word: 'いつか', reading: 'いつか', meaningVi: 'Một lúc nào đó, dịp nào đó', pos: 'Phó từ', page: 13, section: 'reading' },
    { id: 'l1-v12', word: '[頭|あたま]に[浮|う]かぶ', reading: 'あたまにうかぶ', meaningVi: 'Hiện lên trong đầu, nghĩ tới ngay', pos: 'Cụm động từ', page: 13, section: 'reading' },
    { id: 'l1-v13', word: '[返事|へんじ]（する）', reading: 'へんじ（する）', meaningVi: 'Trả lời, hồi âm', pos: 'Danh từ / V-suru', page: 13, section: 'reading' },
    // p.15 Grammar vocab
    { id: 'l1-v14', word: '[重要|じゅうよう]（な）', reading: 'じゅうよう（な）', meaningVi: 'Quan trọng', pos: 'Tính từ -na', page: 15, section: 'grammar' },
    { id: 'l1-v15', word: '[文型|ぶんけい]', reading: 'ぶんけい', meaningVi: 'Mẫu câu', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v16', word: '[表現|ひょうげん]（する）', reading: 'ひょうげん（する）', meaningVi: 'Biểu hiện, diễn đạt', pos: 'Danh từ / V-suru', page: 15, section: 'grammar' },
    { id: 'l1-v17', word: '[直後|ちょくご]', reading: 'ちょくご', meaningVi: 'Ngay sau khi', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v18', word: '[直前|ちょくぜん]', reading: 'ちょくぜん', meaningVi: 'Ngay trước khi', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v19', word: 'ちょうど', reading: 'ちょうど', meaningVi: 'Vừa đúng, đúng lúc', pos: 'Phó từ', page: 15, section: 'grammar' },
    { id: 'l1-v20', word: '[文化祭|ぶんかさい]', reading: 'ぶんかさい', meaningVi: 'Lễ hội văn hóa (trường học)', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v21', word: '[環境|かんきょう]', reading: 'かんきょう', meaningVi: 'Môi trường', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v22', word: '[教育|きょういく]（する）', reading: 'きょういく（する）', meaningVi: 'Giáo dục', pos: 'Danh từ / V-suru', page: 15, section: 'grammar' },
    { id: 'l1-v23', word: '[将来|しょうらい]', reading: 'しょうらい', meaningVi: 'Tương lai', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v24', word: '[事件|じけん]', reading: 'じけん', meaningVi: 'Vụ việc, sự kiện, vụ án', pos: 'Danh từ', page: 15, section: 'grammar' },
    { id: 'l1-v25', word: '[完成|かんせい]（する）', reading: 'かんせい（する）', meaningVi: 'Hoàn thành, hoàn thiện', pos: 'Danh từ / V-suru', page: 15, section: 'grammar' },
    { id: 'l1-v26', word: '[番組|ばんぐみ]', reading: 'ばんぐみ', meaningVi: 'Chương trình (TV/radio)', pos: 'Danh từ', page: 15, section: 'grammar' },
    // p.17 Review vocab
    { id: 'l1-v27', word: '[関連表現|かんれんひょうげん]', reading: 'かんれんひょうげん', meaningVi: 'Biểu hiện liên quan', pos: 'Danh từ', page: 17, section: 'review' },
    { id: 'l1-v28', word: 'ていねいな', reading: 'ていねいな', meaningVi: 'Lịch sự, cẩn thận, chu đáo', pos: 'Tính từ -na', page: 17, section: 'review' },
    { id: 'l1-v29', word: '[事務員|じむいん]', reading: 'じむいん', meaningVi: 'Nhân viên văn phòng / giáo vụ', pos: 'Danh từ', page: 17, section: 'review' },
    { id: 'l1-v30', word: '[事情|じじょう]', reading: 'じじょう', meaningVi: 'Hoàn cảnh, tình hình, sự tình', pos: 'Danh từ', page: 17, section: 'review' },
    { id: 'l1-v31', word: '[理由|りゆう]', reading: 'りゆう', meaningVi: 'Lý do', pos: 'Danh từ', page: 17, section: 'review' },
    { id: 'l1-v32', word: '[課題|かだい]', reading: 'かだい', meaningVi: 'Bài tập, nhiệm vụ, đề tài', pos: 'Danh từ', page: 17, section: 'review' },
    { id: 'l1-v33', word: 'チェック（する）', reading: 'チェック（する）', meaningVi: 'Kiểm tra, rà soát', pos: 'Danh từ / V-suru', page: 17, section: 'review' },
    { id: 'l1-v34', word: '[用紙|ようし]', reading: 'ようし', meaningVi: 'Tờ mẫu, giấy điền đơn', pos: 'Danh từ', page: 17, section: 'review' },
    { id: 'l1-v35', word: '[東口|ひがしぐち]（[北口|きたぐち]・[南口|みなみぐち]・[西口|にしぐち]・[中央口|ちゅうおうぐち]）', reading: 'ひがしぐち', meaningVi: 'Cửa Đông (Bắc / Nam / Tây / Trung tâm ở nhà ga)', pos: 'Danh từ', page: 17, section: 'review' },
    // p.19 Applied vocab
    { id: 'l1-v36', word: 'お[世話|せわ]になる', reading: 'おせわになる', meaningVi: 'Được ai đó giúp đỡ, chăm sóc', pos: 'Cụm động từ', page: 19, section: 'applied' },
    { id: 'l1-v37', word: 'けれど', reading: 'けれど', meaningVi: 'Nhưng mà, tuy nhiên', pos: 'Liên từ', page: 19, section: 'applied' },
    { id: 'l1-v38', word: '[職業|しょくぎょう]', reading: 'しょくぎょう', meaningVi: 'Nghề nghiệp', pos: 'Danh từ', page: 19, section: 'applied' },
    { id: 'l1-v39', word: 'インタビュー（する）', reading: 'インタビュー（する）', meaningVi: 'Phỏng vấn', pos: 'Danh từ / V-suru', page: 19, section: 'applied' },
  ],
  grammarPoints: [
    {
      id: 'l1-g1',
      number: 1,
      pattern: '〜 ところです',
      patternVi: 'Sắp / Đang / Vừa mới làm V (nhấn mạnh thời điểm của hành động)',
      explanationVi:
        'Biểu thị hành động đang ở giai đoạn nào xét theo trục thời gian: ngay trước khi bắt đầu (Vる ところだ), đang đúng giữa lúc làm (Vている ところだ), hay vừa mới kết thúc xong (Vた ところだ). Thường đi kèm phó từ 今から、今、ちょうど、たった今.',
      subPatterns: [
        {
          label: '例 1',
          formula: 'Vる ＋ ところだ',
          nuanceJp: '（〜するすぐ[前|まえ]、[直前|ちょくぜん]）',
          nuanceVi: 'Sắp sửa làm V (ngay trước thời điểm bắt đầu)',
          examples: [
            {
              jp: '[今|いま]から[寝|ね]るところだ。',
              vi: 'Bây giờ tôi chuẩn bị đi ngủ đây.',
            },
            {
              jp: '[銀行|ぎんこう]へ[行|い]くと、ちょうど[閉|し]まるところだった。',
              vi: 'Khi tôi đến ngân hàng thì đúng lúc ngân hàng sắp đóng cửa.',
            },
          ],
        },
        {
          label: '例 2',
          formula: 'Vている ＋ ところだ',
          nuanceJp: '（[今|いま]〜している）',
          nuanceVi: 'Đang đúng lúc làm V',
          examples: [
            {
              jp: '[図書館|としょかん]やインターネットで[調|しら]べているところです。',
              vi: 'Hiện tại em đang tra cứu ở thư viện và trên internet.',
            },
            {
              jp: 'うちに[帰|かえ]ると、[母|はは]がご[飯|はん]を[作|つく]っているところだった。',
              vi: 'Khi tôi về đến nhà thì đúng lúc mẹ đang nấu cơm.',
            },
          ],
        },
        {
          label: '例 3',
          formula: 'Vた ＋ ところだ',
          nuanceJp: '（〜したすぐ[後|あと]、[直後|ちょくご]）',
          nuanceVi: 'Vừa mới làm xong V (ngay sau khi hoàn tất)',
          examples: [
            {
              jp: '[今|いま]、うちを[出|で]たところです。',
              vi: 'Bây giờ tôi vừa mới ra khỏi nhà xong.',
            },
            {
              jp: '[駅|えき]に[着|つ]くと、[電車|でんしゃ]はもう[出発|しゅっぱつ]したところだった。',
              vi: 'Khi tôi tới ga thì tàu vừa mới khởi hành xong.',
            },
          ],
        },
      ],
      practices: [
        {
          id: 'l1-g1-p1',
          titleJp: '練習',
          instructionJp: '＿＿＿のところを[考|かんが]えて[文|ぶん]を[作|つく]りましょう。',
          instructionVi: 'Hãy suy nghĩ phần gạch chân để tạo thành câu với 「ところです / ところだった」.',
          mode: 'fill-in',
          items: [
            {
              id: 'l1-g1-p1-1a',
              numberLabel: '(1)-a',
              contextJp: 'A：レポートを[書|か]きましたか。',
              contextVi: 'A: Bạn đã viết báo cáo chưa?',
              promptJp: 'B：[今|いま]から[書|か]きます。',
              blankAfter: 'ところです。',
              acceptedAnswers: ['[今|いま]から[書|か]く', '[書|か]く'],
              sampleAnswerJp: '[今|いま]から[書|か]くところです。',
              sampleAnswerVi: 'Bây giờ tôi sắp viết đây.',
              hint: 'Vる ＋ ところです',
            },
            {
              id: 'l1-g1-p1-1b',
              numberLabel: '(1)-b',
              promptJp: '[今|いま]、[書|か]いています。',
              blankAfter: 'ところです。',
              acceptedAnswers: ['[今|いま][書|か]いている', '[書|か]いている'],
              sampleAnswerJp: '[今|いま]、[書|か]いているところです。',
              sampleAnswerVi: 'Hiện tại tôi đang viết.',
              hint: 'Vている ＋ ところです',
            },
            {
              id: 'l1-g1-p1-1c',
              numberLabel: '(1)-c',
              promptJp: '[今|いま]、[書|か]き[終|お]わりました。',
              blankAfter: 'ところです。',
              acceptedAnswers: ['[今|いま][書|か]き[終|お]わった', '[書|か]き[終|お]わった'],
              sampleAnswerJp: '[今|いま]、[書|か]き[終|お]わったところです。',
              sampleAnswerVi: 'Bây giờ tôi vừa mới viết xong.',
              hint: 'Vた ＋ ところです',
            },
            {
              id: 'l1-g1-p1-2a',
              numberLabel: '(2)-a',
              contextJp: 'ワンさんに[電話|でんわ]をかけると、',
              contextVi: 'Khi gọi điện cho anh Wang thì...',
              promptJp: '[今|いま]、[起|お]きました。',
              blankAfter: 'ところだった。',
              acceptedAnswers: ['[今|いま][起|お]きた', '[起|お]きた'],
              sampleAnswerJp: '[今|いま]、[起|お]きたところだった。',
              sampleAnswerVi: 'Đúng lúc anh ấy vừa mới thức dậy.',
            },
            {
              id: 'l1-g1-p1-2b',
              numberLabel: '(2)-b',
              promptJp: 'まだご[飯|はん]を[食|た]べています。',
              blankAfter: 'ところだった。',
              acceptedAnswers: [
                'まだご[飯|はん]を[食|た]べている',
                'ご[飯|はん]を[食|た]べている',
                '[食|た]べている',
              ],
              sampleAnswerJp: 'まだご[飯|はん]を[食|た]べているところだった。',
              sampleAnswerVi: 'Đúng lúc anh ấy vẫn đang ăn cơm.',
            },
            {
              id: 'l1-g1-p1-2c',
              numberLabel: '(2)-c',
              promptJp: '[今|いま]からうちを[出|で]ます。',
              blankAfter: 'ところだった。',
              acceptedAnswers: [
                '[今|いま]からうちを[出|で]る',
                'うちを[出|で]る',
                '[出|で]る',
                '[今|いま]から[家|うち]を[出|で]る',
                '[家|うち]を[出|で]る',
              ],
              sampleAnswerJp: '[今|いま]からうちを[出|で]るところだった。',
              sampleAnswerVi: 'Đúng lúc anh ấy chuẩn bị ra khỏi nhà.',
            },
            {
              id: 'l1-g1-p1-3',
              numberLabel: '(3)',
              promptJp: '＿＿＿ ところです。（Vる：[直前|ちょくぜん]）',
              promptVi: 'Tự đặt câu với mẫu 「Vる ところです」 (sắp sửa làm gì).',
              blankAfter: 'ところです。',
              sampleAnswerJp: '[今|いま]から[昼|ひる]ご[飯|はん]を[食|た]べるところです。',
              sampleAnswerVi: 'Ví dụ: Bây giờ tôi sắp ăn trưa đây.',
              hint: 'Vる ＋ ところです',
            },
            {
              id: 'l1-g1-p1-4',
              numberLabel: '(4)',
              promptJp: '＿＿＿ ところです。（Vている：[今|いま]〜している）',
              promptVi: 'Tự đặt câu với mẫu 「Vている ところです」 (đang làm gì).',
              blankAfter: 'ところです。',
              sampleAnswerJp: '[今|いま]、[会議|かいぎ]の[資料|しりょう]を[作|つく]っているところです。',
              sampleAnswerVi: 'Ví dụ: Bây giờ tôi đang làm tài liệu cho cuộc họp.',
              hint: 'Vている ＋ ところです',
            },
            {
              id: 'l1-g1-p1-5',
              numberLabel: '(5)',
              promptJp: '＿＿＿ ところです。（Vた：[直後|ちょくご]）',
              promptVi: 'Tự đặt câu với mẫu 「Vた ところです」 (vừa mới làm xong gì).',
              blankAfter: 'ところです。',
              sampleAnswerJp: 'たった[今|いま]、[空港|くうこう]に[着|つ]いたところです。',
              sampleAnswerVi: 'Ví dụ: Tôi vừa mới tới sân bay xong.',
              hint: 'Vた ＋ ところです',
            },
          ],
        },
      ],
    },
    {
      id: 'l1-g2',
      number: 2,
      pattern: '〜 について … ／ 〜 についての …',
      patternVi: 'Về ... (chỉ chủ đề, đối tượng của hành động nói/viết/nghĩ/tra cứu)',
      explanationVi:
        'Dùng 「N について + V」 khi bổ nghĩa cho động từ (nói về N, điều tra về N), và dùng 「N についての + N2」 khi bổ nghĩa trực tiếp cho danh từ đứng sau (cuốn sách về N, bài văn về N).',
      subPatterns: [
        {
          label: '例 1',
          formula: 'N ＋ について ＋ V',
          nuanceJp: '（〜をテーマに…する）',
          nuanceVi: 'Lấy N làm chủ đề để làm hành động V',
          examples: [
            {
              jp: '[私|わたし]のテーマは[方言|ほうげん]についてです。',
              vi: 'Chủ đề của tôi là về phương ngữ.',
            },
            {
              jp: '[昨日|きのう]、クラスで[文化祭|ぶんかさい]について[話|はな]し[合|あ]った。',
              vi: 'Hôm qua cả lớp đã thảo luận với nhau về lễ hội văn hóa.',
            },
          ],
        },
        {
          label: '例 2',
          formula: 'N ＋ についての ＋ N',
          nuanceJp: '（〜がテーマの…）',
          nuanceVi: 'Danh từ mang chủ đề về N',
          examples: [
            {
              jp: 'レポートを[書|か]く[前|まえ]に、[環境問題|かんきょうもんだい]についての[本|ほん]を[読|よ]まなければならない。',
              vi: 'Trước khi viết báo cáo, tôi phải đọc sách về vấn đề môi trường.',
            },
          ],
        },
      ],
      practices: [
        {
          id: 'l1-g2-p1',
          titleJp: '練習 1',
          instructionJp: '「〜について」か「〜についての」のどちらかを[書|か]きましょう。',
          instructionVi: 'Chọn 「について」 hoặc 「についての」 điền vào chỗ trống.',
          mode: 'choice',
          items: [
            {
              id: 'l1-g2-p1-1',
              numberLabel: '(1)',
              promptJp: 'あなたの[国|くに]の[教育|きょういく] ＿＿＿ [話|はな]してください。',
              blankBefore: 'あなたの[国|くに]の[教育|きょういく]',
              blankAfter: '[話|はな]してください。',
              choices: ['について', 'についての'],
              acceptedAnswers: ['について'],
              sampleAnswerJp: 'あなたの[国|くに]の[教育|きょういく]について[話|はな]してください。',
              sampleAnswerVi: 'Hãy kể về nền giáo dục của đất nước bạn.',
            },
            {
              id: 'l1-g2-p1-2',
              numberLabel: '(2)',
              promptJp: '[将来|しょうらい]の[夢|ゆめ] ＿＿＿ [作文|さくぶん]を[書|か]いた。',
              blankBefore: '[将来|しょうらい]の[夢|ゆめ]',
              blankAfter: '[作文|さくぶん]を[書|か]いた。',
              choices: ['について', 'についての'],
              acceptedAnswers: ['についての'],
              sampleAnswerJp: '[将来|しょうらい]の[夢|ゆめ]についての[作文|さくぶん]を[書|か]いた。',
              sampleAnswerVi: 'Tôi đã viết bài văn về ước mơ tương lai.',
            },
            {
              id: 'l1-g2-p1-3',
              numberLabel: '(3)',
              promptJp: '[昨日|きのう]の[事件|じけん] ＿＿＿、[詳|くわ]しい[情報|じょうほう]を[知|し]っていますか。',
              blankBefore: '[昨日|きのう]の[事件|じけん]',
              blankAfter: '、[詳|くわ]しい[情報|じょうほう]を[知|し]っていますか。',
              choices: ['について', 'についての'],
              acceptedAnswers: ['について'],
              sampleAnswerJp: '[昨日|きのう]の[事件|じけん]について、[詳|くわ]しい[情報|じょうほう]を[知|し]っていますか。',
              sampleAnswerVi: 'Về vụ việc hôm qua, bạn có biết thông tin chi tiết không?',
            },
            {
              id: 'l1-g2-p1-4',
              numberLabel: '(4)',
              promptJp: '[日本|にほん]の[習慣|しゅうかん] ＿＿＿ [調|しら]べます。',
              blankBefore: '[日本|にほん]の[習慣|しゅうかん]',
              blankAfter: '[調|しら]べます。',
              choices: ['について', 'についての'],
              acceptedAnswers: ['について'],
              sampleAnswerJp: '[日本|にほん]の[習慣|しゅうかん]について[調|しら]べます。',
              sampleAnswerVi: 'Tôi sẽ tìm hiểu về phong tục tập quán của Nhật Bản.',
            },
          ],
        },
        {
          id: 'l1-g2-p2',
          titleJp: '練習 2',
          instructionJp: '＿＿＿に[言葉|ことば]を[入|い]れて[文|ぶん]を[完成|かんせい]させましょう。',
          instructionVi: 'Điền từ thích hợp vào chỗ trống để hoàn thành câu.',
          mode: 'open',
          items: [
            {
              id: 'l1-g2-p2-1',
              numberLabel: '(1)',
              promptJp: '[今|いま]、＿＿＿について[研究|けんきゅう]している。',
              blankBefore: '[今|いま]、',
              blankAfter: 'について[研究|けんきゅう]している。',
              sampleAnswerJp: '[今|いま]、[日本|にほん]の[経済|けいざい]について[研究|けんきゅう]している。',
              sampleAnswerVi: 'Ví dụ: Hiện tại tôi đang nghiên cứu về kinh tế Nhật Bản.',
            },
            {
              id: 'l1-g2-p2-2',
              numberLabel: '(2)',
              promptJp: '＿＿＿について、[友達|ともだち]と[話|はな]した。',
              blankAfter: 'について、[友達|ともだち]と[話|はな]した。',
              sampleAnswerJp: '[夏休|なつやす]みの[旅行|りょこう]について、[友達|ともだち]と[話|はな]した。',
              sampleAnswerVi: 'Ví dụ: Tôi đã bàn với bạn về chuyến du lịch nghỉ hè.',
            },
            {
              id: 'l1-g2-p2-3',
              numberLabel: '(3)',
              promptJp: '＿＿＿についてのテレビ[番組|ばんぐみ]を[放送|ほうそう]している。',
              blankAfter: 'についてのテレビ[番組|ばんぐみ]を[放送|ほうそう]している。',
              sampleAnswerJp: '[健康|けんこう]についてのテレビ[番組|ばんぐみ]を[放送|ほうそう]している。',
              sampleAnswerVi: 'Ví dụ: TV đang phát sóng chương trình về sức khỏe.',
            },
            {
              id: 'l1-g2-p2-4',
              numberLabel: '(4)',
              promptJp: '＿＿＿について＿＿＿。',
              sampleAnswerJp: '[新|あたら]しいプロジェクトについて[説明|せつめい]しました。',
              sampleAnswerVi: 'Ví dụ: Tôi đã giải thích về dự án mới.',
            },
            {
              id: 'l1-g2-p2-5',
              numberLabel: '(5)',
              promptJp: '＿＿＿についての＿＿＿。',
              sampleAnswerJp: '[日本語|にほんご][文法|ぶんぽう]についての[本|ほん]を[買|か]いました。',
              sampleAnswerVi: 'Ví dụ: Tôi đã mua một cuốn sách về ngữ pháp tiếng Nhật.',
            },
          ],
        },
      ],
    },
  ],
  review: {
    reviewTopicJp: '[何|なに]かを[頼|たの]むときに[使|つか]う[文型|ぶんけい]',
    reviewTopicVi: 'Mẫu câu dùng khi nhờ vả ai đó việc gì',
    corePattern: '〜くれませんか',
    formulas: ['Vて ＋ くれませんか', 'Nを ＋ くれませんか'],
    examples: [
      {
        jp: 'ビルさん、[辞書|じしょ]を[貸|か]してくれませんか。',
        vi: 'Anh Bill ơi, anh có thể cho tôi mượn cuốn từ điển được không?',
      },
      {
        jp: 'すてるなら、その[本|ほん]をくれませんか。',
        vi: 'Nếu bạn định vứt đi thì cho tôi cuốn sách đó được không?',
      },
    ],
    otherExpressions: [
      { jp: '〜ください', vi: 'Hãy ... (lịch sự thông thường)' },
      { jp: '〜いただけませんか', vi: 'Ngài có thể ... giúp tôi không? (kính ngữ lịch sự)' },
      { jp: '〜いただけないでしょうか', vi: 'Không biết ngài có thể ... giúp tôi không ạ? (rất trang trọng)' },
    ],
    usageTitleJp: '[使|つか]い[方|かた]',
    usageTitleVi: 'Cách sử dụng theo mức độ thân thiết',
    usageCases: [
      {
        labelJp: 'ていねいな[会話|かいわ]',
        labelVi: 'Hội thoại lịch sự (với thầy cô, nhân viên...)',
        tone: 'polite',
        lines: [
          {
            speaker: '[学生|がくせい]',
            jp: '[山田|やまだ][先生|せんせい]はどこにいらっしゃるか[教|おし]えていただけませんか。',
            vi: 'Chị có thể cho em biết thầy Yamada đang ở đâu được không ạ?',
          },
          {
            speaker: '[事務員|じむいん]',
            jp: 'はい、[山田|やまだ][先生|せんせい]ならC[教室|きょうしつ]にいらっしゃいますよ。',
            vi: 'Vâng, nếu là thầy Yamada thì thầy đang ở phòng học C đấy.',
          },
        ],
      },
      {
        labelJp: '[友達|ともだち]との[会話|かいわ]',
        labelVi: 'Hội thoại với bạn bè thân thiết',
        tone: 'casual',
        lines: [
          {
            speaker: 'ワンさん',
            jp: 'この[服|ふく]くれない？',
            vi: 'Cho tớ cái áo này được không?',
          },
          {
            speaker: 'パクさん',
            jp: 'いいよ（やだよ）。',
            vi: 'Được thôi (Không đời nào đâu).',
          },
        ],
      },
    ],
    adviceTitleJp: '[上手|じょうず]な[頼|たの]み[方|かた]',
    adviceTitleVi: 'Bí quyết nhờ vả khéo léo',
    adviceRuleJp: '[頼|たの]む[表現|ひょうげん]を[使|つか]う[前|まえ]に、きちんと[事情|じじょう]や[理由|りゆう]を[説明|せつめい]する。',
    adviceRuleVi: 'Trước khi nói câu nhờ vả, hãy giải thích rõ ràng hoàn cảnh (事情) và lý do (理由).',
    flowSteps: [
      {
        stepJp: '[事情|じじょう]',
        stepVi: 'Hoàn cảnh',
        exampleJp: '[今|いま]、[私|わたし]は、レポートの[課題|かだい]で、「アジアの[経済|けいざい]」について[調|しら]べています。',
        exampleVi: 'Hiện tại, vì bài tập báo cáo nên em đang tìm hiểu về "Kinh tế châu Á".',
      },
      {
        stepJp: '[理由|りゆう]',
        stepVi: 'Lý do',
        exampleJp: '[図書館|としょかん]やインターネットで[調|しら]べていますが、[分|わ]からないことがあるので、[先生|せんせい]にお[聞|き]きしたいです。',
        exampleVi: 'Em đã tra ở thư viện và mạng nhưng có chỗ chưa hiểu nên muốn hỏi thầy ạ.',
      },
      {
        stepJp: '[頼|たの]む[表現|ひょうげん]',
        stepVi: 'Câu nhờ vả',
        exampleJp: '[今度|こんど]ぜひ[教|おし]えていただけませんか。',
        exampleVi: 'Lần tới thầy có thể chỉ giúp em được không ạ?',
      },
    ],
    extraNote: {
      titleJp: '[理由|りゆう]や[事情|じじょう]を[説明|せつめい]する[表現|ひょうげん]',
      titleVi: 'Các cách nối giải thích lý do trước khi nhờ vả',
      items: [
        {
          jp: '(1) [駅|えき]の[場所|ばしょ]が[分|わ]からないので、[教|おし]えてくれませんか。',
          vi: 'Vì tôi không biết vị trí nhà ga nên bạn chỉ giúp tôi được không? (〜ので: mềm mại, lịch sự)',
          badge: 'tip',
        },
        {
          jp: '(2) [駅|えき]の[場所|ばしょ]が[分|わ]からないから、[教|おし]えて（ください）。',
          vi: 'Vì không biết đường ra ga nên chỉ cho tôi với. (〜から: tự nhiên/trực tiếp hơn)',
          badge: 'tip',
        },
        {
          jp: '(3) [駅|えき]の[場所|ばしょ]が[分|わ]からないんだけど、[教|おし]えてくれない？',
          vi: 'Tớ không biết ga ở đâu cả, cậu chỉ giúp tớ được không? (〜んだけど: thân mật, văn nói)',
          badge: 'tip',
        },
      ],
    },
    practices: [
      {
        id: 'l1-r-p1',
        titleJp: '練習 1',
        instructionJp: 'ていねいな[言葉|ことば]で[頼|たの]みましょう。',
        instructionVi: 'Hãy nhờ vả bằng cách nói lịch sự (〜ていただけませんか / 〜ていただけないでしょうか).',
        mode: 'rewrite',
        items: [
          {
            id: 'l1-r-p1-1',
            numberLabel: '(1)',
            promptJp: 'このレポートを[読|よ]む。',
            sampleAnswerJp: 'このレポートを[読|よ]んでいただけませんか。',
            sampleAnswerVi: 'Thầy/cô có thể đọc giúp em bản báo cáo này được không ạ?',
          },
          {
            id: 'l1-r-p1-2',
            numberLabel: '(2)',
            promptJp: 'いい[本|ほん]があれば[紹介|しょうかい]する。',
            sampleAnswerJp: 'いい[本|ほん]があれば[紹介|しょうかい]していただけませんか。',
            sampleAnswerVi: 'Nếu có cuốn sách nào hay, thầy/cô có thể giới thiệu giúp em được không ạ?',
          },
          {
            id: 'l1-r-p1-3',
            numberLabel: '(3)',
            promptJp: 'よく[分|わ]からなかったので、もう[一度|いちど][説明|せつめい]する。',
            sampleAnswerJp: 'よく[分|わ]からなかったので、もう[一度|いちど][説明|せつめい]していただけませんか。',
            sampleAnswerVi: 'Vì em chưa hiểu rõ lắm nên thầy có thể giải thích lại một lần nữa được không ạ?',
          },
          {
            id: 'l1-r-p1-4',
            numberLabel: '(4)',
            promptJp: '[手紙|てがみ]を[書|か]いたので、まちがいを[直|なお]す。',
            sampleAnswerJp: '[手紙|てがみ]を[書|か]いたので、まちがいを[直|なお]していただけませんか。',
            sampleAnswerVi: 'Vì em đã viết thư rồi nên thầy có thể sửa lỗi sai giúp em được không ạ?',
          },
        ],
      },
      {
        id: 'l1-r-p2',
        titleJp: '練習 2',
        instructionJp: '[友達|ともだち]に[頼|たの]みましょう。',
        instructionVi: 'Hãy nhờ vả bạn bè (〜てくれない？ / 〜てくれる？).',
        mode: 'rewrite',
        items: [
          {
            id: 'l1-r-p2-1',
            numberLabel: '(1)',
            promptJp: '[日本|にほん]の[歌手|かしゅ]のCDを[貸|か]す。',
            sampleAnswerJp: '[日本|にほん]の[歌手|かしゅ]のCDを[貸|か]してくれない？',
            sampleAnswerVi: 'Cho tớ mượn đĩa CD của ca sĩ Nhật được không?',
          },
          {
            id: 'l1-r-p2-2',
            numberLabel: '(2)',
            promptJp: '[駅|えき]に[着|つ]いたら[電話|でんわ]する。',
            sampleAnswerJp: '[駅|えき]に[着|つ]いたら[電話|でんわ]してくれない？',
            sampleAnswerVi: 'Tới ga thì gọi điện cho tớ nhé?',
          },
          {
            id: 'l1-r-p2-3',
            numberLabel: '(3)',
            promptJp: '[荷物|にもつ]を[持|も]つのを[少|すこ]し[手伝|てつだ]う。',
            sampleAnswerJp: '[荷物|にもつ]を[持|も]つのを[少|すこ]し[手伝|てつだ]ってくれない？',
            sampleAnswerVi: 'Giúp tớ xách hành lý một chút được không?',
          },
          {
            id: 'l1-r-p2-4',
            numberLabel: '(4)',
            promptJp: '[郵便局|ゆうびんきょく]に[行|い]くなら、この[手紙|てがみ]を[出|だ]す。',
            sampleAnswerJp: '[郵便局|ゆうびんきょく]に[行|い]くなら、この[手紙|てがみ]を[出|だ]してくれない？',
            sampleAnswerVi: 'Nếu cậu đi bưu điện thì gửi giúp tớ lá thư này được không?',
          },
        ],
      },
      {
        id: 'l1-r-p3',
        titleJp: '練習 3',
        instructionJp: '[理由|りゆう]を[説明|せつめい]してから[頼|たの]みましょう。',
        instructionVi: 'Giải thích lý do rồi mới nói câu nhờ vả.',
        mode: 'rewrite',
        items: [
          {
            id: 'l1-r-p3-1',
            numberLabel: '(1)',
            promptJp: 'あした[大学|だいがく]の[願書|がんしょ]を[出|だ]さなければなりません。 → チェックしてほしいです。',
            sampleAnswerJp: 'あした[大学|だいがく]の[願書|がんしょ]を[出|だ]さなければならないので、チェックしていただけませんか。',
            sampleAnswerVi: 'Vì ngày mai em phải nộp hồ sơ đăng ký đại học nên thầy có thể kiểm tra giúp em được không ạ?',
          },
          {
            id: 'l1-r-p3-2',
            numberLabel: '(2)',
            promptJp: '[奨学金|しょうがくきん]を[申|もう]し[込|こ]みたいです。 → [申|もう]し[込|こ]み[用紙|ようし]がほしいです。',
            sampleAnswerJp: '[奨学金|しょうがくきん]を[申|もう]し[込|こ]みたいのですが、[申|もう]し[込|こ]み[用紙|ようし]をいただけませんか。',
            sampleAnswerVi: 'Em muốn đăng ký học bổng, chị có thể cho em xin tờ đơn đăng ký được không ạ?',
          },
        ],
      },
      {
        id: 'l1-r-p4',
        titleJp: '練習 4',
        instructionJp: '[自分|じぶん]で[頼|たの]む[文|ぶん]を[作|つく]りましょう。',
        instructionVi: 'Tự tạo tin nhắn thoại nhờ thầy giáo.',
        mode: 'open',
        items: [
          {
            id: 'l1-r-p4-1',
            numberLabel: '(1)',
            promptJp: '[先生|せんせい]に[電話|でんわ]をかけたら、[留守番電話|るすばんでんわ]でした。[明日|あした]のパーティーの[場所|ばしょ]は[学校|がっこう]の[近|ちか]くにあるレストランなので、[夕方|ゆうがた]6[時|じ]に、[駅|えき]の[東口|ひがしぐち]に[来|き]てほしいということを[頼|たの]んでください。',
            promptVi: 'Bạn gọi điện cho thầy nhưng gặp hộp thư thoại. Hãy để lại lời nhắn nhờ thầy 6 giờ tối mai đến cửa Đông nhà ga vì tiệc tổ chức ở nhà hàng gần trường.',
            sampleAnswerJp: 'もしもし、〇〇です。[明日|あした]のパーティーのことでお[電話|でんわ]しました。[場所|ばしょ]は[学校|がっこう]の[近|ちか]くにあるレストランなので、[夕方|ゆうがた]6[時|じ]に[駅|えき]の[東口|ひがしぐち]に[来|き]ていただけませんか。よろしくお[願|ねが]いします。',
            sampleAnswerVi: 'Alo, em là [tên] ạ. Em gọi về buổi tiệc ngày mai. Vì địa điểm là nhà hàng gần trường nên thầy có thể đến cửa Đông nhà ga lúc 6 giờ chiều được không ạ? Em cảm ơn thầy.',
          },
        ],
      },
    ],
  },
  speaking: {
    situationJp: 'アランさんが[日本語学校|にほんごがっこう]の[山田先生|やまだせんせい]に[電話|でんわ]をかけて、[小論文|しょうろんぶん]を[読|よ]んでほしいとお[願|ねが]いする[場面|ばめん]。',
    situationVi: 'Alan gọi điện cho thầy Yamada (giáo viên cũ ở trường Nhật ngữ) để nhờ thầy xem bài tiểu luận tiếng Nhật.',
    instructionJp: '[上|うえ]の＿＿＿のところを[入|い]れ[替|か]えて[練習|れんしゅう]しましょう。',
    instructionVi: 'Thay thế các phần gạch chân (a), (b), (c) theo từng bài tập (課題) để luyện nói nhập vai.',
    illustration: {
      src: './images/lessons/l01-speaking-phone.webp',
      page: 18,
      altJp: 'アランさんと山田先生が携帯電話で話しているイラスト',
      captionJp: '[電話|でんわ]で[先生|せんせい]にお[願|ねが]いする[場面|ばめん]',
      captionVi: 'Tình huống Alan gọi điện thoại nhờ thầy Yamada',
    },
    originalSlots: {
      a: '[日本語|にほんご]で[小論文|しょうろんぶん]を[書|か]いた',
      b: '[書|か]き[方|かた]がよく[分|わ]からないところがある',
      c: '[一度|いちど][先生|せんせい]に[読|よ]んでいただきたい',
    },
    dialogue: [
      { speaker: '[山田|やまだ][先生|せんせい]', jp: 'はい、もしもし。', vi: 'Alo, tôi nghe đây.' },
      { speaker: 'アラン', jp: 'もしもし、[山田|やまだ][先生|せんせい]ですか。[日本語|にほんご][学校|がっこう]でお[世話|せわ]になったアランです。', vi: 'Alo, có phải thầy Yamada không ạ? Em là Alan, trước đây từng được thầy dạy ở trường Nhật ngữ ạ.' },
      { speaker: '[山田|やまだ][先生|せんせい]', jp: 'ああ、アランさん、[久|ひさ]しぶりですね。[元気|げんき]ですか。', vi: 'À, Alan đấy à, lâu rồi không gặp. Em khỏe chứ?' },
      { speaker: 'アラン', jp: 'はい、[元気|げんき]です。[実|じつ]は[先生|せんせい]にお[願|ねが]いがあって、お[電話|でんわ]しました。', vi: 'Dạ em khỏe ạ. Thật ra em gọi điện vì có một chuyện muốn nhờ thầy ạ.' },
      { speaker: '[山田|やまだ][先生|せんせい]', jp: 'なんですか。', vi: 'Chuyện gì thế em?' },
      {
        speaker: 'アラン',
        jp: '（a）[日本語|にほんご]で[小論文|しょうろんぶん]を[書|か]いたんですが、（b）[書|か]き[方|かた]がよく[分|わ]からないところがあるんです。',
        templateJp: '{{a}}んですが、{{b}}んです。',
        vi: 'Em đã viết một bài tiểu luận bằng tiếng Nhật nhưng có chỗ em không rõ cách viết ạ.',
      },
      { speaker: '[山田|やまだ][先生|せんせい]', jp: 'そうですか。', vi: 'Thế à.' },
      {
        speaker: 'アラン',
        jp: '（c）[一度|いちど][先生|せんせい]に[読|よ]んでいただきたいのですが、[先生|せんせい]、いつかお[時間|じかん]ありませんか。',
        templateJp: '{{c}}のですが、[先生|せんせい]、いつかお[時間|じかん]ありませんか。',
        vi: 'Em muốn nhờ thầy đọc qua giúp em một lần, không biết lúc nào thầy có thời gian ạ?',
      },
      { speaker: '[山田|やまだ][先生|せんせい]', jp: 'そうですね。[今週|こんしゅう]はちょっと[忙|いそが]しいけれど、[来週|らいしゅう]の[月曜日|げつようび]なら[時間|じかん]がありますよ。', vi: 'Để xem nào. Tuần này thầy hơi bận, nhưng thứ Hai tuần sau thì thầy rảnh đấy.' },
      { speaker: 'アラン', jp: 'そうですか。じゃあ、[授業|じゅぎょう]が[終|お]わった[頃|ころ]、[学校|がっこう]へうかがってもいいですか。', vi: 'Vậy ạ. Thế khoảng lúc tan học em ghé qua trường được không ạ?' },
      { speaker: '[山田|やまだ][先生|せんせい]', jp: 'はい、じゃあ4[時半|じはん][頃|ごろ][来|き]てください。', vi: 'Ừ, thế khoảng 4 giờ rưỡi em đến nhé.' },
      { speaker: 'アラン', jp: 'ありがとうございます。では[月曜日|げつようび]にうかがいます。', vi: 'Em cảm ơn thầy nhiều ạ. Vậy thứ Hai em xin phép qua ạ.' },
      { speaker: '[山田|やまだ][先生|せんせい]', jp: '[分|わ]かりました。じゃあ、[月曜日|げつようび]に[会|あ]いましょう。', vi: 'Thầy biết rồi. Hẹn gặp em thứ Hai nhé.' },
      { speaker: 'アラン', jp: 'はい。では[失礼|しつれい]します。', vi: 'Vâng. Em xin phép cúp máy ạ.' },
    ],
    tasks: [
      {
        id: 'l1-s-t1',
        label: '課題 (1)',
        titleJp: 'アルバイトをやめたい・[先生|せんせい]に[相談|そうだん]したい',
        titleVi: 'Muốn nghỉ việc làm thêm — nhờ thầy tư vấn',
        replacements: {
          a: { jp: 'アルバイトをやめたい', vi: 'muốn nghỉ làm thêm' },
          b: { jp: '[店長|てんちょう]にどう[話|はな]したらいいか[分|わ]からない', vi: 'không biết nên nói với quản lý thế nào' },
          c: { jp: '[先生|せんせい]に[相談|そうだん]したい', vi: 'muốn nhờ thầy tư vấn' },
        },
      },
      {
        id: 'l1-s-t2',
        label: '課題 (2)',
        titleJp: '[学校|がっこう]で[新聞|しんぶん]を[作|つく]る・インタビューのお[願|ねが]い',
        titleVi: 'Làm báo trường — nhờ thầy trả lời phỏng vấn',
        replacements: {
          a: { jp: '[学校|がっこう]で[新聞|しんぶん]を[作|つく]る', vi: 'làm báo ở trường' },
          b: { jp: 'いろいろな[職業|しょくぎょう]の[人|ひと]にインタビューする', vi: 'phỏng vấn những người làm nhiều nghề khác nhau' },
          c: { jp: '[先生|せんせい]にも[答|こた]えてもらいたい', vi: 'muốn thầy cũng trả lời giúp' },
        },
      },
    ],
  },
  writing: {
    promptJp: '[去年|きょねん][日本語|にほんご][学校|がっこう]でお[世話|せわ]になった[佐藤|さとう][先生|せんせい]にメールを[書|か]きます。[最近|さいきん]、[漢字|かんじ]の[勉強|べんきょう]が[必要|ひつよう]だと[思|おも]っているので、[先生|せんせい]に、[何|なに]か[良|よ]い[漢字|かんじ]の[本|ほん]があれば[紹介|しょうかい]してほしいとお[願|ねが]いしてみましょう。',
    promptVi: 'Hãy viết email gửi thầy Sato (người từng dạy bạn ở trường Nhật ngữ năm ngoái). Gần đây bạn thấy cần học thêm chữ Hán (bài test Kanji được 51 điểm!) nên hãy nhờ thầy giới thiệu một cuốn sách học Kanji tốt nếu có.',
    illustration: {
      src: './images/lessons/l01-writing-kanjitest.webp',
      page: 19,
      altJp: '漢字テスト51点を思い浮かべながらパソコンでメールを書いているイラスト',
      captionJp: '[漢字|かんじ]テスト51[点|てん]を[気|き]にしながら[佐藤先生|さとうせんせい]へメールを[書|か]く',
      captionVi: 'Lo lắng vì bài kiểm tra Kanji được 51 điểm nên viết email nhờ thầy Sato giới thiệu sách',
    },
    format: 'email',
    checklist: [
      { id: 'c1', labelJp: 'あいさつ・[相手|あいて]への[気遣|きづか]い（お[久|ひさ]しぶりです／お[元気|げんき]ですか）', label: 'Lời chào & hỏi thăm sức khỏe (お久しぶりです / お元気ですか)', keywords: ['久しぶり', '元気', '過ごし'] },
      { id: 'c2', labelJp: '[事情|じじょう]・[理由|りゆう]の[説明|せつめい]（[漢字|かんじ]／ので／ですが）', label: 'Trình bày hoàn cảnh & lý do (漢字 / 必要 / ので / ですが)', keywords: ['漢字', 'ので', 'ですが', 'から'] },
      { id: 'c3', labelJp: 'ていねいな[頼|たの]む[表現|ひょうげん]（[紹介|しょうかい]していただけませんか [等|など]）', label: 'Câu nhờ vả lịch sự (紹介していただけませんか / 教えていただけませんか)', keywords: ['いただけませんか', 'いただけないでしょうか', 'くれませんか', 'ください'] },
      { id: 'c4', labelJp: '[結|むす]びの[言葉|ことば]（よろしくお[願|ねが]いします／お[返事|へんじ]お[待|ま]ちしています）', label: 'Lời kết email lịch sự (よろしくお願いします / お返事お待ちしています)', keywords: ['お願い', '返事'] },
    ],
    sampleJp: `[宛先|あてさき]：sato@school.jp
[件名|けんめい]：[漢字|かんじ]の[本|ほん]についてのお[願|ねが]い

[佐藤|さとう][先生|せんせい]

お[久|ひさ]しぶりです。[去年|きょねん][日本語学校|にほんごがっこう]でお[世話|せわ]になったミンです。お[元気|げんき]ですか。
[今|いま]、[大学|だいがく]の[授業|じゅぎょう]を[受|う]けているところですが、[専門|せんもん]の[言葉|ことば]が[多|おお]くて、[最近|さいきん][漢字|かんじ]の[勉強|べんきょう]が[必要|ひつよう]だと[思|おも]っています。
[図書館|としょかん]や[本屋|ほんや]で[漢字|かんじ]の[本|ほん]を[探|さが]しているのですが、どれがいいかよく[分|わ]かりません。
お[忙|いそが]しいとは[思|おも]いますが、[何|なに]か[良|よ]い[漢字|かんじ]の[本|ほん]があれば[紹介|しょうかい]していただけませんか。

よろしくお[願|ねが]いします。では、お[返事|へんじ]お[待|ま]ちしています。

ミン`,
    sampleVi: `Người nhận: sato@school.jp
Tiêu đề: Nhờ thầy giới thiệu sách học Kanji

Kính gửi thầy Sato,

Lâu rồi em không liên lạc. Em là Minh, năm ngoái từng được thầy dạy ở trường Nhật ngữ ạ. Thầy có khỏe không ạ?
Hiện em đang học các tiết ở đại học, nhưng có nhiều từ chuyên ngành quá nên gần đây em thấy rất cần học thêm chữ Hán.
Em đang tìm sách Kanji ở thư viện và hiệu sách nhưng không rõ cuốn nào tốt.
Em biết thầy rất bận nhưng nếu có cuốn sách chữ Hán nào hay, thầy có thể giới thiệu giúp em được không ạ?

Rất mong nhận được sự giúp đỡ của thầy. Em chờ hồi âm của thầy ạ.

Minh`,
  },
};
