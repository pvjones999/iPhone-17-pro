// Hardened Promise-based IndexedDB wrapper with singleton connection pooling,
// navigator.storage.persist() protection, transaction.oncomplete durability,
// and Cache API redundant mirror so uploaded photos (Garage, Polanco Motors, Shopit, etc.)
// remain permanently stored unless explicitly deleted by the user.

const DB_NAME = 'PolynationalLifestyleDB';
const DB_VERSION = 1;
const STORE_NAME = 'heavy_store';
const PHOTO_CACHE_NAME = 'permanent_photo_vault_v1';

let dbPromise: Promise<IDBDatabase> | null = null;
let persistRequested = false;

export function requestPersistentStorage(): void {
  if (persistRequested || typeof navigator === 'undefined') return;
  persistRequested = true;
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      void navigator.storage.persist().catch(() => {});
    }
  } catch {
    // ignore
  }
}

function shouldMirrorInCache(key: string): boolean {
  return (
    key.startsWith('polanco_') ||
    key.startsWith('garage_') ||
    key.startsWith('shopit_') ||
    key.startsWith('ios_uploaded_photos') ||
    key.startsWith('systemWallpaper') ||
    key.startsWith('meta_') ||
    key.includes('image') ||
    key.includes('photo')
  );
}

function cacheUrlForKey(key: string): string {
  return `https://local.photo.vault/${encodeURIComponent(key)}`;
}

async function mirrorWriteToCache(key: string, value: unknown): Promise<void> {
  if (!shouldMirrorInCache(key)) return;
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(PHOTO_CACHE_NAME);
    const payload = JSON.stringify({ v: value, savedAt: Date.now() });
    await cache.put(
      cacheUrlForKey(key),
      new Response(payload, { headers: { 'Content-Type': 'application/json' } })
    );
  } catch {
    // Cache API unavailable or quota limited; IndexedDB remains primary
  }
}

async function mirrorReadFromCache<T = any>(key: string): Promise<T | null> {
  if (!shouldMirrorInCache(key)) return null;
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(PHOTO_CACHE_NAME);
    const resp = await cache.match(cacheUrlForKey(key));
    if (!resp) return null;
    const parsed = await resp.json();
    return parsed && parsed.v !== undefined ? (parsed.v as T) : null;
  } catch {
    return null;
  }
}

async function mirrorDeleteFromCache(key: string): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(PHOTO_CACHE_NAME);
    await cache.delete(cacheUrlForKey(key));
  } catch {
    // ignore
  }
}

function openDB(): Promise<IDBDatabase> {
  requestPersistentStorage();
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      dbPromise = null;
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = (event: Event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = (event: Event) => {
      dbPromise = null;
      reject((event.target as IDBOpenDBRequest).error);
    };
  });

  return dbPromise;
}

export async function getHeavyItem<T = any>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    const idbValue = await new Promise<T | null>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => {
        resolve(request.result !== undefined ? (request.result as T) : null);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

    if (idbValue !== null && idbValue !== undefined) {
      return idbValue;
    }
  } catch (error) {
    dbPromise = null;
    console.error(`[IndexedDB] Error getting item '${key}':`, error);
  }

  // Automatic self-healing recovery from permanent Cache API mirror if IndexedDB was cleared
  const cachedValue = await mirrorReadFromCache<T>(key);
  if (cachedValue !== null && cachedValue !== undefined) {
    void setHeavyItem(key, cachedValue).catch(() => {});
    return cachedValue;
  }

  return null;
}

export async function setHeavyItem<T = any>(key: string, value: T): Promise<void> {
  requestPersistentStorage();
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.put(value, key);

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('IndexedDB transaction aborted'));
    });
  } catch (err) {
    dbPromise = null;
    throw err;
  } finally {
    await mirrorWriteToCache(key, value);
  }
}

export async function removeHeavyItem(key: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.delete(key);

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    dbPromise = null;
    console.error(`[IndexedDB] Error deleting item '${key}':`, error);
  } finally {
    await mirrorDeleteFromCache(key);
  }
}

/**
 * Migration helper: Moves specified keys from localStorage to IndexedDB
 * and removes them from localStorage to free up the 5MB localStorage quota.
 */
export async function migrateFromLocalStorageToIndexedDB(keys: string[]): Promise<void> {
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const existingInDB = await getHeavyItem(key);
          if (existingInDB === null || existingInDB === undefined) {
            await setHeavyItem(key, parsed);
          }
        } catch {
          const existingInDB = await getHeavyItem(key);
          if (existingInDB === null || existingInDB === undefined) {
            await setHeavyItem(key, raw);
          }
        }
        localStorage.removeItem(key);
      }
    } catch (err) {
      console.error(`[Migration] Failed to migrate key '${key}':`, err);
    }
  }
}

/**
 * Strict timestamp type-safety parser.
 * Converts numeric epoch ms, stringified numbers, ISO date strings, or Date objects
 * into a valid millisecond number, or returns null if invalid/missing.
 */
export function parseTimestamp(val: any): number | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') {
    return isNaN(val) ? null : val;
  }
  if (typeof val === 'string') {
    const num = Number(val);
    if (!isNaN(num) && num > 1000000000) return num;
    const parsed = new Date(val).getTime();
    return isNaN(parsed) ? null : parsed;
  }
  if (val instanceof Date) {
    const time = val.getTime();
    return isNaN(time) ? null : time;
  }
  return null;
}
