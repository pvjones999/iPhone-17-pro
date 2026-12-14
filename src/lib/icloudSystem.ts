import { getHeavyItem, removeHeavyItem, setHeavyItem } from './db';
import {
  POLANCO_INVENTORY_EVENT,
  POLANCO_INVENTORY_KEY,
  PolancoVehicle,
  USER_GARAGE_KEY,
  loadVehicleImagesFromDB,
  readPolancoInventory,
  readUserGarage,
  saveVehicleImagesToDB,
  writePolancoInventory,
} from './polanco';
import {
  SHOPIT_PENDING_TX_IDB_KEY,
  SHOPIT_PRODUCTS_IDB_KEY,
  SHOPIT_PRODUCTS_UPDATED_EVENT,
  ShopitProduct,
  readShopitProductsFromIDB,
  saveShopitProductsToIDB,
} from './shopitDb';

export const ICLOUD_ACCOUNTS_KEY = 'ios_icloud_accounts_v1';
export const ICLOUD_ACTIVE_ID_KEY = 'ios_icloud_active_id_v1';
export const ICLOUD_UPDATED_EVENT = 'ios_icloud_updated';

export const GLOBAL_SHOPIT_CATALOG_IDB_KEY = 'global_shared_shopit_catalog_v1';
export const GLOBAL_POLANCO_CATALOG_IDB_KEY = 'global_shared_polanco_catalog_v1';

export interface ICloudAccountProfile {
  id: string;
  icloudName: string;
  icloudEmail: string;
  mailEmail: string;
  mailName: string;
  hasAvatar: boolean;
  createdAt: number;
  lastActiveAt: number;
}

export interface ICloudDeviceSnapshot {
  accountId: string;
  savedAt: number;
  localStorageData: Record<string, string>;
  shopitProducts: ShopitProduct[];
  polancoVehicleImages: Record<string, string[]>;
  uploadedPhotos?: { id: string; name: string; dataUrl: string; addedAt: string }[];
  systemWallpaper?: string | null;
}

export interface SharedShopitCatalogEntry {
  product: ShopitProduct;
  sourceAccountId: string;
  sourceAccountName: string;
  archivedAt: number;
}

export interface SharedPolancoCatalogEntry {
  vehicle: PolancoVehicle;
  images: string[];
  sourceAccountId: string;
  sourceAccountName: string;
  archivedAt: number;
}

export interface ResettableAppGroup {
  id: string;
  name: string;
  category: string;
  description: string;
  prefixes: string[];
  exactKeys: string[];
}

// Keys that belong to the global iCloud manager itself and must NEVER be wiped by reset/switch
const GLOBAL_RESERVED_LS_KEYS = new Set<string>([
  ICLOUD_ACCOUNTS_KEY,
  ICLOUD_ACTIVE_ID_KEY,
  'simulatedTimeOffset',
]);

