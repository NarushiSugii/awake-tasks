/**
 * Awake Tasks - Shared Application Core
 * Manages patients, task switching, settings, and data export/import.
 */
class App {
  constructor() {
    this.db = new Database();
    this.currentView = "patients";
    this.patients = [];
    this.isSessionActive = false;
    this.lastTaskGroup = "intra";
    try {
      this.nextDelay = parseFloat(localStorage.getItem("nextDelay") || "0");
    } catch (_err) {
      this.nextDelay = 0;
    }
    this.init();
  }

  setSessionActive(active) {
    this.isSessionActive = active;
  }

  async init() {
    const setStatus = (msg) => {
      if (typeof window.__setBootStatus === "function") {
        window.__setBootStatus(msg);
      }
    };
    try {
      setStatus("起動中... (1/3 データベース接続)");
      await this.db.open();
      setStatus("起動中... (2/3 タスク初期化)");
      for (const task of window.AwakeTaskRegistry.getAll()) {
        if (typeof task.init === "function") {
          await task.init(this);
        }
      }
      setStatus("起動中... (3/3 画面表示)");
      this.setupEventListeners();
      await this.render();
    } catch (error) {
      console.error("Initialization failed:", error);
      if (typeof window.__showBootError === "function") {
        window.__showBootError(
          "アプリの初期化に失敗しました",
          error && error.message ? error.message : String(error),
        );
      } else {
        document.body.innerHTML = `<div style="padding: 20px;">エラーが発生しました: ${error.message}</div>`;
      }
    }
  }

  setupEventListeners() {
    document
      .getElementById("nav-patients")
      .addEventListener("click", () => this.switchView("patients"));
    document
      .getElementById("nav-settings")
      .addEventListener("click", () => this.switchView("settings"));
  }

  async switchView(view) {
    if (this.isSessionActive) return;
    this.currentView = view;
    document
      .querySelectorAll(".nav-item")
      .forEach((btn) => btn.classList.remove("active"));
    document.getElementById(`nav-${view}`).classList.add("active");
    this.render();
  }

