// Dedicated IndexedDB storage engine for X (Twitter) media:
// Profile photos, cover banners, and uploaded post media blobs stay in IndexedDB cleanly.

const X_DB_NAME = 'XSimulatorMediaDB';
const X_DB_VERSION = 1;
const X_STORE_NAME = 'media_blobs';

let dbPromise: Promise<IDBDatabase> | null = null;
const objectUrlCache = new Map<string, string>();

function openXMediaDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(X_DB_NAME, X_DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(X_STORE_NAME)) {
        db.createObjectStore(X_STORE_NAME);
      }
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onerror = (event) => {
      dbPromise = null;
      reject((event.target as IDBOpenDBRequest).error);
    };
  });

  return dbPromise;
}

export async function saveXMedia(
  mediaId: string,
  payload: Blob | string
): Promise<string> {
  const db = await openXMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(X_STORE_NAME, 'readwrite');
    const store = tx.objectStore(X_STORE_NAME);
    const req = store.put(payload, mediaId);

    req.onsuccess = () => {
      if (payload instanceof Blob) {
        const oldUrl = objectUrlCache.get(mediaId);
        if (oldUrl && oldUrl.startsWith('blob:')) {
          URL.revokeObjectURL(oldUrl);
        }
        objectUrlCache.set(mediaId, URL.createObjectURL(payload));
      } else if (typeof payload === 'string') {
        objectUrlCache.set(mediaId, payload);
      }
      resolve(mediaId);
    };

    req.onerror = () => reject(req.error);
  });
}

export async function getXMedia(mediaId: string): Promise<Blob | string | null> {
  if (!mediaId) return null;
  try {
    const db = await openXMediaDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(X_STORE_NAME, 'readonly');
      const store = tx.objectStore(X_STORE_NAME);
      const req = store.get(mediaId);

      req.onsuccess = () => {
        resolve(req.result !== undefined ? req.result : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[X IndexedDB] Failed to fetch media:', mediaId, err);
    return null;
  }
}

export async function getXMediaUrl(mediaId?: string | null): Promise<string | null> {
  if (!mediaId) return null;
  const cached = objectUrlCache.get(mediaId);
  if (cached) return cached;

  const data = await getXMedia(mediaId);
  if (!data) return null;

  if (data instanceof Blob) {
    const url = URL.createObjectURL(data);
    objectUrlCache.set(mediaId, url);
    return url;
  }

  if (typeof data === 'string') {
    objectUrlCache.set(mediaId, data);
    return data;
  }

  return null;
}

export async function deleteXMedia(mediaId: string): Promise<void> {
  if (!mediaId) return;
  const cached = objectUrlCache.get(mediaId);
  if (cached && cached.startsWith('blob:')) {
    URL.revokeObjectURL(cached);
  }
  objectUrlCache.delete(mediaId);

  try {
    const db = await openXMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(X_STORE_NAME, 'readwrite');
      const store = tx.objectStore(X_STORE_NAME);
      const req = store.delete(mediaId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[X IndexedDB] Failed to delete media:', mediaId, err);
  }
}
