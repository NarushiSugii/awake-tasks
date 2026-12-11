/**
 * Object-centered Cancellation Task Module
 * Evaluates both viewer-centered (egocentric) and object-centered (allocentric)
 * spatial neglect via gap-detection cancellation (Ota / OCS Broken Hearts style).
 * Registers itself to window.AwakeTaskRegistry (Non-module script).
 */
(function () {
  "use strict";

  const TASK_ID = "object-cancellation";
  const TASK_NAME = "Object-centered Cancellation";
  const TASK_DESCRIPTION =
    "物体中心の抹消課題（欠損図形弁別・自己中心／物体中心無視評価）";

  const BOARD_WIDTH = 1000;
  const BOARD_HEIGHT = 620;
  const BOARD_PAD_X = 44;
  const BOARD_PAD_Y = 38;
  const CENTER_GAP = 16;

  const PRESETS = {
    quick18: {
      id: "quick18",
      label: "18個（標的6・術中クイック）",
      cols: 6,
      rows: 3,
      radius: 34,
    },
    standard30: {
      id: "standard30",
      label: "30個（標的10・標準）",
      cols: 6,
      rows: 5,
      radius: 27,
    },
    detailed48: {
      id: "detailed48",
      label: "48個（標的16・精密）",
      cols: 8,
      rows: 6,
      radius: 22,
    },
  };

  const SHAPES = {
    circle: { id: "circle", label: "円（Ota型）" },
    heart: { id: "heart", label: "ハート（OCS型）" },
    square: { id: "square", label: "正方形" },
  };

  const GAP_SIZES = {
    standard: { id: "standard", label: "標準" },
    small: { id: "small", label: "小（高難度）" },
  };

  const DEFAULT_CONFIG = {
    shape: "circle",
    presetId: "standard30",
    gapSize: "standard",
    sheetCount: 2,
  };

  function getSheetKey(shape, presetId, gapSize) {
    return `oc_${shape}_${presetId}_${gapSize}`;
  }

  /**
   * Deterministic catalog of all 18 cancellation task sheets
   * (3 shapes x 3 density presets x 2 gap sizes).
   */
  const MASTER_SHEETS = (function buildMasterSheets() {
    const list = [];
    let seedCounter = 101;
    Object.values(SHAPES).forEach((shape) => {
      Object.values(PRESETS).forEach((preset) => {
        const totalItems = preset.cols * preset.rows;
        const targetCount = totalItems / 3;
        Object.values(GAP_SIZES).forEach((gap) => {
          list.push({
            id: getSheetKey(shape.id, preset.id, gap.id),
            shape: shape.id,
            presetId: preset.id,
            gapSize: gap.id,
            title: `${shape.label} / ${totalItems}個（標的${targetCount}）`,
            gapLabel: `欠損サイズ: ${gap.label}`,
            totalItems,
            targetCount,
            seed: seedCounter * 9973,
          });
          seedCounter++;
        });
      });
    });
    return list;
  })();

  const MASTER_SHEET_BY_ID = MASTER_SHEETS.reduce((acc, sheet) => {
    acc[sheet.id] = sheet;
    return acc;
  }, {});

  function createSeededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffleArray(arr, rngFn) {
    const rand = typeof rngFn === "function" ? rngFn : Math.random;
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function formatSeconds(ms) {
    return `${((ms || 0) / 1000).toFixed(1)} 秒`;
  }

  function formatSigned(num, digits) {
    if (num === null || num === undefined || Number.isNaN(num)) return "--";
    const fixed = digits > 0 ? num.toFixed(digits) : String(num);
    return num > 0 ? `+${fixed}` : fixed;
  }

  /**
   * De Casteljau subdivision of a cubic Bezier curve at parameter t.
   * Returns { left: [p0, q0, r0, s], right: [s, r1, q2, p3] }.
   */
  function splitCubicBezier(p0, p1, p2, p3, t) {
    const lerp = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const q0 = lerp(p0, p1);
    const q1 = lerp(p1, p2);
    const q2 = lerp(p2, p3);
    const r0 = lerp(q0, q1);
    const r1 = lerp(q1, q2);
    const s = lerp(r0, r1);
    return {
      left: [p0, q0, r0, s],
      right: [s, r1, q2, p3],
    };
  }

  function fmtPt(pt) {
    return `${pt[0].toFixed(2)},${pt[1].toFixed(2)}`;
  }

  /**
   * Builds SVG shape markup centered at (0, 0) for a given stimulus type.
   */
  function buildShapeSvg(shapeId, stimulusType, radius, gapSize, extraClass) {
    const cls = extraClass ? `oc-stimulus-shape ${extraClass}` : "oc-stimulus-shape";
    const r = radius;

    if (shapeId === "square") {
      const s = r * 0.86;
      const gapHalf = gapSize === "small" ? s * 0.3 : s * 0.52;
      if (stimulusType === "complete") {
        return `<path class="${cls}" d="M ${(-s).toFixed(2)},${(-s).toFixed(2)} L ${s.toFixed(2)},${(-s).toFixed(2)} L ${s.toFixed(2)},${s.toFixed(2)} L ${(-s).toFixed(2)},${s.toFixed(2)} Z" />`;
      }
      if (stimulusType === "left_gap") {
        return `<path class="${cls}" d="M ${(-s).toFixed(2)},${gapHalf.toFixed(2)} L ${(-s).toFixed(2)},${s.toFixed(2)} L ${s.toFixed(2)},${s.toFixed(2)} L ${s.toFixed(2)},${(-s).toFixed(2)} L ${(-s).toFixed(2)},${(-s).toFixed(2)} L ${(-s).toFixed(2)},${(-gapHalf).toFixed(2)}" />`;
      }
      // right_gap
      return `<path class="${cls}" d="M ${s.toFixed(2)},${(-gapHalf).toFixed(2)} L ${s.toFixed(2)},${(-s).toFixed(2)} L ${(-s).toFixed(2)},${(-s).toFixed(2)} L ${(-s).toFixed(2)},${s.toFixed(2)} L ${s.toFixed(2)},${s.toFixed(2)} L ${s.toFixed(2)},${gapHalf.toFixed(2)}" />`;
    }

    if (shapeId === "heart") {
      const k = r / 29;
      const scalePt = (p) => [p[0] * k, p[1] * k];
      const mirrorPt = (p) => [-p[0], p[1]];

      // Left upper and lower half of symmetric heart
      const lu = [
        [0, -14],
        [-6, -30],
        [-30, -28],
        [-30, -8],
      ].map(scalePt);
      const ll = [
        [-30, -8],
        [-30, 8],
        [-14, 18],
        [0, 29],
      ].map(scalePt);

      // Right half (traversed bottom -> top -> center dip)
      const rl = [ll[3], ll[2], ll[1], ll[0]].map(mirrorPt);
      const ru = [lu[3], lu[2], lu[1], lu[0]].map(mirrorPt);

      if (stimulusType === "complete") {
        const d =
          `M ${fmtPt(lu[0])} ` +
          `C ${fmtPt(lu[1])} ${fmtPt(lu[2])} ${fmtPt(lu[3])} ` +
          `C ${fmtPt(ll[1])} ${fmtPt(ll[2])} ${fmtPt(ll[3])} ` +
          `C ${fmtPt(rl[1])} ${fmtPt(rl[2])} ${fmtPt(rl[3])} ` +
          `C ${fmtPt(ru[1])} ${fmtPt(ru[2])} ${fmtPt(ru[3])} Z`;
        return `<path class="${cls}" d="${d}" />`;
      }

      const tTop = gapSize === "small" ? 0.76 : 0.58;
      const tBot = gapSize === "small" ? 0.25 : 0.44;
      const luSplit = splitCubicBezier(lu[0], lu[1], lu[2], lu[3], tTop).left;
      const llSplit = splitCubicBezier(ll[0], ll[1], ll[2], ll[3], tBot).right;

      if (stimulusType === "left_gap") {
        // Start from lower-left gap edge -> bottom tip -> right side -> top dip -> upper-left gap edge
        const d =
          `M ${fmtPt(llSplit[0])} ` +
          `C ${fmtPt(llSplit[1])} ${fmtPt(llSplit[2])} ${fmtPt(llSplit[3])} ` +
          `C ${fmtPt(rl[1])} ${fmtPt(rl[2])} ${fmtPt(rl[3])} ` +
          `C ${fmtPt(ru[1])} ${fmtPt(ru[2])} ${fmtPt(ru[3])} ` +
          `C ${fmtPt(luSplit[1])} ${fmtPt(luSplit[2])} ${fmtPt(luSplit[3])}`;
        return `<path class="${cls}" d="${d}" />`;
      }

      // right_gap: exact horizontal mirror of left_gap
      const mLl = llSplit.map(mirrorPt);
      const mLu = luSplit.map(mirrorPt);
      const d =
        `M ${fmtPt(mLl[0])} ` +
        `C ${fmtPt(mLl[1])} ${fmtPt(mLl[2])} ${fmtPt(mLl[3])} ` +
        `C ${fmtPt(ll[2])} ${fmtPt(ll[1])} ${fmtPt(ll[0])} ` +
        `C ${fmtPt(lu[2])} ${fmtPt(lu[1])} ${fmtPt(lu[0])} ` +
        `C ${fmtPt(mLu[1])} ${fmtPt(mLu[2])} ${fmtPt(mLu[3])}`;
      return `<path class="${cls}" d="${d}" />`;
    }

    // Default: Ota-style circle
    if (stimulusType === "complete") {
      return `<circle class="${cls}" cx="0" cy="0" r="${r.toFixed(2)}" />`;
    }

    const gapDeg = gapSize === "small" ? 36 : 60;
    const halfRad = ((gapDeg / 2) * Math.PI) / 180;

    if (stimulusType === "right_gap") {
      // Gap centered at 0 rad (3 o'clock): draw large clockwise arc from +halfRad to -halfRad
      const sx = r * Math.cos(halfRad);
      const sy = r * Math.sin(halfRad);
      const ex = r * Math.cos(-halfRad);
      const ey = r * Math.sin(-halfRad);
      return `<path class="${cls}" d="M ${sx.toFixed(2)},${sy.toFixed(2)} A ${r.toFixed(2)},${r.toFixed(2)} 0 1 1 ${ex.toFixed(2)},${ey.toFixed(2)}" />`;
    }

    // left_gap: gap centered at PI rad (9 o'clock): draw large clockwise arc from PI + halfRad to PI - halfRad
    const startAngle = Math.PI + halfRad;
    const endAngle = Math.PI - halfRad;
    const sx = r * Math.cos(startAngle);
    const sy = r * Math.sin(startAngle);
    const ex = r * Math.cos(endAngle);
    const ey = r * Math.sin(endAngle);
    return `<path class="${cls}" d="M ${sx.toFixed(2)},${sy.toFixed(2)} A ${r.toFixed(2)},${r.toFixed(2)} 0 1 1 ${ex.toFixed(2)},${ey.toFixed(2)}" />`;
  }

  /**
   * Generates a left-right balanced jittered grid of stimuli.
   * Each hemispace has equal counts of complete, left_gap, and right_gap items,
   * guaranteed not to overlap or cross the midline.
   */
  function generateTrialItems(config, trialIndex, rngFn) {
    const rand = typeof rngFn === "function" ? rngFn : Math.random;
    const preset = PRESETS[config.presetId] || PRESETS.standard30;
    const colsPerHalf = preset.cols / 2;
    const rows = preset.rows;
    const radius = preset.radius;

    const halfUsableWidth = BOARD_WIDTH / 2 - BOARD_PAD_X - CENTER_GAP / 2;
    const usableHeight = BOARD_HEIGHT - BOARD_PAD_Y * 2;
    const cellW = halfUsableWidth / colsPerHalf;
    const cellH = usableHeight / rows;

    const maxJitterX = Math.max(4, Math.min(cellW * 0.22, cellW / 2 - radius - 8));
    const maxJitterY = Math.max(4, Math.min(cellH * 0.22, cellH / 2 - radius - 8));

    const perHalfCount = colsPerHalf * rows;
    const eachTypePerHalf = perHalfCount / 3;

    const createHalfTypes = () => {
      const types = [];
      for (let i = 0; i < eachTypePerHalf; i++) {
        types.push("complete", "left_gap", "right_gap");
      }
      return shuffleArray(types, rand);
    };

    const items = [];
    let itemSeq = 1;

    ["left", "right"].forEach((side) => {
      const types = createHalfTypes();
      const baseX =
        side === "left" ? BOARD_PAD_X : BOARD_WIDTH / 2 + CENTER_GAP / 2;
      let idx = 0;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < colsPerHalf; c++) {
          const cx =
            baseX +
            (c + 0.5) * cellW +
            (rand() * 2 - 1) * maxJitterX;
          const cy =
            BOARD_PAD_Y +
            (r + 0.5) * cellH +
            (rand() * 2 - 1) * maxJitterY;

          const stimulusType = types[idx++];
          items.push({
            id: `oc_t${trialIndex}_i${String(itemSeq).padStart(2, "0")}`,
            index: itemSeq - 1,
            trialIndex,
            stimulusType,
            side,
            x: Number(cx.toFixed(1)),
            y: Number(cy.toFixed(1)),
            radius,
            cancelled: false,
            cancelSeq: null,
            cancelOrder: null,
            cancelTimeMs: null,
          });
          itemSeq++;
        }
      }
    });

    return items;
  }

  function classifyItemResult(item) {
    if (item.stimulusType === "complete") {
      return item.cancelled ? "hit" : "miss";
    }
    if (item.stimulusType === "left_gap") {
      return item.cancelled ? "false_positive_left_gap" : "correct_rejection";
    }
    return item.cancelled ? "false_positive_right_gap" : "correct_rejection";
  }

  function computeNormalizedX(x) {
    const halfSpan = BOARD_WIDTH / 2 - BOARD_PAD_X;
    const norm = (x - BOARD_WIDTH / 2) / halfSpan;
    return Math.max(-1, Math.min(1, norm));
  }

  function evaluateTrial(items, durationMs) {
    // Normalize final cancelOrder to dense 1..N sequence based on cancelSeq
    const cancelledItems = items
      .filter((it) => it.cancelled)
      .sort((a, b) => (a.cancelSeq || 0) - (b.cancelSeq || 0));

    cancelledItems.forEach((it, idx) => {
      it.cancelOrder = idx + 1;
    });
    items.forEach((it) => {
      if (!it.cancelled) {
        it.cancelOrder = null;
        it.cancelTimeMs = null;
      }
    });

    let totalTargets = 0;
    let hits = 0;
    let leftHits = 0;
    let rightHits = 0;
    let leftMisses = 0;
    let rightMisses = 0;
    let leftGapFp = 0;
    let leftGapFpInLeftSpace = 0;
    let leftGapFpInRightSpace = 0;
    let rightGapFp = 0;
    let rightGapFpInLeftSpace = 0;
    let rightGapFpInRightSpace = 0;
    let correctRejections = 0;
    let hitNormXSum = 0;

    items.forEach((it) => {
      const res = classifyItemResult(it);
      it.result = res;

      if (it.stimulusType === "complete") {
        totalTargets++;
        if (it.cancelled) {
          hits++;
          hitNormXSum += computeNormalizedX(it.x);
          if (it.side === "left") leftHits++;
          else rightHits++;
        } else {
          if (it.side === "left") leftMisses++;
          else rightMisses++;
        }
      } else if (it.stimulusType === "left_gap") {
        if (it.cancelled) {
          leftGapFp++;
          if (it.side === "left") leftGapFpInLeftSpace++;
          else leftGapFpInRightSpace++;
        } else {
          correctRejections++;
        }
      } else if (it.stimulusType === "right_gap") {
        if (it.cancelled) {
          rightGapFp++;
          if (it.side === "left") rightGapFpInLeftSpace++;
          else rightGapFpInRightSpace++;
        } else {
          correctRejections++;
        }
      }
    });

    const coc = hits > 0 ? Number((hitNormXSum / hits).toFixed(3)) : null;
    // OCS convention: Space Asymmetry = Right Hits - Left Hits (+ => left egocentric neglect)
    const spaceAsymmetry = rightHits - leftHits;
    // OCS convention: Object Asymmetry = Left-gap FP - Right-gap FP (+ => left allocentric neglect)
    const objectAsymmetry = leftGapFp - rightGapFp;

    return {
      totalItems: items.length,
      totalTargets,
      hits,
      misses: totalTargets - hits,
      leftHits,
      rightHits,
      leftMisses,
      rightMisses,
      leftGapFp,
      leftGapFpInLeftSpace,
      leftGapFpInRightSpace,
      rightGapFp,
      rightGapFpInLeftSpace,
      rightGapFpInRightSpace,
      totalFp: leftGapFp + rightGapFp,
      correctRejections,
      spaceAsymmetry,
      objectAsymmetry,
      coc,
      durationMs: Math.max(0, Math.round(durationMs || 0)),
    };
  }

  function aggregateTrials(trials) {
    const acc = {
      trialCount: trials.length,
      totalItems: 0,
      totalTargets: 0,
      totalHits: 0,
      totalMisses: 0,
      leftHits: 0,
      rightHits: 0,
      leftMisses: 0,
      rightMisses: 0,
      leftGapFp: 0,
      leftGapFpInLeftSpace: 0,
      leftGapFpInRightSpace: 0,
      rightGapFp: 0,
      rightGapFpInLeftSpace: 0,
      rightGapFpInRightSpace: 0,
      totalFp: 0,
      correctRejections: 0,
      totalDurationMs: 0,
    };

    let hitNormXSum = 0;

    trials.forEach((trial) => {
      const m = trial.metrics;
      acc.totalItems += m.totalItems;
      acc.totalTargets += m.totalTargets;
      acc.totalHits += m.hits;
      acc.totalMisses += m.misses;
      acc.leftHits += m.leftHits;
      acc.rightHits += m.rightHits;
      acc.leftMisses += m.leftMisses;
      acc.rightMisses += m.rightMisses;
      acc.leftGapFp += m.leftGapFp;
      acc.leftGapFpInLeftSpace += m.leftGapFpInLeftSpace;
      acc.leftGapFpInRightSpace += m.leftGapFpInRightSpace;
      acc.rightGapFp += m.rightGapFp;
      acc.rightGapFpInLeftSpace += m.rightGapFpInLeftSpace;
      acc.rightGapFpInRightSpace += m.rightGapFpInRightSpace;
      acc.totalFp += m.totalFp;
      acc.correctRejections += m.correctRejections;
      acc.totalDurationMs += m.durationMs;

      (trial.items || []).forEach((it) => {
        if (it.stimulusType === "complete" && it.cancelled) {
          hitNormXSum += computeNormalizedX(it.x);
        }
      });
    });

    acc.hitRate =
      acc.totalTargets > 0
        ? Math.round((acc.totalHits / acc.totalTargets) * 100)
        : 0;
    acc.spaceAsymmetry = acc.rightHits - acc.leftHits;
    acc.objectAsymmetry = acc.leftGapFp - acc.rightGapFp;
    acc.coc =
      acc.totalHits > 0
        ? Number((hitNormXSum / acc.totalHits).toFixed(3))
        : null;

    return acc;
  }

  function getEgocentricBadge(summary) {
    if (summary.totalHits === 0 && summary.totalTargets > 0) {
      return { text: "標的未抹消", cls: "oc-flag-alert" };
    }
    const coc = summary.coc;
    if (
      summary.spaceAsymmetry >= 2 ||
      (coc !== null && coc >= 0.08 && summary.leftMisses > summary.rightMisses)
    ) {
      return { text: "左空間無視傾向", cls: "oc-flag-alert" };
    }
    if (
      summary.spaceAsymmetry <= -2 ||
      (coc !== null && coc <= -0.08 && summary.rightMisses > summary.leftMisses)
    ) {
      return { text: "右空間無視傾向", cls: "oc-flag-warn" };
    }
    return { text: "左右空間均衡", cls: "oc-flag-ok" };
  }

  function getAllocentricBadge(summary) {
    if (summary.objectAsymmetry >= 2 || (summary.leftGapFp >= 1 && summary.objectAsymmetry >= 1)) {
      return {
        text: "左物体中心無視傾向",
        cls: summary.leftGapFp >= 2 ? "oc-flag-alert" : "oc-flag-warn",
      };
    }
    if (summary.objectAsymmetry <= -2 || (summary.rightGapFp >= 1 && summary.objectAsymmetry <= -1)) {
      return {
        text: "右物体中心無視傾向",
        cls: summary.rightGapFp >= 2 ? "oc-flag-alert" : "oc-flag-warn",
      };
    }
    if (summary.totalFp > 0) {
      return { text: "両側欠損に誤反応あり", cls: "oc-flag-warn" };
    }
    return { text: "欠損弁別良好", cls: "oc-flag-ok" };
  }

  class ObjectCancellationTask {
    constructor() {
      this.id = TASK_ID;
      this.name = TASK_NAME;
      this.description = TASK_DESCRIPTION;
      this.app = null;
      this.session = null;
      this.timerId = null;
      this.delayTimeoutId = null;
    }

    async init(app) {
      this.app = app;
    }

    isMatchingSession(sessionData) {
      return sessionData && sessionData.taskId === TASK_ID;
    }

    async getPatientPreSessions(patientId, app) {
      const allSessions = await app.db.getAll("sessions");
      return allSessions
        .filter(
          (s) =>
            s.patientId === patientId &&
            this.isMatchingSession(s) &&
            s.type === "pre",
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    async getLatestPreSession(patientId, app) {
      const matched = await this.getPatientPreSessions(patientId, app);
      return matched.length > 0 ? matched[0] : null;
    }

    getAdoptedSheetsFromSession(sessionData) {
      if (!sessionData) return [];
      if (Array.isArray(sessionData.adoptedSheetIds)) {
        return sessionData.adoptedSheetIds
          .map((id) => MASTER_SHEET_BY_ID[id])
          .filter(Boolean);
      }
      return [];
    }

    async openLauncher(patient, app) {
      this.app = app;
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");
      modal.innerHTML =
        '<div class="modal-content"><div class="loading">読み込み中...</div></div>';

      const preSessions = await this.getPatientPreSessions(patient.id, app);
      const lastPre = preSessions.length > 0 ? preSessions[0] : null;
      const lastTestedPre =
        preSessions.find((s) => Array.isArray(s.trials) && s.trials.length > 0) ||
        null;
      const adoptedSheets = this.getAdoptedSheetsFromSession(lastPre);

      const savedConfig = Object.assign(
        {},
        DEFAULT_CONFIG,
        (lastPre && (lastPre.intraConfig || lastPre.config)) || {},
      );
      let selectedSheetId = getSheetKey(
        savedConfig.shape,
        savedConfig.presetId,
        savedConfig.gapSize,
      );
      if (!MASTER_SHEET_BY_ID[selectedSheetId]) {
        selectedSheetId = getSheetKey(
          DEFAULT_CONFIG.shape,
          DEFAULT_CONFIG.presetId,
          DEFAULT_CONFIG.gapSize,
        );
      }
      let selectedSheetCount =
        lastPre &&
        ((lastPre.intraConfig && lastPre.intraConfig.sheetCount !== undefined) ||
          (lastPre.config && lastPre.config.sheetCount !== undefined))
          ? Number(savedConfig.sheetCount)
          : 2;
      let launcherShapeFilter = "all";

      const baselineHtml =
        lastTestedPre && lastTestedPre.summary
          ? `
          <div class="oc-baseline-box">
            <div class="oc-baseline-title">
              <span>直近の術前ベースライン</span>
              <span>${new Date(lastTestedPre.date).toLocaleDateString()}</span>
            </div>
            <div class="oc-baseline-grid">
              <div class="oc-baseline-metric">
                <div class="oc-baseline-metric-label">正抹消率</div>
                <div class="oc-baseline-metric-val">${lastTestedPre.summary.hitRate}% (${lastTestedPre.summary.totalHits}/${lastTestedPre.summary.totalTargets})</div>
              </div>
              <div class="oc-baseline-metric">
                <div class="oc-baseline-metric-label">空間非対称 / CoC</div>
                <div class="oc-baseline-metric-val">${formatSigned(lastTestedPre.summary.spaceAsymmetry, 0)} / ${formatSigned(lastTestedPre.summary.coc, 2)}</div>
              </div>
              <div class="oc-baseline-metric">
                <div class="oc-baseline-metric-label">物体非対称 (L欠損FP)</div>
                <div class="oc-baseline-metric-val">${formatSigned(lastTestedPre.summary.objectAsymmetry, 0)} (${lastTestedPre.summary.leftGapFp}個)</div>
              </div>
            </div>
          </div>
        `
          : "";

      const adoptedBannerHtml =
        adoptedSheets.length > 0
          ? `
          <div class="oc-adopted-banner">
            <div class="oc-adopted-banner-row">
              <strong>術中採用設定済み: ${adoptedSheets.length} 課題</strong>
              <span>${escapeHtml(
                adoptedSheets
                  .slice(0, 2)
                  .map((s) => s.title)
                  .join(" / ") + (adoptedSheets.length > 2 ? " ほか" : ""),
              )}</span>
            </div>
            <label class="oc-adopted-toggle">
              <input type="checkbox" id="oc-use-adopted-sheets" checked />
              術中評価の開始時に、採用済みの ${adoptedSheets.length} 課題を順番に使用する
            </label>
          </div>
        `
          : "";

      const buildPickerCardsHtml = () => {
        return MASTER_SHEETS.filter(
          (sh) =>
            launcherShapeFilter === "all" || sh.shape === launcherShapeFilter,
        )
          .map((sh) => {
            const isActive = sh.id === selectedSheetId;
            const gapShort = sh.gapSize === "small" ? "欠損:小" : "欠損:標準";
            return `
              <button type="button" class="oc-picker-card ${isActive ? "oc-picker-selected" : ""}" data-pick-sheet="${sh.id}">
                <div class="oc-picker-thumb">
                  ${this.buildCatalogPreviewSvg(sh, false)}
                </div>
                <div class="oc-picker-label">${escapeHtml(SHAPES[sh.shape].label.replace(/（.*）/, ""))} ${sh.totalItems}個</div>
                <div class="oc-picker-sub">${gapShort}</div>
              </button>
            `;
          })
          .join("");
      };

      const formatSelectedSummary = () => {
        const sh = MASTER_SHEET_BY_ID[selectedSheetId] || MASTER_SHEETS[0];
        const countText =
          selectedSheetCount === 0 ? "連続（手動終了）" : `${selectedSheetCount}シート連続`;
        return `${sh.title}（${sh.gapLabel}） × ${countText}`;
      };

      modal.innerHTML = `
        <div class="modal-content oc-modal-wide">
          <h2>${TASK_NAME}: ${escapeHtml(patient.id)}</h2>
          <p class="oc-subtitle">
            欠けのない完全な図形のみをタップして抹消します。シートのプレビューをタップして使用する課題を選択してください。
          </p>
          ${baselineHtml}
          ${adoptedBannerHtml}
          <div class="oc-config-panel">
            <div class="oc-picker-header">
              <div class="oc-config-title" style="margin: 0;">シート選択</div>
              <div class="oc-picker-sheets-ctrl">
                <label for="oc-cfg-sheets" style="margin: 0; font-size: 12px; color: var(--text-muted); font-weight: 600;">シート数</label>
                <select id="oc-cfg-sheets" style="width: auto; padding: 5px 8px; font-size: 13px;">
                  <option value="1" ${selectedSheetCount === 1 ? "selected" : ""}>1 シート</option>
                  <option value="2" ${selectedSheetCount === 2 ? "selected" : ""}>2 シート連続</option>
                  <option value="3" ${selectedSheetCount === 3 ? "selected" : ""}>3 シート連続</option>
                  <option value="0" ${selectedSheetCount === 0 ? "selected" : ""}>連続（手動終了）</option>
                </select>
              </div>
            </div>
            <div class="oc-picker-selected-summary" id="oc-picker-summary">
              選択中: ${escapeHtml(formatSelectedSummary())}
            </div>
            <div class="oc-filter-tabs" id="oc-launcher-shape-filters" style="margin-bottom: 10px;">
              <button type="button" class="oc-filter-tab oc-active" data-lshape="all">すべて</button>
              ${Object.values(SHAPES)
                .map(
                  (s) =>
                    `<button type="button" class="oc-filter-tab" data-lshape="${s.id}">${escapeHtml(s.label.replace(/（.*）/, ""))}</button>`,
                )
                .join("")}
            </div>
            <div class="oc-picker-grid" id="oc-launcher-picker-grid">
              ${buildPickerCardsHtml()}
            </div>
          </div>
          <div class="oc-launcher-actions">
            <button class="btn btn-primary" id="oc-start-pre">術前練習を開始</button>
            <button class="btn btn-secondary" id="oc-review-pre">正答確認・術中採用設定（全${MASTER_SHEETS.length}課題一覧）</button>
            <button class="btn btn-mapping" id="oc-start-intra-mapping">${
              adoptedSheets.length > 0
                ? `術中評価：マッピング用（採用済 ${adoptedSheets.length} 課題）`
                : "術中評価：マッピング用を開始"
            }</button>
            <button class="btn btn-success" id="oc-start-intra-monitoring">${
              adoptedSheets.length > 0
                ? `術中評価：モニタリング用（採用済 ${adoptedSheets.length} 課題）`
                : "術中評価：モニタリング用を開始"
            }</button>
            <button class="btn" id="oc-launcher-back">戻る</button>
          </div>
        </div>
      `;

      const readConfig = () => {
        const sh = MASTER_SHEET_BY_ID[selectedSheetId] || MASTER_SHEETS[0];
        return {
          shape: sh.shape,
          presetId: sh.presetId,
          gapSize: sh.gapSize,
          sheetCount: selectedSheetCount,
        };
      };

      const pickerGridEl = document.getElementById("oc-launcher-picker-grid");
      const pickerSummaryEl = document.getElementById("oc-picker-summary");
      const launcherFiltersEl = document.getElementById(
        "oc-launcher-shape-filters",
      );

      const refreshLauncherPicker = (resetGridScroll = false) => {
        const prevGridScroll = pickerGridEl ? pickerGridEl.scrollTop : 0;
        if (pickerGridEl) {
          pickerGridEl.innerHTML = buildPickerCardsHtml();
          pickerGridEl.scrollTop = resetGridScroll ? 0 : prevGridScroll;
        }
        if (pickerSummaryEl) {
          pickerSummaryEl.textContent = `選択中: ${formatSelectedSummary()}`;
        }
        if (launcherFiltersEl) {
          launcherFiltersEl
            .querySelectorAll(".oc-filter-tab")
            .forEach((btn) => {
              btn.classList.toggle(
                "oc-active",
                btn.dataset.lshape === launcherShapeFilter,
              );
            });
        }
      };

      if (launcherFiltersEl) {
        launcherFiltersEl.onclick = (e) => {
          const btn = e.target.closest(".oc-filter-tab");
          if (!btn) return;
          launcherShapeFilter = btn.dataset.lshape;
          refreshLauncherPicker(true);
        };
      }

      if (pickerGridEl) {
        pickerGridEl.onclick = (e) => {
          const card = e.target.closest(".oc-picker-card");
          if (!card) return;
          const sid = card.dataset.pickSheet;
          if (!MASTER_SHEET_BY_ID[sid]) return;
          selectedSheetId = sid;
          refreshLauncherPicker(false);
        };
      }

      const sheetsSelect = document.getElementById("oc-cfg-sheets");
      if (sheetsSelect) {
        sheetsSelect.onchange = (e) => {
          selectedSheetCount = parseInt(e.target.value, 10);
          if (pickerSummaryEl) {
            pickerSummaryEl.textContent = `選択中: ${formatSelectedSummary()}`;
          }
        };
      }

      const useAdoptedChk = document.getElementById("oc-use-adopted-sheets");
      const intraMapBtn = document.getElementById("oc-start-intra-mapping");
      const intraMonBtn = document.getElementById("oc-start-intra-monitoring");
      if (useAdoptedChk) {
        useAdoptedChk.onchange = () => {
          if (intraMapBtn) {
            intraMapBtn.textContent = useAdoptedChk.checked
              ? `術中評価：マッピング用（採用済 ${adoptedSheets.length} 課題）`
              : "術中評価：マッピング用（上の設定を使用）";
          }
          if (intraMonBtn) {
            intraMonBtn.textContent = useAdoptedChk.checked
              ? `術中評価：モニタリング用（採用済 ${adoptedSheets.length} 課題）`
              : "術中評価：モニタリング用（上の設定を使用）";
          }
        };
      }

      document.getElementById("oc-launcher-back").onclick = () =>
        app.showTaskSelectorModal(patient);

      document.getElementById("oc-start-pre").onclick = () => {
        const cfg = readConfig();
        modal.classList.add("hidden");
        this.startSession(patient, "pre", cfg);
      };

      document.getElementById("oc-review-pre").onclick = async () => {
        if (lastPre) {
          this.openSessionReview(lastPre, app);
          return;
        }
        // 未実施の場合も全課題一覧・正答確認・術中採用設定を開ける
        const draftSession = {
          _isNewDraft: true,
          taskId: TASK_ID,
          taskName: TASK_NAME,
          patientId: patient.id,
          type: "pre",
          date: new Date().toISOString(),
          results: [],
          correctCount: 0,
          totalCount: 0,
          config: readConfig(),
          intraConfig: readConfig(),
          adoptedSheetIds: [],
          summary: aggregateTrials([]),
          trials: [],
        };
        this.openSessionReview(draftSession, app);
      };

      const launchIntra = (intraMode) => {
        const cfg = readConfig();
        const useAdopted =
          adoptedSheets.length > 0 && (!useAdoptedChk || useAdoptedChk.checked);
        if (!lastTestedPre && adoptedSheets.length === 0) {
          if (
            !confirm(
              "術前練習および採用設定のデータがありません。現在の設定のまま術中評価を開始しますか？",
            )
          ) {
            return;
          }
        }
        modal.classList.add("hidden");
        if (useAdopted) {
          const queue = adoptedSheets.map((s) => ({
            sheetId: s.id,
            shape: s.shape,
            presetId: s.presetId,
            gapSize: s.gapSize,
          }));
          this.startSession(
            patient,
            "intra",
            Object.assign({}, queue[0], { sheetCount: queue.length }),
            queue,
            intraMode,
          );
        } else {
          this.startSession(patient, "intra", cfg, null, intraMode);
        }
      };

      document.getElementById("oc-start-intra-mapping").onclick = () =>
        launchIntra("mapping");
      document.getElementById("oc-start-intra-monitoring").onclick = () =>
        launchIntra("monitoring");
    }

    getTrialConfigForIndex(trialIndex) {
      if (!this.session) return DEFAULT_CONFIG;
      if (
        Array.isArray(this.session.sheetQueue) &&
        this.session.sheetQueue.length > 0
      ) {
        const qItem =
          this.session.sheetQueue[trialIndex - 1] ||
          this.session.sheetQueue[this.session.sheetQueue.length - 1];
        return Object.assign({}, this.session.config, qItem);
      }
      return this.session.config;
    }

    startSession(patient, type, config, sheetQueue, intraMode = null) {
      this.cleanupTimers();

      const resolvedConfig = Object.assign({}, DEFAULT_CONFIG, config || {});
      const queue =
        Array.isArray(sheetQueue) && sheetQueue.length > 0 ? sheetQueue : null;
      if (queue) {
        resolvedConfig.sheetCount = queue.length;
      }

      const firstTrialCfg = queue
        ? Object.assign({}, resolvedConfig, queue[0])
        : resolvedConfig;

      this.session = {
        patientId: patient.id,
        type,
        intraMode: type === "intra" ? intraMode || "monitoring" : null,
        config: resolvedConfig,
        sheetQueue: queue,
        date: new Date().toISOString(),
        currentTrialIndex: 1,
        currentTrialConfig: firstTrialCfg,
        currentItems: generateTrialItems(firstTrialCfg, 1),
        actionHistory: [],
        cancelSeqCounter: 0,
        trialStartedAt: Date.now(),
        trials: [],
        awaitingNext: false,
      };

      this.app.setSessionActive(true);
      this.renderSession();
      this.startTimer();
    }

    cleanupTimers() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      if (this.delayTimeoutId) {
        clearTimeout(this.delayTimeoutId);
        this.delayTimeoutId = null;
      }
    }

    startTimer() {
      this.cleanupTimers();
      this.timerId = setInterval(() => {
        if (!this.session || this.session.awaitingNext) return;
        const el = document.getElementById("oc-timer-display");
        if (el) {
          el.textContent = formatDuration(
            Date.now() - this.session.trialStartedAt,
          );
        }
      }, 250);
    }

    toggleItem(itemIndex) {
      if (!this.session || this.session.awaitingNext) return;
      const item = this.session.currentItems[itemIndex];
      if (!item) return;

      this.session.actionHistory.push({
        itemIndex,
        prevCancelled: item.cancelled,
        prevCancelSeq: item.cancelSeq,
        prevCancelTimeMs: item.cancelTimeMs,
      });

      if (item.cancelled) {
        item.cancelled = false;
        item.cancelSeq = null;
        item.cancelTimeMs = null;
      } else {
        this.session.cancelSeqCounter++;
        item.cancelled = true;
        item.cancelSeq = this.session.cancelSeqCounter;
        item.cancelTimeMs = Math.max(0, Date.now() - this.session.trialStartedAt);
      }

      this.updateStimulusNode(itemIndex);
      this.updateControlsState();
    }

    undoLastAction() {
      if (!this.session || this.session.awaitingNext) return;
      const last = this.session.actionHistory.pop();
      if (!last) return;

      const item = this.session.currentItems[last.itemIndex];
      if (!item) return;

      item.cancelled = last.prevCancelled;
      item.cancelSeq = last.prevCancelSeq;
      item.cancelTimeMs = last.prevCancelTimeMs;

      this.updateStimulusNode(last.itemIndex);
      this.updateControlsState();
    }

    clearCurrentSheet() {
      if (!this.session || this.session.awaitingNext) return;
      const markedCount = this.session.currentItems.filter(
        (it) => it.cancelled,
      ).length;
      if (markedCount === 0) return;
      if (!confirm("このシートのマークをすべて消去しますか？")) return;

      this.session.currentItems.forEach((it, idx) => {
        it.cancelled = false;
        it.cancelSeq = null;
        it.cancelTimeMs = null;
        this.updateStimulusNode(idx);
      });
      this.session.actionHistory = [];
      this.updateControlsState();
    }

    updateStimulusNode(itemIndex) {
      const node = document.querySelector(
        `#oc-session-screen .oc-stimulus[data-index="${itemIndex}"]`,
      );
      if (!node) return;
      const item = this.session.currentItems[itemIndex];
      node.setAttribute(
        "class",
        item.cancelled ? "oc-stimulus oc-cancelled" : "oc-stimulus",
      );
      const bg = node.querySelector(".oc-stimulus-mark-bg");
      const line = node.querySelector(".oc-stimulus-mark-line");
      if (bg) bg.style.opacity = item.cancelled ? "1" : "0";
      if (line) line.style.opacity = item.cancelled ? "1" : "0";
    }

    updateControlsState() {
      if (!this.session) return;
      const markedCount = this.session.currentItems.filter(
        (it) => it.cancelled,
      ).length;
      const countEl = document.getElementById("oc-marked-count");
      if (countEl) {
        countEl.textContent = `選択: ${markedCount}`;
      }
      const undoBtn = document.getElementById("oc-undo-btn");
      if (undoBtn) {
        undoBtn.disabled = this.session.actionHistory.length === 0;
      }
    }

    commitCurrentTrial() {
      if (!this.session || !this.session.currentItems) return;
      const durationMs = Date.now() - this.session.trialStartedAt;
      const itemsCopy = this.session.currentItems.map((it) => Object.assign({}, it));
      const metrics = evaluateTrial(itemsCopy, durationMs);
      const tCfg = this.session.currentTrialConfig || this.session.config;

      this.session.trials.push({
        trialIndex: this.session.currentTrialIndex,
        sheetId: getSheetKey(tCfg.shape, tCfg.presetId, tCfg.gapSize),
        shape: tCfg.shape,
        presetId: tCfg.presetId,
        gapSize: tCfg.gapSize,
        items: itemsCopy,
        metrics,
      });
    }

    handleCompleteSheet() {
      if (!this.session) return;
      this.commitCurrentTrial();

      const targetSheets = this.session.config.sheetCount; // 0 = unlimited
      const completed = this.session.trials.length;
      const isLastPlanned = targetSheets > 0 && completed >= targetSheets;

      if (this.session.type === "pre") {
        if (isLastPlanned) {
          this.finishSession();
          return;
        }
        if (targetSheets === 0) {
          // Unlimited mode in pre: enter intermission so user can continue or finish
          this.session.awaitingNext = true;
          this.renderSession();
          return;
        }
        this.advanceToNextSheet();
      } else {
        // Intra mode: pause at intermission after each sheet (except when planned sheets finished)
        if (isLastPlanned) {
          this.finishSession();
          return;
        }
        this.session.awaitingNext = true;
        this.renderSession();
      }
    }

    advanceToNextSheet() {
      if (!this.session) return;
      this.session.currentTrialIndex++;
      const nextCfg = this.getTrialConfigForIndex(this.session.currentTrialIndex);
      this.session.currentTrialConfig = nextCfg;
      this.session.currentItems = generateTrialItems(
        nextCfg,
        this.session.currentTrialIndex,
      );
      this.session.actionHistory = [];
      this.session.cancelSeqCounter = 0;
      this.session.trialStartedAt = Date.now();
      this.session.awaitingNext = false;
      this.renderSession();
    }

    renderSession() {
      if (!this.session) return;

      let screen = document.getElementById("oc-session-screen");
      if (!screen) {
        screen = document.createElement("div");
        screen.id = "oc-session-screen";
        document.body.appendChild(screen);
      }

      const cfg = this.session.currentTrialConfig || this.session.config;
      const totalSheets = this.session.config.sheetCount;
      const progress =
        totalSheets > 0
          ? Math.min(100, (this.session.trials.length / totalSheets) * 100)
          : 0;

      const sheetLabel =
        totalSheets > 0
          ? `シート ${this.session.currentTrialIndex} / ${totalSheets}`
          : `シート ${this.session.currentTrialIndex}`;

      const sampleSvg = `<svg class="oc-sample-icon" viewBox="-36 -36 72 72">${buildShapeSvg(
        cfg.shape,
        "complete",
        24,
        cfg.gapSize,
      )}</svg>`;

      if (this.session.awaitingNext) {
        const delaySec = this.app.nextDelay || 0;
        screen.innerHTML = `
          <div class="oc-progress-bar" style="width: ${progress}%"></div>
          <div class="oc-session-header">
            <div class="oc-header-left">
              <div class="oc-header-kicker">OBJECT-CENTERED CANCELLATION</div>
              <div class="oc-header-meta">
                <span>${this.session.type === "pre" ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"} / ${escapeHtml(this.session.patientId)} / 完了 ${this.session.trials.length} シート</span>
              </div>
            </div>
            <div class="oc-header-right">
              <button class="btn btn-danger oc-abort-btn" id="oc-abort-btn">中断して保存</button>
            </div>
          </div>
          <div class="oc-intermission">
            <h2 class="oc-intermission-title">シート ${this.session.trials.length} が完了しました</h2>
            <p class="oc-intermission-sub">
              「次のシートへ」を押すと${delaySec > 0 ? ` ${delaySec.toFixed(1)} 秒待機後に` : ""}新しい配置で次シートを表示します。
            </p>
            <div class="oc-intermission-actions">
              <button class="btn btn-primary oc-next-sheet-btn" id="oc-next-sheet-btn">次のシートへ</button>
              <button class="btn btn-secondary" id="oc-end-session-btn">評価を終了して結果を保存</button>
            </div>
          </div>
        `;

        document.getElementById("oc-abort-btn").onclick = () => {
          if (confirm("ここまでの記録を保存して終了しますか？")) {
            this.finishSession();
          }
        };

        document.getElementById("oc-end-session-btn").onclick = () => {
          this.finishSession();
        };

        const nextBtn = document.getElementById("oc-next-sheet-btn");
        nextBtn.onclick = () => {
          nextBtn.disabled = true;
          const waitMs = Math.max(0, (this.app.nextDelay || 0) * 1000);
          if (waitMs > 0) {
            nextBtn.textContent = "待機中...";
          }
          this.delayTimeoutId = setTimeout(() => {
            this.delayTimeoutId = null;
            this.advanceToNextSheet();
          }, waitMs);
        };
        return;
      }

      const stimuliMarkup = this.session.currentItems
        .map((it, idx) => {
          const hitR = it.radius + 13;
          const markR = it.radius + 7;
          const slash = it.radius * 0.85;
          const shapeMarkup = buildShapeSvg(
            cfg.shape,
            it.stimulusType,
            it.radius,
            cfg.gapSize,
          );
          return `
            <g class="oc-stimulus ${it.cancelled ? "oc-cancelled" : ""}" data-index="${idx}" transform="translate(${it.x}, ${it.y})">
              <circle class="oc-stimulus-hitarea" cx="0" cy="0" r="${hitR.toFixed(1)}" />
              <circle class="oc-stimulus-mark-bg" cx="0" cy="0" r="${markR.toFixed(1)}" />
              ${shapeMarkup}
              <line class="oc-stimulus-mark-line" x1="${(-slash).toFixed(1)}" y1="${slash.toFixed(1)}" x2="${slash.toFixed(1)}" y2="${(-slash).toFixed(1)}" />
            </g>
          `;
        })
        .join("");

      const markedCount = this.session.currentItems.filter(
        (it) => it.cancelled,
      ).length;
      const elapsedText = formatDuration(
        Date.now() - this.session.trialStartedAt,
      );

      screen.innerHTML = `
        <div class="oc-progress-bar" style="width: ${progress}%"></div>
        <div class="oc-session-header">
          <div class="oc-header-left">
            <div class="oc-header-kicker">OBJECT-CENTERED CANCELLATION</div>
            <div class="oc-header-meta">
              <span>${this.session.type === "pre" ? "術前練習" : this.session.intraMode === "mapping" ? "術中評価（マッピング用）" : "術中評価（モニタリング用）"}</span>
              <span>/ ${escapeHtml(this.session.patientId)}</span>
              <span>/ ${sheetLabel}</span>
              <span class="oc-timer-badge" id="oc-timer-display">${elapsedText}</span>
            </div>
          </div>
          <div class="oc-header-instruction">
            ${sampleSvg}
            <span>欠けのない図形だけをすべてタップ</span>
          </div>
          <div class="oc-header-right">
            <button class="btn btn-danger oc-abort-btn" id="oc-abort-btn">中断</button>
          </div>
        </div>
        <div class="oc-board-stage">
          <svg class="oc-board-svg" id="oc-board-svg" viewBox="0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}" preserveAspectRatio="xMidYMid meet">
            ${stimuliMarkup}
          </svg>
        </div>
        <div class="oc-controls">
          <div class="oc-controls-left">
            <button class="btn btn-secondary oc-tool-btn" id="oc-undo-btn" ${this.session.actionHistory.length === 0 ? "disabled" : ""}>1つ戻す</button>
            <button class="btn btn-secondary oc-tool-btn" id="oc-clear-btn">全消去</button>
            <span class="oc-count-pill" id="oc-marked-count">選択: ${markedCount}</span>
          </div>
          <div class="oc-controls-right">
            <button class="btn btn-success oc-finish-btn" id="oc-complete-sheet-btn">
              ${totalSheets === 1 || (totalSheets > 0 && this.session.currentTrialIndex >= totalSheets) ? "完了" : "このシートを完了"}
            </button>
          </div>
        </div>
      `;

      const boardSvg = document.getElementById("oc-board-svg");
      const findStimulusIndexFromNode = (node) => {
        let cur = node;
        while (cur && cur !== boardSvg) {
          if (cur.getAttribute) {
            const cls = cur.getAttribute("class") || "";
            if (cls.indexOf("oc-stimulus") !== -1) {
              const raw = cur.getAttribute("data-index");
              if (raw !== null && raw !== "") {
                const parsed = parseInt(raw, 10);
                if (!Number.isNaN(parsed)) return parsed;
              }
            }
          }
          cur = cur.parentNode;
        }
        return -1;
      };

      const findStimulusIndexByPoint = (clientX, clientY) => {
        const rect = boardSvg.getBoundingClientRect();
        if (!rect.width || !rect.height) return -1;
        // Account for preserveAspectRatio="xMidYMid meet"
        const scale = Math.min(
          rect.width / BOARD_WIDTH,
          rect.height / BOARD_HEIGHT,
        );
        const offsetX = rect.left + (rect.width - BOARD_WIDTH * scale) / 2;
        const offsetY = rect.top + (rect.height - BOARD_HEIGHT * scale) / 2;
        const svgX = (clientX - offsetX) / scale;
        const svgY = (clientY - offsetY) / scale;

        let bestIdx = -1;
        let bestDistSq = Infinity;
        const items = this.session ? this.session.currentItems : [];
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const hitR = (it.radius || 27) + 18;
          const dx = svgX - it.x;
          const dy = svgY - it.y;
          const distSq = dx * dx + dy * dy;
          if (distSq <= hitR * hitR && distSq < bestDistSq) {
            bestDistSq = distSq;
            bestIdx = i;
          }
        }
        return bestIdx;
      };

      let lastBoardTouchAt = 0;

      const handleBoardTap = (targetNode, clientX, clientY) => {
        let idx = findStimulusIndexFromNode(targetNode);
        if (idx < 0 && typeof clientX === "number" && typeof clientY === "number") {
          idx = findStimulusIndexByPoint(clientX, clientY);
        }
        if (idx >= 0) {
          this.toggleItem(idx);
          return true;
        }
        return false;
      };

      boardSvg.addEventListener(
        "touchstart",
        (e) => {
          const touch = e.changedTouches && e.changedTouches[0];
          if (!touch) return;
          const hitEl =
            document.elementFromPoint(touch.clientX, touch.clientY) || e.target;
          if (handleBoardTap(hitEl, touch.clientX, touch.clientY)) {
            lastBoardTouchAt = Date.now();
            e.preventDefault();
          }
        },
        { passive: false },
      );

      boardSvg.addEventListener("mousedown", (e) => {
        if (Date.now() - lastBoardTouchAt < 600) return;
        if (handleBoardTap(e.target, e.clientX, e.clientY)) {
          e.preventDefault();
        }
      });

      document.getElementById("oc-undo-btn").onclick = () =>
        this.undoLastAction();
      document.getElementById("oc-clear-btn").onclick = () =>
        this.clearCurrentSheet();
      document.getElementById("oc-complete-sheet-btn").onclick = () =>
        this.handleCompleteSheet();

      document.getElementById("oc-abort-btn").onclick = () => {
        if (confirm("中断しますか？ここまでの記録は保存されます。")) {
          if (!this.session.awaitingNext) {
            this.commitCurrentTrial();
          }
          this.finishSession();
        }
      };
    }

    async finishSession() {
      if (!this.session) return;
      this.cleanupTimers();

      const trials = this.session.trials;
      const summary = aggregateTrials(trials);

      // Build flat results array compatible with app.js CSV export (r.name, r.result)
      const flatResults = [];
      trials.forEach((trial) => {
        (trial.items || []).forEach((it) => {
          const typeLabel =
            it.stimulusType === "complete"
              ? "Complete"
              : it.stimulusType === "left_gap"
                ? "LeftGap"
                : "RightGap";
          const sideLabel = it.side === "left" ? "L" : "R";
          flatResults.push({
            id: it.id,
            name: `S${trial.trialIndex}_${typeLabel}_${sideLabel}_x${Math.round(it.x)}_y${Math.round(it.y)}`,
            result: it.result || classifyItemResult(it),
            trialIndex: trial.trialIndex,
            stimulusType: it.stimulusType,
            side: it.side,
            x: it.x,
            y: it.y,
            cancelled: it.cancelled,
            cancelOrder: it.cancelOrder,
            cancelTimeMs: it.cancelTimeMs,
          });
        });
      });

      const sessionData = {
        taskId: TASK_ID,
        taskName: TASK_NAME,
        patientId: this.session.patientId,
        type: this.session.type,
        intraMode: this.session.intraMode || null,
        date: this.session.date,
        results: flatResults,
        correctCount: summary.totalHits,
        totalCount: summary.totalTargets,
        config: Object.assign({}, this.session.config),
        summary,
        trials,
      };

      if (this.session.type === "pre") {
        sessionData.intraConfig = Object.assign({}, this.session.config);
        const testedSheetIds = Array.from(
          new Set(
            trials
              .map(
                (t) =>
                  t.sheetId || getSheetKey(t.shape, t.presetId, t.gapSize),
              )
              .filter((sid) => Boolean(MASTER_SHEET_BY_ID[sid])),
          ),
        );
        sessionData.adoptedSheetIds = testedSheetIds;
      }

      const id = await this.app.db.put("sessions", sessionData);
      sessionData.sessionId = id;

      const screen = document.getElementById("oc-session-screen");
      if (screen) screen.remove();

      this.session = null;
      this.app.setSessionActive(false);

      // 練習・術中ともに終了後はデフォルトで結果画面を直接表示する
      this.openSessionReview(sessionData, this.app, { expandResults: true });
    }

    buildReplaySvg(trial, showPath) {
      const items = trial.items || [];
      const shapeId = trial.shape || "circle";
      const gapSize = trial.gapSize || "standard";

      let pathSvg = "";
      if (showPath) {
        const ordered = items
          .filter((it) => it.cancelled && it.cancelOrder !== null)
          .sort((a, b) => a.cancelOrder - b.cancelOrder);

        if (ordered.length >= 2) {
          const points = ordered.map((it) => `${it.x},${it.y}`).join(" ");
          pathSvg += `<polyline points="${points}" fill="none" stroke="#007aff" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.55" />`;
        }
        if (ordered.length >= 1) {
          const first = ordered[0];
          pathSvg += `<circle cx="${first.x}" cy="${first.y}" r="${(first.radius || 27) + 12}" fill="none" stroke="#007aff" stroke-width="2.5" stroke-dasharray="4 3" opacity="0.7" />`;
        }
      }

      const itemsSvg = items
        .map((it) => {
          const r = it.radius || 27;
          const res = it.result || classifyItemResult(it);

          let ringColor = "transparent";
          let fillBg = "transparent";
          let strokeColor = "#8e8e93";
          let strokeWidth = 3.5;
          let dash = "";

          if (res === "hit") {
            ringColor = "#34c759";
            fillBg = "rgba(52, 199, 89, 0.14)";
            strokeColor = "#1b5e20";
            strokeWidth = 4.2;
          } else if (res === "miss") {
            ringColor = "#ff9500";
            fillBg = "rgba(255, 149, 0, 0.14)";
            strokeColor = "#e65100";
            strokeWidth = 4.2;
            dash = 'stroke-dasharray="5 3"';
          } else if (res === "false_positive_left_gap") {
            ringColor = "#ff3b30";
            fillBg = "rgba(255, 59, 48, 0.16)";
            strokeColor = "#b71c1c";
            strokeWidth = 4.2;
          } else if (res === "false_positive_right_gap") {
            ringColor = "#af52de";
            fillBg = "rgba(175, 82, 222, 0.16)";
            strokeColor = "#6a1b9a";
            strokeWidth = 4.2;
          } else {
            // correct_rejection
            strokeColor = "#b0b0b8";
            strokeWidth = 3;
          }

          const shapeMarkup = buildShapeSvg(shapeId, it.stimulusType, r, gapSize).replace(
            'class="oc-stimulus-shape"',
            `fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="butt" stroke-linejoin="round"`,
          );

          const orderBadge =
            showPath && it.cancelled && it.cancelOrder !== null
              ? `
                <circle cx="${(r * 0.78).toFixed(1)}" cy="${(-r * 0.78).toFixed(1)}" r="11" fill="${res === "hit" ? "#2e7d32" : res === "false_positive_left_gap" ? "#c62828" : "#6a1b9a"}" />
                <text x="${(r * 0.78).toFixed(1)}" y="${(-r * 0.78 + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold" fill="#ffffff">${it.cancelOrder}</text>
              `
              : "";

          const slashSvg = it.cancelled
            ? `<line x1="${(-r * 0.65).toFixed(1)}" y1="${(r * 0.65).toFixed(1)}" x2="${(r * 0.65).toFixed(1)}" y2="${(-r * 0.65).toFixed(1)}" stroke="${ringColor}" stroke-width="3.5" stroke-linecap="round" opacity="0.85" />`
            : "";

          return `
            <g transform="translate(${it.x}, ${it.y})">
              ${ringColor !== "transparent" ? `<circle cx="0" cy="0" r="${(r + 7).toFixed(1)}" fill="${fillBg}" stroke="${ringColor}" stroke-width="2.5" ${dash} />` : ""}
              ${shapeMarkup}
              ${slashSvg}
              ${orderBadge}
            </g>
          `;
        })
        .join("");

      return `
        <svg class="oc-replay-svg" viewBox="0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}" preserveAspectRatio="xMidYMid meet">
          <rect x="0" y="0" width="${BOARD_WIDTH}" height="${BOARD_HEIGHT}" fill="#ffffff" />
          <line x1="${BOARD_WIDTH / 2}" y1="12" x2="${BOARD_WIDTH / 2}" y2="${BOARD_HEIGHT - 12}" stroke="#d1d1d6" stroke-width="2" stroke-dasharray="6 6" />
          <text x="20" y="24" font-size="13" font-weight="bold" fill="#8e8e93">左半空間 (Left)</text>
          <text x="${BOARD_WIDTH - 20}" y="24" text-anchor="end" font-size="13" font-weight="bold" fill="#8e8e93">右半空間 (Right)</text>
          ${pathSvg}
          ${itemsSvg}
        </svg>
      `;
    }

    buildCatalogPreviewSvg(sheet, highlightTargets) {
      const items = generateTrialItems(
        {
          shape: sheet.shape,
          presetId: sheet.presetId,
          gapSize: sheet.gapSize,
        },
        1,
        createSeededRng(sheet.seed),
      );

      const itemsSvg = items
        .map((it) => {
          const r = it.radius;
          let ringMarkup = "";
          let strokeColor = "#1c1c1e";
          let strokeWidth = 4.2;

          if (highlightTargets) {
            if (it.stimulusType === "complete") {
              ringMarkup = `<circle cx="0" cy="0" r="${(r + 7).toFixed(1)}" fill="rgba(52, 199, 89, 0.16)" stroke="#34c759" stroke-width="3" />`;
              strokeColor = "#1b5e20";
              strokeWidth = 4.6;
            } else if (it.stimulusType === "left_gap") {
              strokeColor = "#c62828";
              strokeWidth = 3.6;
            } else {
              strokeColor = "#6a1b9a";
              strokeWidth = 3.6;
            }
          }

          const shapeMarkup = buildShapeSvg(
            sheet.shape,
            it.stimulusType,
            r,
            sheet.gapSize,
          ).replace(
            'class="oc-stimulus-shape"',
            `fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="butt" stroke-linejoin="round"`,
          );

          return `<g transform="translate(${it.x}, ${it.y})">${ringMarkup}${shapeMarkup}</g>`;
        })
        .join("");

      return `
        <svg class="oc-replay-svg" viewBox="0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}" preserveAspectRatio="xMidYMid meet">
          <rect x="0" y="0" width="${BOARD_WIDTH}" height="${BOARD_HEIGHT}" fill="#ffffff" />
          <line x1="${BOARD_WIDTH / 2}" y1="14" x2="${BOARD_WIDTH / 2}" y2="${BOARD_HEIGHT - 14}" stroke="#e5e5ea" stroke-width="2" stroke-dasharray="6 6" />
          ${itemsSvg}
        </svg>
      `;
    }

    openSheetZoomPreview(sheet, initialHighlight) {
      const existing = document.getElementById("oc-zoom-overlay");
      if (existing) existing.remove();

      let highlight = initialHighlight !== false;
      const overlay = document.createElement("div");
      overlay.id = "oc-zoom-overlay";
      overlay.className = "oc-zoom-overlay";

      const renderZoom = () => {
        overlay.innerHTML = `
          <div class="oc-zoom-dialog">
            <div class="oc-zoom-header">
              <h3>${escapeHtml(sheet.title)}（${escapeHtml(sheet.gapLabel)}）</h3>
              <button type="button" class="btn btn-secondary oc-tool-btn" id="oc-zoom-close">閉じる</button>
            </div>
            <div class="oc-replay-toolbar">
              <span style="font-size:13px; color:var(--text-muted);">
                完全（標的）: ${sheet.targetCount}個 ／ 左欠損: ${sheet.targetCount}個 ／ 右欠損: ${sheet.targetCount}個（左右半空間均等配置）
              </span>
              <label class="oc-toggle-label">
                <input type="checkbox" id="oc-zoom-highlight" ${highlight ? "checked" : ""} />
                正答（標的）をハイライト表示
              </label>
            </div>
            <div class="oc-replay-svg-wrap">
              ${this.buildCatalogPreviewSvg(sheet, highlight)}
            </div>
            ${
              highlight
                ? `
              <div class="oc-legend">
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#34c759;"></span>完全な図形（正答・標的）</span>
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#c62828;"></span>左側欠損（妨害刺激）</span>
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#6a1b9a;"></span>右側欠損（妨害刺激）</span>
              </div>
            `
                : ""
            }
          </div>
        `;

        document.getElementById("oc-zoom-close").onclick = () =>
          overlay.remove();
        document.getElementById("oc-zoom-highlight").onchange = (e) => {
          highlight = e.target.checked;
          renderZoom();
        };
      };

      overlay.onclick = (e) => {
        if (e.target === overlay) overlay.remove();
      };

      document.body.appendChild(overlay);
      renderZoom();
    }

    async openSessionReview(sessionData, app, options = {}) {
      this.app = app;
      const expandResults = Boolean(options && options.expandResults);
      const modal = document.getElementById("modal-container");
      modal.classList.remove("hidden");

      const isIntra = sessionData.type === "intra";
      const trials = sessionData.trials || [];
      const summary = sessionData.summary || aggregateTrials(trials);
      const cfg = Object.assign({}, DEFAULT_CONFIG, sessionData.config || {});

      // Collect latest tested metrics per master sheet across patient's pre sessions
      const testedBySheetId = {};
      if (!isIntra) {
        const allPreSessions = await this.getPatientPreSessions(
          sessionData.patientId,
          app,
        );
        // Process oldest -> newest so latest overwrites older results
        const orderedSessions = allPreSessions.slice().reverse();
        if (sessionData._isNewDraft || !sessionData.sessionId) {
          orderedSessions.push(sessionData);
        }
        orderedSessions.forEach((sess) => {
          (sess.trials || []).forEach((tr) => {
            const sid =
              tr.sheetId || getSheetKey(tr.shape, tr.presetId, tr.gapSize);
            if (!sid || !tr.metrics) return;
            const m = tr.metrics;
            const hitRate =
              m.totalTargets > 0
                ? Math.round((m.hits / m.totalTargets) * 100)
                : 0;
            testedBySheetId[sid] = {
              hitRate,
              hits: m.hits,
              totalTargets: m.totalTargets,
              spaceAsymmetry: m.spaceAsymmetry,
              objectAsymmetry: m.objectAsymmetry,
              leftGapFp: m.leftGapFp,
              date: sess.date,
            };
          });
        });
      }

      // Initialize selected sheet IDs for intra-op adoption
      const selectedSet = new Set();
      if (!isIntra) {
        if (Array.isArray(sessionData.adoptedSheetIds)) {
          sessionData.adoptedSheetIds.forEach((id) => {
            if (MASTER_SHEET_BY_ID[id]) selectedSet.add(id);
          });
        } else {
          // Legacy pre session without adoptedSheetIds: default to tested sheets
          trials.forEach((tr) => {
            const sid =
              tr.sheetId || getSheetKey(tr.shape, tr.presetId, tr.gapSize);
            if (MASTER_SHEET_BY_ID[sid]) selectedSet.add(sid);
          });
          if (selectedSet.size === 0) {
            const fallbackId = getSheetKey(
              cfg.shape,
              cfg.presetId,
              cfg.gapSize,
            );
            if (MASTER_SHEET_BY_ID[fallbackId]) selectedSet.add(fallbackId);
          }
        }
      }

      const egoBadge = getEgocentricBadge(summary);
      const alloBadge = getAllocentricBadge(summary);
      const avgPerHit =
        summary.totalHits > 0
          ? `${(summary.totalDurationMs / 1000 / summary.totalHits).toFixed(2)} 秒/標的`
          : "--";

      let activeTrialIdx = 0;
      let showPath = true;
      let activeShapeFilter = "all";
      let highlightCatalogTargets = true;

      const breakdownRows = trials
        .map((t) => {
          const m = t.metrics;
          const shapeLabel = (SHAPES[t.shape] && SHAPES[t.shape].label) || t.shape;
          return `
            <tr>
              <td>シート ${t.trialIndex} (${escapeHtml(shapeLabel)})</td>
              <td>${m.hits}/${m.totalTargets}</td>
              <td>${m.leftHits} / ${m.rightHits}</td>
              <td>${m.leftMisses} / ${m.rightMisses}</td>
              <td>${formatSigned(m.spaceAsymmetry, 0)}</td>
              <td>${formatSigned(m.coc, 2)}</td>
              <td>${m.leftGapFp} (左${m.leftGapFpInLeftSpace}/右${m.leftGapFpInRightSpace})</td>
              <td>${m.rightGapFp}</td>
              <td>${formatSigned(m.objectAsymmetry, 0)}</td>
              <td>${formatSeconds(m.durationMs)}</td>
            </tr>
          `;
        })
        .join("");

      const buildCatalogCardsHtml = () => {
        const filtered = MASTER_SHEETS.filter(
          (sheet) =>
            activeShapeFilter === "all" || sheet.shape === activeShapeFilter,
        );
        return filtered
          .map((sheet) => {
            const isSelected = selectedSet.has(sheet.id);
            const tested = testedBySheetId[sheet.id];
            let statusHtml = `<span class="oc-status-tag oc-status-untested">— 未実施</span>`;
            let resultMeta = "術前未実施（プレビュー確認・手動採用可）";

            if (tested) {
              const hasConcern =
                tested.hitRate < 80 ||
                Math.abs(tested.spaceAsymmetry) >= 2 ||
                Math.abs(tested.objectAsymmetry) >= 1;
              statusHtml = `<span class="oc-status-tag ${hasConcern ? "oc-status-tested-warn" : "oc-status-tested"}">○ 実施済 ${tested.hitRate}% (${tested.hits}/${tested.totalTargets})</span>`;
              resultMeta = `空間非対称: ${formatSigned(tested.spaceAsymmetry, 0)} ／ 物体非対称: ${formatSigned(tested.objectAsymmetry, 0)} (L欠損FP:${tested.leftGapFp})`;
            }

            return `
              <div class="oc-catalog-card ${isSelected ? "oc-selected" : "oc-unselected"}" data-sheet-id="${sheet.id}">
                <div class="oc-catalog-card-top">
                  ${statusHtml}
                  <button type="button" class="oc-preview-zoom-btn" data-zoom-sheet="${sheet.id}">拡大確認</button>
                </div>
                <div class="oc-catalog-thumb">
                  ${this.buildCatalogPreviewSvg(sheet, highlightCatalogTargets)}
                </div>
                <div class="oc-catalog-card-title">${escapeHtml(sheet.title)}</div>
                <div class="oc-catalog-card-meta">
                  ${escapeHtml(sheet.gapLabel)}<br>
                  ${escapeHtml(resultMeta)}
                </div>
                <button type="button" class="oc-catalog-toggle-btn">
                  ${isSelected ? "術中採用中" : "不採用"}
                </button>
              </div>
            `;
          })
          .join("");
      };

      const renderReviewModal = (preserveCatalogScrollTop) => {
        const testedSectionHtml =
          trials.length > 0
            ? `
            <div class="oc-summary-cards">
              <div class="oc-metric-card">
                <div class="oc-metric-label">正抹消率 (Hit Rate)</div>
                <div class="oc-metric-value">${summary.hitRate}%</div>
                <div class="oc-metric-sub">
                  正抹消 ${summary.totalHits} / ${summary.totalTargets}<br>
                  見落とし: 左 ${summary.leftMisses} ・ 右 ${summary.rightMisses}
                </div>
              </div>

              <div class="oc-metric-card">
                <div class="oc-metric-label">自己中心無視 (Space / CoC)</div>
                <div class="oc-metric-value">${formatSigned(summary.spaceAsymmetry, 0)} / ${formatSigned(summary.coc, 2)}</div>
                <div class="oc-metric-sub">
                  空間非対称 (右正答−左正答)<br>
                  正値＝左空間無視傾向
                </div>
                <span class="oc-flag-badge ${egoBadge.cls}">${egoBadge.text}</span>
              </div>

              <div class="oc-metric-card">
                <div class="oc-metric-label">物体中心無視 (Object Asym)</div>
                <div class="oc-metric-value">${formatSigned(summary.objectAsymmetry, 0)}</div>
                <div class="oc-metric-sub">
                  左欠損FP: ${summary.leftGapFp} (画面左${summary.leftGapFpInLeftSpace} / 右${summary.leftGapFpInRightSpace})<br>
                  右欠損FP: ${summary.rightGapFp}
                </div>
                <span class="oc-flag-badge ${alloBadge.cls}">${alloBadge.text}</span>
              </div>

              <div class="oc-metric-card">
                <div class="oc-metric-label">所要時間</div>
                <div class="oc-metric-value">${formatSeconds(summary.totalDurationMs)}</div>
                <div class="oc-metric-sub">
                  シート数: ${trials.length}<br>
                  平均速度: ${avgPerHit}
                </div>
              </div>
            </div>

            <div class="oc-replay-section">
              <div class="oc-replay-toolbar">
                <div class="oc-trial-tabs" id="oc-trial-tabs">
                  ${trials
                    .map(
                      (t, i) =>
                        `<button type="button" class="oc-trial-tab ${i === activeTrialIdx ? "oc-active" : ""}" data-trial-idx="${i}">シート ${t.trialIndex}</button>`,
                    )
                    .join("")}
                </div>
                <label class="oc-toggle-label">
                  <input type="checkbox" id="oc-toggle-path" ${showPath ? "checked" : ""} />
                  探索順序・軌跡を表示
                </label>
              </div>
              <div class="oc-replay-svg-wrap" id="oc-replay-svg-wrap">
                ${this.buildReplaySvg(trials[activeTrialIdx] || trials[0], showPath)}
              </div>
              <div class="oc-legend">
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#34c759;"></span>正抹消 (Hit)</span>
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#ff9500;"></span>見落とし (Miss)</span>
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#ff3b30;"></span>左欠損 誤抹消 (左物体中心無視)</span>
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#af52de;"></span>右欠損 誤抹消 (右物体中心無視)</span>
                <span class="oc-legend-item"><span class="oc-legend-dot" style="background:#b0b0b8;"></span>正棄却</span>
              </div>
            </div>

            <div class="oc-table-wrap">
              <table class="oc-table">
                <thead>
                  <tr>
                    <th>シート</th>
                    <th>正抹消</th>
                    <th>左/右 正答</th>
                    <th>左/右 見落</th>
                    <th>空間非対称</th>
                    <th>CoC</th>
                    <th>左欠損FP (空間別)</th>
                    <th>右欠損FP</th>
                    <th>物体非対称</th>
                    <th>時間</th>
                  </tr>
                </thead>
                <tbody>
                  ${breakdownRows}
                </tbody>
              </table>
            </div>
          `
            : isIntra
              ? "<p>シート詳細データがありません。</p>"
              : "";

        const testedIdsCount = Object.keys(testedBySheetId).length;
        const catalogSectionHtml = !isIntra
          ? `
            <div class="oc-catalog-section">
              <div class="oc-catalog-header">
                <h3>全課題一覧 / 術中採用設定（全${MASTER_SHEETS.length}課題）</h3>
                <span class="oc-catalog-counter" id="oc-catalog-counter">術中採用中: ${selectedSet.size} / ${MASTER_SHEETS.length} 課題</span>
              </div>
              <p class="oc-catalog-desc">
                ${
                  trials.length === 0
                    ? `術前練習は未実施ですが、全${MASTER_SHEETS.length}種類の課題配置・正答（緑枠＝完全な図形）を事前確認し、術中評価で採用する課題を選択できます。`
                    : `術前練習の実施結果とあわせて、未実施を含む全${MASTER_SHEETS.length}種類の課題を確認し、術中評価で採用する課題を選択できます。`
                }
                カードをクリックして採用／不採用を切り替え、「拡大確認」で原寸プレビューを確認できます。
              </p>

              <div class="oc-catalog-toolbar">
                <div class="oc-filter-tabs" id="oc-shape-filters">
                  <button type="button" class="oc-filter-tab ${activeShapeFilter === "all" ? "oc-active" : ""}" data-shape-filter="all">すべて (${MASTER_SHEETS.length})</button>
                  ${Object.values(SHAPES)
                    .map((s) => {
                      const cnt = MASTER_SHEETS.filter(
                        (sh) => sh.shape === s.id,
                      ).length;
                      return `<button type="button" class="oc-filter-tab ${activeShapeFilter === s.id ? "oc-active" : ""}" data-shape-filter="${s.id}">${escapeHtml(s.label)} (${cnt})</button>`;
                    })
                    .join("")}
                </div>
                <label class="oc-toggle-label">
                  <input type="checkbox" id="oc-catalog-highlight" ${highlightCatalogTargets ? "checked" : ""} />
                  正答（標的）をハイライト表示
                </label>
              </div>

              <div class="oc-catalog-toolbar">
                <div class="oc-bulk-actions">
                  ${
                    testedIdsCount > 0
                      ? `<button type="button" class="oc-bulk-btn" id="oc-bulk-tested">実施済のみ採用 (${testedIdsCount})</button>`
                      : ""
                  }
                  <button type="button" class="oc-bulk-btn" id="oc-bulk-quick">術中クイック(18個)を採用</button>
                  <button type="button" class="oc-bulk-btn" id="oc-bulk-all">表示中を全採用</button>
                  <button type="button" class="oc-bulk-btn" id="oc-bulk-none">表示中を全解除</button>
                </div>
              </div>

              <div class="oc-catalog-grid" id="oc-catalog-grid">
                ${buildCatalogCardsHtml()}
              </div>
            </div>
          `
          : "";

        const testedBlockHtml =
          trials.length > 0 && !isIntra && !expandResults
            ? `
            <details class="oc-past-result-details" style="margin: 8px 0 14px; border: 1px solid #d1d1d6; border-radius: 10px; background: #f8f9fb; padding: 8px 12px;">
              <summary style="cursor: pointer; font-size: 13px; font-weight: 700; color: var(--text-main); list-style: none; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
                <span>前回の術前結果: 正抹消率 ${summary.hitRate}% (${summary.totalHits}/${summary.totalTargets}) ／ 空間非対称 ${formatSigned(summary.spaceAsymmetry, 0)} ／ 物体非対称 ${formatSigned(summary.objectAsymmetry, 0)}</span>
                <span style="font-size: 12px; color: var(--primary); font-weight: 600;">詳細マップを開閉 ▾</span>
              </summary>
              <div style="margin-top: 12px;">
                ${testedSectionHtml}
              </div>
            </details>
          `
            : testedSectionHtml;

        const reviewHeading = isIntra
          ? sessionData.intraMode === "mapping"
            ? "術中評価（マッピング用）結果"
            : sessionData.intraMode === "monitoring"
              ? "術中評価（モニタリング用）結果"
              : "術中評価結果確認"
          : expandResults
            ? "術前練習結果 / 術中採用設定"
            : "正答確認・術中採用設定（全課題一覧）";

        const noteFieldHtml =
          trials.length > 0
            ? `
            <div class="form-group" style="margin: 10px 0 12px;">
              <label for="oc-review-note">備考（摘出部位・刺激部位・所見メモ）</label>
              <input type="text" id="oc-review-note" value="${escapeHtml(sessionData.note || "")}" placeholder="例: 右頭頂葉摘出中、左見落とし増加など">
            </div>
          `
            : "";

        modal.innerHTML = `
          <div class="modal-content oc-modal-review">
            <h2>${reviewHeading} (${TASK_NAME})</h2>
            <div class="oc-review-header-meta">
              <span>被験者: <strong>${escapeHtml(sessionData.patientId)}</strong></span>
              ${
                trials.length > 0
                  ? `<span>日時: ${new Date(sessionData.date).toLocaleString()}</span>`
                  : `<span>術前練習: 未実施（全課題プレビュー表示中）</span>`
              }
              ${
                trials.length > 0
                  ? `<span>実施シート数: ${trials.length}</span>`
                  : ""
              }
            </div>

            ${noteFieldHtml}
            ${testedBlockHtml}
            ${catalogSectionHtml}

            <div class="modal-actions">
              <button type="button" class="btn btn-primary" id="oc-review-save">
                ${isIntra ? "保存して閉じる" : "設定を保存して終了"}
              </button>
            </div>
          </div>
        `;

        // Restore catalog scroll position if provided
        const catalogGrid = document.getElementById("oc-catalog-grid");
        if (catalogGrid && preserveCatalogScrollTop > 0) {
          catalogGrid.scrollTop = preserveCatalogScrollTop;
        }

        // Bind tested replay controls
        const updateReplay = () => {
          const wrap = document.getElementById("oc-replay-svg-wrap");
          if (wrap && trials[activeTrialIdx]) {
            wrap.innerHTML = this.buildReplaySvg(
              trials[activeTrialIdx],
              showPath,
            );
          }
        };

        const tabsEl = document.getElementById("oc-trial-tabs");
        if (tabsEl) {
          tabsEl.onclick = (e) => {
            const btn = e.target.closest(".oc-trial-tab");
            if (!btn) return;
            activeTrialIdx = parseInt(btn.dataset.trialIdx, 10);
            tabsEl.querySelectorAll(".oc-trial-tab").forEach((b) => {
              b.classList.toggle(
                "oc-active",
                parseInt(b.dataset.trialIdx, 10) === activeTrialIdx,
              );
            });
            updateReplay();
          };
        }

        const pathToggle = document.getElementById("oc-toggle-path");
        if (pathToggle) {
          pathToggle.onchange = (e) => {
            showPath = e.target.checked;
            updateReplay();
          };
        }

        // Bind catalog controls (Pre / All tasks list)
        // Update only catalog sub-elements in place so modal scroll position never jumps to top
        if (!isIntra) {
          const refreshCatalogUi = (preserveGridScroll = true) => {
            const modalEl = modal.querySelector(".oc-modal-review");
            const prevModalScroll = modalEl ? modalEl.scrollTop : 0;
            const prevGridScroll = catalogGrid ? catalogGrid.scrollTop : 0;

            const filtersWrap = document.getElementById("oc-shape-filters");
            if (filtersWrap) {
              filtersWrap.querySelectorAll(".oc-filter-tab").forEach((b) => {
                b.classList.toggle(
                  "oc-active",
                  b.dataset.shapeFilter === activeShapeFilter,
                );
              });
            }

            if (catalogGrid) {
              catalogGrid.innerHTML = buildCatalogCardsHtml();
              catalogGrid.scrollTop = preserveGridScroll ? prevGridScroll : 0;
            }

            const counter = document.getElementById("oc-catalog-counter");
            if (counter) {
              counter.textContent = `術中採用中: ${selectedSet.size} / ${MASTER_SHEETS.length} 課題`;
            }

            if (modalEl) {
              modalEl.scrollTop = prevModalScroll;
            }
          };

          const filtersEl = document.getElementById("oc-shape-filters");
          if (filtersEl) {
            filtersEl.onclick = (e) => {
              const btn = e.target.closest(".oc-filter-tab");
              if (!btn) return;
              activeShapeFilter = btn.dataset.shapeFilter;
              refreshCatalogUi(false);
            };
          }

          const hlToggle = document.getElementById("oc-catalog-highlight");
          if (hlToggle) {
            hlToggle.onchange = (e) => {
              highlightCatalogTargets = e.target.checked;
              refreshCatalogUi(true);
            };
          }

          if (catalogGrid) {
            catalogGrid.onclick = (e) => {
              const zoomBtn = e.target.closest(".oc-preview-zoom-btn");
              if (zoomBtn) {
                e.stopPropagation();
                const sheet = MASTER_SHEET_BY_ID[zoomBtn.dataset.zoomSheet];
                if (sheet) {
                  this.openSheetZoomPreview(sheet, highlightCatalogTargets);
                }
                return;
              }
              const card = e.target.closest(".oc-catalog-card");
              if (!card) return;
              const sid = card.dataset.sheetId;
              if (!MASTER_SHEET_BY_ID[sid]) return;
              if (selectedSet.has(sid)) {
                selectedSet.delete(sid);
              } else {
                selectedSet.add(sid);
              }
              refreshCatalogUi(true);
            };
          }

          const bulkTestedBtn = document.getElementById("oc-bulk-tested");
          if (bulkTestedBtn) {
            bulkTestedBtn.onclick = () => {
              selectedSet.clear();
              Object.keys(testedBySheetId).forEach((sid) => {
                if (MASTER_SHEET_BY_ID[sid]) selectedSet.add(sid);
              });
              refreshCatalogUi(true);
            };
          }

          const bulkQuickBtn = document.getElementById("oc-bulk-quick");
          if (bulkQuickBtn) {
            bulkQuickBtn.onclick = () => {
              MASTER_SHEETS.forEach((sh) => {
                if (
                  (activeShapeFilter === "all" ||
                    sh.shape === activeShapeFilter) &&
                  sh.presetId === "quick18" &&
                  sh.gapSize === "standard"
                ) {
                  selectedSet.add(sh.id);
                }
              });
              refreshCatalogUi(true);
            };
          }

          const bulkAllBtn = document.getElementById("oc-bulk-all");
          if (bulkAllBtn) {
            bulkAllBtn.onclick = () => {
              MASTER_SHEETS.forEach((sh) => {
                if (
                  activeShapeFilter === "all" ||
                  sh.shape === activeShapeFilter
                ) {
                  selectedSet.add(sh.id);
                }
              });
              refreshCatalogUi(true);
            };
          }

          const bulkNoneBtn = document.getElementById("oc-bulk-none");
          if (bulkNoneBtn) {
            bulkNoneBtn.onclick = () => {
              MASTER_SHEETS.forEach((sh) => {
                if (
                  activeShapeFilter === "all" ||
                  sh.shape === activeShapeFilter
                ) {
                  selectedSet.delete(sh.id);
                }
              });
              refreshCatalogUi(true);
            };
          }
        }

        document.getElementById("oc-review-save").onclick = async () => {
          const noteInput = document.getElementById("oc-review-note");
          const updatedNote = noteInput ? noteInput.value.trim() : sessionData.note || "";

          if (!isIntra) {
            const orderedAdoptedIds = MASTER_SHEETS.filter((sh) =>
              selectedSet.has(sh.id),
            ).map((sh) => sh.id);

            const isNewDraft = Boolean(sessionData._isNewDraft);
            const hasTrials = trials.length > 0;
            if (!(isNewDraft && !hasTrials && orderedAdoptedIds.length === 0)) {
              const cleanSession = Object.assign({}, sessionData);
              delete cleanSession._isNewDraft;
              cleanSession.note = updatedNote;
              cleanSession.adoptedSheetIds = orderedAdoptedIds;
              if (orderedAdoptedIds.length > 0) {
                const firstSheet = MASTER_SHEET_BY_ID[orderedAdoptedIds[0]];
                cleanSession.intraConfig = {
                  shape: firstSheet.shape,
                  presetId: firstSheet.presetId,
                  gapSize: firstSheet.gapSize,
                  sheetCount: orderedAdoptedIds.length,
                };
              }
              await app.db.put("sessions", cleanSession);
            }
          } else if (sessionData.sessionId !== undefined) {
            sessionData.note = updatedNote;
            await app.db.put("sessions", sessionData);
          }
          const zoomOverlay = document.getElementById("oc-zoom-overlay");
          if (zoomOverlay) zoomOverlay.remove();
          modal.classList.add("hidden");
          app.render();
        };
      };

      renderReviewModal(0);
    }
  }

  window.AwakeTaskRegistry.register(new ObjectCancellationTask());
})();
