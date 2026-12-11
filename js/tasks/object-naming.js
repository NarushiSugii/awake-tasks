/**
 * Object Naming Task Module
 * Registers itself to window.AwakeTaskRegistry
 */
(function () {
  const TASK_ID = "object-naming";
  const TASK_NAME = "Object Naming";

  const MASTER_STIMULI = [
    { id: "s01", name: "犬", category: "animal" },
    { id: "s02", name: "猫", category: "animal" },
    { id: "s03", name: "車", category: "vehicle" },
    { id: "s04", name: "時計", category: "object" },
    { id: "s05", name: "電話", category: "object" },
    { id: "s06", name: "鍵", category: "object" },
    { id: "s07", name: "傘", category: "object" },
    { id: "s08", name: "眼鏡", category: "object" },
    { id: "s09", name: "リンゴ", category: "fruit" },
    { id: "s10", name: "バナナ", category: "fruit" },
    { id: "s11", name: "家", category: "place" },
    { id: "s12", name: "椅子", category: "furniture" },
    { id: "s13", name: "机", category: "furniture" },
    { id: "s14", name: "本", category: "object" },
    { id: "s15", name: "ハサミ", category: "tool" },
    { id: "s16", name: "歯ブラシ", category: "object" },
    { id: "s17", name: "靴", category: "clothing" },
    { id: "s18", name: "帽子", category: "clothing" },
    { id: "s19", name: "コップ", category: "object" },
    { id: "s20", name: "スプーン", category: "object" },
    { id: "s21", name: "飛行機", category: "vehicle" },
    { id: "s22", name: "自転車", category: "vehicle" },
    { id: "s23", name: "鉛筆", category: "tool" },
    { id: "s24", name: "テレビ", category: "appliance" },
    { id: "s25", name: "冷蔵庫", category: "appliance" },
    { id: "s26", name: "木", category: "nature" },
    { id: "s27", name: "花", category: "nature" },
    { id: "s28", name: "月", category: "nature" },
    { id: "s29", name: "太陽", category: "nature" },
    { id: "s30", name: "鞄", category: "object" },
  ];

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

  const STIMULUS_ICONS = {
    犬: '<svg viewBox="0 0 100 100"><path d="M85,35 Q85,15 70,5 Q55,0 40,10 Q25,20 20,45 Q15,40 10,45 T5,65 Q10,85 30,85 L55,85 Q75,85 85,60 Z" fill="#A1887F"/><path d="M38,42 A4,4 0 1,1 38,34 A4,4 0 0,1 38,42 M62,42 A4,4 0 1,1 62,34 A4,4 0 0,1 62,42" fill="#3E2723"/><path d="M50,65 Q55,70 60,65 H40 Q45,70 50,65 Z" fill="#FF8A80"/><path d="M85,35 Q95,40 90,55 M20,45 Q10,35 5,45" fill="none" stroke="#6D4C41" stroke-width="3"/></svg>',
    猫: '<svg viewBox="0 0 100 100"><path d="M50,90 Q30,100 15,90 Q5,60 25,35 L15,5 L40,25 H60 L85,5 L75,35 Q95,60 85,90 Q70,95 50,90 Z" fill="#FFB74D"/><circle cx="38" cy="55" r="4" fill="#333"/><circle cx="62" cy="55" r="4" fill="#333"/><path d="M40,75 Q50,82 60,75" fill="none" stroke="white" stroke-width="2"/><path d="M30,70 H5 M30,80 H10 M70,70 H95 M70,80 H90" stroke="#E65100" stroke-width="1"/></svg>',
    車: '<svg viewBox="0 0 100 100"><path d="M98,68 H2 V55 Q2,45 18,45 L32,22 H68 L82,45 Q98,45 98,55 Z" fill="#E53935"/><circle cx="25" cy="78" r="15" fill="#212121"/><circle cx="75" cy="78" r="15" fill="#212121"/><rect x="35" y="28" width="12" height="15" fill="#BBDEFB"/><rect x="53" y="28" width="12" height="15" fill="#BBDEFB"/><rect x="85" y="55" width="8" height="4" fill="#FFEB3B"/></svg>',
    時計: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#ECEFF1" stroke="#455A64" stroke-width="2"/><circle cx="50" cy="50" r="42" fill="white"/><circle cx="50" cy="50" r="3" fill="#263238"/><path d="M50,50 L50,22" stroke="#263238" stroke-width="4"/><path d="M50,50 L75,50" stroke="#263238" stroke-width="3"/><path d="M50,15 V25 M50,75 V85 M15,50 H25 M75,50 H85" stroke="#90A4AE" stroke-width="2"/></svg>',
    電話: '<svg viewBox="0 0 100 100"><rect x="25" y="10" width="50" height="85" rx="8" fill="#BDBDBD"/><rect x="28" y="15" width="44" height="65" rx="3" fill="#212121"/><circle cx="50" cy="87" r="5" fill="#424242"/><path d="M40,20 H60" stroke="#FF5252" stroke-width="2"/></svg>',
    鍵: '<svg viewBox="0 0 100 100"><circle cx="28" cy="50" r="22" fill="#FFD600" stroke="#F57F17" stroke-width="2"/><path d="M45,45 H95 V65 H82 V55 H70 V65 H58 V55 H45 Z" fill="#FFD600" stroke="#F57F17" stroke-width="2"/><circle cx="28" cy="50" r="8" fill="white"/></svg>',
    傘: '<svg viewBox="0 0 100 100"><path d="M50,5 Q5,20 5,60 Q50,50 95,60 Q95,20 50,5 Z" fill="#42A5F5"/><path d="M48,60 V88 Q48,98 38,98 V92 Q44,92 44,88 V60 Z" fill="#5D4037"/><path d="M30,40 Q50,30 70,40" fill="none" stroke="white" stroke-width="2" opacity="0.5"/></svg>',
    眼鏡: '<svg viewBox="0 0 100 100"><path d="M2,45 H98 V55 H92 V70 Q92,85 70,85 Q50,85 50,70 Q50,85 30,85 Q8,85 8,70 V55 H2 Z" fill="#455A64"/><circle cx="30" cy="65" r="18" fill="#E1F5FE" stroke="#B3E5FC" stroke-width="2"/><circle cx="70" cy="65" r="18" fill="#E1F5FE" stroke="#B3E5FC" stroke-width="2"/></svg>',
    リンゴ:
      '<svg viewBox="0 0 100 100"><path d="M50,95 Q15,95 15,50 Q15,15 50,25 Q85,15 85,50 Q85,95 50,95 Z" fill="#FF5252"/><path d="M50,25 V5" stroke="#795548" stroke-width="6"/><path d="M52,5 Q70,5 75,15" fill="#4CAF50"/></svg>',
    バナナ:
      '<svg viewBox="0 0 100 100"><path d="M90,10 Q10,30 15,95 Q45,65 90,10 Z" fill="#FFEB3B" stroke="#FBC02D" stroke-width="2"/><path d="M15,95 L12,100" stroke="#5D4037" stroke-width="4"/></svg>',
    家: '<svg viewBox="0 0 100 100"><path d="M50,10 L2,50 V98 H98 V50 Z" fill="#FFF176"/><path d="M50,10 L5,50 H95 Z" fill="#E53935"/><rect x="42" y="60" width="16" height="38" fill="#8D6E63"/><rect x="15" y="60" width="18" height="18" fill="#BBDEFB"/><rect x="67" y="60" width="18" height="18" fill="#BBDEFB"/></svg>',
    椅子: '<svg viewBox="0 0 100 100"><path d="M25,10 H75 V60 H25 Z M25,60 L15,95 H25 L32,60 Z M68,60 L75,95 H85 L75,60 Z" fill="#8D6E63"/><rect x="32" y="18" width="36" height="35" fill="#A1887F"/></svg>',
    机: '<svg viewBox="0 0 100 100"><rect x="5" y="40" width="90" height="18" fill="#795548"/><path d="M15,58 V95 H28 V58 Z M72,58 V95 H85 V58 Z" fill="#5D4037"/><rect x="25" y="45" width="20" height="5" fill="#A1887F"/><rect x="55" y="45" width="20" height="5" fill="#A1887F"/></svg>',
    本: '<svg viewBox="0 0 100 100"><rect x="20" y="10" width="60" height="80" rx="3" fill="#1E88E5"/><path d="M28,10 V90" stroke="white" stroke-width="3"/><rect x="35" y="20" width="35" height="40" fill="#BBDEFB"/></svg>',
    ハサミ:
      '<svg viewBox="0 0 100 100"><path d="M45,45 L95,95 L100,90 L50,40 Z M45,55 L95,5 L100,10 L50,60 Z" fill="#9E9E9E" stroke="#757575" stroke-width="1"/><circle cx="25" cy="25" r="22" fill="#E53935"/><circle cx="25" cy="75" r="22" fill="#E53935"/><circle cx="25" cy="25" r="10" fill="white"/><circle cx="25" cy="75" r="10" fill="white"/></svg>',
    歯ブラシ:
      '<svg viewBox="0 0 100 100"><path d="M10,95 L80,25 Q85,20 90,25 L95,30 Q100,35 95,40 L15,110 Z" fill="#03A9F4"/><rect x="75" y="10" width="25" height="20" rx="5" transform="rotate(45,85,20)" fill="white"/><path d="M78,18 L95,18 M78,24 L95,24" stroke="#03A9F4" stroke-width="2" transform="rotate(45,85,20)"/></svg>',
    靴: '<svg viewBox="0 0 100 100"><path d="M5,85 H95 L90,55 Q85,45 65,45 V25 H35 V45 Q10,45 5,65 Z" fill="#FF7043"/><path d="M40,55 H80" stroke="white" stroke-width="4"/><path d="M10,75 H90" stroke="#D84315" stroke-width="2"/></svg>',
    帽子: '<svg viewBox="0 0 100 100"><path d="M2,90 Q50,80 98,90 V98 H2 Z" fill="#5D4037"/><path d="M25,90 Q25,20 50,20 Q75,20 75,90 Z" fill="#795548"/><rect x="25" y="75" width="50" height="5" fill="#E53935"/></svg>',
    コップ:
      '<svg viewBox="0 0 100 100"><path d="M25,15 L32,95 Q32,100 50,100 Q68,100 68,95 L75,15 Z" fill="#81D4FA"/><ellipse cx="50" cy="15" rx="25" ry="8" fill="#E1F5FE" stroke="#29B6F6" stroke-width="2"/></svg>',
    スプーン:
      '<svg viewBox="0 0 100 100" transform="rotate(-45,50,50)"><ellipse cx="50" cy="25" rx="18" ry="30" fill="#CFD8DC" stroke="#90A4AE" stroke-width="2"/><rect x="46" y="55" width="8" height="45" rx="4" fill="#CFD8DC" stroke="#90A4AE" stroke-width="2"/></svg>',
    飛行機:
      '<svg viewBox="0 0 100 100"><path d="M5,58 L40,58 L55,5 L65,58 L95,58 V65 L65,65 L55,100 L40,65 L5,65 Z" fill="#ECEFF1" stroke="#607D8B" stroke-width="2"/><rect x="50" y="20" width="10" height="5" fill="#81D4FA" transform="rotate(-75, 50, 20)"/></svg>',
    自転車:
      '<svg viewBox="0 0 100 100"><circle cx="25" cy="75" r="22" fill="#212121"/><circle cx="75" cy="75" r="22" fill="#212121"/><circle cx="25" cy="75" r="16" fill="white"/><circle cx="75" cy="75" r="16" fill="white"/><path d="M25,75 V45 H62 L75,75 H68 L58,45 V75 H48 V45 L32,45 V75 Z" fill="#2E7D32"/></svg>',
    鉛筆: '<svg viewBox="0 0 100 100" transform="rotate(45,50,50)"><rect x="42" y="5" width="16" height="75" fill="#FFD600"/><path d="M42,80 L50,98 L58,80 Z" fill="#FFE082"/><path d="M48,93 L52,93" stroke="black" stroke-width="4"/><rect x="42" y="5" width="16" height="12" fill="#EF9A9A"/></svg>',
    テレビ:
      '<svg viewBox="0 0 100 100"><rect x="5" y="20" width="90" height="65" rx="5" fill="#333"/><rect x="12" y="28" width="65" height="50" rx="2" fill="#E3F2FD"/><circle cx="85" cy="40" r="3" fill="#F44336"/><circle cx="85" cy="50" r="3" fill="#4CAF50"/></svg>',
    冷蔵庫:
      '<svg viewBox="0 0 100 100"><rect x="25" y="5" width="50" height="92" rx="5" fill="#CFD8DC"/><rect x="30" y="12" width="40" height="30" fill="white" opacity="0.5"/><rect x="30" y="50" width="40" height="42" fill="white" opacity="0.5"/><rect x="62" y="22" width="4" height="12" fill="#455A64"/><rect x="62" y="65" width="4" height="18" fill="#455A64"/></svg>',
    木: '<svg viewBox="0 0 100 100"><rect x="44" y="65" width="12" height="35" fill="#795548"/><path d="M50,10 Q10,10 10,45 Q10,70 50,70 Q90,70 90,45 Q90,10 50,10 Z" fill="#4CAF50"/><circle cx="35" cy="30" r="5" fill="white" opacity="0.2"/></svg>',
    花: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="15" fill="#FFEB3B"/><path d="M50,15 Q65,30 50,45 Q35,30 50,15 Z M90,50 Q75,65 60,50 Q75,35 90,50 Z M50,85 Q35,70 50,55 Q65,70 50,85 Z M10,50 Q25,35 40,50 Q25,65 10,50 Z" fill="#F06292"/><path d="M50,100 V75" stroke="#4CAF50" stroke-width="4"/></svg>',
    月: '<svg viewBox="0 0 100 100"><path d="M75,10 Q30,10 30,50 Q30,90 75,90 Q50,90 50,50 Q50,10 75,10 Z" fill="#FFF176"/><circle cx="55" cy="35" r="4" fill="#FBC02D" opacity="0.5"/><circle cx="45" cy="60" r="3" fill="#FBC02D" opacity="0.5"/></svg>',
    太陽: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="#FFEB3B"/><path d="M50,5 V15 M50,85 V95 M5,50 H15 M85,50 H95 M18,18 L25,25 M75,75 L82,82 M18,82 L25,75 M75,18 L82,25" stroke="#F9A825" stroke-width="6" stroke-linecap="round"/></svg>',
    鞄: '<svg viewBox="0 0 100 100"><rect x="15" y="35" width="70" height="60" rx="8" fill="#8D6E63"/><path d="M35,35 V15 Q35,5 50,5 Q65,5 65,15 V35 H55 V15 Q55,12 50,12 Q45,12 45,15 V35 Z" fill="#5D4037"/><rect x="42" y="60" width="16" height="12" rx="2" fill="#FFD54F"/></svg>',
  };

  class ObjectNamingTask {
    constructor() {
      this.id = TASK_ID;
      this.name = TASK_NAME;
      this.description = "物品呼称課題（30問・術前採用選択／術中評価）";
      this.session = null;
      this.app = null;
    }

    async init(app) {
      this.app = app;
      const existing = await app.db.getAll("stimuli");
      if (existing.length === 0) {
        for (const stimulus of MASTER_STIMULI) {
          await app.db.put("stimuli", stimulus);
        }
      }
    }

    isMatchingSession(sessionData) {
      return sessionData.taskId === TASK_ID || !sessionData.taskId;
    }

    getStimulusMedia(name) {
      if (STIMULUS_IMAGES[name]) {
        return `<img src="${STIMULUS_IMAGES[name]}" alt="${name}" class="stimulus-photo">`;
      }
      return (
        STIMULUS_ICONS[name] ||
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="4" y="4" width="16" height="16"/></svg>'
      );
    }

    openLauncher(patient, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      modal.innerHTML = `
        <div class="modal-content">
          <h2>${TASK_NAME}: ${patient.id}</h2>
          <div class="modal-actions" style="flex-direction: column;">
            <button class="btn btn-primary" id="on-start-pre" style="margin-bottom:10px">術前練習 (すべての絵カード３０種類)</button>
            <button class="btn btn-secondary" id="on-review-pre" style="margin-bottom:10px">正答確認・術中採用設定</button>
            <button class="btn btn-mapping" id="on-start-intra-mapping" style="margin-bottom:10px">術中評価：マッピング用 (選択した絵カードのみ)</button>
            <button class="btn btn-success" id="on-start-intra-monitoring" style="margin-bottom:10px">術中評価：モニタリング用 (選択した絵カードのみ)</button>
            <button class="btn" id="on-modal-close">戻る</button>
          </div>
        </div>
      `;

      document.getElementById("on-modal-close").onclick = () =>
        app.showTaskSelectorModal(patient);

      document.getElementById("on-start-pre").onclick = () => {
        modal.classList.add("hidden");
        this.startSession(patient, "pre");
      };

      document.getElementById("on-review-pre").onclick = async () => {
        const sessions = (await app.db.getAll("sessions"))
          .filter(
            (s) =>
              s.patientId === patient.id &&
              this.isMatchingSession(s) &&
              s.type === "pre",
          )
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        const targetSession =
          sessions.length > 0
            ? sessions[0]
            : {
                taskId: TASK_ID,
                taskName: TASK_NAME,
                patientId: patient.id,
                type: "pre",
                date: new Date().toISOString(),
                results: [],
                correctCount: 0,
                totalCount: 0,
              };

        this.openSessionReview(targetSession, app);
      };

      const launchIntra = async (intraMode) => {
        const sessions = (await app.db.getAll("sessions")).filter(
          (s) =>
            s.patientId === patient.id &&
            this.isMatchingSession(s) &&
            s.type === "pre",
        );
        if (sessions.length === 0) {
          if (
            !confirm("術前練習のデータがありません。全ての刺激を提示しますか？")
          )
            return;
        }
        modal.classList.add("hidden");
        this.startSession(patient, "intra", intraMode);
      };

      document.getElementById("on-start-intra-mapping").onclick = () =>
        launchIntra("mapping");
      document.getElementById("on-start-intra-monitoring").onclick = () =>
        launchIntra("monitoring");
    }

    async startSession(patient, type, intraMode = null) {
      const stimuli = await this.app.db.getAll("stimuli");
      let sessionStimuli = [...stimuli];

      if (type === "intra") {
        const sessions = (await this.app.db.getAll("sessions"))
          .filter(
            (s) =>
              s.patientId === patient.id &&
              this.isMatchingSession(s) &&
              s.type === "pre",
          )
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        if (sessions.length > 0) {
          const lastSession = sessions[0];
          const selectedIds = lastSession.results
            .filter((r) => r.selected !== false)
            .filter((r) => r.selected === true || r.result === "correct")
            .map((r) => r.id);
          sessionStimuli = stimuli.filter((s) => selectedIds.includes(s.id));
        }
      }

      sessionStimuli.sort(() => Math.random() - 0.5);

      this.session = {
        patientId: patient.id,
        type,
        intraMode: type === "intra" ? intraMode || "monitoring" : null,
        stimuli: sessionStimuli,
        currentIndex: 0,
        results: [],
        date: new Date().toISOString(),
        showName: false,
        awaitingStart: type === "intra",
        awaitingNext: false,
        delayTimer: null,
      };

      this.app.setSessionActive(true);
      this.renderSession();
    }

    renderSession() {
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      if (!this.session) return;
      if (this.session.currentIndex >= this.session.stimuli.length) {
        this.finishSession();
        return;
      }

      const stimulus = this.session.stimuli[this.session.currentIndex];
      let screen = document.getElementById("session-screen");
      if (!screen) {
        screen = document.createElement("div");
        screen.id = "session-screen";
        document.body.appendChild(screen);
      }

      const progress =
        (this.session.currentIndex / this.session.stimuli.length) * 100;
      const isAwaitingStart = this.session.awaitingStart;
      const isAwaiting = isAwaitingStart || this.session.awaitingNext;

      screen.innerHTML = `
        <div class="progress-bar" style="width: ${progress}%"></div>
        <div class="session-header" style="color: #999; font-size: 18px; font-weight: bold; display: flex; flex-direction: column; align-items: flex-start; gap: 5px;">
          <div style="font-size: 18px; color: var(--primary); letter-spacing: 1px;">OBJECT NAMING TASK</div>
          <div style="display: flex; width: 100%; justify-content: space-between; align-items: center;">
            <span>${this.session.type === "pre" ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"} / ${this.session.patientId} / ${this.session.currentIndex + 1} 問目</span>
            <button class="btn btn-danger" id="abort-session" style="padding: 8px 16px; font-size: 16px;">中断</button>
          </div>
        </div>
        <div class="stimulus-container">
          <div class="stimulus-image-wrapper" style="${isAwaiting ? "visibility: hidden;" : ""}">
            <div class="label-lt">これは</div>
            <div class="stimulus-image">${this.getStimulusMedia(stimulus.name)}</div>
            <div class="label-rb">です</div>
          </div>

          <div class="stimulus-name-area">
            ${
              this.session.type === "intra"
                ? ""
                : this.session.showName
                  ? `<div class="stimulus-name">${stimulus.name}</div>`
                  : `<button class="btn btn-show-answer" id="show-answer-btn">正解を表示</button>`
            }
          </div>
        </div>
        <div class="capture-controls">
          ${
            isAwaiting
              ? `<button class="btn btn-primary" id="next-card-btn" style="width: 80%; height: 100px; font-size: 32px;">${isAwaitingStart ? "開始" : "次へ"}</button>`
              : `
                <button class="capture-btn btn-danger" data-res="incorrect" style="width: 40%">誤答</button>
                <button class="capture-btn btn-success" data-res="correct" style="width: 40%">正答</button>
              `
          }
        </div>
      `;

      document.getElementById("abort-session").onclick = () => {
        if (confirm("中断しますか？ここまでの記録は保存されます。")) {
          this.finishSession();
        }
      };

      if (isAwaiting) {
        const nextBtn = document.getElementById("next-card-btn");
        nextBtn.onclick = () => {
          nextBtn.disabled = true;
          nextBtn.textContent = "待機中...";
          this.session.delayTimer = setTimeout(() => {
            if (!this.session) return;
            this.session.delayTimer = null;
            if (isAwaitingStart) {
              this.session.awaitingStart = false;
            } else {
              this.session.currentIndex++;
              this.session.awaitingNext = false;
            }
            this.session.showName = false;
            this.renderSession();
          }, this.app.nextDelay * 1000);
        };
        return;
      }

      const showBtn = document.getElementById("show-answer-btn");
      if (showBtn) {
        showBtn.onclick = () => {
          this.session.showName = true;
          this.renderSession();
        };
      }

      screen.querySelectorAll(".capture-btn").forEach((btn) => {
        btn.onclick = () => {
          this.session.results.push({
            id: stimulus.id,
            name: stimulus.name,
            result: btn.getAttribute("data-res"),
          });
          if (this.session.type === "pre") {
            this.session.currentIndex++;
            this.session.showName = false;
            this.renderSession();
          } else {
            this.session.awaitingNext = true;
            this.renderSession();
          }
        };
      });
    }

    async finishSession() {
      if (this.session && this.session.delayTimer) {
        clearTimeout(this.session.delayTimer);
        this.session.delayTimer = null;
      }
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
        note: "",
        results: results,
        correctCount,
        totalCount,
      };

      const id = await this.app.db.put("sessions", sessionData);
      sessionData.sessionId = id;

      const screen = document.getElementById("session-screen");
      if (screen) screen.remove();

      const finishedType = this.session.type;
      this.session = null;
      this.app.setSessionActive(false);

      if (finishedType === "pre") {
        this.openSessionReview(sessionData, this.app);
      } else {
        const rate =
          totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
        this.showIntraFinishModal(sessionData, rate);
      }
    }

    showIntraFinishModal(sessionData, rate) {
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      const modeTitle =
        sessionData.intraMode === "mapping"
          ? "術中評価（マッピング用）終了"
          : "術中評価（モニタリング用）終了";
      modal.innerHTML = `
        <div class="modal-content">
          <h2>${modeTitle}</h2>
          <p style="font-size: 18px; font-weight: bold;">
            正答率: ${rate}% (${sessionData.correctCount}/${sessionData.totalCount})
          </p>
          <div class="form-group">
            <label>備考（摘出部位・刺激部位などのメモ）</label>
            <textarea id="on-intra-note" rows="3" placeholder="例: 左前頭葉摘出中、刺激部位#3など" style="width: 100%; padding: 12px; border: 1px solid #d1d1d6; border-radius: 8px; font-size: 15px; font-family: inherit;"></textarea>
          </div>
          <div class="modal-actions">
            <button class="btn btn-primary" id="on-intra-finish-save">保存して終了</button>
          </div>
        </div>
      `;

      document.getElementById("on-intra-finish-save").onclick = async () => {
        sessionData.note = document
          .getElementById("on-intra-note")
          .value.trim();
        await this.app.db.put("sessions", sessionData);
        modal.classList.add("hidden");
        this.app.render();
      };
    }

    async openSessionReview(sessionData, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      const isIntra = sessionData.type === "intra";

      if (!isIntra) {
        const allStimuli = (await app.db.getAll("stimuli")).sort((a, b) =>
          a.id.localeCompare(b.id),
        );
        const existingMap = new Map(
          (sessionData.results || []).map((r) => [r.id, r]),
        );
        sessionData.results = allStimuli.map((s) => {
          const existing = existingMap.get(s.id);
          if (existing) {
            if (existing.selected === undefined) {
              existing.selected = existing.result === "correct";
            }
            return existing;
          }
          return {
            id: s.id,
            name: s.name,
            result: "untested",
            selected: false,
          };
        });
      }

      const renderReviewGrid = () => {
        return sessionData.results
          .map((res, index) => {
            const isSelected =
              res.selected !== undefined
                ? res.selected
                : res.result === "correct";
            if (res.selected === undefined) res.selected = isSelected;

            let tagClass = "res-tag-incorrect";
            let tagLabel = "× 誤答";
            let tagStyle = "";
            if (res.result === "correct") {
              tagClass = "res-tag-correct";
              tagLabel = "○ 正答";
            } else if (res.result === "untested") {
              tagClass = "";
              tagLabel = "− 未実施";
              tagStyle = 'style="background: #f2f2f7; color: #666;"';
            }

            return `
              <div class="review-item ${isSelected ? "selected" : "unselected"}" data-index="${index}">
                <div class="res-tag ${tagClass}" ${tagStyle}>
                  ${tagLabel}
                </div>
                <div class="review-thumb">${this.getStimulusMedia(res.name)}</div>
                <div class="review-meta">${res.name}</div>
                ${!isIntra ? `<button class="select-toggle">${isSelected ? "採用中" : "不採用"}</button>` : ""}
              </div>
            `;
          })
          .join("");
      };

      const escapedNote = app.escapeHtml
        ? app.escapeHtml(sessionData.note || "")
        : String(sessionData.note || "");

      modal.innerHTML = `
        <div class="modal-content" style="max-width: 90%; width: 1000px;">
          <h2>${isIntra ? "術中評価結果確認" : "術前練習結果確認 / 術中タスク採用選択"}</h2>
          <p>${isIntra ? "術中に行われた評価の結果一覧です。" : "術中評価に使用する絵カードを選択してください（デフォルトで正解のみ選択されています）。"}</p>
          <div class="form-group" style="margin-bottom: 10px;">
            <label>備考（摘出部位・刺激部位などのメモ）</label>
            <input type="text" id="on-review-note" value="${escapedNote}" placeholder="例: 左前頭葉摘出中、刺激部位#3など">
          </div>
          <div class="review-grid">
            ${renderReviewGrid()}
          </div>
          <div class="modal-actions">
            <button class="btn btn-primary" id="save-review">${isIntra ? "備考を保存して閉じる" : "設定を保存して終了"}</button>
          </div>
        </div>
      `;

      if (!isIntra) {
        const grid = modal.querySelector(".review-grid");
        grid.onclick = (e) => {
          const item = e.target.closest(".review-item");
          if (!item) return;
          const index = parseInt(item.dataset.index, 10);
          sessionData.results[index].selected =
            !sessionData.results[index].selected;
          grid.innerHTML = renderReviewGrid();
        };
      }

      document.getElementById("save-review").onclick = async () => {
        sessionData.note = document
          .getElementById("on-review-note")
          .value.trim();
        await app.db.put("sessions", sessionData);
        modal.classList.add("hidden");
        app.render();
      };
    }
  }

  window.AwakeTaskRegistry.register(new ObjectNamingTask());
})();
