/**
 * Kerigma_WA - Utilitários de Persistência Local (IndexedDB)
 * Licença Apache 2.0 - 100% Client-Side
 */

const DB_NAME = "KerigmaWADB";
const DB_VERSION = 1;

export function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Store de mensagens agendadas
      if (!db.objectStoreNames.contains("scheduled")) {
        db.createObjectStore("scheduled", { keyPath: "id" });
      }
      
      // Store de histórico de enviados
      if (!db.objectStoreNames.contains("history")) {
        db.createObjectStore("history", { keyPath: "id" });
      }

      // Store de etiquetas personalizadas
      if (!db.objectStoreNames.contains("tags")) {
        db.createObjectStore("tags", { keyPath: "id" });
      }
    };
  });
}

// --- CRUD PARA MENSAGENS AGENDADAS ---

export async function saveScheduledMessage(message) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readwrite");
    const store = transaction.objectStore("scheduled");
    const request = store.put(message);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

export async function getScheduledMessages() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readonly");
    const store = transaction.objectStore("scheduled");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteScheduledMessage(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readwrite");
    const store = transaction.objectStore("scheduled");
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// --- CRUD PARA HISTÓRICO ---

export async function saveToHistory(historyItem) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("history", "readwrite");
    const store = transaction.objectStore("history");
    const request = store.put(historyItem);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

export async function getHistory() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("history", "readonly");
    const store = transaction.objectStore("history");
    const request = store.getAll();

    request.onsuccess = () => {
      // Ordena do mais recente para o mais antigo
      const sorted = request.result.sort((a, b) => new Date(b.horarioEnvio) - new Date(a.horarioEnvio));
      resolve(sorted);
    };
    request.onerror = () => reject(request.error);
  });
}

// --- CRUD PARA ETIQUETAS ---

export async function getTags() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readonly");
    const store = transaction.objectStore("tags");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveTag(tag) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readwrite");
    const store = transaction.objectStore("tags");
    const request = store.put(tag);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteTag(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readwrite");
    const store = transaction.objectStore("tags");
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}
