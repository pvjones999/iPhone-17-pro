// Dedicated IndexedDB storage engine for WhatsApp media (photos, voice notes, avatars)
// Keeps large binary Blobs completely out of localStorage to avoid the 5MB quota limit.

const WA_DB_NAME = 'WhatsAppSpoofMediaDB';
const WA_DB_VERSION = 1;
const WA_STORE_NAME = 'media_blobs';

let dbPromise: Promise<IDBDatabase> | null = null;
const objectUrlCache = new Map<string, string>();

function openWAMediaDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(WA_DB_NAME, WA_DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(WA_STORE_NAME)) {
        db.createObjectStore(WA_STORE_NAME);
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

export async function saveWAMedia(
  mediaId: string,
  payload: Blob | string
): Promise<string> {
  const db = await openWAMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WA_STORE_NAME, 'readwrite');
    const store = tx.objectStore(WA_STORE_NAME);
    const req = store.put(payload, mediaId);

    req.onsuccess = () => {
      // Cache object URL immediately for snappy rendering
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

export async function getWAMedia(mediaId: string): Promise<Blob | string | null> {
  if (!mediaId) return null;
  try {
    const db = await openWAMediaDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(WA_STORE_NAME, 'readonly');
      const store = tx.objectStore(WA_STORE_NAME);
      const req = store.get(mediaId);

      req.onsuccess = () => {
        resolve(req.result !== undefined ? req.result : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[WhatsApp IndexedDB] Failed to fetch media:', mediaId, err);
    return null;
  }
}

export async function getWAMediaUrl(mediaId?: string | null): Promise<string | null> {
  if (!mediaId) return null;
  const cached = objectUrlCache.get(mediaId);
  if (cached) return cached;

  const data = await getWAMedia(mediaId);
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

export async function deleteWAMedia(mediaId: string): Promise<void> {
  if (!mediaId) return;
  const cached = objectUrlCache.get(mediaId);
  if (cached && cached.startsWith('blob:')) {
    URL.revokeObjectURL(cached);
  }
  objectUrlCache.delete(mediaId);

  try {
    const db = await openWAMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(WA_STORE_NAME, 'readwrite');
      const store = tx.objectStore(WA_STORE_NAME);
      const req = store.delete(mediaId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[WhatsApp IndexedDB] Failed to delete media:', mediaId, err);
  }
}
