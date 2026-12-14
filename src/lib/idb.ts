const DB_NAME = "lms-system-master-idb";
const DB_VERSION = 1;
const STORE_MEDIA = "media";
const STORE_SCORM = "scormFiles";
const STORE_BACKUPS = "backups";

export interface StoredMediaRecord {
  id: string;
  blob: Blob;
  filename: string;
  mimeType: string;
  kind: string;
  sizeBytes: number;
  createdAt: string;
}

export interface StoredScormFile {
  key: string;
  packageId: string;
  path: string;
  mimeType: string;
  data: ArrayBuffer;
}

export interface StoredBackupRecord {
  id: string;
  name: string;
  createdAt: string;
  payload: unknown;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.reject(new Error("IndexedDB is not available in this environment."));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_SCORM)) {
          const scormStore = db.createObjectStore(STORE_SCORM, { keyPath: "key" });
          scormStore.createIndex("packageId", "packageId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_BACKUPS)) {
          db.createObjectStore(STORE_BACKUPS, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        reject(request.error || new Error("Failed to open IndexedDB."));
      };
    });
  }
  return dbPromise;
}

function txPromise<T>(
  storeName: string,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = executor(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error(`IndexedDB error in ${storeName}`));
      })
  );
}

export async function putMediaBlob(record: StoredMediaRecord): Promise<void> {
  await txPromise(STORE_MEDIA, "readwrite", (store) => store.put(record));
}

export async function getMediaRecord(id: string): Promise<StoredMediaRecord | undefined> {
  return txPromise<StoredMediaRecord | undefined>(STORE_MEDIA, "readonly", (store) => store.get(id));
}

export async function getAllMediaRecords(): Promise<StoredMediaRecord[]> {
  return txPromise<StoredMediaRecord[]>(STORE_MEDIA, "readonly", (store) => store.getAll());
}

export async function deleteMediaBlob(id: string): Promise<void> {
  await txPromise(STORE_MEDIA, "readwrite", (store) => store.delete(id));
}

export async function putScormFiles(files: StoredScormFile[]): Promise<void> {
  if (!files.length) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_SCORM, "readwrite");
    const store = tx.objectStore(STORE_SCORM);
    for (const file of files) {
      store.put(file);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to store SCORM files."));
  });
}

export async function getScormFilesByPackage(packageId: string): Promise<StoredScormFile[]> {
  const db = await openDb();
  return new Promise<StoredScormFile[]>((resolve, reject) => {
    const tx = db.transaction(STORE_SCORM, "readonly");
    const index = tx.objectStore(STORE_SCORM).index("packageId");
    const req = index.getAll(packageId);
    req.onsuccess = () => resolve(req.result as StoredScormFile[]);
    req.onerror = () => reject(req.error || new Error("Failed to read SCORM files."));
  });
}

export async function getAllScormFiles(): Promise<StoredScormFile[]> {
  return txPromise<StoredScormFile[]>(STORE_SCORM, "readonly", (store) => store.getAll());
}

export async function deleteScormFilesByPackage(packageId: string): Promise<void> {
  const files = await getScormFilesByPackage(packageId);
  if (!files.length) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_SCORM, "readwrite");
    const store = tx.objectStore(STORE_SCORM);
    for (const f of files) {
      store.delete(f.key);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to delete SCORM files."));
  });
}

export async function putBackupSnapshot(record: StoredBackupRecord): Promise<void> {
  await txPromise(STORE_BACKUPS, "readwrite", (store) => store.put(record));
}

export async function getBackupSnapshot(id: string): Promise<StoredBackupRecord | undefined> {
  return txPromise<StoredBackupRecord | undefined>(STORE_BACKUPS, "readonly", (store) => store.get(id));
}

export async function deleteBackupSnapshot(id: string): Promise<void> {
  await txPromise(STORE_BACKUPS, "readwrite", (store) => store.delete(id));
}

export async function clearMediaAndScormStores(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_MEDIA, STORE_SCORM], "readwrite");
    tx.objectStore(STORE_MEDIA).clear();
    tx.objectStore(STORE_SCORM).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to clear IndexedDB stores."));
  });
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  return arrayBufferToBase64(buffer);
}

export async function blobToDataUrl(blob: Blob, mimeType?: string): Promise<string> {
  const b64 = await blobToBase64(blob);
  return `data:${mimeType || blob.type || "application/octet-stream"};base64,${b64}`;
}

export interface SerializedBinaryBundle {
  media: {
    id: string;
    filename: string;
    mimeType: string;
    kind: string;
    sizeBytes: number;
    createdAt: string;
    base64: string;
  }[];
  scormFiles: {
    key: string;
    packageId: string;
    path: string;
    mimeType: string;
    base64: string;
  }[];
}

export async function exportIdbBundle(): Promise<SerializedBinaryBundle> {
  const [mediaRecords, scormRecords] = await Promise.all([getAllMediaRecords(), getAllScormFiles()]);
  const media = await Promise.all(
    mediaRecords.map(async (item) => ({
      id: item.id,
      filename: item.filename,
      mimeType: item.mimeType,
      kind: item.kind,
      sizeBytes: item.sizeBytes,
      createdAt: item.createdAt,
      base64: await blobToBase64(item.blob),
    }))
  );
  const scormFiles = scormRecords.map((item) => ({
    key: item.key,
    packageId: item.packageId,
    path: item.path,
    mimeType: item.mimeType,
    base64: arrayBufferToBase64(item.data),
  }));
  return { media, scormFiles };
}

export async function importIdbBundle(bundle?: SerializedBinaryBundle): Promise<void> {
  await clearMediaAndScormStores();
  if (!bundle) return;
  if (Array.isArray(bundle.media)) {
    for (const item of bundle.media) {
      const buffer = base64ToArrayBuffer(item.base64);
      const blob = new Blob([buffer], { type: item.mimeType });
      await putMediaBlob({
        id: item.id,
        blob,
        filename: item.filename,
        mimeType: item.mimeType,
        kind: item.kind,
        sizeBytes: item.sizeBytes || blob.size,
        createdAt: item.createdAt || new Date().toISOString(),
      });
    }
  }
  if (Array.isArray(bundle.scormFiles) && bundle.scormFiles.length) {
    const files: StoredScormFile[] = bundle.scormFiles.map((item) => ({
      key: item.key || `${item.packageId}:${item.path}`,
      packageId: item.packageId,
      path: item.path,
      mimeType: item.mimeType,
      data: base64ToArrayBuffer(item.base64),
    }));
    await putScormFiles(files);
  }
}

export async function estimateStorageUsage(): Promise<{ mediaCount: number; mediaBytes: number; scormFileCount: number }> {
  try {
    const [media, scorm] = await Promise.all([getAllMediaRecords(), getAllScormFiles()]);
    const mediaBytes = media.reduce((sum, m) => sum + (m.sizeBytes || m.blob.size || 0), 0);
    return { mediaCount: media.length, mediaBytes, scormFileCount: scorm.length };
  } catch {
    return { mediaCount: 0, mediaBytes: 0, scormFileCount: 0 };
  }
}
