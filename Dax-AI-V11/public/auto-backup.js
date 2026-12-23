/* Dax AI automatic local recovery snapshots.
   Keeps rolling copies of localStorage in IndexedDB without a Save-button click.
   Data stays in this browser/device; it is not a cloud or cross-device backup. */
(() => {
  "use strict";
  const DB_NAME = "dax-ai-auto-recovery";
  const STORE = "snapshots";
  const MAX_SNAPSHOTS = 5;
  const DEBOUNCE_MS = 900;
  let timer = 0;
  let saving = Promise.resolve();
  let dbPromise;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("IndexedDB unavailable"));
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open recovery storage"));
    });
    return dbPromise;
  }

  function readSnapshot() {
    return openDb().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get("latest");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    }));
  }

  function saveSnapshot() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key !== null) data[key] = localStorage.getItem(key);
      }
    } catch { return Promise.resolve(false); }
    const snapshot = { id: "latest", savedAt: Date.now(), data };
    saving = saving.catch(() => {}).then(() => openDb()).then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      store.put(snapshot);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Snapshot failed"));
      tx.onabort = () => reject(tx.error || new Error("Snapshot aborted"));
    })).catch(error => {
      console.warn("[Dax auto-backup] Snapshot could not be saved:", error);
      return false;
    });
    return saving;
  }

  function scheduleSave() {
    clearTimeout(timer);
    timer = setTimeout(saveSnapshot, DEBOUNCE_MS);
  }

  // Restore only when this browser has no local app data at all. A one-time
  // reload lets the rest of Dax initialise from the recovered localStorage.
  async function recoverIfEmpty() {
    try {
      if (localStorage.length !== 0 || sessionStorage.getItem("dax_recovery_reload") === "1") return;
      const snapshot = await readSnapshot();
      if (!snapshot || !snapshot.data || !Object.keys(snapshot.data).length) return;
      for (const [key, value] of Object.entries(snapshot.data)) {
        if (typeof value === "string") localStorage.setItem(key, value);
      }
      sessionStorage.setItem("dax_recovery_reload", "1");
      location.reload();
    } catch (error) {
      console.warn("[Dax auto-backup] Recovery check skipped:", error);
    }
  }

  const originalSet = Storage.prototype.setItem;
  const originalRemove = Storage.prototype.removeItem;
  const originalClear = Storage.prototype.clear;
  Storage.prototype.setItem = function(key, value) {
    const result = originalSet.call(this, key, value);
    if (this === localStorage) scheduleSave();
    return result;
  };
  Storage.prototype.removeItem = function(key) {
    const result = originalRemove.call(this, key);
    if (this === localStorage) scheduleSave();
    return result;
  };
  Storage.prototype.clear = function() {
    const result = originalClear.call(this);
    if (this === localStorage) scheduleSave();
    return result;
  };

  window.addEventListener("storage", event => {
    if (event.storageArea === localStorage) scheduleSave();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveSnapshot();
  });
  window.addEventListener("pagehide", () => saveSnapshot());
  window.addEventListener("pageshow", () => scheduleSave());

  recoverIfEmpty().finally(() => {
    // Save an initial snapshot after the page's existing local data is available.
    scheduleSave();
    window.daxAutoBackup = {
      saveNow: saveSnapshot,
      getLastBackup: readSnapshot
    };
  });
})();
