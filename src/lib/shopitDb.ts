import { getHeavyItem, setHeavyItem } from './db';

export const SHOPIT_PRODUCTS_IDB_KEY = 'shopit_products_idb';
export const SHOPIT_PENDING_TX_IDB_KEY = 'shopit_pending_transactions_idb';
export const SHOPIT_PRODUCTS_UPDATED_EVENT = 'shopit_products_updated';
export const MAX_SHOPIT_PRODUCT_IMAGES = 10;

const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80';

export interface ShopitProduct {
  id: string;
  name: string;
  usdPrice: number;
  price?: number;
  category: 'Clothes' | 'Electronics' | 'Cars' | 'Food' | 'Beauty' | 'Collectibles' | string;
  units: number;
  stock: number;
  image: string;
  images?: string[];
  description: string;
  rating: number;
  creatorUid?: string;
  createdAt?: number;
}

export interface ShopitPendingCheckoutTx {
  id: string;
  currency: string;
  amount: number;
  destinationAccountName: string;
  destinationAccountNumber: string;
  bankGateway: string;
  status: 'pending' | 'verified' | 'completed';
  receiptUrl?: string;
  receiptFileName?: string;
  items?: any[];
  createdAt: string;
}

function normalizeProduct(raw: Partial<ShopitProduct> & { id?: string }): ShopitProduct {
  const unitsVal =
    raw.units !== undefined
      ? Number(raw.units)
      : raw.stock !== undefined
        ? Number(raw.stock)
        : 0;
  const rawImages = Array.isArray(raw.images)
    ? raw.images.filter((src): src is string => typeof src === 'string' && src.trim().length > 0).slice(0, MAX_SHOPIT_PRODUCT_IMAGES)
    : [];
  const primaryImage =
    rawImages[0] ||
    (typeof raw.image === 'string' && raw.image.trim() ? raw.image.trim() : DEFAULT_PRODUCT_IMAGE);
  const images = rawImages.length > 0 ? rawImages : [primaryImage];
  const usdPriceVal = raw.usdPrice !== undefined ? Number(raw.usdPrice) : 0;

  return {
    id: raw.id || `p_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: raw.name?.trim() || 'Unnamed Product',
    usdPrice: Number.isFinite(usdPriceVal) ? usdPriceVal : 0,
    price: raw.price !== undefined ? Number(raw.price) : usdPriceVal * 1500,
    category: raw.category || 'Collectibles',
    units: Number.isFinite(unitsVal) ? Math.max(0, unitsVal) : 0,
    stock: Number.isFinite(unitsVal) ? Math.max(0, unitsVal) : 0,
    image: primaryImage,
    images,
    description: raw.description || '',
    rating: raw.rating !== undefined && Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : 4.8,
    creatorUid: raw.creatorUid || localStorage.getItem('shopit_user_uid') || 'local_device_user',
    createdAt: raw.createdAt || Date.now(),
  };
}

export async function readShopitProductsFromIDB(): Promise<ShopitProduct[]> {
  try {
    const stored = await getHeavyItem<ShopitProduct[]>(SHOPIT_PRODUCTS_IDB_KEY);
    if (Array.isArray(stored)) {
      return stored
        .filter((item) => item && typeof item === 'object')
        .map((item) => normalizeProduct(item));
    }
  } catch (err) {
    console.warn('[Shopit IDB] Failed to read products:', err);
  }
  return [];
}

export async function saveShopitProductsToIDB(products: ShopitProduct[]): Promise<void> {
  await setHeavyItem(SHOPIT_PRODUCTS_IDB_KEY, products);
  window.dispatchEvent(new Event(SHOPIT_PRODUCTS_UPDATED_EVENT));
}

export function subscribeToShopitProductsIDB(
  callback: (products: ShopitProduct[]) => void
): () => void {
  let cancelled = false;

  const sync = async () => {
    const list = await readShopitProductsFromIDB();
    if (!cancelled) {
      callback(list);
    }
  };

  void sync();
  const handleUpdate = () => {
    void sync();
  };
  window.addEventListener(SHOPIT_PRODUCTS_UPDATED_EVENT, handleUpdate);

  return () => {
    cancelled = true;
    window.removeEventListener(SHOPIT_PRODUCTS_UPDATED_EVENT, handleUpdate);
  };
}

export async function createShopitProductInIDB(
  product: Partial<ShopitProduct> & { name: string; usdPrice: number }
): Promise<ShopitProduct> {
  const normalized = normalizeProduct({
    ...product,
    units: product.units !== undefined ? product.units : product.stock !== undefined ? product.stock : 10,
    stock: product.stock !== undefined ? product.stock : product.units !== undefined ? product.units : 10,
  });

  const existing = await readShopitProductsFromIDB();
  const filtered = existing.filter((p) => p.id !== normalized.id);
  const next = [normalized, ...filtered];
  await saveShopitProductsToIDB(next);
  void import('./icloudSystem')
    .then((m) => m.archiveShopitProductToGlobalCatalog(normalized))
    .catch(() => {});
  return normalized;
}

export async function deleteShopitProductFromIDB(productId: string): Promise<void> {
  const existing = await readShopitProductsFromIDB();
  const next = existing.filter((p) => p.id !== productId);
  await saveShopitProductsToIDB(next);
}

export async function buyShopitProductsInIDB(
  items: { id: string; quantity?: number; qty?: number }[]
): Promise<void> {
  if (!items || items.length === 0) return;

  const qtyById = new Map<string, number>();
  for (const item of items) {
    if (!item.id) continue;
    const buyQty = Math.max(1, Number(item.quantity ?? item.qty ?? 1) || 1);
    qtyById.set(item.id, (qtyById.get(item.id) || 0) + buyQty);
  }

  const existing = await readShopitProductsFromIDB();
  const next: ShopitProduct[] = [];

  for (const prod of existing) {
    const bought = qtyById.get(prod.id) || 0;
    if (bought <= 0) {
      next.push(prod);
      continue;
    }
    const currentUnits = prod.units ?? prod.stock ?? 0;
    const remaining = Math.max(0, currentUnits - bought);
    if (remaining > 0) {
      next.push({
        ...prod,
        units: remaining,
        stock: remaining,
      });
    }
    // Products reaching 0 units are automatically removed from the storefront
  }

  await saveShopitProductsToIDB(next);
}

export async function saveShopitPendingTransactionToIDB(
  txData: ShopitPendingCheckoutTx
): Promise<string> {
  try {
    const stored = (await getHeavyItem<ShopitPendingCheckoutTx[]>(SHOPIT_PENDING_TX_IDB_KEY)) || [];
    const next = [txData, ...stored.filter((t) => t && t.id !== txData.id)].slice(0, 50);
    await setHeavyItem(SHOPIT_PENDING_TX_IDB_KEY, next);
  } catch (err) {
    console.warn('[Shopit IDB] Failed to save pending transaction:', err);
  }
  return txData.id;
}

export async function updateShopitPendingTransactionInIDB(
  txId: string,
  updates: Partial<ShopitPendingCheckoutTx>
): Promise<void> {
  try {
    const stored = (await getHeavyItem<ShopitPendingCheckoutTx[]>(SHOPIT_PENDING_TX_IDB_KEY)) || [];
    const next = stored.map((tx) => (tx && tx.id === txId ? { ...tx, ...updates } : tx));
    await setHeavyItem(SHOPIT_PENDING_TX_IDB_KEY, next);
  } catch (err) {
    console.warn('[Shopit IDB] Failed to update pending transaction:', err);
  }
}

/**
 * Reads an uploaded image File into a crisp, memory-friendly Data URL (compressed JPEG/PNG if oversized)
 * so up to 10 high-res photos per product store quickly in IndexedDB and render smoothly.
 */
export function readProductImageFileAsDataUrl(file: File, maxDimension = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty image data'));
        return;
      }
      // Keep small images untouched; gently downscale huge camera photos
      if (file.size <= 450 * 1024) {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          canvas.width = 0;
          canvas.height = 0;
          resolve(compressed || rawUrl);
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