export const RESETTABLE_APP_GROUPS: ResettableAppGroup[] = [
  {
    id: 'wallpaper',
    name: 'Active Wallpaper',
    category: 'Display',
    description: 'Current Home & Lock Screen wallpaper image or gradient',
    prefixes: ['systemWallpaper', 'ios_wallpaper'],
    exactKeys: ['systemWallpaper', 'ios_wallpaper'],
  },
  {
    id: 'monipay',
    name: 'MoniPay',
    category: 'Finance',
    description: 'Balance, cards, account number & transaction receipts',
    prefixes: ['monipay_'],
    exactKeys: [],
  },
  {
    id: 'polynational',
    name: 'Polynational',
    category: 'Finance',
    description: 'Global USD/GBP/EUR wallets & transfer history',
    prefixes: ['polynational_'],
    exactKeys: [],
  },
  {
    id: 'ferizon',
    name: 'Ferizon Bank',
    category: 'Finance',
    description: 'Ferizon account & card balances',
    prefixes: ['ferizon_'],
    exactKeys: [],
  },
  {
    id: 'btcgo',
    name: 'BTCgo',
    category: 'Finance',
    description: 'Crypto wallets, portfolio & trade history',
    prefixes: ['btcgo_'],
    exactKeys: [],
  },
  {
    id: 'shopit',
    name: 'Shopit',
    category: 'Shopping',
    description: 'Storefront catalog, cart & orders',
    prefixes: ['shopit_'],
    exactKeys: [],
  },
  {
    id: 'storage',
    name: 'Storage',
    category: 'Shopping',
    description: 'Purchased items inventory & storage unit',
    prefixes: ['storage_'],
    exactKeys: [],
  },
  {
    id: 'polanco',
    name: 'Polanco Motors',
    category: 'Automotive',
    description: 'Dealership showroom vehicles & custom listings',
    prefixes: ['polanco'],
    exactKeys: [POLANCO_INVENTORY_KEY],
  },
  {
    id: 'garage',
    name: 'The Garage',
    category: 'Automotive',
    description: 'Purchased vehicles, fuel levels & driving logs',
    prefixes: ['garage_', 'userGarage'],
    exactKeys: [USER_GARAGE_KEY],
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    category: 'Luxury',
    description: 'Properties, jets, yachts & VIP memberships',
    prefixes: ['lifestyle_', 'real_estate_', 'president_'],
    exactKeys: [],
  },
  {
    id: 'cardcosmic',
    name: 'Card Cosmic',
    category: 'Finance',
    description: 'Gift card trades & payouts',
    prefixes: ['cardcosmic_'],
    exactKeys: [],
  },
  {
    id: 'shopwithscrip',
    name: 'ShopWithScrip',
    category: 'Shopping',
    description: 'Gift card accounts & delivered e-codes',
    prefixes: ['shopwithscrip_'],
    exactKeys: [],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'Social',
    description: 'Profiles, Pages, posts, friends & Messenger',
    prefixes: ['fb', 'facebook_'],
    exactKeys: ['fbAccounts', 'fbActiveAccountId', 'fbPendingSignup', 'fbTheme', 'fbUserPosts', 'fbMessengerChats'],
  },
  {
    id: 'metabusiness',
    name: 'Meta Business Suite',
    category: 'Social',
    description: 'Ad funds, boosted ads, linked card & ad inbox',
    prefixes: ['meta_suite_'],
    exactKeys: [],
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Social',
    description: 'Chats, contacts & statuses',
    prefixes: ['whatsapp_', 'wa_'],
    exactKeys: [],
  },
  {
    id: 'x',
    name: 'X',
    category: 'Social',
    description: 'X accounts, posts, ads & DMs',
    prefixes: ['x_', 'twitter_'],
    exactKeys: [],
  },
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'Entertainment',
    description: 'Subscriptions, watchlist & downloads',
    prefixes: ['netflix_'],
    exactKeys: [],
  },
  {
    id: 'vpn',
    name: 'VPN',
    category: 'Utilities',
    description: 'VPN plan, active location & servers',
    prefixes: ['vpn_'],
    exactKeys: ['activeVpnCountry', 'vpnActive'],
  },
  {
    id: 'safari',
    name: 'Safari & Web Sites',
    category: 'Web',
    description: 'Everythingfb.com, Logs.com, tools.com & browser history',
    prefixes: ['safari_', 'everythingfb_', 'logs_marketplace_', 'logs_', 'tools_com_'],
    exactKeys: [],
  },
  {
    id: 'mail',
    name: 'Mail',
    category: 'Communication',
    description: 'Inbox messages & folders',
    prefixes: ['ios_mails'],
    exactKeys: ['ios_mails'],
  },
  {
    id: 'messages',
    name: 'Messages',
    category: 'Communication',
    description: 'iMessage conversations',
    prefixes: ['ios_chats', 'imessage_'],
    exactKeys: ['ios_chats'],
  },
  {
    id: 'productivity',
    name: 'Notes, Reminders & Calendar',
    category: 'Productivity',
    description: 'Notes, tasks & calendar events',
    prefixes: ['ios_notes', 'ios_reminders', 'ios_events'],
    exactKeys: ['ios_notes', 'ios_reminders', 'ios_events'],
  },
  {
    id: 'photos',
    name: 'Photos & Camera',
    category: 'Media',
    description: 'Camera roll & saved photos',
    prefixes: ['ios_photos', 'camera_'],
    exactKeys: ['ios_photos'],
  },
  {
    id: 'music',
    name: 'Music',
    category: 'Media',
    description: 'Saved songs & playlists',
    prefixes: ['ios_songs'],
    exactKeys: ['ios_songs'],
  },
];

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const clean = fullName.trim().replace(/\s+/g, ' ');
  if (!clean) return { firstName: 'iPhone', lastName: 'User' };
  const parts = clean.split(' ');
  const firstName = parts[0] || 'iPhone';
  const lastName = parts.slice(1).join(' ') || '';
  return { firstName, lastName };
}

