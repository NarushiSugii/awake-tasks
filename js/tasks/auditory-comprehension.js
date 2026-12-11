/**
 * Auditory Comprehension Task Module
 * Registers itself to window.AwakeTaskRegistry (Non-module format)
 *
 * Clinical design for Awake Craniotomy:
 * - Word-to-Picture Matching (10 items, 4 choices using existing stimulus assets + SVG fallback)
 * - Description/Function-to-Picture Matching (10 items, 4 choices)
 * - Auditory Sentence Yes/No Comprehension (10 items, pure auditory without visual naming demand)
 * - Offline Web Speech API (ja-JP) TTS + Examiner oral presentation mode
 * - Compatible with Awake Tasks core (db.js, task-registry.js, app.js) without mutating shared "stimuli" store
 */
(function () {
  const TASK_ID = "auditory-comprehension";
  const TASK_NAME = "Auditory Comprehension";

  // 事前生成した高品質ニューラル音声 (tools/generate_ac_audio.py で作成)。
  // ファイルが無い／再生できない場合のみブラウザ内蔵TTSにフォールバックする。
  const AUDIO_BASE_PATH = "assets/audio/ac/";
  const RATE_OPTIONS = ["0.70", "0.85", "1.00", "1.15", "1.30"];

  const SUBTASK_META = {
    all: {
      label: "すべて（全30問）",
      shortLabel: "全問",
      desc: "単語10・説明文10・Yes/No10",
    },
    word: {
      label: "単語理解（絵4択）",
      shortLabel: "単語理解",
      desc: "聴覚単語 → 絵カード4択（10問）",
    },
    description: {
      label: "機能・説明文理解（絵4択）",
      shortLabel: "説明文理解",
      desc: "用途・特徴文 → 絵カード4択（10問）",
    },
    yesno: {
      label: "短文正誤理解（Yes/No）",
      shortLabel: "短文 Yes/No",
      desc: "聴覚短文の正誤判断（10問）",
    },
  };

  // Shared image paths (reusing existing assets/stimuli/*.png, read-only)
  const STIMULUS_IMAGES = {
    犬: "assets/stimuli/dog.png",
    猫: "assets/stimuli/cat.png",
    車: "assets/stimuli/car.png",
    時計: "assets/stimuli/watch.png",
    電話: "assets/stimuli/phone.png",
    鍵: "assets/stimuli/key.png",
    傘: "assets/stimuli/umbrella.png",
    眼鏡: "assets/stimuli/glasses.png",
    リンゴ: "assets/stimuli/apple.png",
    バナナ: "assets/stimuli/banana.png",
    家: "assets/stimuli/house.png",
    椅子: "assets/stimuli/chair.png",
    机: "assets/stimuli/desk.png",
    本: "assets/stimuli/book.png",
    ハサミ: "assets/stimuli/scissors.png",
    歯ブラシ: "assets/stimuli/toothbrush.png",
    靴: "assets/stimuli/shoe.png",
    帽子: "assets/stimuli/hat.png",
    コップ: "assets/stimuli/cup.png",
    スプーン: "assets/stimuli/spoon.png",
    飛行機: "assets/stimuli/airplane.png",
    自転車: "assets/stimuli/bicycle.png",
    鉛筆: "assets/stimuli/pencil.png",
    テレビ: "assets/stimuli/tv.png",
    冷蔵庫: "assets/stimuli/fridge.png",
    木: "assets/stimuli/tree.png",
    花: "assets/stimuli/flower.png",
    月: "assets/stimuli/moon.png",
    太陽: "assets/stimuli/sun.png",
    鞄: "assets/stimuli/bag.png",
  };

  // Self-contained SVG fallbacks in case any image asset is unavailable
  const STIMULUS_ICONS = {
    犬: '<svg viewBox="0 0 100 100"><path d="M85,35 Q85,15 70,5 Q55,0 40,10 Q25,20 20,45 Q15,40 10,45 T5,65 Q10,85 30,85 L55,85 Q75,85 85,60 Z" fill="#A1887F"/><circle cx="38" cy="38" r="4" fill="#3E2723"/><circle cx="62" cy="38" r="4" fill="#3E2723"/><path d="M40,65 Q50,72 60,65 Z" fill="#FF8A80"/></svg>',
    猫: '<svg viewBox="0 0 100 100"><path d="M50,90 Q30,100 15,90 Q5,60 25,35 L15,5 L40,25 H60 L85,5 L75,35 Q95,60 85,90 Q70,95 50,90 Z" fill="#FFB74D"/><circle cx="38" cy="55" r="4" fill="#333"/><circle cx="62" cy="55" r="4" fill="#333"/><path d="M40,75 Q50,82 60,75" fill="none" stroke="white" stroke-width="2"/></svg>',
    車: '<svg viewBox="0 0 100 100"><path d="M98,68 H2 V55 Q2,45 18,45 L32,22 H68 L82,45 Q98,45 98,55 Z" fill="#E53935"/><circle cx="25" cy="78" r="14" fill="#212121"/><circle cx="75" cy="78" r="14" fill="#212121"/><rect x="35" y="28" width="12" height="15" fill="#BBDEFB"/><rect x="53" y="28" width="12" height="15" fill="#BBDEFB"/></svg>',
    時計: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#ECEFF1" stroke="#455A64" stroke-width="3"/><circle cx="50" cy="50" r="40" fill="white"/><circle cx="50" cy="50" r="3" fill="#263238"/><path d="M50,50 L50,22" stroke="#263238" stroke-width="4"/><path d="M50,50 L74,50" stroke="#263238" stroke-width="3"/></svg>',
    電話: '<svg viewBox="0 0 100 100"><rect x="25" y="10" width="50" height="82" rx="8" fill="#BDBDBD"/><rect x="29" y="16" width="42" height="62" rx="3" fill="#212121"/><circle cx="50" cy="85" r="4" fill="#424242"/></svg>',
    鍵: '<svg viewBox="0 0 100 100"><circle cx="28" cy="50" r="22" fill="#FFD600" stroke="#F57F17" stroke-width="2"/><path d="M45,45 H95 V65 H82 V55 H70 V65 H58 V55 H45 Z" fill="#FFD600" stroke="#F57F17" stroke-width="2"/><circle cx="28" cy="50" r="8" fill="white"/></svg>',
    傘: '<svg viewBox="0 0 100 100"><path d="M50,5 Q5,20 5,60 Q50,50 95,60 Q95,20 50,5 Z" fill="#42A5F5"/><path d="M48,60 V88 Q48,98 38,98 V92 Q44,92 44,88 V60 Z" fill="#5D4037"/></svg>',
    眼鏡: '<svg viewBox="0 0 100 100"><path d="M2,45 H98 V55 H92 V70 Q92,85 70,85 Q50,85 50,70 Q50,85 30,85 Q8,85 8,70 V55 H2 Z" fill="#455A64"/><circle cx="30" cy="65" r="17" fill="#E1F5FE"/><circle cx="70" cy="65" r="17" fill="#E1F5FE"/></svg>',
    リンゴ:
      '<svg viewBox="0 0 100 100"><path d="M50,95 Q15,95 15,50 Q15,15 50,25 Q85,15 85,50 Q85,95 50,95 Z" fill="#FF5252"/><path d="M50,25 V6" stroke="#795548" stroke-width="6"/><path d="M52,6 Q70,6 75,16" fill="#4CAF50"/></svg>',
    バナナ:
      '<svg viewBox="0 0 100 100"><path d="M90,10 Q10,30 15,95 Q45,65 90,10 Z" fill="#FFEB3B" stroke="#FBC02D" stroke-width="2"/></svg>',
    家: '<svg viewBox="0 0 100 100"><path d="M50,10 L4,50 V96 H96 V50 Z" fill="#FFF176"/><path d="M50,10 L6,50 H94 Z" fill="#E53935"/><rect x="42" y="60" width="16" height="36" fill="#8D6E63"/><rect x="16" y="60" width="18" height="18" fill="#BBDEFB"/><rect x="66" y="60" width="18" height="18" fill="#BBDEFB"/></svg>',
    椅子: '<svg viewBox="0 0 100 100"><path d="M25,10 H75 V60 H25 Z M25,60 L15,95 H25 L32,60 Z M68,60 L75,95 H85 L75,60 Z" fill="#8D6E63"/><rect x="32" y="18" width="36" height="35" fill="#A1887F"/></svg>',
    机: '<svg viewBox="0 0 100 100"><rect x="5" y="40" width="90" height="18" fill="#795548"/><path d="M15,58 V95 H28 V58 Z M72,58 V95 H85 V58 Z" fill="#5D4037"/></svg>',
    本: '<svg viewBox="0 0 100 100"><rect x="20" y="10" width="60" height="80" rx="4" fill="#1E88E5"/><path d="M28,10 V90" stroke="white" stroke-width="3"/><rect x="35" y="20" width="35" height="40" fill="#BBDEFB"/></svg>',
    ハサミ:
      '<svg viewBox="0 0 100 100"><path d="M45,45 L95,95 L100,90 L50,40 Z M45,55 L95,5 L100,10 L50,60 Z" fill="#9E9E9E"/><circle cx="25" cy="25" r="20" fill="#E53935"/><circle cx="25" cy="75" r="20" fill="#E53935"/><circle cx="25" cy="25" r="9" fill="white"/><circle cx="25" cy="75" r="9" fill="white"/></svg>',
    歯ブラシ:
      '<svg viewBox="0 0 100 100"><path d="M12,92 L80,24 Q85,19 90,24 L94,28 Q99,33 94,38 L20,100 Z" fill="#03A9F4"/><rect x="74" y="10" width="24" height="18" rx="4" transform="rotate(45,84,20)" fill="#E1F5FE"/></svg>',
    靴: '<svg viewBox="0 0 100 100"><path d="M5,85 H95 L90,55 Q85,45 65,45 V25 H35 V45 Q10,45 5,65 Z" fill="#FF7043"/><path d="M40,55 H80" stroke="white" stroke-width="4"/></svg>',
    帽子: '<svg viewBox="0 0 100 100"><path d="M4,88 Q50,78 96,88 V96 H4 Z" fill="#5D4037"/><path d="M25,88 Q25,20 50,20 Q75,20 75,88 Z" fill="#795548"/><rect x="25" y="73" width="50" height="5" fill="#E53935"/></svg>',
    コップ:
      '<svg viewBox="0 0 100 100"><path d="M25,15 L32,92 Q32,97 50,97 Q68,97 68,92 L75,15 Z" fill="#81D4FA"/><ellipse cx="50" cy="15" rx="25" ry="8" fill="#E1F5FE" stroke="#29B6F6" stroke-width="2"/></svg>',
    スプーン:
      '<svg viewBox="0 0 100 100" transform="rotate(-45,50,50)"><ellipse cx="50" cy="25" rx="16" ry="26" fill="#CFD8DC" stroke="#90A4AE" stroke-width="2"/><rect x="46" y="51" width="8" height="44" rx="4" fill="#CFD8DC" stroke="#90A4AE" stroke-width="2"/></svg>',
    飛行機:
      '<svg viewBox="0 0 100 100"><path d="M5,58 L40,58 L55,8 L65,58 L95,58 V65 L65,65 L55,96 L40,65 L5,65 Z" fill="#ECEFF1" stroke="#607D8B" stroke-width="2"/></svg>',
    自転車:
      '<svg viewBox="0 0 100 100"><circle cx="25" cy="75" r="20" fill="#212121"/><circle cx="75" cy="75" r="20" fill="#212121"/><circle cx="25" cy="75" r="14" fill="white"/><circle cx="75" cy="75" r="14" fill="white"/><path d="M25,75 L46,45 H68 L75,75 M46,45 L52,75 H25" fill="none" stroke="#2E7D32" stroke-width="5"/></svg>',
    鉛筆: '<svg viewBox="0 0 100 100" transform="rotate(45,50,50)"><rect x="42" y="8" width="16" height="70" fill="#FFD600"/><path d="M42,78 L50,96 L58,78 Z" fill="#FFE082"/><rect x="42" y="8" width="16" height="12" fill="#EF9A9A"/></svg>',
    テレビ:
      '<svg viewBox="0 0 100 100"><rect x="6" y="20" width="88" height="64" rx="5" fill="#333"/><rect x="13" y="28" width="64" height="48" rx="2" fill="#E3F2FD"/><circle cx="85" cy="40" r="3" fill="#F44336"/><circle cx="85" cy="52" r="3" fill="#4CAF50"/></svg>',
    冷蔵庫:
      '<svg viewBox="0 0 100 100"><rect x="25" y="6" width="50" height="88" rx="5" fill="#CFD8DC"/><rect x="30" y="13" width="40" height="28" fill="white" opacity="0.6"/><rect x="30" y="48" width="40" height="40" fill="white" opacity="0.6"/><rect x="62" y="22" width="4" height="12" fill="#455A64"/><rect x="62" y="60" width="4" height="18" fill="#455A64"/></svg>',
    木: '<svg viewBox="0 0 100 100"><rect x="44" y="65" width="12" height="32" fill="#795548"/><path d="M50,10 Q10,10 10,45 Q10,70 50,70 Q90,70 90,45 Q90,10 50,10 Z" fill="#4CAF50"/></svg>',
    花: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="14" fill="#FFEB3B"/><path d="M50,15 Q65,30 50,45 Q35,30 50,15 Z M88,50 Q73,65 58,50 Q73,35 88,50 Z M50,85 Q35,70 50,55 Q65,70 50,85 Z M12,50 Q27,35 42,50 Q27,65 12,50 Z" fill="#F06292"/><path d="M50,96 V72" stroke="#4CAF50" stroke-width="4"/></svg>',
    月: '<svg viewBox="0 0 100 100"><path d="M74,12 Q30,12 30,50 Q30,88 74,88 Q50,88 50,50 Q50,12 74,12 Z" fill="#FFF176"/></svg>',
    太陽: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="28" fill="#FFEB3B"/><path d="M50,6 V16 M50,84 V94 M6,50 H16 M84,50 H94 M18,18 L26,26 M74,74 L82,82 M18,82 L26,74 M74,18 L82,26" stroke="#F9A825" stroke-width="6" stroke-linecap="round"/></svg>',
    鞄: '<svg viewBox="0 0 100 100"><rect x="15" y="34" width="70" height="58" rx="8" fill="#8D6E63"/><path d="M35,34 V16 Q35,6 50,6 Q65,6 65,16 V34 H55 V16 Q55,13 50,13 Q45,13 45,16 V34 Z" fill="#5D4037"/><rect x="42" y="58" width="16" height="12" rx="2" fill="#FFD54F"/></svg>',
  };

  // Master item bank (30 items: 10 word, 10 description, 10 yes/no)
  const MASTER_ITEMS = [
    // --- 1. Word-to-Picture Matching (10 items) ---
    {
      id: "ac_w01",
      subtask: "word",
      name: "[単語] 犬",
      prompt: "犬",
      speechText: "いぬ",
      answer: "犬",
      answerLabel: "犬",
      choices: ["犬", "猫", "車", "木"],
    },
    {
      id: "ac_w02",
      subtask: "word",
      name: "[単語] リンゴ",
      prompt: "リンゴ",
      speechText: "りんご",
      answer: "リンゴ",
      answerLabel: "リンゴ",
      choices: ["リンゴ", "バナナ", "花", "太陽"],
    },
    {
      id: "ac_w03",
      subtask: "word",
      name: "[単語] ハサミ",
      prompt: "ハサミ",
      speechText: "はさみ",
      answer: "ハサミ",
      answerLabel: "ハサミ",
      choices: ["ハサミ", "鉛筆", "スプーン", "鍵"],
    },
    {
      id: "ac_w04",
      subtask: "word",
      name: "[単語] 傘",
      prompt: "傘",
      speechText: "かさ",
      answer: "傘",
      answerLabel: "傘",
      choices: ["傘", "帽子", "靴", "鞄"],
    },
    {
      id: "ac_w05",
      subtask: "word",
      name: "[単語] 時計",
      prompt: "時計",
      speechText: "とけい",
      answer: "時計",
      answerLabel: "時計",
      choices: ["時計", "眼鏡", "電話", "鍵"],
    },
    {
      id: "ac_w06",
      subtask: "word",
      name: "[単語] 飛行機",
      prompt: "飛行機",
      speechText: "ひこうき",
      answer: "飛行機",
      answerLabel: "飛行機",
      choices: ["飛行機", "自転車", "車", "家"],
    },
    {
      id: "ac_w07",
      subtask: "word",
      name: "[単語] 椅子",
      prompt: "椅子",
      speechText: "いす",
      answer: "椅子",
      answerLabel: "椅子",
      choices: ["椅子", "机", "本", "テレビ"],
    },
    {
      id: "ac_w08",
      subtask: "word",
      name: "[単語] コップ",
      prompt: "コップ",
      speechText: "コップ",
      answer: "コップ",
      answerLabel: "コップ",
      choices: ["コップ", "スプーン", "歯ブラシ", "冷蔵庫"],
    },
    {
      id: "ac_w09",
      subtask: "word",
      name: "[単語] テレビ",
      prompt: "テレビ",
      speechText: "テレビ",
      answer: "テレビ",
      answerLabel: "テレビ",
      choices: ["テレビ", "冷蔵庫", "電話", "時計"],
    },
    {
      id: "ac_w10",
      subtask: "word",
      name: "[単語] 月",
      prompt: "月",
      speechText: "つき",
      answer: "月",
      answerLabel: "月",
      choices: ["月", "太陽", "花", "木"],
    },

    // --- 2. Description / Function-to-Picture Matching (10 items) ---
    {
      id: "ac_d01",
      subtask: "description",
      name: "[説明] 傘",
      prompt: "雨が降ったときにさすものはどれですか？",
      speechText: "あめがふったときにさすものはどれですか？",
      answer: "傘",
      answerLabel: "傘",
      choices: ["傘", "帽子", "靴", "鞄"],
    },
    {
      id: "ac_d02",
      subtask: "description",
      name: "[説明] ハサミ",
      prompt: "紙を切るときに使う道具はどれですか？",
      speechText: "かみをきるときにつかうどうぐはどれですか？",
      answer: "ハサミ",
      answerLabel: "ハサミ",
      choices: ["ハサミ", "鉛筆", "本", "スプーン"],
    },
    {
      id: "ac_d03",
      subtask: "description",
      name: "[説明] 鉛筆",
      prompt: "字を書くときに使うものはどれですか？",
      speechText: "じをかくときにつかうものはどれですか？",
      answer: "鉛筆",
      answerLabel: "鉛筆",
      choices: ["鉛筆", "歯ブラシ", "ハサミ", "スプーン"],
    },
    {
      id: "ac_d04",
      subtask: "description",
      name: "[説明] 冷蔵庫",
      prompt: "食べ物を冷やしておく家電はどれですか？",
      speechText: "たべものをひやしておくかでんはどれですか？",
      answer: "冷蔵庫",
      answerLabel: "冷蔵庫",
      choices: ["冷蔵庫", "テレビ", "電話", "時計"],
    },
    {
      id: "ac_d05",
      subtask: "description",
      name: "[説明] 電話",
      prompt: "遠くの人と話すときに使うものはどれですか？",
      speechText: "とおくのひととはなすときにつかうものはどれですか？",
      answer: "電話",
      answerLabel: "電話",
      choices: ["電話", "テレビ", "時計", "本"],
    },
    {
      id: "ac_d06",
      subtask: "description",
      name: "[説明] 鍵",
      prompt: "ドアを開けたり閉めたりするときに使うものはどれですか？",
      speechText: "ドアをあけたりしめたりするときにつかうものはどれですか？",
      answer: "鍵",
      answerLabel: "鍵",
      choices: ["鍵", "眼鏡", "時計", "鞄"],
    },
    {
      id: "ac_d07",
      subtask: "description",
      name: "[説明] 歯ブラシ",
      prompt: "歯を磨くときに使うものはどれですか？",
      speechText: "はをみがくときにつかうものはどれですか？",
      answer: "歯ブラシ",
      answerLabel: "歯ブラシ",
      choices: ["歯ブラシ", "スプーン", "コップ", "鉛筆"],
    },
    {
      id: "ac_d08",
      subtask: "description",
      name: "[説明] コップ",
      prompt: "水を飲むときに使うものはどれですか？",
      speechText: "みずをのむときにつかうものはどれですか？",
      answer: "コップ",
      answerLabel: "コップ",
      choices: ["コップ", "スプーン", "バナナ", "リンゴ"],
    },
    {
      id: "ac_d09",
      subtask: "description",
      name: "[説明] 飛行機",
      prompt: "空を飛んで遠くへ行く乗り物はどれですか？",
      speechText: "そらをとんでとおくへいくのりものはどれですか？",
      answer: "飛行機",
      answerLabel: "飛行機",
      choices: ["飛行機", "車", "自転車", "家"],
    },
    {
      id: "ac_d10",
      subtask: "description",
      name: "[説明] 眼鏡",
      prompt: "目が見えにくいときにかけるものはどれですか？",
      speechText: "めがみえにくいときにかけるものはどれですか？",
      answer: "眼鏡",
      answerLabel: "眼鏡",
      choices: ["眼鏡", "帽子", "靴", "時計"],
    },

    // --- 3. Auditory Sentence Yes/No Comprehension (10 items) ---
    {
      id: "ac_y01",
      subtask: "yesno",
      name: "[Yes/No] リンゴは果物ですか？",
      prompt: "リンゴは果物ですか？",
      speechText: "リンゴはくだものですか？",
      answer: "yes",
      answerLabel: "はい",
    },
    {
      id: "ac_y02",
      subtask: "yesno",
      name: "[Yes/No] 犬は空を飛びますか？",
      prompt: "犬は空を飛びますか？",
      speechText: "いぬはそらをとびますか？",
      answer: "no",
      answerLabel: "いいえ",
    },
    {
      id: "ac_y03",
      subtask: "yesno",
      name: "[Yes/No] 冬は夏より寒いですか？",
      prompt: "冬は夏より寒いですか？",
      speechText: "ふゆはなつよりさむいですか？",
      answer: "yes",
      answerLabel: "はい",
    },
    {
      id: "ac_y04",
      subtask: "yesno",
      name: "[Yes/No] 靴は頭にかぶるものですか？",
      prompt: "靴は頭にかぶるものですか？",
      speechText: "くつはあたまにかぶるものですか？",
      answer: "no",
      answerLabel: "いいえ",
    },
    {
      id: "ac_y05",
      subtask: "yesno",
      name: "[Yes/No] 太陽は昼間に出ますか？",
      prompt: "太陽は昼間に出ますか？",
      speechText: "たいようはひるまにでますか？",
      answer: "yes",
      answerLabel: "はい",
    },
    {
      id: "ac_y06",
      subtask: "yesno",
      name: "[Yes/No] スプーンは紙を切る道具ですか？",
      prompt: "スプーンは紙を切る道具ですか？",
      speechText: "スプーンはかみをきるどうぐですか？",
      answer: "no",
      answerLabel: "いいえ",
    },
    {
      id: "ac_y07",
      subtask: "yesno",
      name: "[Yes/No] 魚は水の中で泳ぎますか？",
      prompt: "魚は水の中で泳ぎますか？",
      speechText: "さかなはみずのなかでおよぎますか？",
      answer: "yes",
      answerLabel: "はい",
    },
    {
      id: "ac_y08",
      subtask: "yesno",
      name: "[Yes/No] 自転車には羽がありますか？",
      prompt: "自転車には羽がありますか？",
      speechText: "じてんしゃにははねがありますか？",
      answer: "no",
      answerLabel: "いいえ",
    },
    {
      id: "ac_y09",
      subtask: "yesno",
      name: "[Yes/No] 歯ブラシは歯を磨くときに使いますか？",
      prompt: "歯ブラシは歯を磨くときに使いますか？",
      speechText: "はブラシははをみがくときにつかいますか？",
      answer: "yes",
      answerLabel: "はい",
    },
    {
      id: "ac_y10",
      subtask: "yesno",
      name: "[Yes/No] 冷蔵庫は食べ物を温める機械ですか？",
      prompt: "冷蔵庫は食べ物を温める機械ですか？",
      speechText: "れいぞうこはたべものをあたためるきかいですか？",
      answer: "no",
      answerLabel: "いいえ",
    },
  ];

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  class AuditoryComprehensionTask {
    constructor() {
      this.id = TASK_ID;
      this.name = TASK_NAME;
      this.description =
        "聴性理解課題（30問・単語/説明文4択/Yes-No・術前採用選択／術中評価）";
      this.app = null;
      this.session = null;

      // Persistent preferences (stored under ac_ prefix in localStorage)
      this.ttsEnabled = localStorage.getItem("ac_tts_enabled") !== "false";
      const storedRate = parseFloat(localStorage.getItem("ac_tts_rate") || "1.00");
      this.ttsRate = this.normalizeRate(storedRate);
      this.audioEl = null;
      this.showPromptText =
        localStorage.getItem("ac_show_prompt") === "true" || !this.ttsEnabled;
      this.selectedSubtask = localStorage.getItem("ac_subtask") || "all";
      if (!SUBTASK_META[this.selectedSubtask]) this.selectedSubtask = "all";

      this.jaVoice = null;
      this.isSpeaking = false;
      this.autoSpeakTimer = null;
      this.nextDelayTimer = null;
    }

    async init(app) {
      this.app = app;
      this.initSpeechVoices();
    }

    normalizeRate(rate) {
      if (Number.isNaN(rate)) return 1.0;
      let closest = parseFloat(RATE_OPTIONS[0]);
      let minDiff = Math.abs(rate - closest);
      for (let i = 1; i < RATE_OPTIONS.length; i++) {
        const candidate = parseFloat(RATE_OPTIONS[i]);
        const diff = Math.abs(rate - candidate);
        if (diff < minDiff) {
          minDiff = diff;
          closest = candidate;
        }
      }
      return closest;
    }

    setSpeechRate(rateValue) {
      const parsed = this.normalizeRate(parseFloat(rateValue));
      this.ttsRate = parsed;
      localStorage.setItem("ac_tts_rate", parsed.toFixed(2));
      if (this.audioEl) {
        try {
          this.audioEl.playbackRate = this.ttsRate;
        } catch (err) {
          // ignore
        }
      }
    }

    renderRateOptionsHtml() {
      return RATE_OPTIONS.map(
        (v) =>
          `<option value="${v}" ${Math.abs(parseFloat(v) - this.ttsRate) < 0.01 ? "selected" : ""}>${v}x</option>`,
      ).join("");
    }

    initSpeechVoices() {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      // 聞き取りやすい高品質音声を優先して選ぶ（ニューラル/Natural/Google/Kyoko 等）
      const scoreVoice = (v) => {
        const name = (v.name || "").toLowerCase();
        let score = 0;
        if (/natural|neural|online/.test(name)) score += 100;
        if (/nanami|keita|google|kyoko|o-ren|siri|enhanced|premium/.test(name))
          score += 50;
        if (/haruka|ayumi|ichiro|sayaka/.test(name)) score += 10;
        return score;
      };
      const pickVoice = () => {
        const voices = (window.speechSynthesis.getVoices() || []).filter(
          (v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith("ja"),
        );
        voices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
        this.jaVoice = voices[0] || null;
      };
      pickVoice();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
      }
    }

    hasSpeechSupport() {
      return typeof window !== "undefined" && "speechSynthesis" in window;
    }

    stopSpeech() {
      if (this.autoSpeakTimer) {
        clearTimeout(this.autoSpeakTimer);
        this.autoSpeakTimer = null;
      }
      if (this.audioEl) {
        try {
          this.audioEl.onended = null;
          this.audioEl.onerror = null;
          this.audioEl.pause();
        } catch (err) {
          // ignore
        }
        this.audioEl = null;
      }
      if (this.hasSpeechSupport()) {
        try {
          window.speechSynthesis.cancel();
        } catch (err) {
          // Ignore browser cancel errors
        }
      }
      this.isSpeaking = false;
      const speakBtn = document.getElementById("ac-speak-btn");
      if (speakBtn) speakBtn.classList.remove("ac-speaking");
    }

    clearTimers() {
      if (this.autoSpeakTimer) {
        clearTimeout(this.autoSpeakTimer);
        this.autoSpeakTimer = null;
      }
      if (this.nextDelayTimer) {
        clearTimeout(this.nextDelayTimer);
        this.nextDelayTimer = null;
      }
    }

    // 問題の音声を再生：生成済み音声ファイル優先、失敗時はブラウザTTSへ
    speakItem(item, isReplay) {
      if (!item) return;
      this.stopSpeech();
      if (isReplay && this.session) {
        this.session.currentReplays++;
      }

      const speakBtn = document.getElementById("ac-speak-btn");
      const fallback = () => {
        if (this.audioEl !== audio) return;
        this.audioEl = null;
        this.speakText(item.speechText || item.prompt, false);
      };

      const audio = new Audio(`${AUDIO_BASE_PATH}${item.id}.mp3`);
      audio.playbackRate = this.ttsRate;
      this.audioEl = audio;
      audio.onplay = () => {
        this.isSpeaking = true;
        if (speakBtn) speakBtn.classList.add("ac-speaking");
      };
      audio.onended = () => {
        this.isSpeaking = false;
        const btn = document.getElementById("ac-speak-btn");
        if (btn) btn.classList.remove("ac-speaking");
      };
      audio.onerror = fallback;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => fallback());
      }
    }

    speakText(text, isReplay) {
      if (!this.hasSpeechSupport() || !text) return;
      if (!this.audioEl) this.stopSpeech();

      if (isReplay && this.session) {
        this.session.currentReplays++;
      }

      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "ja-JP";
        utter.rate = this.ttsRate;
        utter.pitch = 1.0;
        if (this.jaVoice) {
          utter.voice = this.jaVoice;
        }

        utter.onstart = () => {
          this.isSpeaking = true;
          const btn = document.getElementById("ac-speak-btn");
          if (btn) btn.classList.add("ac-speaking");
        };
        const onFinish = () => {
          this.isSpeaking = false;
          const btn = document.getElementById("ac-speak-btn");
          if (btn) btn.classList.remove("ac-speaking");
        };
        utter.onend = onFinish;
        utter.onerror = onFinish;

        window.speechSynthesis.speak(utter);
      } catch (err) {
        this.isSpeaking = false;
      }
    }

    isMatchingSession(sessionData) {
      return sessionData && sessionData.taskId === TASK_ID;
    }

    getItemsBySubtask(subtaskKey) {
      if (!subtaskKey || subtaskKey === "all") {
        return MASTER_ITEMS.slice();
      }
      return MASTER_ITEMS.filter((item) => item.subtask === subtaskKey);
    }

    getMasterItemById(id) {
      return MASTER_ITEMS.find((item) => item.id === id) || null;
    }

    getStimulusSvg(name) {
      return (
        STIMULUS_ICONS[name] ||
        '<svg viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/></svg>'
      );
    }

    getStimulusMediaHtml(name) {
      if (STIMULUS_IMAGES[name]) {
        return `<img src="${escapeHtml(STIMULUS_IMAGES[name])}" alt="${escapeHtml(name)}" class="ac-stimulus-photo" data-ac-name="${escapeHtml(name)}">`;
      }
      return this.getStimulusSvg(name);
    }

    bindImageFallbacks(rootEl) {
      if (!rootEl) return;
      rootEl.querySelectorAll("img.ac-stimulus-photo").forEach((img) => {
        img.addEventListener(
          "error",
          () => {
            const name = img.getAttribute("data-ac-name") || "";
            const parent = img.parentElement;
            if (parent) {
              parent.innerHTML = this.getStimulusSvg(name);
            }
          },
          { once: true },
        );
      });
    }

    async getPreSessions(patientId) {
      const allSessions = await this.app.db.getAll("sessions");
      return allSessions
        .filter(
          (s) =>
            s.patientId === patientId &&
            this.isMatchingSession(s) &&
            s.type === "pre",
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    getStoredAdoptedIds(patientId) {
      try {
        const raw = localStorage.getItem(`ac_adopted_${patientId}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
      } catch (err) {
        return null;
      }
    }

    saveStoredAdoptedIds(patientId, adoptedIds) {
      try {
        localStorage.setItem(
          `ac_adopted_${patientId}`,
          JSON.stringify(adoptedIds),
        );
      } catch (err) {
        // ignore storage quota errors
      }
    }

    getAdoptedIdsFromPreSession(preSession) {
      if (!preSession) return [];
      if (Array.isArray(preSession.adoptedIds)) {
        return preSession.adoptedIds.slice();
      }
      if (!Array.isArray(preSession.results)) return [];
      return preSession.results
        .filter((r) => r.selected !== false)
        .filter((r) => r.selected === true || r.result === "correct")
        .map((r) => r.id);
    }

    getAdoptedIdsForPatient(patientId, preSessions) {
      if (preSessions && preSessions.length > 0) {
        return this.getAdoptedIdsFromPreSession(preSessions[0]);
      }
      const stored = this.getStoredAdoptedIds(patientId);
      return stored || [];
    }

    buildLatestResultMap(preSessions) {
      // preSessions are sorted newest-first; keep the most recent recorded result per item ID
      const map = new Map();
      (preSessions || []).forEach((s) => {
        (s.results || []).forEach((r) => {
          if (r && r.id && !map.has(r.id)) {
            map.set(r.id, r);
          }
        });
      });
      return map;
    }

    async openLauncher(patient, app) {
      this.app = app;
      const preSessions = await this.getPreSessions(patient.id);
      const latestPre = preSessions.length > 0 ? preSessions[0] : null;
      const adoptedIds = this.getAdoptedIdsForPatient(patient.id, preSessions);
      const hasAdoptionConfig =
        Boolean(latestPre) || this.getStoredAdoptedIds(patient.id) !== null;

      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");

      const renderLauncher = () => {
        const filteredItems = this.getItemsBySubtask(this.selectedSubtask);
        const adoptedInFilter = hasAdoptionConfig
          ? filteredItems.filter((item) => adoptedIds.includes(item.id)).length
          : 0;

        const statusText = latestPre
          ? `最新術前データあり（全採用: ${adoptedIds.length}問 ／ 選択範囲内の採用: ${adoptedInFilter}問）`
          : hasAdoptionConfig
            ? `術中採用設定あり（全採用: ${adoptedIds.length}問 ／ 選択範囲内の採用: ${adoptedInFilter}問）`
            : "術前練習データはまだありません。「正答確認・術中採用設定」から全30問の確認・事前採用も可能です。";

        modal.innerHTML = `
          <div class="modal-content ac-launcher-modal">
            <h2>${escapeHtml(TASK_NAME)}: ${escapeHtml(patient.id)}</h2>
            <p class="ac-launcher-subtitle">聴覚提示された単語・説明文・短文の理解を評価します。</p>

            <div class="ac-setting-section">
              <div class="ac-setting-title">出題範囲</div>
              <div class="ac-subtask-grid">
                ${["all", "word", "description", "yesno"]
                  .map((key) => {
                    const meta = SUBTASK_META[key];
                    const activeClass =
                      this.selectedSubtask === key ? "ac-active" : "";
                    return `
                      <button type="button" class="ac-subtask-option ${activeClass}" data-ac-subtask="${key}">
                        <span class="ac-subtask-option-label">${escapeHtml(meta.label)}</span>
                        <span class="ac-subtask-option-meta">${escapeHtml(meta.desc)}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            </div>

            <div class="ac-setting-section">
              <div class="ac-setting-title">音声提示設定</div>
              <div class="ac-audio-settings-row">
                <label class="ac-toggle-label">
                  <input type="checkbox" id="ac-opt-tts" ${this.ttsEnabled ? "checked" : ""}>
                  自動音声読み上げ (TTS)
                </label>
                <div class="ac-rate-control">
                  <span>話速</span>
                  <select id="ac-opt-rate" class="ac-rate-select">
                    ${this.renderRateOptionsHtml()}
                  </select>
                </div>
              </div>
              <div class="ac-audio-settings-row" style="margin-top: 8px;">
                <label class="ac-toggle-label">
                  <input type="checkbox" id="ac-opt-show-prompt" ${this.showPromptText ? "checked" : ""}>
                  読上文を画面に表示する（検者口頭読み上げ用）
                </label>
              </div>
              <div class="ac-status-note">${escapeHtml(statusText)}</div>
            </div>

            <div class="modal-actions ac-launcher-actions">
              <button class="btn btn-primary" id="ac-start-pre">術前練習 (${escapeHtml(SUBTASK_META[this.selectedSubtask].shortLabel)} / ${filteredItems.length}問)</button>
              <button class="btn btn-secondary" id="ac-review-pre">正答確認・術中採用設定 (全${MASTER_ITEMS.length}問一覧)</button>
              <button class="btn btn-mapping" id="ac-start-intra-mapping">術中評価：マッピング用 (採用済みの問題のみ${hasAdoptionConfig ? `: ${adoptedInFilter}問` : ""})</button>
              <button class="btn btn-success" id="ac-start-intra-monitoring">術中評価：モニタリング用 (採用済みの問題のみ${hasAdoptionConfig ? `: ${adoptedInFilter}問` : ""})</button>
              <button class="btn" id="ac-modal-close">戻る</button>
            </div>
          </div>
        `;

        modal.querySelectorAll("[data-ac-subtask]").forEach((btn) => {
          btn.onclick = () => {
            this.selectedSubtask = btn.getAttribute("data-ac-subtask");
            localStorage.setItem("ac_subtask", this.selectedSubtask);
            renderLauncher();
          };
        });

        const ttsCheckbox = document.getElementById("ac-opt-tts");
        if (ttsCheckbox) {
          ttsCheckbox.onchange = (e) => {
            this.ttsEnabled = e.target.checked;
            localStorage.setItem("ac_tts_enabled", String(this.ttsEnabled));
            // When turning TTS off (examiner oral mode), default to showing prompt text
            if (!this.ttsEnabled && !this.showPromptText) {
              this.showPromptText = true;
              localStorage.setItem("ac_show_prompt", "true");
              renderLauncher();
            }
          };
        }

        const rateSelect = document.getElementById("ac-opt-rate");
        if (rateSelect) {
          rateSelect.onchange = (e) => {
            this.setSpeechRate(e.target.value);
          };
        }

        const promptCheckbox = document.getElementById("ac-opt-show-prompt");
        if (promptCheckbox) {
          promptCheckbox.onchange = (e) => {
            this.showPromptText = e.target.checked;
            localStorage.setItem("ac_show_prompt", String(this.showPromptText));
          };
        }

        document.getElementById("ac-modal-close").onclick = () =>
          app.showTaskSelectorModal(patient);

        document.getElementById("ac-start-pre").onclick = () => {
          modal.classList.add("hidden");
          this.startSession(patient, "pre", this.selectedSubtask);
        };

        document.getElementById("ac-review-pre").onclick = () => {
          this.openCatalogReview(patient, latestPre, preSessions, app);
        };

        const launchIntra = (intraMode) => {
          if (!hasAdoptionConfig) {
            if (
              !confirm(
                "術前練習および採用設定のデータがありません。選択した範囲の全ての刺激を提示しますか？",
              )
            ) {
              return;
            }
          } else if (adoptedInFilter === 0) {
            if (
              !confirm(
                "選択した範囲内に採用済みの問題がありません。選択した範囲の全ての刺激を提示しますか？",
              )
            ) {
              return;
            }
          }
          modal.classList.add("hidden");
          this.startSession(patient, "intra", this.selectedSubtask, intraMode);
        };

        document.getElementById("ac-start-intra-mapping").onclick = () =>
          launchIntra("mapping");
        document.getElementById("ac-start-intra-monitoring").onclick = () =>
          launchIntra("monitoring");
      };

      renderLauncher();
    }

    async startSession(patient, type, subtaskFilter, intraMode = null) {
      const filterKey = subtaskFilter || "all";
      const basePool = this.getItemsBySubtask(filterKey);
      let sessionItems = basePool.slice();

      if (type === "intra") {
        const preSessions = await this.getPreSessions(patient.id);
        const adoptedIds = this.getAdoptedIdsForPatient(patient.id, preSessions);
        const adoptedPool = basePool.filter((item) =>
          adoptedIds.includes(item.id),
        );
        if (adoptedPool.length > 0) {
          sessionItems = adoptedPool;
        }
      }

      // Shuffle item order and pre-shuffle 4-choice options per trial so re-renders keep positions stable
      const preparedItems = shuffleArray(sessionItems).map((item) => ({
        ...item,
        shuffledChoices: Array.isArray(item.choices)
          ? shuffleArray(item.choices)
          : null,
      }));

      this.clearTimers();
      this.stopSpeech();

      this.session = {
        patientId: patient.id,
        type,
        intraMode: type === "intra" ? intraMode || "monitoring" : null,
        subtaskFilter: filterKey,
        items: preparedItems,
        currentIndex: 0,
        results: [],
        date: new Date().toISOString(),
        showAnswer: false,
        awaitingNext: false,
        waitingNextDelay: false,
        spokenForIndex: -1,
        trialStartedAt: Date.now(),
        currentReplays: 0,
      };

      this.app.setSessionActive(true);
      this.renderSession();
    }

    recordAnswer(resultValue, chosenValue) {
      if (!this.session || this.session.awaitingNext) return;
      const item = this.session.items[this.session.currentIndex];
      if (!item) return;

      this.stopSpeech();

      const responseTimeMs = Math.max(
        0,
        Date.now() - (this.session.trialStartedAt || Date.now()),
      );

      this.session.results.push({
        id: item.id,
        name: item.name,
        subtask: item.subtask,
        prompt: item.prompt,
        expected: item.answer,
        expectedLabel: item.answerLabel,
        chosen: chosenValue || null,
        result: resultValue,
        responseTimeMs,
        replays: this.session.currentReplays || 0,
      });

      if (this.session.type === "pre") {
        this.session.currentIndex++;
        this.session.showAnswer = false;
        this.session.currentReplays = 0;
        this.renderSession();
      } else {
        this.session.awaitingNext = true;
        this.renderSession();
      }
    }

    renderSession() {
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      if (!this.session) return;
      if (this.session.currentIndex >= this.session.items.length) {
        this.finishSession();
        return;
      }

      const item = this.session.items[this.session.currentIndex];
      const isNewTrial =
        this.session.spokenForIndex !== this.session.currentIndex &&
        !this.session.awaitingNext;

      if (isNewTrial) {
        this.session.trialStartedAt = Date.now();
        this.session.currentReplays = 0;
      }

      let screen = document.getElementById("ac-session-screen");
      if (!screen) {
        screen = document.createElement("div");
        screen.id = "ac-session-screen";
        document.body.appendChild(screen);
      }

      const total = this.session.items.length;
      const progress = (this.session.currentIndex / total) * 100;
      const isAwaiting = this.session.awaitingNext;
      const isPre = this.session.type === "pre";
      const subtaskBadgeLabel = SUBTASK_META[item.subtask]
        ? SUBTASK_META[item.subtask].shortLabel
        : "";

      const renderStimulusHtml = () => {
        if (item.subtask === "yesno") {
          const highlightYes =
            isPre && this.session.showAnswer && item.answer === "yes";
          const highlightNo =
            isPre && this.session.showAnswer && item.answer === "no";
          return `
            <div class="ac-yesno-wrapper">
              <div class="ac-yesno-instruction">質問を聞いて「はい」または「いいえ」でお答えください</div>
              <div class="ac-yesno-grid">
                <button type="button" class="ac-yesno-btn ac-yesno-yes ${highlightYes ? "ac-answer-highlight" : ""}" data-ac-yesno="yes">
                  <span class="ac-yesno-symbol">○</span>
                  <span class="ac-yesno-text">はい</span>
                </button>
                <button type="button" class="ac-yesno-btn ac-yesno-no ${highlightNo ? "ac-answer-highlight" : ""}" data-ac-yesno="no">
                  <span class="ac-yesno-symbol">×</span>
                  <span class="ac-yesno-text">いいえ</span>
                </button>
              </div>
            </div>
          `;
        }

        const choices = item.shuffledChoices || item.choices || [];
        return `
          <div class="ac-choice-grid">
            ${choices
              .map((choiceName, idx) => {
                const isTarget = choiceName === item.answer;
                const highlightClass =
                  isPre && this.session.showAnswer && isTarget
                    ? "ac-answer-highlight"
                    : "";
                return `
                  <button type="button" class="ac-choice-card ${highlightClass}" data-ac-choice="${escapeHtml(choiceName)}">
                    <span class="ac-choice-index">${idx + 1}</span>
                    <div class="ac-choice-media">${this.getStimulusMediaHtml(choiceName)}</div>
                    ${
                      isPre && this.session.showAnswer && isTarget
                        ? `<div class="ac-choice-caption">${escapeHtml(choiceName)}</div>`
                        : ""
                    }
                  </button>
                `;
              })
              .join("")}
          </div>
        `;
      };

      screen.innerHTML = `
        <div class="ac-progress-bar" style="width: ${progress}%"></div>

        <div class="ac-session-header">
          <div class="ac-session-brand-row">
            <div class="ac-session-brand">AUDITORY COMPREHENSION TASK</div>
            <div class="ac-header-tools">
              <label class="ac-session-rate-wrap">
                <span>話速</span>
                <select id="ac-session-rate" class="ac-session-rate-select" aria-label="音声読み上げ速度">
                  ${this.renderRateOptionsHtml()}
                </select>
              </label>
              <button type="button" class="ac-tool-btn ${this.showPromptText ? "ac-tool-active" : ""}" id="ac-toggle-prompt">
                ${this.showPromptText ? "読上文: 表示" : "読上文: 非表示"}
              </button>
              <button type="button" class="ac-tool-btn ${this.ttsEnabled ? "ac-tool-active" : ""}" id="ac-toggle-tts">
                ${this.ttsEnabled ? "自動音声: ON" : "自動音声: OFF"}
              </button>
              <button type="button" class="btn btn-danger ac-abort-btn" id="ac-abort-session">中断</button>
            </div>
          </div>
          <div class="ac-session-info-row">
            <div class="ac-session-meta">
              <span>${isPre ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"} / ${escapeHtml(this.session.patientId)} / ${this.session.currentIndex + 1} / ${total} 問目</span>
              <span class="ac-subtask-badge ac-subtask-badge-${escapeHtml(item.subtask)}">${escapeHtml(subtaskBadgeLabel)}</span>
            </div>
          </div>
        </div>

        <div class="ac-audio-bar ${isAwaiting ? "ac-hidden-stimulus" : ""}">
          <button type="button" class="ac-speak-btn ${this.isSpeaking ? "ac-speaking" : ""}" id="ac-speak-btn">
            <span>&#128266;</span>
            <span>音声を再生</span>
          </button>
          ${
            this.showPromptText
              ? `
                <div class="ac-prompt-box">
                  <span class="ac-prompt-label">読上文</span>
                  <span class="ac-prompt-text">${escapeHtml(item.prompt)}</span>
                </div>
              `
              : `<span class="ac-prompt-hidden-hint">※ 視覚読解防止のため読上文を非表示中</span>`
          }
        </div>

        <div class="ac-stimulus-area ${isAwaiting ? "ac-hidden-stimulus" : ""}">
          ${renderStimulusHtml()}
          ${
            isPre
              ? `
                <div class="ac-answer-bar">
                  ${
                    this.session.showAnswer
                      ? `<span class="ac-answer-text">正解: ${escapeHtml(item.answerLabel)}</span>`
                      : `<button type="button" class="ac-show-answer-btn" id="ac-show-answer-btn">正解を表示</button>`
                  }
                </div>
              `
              : ""
          }
        </div>

        <div class="ac-controls">
          ${
            isAwaiting
              ? `<button type="button" class="btn btn-primary ac-next-btn" id="ac-next-card-btn" ${this.session.waitingNextDelay ? "disabled" : ""}>${this.session.waitingNextDelay ? "待機中..." : "次へ"}</button>`
              : `
                <button type="button" class="ac-capture-btn" data-ac-res="incorrect">誤答</button>
                <button type="button" class="ac-capture-btn" data-ac-res="correct">正答</button>
              `
          }
        </div>
      `;

      this.bindImageFallbacks(screen);

      // Header buttons
      document.getElementById("ac-abort-session").onclick = () => {
        if (confirm("中断しますか？ここまでの記録は保存されます。")) {
          this.finishSession();
        }
      };

      const sessionRateSelect = document.getElementById("ac-session-rate");
      if (sessionRateSelect) {
        sessionRateSelect.onchange = (e) => {
          this.setSpeechRate(e.target.value);
        };
      }

      document.getElementById("ac-toggle-prompt").onclick = () => {
        this.showPromptText = !this.showPromptText;
        localStorage.setItem("ac_show_prompt", String(this.showPromptText));
        this.renderSession();
      };

      const toggleTtsBtn = document.getElementById("ac-toggle-tts");
      if (toggleTtsBtn) {
        toggleTtsBtn.onclick = () => {
          this.ttsEnabled = !this.ttsEnabled;
          localStorage.setItem("ac_tts_enabled", String(this.ttsEnabled));
          if (!this.ttsEnabled) {
            this.stopSpeech();
            if (!this.showPromptText) {
              this.showPromptText = true;
              localStorage.setItem("ac_show_prompt", "true");
            }
          }
          this.renderSession();
        };
      }

      // Awaiting next screen (intra-op)
      if (isAwaiting) {
        const nextBtn = document.getElementById("ac-next-card-btn");
        nextBtn.onclick = () => {
          if (this.session.waitingNextDelay || this.nextDelayTimer) return;
          this.session.waitingNextDelay = true;
          nextBtn.disabled = true;
          nextBtn.textContent = "待機中...";
          const delayMs = Math.max(0, (this.app.nextDelay || 0) * 1000);
          this.nextDelayTimer = setTimeout(() => {
            this.nextDelayTimer = null;
            if (!this.session) return;
            this.session.currentIndex++;
            this.session.awaitingNext = false;
            this.session.waitingNextDelay = false;
            this.session.showAnswer = false;
            this.session.currentReplays = 0;
            this.renderSession();
          }, delayMs);
        };
        return;
      }

      // Speak button
      const speakBtn = document.getElementById("ac-speak-btn");
      if (speakBtn) {
        speakBtn.onclick = () => {
          this.speakItem(item, true);
        };
      }

      // Auto-speak once per new trial when TTS is enabled
      if (isNewTrial) {
        this.session.spokenForIndex = this.session.currentIndex;
        if (this.ttsEnabled) {
          this.autoSpeakTimer = setTimeout(() => {
            this.autoSpeakTimer = null;
            if (
              this.session &&
              !this.session.awaitingNext &&
              this.session.currentIndex === this.session.spokenForIndex
            ) {
              this.speakItem(item, false);
            }
          }, 150);
        }
      }

      // Show answer button (pre-op)
      const showAnswerBtn = document.getElementById("ac-show-answer-btn");
      if (showAnswerBtn) {
        showAnswerBtn.onclick = () => {
          this.session.showAnswer = true;
          this.renderSession();
        };
      }

      // Direct patient tap on 4-choice picture cards
      screen.querySelectorAll("[data-ac-choice]").forEach((cardBtn) => {
        cardBtn.onclick = () => {
          const chosen = cardBtn.getAttribute("data-ac-choice");
          const isCorrect = chosen === item.answer;
          this.recordAnswer(isCorrect ? "correct" : "incorrect", chosen);
        };
      });

      // Direct tap on Yes / No buttons
      screen.querySelectorAll("[data-ac-yesno]").forEach((ynBtn) => {
        ynBtn.onclick = () => {
          const chosenKey = ynBtn.getAttribute("data-ac-yesno");
          const isCorrect = chosenKey === item.answer;
          this.recordAnswer(
            isCorrect ? "correct" : "incorrect",
            chosenKey === "yes" ? "はい" : "いいえ",
          );
        };
      });

      // Examiner direct scoring buttons (correct / incorrect)
      screen.querySelectorAll("[data-ac-res]").forEach((resBtn) => {
        resBtn.onclick = () => {
          const res = resBtn.getAttribute("data-ac-res");
          this.recordAnswer(res, null);
        };
      });
    }

    async finishSession() {
      if (!this.session) return;
      this.clearTimers();
      this.stopSpeech();

      const results = this.session.results;
      const correctCount = results.filter((r) => r.result === "correct").length;
      const totalCount = results.length;

      const sessionData = {
        taskId: TASK_ID,
        taskName: TASK_NAME,
        patientId: this.session.patientId,
        type: this.session.type,
        intraMode: this.session.intraMode || null,
        date: this.session.date,
        subtaskFilter: this.session.subtaskFilter,
        results: results,
        correctCount,
        totalCount,
      };

      const id = await this.app.db.put("sessions", sessionData);
      sessionData.sessionId = id;

      const screen = document.getElementById("ac-session-screen");
      if (screen) screen.remove();

      const finishedType = this.session.type;
      this.session = null;
      this.app.setSessionActive(false);

      if (finishedType === "pre") {
        this.openSessionReview(sessionData, this.app);
      } else {
        const rate =
          totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
        alert(`終了しました\n正答率: ${rate}% (${correctCount}/${totalCount})`);
        this.app.render();
      }
    }

    buildSummaryHtml(results) {
      const total = results.length;
      const correct = results.filter((r) => r.result === "correct").length;
      const overallRate = total > 0 ? Math.round((correct / total) * 100) : 0;

      const chips = [
        `<span class="ac-summary-chip">全体: ${overallRate}% (${correct}/${total})</span>`,
      ];

      ["word", "description", "yesno"].forEach((key) => {
        const sub = results.filter((r) => r.subtask === key);
        if (sub.length > 0) {
          const subCorrect = sub.filter((r) => r.result === "correct").length;
          const subRate = Math.round((subCorrect / sub.length) * 100);
          chips.push(
            `<span class="ac-summary-chip">${escapeHtml(SUBTASK_META[key].shortLabel)}: ${subRate}% (${subCorrect}/${sub.length})</span>`,
          );
        }
      });

      return `<div class="ac-review-summary">${chips.join("")}</div>`;
    }

    async openCatalogReview(patient, latestPre, preSessions, app) {
      const resultMap = this.buildLatestResultMap(preSessions);
      const initialAdopted = this.getAdoptedIdsForPatient(
        patient.id,
        preSessions,
      );
      await this.renderPreAdoptionModal({
        app,
        patientId: patient.id,
        returnPatient: patient,
        targetSession: latestPre,
        resultMap,
        initialAdoptedSet: new Set(initialAdopted),
      });
    }

    async renderPreAdoptionModal({
      app,
      patientId,
      returnPatient,
      targetSession,
      resultMap,
      initialAdoptedSet,
    }) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");

      const adoptedSet = new Set(initialAdoptedSet || []);
      let activeFilter = "all";

      const recordedResults = MASTER_ITEMS.map((item) =>
        resultMap.get(item.id),
      ).filter(Boolean);

      const renderFilterTabs = () => {
        return ["all", "word", "description", "yesno"]
          .map((key) => {
            const itemsInCat = this.getItemsBySubtask(key);
            const adoptedCount = itemsInCat.filter((i) =>
              adoptedSet.has(i.id),
            ).length;
            const label = SUBTASK_META[key].shortLabel;
            const activeClass = activeFilter === key ? "ac-filter-active" : "";
            return `
              <button type="button" class="ac-filter-tab ${activeClass}" data-ac-filter="${key}">
                ${escapeHtml(label)} (${adoptedCount}/${itemsInCat.length})
              </button>
            `;
          })
          .join("");
      };

      const renderSummary = () => {
        const testedCount = recordedResults.length;
        const correctCount = recordedResults.filter(
          (r) => r.result === "correct",
        ).length;
        const rateText =
          testedCount > 0
            ? `${Math.round((correctCount / testedCount) * 100)}% (${correctCount}/${testedCount})`
            : "未実施";

        const chips = [
          `<span class="ac-summary-chip">採用中: ${adoptedSet.size} / ${MASTER_ITEMS.length}問</span>`,
          `<span class="ac-summary-chip">術前正答率: ${rateText}</span>`,
        ];

        ["word", "description", "yesno"].forEach((key) => {
          const subTested = recordedResults.filter((r) => r.subtask === key);
          if (subTested.length > 0) {
            const subCorrect = subTested.filter(
              (r) => r.result === "correct",
            ).length;
            const subRate = Math.round((subCorrect / subTested.length) * 100);
            chips.push(
              `<span class="ac-summary-chip">${escapeHtml(SUBTASK_META[key].shortLabel)}: ${subRate}% (${subCorrect}/${subTested.length})</span>`,
            );
          }
        });

        return `<div class="ac-review-summary">${chips.join("")}</div>`;
      };

      const renderReviewGrid = () => {
        const items = this.getItemsBySubtask(activeFilter);
        return items
          .map((master) => {
            const res = resultMap.get(master.id) || null;
            const isSelected = adoptedSet.has(master.id);
            const stateClass = isSelected ? "ac-selected" : "ac-unselected";

            let tagClass = "ac-res-untested";
            let tagText = "－ 未実施";
            if (res) {
              if (res.result === "correct") {
                tagClass = "ac-res-correct";
                tagText = "○ 正答";
              } else {
                tagClass = "ac-res-incorrect";
                tagText = "× 誤答";
              }
            }

            const mediaHtml =
              master.subtask === "yesno"
                ? `<div class="ac-review-yesno-badge"><span>Yes/No</span><span>答: ${escapeHtml(master.answerLabel)}</span></div>`
                : `<div class="ac-review-thumb">${this.getStimulusMediaHtml(master.answer)}</div>`;

            const detailParts = [];
            if (master.subtask !== "yesno") {
              detailParts.push(`正解: ${master.answerLabel}`);
            }
            if (res) {
              if (res.chosen) detailParts.push(`選択: ${res.chosen}`);
              if (typeof res.responseTimeMs === "number") {
                detailParts.push(`${(res.responseTimeMs / 1000).toFixed(1)}秒`);
              }
              if (res.replays > 0) detailParts.push(`再生+${res.replays}`);
            }

            return `
              <div class="ac-review-item ${stateClass}" data-ac-item-id="${escapeHtml(master.id)}">
                <div class="ac-review-top">
                  <span class="ac-res-tag ${tagClass}">${tagText}</span>
                  <span class="ac-subtask-badge ac-subtask-badge-${escapeHtml(master.subtask)}">
                    ${escapeHtml(SUBTASK_META[master.subtask].shortLabel)}
                  </span>
                </div>
                ${mediaHtml}
                <div class="ac-review-prompt">${escapeHtml(master.prompt)}</div>
                ${
                  detailParts.length > 0
                    ? `<div class="ac-review-detail">${escapeHtml(detailParts.join(" / "))}</div>`
                    : ""
                }
                <div class="ac-review-card-actions">
                  <button type="button" class="ac-preview-audio-btn" data-ac-preview-id="${escapeHtml(master.id)}" title="音声を試聴">&#128266; 試聴</button>
                  <button type="button" class="ac-select-toggle">${isSelected ? "採用中" : "不採用"}</button>
                </div>
              </div>
            `;
          })
          .join("");
      };

      const renderModal = () => {
        const visibleItems = this.getItemsBySubtask(activeFilter);
        const scopeLabel =
          activeFilter === "all"
            ? "全問"
            : SUBTASK_META[activeFilter].shortLabel;

        modal.innerHTML = `
          <div class="modal-content ac-modal-wide">
            <h2>聴性理解 正答確認 / 術中採用設定（全${MASTER_ITEMS.length}問）</h2>
            <p style="margin: 4px 0 6px; font-size: 13px; color: var(--text-muted);">
              すべての課題を確認し、術中評価に使用する問題を選択できます（採用中: ${adoptedSet.size} / ${MASTER_ITEMS.length} 問）。
            </p>
            ${renderSummary()}
            <div class="ac-filter-bar" id="ac-filter-bar">
              ${renderFilterTabs()}
            </div>
            <div class="ac-review-toolbar">
              <button type="button" class="btn btn-secondary" id="ac-select-correct-only">正答のみ採用</button>
              <button type="button" class="btn btn-secondary" id="ac-select-all">${escapeHtml(scopeLabel)}をすべて採用</button>
              <button type="button" class="btn btn-secondary" id="ac-select-none">${escapeHtml(scopeLabel)}をすべて解除</button>
            </div>
            <div class="ac-review-grid" id="ac-review-grid">
              ${renderReviewGrid()}
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" id="ac-cancel-review">${returnPatient ? "戻る" : "閉じる"}</button>
              <button type="button" class="btn btn-primary" id="ac-save-review">設定を保存して終了</button>
            </div>
          </div>
        `;

        const grid = document.getElementById("ac-review-grid");
        this.bindImageFallbacks(grid);

        modal.querySelectorAll("[data-ac-filter]").forEach((tab) => {
          tab.onclick = () => {
            activeFilter = tab.getAttribute("data-ac-filter");
            renderModal();
          };
        });

        if (grid) {
          grid.onclick = (e) => {
            const previewBtn = e.target.closest("[data-ac-preview-id]");
            if (previewBtn) {
              e.stopPropagation();
              const previewId = previewBtn.getAttribute("data-ac-preview-id");
              const masterItem = this.getMasterItemById(previewId);
              if (masterItem) {
                this.speakItem(masterItem, false);
              }
              return;
            }

            const itemEl = e.target.closest(".ac-review-item");
            if (!itemEl) return;
            const itemId = itemEl.getAttribute("data-ac-item-id");
            if (!itemId) return;
            if (adoptedSet.has(itemId)) {
              adoptedSet.delete(itemId);
            } else {
              adoptedSet.add(itemId);
            }
            renderModal();
          };
        }

        const correctOnlyBtn = document.getElementById("ac-select-correct-only");
        if (correctOnlyBtn) {
          correctOnlyBtn.onclick = () => {
            visibleItems.forEach((item) => {
              const res = resultMap.get(item.id);
              if (res && res.result === "correct") {
                adoptedSet.add(item.id);
              } else {
                adoptedSet.delete(item.id);
              }
            });
            renderModal();
          };
        }

        const selectAllBtn = document.getElementById("ac-select-all");
        if (selectAllBtn) {
          selectAllBtn.onclick = () => {
            visibleItems.forEach((item) => adoptedSet.add(item.id));
            renderModal();
          };
        }

        const selectNoneBtn = document.getElementById("ac-select-none");
        if (selectNoneBtn) {
          selectNoneBtn.onclick = () => {
            visibleItems.forEach((item) => adoptedSet.delete(item.id));
            renderModal();
          };
        }

        document.getElementById("ac-cancel-review").onclick = () => {
          this.stopSpeech();
          if (returnPatient) {
            this.openLauncher(returnPatient, app);
          } else {
            modal.classList.add("hidden");
            app.render();
          }
        };

        document.getElementById("ac-save-review").onclick = async () => {
          this.stopSpeech();
          const adoptedIds = MASTER_ITEMS.map((i) => i.id).filter((id) =>
            adoptedSet.has(id),
          );
          if (patientId) {
            this.saveStoredAdoptedIds(patientId, adoptedIds);
          }
          if (targetSession) {
            targetSession.adoptedIds = adoptedIds;
            (targetSession.results || []).forEach((r) => {
              r.selected = adoptedSet.has(r.id);
            });
            await app.db.put("sessions", targetSession);
          }
          modal.classList.add("hidden");
          app.render();
        };
      };

      renderModal();
    }

    async openSessionReview(sessionData, app) {
      this.app = app;
      const isIntra = sessionData.type === "intra";

      if (!isIntra) {
        const resultMap = new Map();
        (sessionData.results || []).forEach((r) => {
          if (r && r.id) resultMap.set(r.id, r);
        });
        const initialAdopted = this.getAdoptedIdsFromPreSession(sessionData);
        await this.renderPreAdoptionModal({
          app,
          patientId: sessionData.patientId,
          returnPatient: null,
          targetSession: sessionData,
          resultMap,
          initialAdoptedSet: new Set(initialAdopted),
        });
        return;
      }

      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      const results = sessionData.results || [];

      const renderIntraGrid = () => {
        if (results.length === 0) {
          return '<div class="empty-state">記録された回答がありません。</div>';
        }

        return results
          .map((res) => {
            const master = this.getMasterItemById(res.id);
            const subtask = res.subtask || (master ? master.subtask : "word");
            const expected = res.expected || (master ? master.answer : "");
            const expectedLabel =
              res.expectedLabel || (master ? master.answerLabel : res.name);
            const promptText = res.prompt || (master ? master.prompt : res.name);

            const mediaHtml =
              subtask === "yesno"
                ? `<div class="ac-review-yesno-badge"><span>Yes/No</span><span>答: ${escapeHtml(expectedLabel)}</span></div>`
                : `<div class="ac-review-thumb">${this.getStimulusMediaHtml(expected || res.name)}</div>`;

            const detailParts = [];
            if (res.chosen) detailParts.push(`選択: ${res.chosen}`);
            if (typeof res.responseTimeMs === "number") {
              detailParts.push(`${(res.responseTimeMs / 1000).toFixed(1)}秒`);
            }
            if (res.replays > 0) detailParts.push(`再生+${res.replays}`);

            return `
              <div class="ac-review-item ac-review-readonly">
                <div class="ac-review-top">
                  <span class="ac-res-tag ${res.result === "correct" ? "ac-res-correct" : "ac-res-incorrect"}">
                    ${res.result === "correct" ? "○ 正答" : "× 誤答"}
                  </span>
                  <span class="ac-subtask-badge ac-subtask-badge-${escapeHtml(subtask)}">
                    ${escapeHtml(SUBTASK_META[subtask] ? SUBTASK_META[subtask].shortLabel : subtask)}
                  </span>
                </div>
                ${mediaHtml}
                <div class="ac-review-prompt">${escapeHtml(promptText)}</div>
                ${
                  detailParts.length > 0
                    ? `<div class="ac-review-detail">${escapeHtml(detailParts.join(" / "))}</div>`
                    : ""
                }
              </div>
            `;
          })
          .join("");
      };

      modal.innerHTML = `
        <div class="modal-content ac-modal-wide">
          <h2>聴性理解 術中評価結果確認</h2>
          <p style="margin: 4px 0 6px; font-size: 13px; color: var(--text-muted);">
            術中に行われた聴性理解評価の結果一覧です。
          </p>
          ${this.buildSummaryHtml(results)}
          <div class="ac-review-grid" id="ac-review-grid">
            ${renderIntraGrid()}
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary" id="ac-save-review">閉じる</button>
          </div>
        </div>
      `;

      this.bindImageFallbacks(document.getElementById("ac-review-grid"));

      document.getElementById("ac-save-review").onclick = () => {
        modal.classList.add("hidden");
        app.render();
      };
    }
  }

  window.AwakeTaskRegistry.register(new AuditoryComprehensionTask());
})();