  async render() {
    const main = document.getElementById("main-content");
    const title = document.getElementById("page-title");
    const headerActions = document.getElementById("header-actions");

    main.innerHTML = "";
    headerActions.innerHTML = "";

    if (this.currentView === "patients") {
      title.textContent = "被験者一覧";
      headerActions.innerHTML =
        '<button id="add-patient-btn" class="btn btn-primary">+ 新規登録</button>';
      document.getElementById("add-patient-btn").onclick = () =>
        this.showAddPatientModal();
      await this.renderPatientList(main);
    } else if (this.currentView === "settings") {
      title.textContent = "設定";
      const tasks = window.AwakeTaskRegistry.getAll();
      main.innerHTML = `
        <div class="card">
          <h3>評価設定</h3>
          <div class="form-group">
            <label>「次へ」ボタン押下後の待機時間 (秒)</label>
            <select id="next-delay-select">
              ${Array.from({ length: 21 }, (_, i) => (i / 10).toFixed(1))
                .map(
                  (v) =>
                    `<option value="${v}" ${parseFloat(v) === this.nextDelay ? "selected" : ""}>${v} 秒</option>`,
                )
                .join("")}
            </select>
            <p style="font-size: 12px; color: var(--text-muted); margin-top: 5px;">
              術中評価にて「次へ」ボタンを押してから次の課題が表示されるまでの時間を設定します。
            </p>
          </div>
        </div>
        <div class="card">
          <h3>登録済みタスク (${tasks.length})</h3>
          <div class="registered-tasks-list">
            ${tasks
              .map(
                (t) => `
              <div class="registered-task-item">
                <strong>${t.name}</strong>
                <span style="font-size: 12px; color: var(--text-muted);">${t.description || ""}</span>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>
        <div class="card">
          <h3>データ管理</h3>
          <div style="display: flex; gap: 10px;">
            <button class="btn btn-primary" id="export-json" style="flex:1">JSON出力</button>
            <button class="btn btn-primary" id="export-csv" style="flex:1">CSV出力</button>
          </div>
          <div style="margin-top: 10px;">
            <button class="btn btn-secondary" id="import-json" style="width:100%">JSON読込 (インポート)</button>
            <input type="file" id="import-file" style="display:none" accept=".json">
          </div>
        </div>
        <div class="card">
          <h3>オフライン対応（iPad / PWA）</h3>
          <p id="pwa-status-text" style="font-size: 14px; margin: 6px 0;">状態を確認中...</p>
          <button class="btn btn-secondary" id="pwa-refresh-cache" style="width: 100%; margin-top: 8px;">オフラインデータを最新化</button>
          <p style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">
            iPad では Safari の共有ボタン（□↑）→「ホーム画面に追加」でアプリとして登録でき、キャッシュ完了後は Wi-Fi オフでも動作します。
          </p>
        </div>
        <div class="card">
          <h3>アプリ情報</h3>
          <p>Awake Tasks Platform - Version 2.1.0 (Modular PWA / Offline)</p>
          <p>作成者: Narushi Sugii</p>
          <p>このアプリはデータを含め、全てあなたのブラウザ内に保存されます。</p>
        </div>
      `;
      document.getElementById("next-delay-select").onchange = (e) => {
        this.nextDelay = parseFloat(e.target.value);
        localStorage.setItem("nextDelay", e.target.value);
      };
      document.getElementById("export-json").onclick = () =>
        this.exportData("json");
      document.getElementById("export-csv").onclick = () =>
        this.exportData("csv");
      document.getElementById("import-json").onclick = () =>
        document.getElementById("import-file").click();
      document.getElementById("import-file").onchange = (e) =>
        this.importData(e.target.files[0]);

      const statusEl = document.getElementById("pwa-status-text");
      const refreshBtn = document.getElementById("pwa-refresh-cache");
      const updatePwaStatus = async () => {
        if (!window.AwakePWA) {
          statusEl.textContent = "PWAモジュール未読み込み";
          refreshBtn.disabled = true;
          return;
        }
        const status = await window.AwakePWA.getStatus();
        const netLabel = status.online ? "オンライン" : "オフライン";
        const standaloneLabel = window.AwakePWA.isStandalone()
          ? " / ホーム画面アプリ起動"
          : "";
        statusEl.textContent = `${status.message}（現在: ${netLabel}${standaloneLabel}）`;
        refreshBtn.disabled = !window.AwakePWA.isSupported || !status.online;
      };
      updatePwaStatus();

      refreshBtn.onclick = async () => {
        if (!window.AwakePWA) return;
        refreshBtn.disabled = true;
        refreshBtn.textContent = "キャッシュ更新中...";
        try {
          const res = await window.AwakePWA.refreshOfflineCache();
          alert(
            `オフラインデータの最新化が完了しました（${res.cachedCount || 0} ファイル保存済み）。`,
          );
        } catch (err) {
          alert("キャッシュ更新に失敗しました: " + err.message);
        } finally {
          refreshBtn.textContent = "オフラインデータを最新化";
          updatePwaStatus();
        }
      };
    }
  }

  async renderPatientList(container) {
    this.patients = await this.db.getAll("patients");
    if (this.patients.length === 0) {
      container.innerHTML =
        '<div class="empty-state">被験者が登録されていません。</div>';
      return;
    }

    const list = document.createElement("div");
    list.className = "patient-list";

    const isLocalMode = document.body.dataset.appMode === "local";
    const hasTask1 =
      typeof window.AwakeTaskRegistry.getByGroup === "function" &&
      window.AwakeTaskRegistry.getByGroup("task1").length > 0;
    const showTask1Button = isLocalMode || hasTask1;

    this.patients
      .sort((a, b) => b.id.localeCompare(a.id))
      .forEach((patient) => {
        const card = document.createElement("div");
        card.className = "card patient-card";
        card.innerHTML = `
          <div class="patient-info">
            <span class="patient-id">ID: ${this.escapeHtml(patient.id)}</span>
            <span class="patient-meta">${patient.age || "--"}歳 / ${patient.gender || "--"} / ${this.escapeHtml(patient.initials || "")}</span>
            ${patient.note ? `<span class="patient-note-preview">備考: ${this.escapeHtml(patient.note)}</span>` : ""}
          </div>
          <div class="patient-actions">
            <button class="btn btn-primary select-patient" data-group="intra">術中タスク</button>
            ${showTask1Button ? '<button class="btn btn-secondary select-patient" data-group="task1">タスク①</button>' : ""}
          </div>
        `;
        card.onclick = (e) => {
          if (!e.target.classList.contains("btn"))
            this.showPatientDetail(patient);
        };
        card.querySelectorAll(".select-patient").forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            this.showTaskSelectorModal(patient, btn.dataset.group);
          };
        });
        list.appendChild(card);
      });
    container.appendChild(list);
  }

  showAddPatientModal() {
    this.showPatientFormModal(null);
  }

  showPatientFormModal(existingPatient = null) {
    const isEdit = Boolean(existingPatient);
    const modal = document.getElementById("modal-container");
    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-content">
        <h2>${isEdit ? "被験者情報編集" : "被験者新規登録"}</h2>
        <div class="form-group">
          <label>被験者ID (必須)</label>
          <input type="text" id="p-id" placeholder="例: P001" value="${isEdit ? this.escapeHtml(existingPatient.id) : ""}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>年齢</label>
            <input type="number" id="p-age" value="${isEdit ? this.escapeHtml(existingPatient.age || "") : ""}">
          </div>
          <div class="form-group">
            <label>性別</label>
            <select id="p-gender">
              <option value="" ${!isEdit || !existingPatient.gender ? "selected" : ""}>未選択</option>
              <option value="M" ${isEdit && existingPatient.gender === "M" ? "selected" : ""}>男性</option>
              <option value="F" ${isEdit && existingPatient.gender === "F" ? "selected" : ""}>女性</option>
              <option value="Other" ${isEdit && existingPatient.gender === "Other" ? "selected" : ""}>その他</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>イニシャル</label>
          <input type="text" id="p-initials" maxlength="5" value="${isEdit ? this.escapeHtml(existingPatient.initials || "") : ""}">
        </div>
        <div class="form-group">
          <label>備考（自由記載）</label>
          <textarea id="p-note" rows="3" placeholder="例: 利き手、病変部位、術前所見など" style="width: 100%; padding: 12px; border: 1px solid #d1d1d6; border-radius: 8px; font-size: 15px; font-family: inherit;">${isEdit ? this.escapeHtml(existingPatient.note || "") : ""}</textarea>
        </div>
        <div class="modal-actions">
          <button class="btn" id="modal-cancel">${isEdit ? "戻る" : "終了"}</button>
          <button class="btn btn-primary" id="modal-save">${isEdit ? "保存" : "登録"}</button>
        </div>
      </div>
    `;

    document.getElementById("modal-cancel").onclick = () => {
      if (isEdit) {
        this.showPatientDetail(existingPatient);
      } else {
        modal.classList.add("hidden");
      }
    };

    document.getElementById("modal-save").onclick = async () => {
      const id = document.getElementById("p-id").value.trim();
      if (!id) return alert("IDは必須です");

      if (!isEdit || id !== existingPatient.id) {
        const duplicate = await this.db.get("patients", id);
        if (duplicate) return alert("このIDは既に使用されています");
      }

      const patient = {
        id,
        age: document.getElementById("p-age").value,
        gender: document.getElementById("p-gender").value,
        initials: document.getElementById("p-initials").value.toUpperCase(),
        note: document.getElementById("p-note").value.trim(),
        createdAt: isEdit
          ? existingPatient.createdAt || new Date().toISOString()
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (isEdit && id !== existingPatient.id) {
        const oldSessions = (await this.db.getAll("sessions")).filter(
          (s) => s.patientId === existingPatient.id,
        );
        for (const s of oldSessions) {
          s.patientId = id;
          await this.db.put("sessions", s);
        }
        await this.db.delete("patients", existingPatient.id);
      }

      await this.db.put("patients", patient);
      await this.render();

      if (isEdit) {
        this.showPatientDetail(patient);
      } else {
        modal.classList.add("hidden");
      }
    };
  }

  showTaskSelectorModal(patient, group) {
    const targetGroup = group || this.lastTaskGroup || "intra";
    this.lastTaskGroup = targetGroup;
    const groupLabels = {
      intra: "術中タスク",
      task1: "タスク①",
    };
    const groupLabel = groupLabels[targetGroup] || "実施タスク";
    const tasks =
      typeof window.AwakeTaskRegistry.getByGroup === "function"
        ? window.AwakeTaskRegistry.getByGroup(targetGroup)
        : window.AwakeTaskRegistry.getAll();
    const modal = document.getElementById("modal-container");
    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-content">
        <h2>${groupLabel}選択: ${this.escapeHtml(patient.id)}</h2>
        <div class="task-selector-list">
          ${
            tasks.length === 0
              ? '<div class="empty-state" style="padding: 24px 12px;">このカテゴリにはまだタスクが登録されていません。</div>'
              : tasks
                  .map(
                    (t) => `
            <button class="task-select-card" data-task-id="${t.id}">
              <span class="task-select-title">${this.escapeHtml(t.name)}</span>
              <span class="task-select-desc">${this.escapeHtml(t.description || "")}</span>
            </button>
          `,
                  )
                  .join("")
          }
        </div>
        <div class="modal-actions">
          <button class="btn" id="task-selector-close">閉じる</button>
        </div>
      </div>
    `;

    document.getElementById("task-selector-close").onclick = () =>
      modal.classList.add("hidden");

    modal.querySelectorAll(".task-select-card").forEach((btn) => {
      btn.onclick = () => {
        const task = window.AwakeTaskRegistry.getById(btn.dataset.taskId);
        if (task) {
          task.openLauncher(patient, this);
        }
      };
    });
  }

  async showPatientDetail(patient) {
    const allSessions = (await this.db.getAll("sessions"))
      .filter((s) => s.patientId === patient.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    const preCount = allSessions.filter((s) => s.type === "pre").length;
    const intraCount = allSessions.filter((s) => s.type === "intra").length;
    let currentFilter = "all";

    const modal = document.getElementById("modal-container");
    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-content">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
          <h2 style="margin: 0;">結果: ${this.escapeHtml(patient.id)}</h2>
          <button class="btn btn-secondary" id="edit-patient-btn" style="padding: 6px 12px; font-size: 13px;">情報編集</button>
        </div>
        <p style="margin-bottom: 4px;">${patient.age || "--"}歳 / ${patient.gender || "--"} / ${this.escapeHtml(patient.initials || "--")}</p>
        ${patient.note ? `<p class="patient-detail-note">備考: ${this.escapeHtml(patient.note)}</p>` : ""}
        <div class="session-filter-tabs">
          <button class="session-filter-btn active" data-filter="all">すべて (${allSessions.length})</button>
          <button class="session-filter-btn" data-filter="pre">術前練習 (${preCount})</button>
          <button class="session-filter-btn" data-filter="intra">術中タスク (${intraCount})</button>
        </div>
        <div class="session-list" id="patient-session-list"></div>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="show-patient-chart">推移グラフ</button>
          <button class="btn btn-danger" id="delete-patient">削除</button>
          <button class="btn" id="modal-close">閉じる</button>
        </div>
      </div>
    `;

    const listEl = document.getElementById("patient-session-list");

    const renderSessionList = () => {
      const filtered =
        currentFilter === "all"
          ? allSessions
          : allSessions.filter((s) => s.type === currentFilter);

      if (filtered.length === 0) {
        listEl.innerHTML = "<p style='color: var(--text-muted); text-align: center; padding: 16px 0;'>該当する履歴がありません</p>";
        return;
      }

      listEl.innerHTML = filtered
        .map((s) => {
          const taskName = s.taskName || "Object Naming";
          const rate =
            s.totalCount > 0
              ? Math.round((s.correctCount / s.totalCount) * 100)
              : 0;
          const timeLabel = new Date(s.date).toLocaleString("ja-JP", {
            month: "numeric",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });
          const typeLabel =
            s.type === "pre"
              ? "術前"
              : s.intraMode === "mapping"
                ? "術中(マップ)"
                : s.intraMode === "monitoring"
                  ? "術中(モニタ)"
                  : "術中";
          const noteHtml = s.note
            ? `<div class="session-note">メモ: ${this.escapeHtml(s.note)}</div>`
            : "";
          return `
            <div class="session-item">
              <div style="flex:1; min-width: 0;">
                <div>
                  <span class="task-badge">${taskName}</span>
                  <span style="font-weight: 600;">${timeLabel}</span>
                  <span style="margin-left: 8px; ${s.intraMode === "mapping" ? "color: #d97706; font-weight: 600;" : ""}">${typeLabel}</span>
                  <span style="margin-left: 8px; font-weight:bold">${rate}%</span>
                </div>
                ${noteHtml}
              </div>
              <div class="session-item-actions">
                <button class="btn btn-secondary edit-note-btn" data-sess-date="${s.date}" style="padding: 4px 8px; font-size: 12px;">備考</button>
                <button class="btn btn-secondary review-session-btn" data-sess-date="${s.date}" style="padding: 4px 8px; font-size: 12px;">${s.type === "pre" ? "採用選択" : "結果確認"}</button>
              </div>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll(".edit-note-btn").forEach((btn) => {
        btn.onclick = () => {
          const sessDate = btn.dataset.sessDate;
          const session = allSessions.find((s) => s.date === sessDate);
          if (session) {
            this.showEditNoteModal(session, patient);
          }
        };
      });

      listEl.querySelectorAll(".review-session-btn").forEach((btn) => {
        btn.onclick = () => {
          const sessDate = btn.dataset.sessDate;
          const session = allSessions.find((s) => s.date === sessDate);
          if (!session) return;
          const task = window.AwakeTaskRegistry.getById(
            session.taskId || "object-naming",
          );
          if (task && typeof task.openSessionReview === "function") {
            task.openSessionReview(session, this);
          }
        };
      });
    };

    modal.querySelectorAll(".session-filter-btn").forEach((btn) => {
      btn.onclick = () => {
        currentFilter = btn.dataset.filter;
        modal
          .querySelectorAll(".session-filter-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderSessionList();
      };
    });

    renderSessionList();

    document.getElementById("edit-patient-btn").onclick = () =>
      this.showPatientFormModal(patient);

    document.getElementById("show-patient-chart").onclick = () =>
      this.showPatientChartModal(patient);

    document.getElementById("modal-close").onclick = () =>
      modal.classList.add("hidden");
    document.getElementById("delete-patient").onclick = async () => {
      if (confirm(`${patient.id} のデータを全て削除しますか？`)) {
        await this.db.delete("patients", patient.id);
        modal.classList.add("hidden");
        this.render();
      }
    };
  }

  escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  showEditNoteModal(session, patient) {
    const modal = document.getElementById("modal-container");
    modal.classList.remove("hidden");
    const timeLabel = new Date(session.date).toLocaleString("ja-JP", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    modal.innerHTML = `
      <div class="modal-content">
        <h2>備考編集</h2>
        <p style="font-size: 14px; color: var(--text-muted); margin-top: 0;">
          ${session.taskName || "Object Naming"} / ${timeLabel} (${session.type === "pre" ? "術前" : "術中"})
        </p>
        <div class="form-group">
          <label>備考（施行状況・摘出部位などのメモ）</label>
          <textarea id="session-note-input" rows="4" placeholder="例: 左前頭葉摘出中、刺激部位#3など" style="width: 100%; padding: 12px; border: 1px solid #d1d1d6; border-radius: 8px; font-size: 15px; font-family: inherit;">${this.escapeHtml(session.note || "")}</textarea>
        </div>
        <div class="modal-actions">
          <button class="btn" id="note-cancel">戻る</button>
          <button class="btn btn-primary" id="note-save">保存</button>
        </div>
      </div>
    `;

    document.getElementById("note-cancel").onclick = () =>
      this.showPatientDetail(patient);

    document.getElementById("note-save").onclick = async () => {
      session.note = document.getElementById("session-note-input").value.trim();
      await this.db.put("sessions", session);
      this.showPatientDetail(patient);
    };
  }

  async showPatientChartModal(patient, selectedTaskIds = null) {
    const allSessions = (await this.db.getAll("sessions"))
      .filter((s) => s.patientId === patient.id && s.totalCount > 0)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const modal = document.getElementById("modal-container");
    modal.classList.remove("hidden");

    if (allSessions.length === 0) {
      modal.innerHTML = `
        <div class="modal-content">
          <h2>推移グラフ: ${patient.id}</h2>
          <p class="empty-state" style="padding: 24px 0;">グラフ表示できる実施履歴がありません。</p>
          <div class="modal-actions">
            <button class="btn btn-primary" id="chart-back">結果に戻る</button>
          </div>
        </div>
      `;
      document.getElementById("chart-back").onclick = () =>
        this.showPatientDetail(patient);
      return;
    }

    const palette = [
      "#007aff",
      "#ff3b30",
      "#34c759",
      "#af52de",
      "#ff9500",
      "#00c7be",
    ];
    const taskMap = new Map();
    allSessions.forEach((s) => {
      const tid = s.taskId || "object-naming";
      const tname = s.taskName || "Object Naming";
      if (!taskMap.has(tid)) taskMap.set(tid, tname);
    });

    const taskIds = Array.from(taskMap.keys());
    const taskColors = {};
    const taskBaselines = {};
    const chartSessions = [];

    taskIds.forEach((tid, idx) => {
      taskColors[tid] = palette[idx % palette.length];
      const preList = allSessions.filter(
        (s) => (s.taskId || "object-naming") === tid && s.type === "pre",
      );
      const intraList = allSessions.filter(
        (s) => (s.taskId || "object-naming") === tid && s.type === "intra",
      );

      if (preList.length > 0) {
        const bestPre = preList.reduce((best, curr) => {
          const currRate = curr.correctCount / curr.totalCount;
          const bestRate = best.correctCount / best.totalCount;
          if (currRate > bestRate) return curr;
          if (currRate === bestRate && new Date(curr.date) > new Date(best.date)) {
            return curr;
          }
          return best;
        });
        taskBaselines[tid] = {
          rate: Math.round((bestPre.correctCount / bestPre.totalCount) * 100),
          correctCount: bestPre.correctCount,
          totalCount: bestPre.totalCount,
        };
        chartSessions.push(bestPre);
      } else {
        taskBaselines[tid] = null;
      }

      intraList.forEach((s) => chartSessions.push(s));
    });

    chartSessions.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "pre" ? -1 : 1;
      }
      return new Date(a.date) - new Date(b.date);
    });

    const defaultTaskIds = taskMap.has("object-naming")
      ? ["object-naming"]
      : [taskIds[0]];

    let activeTaskSet = new Set(
      Array.isArray(selectedTaskIds) && selectedTaskIds.length > 0
        ? selectedTaskIds.filter((tid) => taskMap.has(tid))
        : defaultTaskIds,
    );
    if (activeTaskSet.size === 0) {
      activeTaskSet = new Set(defaultTaskIds);
    }

    let includeMapping = false;
    const mappingCount = allSessions.filter(
      (s) => s.type === "intra" && s.intraMode === "mapping",
    ).length;

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 95%; width: 860px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
          <div>
            <h2 style="margin: 0;">時間推移グラフ: ${patient.id}</h2>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">クリックで単一表示 / Ctrl+クリックで複数選択</div>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="btn btn-secondary" id="chart-toggle-mapping" style="padding: 6px 12px; font-size: 13px;">マッピングの結果も表示${mappingCount > 0 ? ` (${mappingCount})` : ""}</button>
            <button class="btn btn-secondary" id="chart-select-all" style="padding: 6px 12px; font-size: 13px;">すべて選択</button>
          </div>
        </div>
        <div class="chart-task-toggles" id="chart-task-toggles">
          ${taskIds
            .map((tid) => {
              const color = taskColors[tid];
              const baseline = taskBaselines[tid];
              const checked = activeTaskSet.has(tid);
              return `
                <button type="button" class="chart-task-chip ${checked ? "active" : ""}" data-task-id="${tid}" style="--chip-color: ${color};">
                  <span class="chip-dot" style="background: ${color};"></span>
                  <span>${this.escapeHtml(taskMap.get(tid))}</span>
                  ${
                    baseline
                      ? `<span class="chip-baseline">(術前 ${baseline.rate}%)</span>`
                      : ""
                  }
                </button>
              `;
            })
            .join("")}
        </div>
        <div class="chart-legend">
          <span><span class="legend-square"></span>術前（ベースライン）</span>
          <span><span class="legend-dot" style="background: #555;"></span>モニタリング</span>
          <span><span class="legend-diamond"></span>マッピング</span>
          <span>--- 各タスクの術前ベースライン</span>
        </div>
        <div id="chart-svg-container" class="chart-svg-container"></div>
        <div id="chart-point-detail" class="chart-point-detail"></div>
        <div class="modal-actions">
          <button class="btn" id="chart-back">結果に戻る</button>
        </div>
      </div>
    `;

    const svgContainer = document.getElementById("chart-svg-container");
    const detailEl = document.getElementById("chart-point-detail");
    const mappingToggleBtn = document.getElementById("chart-toggle-mapping");
    let selectedIndex = -1;

    const getVisibleSessions = () =>
      chartSessions.filter((s) => {
        if (!activeTaskSet.has(s.taskId || "object-naming")) return false;
        if (!includeMapping && s.type === "intra" && s.intraMode === "mapping") {
          return false;
        }
        return true;
      });

    const renderPointDetail = (visibleSessions) => {
      if (visibleSessions.length === 0) {
        detailEl.innerHTML =
          activeTaskSet.size === 0
            ? '<span style="color: var(--text-muted);">表示するタスクを1つ以上選択してください。</span>'
            : '<span style="color: var(--text-muted);">術前またはモニタリング用の履歴がありません。「マッピングの結果も表示」を押すとマッピング結果を確認できます。</span>';
        return;
      }
      if (selectedIndex < 0 || selectedIndex >= visibleSessions.length) {
        selectedIndex = visibleSessions.length - 1;
      }
      const s = visibleSessions[selectedIndex];
      const tid = s.taskId || "object-naming";
      const tname = taskMap.get(tid) || "Object Naming";
      const color = taskColors[tid];
      const baseline = taskBaselines[tid];
      const rate = Math.round((s.correctCount / s.totalCount) * 100);
      const diff =
        baseline && s.type === "intra" ? rate - baseline.rate : null;
      const diffText =
        diff !== null
          ? `<span style="margin-left: 8px; font-weight: bold; color: ${diff < 0 ? "var(--danger)" : "var(--success)"};">(${diff >= 0 ? "+" : ""}${diff}% vs 術前)</span>`
          : "";
      const timeStr = new Date(s.date).toLocaleString("ja-JP", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const modeLabel =
        s.type === "pre"
          ? "術前練習"
          : s.intraMode === "mapping"
            ? "術中評価（マッピング）"
            : "術中評価（モニタリング）";

      detailEl.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
          <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 6px;">
            <span class="task-badge" style="background: ${color}18; color: ${color}; border: 1px solid ${color}40;">${this.escapeHtml(tname)}</span>
            <strong>${modeLabel}</strong>
            <span style="color: var(--text-muted);">${timeStr}</span>
          </div>
          <div>
            <strong style="font-size: 18px;">${rate}%</strong>
            <span> (${s.correctCount}/${s.totalCount})</span>
            ${diffText}
          </div>
        </div>
        <div style="margin-top: 6px; font-size: 13px; color: var(--text-main);">
          備考: ${s.note ? this.escapeHtml(s.note) : '<span style="color: var(--text-muted);">なし</span>'}
        </div>
      `;
    };

    const renderAll = (resetSelection = false) => {
      const visibleSessions = getVisibleSessions();
      if (resetSelection || selectedIndex >= visibleSessions.length) {
        selectedIndex = visibleSessions.length - 1;
      }

      if (visibleSessions.length === 0) {
        svgContainer.innerHTML =
          activeTaskSet.size === 0
            ? '<p class="empty-state" style="padding: 36px 0;">表示するタスクを1つ以上選択してください。</p>'
            : '<p class="empty-state" style="padding: 36px 0;">術前またはモニタリング用のデータがありません。</p>';
        renderPointDetail(visibleSessions);
        return;
      }

      svgContainer.innerHTML = this.buildMultiTaskTrendChartSvg(
        visibleSessions,
        activeTaskSet,
        taskColors,
        taskBaselines,
        selectedIndex,
      );

      svgContainer.querySelectorAll(".chart-point-hit").forEach((el) => {
        el.onclick = () => {
          selectedIndex = parseInt(el.dataset.index, 10);
          renderAll(false);
        };
      });

      renderPointDetail(visibleSessions);
    };

    const syncChipStates = () => {
      modal.querySelectorAll(".chart-task-chip").forEach((chip) => {
        chip.classList.toggle(
          "active",
          activeTaskSet.has(chip.dataset.taskId),
        );
      });
    };

    mappingToggleBtn.onclick = () => {
      includeMapping = !includeMapping;
      mappingToggleBtn.classList.toggle("btn-mapping", includeMapping);
      mappingToggleBtn.classList.toggle("btn-secondary", !includeMapping);
      mappingToggleBtn.textContent = includeMapping
        ? `マッピングの結果も表示: ON${mappingCount > 0 ? ` (${mappingCount})` : ""}`
        : `マッピングの結果も表示${mappingCount > 0 ? ` (${mappingCount})` : ""}`;
      renderAll(true);
    };

    modal.querySelectorAll(".chart-task-chip").forEach((chip) => {
      chip.onclick = (e) => {
        const tid = chip.dataset.taskId;
        if (e.ctrlKey || e.metaKey) {
          if (activeTaskSet.has(tid)) {
            activeTaskSet.delete(tid);
          } else {
            activeTaskSet.add(tid);
          }
        } else {
          activeTaskSet = new Set([tid]);
        }
        syncChipStates();
        renderAll(true);
      };
    });

    document.getElementById("chart-select-all").onclick = () => {
      activeTaskSet = new Set(taskIds);
      syncChipStates();
      renderAll(true);
    };

    renderAll(true);

    document.getElementById("chart-back").onclick = () =>
      this.showPatientDetail(patient);
  }

  buildMultiTaskTrendChartSvg(
    sessions,
    activeTaskSet,
    taskColors,
    taskBaselines,
    selectedIndex,
  ) {
    const width = 760;
    const height = 280;
    const padLeft = 48;
    const padRight = 28;
    const padTop = 26;
    const padBottom = 52;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const getX = (i) =>
      sessions.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (sessions.length - 1)) * plotW;
    const getY = (rate) => padTop + ((100 - rate) / 100) * plotH;

    let gridHtml = "";
    [0, 25, 50, 75, 100].forEach((pct) => {
      const y = getY(pct);
      gridHtml += `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e5e5ea" stroke-width="1" />
        <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8e8e93">${pct}%</text>
      `;
    });

    let baselineHtml = "";
    activeTaskSet.forEach((tid) => {
      const baseline = taskBaselines[tid];
      if (!baseline) return;
      const by = getY(baseline.rate);
      const color = taskColors[tid];
      baselineHtml += `
        <line x1="${padLeft}" y1="${by}" x2="${width - padRight}" y2="${by}" stroke="${color}" stroke-width="1.8" stroke-dasharray="6,4" opacity="0.5" />
      `;
    });

    const points = sessions.map((s, i) => {
      const tid = s.taskId || "object-naming";
      const rate = Math.round((s.correctCount / s.totalCount) * 100);
      return {
        x: getX(i),
        y: getY(rate),
        rate,
        tid,
        color: taskColors[tid],
        session: s,
        index: i,
      };
    });

    let polylinesHtml = "";
    activeTaskSet.forEach((tid) => {
      const taskPts = points.filter((p) => p.tid === tid);
      if (taskPts.length > 1) {
        const d = taskPts
          .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x},${p.y}`)
          .join(" ");
        polylinesHtml += `<path d="${d}" fill="none" stroke="${taskColors[tid]}" stroke-width="2.5" />`;
      }
    });

    const firstDateStr = new Date(sessions[0].date).toLocaleDateString("ja-JP");
    const multiDay = sessions.some(
      (s) => new Date(s.date).toLocaleDateString("ja-JP") !== firstDateStr,
    );

    const pointsHtml = points
      .map((p) => {
        const isPre = p.session.type === "pre";
        const isMapping =
          p.session.type === "intra" && p.session.intraMode === "mapping";
        const isSelected = p.index === selectedIndex;
        const d = new Date(p.session.date);
        const timeText = multiDay
          ? d.toLocaleString("ja-JP", {
              month: "numeric",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : d.toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            });
        const labelY = p.y < padTop + 20 ? p.y + 18 : p.y - 11;

        let markerHtml = "";
        if (isPre) {
          const half = isSelected ? 6 : 5;
          markerHtml = `<rect x="${p.x - half}" y="${p.y - half}" width="${half * 2}" height="${half * 2}" rx="2" fill="${p.color}" stroke="#ffffff" stroke-width="2" />`;
        } else if (isMapping) {
          const size = isSelected ? 7.5 : 6;
          markerHtml = `<polygon points="${p.x},${p.y - size} ${p.x + size},${p.y} ${p.x},${p.y + size} ${p.x - size},${p.y}" fill="#ffffff" stroke="${p.color}" stroke-width="2.5" />`;
        } else {
          markerHtml = `<circle cx="${p.x}" cy="${p.y}" r="${isSelected ? 6.5 : 5}" fill="${p.color}" stroke="#ffffff" stroke-width="2" />`;
        }

        const axisTypeLabel = isPre
          ? "術前"
          : isMapping
            ? "マップ"
            : "モニタ";

        return `
          <g class="chart-point-hit" data-index="${p.index}" style="cursor: pointer;">
            ${isSelected ? `<circle cx="${p.x}" cy="${p.y}" r="12" fill="${p.color}" opacity="0.2" />` : ""}
            ${markerHtml}
            <text x="${p.x}" y="${labelY}" text-anchor="middle" font-size="11" font-weight="bold" fill="#1c1c1e">${p.rate}%</text>
            <text x="${p.x}" y="${height - 26}" text-anchor="middle" font-size="10" fill="#636366">${timeText}</text>
            <text x="${p.x}" y="${height - 12}" text-anchor="middle" font-size="10" fill="${isMapping ? "#d97706" : p.color}">${axisTypeLabel}</text>
            <circle cx="${p.x}" cy="${p.y}" r="18" fill="transparent" />
          </g>
        `;
      })
      .join("");

    return `
      <svg viewBox="0 0 ${width} ${height}" class="trend-chart-svg">
        ${gridHtml}
        ${baselineHtml}
        ${polylinesHtml}
        ${pointsHtml}
      </svg>
    `;
  }

  async exportData(format) {
    const pts = await this.db.getAll("patients");
    const sess = await this.db.getAll("sessions");
    const data = { pts, sess };

    if (format === "json") {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      this.download(blob, `data_${Date.now()}.json`);
    } else {
      const escapeCsv = (val) => {
        const str = String(val === null || val === undefined ? "" : val);
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };
      let csv = "ID,Age,Gender,Task,Type,IntraMode,Date,Note,Item,Result\n";
      sess.forEach((s) => {
        const p = pts.find((x) => x.id === s.patientId) || {};
        const taskLabel = s.taskName || s.taskId || "Object Naming";
        const modeLabel = s.type === "intra" ? s.intraMode || "monitoring" : "";
        (s.results || []).forEach((r) => {
          csv +=
            [
              s.patientId,
              p.age || "",
              p.gender || "",
              taskLabel,
              s.type,
              modeLabel,
              s.date,
              s.note || "",
              r.name,
              r.result,
            ]
              .map(escapeCsv)
              .join(",") + "\n";
        });
      });
      const blob = new Blob([csv], { type: "text/csv" });
      this.download(blob, `data_${Date.now()}.csv`);
    }
  }

  async importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.pts || !data.sess) throw new Error("不正なデータ形式です");

        if (
          !confirm(
            `被験者 ${data.pts.length} 名、セッション ${data.sess.length} 件のデータを読み込みますか？既存のデータは維持されます。`,
          )
        )
          return;

        for (const p of data.pts) {
          await this.db.put("patients", p);
        }
        for (const s of data.sess) {
          await this.db.put("sessions", s);
        }
        alert("インポートが完了しました。");
        this.render();
      } catch (err) {
        alert("読み込みに失敗しました: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// Start App as soon as DOM is ready (do not block on window.onload / large assets)
(function startAwakeApp() {
  const boot = () => {
    if (window.__awakeAppStarted) return;
    window.__awakeAppStarted = true;
    new App();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
