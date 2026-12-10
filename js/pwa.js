/**
 * Awake Tasks - PWA & iPadOS Helper
 * - Registers Service Worker when served over HTTP/HTTPS (skipped cleanly on file://)
 * - Generates a 180x180 PNG apple-touch-icon from assets/icon.svg for crisp iPadOS Home Screen icons
 * - Exposes window.AwakePWA for checking and refreshing offline cache in Settings
 */
(function () {
  const isHttp =
    window.location.protocol === "http:" ||
    window.location.protocol === "https:";

  function setupAppleTouchIcon() {
    const link = document.getElementById("apple-touch-icon-link");
    if (!link) return;
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 180;
        canvas.height = 180;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 180, 180);
        const pngDataUrl = canvas.toDataURL("image/png");
        if (pngDataUrl && pngDataUrl.startsWith("data:image/png")) {
          link.setAttribute("href", pngDataUrl);
        }
      } catch (_err) {
        // Keep SVG fallback if canvas export is unavailable
      }
    };
    img.src = "assets/icon.jpg.jpeg";
  }

  function sendSwMessage(payload) {
    return new Promise((resolve, reject) => {
      if (!("serviceWorker" in navigator)) {
        reject(new Error("このブラウザは Service Worker に対応していません。"));
        return;
      }
      navigator.serviceWorker.ready
        .then((registration) => {
          const worker =
            navigator.serviceWorker.controller ||
            registration.active ||
            registration.waiting ||
            registration.installing;
          if (!worker) {
            reject(new Error("Service Worker がまだ有効化されていません。"));
            return;
          }
          const channel = new MessageChannel();
          const timer = setTimeout(() => {
            reject(new Error("オフラインキャッシュ応答がタイムアウトしました。"));
          }, 30000);
          channel.port1.onmessage = (event) => {
            clearTimeout(timer);
            resolve(event.data || {});
          };
          worker.postMessage(payload, [channel.port2]);
        })
        .catch(reject);
    });
  }

  window.AwakePWA = {
    isSupported: isHttp && "serviceWorker" in navigator,
    isStandalone() {
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
      );
    },
    async getStatus() {
      if (!isHttp) {
        return {
          mode: "file",
          online: navigator.onLine,
          cachedCount: 0,
          message: "ローカルファイル直開きモード（PC / Windowsタブレット向け）",
        };
      }
      if (!("serviceWorker" in navigator)) {
        return {
          mode: "unsupported",
          online: navigator.onLine,
          cachedCount: 0,
          message: "このブラウザはオフラインPWAに未対応です",
        };
      }
      try {
        const res = await sendSwMessage({ type: "GET_CACHE_STATUS" });
        return {
          mode: "pwa",
          online: navigator.onLine,
          cachedCount: res.cachedCount || 0,
          message:
            res.cachedCount > 0
              ? `オフライン利用可能（${res.cachedCount} ファイルを端末に保存済み）`
              : "初回キャッシュを準備中...",
        };
      } catch (_err) {
        return {
          mode: "pending",
          online: navigator.onLine,
          cachedCount: 0,
          message: "オフライン機能を準備中です（ページ再読み込み後に有効になります）",
        };
      }
    },
    async refreshOfflineCache() {
      if (!this.isSupported) {
        throw new Error("HTTPS / Web 配信時のみオフラインキャッシュ更新が利用できます。");
      }
      return sendSwMessage({ type: "REFRESH_OFFLINE_CACHE" });
    },
  };

  window.addEventListener("DOMContentLoaded", () => {
    setupAppleTouchIcon();
  });

  if (isHttp && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("Service Worker registration failed:", err);
      });
    });
  }
})();