export function readICloudAccounts(): ICloudAccountProfile[] {
  try {
    const raw = localStorage.getItem(ICLOUD_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeICloudAccounts(accounts: ICloudAccountProfile[]): void {
  try {
    localStorage.setItem(ICLOUD_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(ICLOUD_UPDATED_EVENT));
}

export function getActiveICloudAccountId(): string | null {
  try {
    return localStorage.getItem(ICLOUD_ACTIVE_ID_KEY) || null;
  } catch {
    return null;
  }
}

export function ensureInitialICloudAccount(): ICloudAccountProfile {
  const existing = readICloudAccounts();
  const activeId = getActiveICloudAccountId();
  if (existing.length > 0) {
    const found = existing.find((a) => a.id === activeId) || existing[0];
    if (found.id !== activeId) {
      localStorage.setItem(ICLOUD_ACTIVE_ID_KEY, found.id);
    }
    return found;
  }

  const fn = (localStorage.getItem('ios_firstName') || 'Edward').trim();
  const ln = (localStorage.getItem('ios_lastName') || 'Azubuike').trim();
  const fullName = `${fn} ${ln}`.trim() || 'Edward Azubuike';
  const mailEmail = (localStorage.getItem('mail_user_email') || 'princeetim37@gmail.com').trim();
  const mailName = (localStorage.getItem('mail_user_name') || fullName).trim();
  const icloudHandle = (fn || 'user').toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
  const initial: ICloudAccountProfile = {
    id: `icloud_primary_${Date.now()}`,
    icloudName: fullName,
    icloudEmail: `${icloudHandle}@icloud.com`,
    mailEmail,
    mailName,
    hasAvatar: false,
    createdAt: Date.now(),
    lastActiveAt: Date.now(),
  };

  writeICloudAccounts([initial]);
  localStorage.setItem(ICLOUD_ACTIVE_ID_KEY, initial.id);
  return initial;
}

export function getActiveICloudAccount(): ICloudAccountProfile {
  return ensureInitialICloudAccount();
}

export async function saveICloudAvatar(accountId: string, dataUrl: string): Promise<void> {
  await setHeavyItem(`icloud_avatar_${accountId}`, dataUrl);
  const accounts = readICloudAccounts().map((a) =>
    a.id === accountId ? { ...a, hasAvatar: true } : a
  );
  writeICloudAccounts(accounts);
}

export async function getICloudAvatar(accountId: string): Promise<string | null> {
  if (!accountId) return null;
  return getHeavyItem<string>(`icloud_avatar_${accountId}`);
}

export function updateICloudProfileMetadata(
  accountId: string,
  updates: Partial<Pick<ICloudAccountProfile, 'icloudName' | 'icloudEmail' | 'mailEmail' | 'mailName' | 'hasAvatar'>>
): ICloudAccountProfile | null {
  const accounts = readICloudAccounts();
  let updatedAccount: ICloudAccountProfile | null = null;
  const next = accounts.map((a) => {
    if (a.id !== accountId) return a;
    updatedAccount = { ...a, ...updates, lastActiveAt: Date.now() };
    return updatedAccount;
  });
  if (!updatedAccount) return null;
  writeICloudAccounts(next);

  if (getActiveICloudAccountId() === accountId) {
    applyProfileIdentityToDevice(updatedAccount);
  }
  return updatedAccount;
}

export function applyProfileIdentityToDevice(profile: ICloudAccountProfile): void {
  const { firstName, lastName } = splitFullName(profile.icloudName || profile.mailName);
  try {
    localStorage.setItem('ios_firstName', firstName);
    localStorage.setItem('ios_lastName', lastName);
    localStorage.setItem('mail_user_email', profile.mailEmail);
    localStorage.setItem('mail_user_name', profile.mailName || profile.icloudName);
  } catch {
    // ignore
  }
  window.dispatchEvent(
    new CustomEvent('monipay_profile_updated', {
      detail: { firstName, lastName },
    })
  );
  window.dispatchEvent(new Event(ICLOUD_UPDATED_EVENT));
}

// =========================================================================
// GLOBAL CROSS-ICLOUD CATALOG REGISTRY (SHOPIT & POLANCO MOTORS)
// Preserves items even if they were already purchased in another iCloud!
// =========================================================================

export async function readGlobalShopitCatalog(): Promise<SharedShopitCatalogEntry[]> {
  const stored = await getHeavyItem<SharedShopitCatalogEntry[]>(GLOBAL_SHOPIT_CATALOG_IDB_KEY);
  return Array.isArray(stored) ? stored.filter((e) => e && e.product && e.product.id) : [];
}

export async function archiveShopitProductToGlobalCatalog(
  product: ShopitProduct,
  accountOverride?: { id: string; name: string }
): Promise<void> {
  if (!product || !product.id || !product.name) return;
  const active = accountOverride || (() => {
    const acc = getActiveICloudAccount();
    return { id: acc.id, name: acc.icloudName };
  })();

  const restoredUnits = Math.max(10, Number(product.units || product.stock || 10));
  const cleanProduct: ShopitProduct = {
    ...product,
    units: restoredUnits,
    stock: restoredUnits,
  };

  const existing = await readGlobalShopitCatalog();
  const idx = existing.findIndex(
    (e) => e.product.id === cleanProduct.id && e.sourceAccountId === active.id
  );
  const entry: SharedShopitCatalogEntry = {
    product: cleanProduct,
    sourceAccountId: active.id,
    sourceAccountName: active.name,
    archivedAt: Date.now(),
  };

  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? entry : item))
      : [entry, ...existing];
  await setHeavyItem(GLOBAL_SHOPIT_CATALOG_IDB_KEY, next.slice(0, 250));
}

export async function readGlobalPolancoCatalog(): Promise<SharedPolancoCatalogEntry[]> {
  const stored = await getHeavyItem<SharedPolancoCatalogEntry[]>(GLOBAL_POLANCO_CATALOG_IDB_KEY);
  return Array.isArray(stored) ? stored.filter((e) => e && e.vehicle && e.vehicle.id) : [];
}

export async function archivePolancoVehicleToGlobalCatalog(
  vehicle: PolancoVehicle,
  imagesOverride?: string[],
  accountOverride?: { id: string; name: string }
): Promise<void> {
  if (!vehicle || !vehicle.id || !vehicle.name) return;
  const active = accountOverride || (() => {
    const acc = getActiveICloudAccount();
    return { id: acc.id, name: acc.icloudName };
  })();

  const images =
    imagesOverride && imagesOverride.length > 0
      ? imagesOverride
      : await loadVehicleImagesFromDB(vehicle.id, vehicle.imageIds);

  const existing = await readGlobalPolancoCatalog();
  const idx = existing.findIndex(
    (e) => e.vehicle.id === vehicle.id && e.sourceAccountId === active.id
  );
  const entry: SharedPolancoCatalogEntry = {
    vehicle: {
      id: vehicle.id,
      name: vehicle.name,
      carType: vehicle.carType,
      condition: vehicle.condition,
      country: vehicle.country || 'Nigeria',
      description: vehicle.description,
      price: vehicle.price,
      imageCount: images.length || vehicle.imageCount || (vehicle.imageIds?.length ?? 0),
      imageIds: vehicle.imageIds || [],
      createdAt: vehicle.createdAt || Date.now(),
    },
    images,
    sourceAccountId: active.id,
    sourceAccountName: active.name,
    archivedAt: Date.now(),
  };

  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? entry : item))
      : [entry, ...existing];
  await setHeavyItem(GLOBAL_POLANCO_CATALOG_IDB_KEY, next.slice(0, 200));
}

