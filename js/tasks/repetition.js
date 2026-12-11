/**
 * Repetition Task Module (Real Words & Non-words)
 * Registers itself to window.AwakeTaskRegistry (Non-module format)
 */
(function () {
  const TASK_ID = "repetition";
  const TASK_NAME = "Repetition";

  // 事前生成した高品質ニューラル音声 (tools/generate_rep_audio.py で作成)。
  // ファイルが無い／再生できない場合のみブラウザ内蔵TTSにフォールバックする。
  const AUDIO_BASE_PATH = "assets/audio/rep/";

  // ブラウザ内蔵TTSフォールバック時に漢字誤読やアクセント崩れを防ぐための表記
  const TTS_SPEECH_OVERRIDES = {
    rep_w03: "メガネ",
    rep_w04: "クルマ",
    rep_w05: "みかん",
    rep_w07: "ハサミ",
    rep_w10: "リンゴ",
    rep_w17: "カミナリ",
  };

  const STORAGE_KEY_MODE = "rep_stimulus_mode";
  const STORAGE_KEY_MORA = "rep_mora_filter";
  const STORAGE_KEY_AUTO_SPEAK = "rep_auto_speak";
  const STORAGE_KEY_SPEECH_RATE = "rep_speech_rate";

  const MODE_LABELS = {
    word: "実在語",
    nonword: "非語",
    mixed: "混合（実在語＋非語）",
  };

  /**
   * 復唱課題 刺激マスターデータ
   * - 実在語（word）: 30語（3・4・5モーラ各10語）
   * - 非語（nonword）: 30語（3・4・5モーラ各10語、日本語の音韻規則に従う無意味語）
   */
  const REAL_WORD_STIMULI = [
    // 3モーラ (10語)
    { id: "rep_w01", reading: "さくら", display: "桜", moraGuide: "さ・く・ら", mora: 3, wordType: "word" },
    { id: "rep_w02", reading: "とけい", display: "時計", moraGuide: "と・け・い", mora: 3, wordType: "word" },
    { id: "rep_w03", reading: "めがね", display: "眼鏡", moraGuide: "め・が・ね", mora: 3, wordType: "word" },
    { id: "rep_w04", reading: "くるま", display: "車", moraGuide: "く・る・ま", mora: 3, wordType: "word" },
    { id: "rep_w05", reading: "みかん", display: "蜜柑", moraGuide: "み・か・ん", mora: 3, wordType: "word" },
    { id: "rep_w06", reading: "つくえ", display: "机", moraGuide: "つ・く・え", mora: 3, wordType: "word" },
    { id: "rep_w07", reading: "はさみ", display: "鋏", moraGuide: "は・さ・み", mora: 3, wordType: "word" },
    { id: "rep_w08", reading: "てがみ", display: "手紙", moraGuide: "て・が・み", mora: 3, wordType: "word" },
    { id: "rep_w09", reading: "でんわ", display: "電話", moraGuide: "で・ん・わ", mora: 3, wordType: "word" },
    { id: "rep_w10", reading: "りんご", display: "林檎", moraGuide: "り・ん・ご", mora: 3, wordType: "word" },
    // 4モーラ (10語)
    { id: "rep_w11", reading: "ひこうき", display: "飛行機", moraGuide: "ひ・こ・う・き", mora: 4, wordType: "word" },
    { id: "rep_w12", reading: "しんぶん", display: "新聞", moraGuide: "し・ん・ぶ・ん", mora: 4, wordType: "word" },
    { id: "rep_w13", reading: "えんぴつ", display: "鉛筆", moraGuide: "え・ん・ぴ・つ", mora: 4, wordType: "word" },
    { id: "rep_w14", reading: "てぶくろ", display: "手袋", moraGuide: "て・ぶ・く・ろ", mora: 4, wordType: "word" },
    { id: "rep_w15", reading: "じてんしゃ", display: "自転車", moraGuide: "じ・て・ん・しゃ", mora: 4, wordType: "word" },
    { id: "rep_w16", reading: "たいよう", display: "太陽", moraGuide: "た・い・よ・う", mora: 4, wordType: "word" },
    { id: "rep_w17", reading: "かみなり", display: "雷", moraGuide: "か・み・な・り", mora: 4, wordType: "word" },
    { id: "rep_w18", reading: "だいこん", display: "大根", moraGuide: "だ・い・こ・ん", mora: 4, wordType: "word" },
    { id: "rep_w19", reading: "まないた", display: "まな板", moraGuide: "ま・な・い・た", mora: 4, wordType: "word" },
    { id: "rep_w20", reading: "くつした", display: "靴下", moraGuide: "く・つ・し・た", mora: 4, wordType: "word" },
    // 5モーラ (10語)
    { id: "rep_w21", reading: "れいぞうこ", display: "冷蔵庫", moraGuide: "れ・い・ぞ・う・こ", mora: 5, wordType: "word" },
    { id: "rep_w22", reading: "かたつむり", display: "かたつむり", moraGuide: "か・た・つ・む・り", mora: 5, wordType: "word" },
    { id: "rep_w23", reading: "しょうぼうしゃ", display: "消防車", moraGuide: "しょ・う・ぼ・う・しゃ", mora: 5, wordType: "word" },
    { id: "rep_w24", reading: "せんたくき", display: "洗濯機", moraGuide: "せ・ん・た・く・き", mora: 5, wordType: "word" },
    { id: "rep_w25", reading: "びじゅつかん", display: "美術館", moraGuide: "び・じゅ・つ・か・ん", mora: 5, wordType: "word" },
    { id: "rep_w26", reading: "かんらんしゃ", display: "観覧車", moraGuide: "か・ん・ら・ん・しゃ", mora: 5, wordType: "word" },
    { id: "rep_w27", reading: "たんじょうび", display: "誕生日", moraGuide: "た・ん・じょ・う・び", mora: 5, wordType: "word" },
    { id: "rep_w28", reading: "なつやすみ", display: "夏休み", moraGuide: "な・つ・や・す・み", mora: 5, wordType: "word" },
    { id: "rep_w29", reading: "さくらもち", display: "桜餅", moraGuide: "さ・く・ら・も・ち", mora: 5, wordType: "word" },
    { id: "rep_w30", reading: "きゅうきゅうしゃ", display: "救急車", moraGuide: "きゅ・う・きゅ・う・しゃ", mora: 5, wordType: "word" },
  ];

  const NONWORD_STIMULI = [
    // 3モーラ (10語)
    { id: "rep_nw01", reading: "かぬと", display: "かぬと", moraGuide: "か・ぬ・と", mora: 3, wordType: "nonword" },
    { id: "rep_nw02", reading: "せもた", display: "せもた", moraGuide: "せ・も・た", mora: 3, wordType: "nonword" },
    { id: "rep_nw03", reading: "ぬひら", display: "ぬひら", moraGuide: "ぬ・ひ・ら", mora: 3, wordType: "nonword" },
    { id: "rep_nw04", reading: "ほめく", display: "ほめく", moraGuide: "ほ・め・く", mora: 3, wordType: "nonword" },
    { id: "rep_nw05", reading: "みけろ", display: "みけろ", moraGuide: "み・け・ろ", mora: 3, wordType: "nonword" },
    { id: "rep_nw06", reading: "らすね", display: "らすね", moraGuide: "ら・す・ね", mora: 3, wordType: "nonword" },
    { id: "rep_nw07", reading: "てぬそ", display: "てぬそ", moraGuide: "て・ぬ・そ", mora: 3, wordType: "nonword" },
    { id: "rep_nw08", reading: "のきむ", display: "のきむ", moraGuide: "の・き・む", mora: 3, wordType: "nonword" },
    { id: "rep_nw09", reading: "むけと", display: "むけと", moraGuide: "む・け・と", mora: 3, wordType: "nonword" },
    { id: "rep_nw10", reading: "ゆめそ", display: "ゆめそ", moraGuide: "ゆ・め・そ", mora: 3, wordType: "nonword" },
    // 4モーラ (10語)
    { id: "rep_nw11", reading: "けのたむ", display: "けのたむ", moraGuide: "け・の・た・む", mora: 4, wordType: "nonword" },
    { id: "rep_nw12", reading: "さむねろ", display: "さむねろ", moraGuide: "さ・む・ね・ろ", mora: 4, wordType: "nonword" },
    { id: "rep_nw13", reading: "とひめか", display: "とひめか", moraGuide: "と・ひ・め・か", mora: 4, wordType: "nonword" },
    { id: "rep_nw14", reading: "なせむろ", display: "なせむろ", moraGuide: "な・せ・む・ろ", mora: 4, wordType: "nonword" },
    { id: "rep_nw15", reading: "ふめきそ", display: "ふめきそ", moraGuide: "ふ・め・き・そ", mora: 4, wordType: "nonword" },
    { id: "rep_nw16", reading: "へたぬら", display: "へたぬら", moraGuide: "へ・た・ぬ・ら", mora: 4, wordType: "nonword" },
    { id: "rep_nw17", reading: "めるきそ", display: "めるきそ", moraGuide: "め・る・き・そ", mora: 4, wordType: "nonword" },
    { id: "rep_nw18", reading: "よねすた", display: "よねすた", moraGuide: "よ・ね・す・た", mora: 4, wordType: "nonword" },
    { id: "rep_nw19", reading: "ろまてぬ", display: "ろまてぬ", moraGuide: "ろ・ま・て・ぬ", mora: 4, wordType: "nonword" },
    { id: "rep_nw20", reading: "わくへと", display: "わくへと", moraGuide: "わ・く・へ・と", mora: 4, wordType: "nonword" },
    // 5モーラ (10語)
    { id: "rep_nw21", reading: "かせむろた", display: "かせむろた", moraGuide: "か・せ・む・ろ・た", mora: 5, wordType: "nonword" },
    { id: "rep_nw22", reading: "そぬてひら", display: "そぬてひら", moraGuide: "そ・ぬ・て・ひ・ら", mora: 5, wordType: "nonword" },
    { id: "rep_nw23", reading: "たほめくね", display: "たほめくね", moraGuide: "た・ほ・め・く・ね", mora: 5, wordType: "nonword" },
    { id: "rep_nw24", reading: "ちろすなけ", display: "ちろすなけ", moraGuide: "ち・ろ・す・な・け", mora: 5, wordType: "nonword" },
    { id: "rep_nw25", reading: "ねむきそぬ", display: "ねむきそぬ", moraGuide: "ね・む・き・そ・ぬ", mora: 5, wordType: "nonword" },
    { id: "rep_nw26", reading: "ひたぬめろ", display: "ひたぬめろ", moraGuide: "ひ・た・ぬ・め・ろ", mora: 5, wordType: "nonword" },
    { id: "rep_nw27", reading: "まへきそね", display: "まへきそね", moraGuide: "ま・へ・き・そ・ね", mora: 5, wordType: "nonword" },
    { id: "rep_nw28", reading: "むらてほき", display: "むらてほき", moraGuide: "む・ら・て・ほ・き", mora: 5, wordType: "nonword" },
    { id: "rep_nw29", reading: "ゆせのたむ", display: "ゆせのたむ", moraGuide: "ゆ・せ・の・た・む", mora: 5, wordType: "nonword" },
    { id: "rep_nw30", reading: "ろけひぬさ", display: "ろけひぬさ", moraGuide: "ろ・け・ひ・ぬ・さ", mora: 5, wordType: "nonword" },
  ];

  const ALL_STIMULI = [...REAL_WORD_STIMULI, ...NONWORD_STIMULI];

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function formatStimulusCsvName(stimulus) {
    if (stimulus.wordType === "nonword") {
      return `${stimulus.reading} [非語]`;
    }
    if (stimulus.display && stimulus.display !== stimulus.reading) {
      return `${stimulus.reading} (${stimulus.display})`;
    }
    return stimulus.reading;
  }

  class RepetitionTask {
    constructor() {
      this.id = TASK_ID;
      this.name = TASK_NAME;
      this.description =
        "復唱課題（実在語・非語・混合選択／術前採用選択・術中評価）";
      this.session = null;
      this.app = null;

      this.selectedMode = localStorage.getItem(STORAGE_KEY_MODE) || "word";
      if (!MODE_LABELS[this.selectedMode]) this.selectedMode = "word";

      this.selectedMora = localStorage.getItem(STORAGE_KEY_MORA) || "all";
      if (!["all", "3", "4", "5"].includes(this.selectedMora)) {
        this.selectedMora = "all";
      }

      this.autoSpeak = localStorage.getItem(STORAGE_KEY_AUTO_SPEAK) === "true";
      const storedRate = parseFloat(
        localStorage.getItem(STORAGE_KEY_SPEECH_RATE) || "1.0",
      );
      this.speechRate = storedRate === 0.75 || storedRate === 0.7 ? 0.75 : 1.0;
      this.audioEl = null;
      this.jaVoice = null;
      this.initSpeechVoices();
    }

    async init(app) {
      this.app = app;
      // Note: Do not write to the shared "stimuli" store used by Object Naming.
    }

    isMatchingSession(sessionData) {
      return sessionData && sessionData.taskId === TASK_ID;
    }

    getFilteredStimuli(mode, moraFilter) {
      let list;
      if (mode === "word") {
        list = REAL_WORD_STIMULI;
      } else if (mode === "nonword") {
        list = NONWORD_STIMULI;
      } else {
        list = ALL_STIMULI;
      }

      if (moraFilter && moraFilter !== "all") {
        const targetMora = parseInt(moraFilter, 10);
        list = list.filter((s) => s.mora === targetMora);
      }
      return list.slice();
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

    /**
     * 最新の術前セッションから各刺激IDの採用状態を集約して返す。
     * 実在語と非語を別々に術前練習した場合でも、各語の最新判定が反映される。
     */
    buildLatestSelectionMap(preSessions) {
      const selectionMap = new Map();
      // preSessions は新しい順。最初に見つかった判定をその刺激の最新設定とする。
      for (const sess of preSessions) {
        for (const r of sess.results || []) {
          if (!selectionMap.has(r.id)) {
            const isSelected =
              r.selected !== undefined ? r.selected : r.result === "correct";
            selectionMap.set(r.id, isSelected);
          }
        }
      }
      return selectionMap;
    }

    /**
     * 最新の術前セッションから各刺激IDの最新正誤結果を集約して返す。
     * 未実施の刺激は Map に含まれない。
     */
    buildLatestResultMap(preSessions) {
      const resultMap = new Map();
      for (const sess of preSessions) {
        for (const r of sess.results || []) {
          if (!resultMap.has(r.id) && r.result) {
            resultMap.set(r.id, r.result);
          }
        }
      }
      return resultMap;
    }

    /**
     * 患者ごとの有効な術中採用マップ（全60語分）を返す。
     * 患者レコードに保存された repAdoptedMap を優先し、未登録の語は最新術前セッションから補完する。
     */
    async getEffectiveSelectionMap(patientId, preSessions) {
      const sessions = preSessions || (await this.getPreSessions(patientId));
      const sessionSelectionMap = this.buildLatestSelectionMap(sessions);
      const patientRecord = await this.app.db.get("patients", patientId);
      const savedMap =
        patientRecord &&
        patientRecord.repAdoptedMap &&
        typeof patientRecord.repAdoptedMap === "object"
          ? patientRecord.repAdoptedMap
          : {};

      const effectiveMap = new Map();
      for (const stim of ALL_STIMULI) {
        if (typeof savedMap[stim.id] === "boolean") {
          effectiveMap.set(stim.id, savedMap[stim.id]);
        } else if (sessionSelectionMap.has(stim.id)) {
          effectiveMap.set(stim.id, sessionSelectionMap.get(stim.id));
        } else {
          effectiveMap.set(stim.id, false);
        }
      }
      return effectiveMap;
    }

    /**
     * 術中採用マップを患者レコードに保存し、既存の術前セッションの selected とも同期する。
     */
    async saveAdoptedMap(patientId, selectionMap, preSessions) {
      const patientRecord = await this.app.db.get("patients", patientId);
      if (patientRecord) {
        const nextAdoptedMap = {
          ...(patientRecord.repAdoptedMap || {}),
        };
        selectionMap.forEach((val, id) => {
          nextAdoptedMap[id] = !!val;
        });
        patientRecord.repAdoptedMap = nextAdoptedMap;
        await this.app.db.put("patients", patientRecord);
      }

      const sessions = preSessions || (await this.getPreSessions(patientId));
      for (const sess of sessions) {
        let changed = false;
        for (const r of sess.results || []) {
          if (selectionMap.has(r.id)) {
            const nextVal = !!selectionMap.get(r.id);
            if (r.selected !== nextVal) {
              r.selected = nextVal;
              changed = true;
            }
          }
        }
        if (changed) {
          await this.app.db.put("sessions", sess);
        }
      }
    }

    openLauncher(patient, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");

      const renderLauncher = () => {
        const filteredCount = this.getFilteredStimuli(
          this.selectedMode,
          this.selectedMora,
        ).length;

        modal.innerHTML = `
          <div class="modal-content rep-launcher-modal">
            <h2>${TASK_NAME}: ${escapeHtml(patient.id)}</h2>

            <div class="rep-section">
              <span class="rep-section-label">出題する語の種類</span>
              <div class="rep-mode-grid" id="rep-mode-grid">
                <button type="button" class="rep-mode-btn ${this.selectedMode === "word" ? "rep-active" : ""}" data-mode="word">
                  <span class="rep-mode-title">実在語</span>
                  <span class="rep-mode-sub">実在する単語 (30語)</span>
                </button>
                <button type="button" class="rep-mode-btn ${this.selectedMode === "nonword" ? "rep-active" : ""}" data-mode="nonword">
                  <span class="rep-mode-title">非語</span>
                  <span class="rep-mode-sub">無意味な音列 (30語)</span>
                </button>
                <button type="button" class="rep-mode-btn ${this.selectedMode === "mixed" ? "rep-active" : ""}" data-mode="mixed">
                  <span class="rep-mode-title">混合</span>
                  <span class="rep-mode-sub">実在語＋非語 (60語)</span>
                </button>
              </div>
            </div>

            <div class="rep-section">
              <span class="rep-section-label">モーラ数（音節長）</span>
              <div class="rep-mora-group" id="rep-mora-group">
                <button type="button" class="rep-mora-btn ${this.selectedMora === "all" ? "rep-active" : ""}" data-mora="all">すべて</button>
                <button type="button" class="rep-mora-btn ${this.selectedMora === "3" ? "rep-active" : ""}" data-mora="3">3モーラ</button>
                <button type="button" class="rep-mora-btn ${this.selectedMora === "4" ? "rep-active" : ""}" data-mora="4">4モーラ</button>
                <button type="button" class="rep-mora-btn ${this.selectedMora === "5" ? "rep-active" : ""}" data-mora="5">5モーラ</button>
              </div>
            </div>

            <div class="rep-launcher-info">
              選択条件: <strong>${MODE_LABELS[this.selectedMode]}</strong> /
              <strong>${this.selectedMora === "all" ? "3〜5モーラ" : this.selectedMora + "モーラ"}</strong>（全 ${filteredCount} 問）<br />
              検者が表示された語を読み上げるか音声再生し、被験者の復唱を判定します。
            </div>

            <div class="modal-actions rep-launcher-actions">
              <button class="btn btn-primary" id="rep-start-pre" style="margin-bottom:10px">術前練習 (${MODE_LABELS[this.selectedMode]} ${filteredCount}問)</button>
              <button class="btn btn-secondary" id="rep-review-pre" style="margin-bottom:10px">正答確認・術中採用設定 (全${ALL_STIMULI.length}語一覧)</button>
              <button class="btn btn-mapping" id="rep-start-intra-mapping" style="margin-bottom:10px">術中評価：マッピング用 (採用済みの${MODE_LABELS[this.selectedMode]}のみ)</button>
              <button class="btn btn-success" id="rep-start-intra-monitoring" style="margin-bottom:10px">術中評価：モニタリング用 (採用済みの${MODE_LABELS[this.selectedMode]}のみ)</button>
              <button class="btn" id="rep-modal-close">戻る</button>
            </div>
          </div>
        `;

        modal.querySelectorAll(".rep-mode-btn").forEach((btn) => {
          btn.onclick = () => {
            this.selectedMode = btn.dataset.mode;
            localStorage.setItem(STORAGE_KEY_MODE, this.selectedMode);
            renderLauncher();
          };
        });

        modal.querySelectorAll(".rep-mora-btn").forEach((btn) => {
          btn.onclick = () => {
            this.selectedMora = btn.dataset.mora;
            localStorage.setItem(STORAGE_KEY_MORA, this.selectedMora);
            renderLauncher();
          };
        });

        document.getElementById("rep-modal-close").onclick = () =>
          app.showTaskSelectorModal(patient);

        document.getElementById("rep-start-pre").onclick = () => {
          modal.classList.add("hidden");
          this.startSession(patient, "pre");
        };

        document.getElementById("rep-review-pre").onclick = async () => {
          this.openAllItemsReview(patient, app);
        };

        const launchIntra = async (intraMode) => {
          const preSessions = await this.getPreSessions(patient.id);
          const candidates = this.getFilteredStimuli(
            this.selectedMode,
            this.selectedMora,
          );
          const selectionMap = await this.getEffectiveSelectionMap(
            patient.id,
            preSessions,
          );
          const adopted = candidates.filter(
            (s) => selectionMap.get(s.id) === true,
          );

          if (adopted.length === 0) {
            if (
              !confirm(
                `選択条件（${MODE_LABELS[this.selectedMode]} / ${this.selectedMora === "all" ? "全モーラ" : this.selectedMora + "モーラ"}）に該当する術中採用語がありません。\n条件に合致する全刺激（${candidates.length}問）を提示しますか？`,
              )
            ) {
              return;
            }
            modal.classList.add("hidden");
            this.startSession(patient, "intra", {
              ignoreSelection: true,
              intraMode,
            });
            return;
          }

          modal.classList.add("hidden");
          this.startSession(patient, "intra", { intraMode });
        };

        document.getElementById("rep-start-intra-mapping").onclick = () =>
          launchIntra("mapping");
        document.getElementById("rep-start-intra-monitoring").onclick = () =>
          launchIntra("monitoring");
      };

      renderLauncher();
    }

    async startSession(patient, type, options = {}) {
      const candidates = this.getFilteredStimuli(
        this.selectedMode,
        this.selectedMora,
      );
      let sessionStimuli = candidates;

      if (type === "intra" && !options.ignoreSelection) {
        const preSessions = await this.getPreSessions(patient.id);
        const selectionMap = await this.getEffectiveSelectionMap(
          patient.id,
          preSessions,
        );
        const adopted = candidates.filter(
          (s) => selectionMap.get(s.id) === true,
        );
        if (adopted.length > 0) {
          sessionStimuli = adopted;
        }
      }

      sessionStimuli = shuffleArray(sessionStimuli);

      this.session = {
        patientId: patient.id,
        type,
        intraMode:
          type === "intra" ? options.intraMode || "monitoring" : null,
        stimulusMode: this.selectedMode,
        moraFilter: this.selectedMora,
        stimuli: sessionStimuli,
        currentIndex: 0,
        results: [],
        date: new Date().toISOString(),
        awaitingNext: false,
        textMasked: false,
        lastSpokenIndex: -1,
      };

      this.app.setSessionActive(true);
      this.renderSession();
    }

    initSpeechVoices() {
      if (!this.supportsSpeech()) return;
      const scoreVoice = (v) => {
        const name = (v.name || "").toLowerCase();
        let score = 0;
        if (/natural|neural|online/.test(name)) score += 100;
        if (/nanami|keita|google|kyoko|o-ren|siri|enhanced|premium/.test(name)) {
          score += 50;
        }
        if (/haruka|ayumi|ichiro|sayaka/.test(name)) score += 10;
        return score;
      };
      const pickVoice = () => {
        const voices = (window.speechSynthesis.getVoices() || []).filter(
          (v) =>
            v.lang && v.lang.toLowerCase().replace("_", "-").startsWith("ja"),
        );
        voices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
        this.jaVoice = voices[0] || null;
      };
      pickVoice();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
      }
    }

    supportsSpeech() {
      return (
        typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        typeof window.SpeechSynthesisUtterance === "function"
      );
    }

    getFallbackSpeechText(stimulus) {
      if (!stimulus) return "";
      if (TTS_SPEECH_OVERRIDES[stimulus.id]) {
        return TTS_SPEECH_OVERRIDES[stimulus.id];
      }
      if (stimulus.wordType === "word" && stimulus.display) {
        return stimulus.display;
      }
      return stimulus.reading;
    }

    setSpeakingIndicator(active) {
      const speakBtn = document.getElementById("rep-speak-btn");
      if (speakBtn) {
        speakBtn.classList.toggle("rep-speaking", !!active);
      }
    }

    stopSpeech() {
      if (this.audioEl) {
        try {
          this.audioEl.onplay = null;
          this.audioEl.onended = null;
          this.audioEl.onerror = null;
          this.audioEl.pause();
        } catch (_err) {
          // Ignore audio cleanup errors
        }
        this.audioEl = null;
      }
      if (this.supportsSpeech()) {
        try {
          window.speechSynthesis.cancel();
        } catch (_err) {
          // Ignore speech synthesis errors on restricted environments
        }
      }
      this.setSpeakingIndicator(false);
    }

    speakViaWebSpeech(stimulus) {
      if (!this.supportsSpeech() || !stimulus) return;
      try {
        window.speechSynthesis.cancel();
        const text = this.getFallbackSpeechText(stimulus);
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = "ja-JP";
        utterance.rate = this.speechRate === 0.75 ? 0.75 : 0.95;
        utterance.pitch = 1.0;
        if (this.jaVoice) {
          utterance.voice = this.jaVoice;
        }
        utterance.onstart = () => this.setSpeakingIndicator(true);
        utterance.onend = () => this.setSpeakingIndicator(false);
        utterance.onerror = () => this.setSpeakingIndicator(false);
        window.speechSynthesis.speak(utterance);
      } catch (_err) {
        this.setSpeakingIndicator(false);
      }
    }

    // 事前生成した高品質ニューラル音声(MP3)を優先再生し、失敗時のみブラウザTTSにフォールバック
    speakStimulus(stimulus) {
      if (!stimulus) return;
      this.stopSpeech();

      const audio = new Audio(`${AUDIO_BASE_PATH}${stimulus.id}.mp3`);
      audio.playbackRate = this.speechRate;
      this.audioEl = audio;

      const fallback = () => {
        if (this.audioEl !== audio) return;
        this.audioEl = null;
        this.setSpeakingIndicator(false);
        this.speakViaWebSpeech(stimulus);
      };

      audio.onplay = () => {
        if (this.audioEl === audio) {
          this.setSpeakingIndicator(true);
        }
      };
      audio.onended = () => {
        if (this.audioEl === audio) {
          this.audioEl = null;
          this.setSpeakingIndicator(false);
        }
      };
      audio.onerror = fallback;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => fallback());
      }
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
      screen.className = "rep-session-screen";

      const total = this.session.stimuli.length;
      const progress = (this.session.currentIndex / total) * 100;
      const isAwaiting = this.session.awaitingNext;
      const isWord = stimulus.wordType === "word";
      const showKanji =
        isWord && stimulus.display && stimulus.display !== stimulus.reading;

      screen.innerHTML = `
        <div class="progress-bar" style="width: ${progress}%"></div>
        <div class="session-header rep-session-header">
          <div class="rep-session-title-row">
            <span class="rep-session-title">REPETITION TASK</span>
            <span class="rep-mode-pill">${MODE_LABELS[this.session.stimulusMode]}</span>
          </div>
          <div class="rep-session-meta-row">
            <span>${this.session.type === "pre" ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"} / ${escapeHtml(this.session.patientId)} / ${this.session.currentIndex + 1} / ${total} 問目</span>
            <button class="btn btn-danger" id="rep-abort-session" style="padding: 8px 16px; font-size: 16px;">中断</button>
          </div>
        </div>

        <div class="rep-stimulus-container">
          <div class="rep-stimulus-stage" style="${isAwaiting ? "visibility: hidden;" : ""}">
            <div class="rep-badge-row">
              <span class="rep-type-badge ${isWord ? "rep-type-word" : "rep-type-nonword"}">
                ${isWord ? "実在語" : "非語（無意味語）"}
              </span>
              <span class="rep-mora-badge">${stimulus.mora}モーラ</span>
            </div>

            <div class="rep-word-card ${isWord ? "rep-card-word" : "rep-card-nonword"}">
              ${
                this.session.textMasked
                  ? `<div class="rep-masked-placeholder">文字非表示中（聴覚提示モード）</div>`
                  : `
                    <div class="rep-word-main">${escapeHtml(stimulus.reading)}</div>
                    ${showKanji ? `<div class="rep-word-kanji">（${escapeHtml(stimulus.display)}）</div>` : ""}
                    <div class="rep-word-mora-guide">${escapeHtml(stimulus.moraGuide)}</div>
                  `
              }
            </div>

            <div class="rep-prompt-hint">
              「これから言う言葉を、そのまま繰り返してください」
            </div>

            <div class="rep-assist-bar">
              <button type="button" class="rep-assist-btn rep-assist-primary" id="rep-speak-btn">🔊 音声再生</button>
              <button type="button" class="rep-assist-btn ${this.speechRate === 0.75 ? "rep-assist-active" : ""}" id="rep-rate-btn">
                速度: ${this.speechRate === 0.75 ? "ゆっくり" : "標準"}
              </button>
              <button type="button" class="rep-assist-btn ${this.autoSpeak ? "rep-assist-active" : ""}" id="rep-autospeak-btn">
                自動再生: ${this.autoSpeak ? "ON" : "OFF"}
              </button>
              <button type="button" class="rep-assist-btn ${this.session.textMasked ? "rep-assist-active" : ""}" id="rep-mask-btn">
                ${this.session.textMasked ? "文字を表示" : "文字を隠す"}
              </button>
            </div>
          </div>
        </div>

        <div class="capture-controls">
          ${
            isAwaiting
              ? `<button class="btn btn-primary rep-next-btn" id="rep-next-card-btn">次へ</button>`
              : `
                <button class="capture-btn btn-danger" data-res="incorrect" style="width: 40%">誤答</button>
                <button class="capture-btn btn-success" data-res="correct" style="width: 40%">正答</button>
              `
          }
        </div>
      `;

      document.getElementById("rep-abort-session").onclick = () => {
        const answeredCount = this.session.results.length;
        if (answeredCount === 0) {
          if (confirm("中断して終了しますか？（回答が0件のため記録は保存されません）")) {
            this.cancelSessionWithoutSave();
          }
          return;
        }
        if (
          confirm(
            `中断しますか？ここまでの記録（${answeredCount}問）は保存されます。`,
          )
        ) {
          this.finishSession();
        }
      };

      if (isAwaiting) {
        const nextBtn = document.getElementById("rep-next-card-btn");
        nextBtn.onclick = () => {
          nextBtn.disabled = true;
          nextBtn.textContent = "待機中...";
          setTimeout(() => {
            if (!this.session) return;
            this.session.currentIndex++;
            this.session.awaitingNext = false;
            this.renderSession();
          }, this.app.nextDelay * 1000);
        };
        return;
      }

      document.getElementById("rep-speak-btn").onclick = () => {
        this.speakStimulus(stimulus);
      };

      document.getElementById("rep-rate-btn").onclick = () => {
        this.speechRate = this.speechRate === 1.0 ? 0.75 : 1.0;
        localStorage.setItem(STORAGE_KEY_SPEECH_RATE, String(this.speechRate));
        this.renderSession();
      };

      document.getElementById("rep-autospeak-btn").onclick = () => {
        this.autoSpeak = !this.autoSpeak;
        localStorage.setItem(STORAGE_KEY_AUTO_SPEAK, String(this.autoSpeak));
        this.renderSession();
      };

      if (
        this.autoSpeak &&
        this.session.lastSpokenIndex !== this.session.currentIndex
      ) {
        this.session.lastSpokenIndex = this.session.currentIndex;
        this.speakStimulus(stimulus);
      }

      document.getElementById("rep-mask-btn").onclick = () => {
        this.session.textMasked = !this.session.textMasked;
        this.renderSession();
      };

      screen.querySelectorAll(".capture-btn").forEach((btn) => {
        btn.onclick = () => {
          this.stopSpeech();
          this.session.results.push({
            id: stimulus.id,
            name: formatStimulusCsvName(stimulus),
            reading: stimulus.reading,
            display: stimulus.display,
            wordType: stimulus.wordType,
            mora: stimulus.mora,
            result: btn.getAttribute("data-res"),
          });

          if (this.session.type === "pre") {
            this.session.currentIndex++;
            this.renderSession();
          } else {
            this.session.awaitingNext = true;
            this.renderSession();
          }
        };
      });
    }

    cancelSessionWithoutSave() {
      this.stopSpeech();
      const screen = document.getElementById("session-screen");
      if (screen) screen.remove();
      this.session = null;
      this.app.setSessionActive(false);
      this.app.render();
    }

    async finishSession() {
      this.stopSpeech();
      if (!this.session) return;

      const results = this.session.results;
      const correctCount = results.filter((r) => r.result === "correct").length;
      const totalCount = results.length;

      const sessionData = {
        taskId: TASK_ID,
        taskName: TASK_NAME,
        patientId: this.session.patientId,
        type: this.session.type,
        intraMode: this.session.intraMode || null,
        stimulusMode: this.session.stimulusMode,
        moraFilter: this.session.moraFilter,
        date: this.session.date,
        results: results,
        correctCount,
        totalCount,
      };

      const id = await this.app.db.put("sessions", sessionData);
      sessionData.sessionId = id;

      // 術前練習終了時は、今回実施した語のデフォルト採用状態（正答＝採用）を患者設定にも反映
      if (this.session.type === "pre") {
        const partialMap = new Map();
        results.forEach((r) => {
          const isSelected =
            r.selected !== undefined ? r.selected : r.result === "correct";
          r.selected = isSelected;
          partialMap.set(r.id, isSelected);
        });
        await this.app.db.put("sessions", sessionData);
        const patientRecord = await this.app.db.get(
          "patients",
          this.session.patientId,
        );
        if (patientRecord) {
          const nextAdoptedMap = {
            ...(patientRecord.repAdoptedMap || {}),
          };
          partialMap.forEach((val, stimId) => {
            nextAdoptedMap[stimId] = val;
          });
          patientRecord.repAdoptedMap = nextAdoptedMap;
          await this.app.db.put("patients", patientRecord);
        }
      }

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
        const wordRes = results.filter((r) => r.wordType === "word");
        const nonwordRes = results.filter((r) => r.wordType === "nonword");

        let summary = `終了しました\n全体正答率: ${rate}% (${correctCount}/${totalCount})`;
        if (wordRes.length > 0 && nonwordRes.length > 0) {
          const wCorrect = wordRes.filter((r) => r.result === "correct").length;
          const nwCorrect = nonwordRes.filter(
            (r) => r.result === "correct",
          ).length;
          summary += `\n実在語: ${Math.round((wCorrect / wordRes.length) * 100)}% (${wCorrect}/${wordRes.length})`;
          summary += `\n非語: ${Math.round((nwCorrect / nonwordRes.length) * 100)}% (${nwCorrect}/${nonwordRes.length})`;
        }

        alert(summary);
        this.app.render();
      }
    }

    /**
     * 全課題（実在語30語＋非語30語＝全60語）の一覧確認・術中採用設定モーダル
     * 術前練習の有無に関わらず、すべての刺激と最新の術前正誤を確認・採用設定できる。
     */
    async openAllItemsReview(patient, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");

      const preSessions = await this.getPreSessions(patient.id);
      const latestResultMap = this.buildLatestResultMap(preSessions);
      const selectionMap = await this.getEffectiveSelectionMap(
        patient.id,
        preSessions,
      );

      let activeTypeFilter = "all";
      let activeMoraFilter = "all";

      const renderAllItemsContent = (preserveScrollTop = 0) => {
        const testedItems = ALL_STIMULI.filter((s) => latestResultMap.has(s.id));
        const testedCorrect = testedItems.filter(
          (s) => latestResultMap.get(s.id) === "correct",
        ).length;
        const testedRate =
          testedItems.length > 0
            ? Math.round((testedCorrect / testedItems.length) * 100)
            : 0;

        const adoptedWords = REAL_WORD_STIMULI.filter(
          (s) => selectionMap.get(s.id) === true,
        ).length;
        const adoptedNonwords = NONWORD_STIMULI.filter(
          (s) => selectionMap.get(s.id) === true,
        ).length;
        const adoptedTotal = adoptedWords + adoptedNonwords;

        const filteredStimuli = ALL_STIMULI.filter((s) => {
          if (activeTypeFilter === "word" && s.wordType !== "word") {
            return false;
          }
          if (activeTypeFilter === "nonword" && s.wordType !== "nonword") {
            return false;
          }
          if (
            activeMoraFilter !== "all" &&
            s.mora !== parseInt(activeMoraFilter, 10)
          ) {
            return false;
          }
          return true;
        });

        const gridHtml = filteredStimuli
          .map((stim) => {
            const isSelected = selectionMap.get(stim.id) === true;
            const isWord = stim.wordType === "word";
            const preResult = latestResultMap.get(stim.id); // "correct" | "incorrect" | undefined

            let resTagHtml;
            if (preResult === "correct") {
              resTagHtml = `<span class="res-tag res-tag-correct">○ 正答</span>`;
            } else if (preResult === "incorrect") {
              resTagHtml = `<span class="res-tag res-tag-incorrect">× 誤答</span>`;
            } else {
              resTagHtml = `<span class="res-tag rep-res-tag-untested">— 未実施</span>`;
            }

            const subText =
              isWord && stim.display && stim.display !== stim.reading
                ? `${stim.display} / ${stim.mora}モーラ`
                : `${stim.mora}モーラ`;

            return `
              <div class="rep-review-item ${isSelected ? "rep-selected" : "rep-unselected"}" data-stim-id="${stim.id}">
                <div class="rep-review-tags">
                  ${resTagHtml}
                  <span class="rep-mini-badge ${isWord ? "rep-mini-word" : "rep-mini-nonword"}">
                    ${isWord ? "実在語" : "非語"}
                  </span>
                </div>
                <div class="rep-review-word">${escapeHtml(stim.reading)}</div>
                <div class="rep-review-sub">${escapeHtml(subText)}</div>
                <button type="button" class="select-toggle">${isSelected ? "採用中" : "不採用"}</button>
              </div>
            `;
          })
          .join("");

        modal.innerHTML = `
          <div class="modal-content rep-review-modal">
            <h2>復唱課題：全課題一覧・正答確認 / 術中採用設定 (${escapeHtml(patient.id)})</h2>
            <p style="margin: 4px 0 0; font-size: 14px; color: var(--text-muted);">
              すべての課題（全${ALL_STIMULI.length}語）の術前結果と術中採用状態を確認・設定できます。未実施の語も手動で採用可能です。
            </p>

            <div class="rep-review-summary">
              <div class="rep-stat-chip">
                全課題: <strong>${ALL_STIMULI.length}語</strong>（実施済: ${testedItems.length}語）
              </div>
              <div class="rep-stat-chip">
                術前正答: ${
                  testedItems.length > 0
                    ? `<strong>${testedRate}%</strong> (${testedCorrect}/${testedItems.length})`
                    : `<strong>未実施</strong>`
                }
              </div>
              <div class="rep-stat-chip">
                術中採用: <strong>${adoptedTotal}</strong> / ${ALL_STIMULI.length}語（実在語 ${adoptedWords} / 非語 ${adoptedNonwords}）
              </div>
            </div>

            <div class="rep-review-toolbar">
              <div class="rep-filter-group">
                <div class="rep-filter-tabs">
                  <button type="button" class="rep-filter-tab ${activeTypeFilter === "all" ? "rep-active" : ""}" data-type-filter="all">すべて (${ALL_STIMULI.length})</button>
                  <button type="button" class="rep-filter-tab ${activeTypeFilter === "word" ? "rep-active" : ""}" data-type-filter="word">実在語 (${REAL_WORD_STIMULI.length})</button>
                  <button type="button" class="rep-filter-tab ${activeTypeFilter === "nonword" ? "rep-active" : ""}" data-type-filter="nonword">非語 (${NONWORD_STIMULI.length})</button>
                </div>
                <div class="rep-filter-tabs">
                  <button type="button" class="rep-filter-tab ${activeMoraFilter === "all" ? "rep-active" : ""}" data-mora-filter="all">全モーラ</button>
                  <button type="button" class="rep-filter-tab ${activeMoraFilter === "3" ? "rep-active" : ""}" data-mora-filter="3">3M</button>
                  <button type="button" class="rep-filter-tab ${activeMoraFilter === "4" ? "rep-active" : ""}" data-mora-filter="4">4M</button>
                  <button type="button" class="rep-filter-tab ${activeMoraFilter === "5" ? "rep-active" : ""}" data-mora-filter="5">5M</button>
                </div>
              </div>
              <div class="rep-bulk-actions">
                <button type="button" class="rep-bulk-btn" id="rep-all-bulk-correct">正答のみ採用</button>
                <button type="button" class="rep-bulk-btn" id="rep-all-bulk-all">表示中を全採用</button>
                <button type="button" class="rep-bulk-btn" id="rep-all-bulk-none">表示中を全解除</button>
              </div>
            </div>

            <div class="rep-review-grid" id="rep-review-grid">
              ${gridHtml}
            </div>

            <div class="modal-actions">
              <button class="btn" id="rep-all-back">戻る</button>
              <button class="btn btn-primary" id="rep-save-all-review">設定を保存して終了</button>
            </div>
          </div>
        `;

        const grid = document.getElementById("rep-review-grid");
        if (grid && preserveScrollTop > 0) {
          grid.scrollTop = preserveScrollTop;
        }

        modal.querySelectorAll("[data-type-filter]").forEach((tab) => {
          tab.onclick = () => {
            activeTypeFilter = tab.dataset.typeFilter;
            renderAllItemsContent(0);
          };
        });

        modal.querySelectorAll("[data-mora-filter]").forEach((tab) => {
          tab.onclick = () => {
            activeMoraFilter = tab.dataset.moraFilter;
            renderAllItemsContent(0);
          };
        });

        grid.onclick = (e) => {
          const item = e.target.closest(".rep-review-item");
          if (!item) return;
          const stimId = item.dataset.stimId;
          const currentScroll = grid.scrollTop;
          selectionMap.set(stimId, !(selectionMap.get(stimId) === true));
          renderAllItemsContent(currentScroll);
        };

        document.getElementById("rep-all-bulk-correct").onclick = () => {
          const currentScroll = grid.scrollTop;
          filteredStimuli.forEach((s) => {
            selectionMap.set(s.id, latestResultMap.get(s.id) === "correct");
          });
          renderAllItemsContent(currentScroll);
        };

        document.getElementById("rep-all-bulk-all").onclick = () => {
          const currentScroll = grid.scrollTop;
          filteredStimuli.forEach((s) => {
            selectionMap.set(s.id, true);
          });
          renderAllItemsContent(currentScroll);
        };

        document.getElementById("rep-all-bulk-none").onclick = () => {
          const currentScroll = grid.scrollTop;
          filteredStimuli.forEach((s) => {
            selectionMap.set(s.id, false);
          });
          renderAllItemsContent(currentScroll);
        };

        document.getElementById("rep-all-back").onclick = () => {
          this.openLauncher(patient, app);
        };

        document.getElementById("rep-save-all-review").onclick = async () => {
          await this.saveAdoptedMap(patient.id, selectionMap, preSessions);
          modal.classList.add("hidden");
          app.render();
        };
      };

      renderAllItemsContent(0);
    }

    async openSessionReview(sessionData, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      const isIntra = sessionData.type === "intra";
      const results = sessionData.results || [];

      // 未定義の selected をデフォルト（正答のみ採用）で初期化
      results.forEach((res) => {
        if (res.selected === undefined) {
          res.selected = res.result === "correct";
        }
      });

      const hasWords = results.some((r) => r.wordType === "word");
      const hasNonwords = results.some((r) => r.wordType === "nonword");
      let activeFilter = "all";

      const calcStat = (items) => {
        const total = items.length;
        const correct = items.filter((r) => r.result === "correct").length;
        const rate = total > 0 ? Math.round((correct / total) * 100) : 0;
        return { total, correct, rate };
      };

      const renderReviewContent = (preserveScrollTop = 0) => {
        const allStat = calcStat(results);
        const wordItems = results.filter((r) => r.wordType === "word");
        const nonwordItems = results.filter((r) => r.wordType === "nonword");
        const wordStat = calcStat(wordItems);
        const nonwordStat = calcStat(nonwordItems);
        const adoptedCount = results.filter((r) => r.selected).length;

        const filteredEntries = results
          .map((res, index) => ({ res, index }))
          .filter(({ res }) => {
            if (activeFilter === "word") return res.wordType === "word";
            if (activeFilter === "nonword") return res.wordType === "nonword";
            return true;
          });

        const gridHtml = filteredEntries
          .map(({ res, index }) => {
            const isSelected = !!res.selected;
            const isWord = res.wordType !== "nonword";
            const readingText = res.reading || res.name || "";
            const subText =
              isWord && res.display && res.display !== readingText
                ? `${res.display}${res.mora ? " / " + res.mora + "モーラ" : ""}`
                : res.mora
                  ? `${res.mora}モーラ`
                  : "";

            return `
              <div class="rep-review-item ${isSelected ? "rep-selected" : "rep-unselected"} ${isIntra ? "rep-readonly" : ""}" data-index="${index}">
                <div class="rep-review-tags">
                  <span class="res-tag ${res.result === "correct" ? "res-tag-correct" : "res-tag-incorrect"}">
                    ${res.result === "correct" ? "○ 正答" : "× 誤答"}
                  </span>
                  <span class="rep-mini-badge ${isWord ? "rep-mini-word" : "rep-mini-nonword"}">
                    ${isWord ? "実在語" : "非語"}
                  </span>
                </div>
                <div class="rep-review-word">${escapeHtml(readingText)}</div>
                ${subText ? `<div class="rep-review-sub">${escapeHtml(subText)}</div>` : ""}
                ${!isIntra ? `<button type="button" class="select-toggle">${isSelected ? "採用中" : "不採用"}</button>` : ""}
              </div>
            `;
          })
          .join("");

        modal.innerHTML = `
          <div class="modal-content rep-review-modal">
            <h2>${isIntra ? "復唱課題：術中評価結果確認" : "復唱課題：術前練習結果確認 / 術中採用選択"}</h2>
            <p style="margin: 4px 0 0; font-size: 14px; color: var(--text-muted);">
              ${
                isIntra
                  ? "術中に行われた復唱評価の結果一覧です。"
                  : "術中評価に使用する語を選択してください（デフォルトで正答のみ採用されています）。"
              }
            </p>

            <div class="rep-review-summary">
              <div class="rep-stat-chip">
                全体: <strong>${allStat.rate}%</strong> (${allStat.correct}/${allStat.total})
              </div>
              ${
                hasWords
                  ? `<div class="rep-stat-chip">実在語: <strong>${wordStat.rate}%</strong> (${wordStat.correct}/${wordStat.total})</div>`
                  : ""
              }
              ${
                hasNonwords
                  ? `<div class="rep-stat-chip">非語: <strong>${nonwordStat.rate}%</strong> (${nonwordStat.correct}/${nonwordStat.total})</div>`
                  : ""
              }
              ${
                !isIntra
                  ? `<div class="rep-stat-chip">術中採用: <strong>${adoptedCount}</strong> / ${allStat.total} 語</div>`
                  : ""
              }
            </div>

            <div class="rep-review-toolbar">
              <div class="rep-filter-tabs">
                ${
                  hasWords && hasNonwords
                    ? `
                      <button type="button" class="rep-filter-tab ${activeFilter === "all" ? "rep-active" : ""}" data-filter="all">すべて (${results.length})</button>
                      <button type="button" class="rep-filter-tab ${activeFilter === "word" ? "rep-active" : ""}" data-filter="word">実在語 (${wordItems.length})</button>
                      <button type="button" class="rep-filter-tab ${activeFilter === "nonword" ? "rep-active" : ""}" data-filter="nonword">非語 (${nonwordItems.length})</button>
                    `
                    : ""
                }
              </div>
              ${
                !isIntra
                  ? `
                    <div class="rep-bulk-actions">
                      <button type="button" class="rep-bulk-btn" id="rep-bulk-correct">正答のみ採用</button>
                      <button type="button" class="rep-bulk-btn" id="rep-bulk-all">表示中を全採用</button>
                      <button type="button" class="rep-bulk-btn" id="rep-bulk-none">表示中を全解除</button>
                    </div>
                  `
                  : ""
              }
            </div>

            <div class="rep-review-grid" id="rep-review-grid">
              ${gridHtml}
            </div>

            <div class="modal-actions">
              <button class="btn btn-primary" id="rep-save-review">${isIntra ? "閉じる" : "設定を保存して終了"}</button>
            </div>
          </div>
        `;

        const grid = document.getElementById("rep-review-grid");
        if (grid && preserveScrollTop > 0) {
          grid.scrollTop = preserveScrollTop;
        }

        modal.querySelectorAll(".rep-filter-tab").forEach((tab) => {
          tab.onclick = () => {
            activeFilter = tab.dataset.filter;
            renderReviewContent(0);
          };
        });

        if (!isIntra) {
          grid.onclick = (e) => {
            const item = e.target.closest(".rep-review-item");
            if (!item) return;
            const index = parseInt(item.dataset.index, 10);
            const currentScroll = grid.scrollTop;
            results[index].selected = !results[index].selected;
            renderReviewContent(currentScroll);
          };

          const getTargetItems = () =>
            results.filter((r) => {
              if (activeFilter === "word") return r.wordType === "word";
              if (activeFilter === "nonword") return r.wordType === "nonword";
              return true;
            });

          document.getElementById("rep-bulk-correct").onclick = () => {
            const currentScroll = grid.scrollTop;
            getTargetItems().forEach((r) => {
              r.selected = r.result === "correct";
            });
            renderReviewContent(currentScroll);
          };

          document.getElementById("rep-bulk-all").onclick = () => {
            const currentScroll = grid.scrollTop;
            getTargetItems().forEach((r) => {
              r.selected = true;
            });
            renderReviewContent(currentScroll);
          };

          document.getElementById("rep-bulk-none").onclick = () => {
            const currentScroll = grid.scrollTop;
            getTargetItems().forEach((r) => {
              r.selected = false;
            });
            renderReviewContent(currentScroll);
          };
        }

        document.getElementById("rep-save-review").onclick = async () => {
          if (!isIntra) {
            await app.db.put("sessions", sessionData);
            const partialMap = new Map();
            results.forEach((r) => {
              partialMap.set(r.id, !!r.selected);
            });
            const patientRecord = await app.db.get(
              "patients",
              sessionData.patientId,
            );
            if (patientRecord) {
              const nextAdoptedMap = {
                ...(patientRecord.repAdoptedMap || {}),
              };
              partialMap.forEach((val, stimId) => {
                nextAdoptedMap[stimId] = val;
              });
              patientRecord.repAdoptedMap = nextAdoptedMap;
              await app.db.put("patients", patientRecord);
            }
          }
          modal.classList.add("hidden");
          app.render();
        };
      };

      renderReviewContent();
    }
  }

  window.AwakeTaskRegistry.register(new RepetitionTask());
})();
