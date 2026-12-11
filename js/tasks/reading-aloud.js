/**
 * Reading Aloud Task Module (音読課題)
 * Registers itself to window.AwakeTaskRegistry (Non-module format).
 */
(function () {
  const TASK_ID = "reading-aloud";
  const TASK_NAME = "Reading Aloud";
  const SETTINGS_STORAGE_KEY = "ra_settings";

  const CATEGORIES = [
    { key: "kanji_regular", label: "漢字（通常）" },
    { key: "kanji_irregular", label: "漢字（熟字訓）" },
    { key: "kana", label: "仮名単語" },
    { key: "sentence", label: "短文" },
  ];

  const CATEGORY_LABELS = CATEGORIES.reduce((acc, cat) => {
    acc[cat.key] = cat.label;
    return acc;
  }, {});

  const ERROR_TYPES = [
    "無反応・停止",
    "錯読",
    "遅延・努力性",
    "視覚性誤り",
  ];

  const FONT_SIZES = [
    { key: "md", label: "標準" },
    { key: "lg", label: "大" },
    { key: "xl", label: "特大" },
  ];

  const MASTER_STIMULI = [
    // 漢字（通常語・高頻度語）
    { id: "ra_kr01", name: "新聞", reading: "しんぶん", category: "kanji_regular" },
    { id: "ra_kr02", name: "電車", reading: "でんしゃ", category: "kanji_regular" },
    { id: "ra_kr03", name: "病院", reading: "びょういん", category: "kanji_regular" },
    { id: "ra_kr04", name: "手紙", reading: "てがみ", category: "kanji_regular" },
    { id: "ra_kr05", name: "図書館", reading: "としょかん", category: "kanji_regular" },
    { id: "ra_kr06", name: "太陽", reading: "たいよう", category: "kanji_regular" },
    { id: "ra_kr07", name: "音楽", reading: "おんがく", category: "kanji_regular" },
    { id: "ra_kr08", name: "家族", reading: "かぞく", category: "kanji_regular" },
    { id: "ra_kr09", name: "季節", reading: "きせつ", category: "kanji_regular" },
    { id: "ra_kr10", name: "公園", reading: "こうえん", category: "kanji_regular" },

    // 漢字（熟字訓・例外読み）
    { id: "ra_ki01", name: "昨日", reading: "きのう", category: "kanji_irregular" },
    { id: "ra_ki02", name: "大人", reading: "おとな", category: "kanji_irregular" },
    { id: "ra_ki03", name: "田舎", reading: "いなか", category: "kanji_irregular" },
    { id: "ra_ki04", name: "眼鏡", reading: "めがね", category: "kanji_irregular" },
    { id: "ra_ki05", name: "土産", reading: "みやげ", category: "kanji_irregular" },
    { id: "ra_ki06", name: "時計", reading: "とけい", category: "kanji_irregular" },
    { id: "ra_ki07", name: "風邪", reading: "かぜ", category: "kanji_irregular" },
    { id: "ra_ki08", name: "果物", reading: "くだもの", category: "kanji_irregular" },
    { id: "ra_ki09", name: "笑顔", reading: "えがお", category: "kanji_irregular" },
    { id: "ra_ki10", name: "浴衣", reading: "ゆかた", category: "kanji_irregular" },

    // 仮名単語（ひらがな・カタカナ）
    { id: "ra_kn01", name: "つくえ", reading: "つくえ", category: "kana" },
    { id: "ra_kn02", name: "さくら", reading: "さくら", category: "kana" },
    { id: "ra_kn03", name: "かさ", reading: "かさ", category: "kana" },
    { id: "ra_kn04", name: "りんご", reading: "りんご", category: "kana" },
    { id: "ra_kn05", name: "まくら", reading: "まくら", category: "kana" },
    { id: "ra_kn06", name: "テレビ", reading: "てれび", category: "kana" },
    { id: "ra_kn07", name: "カメラ", reading: "かめら", category: "kana" },
    { id: "ra_kn08", name: "ピアノ", reading: "ぴあの", category: "kana" },
    { id: "ra_kn09", name: "トマト", reading: "とまと", category: "kana" },
    { id: "ra_kn10", name: "バナナ", reading: "ばなな", category: "kana" },

    // 短文
    {
      id: "ra_st01",
      name: "今日はいい天気です。",
      reading: "きょうは いい てんき です",
      category: "sentence",
    },
    {
      id: "ra_st02",
      name: "朝早く起きました。",
      reading: "あさ はやく おきました",
      category: "sentence",
    },
    {
      id: "ra_st03",
      name: "犬が公園を走る。",
      reading: "いぬが こうえんを はしる",
      category: "sentence",
    },
    {
      id: "ra_st04",
      name: "赤いりんごを食べます。",
      reading: "あかい りんごを たべます",
      category: "sentence",
    },
    {
      id: "ra_st05",
      name: "きれいな花が咲いている。",
      reading: "きれいな はなが さいている",
      category: "sentence",
    },
    {
      id: "ra_st06",
      name: "電車で駅まで行きます。",
      reading: "でんしゃで えきまで いきます",
      category: "sentence",
    },
    {
      id: "ra_st07",
      name: "熱いお茶を飲みました。",
      reading: "あつい おちゃを のみました",
      category: "sentence",
    },
    {
      id: "ra_st08",
      name: "窓を開けて風を入れる。",
      reading: "まどを あけて かぜを いれる",
      category: "sentence",
    },
    {
      id: "ra_st09",
      name: "本を読んでから寝ます。",
      reading: "ほんを よんで から ねます",
      category: "sentence",
    },
    {
      id: "ra_st10",
      name: "来週、友達に会います。",
      reading: "らいしゅう ともだちに あいます",
      category: "sentence",
    },
  ];

  const STIMULUS_BY_ID = MASTER_STIMULI.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});

  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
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

  function getDefaultSettings() {
    return {
      categories: CATEGORIES.map((c) => c.key),
      writingMode: "horizontal",
      fontSize: "lg",
      order: "random",
    };
  }

  class ReadingAloudTask {
    constructor() {
      this.id = TASK_ID;
      this.name = TASK_NAME;
      this.description =
        "音読課題（漢字・熟字訓・仮名・短文 40問・術前採用選択／術中評価）";
      this.app = null;
      this.session = null;
      this.settings = getDefaultSettings();
      this.nextTimer = null;
      this.boundKeyHandler = null;
    }

    async init(app) {
      this.app = app;
      this.loadSettings();
    }

    loadSettings() {
      try {
        const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const defaults = getDefaultSettings();
        const validCatKeys = CATEGORIES.map((c) => c.key);
        const categories = Array.isArray(parsed.categories)
          ? parsed.categories.filter((k) => validCatKeys.includes(k))
          : defaults.categories;

        this.settings = {
          categories: categories.length > 0 ? categories : defaults.categories,
          writingMode:
            parsed.writingMode === "vertical" ? "vertical" : "horizontal",
          fontSize: FONT_SIZES.some((f) => f.key === parsed.fontSize)
            ? parsed.fontSize
            : defaults.fontSize,
          order: parsed.order === "category" ? "category" : "random",
        };
      } catch (err) {
        this.settings = getDefaultSettings();
      }
    }

    saveSettings() {
      try {
        localStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify(this.settings),
        );
      } catch (err) {
        // Ignore storage quota errors in restricted environments
      }
    }

    isMatchingSession(sessionData) {
      return Boolean(sessionData && sessionData.taskId === TASK_ID);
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

    getSelectedIdsFromPreSession(preSession) {
      if (!preSession || !Array.isArray(preSession.results)) return [];
      return preSession.results
        .filter((r) => r.selected !== false)
        .filter((r) => r.selected === true || r.result === "correct")
        .map((r) => r.id);
    }

    async openLauncher(patient, app) {
      this.app = app;
      const preSessions = await this.getPreSessions(patient.id);
      const latestPre = preSessions[0] || null;
      const adoptedCount = latestPre
        ? this.getSelectedIdsFromPreSession(latestPre).length
        : null;

      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");

      const renderLauncher = () => {
        const activeStimuliCount = MASTER_STIMULI.filter((item) =>
          this.settings.categories.includes(item.category),
        ).length;

        const intraLabel =
          adoptedCount !== null
            ? `術中評価 (採用刺激 ${adoptedCount}問)`
            : "術中評価 (選択した刺激のみ)";

        modal.innerHTML = `
          <div class="modal-content ra-launcher-modal">
            <h2>${escapeHtml(TASK_NAME)}: ${escapeHtml(patient.id)}</h2>

            <div class="ra-launcher-section">
              <div class="ra-section-label">
                <span>出題カテゴリー（術前練習）</span>
                <span>選択中: ${activeStimuliCount} 問</span>
              </div>
              <div class="ra-category-grid">
                ${CATEGORIES.map((cat) => {
                  const isActive = this.settings.categories.includes(cat.key);
                  const count = MASTER_STIMULI.filter(
                    (s) => s.category === cat.key,
                  ).length;
                  return `
                    <button type="button" class="ra-category-chip ${isActive ? "ra-active" : ""}" data-ra-cat="${cat.key}">
                      <span>${escapeHtml(cat.label)}</span>
                      <span class="ra-category-count">${count}問</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="ra-launcher-section">
              <div class="ra-section-label">
                <span>表示・出題設定</span>
              </div>
              <div class="ra-options-row">
                <div class="ra-option-group">
                  <label>書字方向</label>
                  <div class="ra-segmented">
                    <button type="button" class="ra-seg-btn ${this.settings.writingMode === "horizontal" ? "ra-active" : ""}" data-ra-writing="horizontal">横書き</button>
                    <button type="button" class="ra-seg-btn ${this.settings.writingMode === "vertical" ? "ra-active" : ""}" data-ra-writing="vertical">縦書き</button>
                  </div>
                </div>
                <div class="ra-option-group">
                  <label>文字サイズ</label>
                  <div class="ra-segmented">
                    ${FONT_SIZES.map(
                      (fs) => `
                        <button type="button" class="ra-seg-btn ${this.settings.fontSize === fs.key ? "ra-active" : ""}" data-ra-size="${fs.key}">${fs.label}</button>
                      `,
                    ).join("")}
                  </div>
                </div>
              </div>
              <div class="ra-options-row" style="margin-top: 10px;">
                <div class="ra-option-group">
                  <label>術前練習の出題順</label>
                  <div class="ra-segmented">
                    <button type="button" class="ra-seg-btn ${this.settings.order === "random" ? "ra-active" : ""}" data-ra-order="random">ランダム</button>
                    <button type="button" class="ra-seg-btn ${this.settings.order === "category" ? "ra-active" : ""}" data-ra-order="category">種類順</button>
                  </div>
                </div>
              </div>
              <p class="ra-launcher-note">※書字方向・文字サイズは評価中にもヘッダーから切り替え可能です。</p>
            </div>

            <div class="ra-launcher-actions">
              <button class="btn btn-primary" id="ra-start-pre">術前練習 (${activeStimuliCount}問)</button>
              <button class="btn btn-secondary" id="ra-review-pre">正答確認・術中採用設定</button>
              <button class="btn btn-mapping" id="ra-start-intra-mapping">${intraLabel.replace("術中評価", "術中評価：マッピング用")}</button>
              <button class="btn btn-success" id="ra-start-intra-monitoring">${intraLabel.replace("術中評価", "術中評価：モニタリング用")}</button>
              <button class="btn" id="ra-modal-close">戻る</button>
            </div>
          </div>
        `;

        modal.querySelectorAll("[data-ra-cat]").forEach((btn) => {
          btn.onclick = () => {
            const key = btn.getAttribute("data-ra-cat");
            const exists = this.settings.categories.includes(key);
            if (exists) {
              if (this.settings.categories.length === 1) {
                alert("少なくとも1つのカテゴリーを選択してください。");
                return;
              }
              this.settings.categories = this.settings.categories.filter(
                (k) => k !== key,
              );
            } else {
              this.settings.categories = [...this.settings.categories, key];
            }
            this.saveSettings();
            renderLauncher();
          };
        });

        modal.querySelectorAll("[data-ra-writing]").forEach((btn) => {
          btn.onclick = () => {
            this.settings.writingMode = btn.getAttribute("data-ra-writing");
            this.saveSettings();
            renderLauncher();
          };
        });

        modal.querySelectorAll("[data-ra-size]").forEach((btn) => {
          btn.onclick = () => {
            this.settings.fontSize = btn.getAttribute("data-ra-size");
            this.saveSettings();
            renderLauncher();
          };
        });

        modal.querySelectorAll("[data-ra-order]").forEach((btn) => {
          btn.onclick = () => {
            this.settings.order = btn.getAttribute("data-ra-order");
            this.saveSettings();
            renderLauncher();
          };
        });

        document.getElementById("ra-modal-close").onclick = () =>
          app.showTaskSelectorModal(patient);

        document.getElementById("ra-start-pre").onclick = () => {
          if (this.settings.categories.length === 0) {
            alert("出題カテゴリーを1つ以上選択してください。");
            return;
          }
          modal.classList.add("hidden");
          this.startSession(patient, "pre");
        };

        document.getElementById("ra-review-pre").onclick = async () => {
          const sessions = await this.getPreSessions(patient.id);
          if (sessions.length > 0) {
            this.openSessionReview(sessions[0], app);
            return;
          }
          const draftSession = {
            taskId: TASK_ID,
            taskName: TASK_NAME,
            patientId: patient.id,
            type: "pre",
            date: new Date().toISOString(),
            results: [],
            correctCount: 0,
            totalCount: 0,
            settings: {
              writingMode: this.settings.writingMode,
              fontSize: this.settings.fontSize,
              categories: this.settings.categories.slice(),
            },
            _isNewDraft: true,
          };
          this.openSessionReview(draftSession, app);
        };

        const launchIntra = async (intraMode) => {
          const sessions = await this.getPreSessions(patient.id);
          if (sessions.length === 0) {
            if (
              !confirm(
                "術前練習のデータがありません。選択中のカテゴリーの刺激をすべて提示しますか？",
              )
            ) {
              return;
            }
          } else {
            const selectedIds = this.getSelectedIdsFromPreSession(sessions[0]);
            if (selectedIds.length === 0) {
              alert(
                "術中評価に採用されている刺激がありません。「正答確認・術中採用設定」から採用刺激を選択してください。",
              );
              return;
            }
          }
          modal.classList.add("hidden");
          this.startSession(patient, "intra", intraMode);
        };

        document.getElementById("ra-start-intra-mapping").onclick = () =>
          launchIntra("mapping");
        document.getElementById("ra-start-intra-monitoring").onclick = () =>
          launchIntra("monitoring");
      };

      renderLauncher();
    }

    async startSession(patient, type, intraMode = null) {
      let sessionStimuli = [];

      if (type === "intra") {
        const preSessions = await this.getPreSessions(patient.id);
        if (preSessions.length > 0) {
          const selectedIds = this.getSelectedIdsFromPreSession(preSessions[0]);
          sessionStimuli = MASTER_STIMULI.filter((s) =>
            selectedIds.includes(s.id),
          );
          if (sessionStimuli.length === 0) {
            alert("術中評価に採用されている刺激がありません。");
            return;
          }
        } else {
          sessionStimuli = MASTER_STIMULI.filter((s) =>
            this.settings.categories.includes(s.category),
          );
        }
        sessionStimuli = shuffleArray(sessionStimuli);
      } else {
        sessionStimuli = MASTER_STIMULI.filter((s) =>
          this.settings.categories.includes(s.category),
        );
        if (this.settings.order === "random") {
          sessionStimuli = shuffleArray(sessionStimuli);
        }
      }

      if (sessionStimuli.length === 0) {
        alert("提示できる刺激がありません。");
        return;
      }

      this.clearPendingTimer();

      this.session = {
        patientId: patient.id,
        type,
        intraMode: type === "intra" ? intraMode || "monitoring" : null,
        stimuli: sessionStimuli,
        currentIndex: 0,
        results: [],
        date: new Date().toISOString(),
        showReading: false,
        awaitingNext: false,
        isWaitingDelay: false,
        writingMode: this.settings.writingMode,
        fontSize: this.settings.fontSize,
        categories: this.settings.categories.slice(),
        stimulusShownAt: performance.now(),
        shownIndex: 0,
      };

      this.app.setSessionActive(true);
      this.attachKeyboardShortcuts();
      this.renderSession();
    }

    clearPendingTimer() {
      if (this.nextTimer !== null) {
        clearTimeout(this.nextTimer);
        this.nextTimer = null;
      }
    }

    attachKeyboardShortcuts() {
      this.detachKeyboardShortcuts();
      this.boundKeyHandler = (e) => {
        if (!this.session) return;
        if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) {
          return;
        }

        if (e.key === "Escape") {
          e.preventDefault();
          const abortBtn = document.getElementById("ra-abort-session");
          if (abortBtn) abortBtn.click();
          return;
        }

        if (this.session.awaitingNext) {
          if (
            (e.key === " " || e.key === "Enter") &&
            !this.session.isWaitingDelay
          ) {
            e.preventDefault();
            const nextBtn = document.getElementById("ra-next-card-btn");
            if (nextBtn) nextBtn.click();
          }
          return;
        }

        if (e.key === "ArrowLeft" || e.key === "1") {
          e.preventDefault();
          this.recordResponse("incorrect");
        } else if (e.key === "ArrowRight" || e.key === "2") {
          e.preventDefault();
          this.recordResponse("correct");
        }
      };
      document.addEventListener("keydown", this.boundKeyHandler);
    }

    detachKeyboardShortcuts() {
      if (this.boundKeyHandler) {
        document.removeEventListener("keydown", this.boundKeyHandler);
        this.boundKeyHandler = null;
      }
    }

    recordResponse(resultValue) {
      if (!this.session || this.session.awaitingNext) return;
      const stimulus = this.session.stimuli[this.session.currentIndex];
      if (!stimulus) return;

      const elapsedMs = Math.max(
        0,
        Math.round(performance.now() - (this.session.stimulusShownAt || performance.now())),
      );

      this.session.results.push({
        id: stimulus.id,
        name: stimulus.name,
        reading: stimulus.reading,
        category: stimulus.category,
        result: resultValue,
        responseTimeMs: elapsedMs,
      });

      if (this.session.type === "pre") {
        this.session.currentIndex++;
        this.session.showReading = false;
        this.session.shownIndex = -1;
        this.renderSession();
      } else {
        this.session.awaitingNext = true;
        this.session.isWaitingDelay = false;
        this.renderSession();
      }
    }

    renderSession() {
      if (!this.session) return;
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      if (this.session.currentIndex >= this.session.stimuli.length) {
        this.finishSession(true);
        return;
      }

      const stimulus = this.session.stimuli[this.session.currentIndex];
      const isAwaiting = this.session.awaitingNext;
      const isWaitingDelay = this.session.isWaitingDelay;

      if (!isAwaiting && this.session.shownIndex !== this.session.currentIndex) {
        this.session.stimulusShownAt = performance.now();
        this.session.shownIndex = this.session.currentIndex;
      }

      let screen = document.getElementById("ra-session-screen");
      if (!screen) {
        screen = document.createElement("div");
        screen.id = "ra-session-screen";
        document.body.appendChild(screen);
      }

      const total = this.session.stimuli.length;
      const progress = (this.session.currentIndex / total) * 100;
      const categoryLabel = CATEGORY_LABELS[stimulus.category] || "";
      const isSentence = stimulus.category === "sentence";
      const writingClass =
        this.session.writingMode === "vertical"
          ? "ra-writing-vertical"
          : "ra-writing-horizontal";
      const sizeClass = `ra-size-${this.session.fontSize}`;
      const sizeLabel =
        (FONT_SIZES.find((f) => f.key === this.session.fontSize) || {}).label ||
        "大";
      const lastResult =
        this.session.results.length > 0
          ? this.session.results[this.session.results.length - 1]
          : null;
      const showErrorTagBar =
        isAwaiting &&
        !isWaitingDelay &&
        lastResult &&
        lastResult.result === "incorrect";

      screen.innerHTML = `
        <div class="ra-progress-bar" style="width: ${progress}%"></div>

        <div class="ra-session-header">
          <div class="ra-session-title-row">
            <div class="ra-task-title">READING ALOUD TASK</div>
            <div class="ra-header-tools">
              <button type="button" class="ra-tool-btn" id="ra-toggle-writing" title="書字方向を切替">
                ${this.session.writingMode === "vertical" ? "縦書き" : "横書き"}
              </button>
              <button type="button" class="ra-tool-btn" id="ra-cycle-size" title="文字サイズを変更">
                文字:${sizeLabel}
              </button>
              <button type="button" class="btn btn-danger ra-abort-btn" id="ra-abort-session">中断</button>
            </div>
          </div>
          <div class="ra-session-meta-row">
            <div class="ra-session-meta">
              <span>${this.session.type === "pre" ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"}</span>
              <span>/</span>
              <span>${escapeHtml(this.session.patientId)}</span>
              <span>/</span>
              <span>${this.session.currentIndex + 1} / ${total} 問目</span>
              ${!isAwaiting && categoryLabel ? `<span class="ra-cat-pill">${escapeHtml(categoryLabel)}</span>` : ""}
            </div>
          </div>
        </div>

        <div class="ra-stimulus-container ${writingClass} ${sizeClass}">
          <div class="ra-stimulus-stage">
            ${
              isAwaiting
                ? isWaitingDelay
                  ? `<div class="ra-fixation">+</div>`
                  : ""
                : `<div class="ra-stimulus-text ${isSentence ? "ra-is-sentence" : ""}">${escapeHtml(stimulus.name)}</div>`
            }
          </div>

          <div class="ra-reading-area">
            ${
              this.session.type === "intra" || isAwaiting
                ? ""
                : this.session.showReading
                  ? `<div class="ra-reading-answer">${escapeHtml(stimulus.reading)}</div>`
                  : `<button type="button" class="ra-btn-show-reading" id="ra-show-reading-btn">読みを表示</button>`
            }
          </div>
        </div>

        ${
          showErrorTagBar
            ? `
              <div class="ra-error-tag-bar">
                <div class="ra-error-tag-label">誤答タイプを記録（任意）: 「${escapeHtml(lastResult.name)}」</div>
                <div class="ra-error-tag-list">
                  ${ERROR_TYPES.map(
                    (errType) => `
                      <button type="button" class="ra-error-chip ${lastResult.errorType === errType ? "ra-active" : ""}" data-ra-err="${escapeHtml(errType)}">
                        ${escapeHtml(errType)}
                      </button>
                    `,
                  ).join("")}
                </div>
              </div>
            `
            : ""
        }

        <div class="ra-capture-controls">
          ${
            isAwaiting
              ? `<button type="button" class="btn btn-primary ra-next-btn" id="ra-next-card-btn" ${isWaitingDelay ? "disabled" : ""}>${isWaitingDelay ? "待機中..." : "次へ"}</button>`
              : `
                <button type="button" class="ra-capture-btn" data-ra-res="incorrect">誤答</button>
                <button type="button" class="ra-capture-btn" data-ra-res="correct">正答</button>
              `
          }
        </div>
      `;

      document.getElementById("ra-toggle-writing").onclick = () => {
        if (!this.session) return;
        this.session.writingMode =
          this.session.writingMode === "vertical" ? "horizontal" : "vertical";
        this.settings.writingMode = this.session.writingMode;
        this.saveSettings();
        this.renderSession();
      };

      document.getElementById("ra-cycle-size").onclick = () => {
        if (!this.session) return;
        const idx = FONT_SIZES.findIndex(
          (f) => f.key === this.session.fontSize,
        );
        const next = FONT_SIZES[(idx + 1) % FONT_SIZES.length];
        this.session.fontSize = next.key;
        this.settings.fontSize = next.key;
        this.saveSettings();
        this.renderSession();
      };

      document.getElementById("ra-abort-session").onclick = () => {
        if (!this.session) return;
        if (this.session.results.length === 0) {
          if (confirm("まだ回答が記録されていません。保存せずに終了しますか？")) {
            this.finishSession(false);
          }
          return;
        }
        if (confirm("中断しますか？ここまでの記録は保存されます。")) {
          this.finishSession(true);
        }
      };

      if (showErrorTagBar) {
        screen.querySelectorAll("[data-ra-err]").forEach((chip) => {
          chip.onclick = () => {
            const val = chip.getAttribute("data-ra-err");
            lastResult.errorType = lastResult.errorType === val ? "" : val;
            this.renderSession();
          };
        });
      }

      if (isAwaiting) {
        const nextBtn = document.getElementById("ra-next-card-btn");
        if (nextBtn && !isWaitingDelay) {
          nextBtn.onclick = () => {
            if (!this.session) return;
            const delayMs = Math.max(0, (this.app.nextDelay || 0) * 1000);
            if (delayMs === 0) {
              this.session.currentIndex++;
              this.session.awaitingNext = false;
              this.session.isWaitingDelay = false;
              this.session.showReading = false;
              this.session.shownIndex = -1;
              this.renderSession();
              return;
            }
            this.session.isWaitingDelay = true;
            this.renderSession();
            this.clearPendingTimer();
            this.nextTimer = setTimeout(() => {
              this.nextTimer = null;
              if (!this.session) return;
              this.session.currentIndex++;
              this.session.awaitingNext = false;
              this.session.isWaitingDelay = false;
              this.session.showReading = false;
              this.session.shownIndex = -1;
              this.renderSession();
            }, delayMs);
          };
        }
        return;
      }

      const showReadingBtn = document.getElementById("ra-show-reading-btn");
      if (showReadingBtn) {
        showReadingBtn.onclick = () => {
          if (!this.session) return;
          this.session.showReading = true;
          this.renderSession();
        };
      }

      screen.querySelectorAll("[data-ra-res]").forEach((btn) => {
        btn.onclick = () => {
          this.recordResponse(btn.getAttribute("data-ra-res"));
        };
      });
    }

    async finishSession(shouldSave = true) {
      this.clearPendingTimer();
      this.detachKeyboardShortcuts();

      const currentSession = this.session;
      this.session = null;

      const screen = document.getElementById("ra-session-screen");
      if (screen) screen.remove();

      this.app.setSessionActive(false);

      if (!currentSession || !shouldSave) {
        this.app.render();
        return;
      }

      const results = currentSession.results;
      const correctCount = results.filter((r) => r.result === "correct").length;
      const totalCount = results.length;

      const sessionData = {
        taskId: TASK_ID,
        taskName: TASK_NAME,
        patientId: currentSession.patientId,
        type: currentSession.type,
        intraMode: currentSession.intraMode || null,
        date: currentSession.date,
        results: results,
        correctCount,
        totalCount,
        settings: {
          writingMode: currentSession.writingMode,
          fontSize: currentSession.fontSize,
          categories: currentSession.categories,
        },
      };

      const id = await this.app.db.put("sessions", sessionData);
      sessionData.sessionId = id;

      if (currentSession.type === "pre") {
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
      const rawResults = Array.isArray(sessionData.results)
        ? sessionData.results
        : [];

      let results = [];
      if (isIntra) {
        results = rawResults.map((res) => {
          const master = STIMULUS_BY_ID[res.id];
          return {
            ...res,
            reading: res.reading || (master ? master.reading : ""),
            category: res.category || (master ? master.category : ""),
          };
        });
      } else {
        const existingById = {};
        rawResults.forEach((res) => {
          if (res && res.id) {
            existingById[res.id] = res;
          }
        });

        const usedIds = new Set();
        results = MASTER_STIMULI.map((stim) => {
          const existing = existingById[stim.id];
          if (existing) {
            usedIds.add(stim.id);
            const isSelected =
              existing.selected !== undefined
                ? Boolean(existing.selected)
                : existing.result === "correct";
            return {
              ...existing,
              name: existing.name || stim.name,
              reading: existing.reading || stim.reading,
              category: existing.category || stim.category,
              selected: isSelected,
            };
          }
          return {
            id: stim.id,
            name: stim.name,
            reading: stim.reading,
            category: stim.category,
            result: "untested",
            selected: false,
          };
        });

        // Preserve any legacy items not in MASTER_STIMULI
        rawResults.forEach((res) => {
          if (res && res.id && !usedIds.has(res.id)) {
            results.push({
              ...res,
              selected:
                res.selected !== undefined
                  ? Boolean(res.selected)
                  : res.result === "correct",
            });
          }
        });
      }

      let activeFilter = "all";

      const isTestedItem = (item) =>
        item.result === "correct" || item.result === "incorrect";

      const buildSummaryHtml = () => {
        const tested = results.filter(isTestedItem);
        const untestedCount = results.length - tested.length;
        const correct = tested.filter((r) => r.result === "correct").length;
        const rate =
          tested.length > 0 ? Math.round((correct / tested.length) * 100) : 0;

        const chips = [];
        if (tested.length > 0) {
          chips.push(
            `<div class="ra-summary-chip">${isIntra ? "全体" : "実施済正答率"}: <strong>${rate}%</strong> (${correct}/${tested.length})</div>`,
          );
        } else {
          chips.push(
            `<div class="ra-summary-chip">術前練習: <strong>未実施</strong>（全${results.length}問一覧）</div>`,
          );
        }

        if (!isIntra && untestedCount > 0 && tested.length > 0) {
          chips.push(
            `<div class="ra-summary-chip">未実施: <strong>${untestedCount}問</strong></div>`,
          );
        }

        CATEGORIES.forEach((cat) => {
          const catItems = results.filter((r) => r.category === cat.key);
          if (catItems.length === 0) return;
          const catTested = catItems.filter(isTestedItem);
          if (catTested.length === 0) {
            chips.push(
              `<div class="ra-summary-chip">${escapeHtml(cat.label)}: 未実施 (${catItems.length}問)</div>`,
            );
            return;
          }
          const catCorrect = catTested.filter(
            (r) => r.result === "correct",
          ).length;
          chips.push(
            `<div class="ra-summary-chip">${escapeHtml(cat.label)}: <strong>${catCorrect}/${catTested.length}</strong></div>`,
          );
        });

        return chips.join("");
      };

      const buildReviewCardsHtml = () => {
        const indexed = results
          .map((res, index) => ({ res, index }))
          .filter(
            ({ res }) =>
              activeFilter === "all" || res.category === activeFilter,
          );

        if (indexed.length === 0) {
          return `<div class="empty-state" style="grid-column: 1 / -1;">該当する項目がありません。</div>`;
        }

        return indexed
          .map(({ res, index }) => {
            const isSelected = Boolean(res.selected);
            const catLabel = CATEGORY_LABELS[res.category] || "";
            const isSentence = res.category === "sentence";
            const rtText =
              typeof res.responseTimeMs === "number"
                ? `${(res.responseTimeMs / 1000).toFixed(1)}秒`
                : "";

            let resTagClass = "ra-res-untested";
            let resTagLabel = "— 未実施";
            if (res.result === "correct") {
              resTagClass = "ra-res-correct";
              resTagLabel = "○ 正答";
            } else if (res.result === "incorrect") {
              resTagClass = "ra-res-incorrect";
              resTagLabel = "× 誤答";
            }

            const itemClasses = ["ra-review-item"];
            if (!isIntra) {
              itemClasses.push(
                "ra-selectable",
                isSelected ? "ra-selected" : "ra-unselected",
              );
            }

            return `
              <div class="${itemClasses.join(" ")}" data-ra-index="${index}">
                <div class="ra-review-badges">
                  <span class="ra-res-tag ${resTagClass}">
                    ${resTagLabel}
                  </span>
                  ${res.errorType ? `<span class="ra-err-badge">${escapeHtml(res.errorType)}</span>` : ""}
                </div>
                ${catLabel ? `<div class="ra-review-cat">${escapeHtml(catLabel)}</div>` : ""}
                <div class="ra-review-text ${isSentence ? "ra-review-sentence" : ""}">${escapeHtml(res.name)}</div>
                ${res.reading && res.reading !== res.name ? `<div class="ra-review-reading">${escapeHtml(res.reading)}</div>` : ""}
                ${rtText ? `<div class="ra-review-rt">応答: ${rtText}</div>` : ""}
                ${
                  !isIntra
                    ? `<button type="button" class="ra-select-toggle">${isSelected ? "採用中" : "不採用"}</button>`
                    : ""
                }
              </div>
            `;
          })
          .join("");
      };

      const renderReviewModal = () => {
        const selectedCount = results.filter((r) => r.selected).length;
        const presentCategories = CATEGORIES.filter((cat) =>
          results.some((r) => r.category === cat.key),
        );

        modal.innerHTML = `
          <div class="modal-content ra-review-modal">
            <h2>${isIntra ? "音読課題 術中評価結果確認" : "音読課題 全課題一覧 / 術中採用選択"}</h2>
            <p class="ra-review-header-desc">
              ${
                isIntra
                  ? "術中に行われた音読評価の結果一覧です。"
                  : `全${results.length}問の課題一覧です。術中評価に使用する刺激を選択してください（実施済みの正答はデフォルトで採用、未実施の刺激も手動で採用できます）。`
              }
            </p>

            <div class="ra-summary-bar">${buildSummaryHtml()}</div>

            <div class="ra-review-toolbar">
              <div class="ra-filter-tabs">
                <button type="button" class="ra-filter-tab ${activeFilter === "all" ? "ra-active" : ""}" data-ra-filter="all">すべて (${results.length})</button>
                ${presentCategories
                  .map((cat) => {
                    const count = results.filter(
                      (r) => r.category === cat.key,
                    ).length;
                    return `
                      <button type="button" class="ra-filter-tab ${activeFilter === cat.key ? "ra-active" : ""}" data-ra-filter="${cat.key}">
                        ${escapeHtml(cat.label)} (${count})
                      </button>
                    `;
                  })
                  .join("")}
              </div>

              ${
                !isIntra
                  ? `
                    <div class="ra-bulk-actions">
                      <button type="button" class="ra-bulk-btn" id="ra-select-correct">正答のみ採用</button>
                      <button type="button" class="ra-bulk-btn" id="ra-select-all">すべて採用</button>
                      <button type="button" class="ra-bulk-btn" id="ra-deselect-all">すべて解除</button>
                    </div>
                  `
                  : ""
              }
            </div>

            <div class="ra-review-grid" id="ra-review-grid">
              ${buildReviewCardsHtml()}
            </div>

            <div class="ra-review-footer">
              <div class="ra-selected-counter">
                ${!isIntra ? `術中採用数: ${selectedCount} / ${results.length} 問` : `合計: ${results.length} 問`}
              </div>
              <button type="button" class="btn btn-primary" id="ra-save-review">
                ${isIntra ? "閉じる" : "設定を保存して終了"}
              </button>
            </div>
          </div>
        `;

        modal.querySelectorAll("[data-ra-filter]").forEach((tab) => {
          tab.onclick = () => {
            activeFilter = tab.getAttribute("data-ra-filter");
            renderReviewModal();
          };
        });

        if (!isIntra) {
          const grid = document.getElementById("ra-review-grid");
          const counter = modal.querySelector(".ra-selected-counter");
          const refreshSelectionUI = () => {
            const prevScrollTop = grid.scrollTop;
            grid.innerHTML = buildReviewCardsHtml();
            grid.scrollTop = prevScrollTop;
            if (counter) {
              const updatedCount = results.filter((r) => r.selected).length;
              counter.textContent = `術中採用数: ${updatedCount} / ${results.length} 問`;
            }
          };

          grid.onclick = (e) => {
            const item = e.target.closest(".ra-review-item");
            if (!item) return;
            const index = parseInt(item.getAttribute("data-ra-index"), 10);
            if (Number.isNaN(index) || !results[index]) return;
            results[index].selected = !results[index].selected;
            refreshSelectionUI();
          };

          document.getElementById("ra-select-correct").onclick = () => {
            results.forEach((r) => {
              if (activeFilter === "all" || r.category === activeFilter) {
                r.selected = r.result === "correct";
              }
            });
            refreshSelectionUI();
          };

          document.getElementById("ra-select-all").onclick = () => {
            results.forEach((r) => {
              if (activeFilter === "all" || r.category === activeFilter) {
                r.selected = true;
              }
            });
            refreshSelectionUI();
          };

          document.getElementById("ra-deselect-all").onclick = () => {
            results.forEach((r) => {
              if (activeFilter === "all" || r.category === activeFilter) {
                r.selected = false;
              }
            });
            refreshSelectionUI();
          };
        }

        document.getElementById("ra-save-review").onclick = async () => {
          if (!isIntra) {
            const savedResults = results.filter(
              (r) => isTestedItem(r) || r.selected,
            );
            const isNewDraft = Boolean(sessionData._isNewDraft);
            if (!(isNewDraft && savedResults.length === 0)) {
              const cleanSession = { ...sessionData };
              delete cleanSession._isNewDraft;
              cleanSession.results = savedResults;
              const tested = savedResults.filter(isTestedItem);
              cleanSession.correctCount = tested.filter(
                (r) => r.result === "correct",
              ).length;
              cleanSession.totalCount = tested.length;
              await app.db.put("sessions", cleanSession);
            }
          }
          modal.classList.add("hidden");
          app.render();
        };
      };

      renderReviewModal();
    }
  }

  window.AwakeTaskRegistry.register(new ReadingAloudTask());
})();