/**
 * Harvests all Shopit items (including purchased items sitting in Storage!) and all
 * Polanco Motors vehicles (including purchased cars sitting in The Garage!) from the
 * active iCloud account into the global cross-iCloud catalog pool as unpurchased items.
 */
export async function harvestCurrentAccountCatalogsToGlobal(): Promise<void> {
  const active = getActiveICloudAccount();
  const accMeta = { id: active.id, name: active.icloudName };

  // 1. Harvest active Shopit storefront products
  try {
    const shopitProducts = await readShopitProductsFromIDB();
    for (const prod of shopitProducts) {
      await archiveShopitProductToGlobalCatalog(prod, accMeta);
    }
  } catch {
    // ignore
  }

  // 2. Harvest previously purchased Shopit items from Storage inventory so they remain available unpurchased!
  try {
    const invRaw = localStorage.getItem('storage_inventory');
    if (invRaw) {
      const parsed = JSON.parse(invRaw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (!item || typeof item !== 'object' || !item.name) continue;
          const imgList = Array.isArray(item.images)
            ? item.images.filter((s: unknown) => typeof s === 'string' && s.length > 0)
            : typeof item.image === 'string' && item.image
              ? [item.image]
              : [];
          if (imgList.length === 0) continue;
          const usdPrice =
            typeof item.usdPrice === 'number'
              ? item.usdPrice
              : typeof item.purchasePrice === 'number'
                ? item.purchaseCurrency === 'NGN'
                  ? Math.round((item.purchasePrice / 1500) * 100) / 100
                  : item.purchasePrice
                : 0;
          const prodId = String(item.productId || item.originalProductId || `bought_${item.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`);
          const reconstructed: ShopitProduct = {
            id: prodId,
            name: String(item.name),
            usdPrice,
            price: usdPrice * 1500,
            category: String(item.category || 'Collectibles'),
            units: 10,
            stock: 10,
            image: imgList[0],
            images: imgList,
            description: String(item.description || ''),
            rating: Number(item.rating) || 4.8,
            createdAt: Date.now(),
          };
          await archiveShopitProductToGlobalCatalog(reconstructed, accMeta);
        }
      }
    }
  } catch {
    // ignore
  }

  // 3. Harvest active Polanco Motors showroom vehicles
  try {
    const polancoInv = readPolancoInventory();
    for (const v of polancoInv) {
      await archivePolancoVehicleToGlobalCatalog(v, undefined, accMeta);
    }
  } catch {
    // ignore
  }

  // 4. Harvest previously purchased Polanco vehicles from The Garage so they appear UNPURCHASED in other iClouds!
  try {
    const garageCars = readUserGarage();
    for (const g of garageCars) {
      if (!g || !g.name) continue;
      const sourceVehId = g.id;
      const imgs = await loadVehicleImagesFromDB(sourceVehId, g.imageIds);
      const asShowroomCar: PolancoVehicle = {
        id: sourceVehId,
        name: g.name,
        carType: g.carType || 'SUV',
        condition: g.condition || 'Brand New',
        country: g.country || (g.breakdown?.isForeign ? 'Abroad' : 'Nigeria'),
        description: g.description || `${g.name} — luxury dealership vehicle.`,
        price: Number(g.price) || 0,
        imageCount: imgs.length || g.imageCount || (g.imageIds?.length ?? 0),
        imageIds: g.imageIds || [],
        createdAt: g.purchasedAt || Date.now(),
      };
      await archivePolancoVehicleToGlobalCatalog(asShowroomCar, imgs, accMeta);
    }
  } catch {
    // ignore
  }
}

