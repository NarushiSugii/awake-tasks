/**
 * Pyramid and Palm Trees Test (PPTT) Task Module
 * Non-verbal semantic association task (3-picture triad format).
 * Registers itself to window.AwakeTaskRegistry (Non-module script).
 */
(function () {
  const TASK_ID = "pptt";
  const TASK_NAME = "Pyramid and Palm Trees Test (PPTT)";
  const STORAGE_KEY_LABELS = "pptt_show_labels";
  const STORAGE_KEY_DIRECT_TAP = "pptt_direct_tap";
  const STORAGE_KEY_PRE_ADOPTION = "pptt_pre_adoption_v1";

  /**
   * 30 semantically clear triads designed for Japanese clinical / awake craniotomy use.
   * Each triad pairs a target with a semantically associated correct choice and a same-category distractor.
   */
  const MASTER_TRIALS = [
    {
      id: "pptt01",
      target: "ピラミッド",
      correct: "ヤシの木",
      distractor: "モミの木",
      reason: "エジプト・砂漠の風景",
    },
    {
      id: "pptt02",
      target: "眼鏡",
      correct: "目",
      distractor: "耳",
      reason: "視力を補う器官",
    },
    {
      id: "pptt03",
      target: "手袋",
      correct: "手",
      distractor: "足",
      reason: "装着する身体部位",
    },
    {
      id: "pptt04",
      target: "歯ブラシ",
      correct: "歯",
      distractor: "鼻",
      reason: "磨く対象となる器官",
    },
    {
      id: "pptt05",
      target: "鍵",
      correct: "ドア",
      distractor: "窓",
      reason: "施錠・開錠する対象",
    },
    {
      id: "pptt06",
      target: "金槌",
      correct: "釘",
      distractor: "ネジ",
      reason: "打ち込む道具と留め具",
    },
    {
      id: "pptt07",
      target: "傘",
      correct: "雨雲",
      distractor: "太陽",
      reason: "雨天時に使う道具",
    },
    {
      id: "pptt08",
      target: "雪だるま",
      correct: "ニット帽",
      distractor: "麦わら帽子",
      reason: "冬の季節の連想",
    },
    {
      id: "pptt09",
      target: "ミツバチ",
      correct: "花",
      distractor: "キノコ",
      reason: "蜜を集める対象",
    },
    {
      id: "pptt10",
      target: "ウサギ",
      correct: "ニンジン",
      distractor: "トマト",
      reason: "代表的な食べ物",
    },
    {
      id: "pptt11",
      target: "サル",
      correct: "バナナ",
      distractor: "リンゴ",
      reason: "代表的な食べ物",
    },
    {
      id: "pptt12",
      target: "犬",
      correct: "骨",
      distractor: "魚",
      reason: "代表的な食べ物",
    },
    {
      id: "pptt13",
      target: "猫",
      correct: "魚",
      distractor: "ニンジン",
      reason: "代表的な食べ物",
    },
    {
      id: "pptt14",
      target: "クモ",
      correct: "クモの巣",
      distractor: "鳥の巣",
      reason: "自分が作る巣",
    },
    {
      id: "pptt15",
      target: "ペンギン",
      correct: "氷山",
      distractor: "サボテン",
      reason: "生息する寒冷環境",
    },
    {
      id: "pptt16",
      target: "切手",
      correct: "封筒",
      distractor: "本",
      reason: "貼って郵送する対象",
    },
    {
      id: "pptt17",
      target: "急須",
      correct: "湯呑み",
      distractor: "ワイングラス",
      reason: "お茶を注ぐ器",
    },
    {
      id: "pptt18",
      target: "靴",
      correct: "靴下",
      distractor: "ネクタイ",
      reason: "足元に一緒に身につける物",
    },
    {
      id: "pptt19",
      target: "枕",
      correct: "ベッド",
      distractor: "椅子",
      reason: "睡眠時に一緒に使う家具",
    },
    {
      id: "pptt20",
      target: "ヨット",
      correct: "錨",
      distractor: "タイヤ",
      reason: "船に付属する部品",
    },
    {
      id: "pptt21",
      target: "消防車",
      correct: "炎",
      distractor: "雪の結晶",
      reason: "消火活動の対象",
    },
    {
      id: "pptt22",
      target: "救急車",
      correct: "病院",
      distractor: "家",
      reason: "患者を搬送する施設",
    },
    {
      id: "pptt23",
      target: "王冠",
      correct: "お城",
      distractor: "テント",
      reason: "王様が住む場所",
    },
    {
      id: "pptt24",
      target: "バット",
      correct: "野球ボール",
      distractor: "サッカーボール",
      reason: "野球で使うボール",
    },
    {
      id: "pptt25",
      target: "ニワトリ",
      correct: "卵",
      distractor: "牛乳",
      reason: "産み出す食品",
    },
    {
      id: "pptt26",
      target: "牛",
      correct: "牛乳",
      distractor: "卵",
      reason: "搾り出す食品",
    },
    {
      id: "pptt27",
      target: "ろうそく",
      correct: "ケーキ",
      distractor: "おにぎり",
      reason: "誕生日に立てる食べ物",
    },
    {
      id: "pptt28",
      target: "お箸",
      correct: "お茶碗",
      distractor: "食パン",
      reason: "和食で一緒に使う食器",
    },
    {
      id: "pptt29",
      target: "糸巻き",
      correct: "縫い針",
      distractor: "釘",
      reason: "裁縫で一緒に使う道具",
    },
    {
      id: "pptt30",
      target: "飛行機",
      correct: "雲",
      distractor: "波",
      reason: "飛行する空間（空）",
    },
  ];

  /**
   * Optional custom image path overrides (if user later drops images into assets/pptt/).
   * Kept empty by default so all three pictures share a consistent visual style (inline SVG).
   */
  const CUSTOM_IMAGES = {};

  /**
   * Consistent, high-contrast inline SVG illustrations (120x120) for offline clinical use.
   */
  const ITEM_SVGS = {
    ピラミッド:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M12,96 L56,26 L100,96 Z" fill="#E8C27A" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><path d="M56,26 L100,96 L74,96 Z" fill="#C99A4E" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><path d="M26,74 H86 M36,58 H76 M46,42 H66" stroke="#8D6B32" stroke-width="1.6" opacity="0.65"/><path d="M78,96 L96,64 L112,96 Z" fill="#D9AE62" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M6,96 H114" stroke="#222" stroke-width="2.5" stroke-linecap="round"/></svg>',
    ヤシの木:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M52,106 Q48,74 58,42 L66,44 Q58,74 64,106 Z" fill="#A67449" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><path d="M60,42 Q32,20 14,38 Q36,36 58,46 Z" fill="#4CAF50" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M60,42 Q40,10 26,18 Q44,24 60,42 Z" fill="#66BB6A" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M62,42 Q90,18 106,38 Q84,36 62,46 Z" fill="#4CAF50" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M62,42 Q82,10 96,18 Q76,24 62,42 Z" fill="#66BB6A" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M60,44 Q42,54 24,62 Q44,60 60,48 Z" fill="#388E3C" stroke="#222" stroke-width="2" stroke-linejoin="round"/><path d="M62,44 Q80,54 98,62 Q78,60 62,48 Z" fill="#388E3C" stroke="#222" stroke-width="2" stroke-linejoin="round"/><circle cx="56" cy="48" r="4" fill="#6D4C41" stroke="#222" stroke-width="1.8"/><circle cx="65" cy="49" r="4" fill="#6D4C41" stroke="#222" stroke-width="1.8"/><path d="M36,106 Q60,98 84,106" fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round"/></svg>',
    モミの木:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="52" y="88" width="16" height="20" fill="#795548" stroke="#222" stroke-width="2.5"/><polygon points="60,12 34,46 86,46" fill="#2E7D32" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="60,32 26,70 94,70" fill="#388E3C" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="60,54 18,92 102,92" fill="#2E7D32" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    眼鏡: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="34" cy="64" r="20" fill="#E3F2FD" stroke="#222" stroke-width="4"/><circle cx="86" cy="64" r="20" fill="#E3F2FD" stroke="#222" stroke-width="4"/><path d="M54,62 Q60,56 66,62" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/><path d="M14,60 L10,44 Q10,36 18,36" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><path d="M106,60 L110,44 Q110,36 102,36" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><path d="M25,56 L33,50 M77,56 L85,50" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/></svg>',
    目: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M10,60 Q60,18 110,60 Q60,102 10,60 Z" fill="#FFFFFF" stroke="#222" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="60" r="20" fill="#5D4037" stroke="#222" stroke-width="2.5"/><circle cx="60" cy="60" r="9" fill="#111111"/><circle cx="66" cy="53" r="4" fill="#FFFFFF"/><path d="M22,36 Q60,16 98,36" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg>',
    耳: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M44,34 C44,16 78,14 84,42 C88,60 76,72 72,82 C68,94 64,104 52,102 C42,100 40,88 46,80" fill="#FAD7B8" stroke="#222" stroke-width="3" stroke-linecap="round"/><path d="M52,38 C56,28 72,30 74,46 C75,58 64,62 62,72 C60,78 55,82 50,76" fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round"/><path d="M54,56 C60,54 64,60 58,68" fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round"/></svg>',
    手袋: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="translate(120 0) scale(-1 1)"><g transform="rotate(14 60 60)"><path d="M78,92 Q92,92 90,103 Q86,110 76,102" fill="none" stroke="#C62828" stroke-width="3" stroke-linecap="round"/><path d="M36,84 V68 L21,55 C14,49 17,38 27,39 C33,40 37,45 41,51 V44 C41,22 53,14 65,14 C79,14 86,26 86,46 V84 Z" fill="#E53935" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M41,51 C45,57 44,65 37,69" fill="none" stroke="#B71C1C" stroke-width="2.2" stroke-linecap="round"/><path d="M41,62 H86 M41,72 H86" stroke="#FFCDD2" stroke-width="3.5"/><path d="M45,67 L51,63 L57,67 L63,63 L69,67 L75,63 L81,67" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="34" y="80" width="54" height="20" rx="6" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><path d="M44,80 V100 M54,80 V100 M64,80 V100 M74,80 V100" stroke="#9E9E9E" stroke-width="2"/></g></g></svg>',
    手: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M40,104 V72 L22,58 Q18,54 22,49 Q26,45 32,49 L42,58 V26 Q42,20 48,20 Q54,20 54,26 V52 V20 Q54,14 60,14 Q66,14 66,20 V52 V24 Q66,18 72,18 Q78,18 78,24 V54 V34 Q78,28 84,28 Q90,28 90,34 V74 Q90,94 76,104 Z" fill="#FAD7B8" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><path d="M48,74 Q64,68 78,76" fill="none" stroke="#C68E68" stroke-width="2" stroke-linecap="round"/></svg>',
    足: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M52,16 V62 Q52,72 34,82 Q16,90 18,98 Q20,106 42,104 L84,104 Q94,104 94,94 Q94,84 82,78 L78,16 Z" fill="#FAD7B8" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><circle cx="22" cy="94" r="5" fill="#FAD7B8" stroke="#222" stroke-width="2"/><path d="M26,86 Q32,88 30,94 M34,84 Q38,87 37,92" fill="none" stroke="#222" stroke-width="1.8" stroke-linecap="round"/></svg>',
    歯ブラシ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-40 60 60)"><rect x="14" y="54" width="88" height="12" rx="6" fill="#29B6F6" stroke="#222" stroke-width="2.5"/><rect x="74" y="36" width="26" height="18" rx="3" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><path d="M80,36 V54 M86,36 V54 M92,36 V54" stroke="#222" stroke-width="2"/><path d="M26,60 H62" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/></g></svg>',
    歯: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M36,24 C22,24 20,44 26,62 C30,76 32,102 44,102 C52,102 54,80 60,80 C66,80 68,102 76,102 C88,102 90,76 94,62 C100,44 98,24 84,24 C74,24 66,30 60,30 C54,30 46,24 36,24 Z" fill="#FFFFFF" stroke="#222" stroke-width="3" stroke-linejoin="round"/><path d="M38,38 Q44,34 50,38" fill="none" stroke="#90CAF9" stroke-width="3" stroke-linecap="round"/></svg>',
    鼻: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M56,22 C56,42 48,60 40,74 C34,84 40,94 52,92 C58,91 60,96 66,94 C78,92 84,84 78,74 C72,62 66,44 66,22" fill="#FAD7B8" stroke="#222" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="49" cy="84" rx="5" ry="3.5" fill="#4E342E"/><ellipse cx="71" cy="84" rx="5" ry="3.5" fill="#4E342E"/></svg>',
    鍵: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="34" cy="60" r="20" fill="#FFD54F" stroke="#222" stroke-width="2.8"/><circle cx="34" cy="60" r="7" fill="#FFFFFF" stroke="#222" stroke-width="2.2"/><path d="M54,54 H104 V66 H94 V78 H84 V66 H74 V74 H64 V66 H54 Z" fill="#FFD54F" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/></svg>',
    ドア: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="14" width="60" height="94" rx="3" fill="#A1887F" stroke="#222" stroke-width="3"/><rect x="38" y="22" width="44" height="34" fill="#8D6E63" stroke="#222" stroke-width="2"/><rect x="38" y="64" width="44" height="34" fill="#8D6E63" stroke="#222" stroke-width="2"/><circle cx="78" cy="60" r="4.5" fill="#FFD54F" stroke="#222" stroke-width="2"/><path d="M22,108 H98" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg>',
    窓: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="20" width="80" height="80" rx="4" fill="#B3E5FC" stroke="#222" stroke-width="3.5"/><path d="M60,20 V100 M20,60 H100" stroke="#222" stroke-width="4"/><path d="M30,34 L42,26 M72,34 L84,26 M30,76 L42,68" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/><rect x="14" y="98" width="92" height="8" rx="2" fill="#CFD8DC" stroke="#222" stroke-width="2.5"/></svg>',
    金槌: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-35 60 60)"><rect x="53" y="42" width="14" height="68" rx="4" fill="#A1887F" stroke="#222" stroke-width="2.5"/><path d="M28,22 H78 Q94,22 98,36 Q86,32 76,38 H28 Z" fill="#78909C" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><rect x="22" y="20" width="10" height="20" rx="2" fill="#546E7A" stroke="#222" stroke-width="2.5"/></g></svg>',
    釘: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="38" y="20" width="44" height="10" rx="3" fill="#90A4AE" stroke="#222" stroke-width="2.5"/><path d="M55,30 H65 V84 L60,104 L55,84 Z" fill="#B0BEC5" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    ネジ: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M34,30 Q34,16 60,16 Q86,16 86,30 Z" fill="#90A4AE" stroke="#222" stroke-width="2.5"/><path d="M56,16 V24 M64,16 V24" stroke="#222" stroke-width="2"/><rect x="50" y="30" width="20" height="62" fill="#CFD8DC" stroke="#222" stroke-width="2.5"/><polygon points="50,92 70,92 60,106" fill="#B0BEC5" stroke="#222" stroke-width="2.5"/><path d="M48,40 L72,46 M48,52 L72,58 M48,64 L72,70 M48,76 L72,82" stroke="#222" stroke-width="2.5" stroke-linecap="round"/></svg>',
    傘: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M14,62 C14,28 42,16 60,16 C78,16 106,28 106,62 Q90,54 75,62 Q60,54 45,62 Q30,54 14,62 Z" fill="#42A5F5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M60,12 V16 M60,60 V94 Q60,106 48,106 Q38,106 38,96" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/><path d="M45,62 Q52,28 60,16 M75,62 Q68,28 60,16" fill="none" stroke="#1E88E5" stroke-width="2"/></svg>',
    雨雲: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M32,64 H88 A16,16 0 0,0 88,34 A22,22 0 0,0 46,26 A18,18 0 0,0 32,64 Z" fill="#90A4AE" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M36,74 L30,90 M54,74 L48,94 M72,74 L66,90 M88,74 L82,94 M44,96 L40,106 M66,96 L62,106" stroke="#1E88E5" stroke-width="4" stroke-linecap="round"/></svg>',
    太陽: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="26" fill="#FFD54F" stroke="#222" stroke-width="2.8"/><path d="M60,12 V24 M60,96 V108 M12,60 H24 M96,60 H108 M26,26 L35,35 M85,85 L94,94 M94,26 L85,35 M35,85 L26,94" stroke="#F57F17" stroke-width="5" stroke-linecap="round"/></svg>',
    雪だるま:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="82" r="24" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><circle cx="60" cy="46" r="17" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><rect x="44" y="18" width="32" height="12" rx="2" fill="#37474F" stroke="#222" stroke-width="2.2"/><path d="M36,30 H84" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><circle cx="54" cy="43" r="2.2" fill="#222"/><circle cx="66" cy="43" r="2.2" fill="#222"/><polygon points="60,47 74,50 60,53" fill="#FF7043" stroke="#222" stroke-width="1.5"/><path d="M44,61 Q60,67 76,61" fill="none" stroke="#E53935" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="76" r="2.5" fill="#222"/><circle cx="60" cy="88" r="2.5" fill="#222"/><path d="M38,74 L18,62 M82,74 L102,62" stroke="#5D4037" stroke-width="3" stroke-linecap="round"/></svg>',
    ニット帽:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="22" r="10" fill="#EF5350" stroke="#222" stroke-width="2.5"/><path d="M24,80 C24,42 40,28 60,28 C80,28 96,42 96,80 Z" fill="#E53935" stroke="#222" stroke-width="2.8"/><rect x="18" y="76" width="84" height="20" rx="8" fill="#FFCDD2" stroke="#222" stroke-width="2.8"/><path d="M34,76 V96 M48,76 V96 M60,76 V96 M72,76 V96 M86,76 V96" stroke="#222" stroke-width="2"/></svg>',
    麦わら帽子:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="78" rx="50" ry="16" fill="#FFE082" stroke="#222" stroke-width="2.8"/><path d="M32,74 C32,42 42,32 60,32 C78,32 88,42 88,74 Z" fill="#FFD54F" stroke="#222" stroke-width="2.8"/><path d="M32,68 Q60,76 88,68" fill="none" stroke="#D32F2F" stroke-width="8"/></svg>',
    ミツバチ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><ellipse cx="52" cy="40" rx="14" ry="20" transform="rotate(-20 52 40)" fill="#E1F5FE" stroke="#222" stroke-width="2.2"/><ellipse cx="72" cy="40" rx="14" ry="20" transform="rotate(20 72 40)" fill="#E1F5FE" stroke="#222" stroke-width="2.2"/><ellipse cx="62" cy="68" rx="28" ry="18" fill="#FFD54F" stroke="#222" stroke-width="2.8"/><path d="M52,51 V85 M64,50 V86 M76,53 V83" stroke="#222" stroke-width="6"/><circle cx="32" cy="66" r="12" fill="#333" stroke="#222" stroke-width="2.2"/><circle cx="28" cy="63" r="2.5" fill="#FFF"/><path d="M26,55 Q20,42 14,44 M32,54 Q30,40 24,38" fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round"/><polygon points="90,68 102,68 90,74" fill="#222"/></svg>',
    花: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,64 V108" stroke="#388E3C" stroke-width="5" stroke-linecap="round"/><path d="M60,90 Q42,84 36,96 Q50,100 60,92 Z" fill="#4CAF50" stroke="#222" stroke-width="2"/><path d="M60,84 Q78,78 84,90 Q70,94 60,86 Z" fill="#4CAF50" stroke="#222" stroke-width="2"/><circle cx="60" cy="28" r="14" fill="#F48FB1" stroke="#222" stroke-width="2.2"/><circle cx="80" cy="44" r="14" fill="#F48FB1" stroke="#222" stroke-width="2.2"/><circle cx="72" cy="66" r="14" fill="#F48FB1" stroke="#222" stroke-width="2.2"/><circle cx="48" cy="66" r="14" fill="#F48FB1" stroke="#222" stroke-width="2.2"/><circle cx="40" cy="44" r="14" fill="#F48FB1" stroke="#222" stroke-width="2.2"/><circle cx="60" cy="48" r="13" fill="#FFD54F" stroke="#222" stroke-width="2.5"/></svg>',
    キノコ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M46,60 H74 L78,100 Q60,106 42,100 Z" fill="#FFF3E0" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M18,62 C18,28 38,18 60,18 C82,18 102,28 102,62 Z" fill="#E53935" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><circle cx="42" cy="42" r="7" fill="#FFFFFF"/><circle cx="64" cy="32" r="8" fill="#FFFFFF"/><circle cx="80" cy="48" r="6" fill="#FFFFFF"/></svg>',
    ウサギ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><ellipse cx="44" cy="30" rx="8" ry="22" transform="rotate(-10 44 30)" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><ellipse cx="76" cy="30" rx="8" ry="22" transform="rotate(10 76 30)" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><ellipse cx="44" cy="32" rx="4" ry="14" transform="rotate(-10 44 32)" fill="#F8BBD0"/><ellipse cx="76" cy="32" rx="4" ry="14" transform="rotate(10 76 32)" fill="#F8BBD0"/><circle cx="60" cy="70" r="28" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><circle cx="50" cy="64" r="3.5" fill="#222"/><circle cx="70" cy="64" r="3.5" fill="#222"/><polygon points="56,74 64,74 60,79" fill="#F06292"/><path d="M60,79 V84 M52,84 Q60,90 68,84" fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round"/></svg>',
    ニンジン:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(35 60 60)"><path d="M52,32 Q42,14 54,10 Q60,22 60,32 M60,32 Q60,10 68,12 Q68,22 60,32 M66,32 Q78,16 74,28 Q68,32 62,34" fill="#4CAF50" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M44,34 Q60,28 76,34 L64,104 Q60,110 56,104 Z" fill="#FF7043" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M50,50 H64 M54,66 H66 M56,82 H64" stroke="#BF360C" stroke-width="2.2" stroke-linecap="round"/></g></svg>',
    トマト:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="68" r="34" fill="#E53935" stroke="#222" stroke-width="2.8"/><path d="M60,36 L44,24 L56,30 L60,16 L64,30 L76,24 L60,36 Z" fill="#43A047" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M40,56 Q44,46 54,44" fill="none" stroke="#FFCDD2" stroke-width="4" stroke-linecap="round"/></svg>',
    サル: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="24" cy="56" r="13" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><circle cx="24" cy="56" r="7" fill="#FFCCBC"/><circle cx="96" cy="56" r="13" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><circle cx="96" cy="56" r="7" fill="#FFCCBC"/><circle cx="60" cy="60" r="34" fill="#8D6E63" stroke="#222" stroke-width="2.8"/><path d="M40,52 C40,38 56,38 60,48 C64,38 80,38 80,52 C80,62 86,68 82,78 C78,88 42,88 38,78 C34,68 40,62 40,52 Z" fill="#FFCCBC" stroke="#222" stroke-width="2"/><circle cx="49" cy="56" r="3.5" fill="#222"/><circle cx="71" cy="56" r="3.5" fill="#222"/><path d="M48,74 Q60,82 72,74" fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round"/></svg>',
    バナナ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M88,20 C84,56 58,84 22,86 C20,96 42,104 68,94 C94,84 104,54 96,22 Z" fill="#FFEE58" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M88,20 L92,14 L98,16 L96,22 Z" fill="#6D4C41" stroke="#222" stroke-width="2"/><path d="M22,86 L16,88" stroke="#6D4C41" stroke-width="4" stroke-linecap="round"/></svg>',
    リンゴ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,38 C42,26 22,42 24,68 C26,92 44,104 60,96 C76,104 94,92 96,68 C98,42 78,26 60,38 Z" fill="#EF5350" stroke="#222" stroke-width="2.8"/><path d="M60,38 Q62,22 68,16" fill="none" stroke="#5D4037" stroke-width="4" stroke-linecap="round"/><path d="M62,28 Q78,16 86,26 Q76,34 62,28 Z" fill="#4CAF50" stroke="#222" stroke-width="2"/><path d="M36,56 Q40,46 48,44" fill="none" stroke="#FFCDD2" stroke-width="4" stroke-linecap="round"/></svg>',
    犬: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M32,42 C16,42 12,70 22,82 C28,88 34,76 34,64 Z" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><path d="M88,42 C104,42 108,70 98,82 C92,88 86,76 86,64 Z" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><circle cx="60" cy="60" r="30" fill="#D7B18A" stroke="#222" stroke-width="2.8"/><circle cx="48" cy="54" r="3.5" fill="#222"/><circle cx="72" cy="54" r="3.5" fill="#222"/><ellipse cx="60" cy="66" rx="7" ry="5" fill="#3E2723"/><path d="M60,71 V78 M50,78 Q60,86 70,78" fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round"/><path d="M55,81 Q60,92 65,81 Z" fill="#FF8A80" stroke="#222" stroke-width="1.8"/></svg>',
    骨: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-22 60 60)"><rect x="30" y="51" width="60" height="18" fill="#222" stroke="#222" stroke-width="6"/><circle cx="28" cy="47" r="13.5" fill="#222" stroke="#222" stroke-width="6"/><circle cx="28" cy="73" r="13.5" fill="#222" stroke="#222" stroke-width="6"/><circle cx="92" cy="47" r="13.5" fill="#222" stroke="#222" stroke-width="6"/><circle cx="92" cy="73" r="13.5" fill="#222" stroke="#222" stroke-width="6"/><rect x="30" y="51" width="60" height="18" fill="#FFF8E7"/><circle cx="28" cy="47" r="13.5" fill="#FFF8E7"/><circle cx="28" cy="73" r="13.5" fill="#FFF8E7"/><circle cx="92" cy="47" r="13.5" fill="#FFF8E7"/><circle cx="92" cy="73" r="13.5" fill="#FFF8E7"/><path d="M38,65 H82" stroke="#E0D6BC" stroke-width="3" stroke-linecap="round"/><path d="M42,55 H78" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/><path d="M26,57 Q31,60 26,63 M94,57 Q89,60 94,63" fill="none" stroke="#D5C8A8" stroke-width="2" stroke-linecap="round"/></g></svg>',
    魚: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M16,60 C28,34 66,32 88,56 L108,38 V82 L88,64 C66,88 28,86 16,60 Z" fill="#4FC3F7" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><circle cx="34" cy="56" r="4" fill="#222"/><path d="M48,46 Q56,60 48,74" fill="none" stroke="#0277BD" stroke-width="2.5"/><path d="M62,54 Q68,60 62,66 M72,54 Q78,60 72,66" fill="none" stroke="#0277BD" stroke-width="2"/></svg>',
    猫: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="30,48 26,18 50,36" fill="#FFB74D" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="90,48 94,18 70,36" fill="#FFB74D" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="64" r="30" fill="#FFB74D" stroke="#222" stroke-width="2.8"/><circle cx="48" cy="58" r="3.5" fill="#222"/><circle cx="72" cy="58" r="3.5" fill="#222"/><polygon points="56,66 64,66 60,71" fill="#F06292"/><path d="M60,71 V76 M52,76 Q60,82 68,76" fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round"/><path d="M14,62 H34 M16,72 H34 M86,62 H106 M86,72 H104" stroke="#222" stroke-width="2" stroke-linecap="round"/></svg>',
    クモ: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="70" r="18" fill="#37474F" stroke="#222" stroke-width="2.5"/><circle cx="60" cy="46" r="11" fill="#263238" stroke="#222" stroke-width="2.5"/><circle cx="56" cy="43" r="2.2" fill="#FFF"/><circle cx="64" cy="43" r="2.2" fill="#FFF"/><path d="M46,52 L24,34 L14,48 M44,60 L18,56 L10,70 M44,68 L20,76 L14,94 M48,78 L30,96 L28,108" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M74,52 L96,34 L106,48 M76,60 L102,56 L110,70 M76,68 L100,76 L106,94 M72,78 L90,96 L92,108" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    クモの巣:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,12 V108 M12,60 H108 M26,26 L94,94 M94,26 L26,94" stroke="#455A64" stroke-width="2" stroke-linecap="round"/><polygon points="60,46 70,50 74,60 70,70 60,74 50,70 46,60 50,50" fill="none" stroke="#455A64" stroke-width="2"/><polygon points="60,32 80,40 88,60 80,80 60,88 40,80 32,60 40,40" fill="none" stroke="#455A64" stroke-width="2"/><polygon points="60,18 90,30 102,60 90,90 60,102 30,90 18,60 30,30" fill="none" stroke="#455A64" stroke-width="2.2"/></svg>',
    鳥の巣:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M6,90 Q46,86 114,76" fill="none" stroke="#4E342E" stroke-width="9" stroke-linecap="round"/><path d="M6,90 Q46,86 114,76" fill="none" stroke="#8D6E63" stroke-width="4" stroke-linecap="round"/><path d="M92,79 L106,56" stroke="#4E342E" stroke-width="4.5" stroke-linecap="round"/><path d="M103,61 Q116,52 113,40 Q100,45 103,61 Z" fill="#66BB6A" stroke="#222" stroke-width="2"/><path d="M98,74 Q112,72 114,61 Q101,62 98,74 Z" fill="#4CAF50" stroke="#222" stroke-width="2"/><path d="M18,88 Q6,80 11,68 Q22,74 18,88 Z" fill="#66BB6A" stroke="#222" stroke-width="2"/><ellipse cx="56" cy="60" rx="34" ry="12" fill="#4E342E" stroke="#222" stroke-width="2.4"/><ellipse cx="43" cy="54" rx="9.5" ry="12.5" transform="rotate(-14 43 54)" fill="#FFF8E1" stroke="#222" stroke-width="2.2"/><ellipse cx="69" cy="54" rx="9.5" ry="12.5" transform="rotate(14 69 54)" fill="#FFF8E1" stroke="#222" stroke-width="2.2"/><ellipse cx="56" cy="50" rx="10" ry="13.5" fill="#FFFFFF" stroke="#222" stroke-width="2.3"/><circle cx="41" cy="50" r="1.4" fill="#A1887F"/><circle cx="45" cy="55" r="1.3" fill="#A1887F"/><circle cx="54" cy="45" r="1.5" fill="#A1887F"/><circle cx="59" cy="51" r="1.4" fill="#A1887F"/><circle cx="68" cy="49" r="1.4" fill="#A1887F"/><circle cx="71" cy="55" r="1.3" fill="#A1887F"/><path d="M20,60 C20,86 38,94 56,94 C74,94 92,86 92,60 Q56,72 20,60 Z" fill="#A16B3E" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M22,68 Q56,80 90,68 M25,77 Q56,88 87,77 M34,86 Q56,93 78,86" fill="none" stroke="#5D4037" stroke-width="2.4" stroke-linecap="round"/><path d="M30,66 L46,88 M46,69 L62,92 M66,69 L54,91 M82,66 L68,88" stroke="#4E342E" stroke-width="2.2" stroke-linecap="round"/><path d="M22,66 L12,62 M24,76 L14,79 M90,66 L100,62 M88,76 L98,79" stroke="#5D4037" stroke-width="2.6" stroke-linecap="round"/></svg>',
    ペンギン:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="66" rx="28" ry="36" fill="#263238" stroke="#222" stroke-width="2.8"/><ellipse cx="60" cy="72" rx="18" ry="26" fill="#FFFFFF"/><circle cx="60" cy="36" r="18" fill="#263238" stroke="#222" stroke-width="2.8"/><circle cx="53" cy="33" r="3" fill="#FFFFFF"/><circle cx="67" cy="33" r="3" fill="#FFFFFF"/><polygon points="54,40 66,40 60,48" fill="#FF9800" stroke="#222" stroke-width="1.8"/><path d="M32,58 Q18,74 28,84 M88,58 Q102,74 92,84" fill="#263238" stroke="#222" stroke-width="2.5"/><ellipse cx="48" cy="102" rx="10" ry="5" fill="#FF9800" stroke="#222" stroke-width="2"/><ellipse cx="72" cy="102" rx="10" ry="5" fill="#FF9800" stroke="#222" stroke-width="2"/></svg>',
    氷山: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="76" width="100" height="30" rx="4" fill="#29B6F6" stroke="#222" stroke-width="2.5"/><polygon points="22,78 46,24 68,46 82,30 100,78" fill="#E1F5FE" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><polygon points="46,24 60,78 68,46" fill="#B3E5FC" stroke="#222" stroke-width="2" stroke-linejoin="round"/><polygon points="82,30 88,78 100,78" fill="#B3E5FC" stroke="#222" stroke-width="2" stroke-linejoin="round"/></svg>',
    サボテン:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M50,102 V28 A10,10 0 0,1 70,28 V102 Z" fill="#66BB6A" stroke="#222" stroke-width="2.8"/><path d="M50,68 H34 A8,8 0 0,1 26,60 V46 A7,7 0 0,1 40,46 V56 H50 Z" fill="#66BB6A" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M70,76 H86 A8,8 0 0,0 94,68 V54 A7,7 0 0,0 80,54 V64 H70 Z" fill="#66BB6A" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M60,30 V96" stroke="#2E7D32" stroke-width="2" stroke-dasharray="4 4"/><path d="M24,102 H96" stroke="#222" stroke-width="2.8" stroke-linecap="round"/></svg>',
    切手: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="18" width="72" height="84" rx="4" fill="#FFF8E1" stroke="#222" stroke-width="3" stroke-dasharray="6 4"/><rect x="34" y="28" width="52" height="64" fill="#90CAF9" stroke="#222" stroke-width="2"/><polygon points="34,92 54,62 72,82 80,72 86,92" fill="#4CAF50" stroke="#222" stroke-width="1.8"/><circle cx="72" cy="44" r="7" fill="#FFD54F" stroke="#222" stroke-width="1.8"/></svg>',
    封筒: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="30" width="92" height="62" rx="4" fill="#FFFFFF" stroke="#222" stroke-width="3"/><polyline points="14,32 60,68 106,32" fill="#F5F5F5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><line x1="14" y1="92" x2="46" y2="60" stroke="#222" stroke-width="2"/><line x1="106" y1="92" x2="74" y2="60" stroke="#222" stroke-width="2"/></svg>',
    本: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M10,36 L60,44 L110,36 V94 L60,102 L10,94 Z" fill="#1E88E5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M15,32 C30,26 48,28 60,38 C72,28 90,26 105,32 V88 C90,82 72,84 60,94 C48,84 30,82 15,88 Z" fill="#FFFFFF" stroke="#222" stroke-width="2.6" stroke-linejoin="round"/><path d="M15,82 C30,76 48,78 60,88 C72,78 90,76 105,82" fill="none" stroke="#CFD8DC" stroke-width="2.2"/><line x1="60" y1="38" x2="60" y2="94" stroke="#222" stroke-width="2.6"/><path d="M24,44 Q38,40 50,46 M24,54 Q38,50 50,56 M24,64 Q38,60 50,66 M24,74 Q36,71 46,75" fill="none" stroke="#607D8B" stroke-width="2.2" stroke-linecap="round"/><path d="M70,46 Q82,40 96,44 M70,56 Q82,50 96,54 M70,66 Q82,60 96,64 M74,75 Q84,71 96,74" fill="none" stroke="#607D8B" stroke-width="2.2" stroke-linecap="round"/><polygon points="78,30 88,30 88,52 83,47 78,52" fill="#E53935" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    急須: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M36,52 C30,52 16,46 14,38 L22,34 C26,40 34,42 40,44" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><path d="M84,56 L108,46 L110,54 L84,66" fill="#6D4C41" stroke="#222" stroke-width="2.5"/><ellipse cx="60" cy="70" rx="28" ry="24" fill="#8D6E63" stroke="#222" stroke-width="2.8"/><ellipse cx="60" cy="48" rx="18" ry="7" fill="#A1887F" stroke="#222" stroke-width="2.5"/><circle cx="60" cy="39" r="5" fill="#6D4C41" stroke="#222" stroke-width="2.2"/></svg>',
    湯呑み:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M34,34 H86 L80,92 Q60,100 40,92 Z" fill="#EFEBE9" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="60" cy="34" rx="26" ry="8" fill="#81C784" stroke="#222" stroke-width="2.5"/><rect x="44" y="94" width="32" height="8" rx="2" fill="#D7CCC8" stroke="#222" stroke-width="2.5"/><path d="M38,60 H82" stroke="#4CAF50" stroke-width="4"/></svg>',
    ワイングラス:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M38,20 H82 C82,52 72,66 60,66 C48,66 38,52 38,20 Z" fill="#E3F2FD" stroke="#222" stroke-width="2.8"/><path d="M40,42 H80 C78,56 70,65 60,65 C50,65 42,56 40,42 Z" fill="#C62828"/><line x1="60" y1="66" x2="60" y2="98" stroke="#222" stroke-width="4"/><ellipse cx="60" cy="100" rx="22" ry="6" fill="#CFD8DC" stroke="#222" stroke-width="2.5"/></svg>',
    靴: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M22,88 V44 H48 L62,64 H88 Q104,64 104,80 V88 Z" fill="#EF5350" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="18" y="84" width="88" height="12" rx="4" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><path d="M52,52 L60,56 M56,58 L64,62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>',
    靴下: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M48,18 H78 V68 Q78,80 68,86 L46,98 Q32,104 26,92 Q20,82 32,74 L48,64 Z" fill="#90CAF9" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="48" y="18" width="30" height="12" fill="#1E88E5" stroke="#222" stroke-width="2.5"/><path d="M32,74 Q42,84 44,98" fill="none" stroke="#1E88E5" stroke-width="3"/></svg>',
    ネクタイ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="48,16 72,16 66,34 54,34" fill="#1565C0" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="54,34 66,34 74,88 60,106 46,88" fill="#1E88E5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M52,52 L68,46 M50,68 L70,62 M48,84 L72,78" stroke="#90CAF9" stroke-width="3"/></svg>',
    枕: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M16,66 C16,86 36,94 60,94 C84,94 104,86 104,66 L100,56 H20 Z" fill="#CFD8DC" stroke="#222" stroke-width="2.6" stroke-linejoin="round"/><path d="M14,38 C32,28 88,28 106,38 C112,50 112,68 106,80 C88,90 32,90 14,80 C8,68 8,50 14,38 Z" fill="#FFFFFF" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M22,42 C36,34 84,34 98,42 C103,52 103,66 98,76 C84,84 36,84 22,76 C17,66 17,52 22,42 Z" fill="#F5FAFF" stroke="#90CAF9" stroke-width="2" stroke-dasharray="4 3"/><path d="M36,36 V82 M52,34 V84 M68,34 V84 M84,36 V82" stroke="#BBDEFB" stroke-width="2.5" opacity="0.75"/><path d="M15,40 L26,48 M105,40 L94,48 M15,78 L26,70 M105,78 L94,70" stroke="#546E7A" stroke-width="2.2" stroke-linecap="round"/><path d="M38,56 Q60,68 82,56" fill="none" stroke="#90A4AE" stroke-width="2.5" stroke-linecap="round"/><path d="M46,66 Q60,72 74,66" fill="none" stroke="#B0BEC5" stroke-width="2" stroke-linecap="round"/></svg>',
    ベッド:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="34" width="10" height="62" rx="2" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><rect x="96" y="54" width="10" height="42" rx="2" fill="#8D6E63" stroke="#222" stroke-width="2.5"/><rect x="24" y="64" width="72" height="18" fill="#42A5F5" stroke="#222" stroke-width="2.5"/><rect x="26" y="52" width="22" height="12" rx="5" fill="#FFFFFF" stroke="#222" stroke-width="2.2"/><rect x="14" y="80" width="92" height="8" fill="#A1887F" stroke="#222" stroke-width="2.5"/></svg>',
    椅子: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="18" width="52" height="42" rx="4" fill="#A1887F" stroke="#222" stroke-width="2.8"/><rect x="28" y="60" width="64" height="12" rx="3" fill="#8D6E63" stroke="#222" stroke-width="2.8"/><path d="M36,72 V104 M84,72 V104 M36,86 H84" stroke="#5D4037" stroke-width="6" stroke-linecap="round"/></svg>',
    ヨット:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><line x1="60" y1="16" x2="60" y2="76" stroke="#222" stroke-width="3.5"/><polygon points="60,18 60,70 24,70" fill="#FFFFFF" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="64,24 64,70 96,70" fill="#FF7043" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="18,76 102,76 90,94 30,94" fill="#1E88E5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M10,98 Q35,90 60,98 T110,98" fill="none" stroke="#0288D1" stroke-width="3" stroke-linecap="round"/></svg>',
    錨: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="24" r="9" fill="none" stroke="#37474F" stroke-width="4.5"/><line x1="60" y1="33" x2="60" y2="96" stroke="#37474F" stroke-width="6" stroke-linecap="round"/><line x1="40" y1="48" x2="80" y2="48" stroke="#37474F" stroke-width="6" stroke-linecap="round"/><path d="M24,72 C24,96 46,102 60,96 C74,102 96,96 96,72" fill="none" stroke="#37474F" stroke-width="6" stroke-linecap="round"/><polygon points="24,64 16,78 32,76" fill="#37474F"/><polygon points="96,64 104,78 88,76" fill="#37474F"/></svg>',
    タイヤ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M46,18 H76 C94,18 106,37 106,60 C106,83 94,102 76,102 H46 Z" fill="#263238" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M72,24 H91 M76,34 H99 M79,46 H104 M80,58 H105 M79,70 H104 M76,82 H99 M71,93 H91" stroke="#607D8B" stroke-width="3.2" stroke-linecap="round"/><path d="M84,26 L92,32 M89,38 L98,44 M92,50 L100,56 M92,64 L100,70 M89,76 L97,82 M84,88 L91,93" stroke="#111111" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="46" cy="60" rx="30" ry="42" fill="#37474F" stroke="#222" stroke-width="2.8"/><ellipse cx="46" cy="60" rx="23" ry="33" fill="none" stroke="#546E7A" stroke-width="2"/><ellipse cx="46" cy="60" rx="17" ry="25" fill="#ECEFF1" stroke="#222" stroke-width="2.5"/><ellipse cx="46" cy="60" rx="14" ry="20" fill="#B0BEC5"/><path d="M46,40 V80 M33,53 L59,67 M33,67 L59,53" stroke="#ECEFF1" stroke-width="4.5" stroke-linecap="round"/><path d="M46,40 V80 M33,53 L59,67 M33,67 L59,53" stroke="#37474F" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="46" cy="60" rx="5" ry="7" fill="#ECEFF1" stroke="#222" stroke-width="2.2"/><circle cx="46" cy="60" r="2" fill="#37474F"/></svg>',
    消防車:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="46" width="64" height="38" rx="3" fill="#E53935" stroke="#222" stroke-width="2.5"/><path d="M78,46 H98 L108,64 V84 H78 Z" fill="#D32F2F" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><rect x="82" y="52" width="16" height="14" fill="#BBDEFB" stroke="#222" stroke-width="2"/><rect x="18" y="34" width="62" height="10" fill="#ECEFF1" stroke="#222" stroke-width="2"/><path d="M28,34 V44 M40,34 V44 M52,34 V44 M64,34 V44" stroke="#222" stroke-width="2"/><rect x="84" y="38" width="10" height="8" rx="3" fill="#FFEB3B" stroke="#222" stroke-width="2"/><circle cx="34" cy="86" r="11" fill="#333" stroke="#222" stroke-width="2"/><circle cx="90" cy="86" r="11" fill="#333" stroke="#222" stroke-width="2"/><circle cx="34" cy="86" r="4" fill="#FFF"/><circle cx="90" cy="86" r="4" fill="#FFF"/></svg>',
    炎: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,14 C78,36 94,54 90,78 C86,96 74,104 60,104 C46,104 34,96 30,78 C26,56 44,44 46,32 C52,40 54,46 56,46 C54,32 56,22 60,14 Z" fill="#FF5722" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M60,50 C70,64 76,74 74,86 C72,96 66,100 60,100 C54,100 48,96 46,86 C44,74 52,64 60,50 Z" fill="#FFD54F"/></svg>',
    雪の結晶:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g stroke="#29B6F6" stroke-width="4.5" stroke-linecap="round"><line x1="60" y1="14" x2="60" y2="106"/><line x1="20" y1="37" x2="100" y2="83"/><line x1="100" y1="37" x2="20" y2="83"/><polyline points="50,24 60,34 70,24" fill="none"/><polyline points="50,96 60,86 70,96" fill="none"/><polyline points="24,52 36,46 34,34" fill="none"/><polyline points="96,68 84,74 86,86" fill="none"/><polyline points="86,34 84,46 96,52" fill="none"/><polyline points="34,86 36,74 24,68" fill="none"/></g><circle cx="60" cy="60" r="8" fill="#E1F5FE" stroke="#0288D1" stroke-width="3"/></svg>',
    救急車:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M14,44 H82 L94,58 L108,64 V84 H14 Z" fill="#FFFFFF" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="14" y="68" width="94" height="6" fill="#E53935"/><rect x="76" y="49" width="16" height="14" fill="#BBDEFB" stroke="#222" stroke-width="2"/><path d="M44,50 V66 M36,58 H52" stroke="#E53935" stroke-width="5" stroke-linecap="round"/><rect x="54" y="36" width="14" height="8" rx="3" fill="#E53935" stroke="#222" stroke-width="2"/><circle cx="34" cy="86" r="11" fill="#333" stroke="#222" stroke-width="2"/><circle cx="88" cy="86" r="11" fill="#333" stroke="#222" stroke-width="2"/><circle cx="34" cy="86" r="4" fill="#FFF"/><circle cx="88" cy="86" r="4" fill="#FFF"/></svg>',
    病院: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="24" width="80" height="82" rx="3" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><path d="M60,34 V56 M49,45 H71" stroke="#E53935" stroke-width="7" stroke-linecap="round"/><rect x="30" y="64" width="16" height="14" fill="#BBDEFB" stroke="#222" stroke-width="2"/><rect x="74" y="64" width="16" height="14" fill="#BBDEFB" stroke="#222" stroke-width="2"/><rect x="50" y="76" width="20" height="30" fill="#90A4AE" stroke="#222" stroke-width="2"/><path d="M12,106 H108" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg>',
    家: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="60,18 14,56 106,56" fill="#EF5350" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="24" y="56" width="72" height="48" fill="#FFF9C4" stroke="#222" stroke-width="2.8"/><rect x="50" y="70" width="20" height="34" fill="#8D6E63" stroke="#222" stroke-width="2.2"/><rect x="32" y="68" width="14" height="14" fill="#BBDEFB" stroke="#222" stroke-width="2"/><rect x="74" y="68" width="14" height="14" fill="#BBDEFB" stroke="#222" stroke-width="2"/></svg>',
    王冠: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="18,86 14,38 40,62 60,28 80,62 106,38 102,86" fill="#FFD54F" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="18" y="84" width="84" height="14" rx="3" fill="#FFB300" stroke="#222" stroke-width="2.8"/><circle cx="14" cy="34" r="5" fill="#FFD54F" stroke="#222" stroke-width="2"/><circle cx="60" cy="24" r="6" fill="#FFD54F" stroke="#222" stroke-width="2"/><circle cx="106" cy="34" r="5" fill="#FFD54F" stroke="#222" stroke-width="2"/><circle cx="60" cy="70" r="6" fill="#E53935" stroke="#222" stroke-width="2"/><circle cx="38" cy="74" r="4.5" fill="#1E88E5" stroke="#222" stroke-width="1.8"/><circle cx="82" cy="74" r="4.5" fill="#1E88E5" stroke="#222" stroke-width="1.8"/></svg>',
    お城: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="54" width="80" height="50" fill="#CFD8DC" stroke="#222" stroke-width="2.8"/><rect x="18" y="34" width="22" height="70" fill="#B0BEC5" stroke="#222" stroke-width="2.5"/><rect x="80" y="34" width="22" height="70" fill="#B0BEC5" stroke="#222" stroke-width="2.5"/><rect x="48" y="36" width="24" height="24" fill="#ECEFF1" stroke="#222" stroke-width="2.5"/><polygon points="15,34 29,14 43,34" fill="#1E88E5" stroke="#222" stroke-width="2.2"/><polygon points="77,34 91,14 105,34" fill="#1E88E5" stroke="#222" stroke-width="2.2"/><polygon points="45,36 60,16 75,36" fill="#E53935" stroke="#222" stroke-width="2.2"/><path d="M48,104 V80 A12,12 0 0,1 72,80 V104 Z" fill="#6D4C41" stroke="#222" stroke-width="2.5"/></svg>',
    テント:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><line x1="46" y1="30" x2="12" y2="95" stroke="#616161" stroke-width="1.8" stroke-dasharray="3 2"/><line x1="84" y1="30" x2="108" y2="95" stroke="#616161" stroke-width="1.8" stroke-dasharray="3 2"/><line x1="10" y1="90" x2="14" y2="97" stroke="#222" stroke-width="2.8" stroke-linecap="round"/><line x1="110" y1="90" x2="106" y2="97" stroke="#222" stroke-width="2.8" stroke-linecap="round"/><line x1="46" y1="22" x2="46" y2="31" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/><line x1="84" y1="22" x2="84" y2="31" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/><polygon points="46,30 84,30 102,96 74,96" fill="#FB8C00" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><line x1="65" y1="30" x2="88" y2="96" stroke="#E65100" stroke-width="2" opacity="0.65"/><polygon points="46,30 18,96 74,96" fill="#FFB74D" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><polygon points="46,52 30,96 62,96" fill="#263238" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M46,52 Q36,68 25,80 L30,96 Q38,76 46,52 Z" fill="#FFF3E0" stroke="#222" stroke-width="2" stroke-linejoin="round"/><path d="M46,52 Q56,68 67,80 L62,96 Q54,76 46,52 Z" fill="#FFF3E0" stroke="#222" stroke-width="2" stroke-linejoin="round"/><path d="M8,96 H112" stroke="#388E3C" stroke-width="3.5" stroke-linecap="round"/><path d="M16,96 L13,89 M19,96 L22,90 M102,96 L99,89 M105,96 L108,90" stroke="#4CAF50" stroke-width="2.4" stroke-linecap="round"/></svg>',
    バット:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-42 60 60)"><path d="M16,56 L66,52 C88,50 104,52 104,60 C104,68 88,70 66,68 L16,64 Z" fill="#D7B18A" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="12" y="54" width="6" height="12" rx="2" fill="#8D6E63" stroke="#222" stroke-width="2.2"/><path d="M24,55 V65 M32,54 V66" stroke="#5D4037" stroke-width="2"/></g></svg>',
    野球ボール:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="36" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><path d="M36,34 Q52,60 36,86" fill="none" stroke="#E53935" stroke-width="3"/><path d="M84,34 Q68,60 84,86" fill="none" stroke="#E53935" stroke-width="3"/><path d="M38,44 L46,42 M42,54 L50,54 M42,66 L50,66 M38,76 L46,78" stroke="#E53935" stroke-width="2.2" stroke-linecap="round"/><path d="M82,44 L74,42 M78,54 L70,54 M78,66 L70,66 M82,76 L74,78" stroke="#E53935" stroke-width="2.2" stroke-linecap="round"/></svg>',
    サッカーボール:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="36" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><polygon points="60,44 74,54 69,70 51,70 46,54" fill="#222"/><path d="M60,44 V24 M74,54 L94,46 M69,70 L82,88 M51,70 L38,88 M46,54 L26,46" stroke="#222" stroke-width="2.5"/><polygon points="50,26 60,24 70,26 60,34" fill="#222"/><polygon points="90,40 96,52 86,58" fill="#222"/><polygon points="30,40 24,52 34,58" fill="#222"/></svg>',
    ニワトリ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M30,72 C28,50 42,42 54,48 C58,34 68,26 78,34 C86,40 84,54 78,62 C88,68 86,88 66,90 H42 C32,90 28,82 30,72 Z" fill="#FFFFFF" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M64,30 C62,18 70,16 74,24 C78,16 86,20 82,32 Z" fill="#E53935" stroke="#222" stroke-width="2"/><polygon points="82,42 96,46 82,50" fill="#FFB300" stroke="#222" stroke-width="2"/><circle cx="74" cy="40" r="2.8" fill="#222"/><path d="M46,90 V104 M64,90 V104 M40,104 H52 M58,104 H70" stroke="#FF8F00" stroke-width="3" stroke-linecap="round"/></svg>',
    卵: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,20 C80,20 90,54 90,74 C90,94 76,104 60,104 C44,104 30,94 30,74 C30,54 40,20 60,20 Z" fill="#FFF3E0" stroke="#222" stroke-width="3"/><path d="M44,50 Q46,38 54,32" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/></svg>',
    牛乳: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="36,38 60,18 84,38" fill="#E3F2FD" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><rect x="36" y="38" width="48" height="64" rx="2" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><rect x="36" y="48" width="48" height="22" fill="#42A5F5" stroke="#222" stroke-width="2"/><line x1="60" y1="18" x2="60" y2="38" stroke="#222" stroke-width="2"/><rect x="52" y="14" width="16" height="6" rx="2" fill="#1E88E5" stroke="#222" stroke-width="2"/></svg>',
    牛: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M30,36 Q18,22 28,18 Q36,24 38,34" fill="#FFE082" stroke="#222" stroke-width="2.5"/><path d="M90,36 Q102,22 92,18 Q84,24 82,34" fill="#FFE082" stroke="#222" stroke-width="2.5"/><ellipse cx="24" cy="46" rx="12" ry="7" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><ellipse cx="96" cy="46" rx="12" ry="7" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><rect x="32" y="32" width="56" height="58" rx="18" fill="#FFFFFF" stroke="#222" stroke-width="2.8"/><path d="M36,42 Q50,36 52,52 Q40,60 34,50 Z" fill="#333"/><path d="M72,34 Q86,40 84,56 Q72,54 70,44 Z" fill="#333"/><ellipse cx="60" cy="80" rx="26" ry="16" fill="#F8BBD0" stroke="#222" stroke-width="2.5"/><circle cx="46" cy="54" r="3.5" fill="#222"/><circle cx="74" cy="54" r="3.5" fill="#222"/><circle cx="50" cy="78" r="3" fill="#5D4037"/><circle cx="70" cy="78" r="3" fill="#5D4037"/></svg>',
    ろうそく:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,14 C70,26 70,38 60,42 C50,38 50,26 60,14 Z" fill="#FF9800" stroke="#222" stroke-width="2.2"/><path d="M60,24 C65,30 65,36 60,39 C55,36 55,30 60,24 Z" fill="#FFF176"/><line x1="60" y1="42" x2="60" y2="48" stroke="#222" stroke-width="2.5"/><rect x="44" y="48" width="32" height="56" rx="3" fill="#FFF8E1" stroke="#222" stroke-width="2.8"/><path d="M44,58 Q50,66 56,58 Q62,68 68,58 Q72,64 76,58" fill="none" stroke="#FFCC80" stroke-width="3"/></svg>',
    ケーキ:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="22" y="54" width="76" height="44" rx="5" fill="#FFF3E0" stroke="#222" stroke-width="2.8"/><path d="M22,64 Q34,74 46,64 Q60,74 74,64 Q86,74 98,64 V54 H22 Z" fill="#F48FB1" stroke="#222" stroke-width="2.2"/><circle cx="42" cy="44" r="8" fill="#E53935" stroke="#222" stroke-width="2.2"/><circle cx="60" cy="42" r="9" fill="#E53935" stroke="#222" stroke-width="2.2"/><circle cx="78" cy="44" r="8" fill="#E53935" stroke="#222" stroke-width="2.2"/><path d="M14,98 H106" stroke="#222" stroke-width="3.5" stroke-linecap="round"/></svg>',
    おにぎり:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60,20 C76,20 102,74 98,90 C94,102 26,102 22,90 C18,74 44,20 60,20 Z" fill="#FFFFFF" stroke="#222" stroke-width="3" stroke-linejoin="round"/><rect x="42" y="64" width="36" height="35" rx="2" fill="#263238" stroke="#222" stroke-width="2"/></svg>',
    お箸: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><polygon points="18,86 102,24 106,30 22,90" fill="#8D6E63" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><polygon points="22,98 106,44 110,50 26,102" fill="#A1887F" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><path d="M84,38 L92,42 M88,56 L96,60" stroke="#E53935" stroke-width="4"/></svg>',
    お茶碗:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M26,56 C30,30 90,30 94,56 Z" fill="#FFFFFF" stroke="#222" stroke-width="2.5"/><path d="M18,56 H102 C100,82 82,94 60,94 C38,94 20,82 18,56 Z" fill="#42A5F5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><rect x="42" y="94" width="36" height="9" rx="2" fill="#1E88E5" stroke="#222" stroke-width="2.5"/><path d="M44,44 H50 M62,40 H68 M72,48 H78" stroke="#CFD8DC" stroke-width="2.5" stroke-linecap="round"/></svg>',
    食パン:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M28,46 C18,32 32,18 60,18 C88,18 102,32 92,46 V96 Q92,102 84,102 H36 Q28,102 28,96 Z" fill="#C68B59" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M36,48 C30,38 38,28 60,28 C82,28 90,38 84,48 V92 H36 Z" fill="#FFF8E1" stroke="#A16B3E" stroke-width="2"/></svg>',
    糸巻き:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="30" width="52" height="60" fill="#E53935" stroke="#222" stroke-width="2.5"/><path d="M34,42 H86 M34,54 H86 M34,66 H86 M34,78 H86" stroke="#B71C1C" stroke-width="2.5"/><rect x="24" y="18" width="72" height="14" rx="4" fill="#D7B18A" stroke="#222" stroke-width="2.8"/><rect x="24" y="88" width="72" height="14" rx="4" fill="#D7B18A" stroke="#222" stroke-width="2.8"/><path d="M86,62 Q106,66 102,88 Q98,104 112,104" fill="none" stroke="#E53935" stroke-width="3.5" stroke-linecap="round"/></svg>',
    縫い針:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M92,24 Q98,18 102,22 Q106,26 100,32 L24,100 L18,104 L22,96 Z" fill="#CFD8DC" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="93" cy="29" rx="2.5" ry="5" transform="rotate(45 93 29)" fill="#FFFFFF" stroke="#222" stroke-width="1.8"/></svg>',
    飛行機:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M16,64 L48,56 L66,18 L76,20 L66,54 L96,50 L106,38 L112,40 L104,56 L112,72 L106,74 L96,62 L66,66 L76,100 L66,102 L48,66 L16,64 Z" fill="#ECEFF1" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><circle cx="34" cy="60" r="3" fill="#29B6F6"/><circle cx="44" cy="59" r="3" fill="#29B6F6"/></svg>',
    雲: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M28,84 H92 A18,18 0 0,0 92,48 A26,26 0 0,0 44,38 A22,22 0 0,0 28,84 Z" fill="#E3F2FD" stroke="#222" stroke-width="3" stroke-linejoin="round"/></svg>',
    波: '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M10,98 L10,74 C18,46 40,22 68,24 C86,26 96,38 92,50 C88,58 76,58 74,50 C72,44 76,40 80,40 C74,34 62,36 58,48 C54,60 66,74 88,76 C98,77 104,74 110,70 V98 Z" fill="#1E88E5" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/><path d="M24,80 C30,54 46,36 66,34" fill="none" stroke="#81D4FA" stroke-width="3" stroke-linecap="round"/><path d="M36,84 C42,64 52,54 62,52" fill="none" stroke="#81D4FA" stroke-width="2.5" stroke-linecap="round"/><path d="M54,25 C64,17 82,19 91,30 C98,39 97,52 88,56 C80,60 71,54 74,47 C79,48 84,44 82,38 C80,31 68,28 54,25 Z" fill="#FFFFFF" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><circle cx="96" cy="22" r="3.5" fill="#FFFFFF" stroke="#222" stroke-width="1.8"/><circle cx="105" cy="34" r="2.8" fill="#FFFFFF" stroke="#222" stroke-width="1.6"/><circle cx="83" cy="15" r="2.6" fill="#FFFFFF" stroke="#222" stroke-width="1.6"/><path d="M10,84 Q30,72 50,84 T90,84 Q102,80 110,84 V98 H10 Z" fill="#4FC3F7" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/><path d="M20,91 Q36,85 52,91 T86,91" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/></svg>',
  };

  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffleArray(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /**
   * Generates a balanced random sequence of "left" / "right" correct positions
   * so neither side is overrepresented in a session.
   */
  function generateBalancedSides(count) {
    const sides = [];
    for (let i = 0; i < count; i++) {
      sides.push(i % 2 === 0 ? "left" : "right");
    }
    return shuffleArray(sides);
  }

  class PpttTask {
    constructor() {
      this.id = TASK_ID;
      this.name = TASK_NAME;
      this.description =
        "意味連合課題（30問・3絵選択式・術前採用選択／術中評価）";
      this.app = null;
      this.session = null;
      try {
        this.showLabels = localStorage.getItem(STORAGE_KEY_LABELS) === "true";
        this.allowDirectTap =
          localStorage.getItem(STORAGE_KEY_DIRECT_TAP) !== "false";
      } catch (_err) {
        this.showLabels = false;
        this.allowDirectTap = true;
      }
      this.transitionTimer = null;
      this.nextTimer = null;
      this.boundKeyHandler = null;
    }

    async init(app) {
      this.app = app;
      // Note: Do not write to the shared "stimuli" IndexedDB store,
      // as object-naming.js reads all records from "stimuli" unfiltered.
    }

    isMatchingSession(sessionData) {
      return sessionData && sessionData.taskId === TASK_ID;
    }

    getItemMedia(itemName) {
      if (CUSTOM_IMAGES[itemName]) {
        return `<img src="${escapeHtml(CUSTOM_IMAGES[itemName])}" alt="${escapeHtml(itemName)}" />`;
      }
      if (ITEM_SVGS[itemName]) {
        return ITEM_SVGS[itemName];
      }
      return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="16" width="88" height="88" rx="10" fill="#F2F2F7" stroke="#222" stroke-width="2.5"/><text x="60" y="66" text-anchor="middle" font-size="16" fill="#222">${escapeHtml(itemName)}</text></svg>`;
    }

    getTrialById(id) {
      return MASTER_TRIALS.find((t) => t.id === id) || null;
    }

    getSavedPreAdoption(patientId) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_PRE_ADOPTION);
        if (!raw) return null;
        const map = JSON.parse(raw);
        if (map && Array.isArray(map[patientId])) {
          return map[patientId];
        }
      } catch (e) {
        console.warn("Failed to read PPTT pre-adoption settings:", e);
      }
      return null;
    }

    savePreAdoption(patientId, adoptedIds) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_PRE_ADOPTION);
        const map = raw ? JSON.parse(raw) : {};
        map[patientId] = adoptedIds.slice();
        localStorage.setItem(STORAGE_KEY_PRE_ADOPTION, JSON.stringify(map));
      } catch (e) {
        console.warn("Failed to save PPTT pre-adoption settings:", e);
      }
    }

    resolveIntraAdoptedIds(patientId, preSessions) {
      if (preSessions.length > 0) {
        const lastSession = preSessions[0];
        if (Array.isArray(lastSession.adoptedIds)) {
          return lastSession.adoptedIds.slice();
        }
        return (lastSession.results || [])
          .filter((r) => r.selected !== false)
          .filter((r) => r.selected === true || r.result === "correct")
          .map((r) => r.id);
      }
      return this.getSavedPreAdoption(patientId);
    }

    openLauncher(patient, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      modal.innerHTML = `
        <div class="modal-content">
          <h2>${escapeHtml(TASK_NAME)}: ${escapeHtml(patient.id)}</h2>
          <p class="pptt-launcher-desc">
            上の絵と最も意味的な結びつきが強い絵を、下の2択から選びます（全${MASTER_TRIALS.length}問）。
          </p>
          <div class="pptt-launcher-options">
            <label class="pptt-option-row">
              <input type="checkbox" id="pptt-opt-labels" ${this.showLabels ? "checked" : ""} />
              <span>絵の下に単語ラベルを表示する（標準はOFF）</span>
            </label>
            <label class="pptt-option-row">
              <input type="checkbox" id="pptt-opt-direct-tap" ${this.allowDirectTap ? "checked" : ""} />
              <span>選択肢カードの直接タップで回答判定する</span>
            </label>
          </div>
          <div class="pptt-launcher-actions">
            <button class="btn btn-primary" id="pptt-start-pre">術前練習 (全${MASTER_TRIALS.length}問)</button>
            <button class="btn btn-secondary" id="pptt-review-pre">正答確認・術中採用設定</button>
            <button class="btn btn-mapping" id="pptt-start-intra-mapping">術中評価：マッピング用 (選択した課題のみ)</button>
            <button class="btn btn-success" id="pptt-start-intra-monitoring">術中評価：モニタリング用 (選択した課題のみ)</button>
            <button class="btn" id="pptt-modal-close">戻る</button>
          </div>
        </div>
      `;

      const labelsCheckbox = document.getElementById("pptt-opt-labels");
      labelsCheckbox.onchange = () => {
        this.showLabels = labelsCheckbox.checked;
        localStorage.setItem(STORAGE_KEY_LABELS, String(this.showLabels));
      };

      const directTapCheckbox = document.getElementById("pptt-opt-direct-tap");
      directTapCheckbox.onchange = () => {
        this.allowDirectTap = directTapCheckbox.checked;
        localStorage.setItem(
          STORAGE_KEY_DIRECT_TAP,
          String(this.allowDirectTap),
        );
      };

      document.getElementById("pptt-modal-close").onclick = () =>
        app.showTaskSelectorModal(patient);

      document.getElementById("pptt-start-pre").onclick = () => {
        modal.classList.add("hidden");
        this.startSession(patient, "pre");
      };

      document.getElementById("pptt-review-pre").onclick = async () => {
        const sessions = (await app.db.getAll("sessions"))
          .filter(
            (s) =>
              s.patientId === patient.id &&
              this.isMatchingSession(s) &&
              s.type === "pre",
          )
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        if (sessions.length === 0) {
          this.openSessionReview(
            {
              taskId: TASK_ID,
              taskName: TASK_NAME,
              patientId: patient.id,
              type: "pre",
              results: [],
              isVirtualPre: true,
            },
            app,
          );
          return;
        }
        this.openSessionReview(sessions[0], app);
      };

      const launchIntra = async (intraMode) => {
        const sessions = (await app.db.getAll("sessions")).filter(
          (s) =>
            s.patientId === patient.id &&
            this.isMatchingSession(s) &&
            s.type === "pre",
        );
        if (sessions.length === 0) {
          const savedIds = this.getSavedPreAdoption(patient.id);
          if (savedIds !== null) {
            if (savedIds.length === 0) {
              alert(
                "術中採用された課題が0問です。「正答確認・術中採用設定」から使用する課題を選択してください。",
              );
              return;
            }
            if (
              !confirm(
                `術前練習は未実施です。保存済みの術中採用設定（${savedIds.length}問）で開始しますか？`,
              )
            ) {
              return;
            }
          } else if (
            !confirm(
              `PPTT の術前練習データがありません。全${MASTER_TRIALS.length}問を提示しますか？`,
            )
          ) {
            return;
          }
        }
        modal.classList.add("hidden");
        this.startSession(patient, "intra", intraMode);
      };

      document.getElementById("pptt-start-intra-mapping").onclick = () =>
        launchIntra("mapping");
      document.getElementById("pptt-start-intra-monitoring").onclick = () =>
        launchIntra("monitoring");
    }

    async startSession(patient, type, intraMode = null) {
      let selectedTrials = MASTER_TRIALS.slice();

      if (type === "intra") {
        const sessions = (await this.app.db.getAll("sessions"))
          .filter(
            (s) =>
              s.patientId === patient.id &&
              this.isMatchingSession(s) &&
              s.type === "pre",
          )
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        const selectedIds = this.resolveIntraAdoptedIds(patient.id, sessions);
        if (selectedIds !== null) {
          selectedTrials = MASTER_TRIALS.filter((t) =>
            selectedIds.includes(t.id),
          );
          if (selectedTrials.length === 0) {
            alert(
              "術中採用された課題が0問です。「正答確認・術中採用設定」から使用する課題を選択してください。",
            );
            this.openLauncher(patient, this.app);
            return;
          }
        }
      }

      const shuffled = shuffleArray(selectedTrials);
      const sides = generateBalancedSides(shuffled.length);
      const preparedTrials = shuffled.map((trial, idx) => {
        const correctSide = sides[idx];
        return {
          ...trial,
          correctSide,
          leftOption: correctSide === "left" ? trial.correct : trial.distractor,
          rightOption:
            correctSide === "right" ? trial.correct : trial.distractor,
        };
      });

      this.clearTimers();
      this.detachKeyboardListeners();

      this.session = {
        patientId: patient.id,
        type,
        intraMode: type === "intra" ? intraMode || "monitoring" : null,
        trials: preparedTrials,
        currentIndex: 0,
        results: [],
        date: new Date().toISOString(),
        showAnswer: false,
        awaitingNext: false,
        isTransitioning: false,
        feedbackSide: null,
        feedbackCorrect: null,
        trialStartTime: performance.now(),
      };

      this.app.setSessionActive(true);
      this.attachKeyboardListeners();
      this.renderSession();
    }

    clearTimers() {
      if (this.transitionTimer) {
        clearTimeout(this.transitionTimer);
        this.transitionTimer = null;
      }
      if (this.nextTimer) {
        clearTimeout(this.nextTimer);
        this.nextTimer = null;
      }
    }

    attachKeyboardListeners() {
      this.detachKeyboardListeners();
      this.boundKeyHandler = (e) => {
        if (!this.session || this.session.isTransitioning) return;
        if (this.session.awaitingNext) {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            const nextBtn = document.getElementById("pptt-next-card-btn");
            if (nextBtn && !nextBtn.disabled) nextBtn.click();
          }
          return;
        }
        if (this.allowDirectTap) {
          if (e.key === "ArrowLeft" || e.key === "1") {
            e.preventDefault();
            this.handleChoiceSelect("left");
          } else if (e.key === "ArrowRight" || e.key === "2") {
            e.preventDefault();
            this.handleChoiceSelect("right");
          }
        }
      };
      window.addEventListener("keydown", this.boundKeyHandler);
    }

    detachKeyboardListeners() {
      if (this.boundKeyHandler) {
        window.removeEventListener("keydown", this.boundKeyHandler);
        this.boundKeyHandler = null;
      }
    }

    renderSession() {
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      if (!this.session) return;
      if (this.session.currentIndex >= this.session.trials.length) {
        this.finishSession();
        return;
      }

      const trial = this.session.trials[this.session.currentIndex];
      let screen = document.getElementById("pptt-session-screen");
      if (!screen) {
        screen = document.createElement("div");
        screen.id = "pptt-session-screen";
        document.body.appendChild(screen);
      }

      const progress =
        (this.session.currentIndex / this.session.trials.length) * 100;
      const isAwaiting = this.session.awaitingNext;
      const isPre = this.session.type === "pre";

      const getChoiceClasses = (side) => {
        const classes = ["pptt-card", "pptt-choice-card"];
        if (!this.allowDirectTap || this.session.isTransitioning) {
          classes.push("pptt-disabled");
        }
        if (isPre && this.session.showAnswer && trial.correctSide === side) {
          classes.push("pptt-hint-correct");
        }
        if (this.session.feedbackSide === side) {
          classes.push(
            this.session.feedbackCorrect
              ? "pptt-feedback-correct"
              : "pptt-feedback-incorrect",
          );
        }
        return classes.join(" ");
      };

      const renderCardLabel = (text) =>
        this.showLabels
          ? `<div class="pptt-card-label">${escapeHtml(text)}</div>`
          : "";

      screen.innerHTML = `
        <div class="pptt-progress-bar" style="width: ${progress}%"></div>
        <div class="pptt-session-header">
          <div class="pptt-session-brand">PYRAMID AND PALM TREES TEST (PPTT)</div>
          <div class="pptt-session-meta-row">
            <span>${isPre ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"} / ${escapeHtml(this.session.patientId)} / ${this.session.currentIndex + 1} / ${this.session.trials.length} 問目</span>
            <div class="pptt-session-header-right">
              <button type="button" class="pptt-label-toggle-btn ${this.showLabels ? "pptt-active" : ""}" id="pptt-toggle-labels">
                文字: ${this.showLabels ? "ON" : "OFF"}
              </button>
              <button type="button" class="btn btn-danger pptt-abort-btn" id="pptt-abort-session">中断</button>
            </div>
          </div>
        </div>

        <div class="pptt-stage ${isAwaiting ? "pptt-hidden-stimuli" : ""}">
          <div class="pptt-triad-layout">
            <div class="pptt-target-row">
              <div class="pptt-card pptt-target-card">
                <div class="pptt-card-media">${this.getItemMedia(trial.target)}</div>
                ${renderCardLabel(trial.target)}
              </div>
            </div>

            <div class="pptt-divider-row">
              <span class="pptt-divider-arrow">↙</span>
              <span>上の絵と関係が深いのはどちら？</span>
              <span class="pptt-divider-arrow">↘</span>
            </div>

            <div class="pptt-choices-row">
              <button type="button" class="${getChoiceClasses("left")}" id="pptt-choice-left" data-side="left">
                <span class="pptt-side-badge">左</span>
                <div class="pptt-card-media">${this.getItemMedia(trial.leftOption)}</div>
                ${renderCardLabel(trial.leftOption)}
              </button>
              <button type="button" class="${getChoiceClasses("right")}" id="pptt-choice-right" data-side="right">
                <span class="pptt-side-badge">右</span>
                <div class="pptt-card-media">${this.getItemMedia(trial.rightOption)}</div>
                ${renderCardLabel(trial.rightOption)}
              </button>
            </div>
          </div>

          <div class="pptt-answer-banner">
            ${
              isPre && this.session.showAnswer && !isAwaiting
                ? `正解: ${escapeHtml(trial.correctSide === "left" ? "左" : "右")}「${escapeHtml(trial.correct)}」<span class="pptt-answer-banner-reason">(${escapeHtml(trial.reason)})</span>`
                : ""
            }
          </div>
        </div>

        <div class="pptt-controls">
          ${
            isAwaiting
              ? `<button type="button" class="btn btn-primary pptt-next-btn" id="pptt-next-card-btn">次へ</button>`
              : `
                <button type="button" class="pptt-judge-btn" data-res="incorrect">誤答</button>
                ${
                  isPre
                    ? `<button type="button" class="pptt-show-answer-btn" id="pptt-show-answer-btn">${this.session.showAnswer ? "正解を隠す" : "正解を表示"}</button>`
                    : ""
                }
                <button type="button" class="pptt-judge-btn" data-res="correct">正答</button>
              `
          }
        </div>
      `;

      document.getElementById("pptt-abort-session").onclick = () => {
        if (this.session.results.length === 0) {
          if (confirm("まだ回答がありません。保存せずに終了しますか？")) {
            this.cancelSession();
          }
          return;
        }
        if (confirm("中断しますか？ここまでの記録は保存されます。")) {
          this.finishSession();
        }
      };

      document.getElementById("pptt-toggle-labels").onclick = () => {
        this.showLabels = !this.showLabels;
        localStorage.setItem(STORAGE_KEY_LABELS, String(this.showLabels));
        this.renderSession();
      };

      if (isAwaiting) {
        const nextBtn = document.getElementById("pptt-next-card-btn");
        nextBtn.onclick = () => {
          nextBtn.disabled = true;
          nextBtn.textContent = "待機中...";
          const delayMs = Math.max(0, (this.app.nextDelay || 0) * 1000);
          this.nextTimer = setTimeout(() => {
            this.nextTimer = null;
            if (!this.session) return;
            this.session.currentIndex++;
            this.session.awaitingNext = false;
            this.session.showAnswer = false;
            this.session.feedbackSide = null;
            this.session.feedbackCorrect = null;
            this.session.trialStartTime = performance.now();
            this.renderSession();
          }, delayMs);
        };
        return;
      }

      if (this.allowDirectTap) {
        const bindCardTap = (btn, side) => {
          if (!btn) return;
          let lastTouchAt = 0;
          let touchActive = false;

          btn.addEventListener(
            "touchstart",
            () => {
              touchActive = true;
            },
            { passive: true },
          );
          btn.addEventListener(
            "touchcancel",
            () => {
              touchActive = false;
            },
            { passive: true },
          );
          btn.addEventListener(
            "touchend",
            (e) => {
              if (!touchActive) return;
              touchActive = false;
              const touch = e.changedTouches && e.changedTouches[0];
              if (touch) {
                const rect = btn.getBoundingClientRect();
                if (
                  touch.clientX < rect.left ||
                  touch.clientX > rect.right ||
                  touch.clientY < rect.top ||
                  touch.clientY > rect.bottom
                ) {
                  return;
                }
              }
              e.preventDefault();
              lastTouchAt = Date.now();
              this.handleChoiceSelect(side);
            },
            { passive: false },
          );
          btn.addEventListener("click", () => {
            if (Date.now() - lastTouchAt < 600) return;
            this.handleChoiceSelect(side);
          });
        };

        bindCardTap(document.getElementById("pptt-choice-left"), "left");
        bindCardTap(document.getElementById("pptt-choice-right"), "right");
      }

      const showAnswerBtn = document.getElementById("pptt-show-answer-btn");
      if (showAnswerBtn) {
        showAnswerBtn.onclick = () => {
          this.session.showAnswer = !this.session.showAnswer;
          this.renderSession();
        };
      }

      screen.querySelectorAll(".pptt-judge-btn").forEach((btn) => {
        btn.onclick = () => {
          const res = btn.getAttribute("data-res");
          this.recordResult(res === "correct", null, null);
        };
      });
    }

    handleChoiceSelect(side) {
      if (
        !this.session ||
        this.session.isTransitioning ||
        this.session.awaitingNext
      ) {
        return;
      }
      const trial = this.session.trials[this.session.currentIndex];
      const chosenOption =
        side === "left" ? trial.leftOption : trial.rightOption;
      const isCorrect = side === trial.correctSide;
      this.recordResult(isCorrect, side, chosenOption);
    }

    recordResult(isCorrect, chosenSide, chosenOption) {
      if (!this.session || this.session.isTransitioning) return;
      const trial = this.session.trials[this.session.currentIndex];
      const reactionTimeMs = Math.max(
        0,
        Math.round(performance.now() - this.session.trialStartTime),
      );

      this.session.results.push({
        id: trial.id,
        name: `${trial.target} (${trial.correct} / ${trial.distractor})`,
        target: trial.target,
        correctOption: trial.correct,
        distractorOption: trial.distractor,
        correctSide: trial.correctSide,
        chosenSide,
        chosenOption,
        reactionTimeMs,
        result: isCorrect ? "correct" : "incorrect",
      });

      if (this.session.type === "pre") {
        if (chosenSide) {
          this.session.isTransitioning = true;
          this.session.feedbackSide = chosenSide;
          this.session.feedbackCorrect = isCorrect;
          this.renderSession();
          this.transitionTimer = setTimeout(() => {
            this.transitionTimer = null;
            if (!this.session) return;
            this.session.isTransitioning = false;
            this.session.feedbackSide = null;
            this.session.feedbackCorrect = null;
            this.session.currentIndex++;
            this.session.showAnswer = false;
            this.session.trialStartTime = performance.now();
            this.renderSession();
          }, 350);
        } else {
          this.session.currentIndex++;
          this.session.showAnswer = false;
          this.session.trialStartTime = performance.now();
          this.renderSession();
        }
      } else {
        this.session.awaitingNext = true;
        this.session.showAnswer = false;
        this.session.feedbackSide = null;
        this.session.feedbackCorrect = null;
        this.renderSession();
      }
    }

    cancelSession() {
      this.clearTimers();
      this.detachKeyboardListeners();
      const screen = document.getElementById("pptt-session-screen");
      if (screen) screen.remove();
      this.session = null;
      this.app.setSessionActive(false);
      this.app.render();
    }

    async finishSession() {
      this.clearTimers();
      this.detachKeyboardListeners();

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
        results,
        correctCount,
        totalCount,
      };

      const id = await this.app.db.put("sessions", sessionData);
      sessionData.sessionId = id;

      const screen = document.getElementById("pptt-session-screen");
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

    async openSessionReview(sessionData, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      const isIntra = sessionData.type === "intra";
      const isVirtualPre = Boolean(sessionData.isVirtualPre);
      const results = sessionData.results || [];

      // Build unified display items:
      // - Intra-op review: show tested trials from the intra-op session.
      // - Pre-op review / adoption setting: ALWAYS show all MASTER_TRIALS (30 items),
      //   merging pre-op practice results where available.
      let reviewItems = [];
      if (isIntra) {
        reviewItems = results.map((res, idx) => {
          const trial = this.getTrialById(res.id);
          return {
            numLabel: `#${String(idx + 1).padStart(2, "0")}`,
            id: res.id,
            target: res.target || (trial ? trial.target : res.name),
            correctOpt: res.correctOption || (trial ? trial.correct : ""),
            distractorOpt:
              res.distractorOption || (trial ? trial.distractor : ""),
            reason: trial ? trial.reason : "",
            result: res.result,
            chosenOption: res.chosenOption,
            reactionTimeMs: res.reactionTimeMs,
            tested: true,
            selected: false,
            resultRef: res,
          };
        });
      } else {
        const resultById = new Map();
        results.forEach((res) => {
          if (res && res.id) resultById.set(res.id, res);
        });

        const hasExplicitAdopted = Array.isArray(sessionData.adoptedIds);
        const savedVirtualIds = isVirtualPre
          ? this.getSavedPreAdoption(sessionData.patientId)
          : null;

        reviewItems = MASTER_TRIALS.map((trial, idx) => {
          const res = resultById.get(trial.id) || null;
          let selected;
          if (isVirtualPre) {
            selected =
              savedVirtualIds !== null
                ? savedVirtualIds.includes(trial.id)
                : true;
          } else if (hasExplicitAdopted) {
            selected = sessionData.adoptedIds.includes(trial.id);
          } else if (res) {
            selected =
              res.selected !== undefined
                ? Boolean(res.selected)
                : res.result === "correct";
          } else {
            selected = false;
          }

          return {
            numLabel: `#${String(idx + 1).padStart(2, "0")}`,
            id: trial.id,
            target: trial.target,
            correctOpt: trial.correct,
            distractorOpt: trial.distractor,
            reason: trial.reason,
            result: res ? res.result : null,
            chosenOption: res ? res.chosenOption : null,
            reactionTimeMs: res ? res.reactionTimeMs : null,
            tested: Boolean(res),
            selected,
            resultRef: res,
          };
        });
      }

      const testedCount = reviewItems.filter((item) => item.tested).length;

      const getSummaryText = () => {
        const total = reviewItems.length;
        const correct = reviewItems.filter(
          (item) => item.result === "correct",
        ).length;
        if (isIntra) {
          const rate = total > 0 ? Math.round((correct / total) * 100) : 0;
          return `正答率: ${rate}% (${correct} / ${total} 問)`;
        }
        const adopted = reviewItems.filter((item) => item.selected).length;
        if (testedCount === 0) {
          return `全${total}問（術前練習未実施） ／ 術中採用: ${adopted} / ${total} 問`;
        }
        const rate = Math.round((correct / testedCount) * 100);
        return `実施: ${testedCount}/${total}問 (正答率 ${rate}%: ${correct}/${testedCount}) ／ 術中採用: ${adopted} / ${total} 問`;
      };

      const renderReviewGrid = () => {
        return reviewItems
          .map((item, index) => {
            const rtText =
              typeof item.reactionTimeMs === "number"
                ? `${(item.reactionTimeMs / 1000).toFixed(1)}s`
                : "";

            let tagClass = "pptt-res-tag-untested";
            let tagLabel = "－ 未実施";
            if (item.tested) {
              if (item.result === "correct") {
                tagClass = "pptt-res-tag-correct";
                tagLabel = "○ 正答";
              } else {
                tagClass = "pptt-res-tag-incorrect";
                tagLabel = "× 誤答";
              }
            }

            const subDetail = item.tested
              ? item.chosenOption
                ? `回答: ${item.chosenOption}`
                : "手動判定"
              : item.reason || "未実施";

            return `
              <div class="pptt-review-item ${isIntra ? "pptt-readonly" : item.selected ? "pptt-selected" : "pptt-unselected"}" data-index="${index}">
                <div class="pptt-review-top-bar">
                  <div class="pptt-review-top-left">
                    <span class="pptt-item-num">${escapeHtml(item.numLabel)}</span>
                    <span class="pptt-res-tag ${tagClass}">${tagLabel}</span>
                  </div>
                  <span class="pptt-rt-tag">${escapeHtml(rtText)}</span>
                </div>
                <div class="pptt-review-triad">
                  <div class="pptt-review-mini-card">${this.getItemMedia(item.target)}</div>
                  <div class="pptt-review-mini-choices">
                    <div class="pptt-review-mini-card pptt-mini-correct" title="正答: ${escapeHtml(item.correctOpt)}">
                      ${this.getItemMedia(item.correctOpt)}
                    </div>
                    <div class="pptt-review-mini-card" title="妨害: ${escapeHtml(item.distractorOpt)}">
                      ${this.getItemMedia(item.distractorOpt)}
                    </div>
                  </div>
                </div>
                <div class="pptt-review-meta">
                  ${escapeHtml(item.target)} → ${escapeHtml(item.correctOpt)}
                </div>
                <div class="pptt-review-submeta">
                  vs ${escapeHtml(item.distractorOpt)} (${escapeHtml(subDetail)})
                </div>
                ${
                  !isIntra
                    ? `<button type="button" class="pptt-select-toggle">${item.selected ? "採用中" : "不採用"}</button>`
                    : ""
                }
              </div>
            `;
          })
          .join("");
      };

      modal.innerHTML = `
        <div class="modal-content pptt-review-modal">
          <h2>${isIntra ? "PPTT 術中評価結果確認" : "PPTT 正答確認 / 術中採用選択 (全" + MASTER_TRIALS.length + "問)"}</h2>
          <p class="pptt-launcher-desc" style="margin-bottom: 4px;">
            ${
              isIntra
                ? "術中に行われた PPTT の結果一覧です（緑枠が正答選択肢）。"
                : "全" +
                  MASTER_TRIALS.length +
                  "問の一覧と正答（緑枠）を確認し、術中評価に使用する課題を選択できます。"
            }
          </p>
          <div class="pptt-review-summary">
            <strong id="pptt-review-summary-text">${escapeHtml(getSummaryText())}</strong>
            ${
              !isIntra
                ? `
                  <div class="pptt-review-bulk-actions">
                    ${
                      testedCount > 0
                        ? `<button type="button" class="pptt-bulk-btn" id="pptt-bulk-correct">正答のみ採用</button>`
                        : ""
                    }
                    <button type="button" class="pptt-bulk-btn" id="pptt-bulk-all">すべて採用</button>
                    <button type="button" class="pptt-bulk-btn" id="pptt-bulk-none">すべて解除</button>
                  </div>
                `
                : ""
            }
          </div>
          <div class="pptt-review-grid" id="pptt-review-grid">
            ${renderReviewGrid()}
          </div>
          <div class="modal-actions">
            ${
              !isIntra
                ? `<button type="button" class="btn btn-secondary" id="pptt-cancel-review">閉じる</button>`
                : ""
            }
            <button type="button" class="btn btn-primary" id="pptt-save-review">
              ${isIntra ? "閉じる" : "設定を保存して終了"}
            </button>
          </div>
        </div>
      `;

      const refreshReview = () => {
        const gridEl = document.getElementById("pptt-review-grid");
        const summaryEl = document.getElementById("pptt-review-summary-text");
        if (gridEl) gridEl.innerHTML = renderReviewGrid();
        if (summaryEl) summaryEl.textContent = getSummaryText();
      };

      if (!isIntra) {
        const grid = document.getElementById("pptt-review-grid");
        grid.onclick = (e) => {
          const itemEl = e.target.closest(".pptt-review-item");
          if (!itemEl) return;
          const index = parseInt(itemEl.dataset.index, 10);
          reviewItems[index].selected = !reviewItems[index].selected;
          refreshReview();
        };

        const bulkCorrectBtn = document.getElementById("pptt-bulk-correct");
        if (bulkCorrectBtn) {
          bulkCorrectBtn.onclick = () => {
            reviewItems.forEach((item) => {
              item.selected = item.result === "correct";
            });
            refreshReview();
          };
        }
        document.getElementById("pptt-bulk-all").onclick = () => {
          reviewItems.forEach((item) => {
            item.selected = true;
          });
          refreshReview();
        };
        document.getElementById("pptt-bulk-none").onclick = () => {
          reviewItems.forEach((item) => {
            item.selected = false;
          });
          refreshReview();
        };
        document.getElementById("pptt-cancel-review").onclick = () => {
          modal.classList.add("hidden");
        };
      }

      document.getElementById("pptt-save-review").onclick = async () => {
        if (!isIntra) {
          const adoptedIds = reviewItems
            .filter((item) => item.selected)
            .map((item) => item.id);

          if (isVirtualPre) {
            this.savePreAdoption(sessionData.patientId, adoptedIds);
          } else {
            reviewItems.forEach((item) => {
              if (item.resultRef) {
                item.resultRef.selected = item.selected;
              }
            });
            sessionData.adoptedIds = adoptedIds;
            await app.db.put("sessions", sessionData);
          }
        }
        modal.classList.add("hidden");
        app.render();
      };
    }
  }

  if (window.AwakeTaskRegistry) {
    window.AwakeTaskRegistry.register(new PpttTask());
  } else {
    console.error("AwakeTaskRegistry is not loaded before pptt.js");
  }
})();
