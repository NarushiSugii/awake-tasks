/**
 * Shared IndexedDB Wrapper for Awake Tasks
 * Keeps default DB name "ObjectNamingDB" for backward compatibility with existing patient/session data.
 */
class Database {
  constructor(dbName = "ObjectNamingDB", version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
  }

  open(retryCount = 0) {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("このブラウザでは IndexedDB が利用できません。"));
        return;
      }

      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(value);
      };

      // iPadOS Safari occasionally stalls on first indexedDB.open(); retry automatically
      const timer = setTimeout(() => {
        if (settled) return;
        if (retryCount < 2) {
          settled = true;
          this.open(retryCount + 1).then(resolve, reject);
        } else {
          finish(
            reject,
            new Error(
              "データベース接続がタイムアウトしました。Safari を一度閉じて開き直すか、ページを再読み込みしてください。",
            ),
          );
        }
      }, 4500);

      let request;
      try {
        request = indexedDB.open(this.dbName, this.version);
      } catch (err) {
        finish(reject, err);
        return;
      }

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("patients")) {
          db.createObjectStore("patients", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("sessions")) {
          db.createObjectStore("sessions", {
            keyPath: "sessionId",
            autoIncrement: true,
          });
        }
        if (!db.objectStoreNames.contains("stimuli")) {
          db.createObjectStore("stimuli", { keyPath: "id" });
        }
      };
      request.onsuccess = (event) => {
        this.db = event.target.result;
        finish(resolve, this.db);
      };
      request.onerror = (event) =>
        finish(
          reject,
          event.target.error || new Error("IndexedDB の起動に失敗しました。"),
        );
      request.onblocked = () =>
        finish(
          reject,
          new Error(
            "他のタブでアプリが開かれているためデータベースがブロックされています。他のタブを閉じて再読み込みしてください。",
          ),
        );
    });
  }

  getAll(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, "readonly");
      const store = transaction.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  get(storeName, key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, "readonly");
      const store = transaction.objectStore(storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  put(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      const request = store.put(data);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  delete(storeName, key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}