export interface AvailableAppCatalogUpdates {
  shopit: SharedShopitCatalogEntry[];
  polanco: SharedPolancoCatalogEntry[];
  sourceAccounts: Array<{ id: string; name: string }>;
}

/**
 * Computes which Shopit items & Polanco Motors vehicles exist in OTHER iCloud accounts
 * (or were purchased in another account) and can be loaded into the current iCloud account
 * via App Store -> Updates.
 */
export async function getAvailableAppStoreCatalogUpdates(
  filterSourceAccountId: string = 'all'
): Promise<AvailableAppCatalogUpdates> {
  // Ensure current account's data is harvested first too
  await harvestCurrentAccountCatalogsToGlobal();

  const active = getActiveICloudAccount();
  const [globalShopit, globalPolanco, currentShopit] = await Promise.all([
    readGlobalShopitCatalog(),
    readGlobalPolancoCatalog(),
    readShopitProductsFromIDB(),
  ]);
  const currentPolanco = readPolancoInventory();

  const currentShopitNames = new Set(
    currentShopit.map((p) => `${p.id}|${p.name.trim().toLowerCase()}`)
  );
  const currentShopitIds = new Set(currentShopit.map((p) => p.id));
  const currentShopitOnlyNames = new Set(currentShopit.map((p) => p.name.trim().toLowerCase()));

  const currentPolancoIds = new Set(currentPolanco.map((v) => v.id));
  const currentPolancoNames = new Set(currentPolanco.map((v) => v.name.trim().toLowerCase()));

  const sourceAccMap = new Map<string, string>();
  const allAccounts = readICloudAccounts();
  for (const a of allAccounts) {
    if (a.id !== active.id) sourceAccMap.set(a.id, a.icloudName);
  }
  for (const s of globalShopit) {
    if (s.sourceAccountId !== active.id) sourceAccMap.set(s.sourceAccountId, s.sourceAccountName);
  }
  for (const p of globalPolanco) {
    if (p.sourceAccountId !== active.id) sourceAccMap.set(p.sourceAccountId, p.sourceAccountName);
  }

  const seenShopit = new Set<string>();
  const shopitUpdates: SharedShopitCatalogEntry[] = [];
  for (const entry of globalShopit) {
    if (entry.sourceAccountId === active.id) continue;
    if (filterSourceAccountId !== 'all' && entry.sourceAccountId !== filterSourceAccountId) continue;
    const nameKey = entry.product.name.trim().toLowerCase();
    if (
      currentShopitIds.has(entry.product.id) ||
      currentShopitOnlyNames.has(nameKey) ||
      currentShopitNames.has(`${entry.product.id}|${nameKey}`) ||
      seenShopit.has(nameKey)
    ) {
      continue;
    }
    seenShopit.add(nameKey);
    shopitUpdates.push(entry);
  }

  const seenPolanco = new Set<string>();
  const polancoUpdates: SharedPolancoCatalogEntry[] = [];
  for (const entry of globalPolanco) {
    if (entry.sourceAccountId === active.id) continue;
    if (filterSourceAccountId !== 'all' && entry.sourceAccountId !== filterSourceAccountId) continue;
    const nameKey = entry.vehicle.name.trim().toLowerCase();
    if (
      currentPolancoIds.has(entry.vehicle.id) ||
      currentPolancoNames.has(nameKey) ||
      seenPolanco.has(nameKey)
    ) {
      continue;
    }
    seenPolanco.add(nameKey);
    polancoUpdates.push(entry);
  }

  return {
    shopit: shopitUpdates,
    polanco: polancoUpdates,
    sourceAccounts: Array.from(sourceAccMap.entries()).map(([id, name]) => ({ id, name })),
  };
}

/**
 * Loads Shopit catalog items from other iCloud accounts into the current iCloud account
 * as completely UNPURCHASED, full-stock items!
 */
export async function applyShopitCatalogUpdate(
  filterSourceAccountId: string = 'all'
): Promise<number> {
  const updates = await getAvailableAppStoreCatalogUpdates(filterSourceAccountId);
  if (updates.shopit.length === 0) return 0;

  const existing = await readShopitProductsFromIDB();
  const imported: ShopitProduct[] = updates.shopit.map((entry) => ({
    ...entry.product,
    units: Math.max(10, Number(entry.product.units || entry.product.stock || 10)),
    stock: Math.max(10, Number(entry.product.stock || entry.product.units || 10)),
    createdAt: Date.now(),
  }));

  await saveShopitProductsToIDB([...imported, ...existing]);
  window.dispatchEvent(new Event(SHOPIT_PRODUCTS_UPDATED_EVENT));
  return imported.length;
}

/**
 * Loads Polanco Motors vehicles from other iCloud accounts into the current iCloud account's
 * dealership showroom as UNPURCHASED available cars (restoring all photos into IndexedDB)!
 */
export async function applyPolancoCatalogUpdate(
  filterSourceAccountId: string = 'all'
): Promise<number> {
  const updates = await getAvailableAppStoreCatalogUpdates(filterSourceAccountId);
  if (updates.polanco.length === 0) return 0;

  const existing = readPolancoInventory();
  const imported: PolancoVehicle[] = [];

  for (const entry of updates.polanco) {
    let imageIds = entry.vehicle.imageIds || [];
    if (entry.images && entry.images.length > 0) {
      imageIds = await saveVehicleImagesToDB(entry.vehicle.id, entry.images);
    }
    imported.push({
      ...entry.vehicle,
      imageIds,
      imageCount: imageIds.length || entry.vehicle.imageCount || 0,
      createdAt: Date.now(),
    });
  }

  writePolancoInventory([...imported, ...existing]);
  window.dispatchEvent(new Event(POLANCO_INVENTORY_EVENT));
  return imported.length;
}

// =========================================================================
// PER-ICLOUD SNAPSHOT SAVE / RESTORE & SELECTIVE RESET ENGINE
// =========================================================================

export async function saveCurrentICloudSnapshot(): Promise<void> {
  const active = getActiveICloudAccount();
  await harvestCurrentAccountCatalogsToGlobal();

  const localStorageData: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || GLOBAL_RESERVED_LS_KEYS.has(k)) continue;
    const v = localStorage.getItem(k);
    if (v !== null) localStorageData[k] = v;
  }

  const shopitProducts = await readShopitProductsFromIDB();
  const polancoVehicleImages: Record<string, string[]> = {};
  const inv = readPolancoInventory();
  for (const v of inv) {
    const imgs = await loadVehicleImagesFromDB(v.id, v.imageIds);
    if (imgs.length > 0) polancoVehicleImages[v.id] = imgs;
  }
  const garage = readUserGarage();
  for (const g of garage) {
    const vid = g.id;
    if (!polancoVehicleImages[vid]) {
      const imgs = await loadVehicleImagesFromDB(vid, g.imageIds);
      if (imgs.length > 0) polancoVehicleImages[vid] = imgs;
    }
  }

  const uploadedPhotos =
    (await getHeavyItem<{ id: string; name: string; dataUrl: string; addedAt: string }[]>('ios_uploaded_photos')) || undefined;
  const systemWallpaper =
    (await getHeavyItem<string>('systemWallpaper')) ||
    localStorage.getItem('systemWallpaper') ||
    null;

  const snapshot: ICloudDeviceSnapshot = {
    accountId: active.id,
    savedAt: Date.now(),
    localStorageData,
    shopitProducts,
    polancoVehicleImages,
    uploadedPhotos,
    systemWallpaper,
  };

  await setHeavyItem(`icloud_snapshot_${active.id}`, snapshot);
}

function keyMatchesAppGroup(key: string, group: ResettableAppGroup): boolean {
  if (group.exactKeys.includes(key)) return true;
  return group.prefixes.some((p) => key.startsWith(p));
}

/**
 * Resets all apps NOT included in `keptAppIds` while preserving the current iCloud
 * account safely as a snapshot & harvesting its Shopit/Polanco catalogs first.
 */
export async function executeSelectiveDeviceReset(keptAppIds: string[]): Promise<void> {
  // 1. Always archive current account & catalogs before wiping unselected apps
  await saveCurrentICloudSnapshot();

  const keptSet = new Set(keptAppIds);
  const keptGroups = RESETTABLE_APP_GROUPS.filter((g) => keptSet.has(g.id));

  // Collect keys to remove (everything not reserved and not matched by a kept app)
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || GLOBAL_RESERVED_LS_KEYS.has(k)) continue;
    const isKept = keptGroups.some((g) => keyMatchesAppGroup(k, g));
    if (!isKept) {
      keysToRemove.push(k);
    }
  }

  for (const k of keysToRemove) {
    localStorage.removeItem(k);
  }

  // Clear Shopit IDB if Shopit was NOT kept
  if (!keptSet.has('shopit')) {
    await saveShopitProductsToIDB([]);
    await removeHeavyItem(SHOPIT_PENDING_TX_IDB_KEY);
  }

  // Clear Photos IDB if Photos was NOT kept
  if (!keptSet.has('photos')) {
    await removeHeavyItem('ios_photos');
    await removeHeavyItem('ios_uploaded_photos');
  }

  // Clear custom Wallpaper from IDB if Active Wallpaper was NOT kept
  if (!keptSet.has('wallpaper')) {
    await removeHeavyItem('systemWallpaper');
  }
}

/**
 * Completes the Setup Assistant (used after Reset iPhone OR Add iCloud Account):
 * creates the new iCloud account, stores optional avatar, sets device Mail email & display name.
 */
export async function completeICloudSetupAndActivate(params: {
  icloudName: string;
  icloudEmail: string;
  mailEmail: string;
  mailName: string;
  avatarDataUrl?: string | null;
  resetAllAppsFirst?: boolean;
}): Promise<ICloudAccountProfile> {
  if (params.resetAllAppsFirst) {
    await executeSelectiveDeviceReset([]);
  }

  const now = Date.now();
  const cleanICloudName = params.icloudName.trim() || params.mailName.trim() || 'iPhone User';
  const cleanMailEmail = params.mailEmail.trim() || 'user@icloud.com';
  const cleanMailName = params.mailName.trim() || cleanICloudName;
  const cleanICloudEmail =
    params.icloudEmail.trim() ||
    `${cleanICloudName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}@icloud.com`;

  const newProfile: ICloudAccountProfile = {
    id: `icloud_${now}_${Math.random().toString(36).slice(2, 6)}`,
    icloudName: cleanICloudName,
    icloudEmail: cleanICloudEmail,
    mailEmail: cleanMailEmail,
    mailName: cleanMailName,
    hasAvatar: !!params.avatarDataUrl,
    createdAt: now,
    lastActiveAt: now,
  };

  const accounts = readICloudAccounts();
  writeICloudAccounts([newProfile, ...accounts]);
  localStorage.setItem(ICLOUD_ACTIVE_ID_KEY, newProfile.id);

  if (params.avatarDataUrl) {
    await setHeavyItem(`icloud_avatar_${newProfile.id}`, params.avatarDataUrl);
  }

  applyProfileIdentityToDevice(newProfile);

  // If Mail inbox is empty/reset, seed a clean welcome email addressed to the new Email Account
  if (!localStorage.getItem('ios_mails')) {
    const welcomeMails = [
      {
        id: `mail_welcome_${now}`,
        sender: 'Apple iCloud',
        subject: `Welcome to iCloud, ${cleanMailName}`,
        preview: `Your iPhone is now configured with ${cleanMailEmail}.`,
        body: `Hi ${cleanMailName},\n\nYour Apple Account (${cleanICloudEmail}) and Mail address (${cleanMailEmail}) are now active on this iPhone.\n\nYou can switch between iCloud accounts anytime in Settings or sync Shopit and Polanco Motors catalogs from App Store > Updates.\n\nApple Support`,
        time: 'Just now',
        read: false,
      },
    ];
    localStorage.setItem('ios_mails', JSON.stringify(welcomeMails));
  }

  await saveCurrentICloudSnapshot();
  window.dispatchEvent(new Event(ICLOUD_UPDATED_EVENT));
  return newProfile;
}

/**
 * Switches cleanly from the current iCloud account to another saved iCloud account.
 */
export async function switchToICloudAccount(targetAccountId: string): Promise<ICloudAccountProfile | null> {
  const accounts = readICloudAccounts();
  const target = accounts.find((a) => a.id === targetAccountId);
  if (!target) return null;

  const currentId = getActiveICloudAccountId();
  if (currentId === targetAccountId) return target;

  // 1. Save full snapshot of current account
  await saveCurrentICloudSnapshot();

  // 2. Wipe all non-reserved localStorage keys
  const keysToClear: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && !GLOBAL_RESERVED_LS_KEYS.has(k)) keysToClear.push(k);
  }
  keysToClear.forEach((k) => localStorage.removeItem(k));

  // 3. Restore target snapshot if available
  const snapshot = await getHeavyItem<ICloudDeviceSnapshot>(`icloud_snapshot_${target.id}`);
  if (snapshot) {
    for (const [k, v] of Object.entries(snapshot.localStorageData || {})) {
      if (!GLOBAL_RESERVED_LS_KEYS.has(k)) {
        try {
          localStorage.setItem(k, v);
        } catch {
          // ignore
        }
      }
    }
    await saveShopitProductsToIDB(Array.isArray(snapshot.shopitProducts) ? snapshot.shopitProducts : []);
    if (snapshot.polancoVehicleImages) {
      for (const [vid, imgs] of Object.entries(snapshot.polancoVehicleImages)) {
        if (Array.isArray(imgs) && imgs.length > 0) {
          await saveVehicleImagesToDB(vid, imgs);
        }
      }
    }
    if (Array.isArray(snapshot.uploadedPhotos)) {
      await setHeavyItem('ios_uploaded_photos', snapshot.uploadedPhotos);
    }
    if (snapshot.systemWallpaper) {
      await setHeavyItem('systemWallpaper', snapshot.systemWallpaper);
    }
  } else {
    await saveShopitProductsToIDB([]);
  }

  // 4. Mark target active and apply identity
  localStorage.setItem(ICLOUD_ACTIVE_ID_KEY, target.id);
  const updatedAccounts = accounts.map((a) =>
    a.id === target.id ? { ...a, lastActiveAt: Date.now() } : a
  );
  writeICloudAccounts(updatedAccounts);
  applyProfileIdentityToDevice(target);

  window.dispatchEvent(new Event(SHOPIT_PRODUCTS_UPDATED_EVENT));
  window.dispatchEvent(new Event(POLANCO_INVENTORY_EVENT));
  window.dispatchEvent(new Event('monipay_external_update'));
  window.dispatchEvent(new Event(ICLOUD_UPDATED_EVENT));

  return target;
}
