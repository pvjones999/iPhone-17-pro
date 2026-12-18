import { useState, useEffect, useCallback } from 'react';
import { INITIAL_APPS, DOCK_APPS } from '../data';
import { AppStoreItem } from '../types';

export type DeviceModel =
  | 'standard'
  | 'iPhone16'
  | 'iPhone16Plus'
  | 'iPhone16Pro'
  | 'iPhone17Pro'
  | 'iPhone17Air';

export type ShopitDeviceModelLabel =
  | 'iPhone 16 Pro'
  | 'iPhone 16 Plus'
  | 'iPhone 16'
  | 'iPhone 17 Pro'
  | 'iPhone 17 Air';

export type PhoneChassisColor =
  | 'orange'
  | 'skyblue'
  | 'silver'
  | 'lightgold'
  | 'cloudwhite'
  | 'spaceblack'
  | 'deserttitanium'
  | 'naturaltitanium'
  | 'whitetitanium'
  | 'blacktitanium'
  | 'ultramarine'
  | 'teal'
  | 'pink'
  | 'white'
  | 'black';

export type DeviceStorageCapacity = '128GB' | '256GB' | '512GB' | '1TB';

export const DEVICE_STORAGE_OPTIONS: DeviceStorageCapacity[] = ['256GB', '512GB', '1TB'];
export const IPHONE_16_STORAGE_OPTIONS: DeviceStorageCapacity[] = ['128GB', '256GB', '512GB'];

export const ALL_CHASSIS_COLORS: PhoneChassisColor[] = [
  'orange',
  'skyblue',
  'silver',
  'lightgold',
  'cloudwhite',
  'spaceblack',
  'deserttitanium',
  'naturaltitanium',
  'whitetitanium',
  'blacktitanium',
  'ultramarine',
  'teal',
  'pink',
  'white',
  'black',
];

export const IPHONE_16_PRO_COLORS: PhoneChassisColor[] = [
  'deserttitanium',
  'naturaltitanium',
  'whitetitanium',
  'blacktitanium',
];

export const IPHONE_16_COLORS: PhoneChassisColor[] = [
  'ultramarine',
  'teal',
  'pink',
  'white',
  'black',
];

export const IPHONE_17_PRO_COLORS: PhoneChassisColor[] = ['orange', 'skyblue', 'silver'];
export const IPHONE_17_AIR_COLORS: PhoneChassisColor[] = [
  'skyblue',
  'lightgold',
  'cloudwhite',
  'spaceblack',
];

export const PHONE_CHASSIS_COLOR_OPTIONS: Array<{
  id: PhoneChassisColor;
  label: string;
  swatchStyle: string;
  accentHex: string;
}> = [
  {
    id: 'deserttitanium',
    label: 'Desert Titanium',
    swatchStyle: 'linear-gradient(145deg, #e7d1bd 0%, #c19e82 100%)',
    accentHex: '#c9a68a',
  },
  {
    id: 'naturaltitanium',
    label: 'Natural Titanium',
    swatchStyle: 'linear-gradient(145deg, #d7d5ce 0%, #9b988e 100%)',
    accentHex: '#aba89e',
  },
  {
    id: 'whitetitanium',
    label: 'White Titanium',
    swatchStyle: 'linear-gradient(145deg, #ffffff 0%, #e4e6ea 100%)',
    accentHex: '#eceef2',
  },
  {
    id: 'blacktitanium',
    label: 'Black Titanium',
    swatchStyle: 'linear-gradient(145deg, #4b4d52 0%, #1d1e21 100%)',
    accentHex: '#2f3136',
  },
  {
    id: 'ultramarine',
    label: 'Ultramarine',
    swatchStyle: 'linear-gradient(145deg, #98a8ff 0%, #5c6ef2 100%)',
    accentHex: '#7384f8',
  },
  {
    id: 'teal',
    label: 'Teal',
    swatchStyle: 'linear-gradient(145deg, #9adbd4 0%, #52aba3 100%)',
    accentHex: '#6ec0b8',
  },
  {
    id: 'pink',
    label: 'Pink',
    swatchStyle: 'linear-gradient(145deg, #f8a9dc 0%, #df6cb4 100%)',
    accentHex: '#eb83c5',
  },
  {
    id: 'white',
    label: 'White',
    swatchStyle: 'linear-gradient(145deg, #ffffff 0%, #e8ecf2 100%)',
    accentHex: '#f1f5f9',
  },
  {
    id: 'black',
    label: 'Black',
    swatchStyle: 'linear-gradient(145deg, #424449 0%, #17181c 100%)',
    accentHex: '#27292e',
  },
  {
    id: 'orange',
    label: 'Orange',
    swatchStyle: 'linear-gradient(145deg, #f8934e 0%, #dc611e 100%)',
    accentHex: '#e87735',
  },
  {
    id: 'skyblue',
    label: 'Sky Blue',
    swatchStyle: 'linear-gradient(145deg, #9ed5ff 0%, #4b9ee2 100%)',
    accentHex: '#63b3ed',
  },
  {
    id: 'silver',
    label: 'Silver',
    swatchStyle: 'linear-gradient(145deg, #f4f6f8 0%, #b8bfc9 100%)',
    accentHex: '#cbd5e1',
  },
  {
    id: 'lightgold',
    label: 'Light Gold',
    swatchStyle: 'linear-gradient(145deg, #fcf6e3 0%, #dfcf9f 100%)',
    accentHex: '#dfcf9f',
  },
  {
    id: 'cloudwhite',
    label: 'Cloud White',
    swatchStyle: 'linear-gradient(145deg, #ffffff 0%, #e4e8ef 100%)',
    accentHex: '#f1f5f9',
  },
  {
    id: 'spaceblack',
    label: 'Space Black',
    swatchStyle: 'linear-gradient(145deg, #3c3e42 0%, #141518 100%)',
    accentHex: '#27272a',
  },
];

export function isValidChassisColor(raw: unknown): raw is PhoneChassisColor {
  return typeof raw === 'string' && ALL_CHASSIS_COLORS.includes(raw as PhoneChassisColor);
}

export function getColorsForDeviceModel(
  model: ShopitDeviceModelLabel | DeviceModel
): typeof PHONE_CHASSIS_COLOR_OPTIONS {
  let allowed: PhoneChassisColor[];
  if (model === 'iPhone 16 Pro' || model === 'iPhone16Pro') {
    allowed = IPHONE_16_PRO_COLORS;
  } else if (
    model === 'iPhone 16' ||
    model === 'iPhone16' ||
    model === 'iPhone 16 Plus' ||
    model === 'iPhone16Plus'
  ) {
    allowed = IPHONE_16_COLORS;
  } else if (model === 'iPhone 17 Air' || model === 'iPhone17Air') {
    allowed = IPHONE_17_AIR_COLORS;
  } else {
    allowed = IPHONE_17_PRO_COLORS;
  }
  return PHONE_CHASSIS_COLOR_OPTIONS.filter((opt) => allowed.includes(opt.id));
}

export function getStorageOptionsForDeviceModel(
  model: ShopitDeviceModelLabel | DeviceModel
): DeviceStorageCapacity[] {
  if (
    model === 'iPhone 16 Pro' ||
    model === 'iPhone16Pro' ||
    model === 'iPhone 16 Plus' ||
    model === 'iPhone16Plus' ||
    model === 'iPhone 16' ||
    model === 'iPhone16'
  ) {
    return IPHONE_16_STORAGE_OPTIONS;
  }
  return DEVICE_STORAGE_OPTIONS;
}

export function toDeviceModel(
  modelLabel?: string | null
): 'iPhone16' | 'iPhone16Plus' | 'iPhone16Pro' | 'iPhone17Air' | 'iPhone17Pro' {
  if (modelLabel === 'iPhone 16 Pro' || modelLabel === 'iPhone16Pro') return 'iPhone16Pro';
  if (modelLabel === 'iPhone 16 Plus' || modelLabel === 'iPhone16Plus') return 'iPhone16Plus';
  if (modelLabel === 'iPhone 16' || modelLabel === 'iPhone16') return 'iPhone16';
  if (modelLabel === 'iPhone 17 Air' || modelLabel === 'iPhone17Air') return 'iPhone17Air';
  return 'iPhone17Pro';
}

export function formatDeviceModelLabel(model: DeviceModel): string {
  if (model === 'iPhone16Pro') return 'iPhone 16 Pro';
  if (model === 'iPhone16Plus') return 'iPhone 16 Plus';
  if (model === 'iPhone16') return 'iPhone 16';
  if (model === 'iPhone17Air') return 'iPhone 17 Air';
  if (model === 'iPhone17Pro') return 'iPhone 17 Pro';
  return 'iPhone 17';
}

export type ActionButtonSystemAction =
  | 'screenshot'
  | 'screen-record'
  | 'flashlight'
  | 'toggle-mute';

export type ActionButtonConfig =
  | {
      type: 'system';
      action: ActionButtonSystemAction;
      label: string;
    }
  | {
      type: 'app';
      appId: string;
      appName: string;
    };

export interface ActionButtonSystemOption {
  action: ActionButtonSystemAction;
  label: string;
  description: string;
}

export interface InstalledAppOption {
  id: string;
  name: string;
  color: string;
}

export const DEVICE_MODEL_STORAGE_KEY = 'deviceModel';
export const ACTION_BUTTON_CONFIG_STORAGE_KEY = 'actionButtonConfig';
export const FLASHLIGHT_STORAGE_KEY = 'cc_flashlight';
export const PHONE_CHASSIS_COLOR_STORAGE_KEY = 'ios_phone_chassis_color';
export const DEVICE_STORAGE_KEY = 'ios_device_storage';
export const DEVICE_NAME_STORAGE_KEY = 'ios_device_name';
export const DEVICE_NAME_CUSTOM_KEY = 'ios_device_name_custom';

export const DEVICE_MODEL_UPDATED_EVENT = 'ios_device_model_updated';
export const ACTION_BUTTON_UPDATED_EVENT = 'ios_action_button_updated';
export const FLASHLIGHT_UPDATED_EVENT = 'cc_flashlight_change';
export const PHONE_CHASSIS_COLOR_UPDATED_EVENT = 'ios_phone_chassis_color_updated';
export const DEVICE_STORAGE_UPDATED_EVENT = 'ios_device_storage_updated';
export const DEVICE_NAME_UPDATED_EVENT = 'ios_device_name_updated';

export const SYSTEM_ACTION_OPTIONS: ActionButtonSystemOption[] = [
  {
    action: 'screenshot',
    label: 'Screenshot',
    description: 'Capture & download current screen immediately',
  },
  {
    action: 'screen-record',
    label: 'Screen Record',
    description: 'Start or stop screen video recording',
  },
  {
    action: 'flashlight',
    label: 'Flashlight',
    description: 'Toggle the rear LED torch on or off',
  },
  {
    action: 'toggle-mute',
    label: 'Toggle Mute',
    description: 'Switch between Ring and Silent mode',
  },
];

export const DEFAULT_ACTION_BUTTON_CONFIG: ActionButtonConfig = {
  type: 'system',
  action: 'screenshot',
  label: 'Screenshot',
};

export function readDeviceModel(): DeviceModel {
  try {
    const raw = localStorage.getItem(DEVICE_MODEL_STORAGE_KEY);
    if (raw === 'iPhone16') return 'iPhone16';
    if (raw === 'iPhone16Plus') return 'iPhone16Plus';
    if (raw === 'iPhone16Pro') return 'iPhone16Pro';
    if (raw === 'iPhone17Air') return 'iPhone17Air';
    if (raw === 'standard') return 'standard';
    return 'iPhone17Pro';
  } catch {
    return 'iPhone17Pro';
  }
}

export function setDeviceModel(model: DeviceModel): void {
  try {
    localStorage.setItem(DEVICE_MODEL_STORAGE_KEY, model);
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(new CustomEvent(DEVICE_MODEL_UPDATED_EVENT, { detail: { model } }));
}

export function readPhoneChassisColor(): PhoneChassisColor {
  try {
    const raw = localStorage.getItem(PHONE_CHASSIS_COLOR_STORAGE_KEY);
    if (isValidChassisColor(raw)) {
      return raw;
    }
    return 'orange';
  } catch {
    return 'orange';
  }
}

export function setPhoneChassisColor(color: PhoneChassisColor): void {
  try {
    localStorage.setItem(PHONE_CHASSIS_COLOR_STORAGE_KEY, color);
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(
    new CustomEvent(PHONE_CHASSIS_COLOR_UPDATED_EVENT, { detail: { color } })
  );
}

export function readDeviceStorage(): DeviceStorageCapacity {
  try {
    const raw = localStorage.getItem(DEVICE_STORAGE_KEY);
    if (raw === '128GB' || raw === '256GB' || raw === '512GB' || raw === '1TB') {
      return raw;
    }
    return '256GB';
  } catch {
    return '256GB';
  }
}

export function setDeviceStorage(storage: DeviceStorageCapacity): void {
  try {
    localStorage.setItem(DEVICE_STORAGE_KEY, storage);
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(
    new CustomEvent(DEVICE_STORAGE_UPDATED_EVENT, { detail: { storage } })
  );
}

export function formatDefaultDeviceName(
  firstName?: string | null,
  model: DeviceModel = readDeviceModel()
): string {
  let cleanFirst = (firstName || '').trim().split(/\s+/)[0] || '';
  if (!cleanFirst) {
    try {
      cleanFirst = (localStorage.getItem('ios_firstName') || 'Edward').trim().split(/\s+/)[0] || 'Edward';
    } catch {
      cleanFirst = 'Edward';
    }
  }
  const modelLabel = formatDeviceModelLabel(model);
  return `${cleanFirst}'s ${modelLabel}`;
}

export function readDeviceName(firstNameFallback?: string): string {
  try {
    const saved = localStorage.getItem(DEVICE_NAME_STORAGE_KEY);
    if (saved && saved.trim().length > 0) {
      return saved;
    }
  } catch {
    // ignore
  }
  return formatDefaultDeviceName(firstNameFallback);
}

export function setDeviceName(name: string, markCustom = true): void {
  try {
    localStorage.setItem(DEVICE_NAME_STORAGE_KEY, name);
    if (markCustom) {
      localStorage.setItem(DEVICE_NAME_CUSTOM_KEY, 'true');
    } else {
      localStorage.removeItem(DEVICE_NAME_CUSTOM_KEY);
    }
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(DEVICE_NAME_UPDATED_EVENT, { detail: { name } }));
}

export function isDeviceNameCustomized(): boolean {
  try {
    return localStorage.getItem(DEVICE_NAME_CUSTOM_KEY) === 'true';
  } catch {
    return false;
  }
}

export function readActionButtonConfig(): ActionButtonConfig {
  try {
    const raw = localStorage.getItem(ACTION_BUTTON_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_ACTION_BUTTON_CONFIG;

    // Support both JSON object and plain string fallback
    if (raw.startsWith('{')) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.type === 'system' && typeof parsed.action === 'string') {
        const matched = SYSTEM_ACTION_OPTIONS.find((opt) => opt.action === parsed.action);
        if (matched) {
          return { type: 'system', action: matched.action, label: matched.label };
        }
      }
      if (parsed && parsed.type === 'app' && typeof parsed.appId === 'string') {
        return {
          type: 'app',
          appId: parsed.appId,
          appName: typeof parsed.appName === 'string' ? parsed.appName : parsed.appId,
        };
      }
    } else {
      const matched = SYSTEM_ACTION_OPTIONS.find((opt) => opt.action === raw);
      if (matched) {
        return { type: 'system', action: matched.action, label: matched.label };
      }
    }
  } catch {
    // fallback to default
  }
  return DEFAULT_ACTION_BUTTON_CONFIG;
}

export function saveActionButtonConfig(config: ActionButtonConfig): void {
  try {
    localStorage.setItem(ACTION_BUTTON_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(new CustomEvent(ACTION_BUTTON_UPDATED_EVENT, { detail: { config } }));
}

export function getInstalledSimulatorApps(storeItems: AppStoreItem[] = []): InstalledAppOption[] {
  const seen = new Set<string>();
  const result: InstalledAppOption[] = [];

  const pushApp = (id: string, name: string, color: string) => {
    if (!id || seen.has(id)) return;
    seen.add(id);
    result.push({ id, name, color });
  };

  for (const app of INITIAL_APPS) {
    pushApp(app.id, app.name, app.color);
  }
  for (const app of DOCK_APPS) {
    pushApp(app.id, app.name, app.color);
  }
  // Built-in Calculator present on Home Screen grid
  pushApp('calculator', 'Calculator', 'bg-zinc-900');

  // Dynamically include installed App Store apps (e.g., YouTube, Spotify, Figma Mobile)
  for (const item of storeItems) {
    if (item.isInstalled) {
      pushApp(item.id, item.name, item.iconColor || 'bg-zinc-800');
    }
  }

  return result;
}

export function formatActionButtonSummary(config: ActionButtonConfig): string {
  if (config.type === 'app') {
    return `Open ${config.appName}`;
  }
  const sys = SYSTEM_ACTION_OPTIONS.find((o) => o.action === config.action);
  return sys ? sys.label : config.label;
}

export function useHardwareState() {
  const [deviceModel, setDeviceModelState] = useState<DeviceModel>(() => readDeviceModel());
  const [actionButtonConfig, setActionButtonConfigState] = useState<ActionButtonConfig>(() =>
    readActionButtonConfig()
  );
  const [chassisColor, setChassisColorState] = useState<PhoneChassisColor>(() =>
    readPhoneChassisColor()
  );
  const [deviceStorage, setDeviceStorageState] = useState<DeviceStorageCapacity>(() =>
    readDeviceStorage()
  );
  const [deviceName, setDeviceNameState] = useState<string>(() => readDeviceName());

  useEffect(() => {
    const syncModel = () => setDeviceModelState(readDeviceModel());
    const syncAction = () => setActionButtonConfigState(readActionButtonConfig());
    const syncColor = () => setChassisColorState(readPhoneChassisColor());
    const syncStorage = () => setDeviceStorageState(readDeviceStorage());
    const syncName = () => setDeviceNameState(readDeviceName());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === DEVICE_MODEL_STORAGE_KEY || e.key === null) syncModel();
      if (e.key === ACTION_BUTTON_CONFIG_STORAGE_KEY || e.key === null) syncAction();
      if (e.key === PHONE_CHASSIS_COLOR_STORAGE_KEY || e.key === null) syncColor();
      if (e.key === DEVICE_STORAGE_KEY || e.key === null) syncStorage();
      if (e.key === DEVICE_NAME_STORAGE_KEY || e.key === null) syncName();
    };

    window.addEventListener(DEVICE_MODEL_UPDATED_EVENT, syncModel);
    window.addEventListener(ACTION_BUTTON_UPDATED_EVENT, syncAction);
    window.addEventListener(PHONE_CHASSIS_COLOR_UPDATED_EVENT, syncColor);
    window.addEventListener(DEVICE_STORAGE_UPDATED_EVENT, syncStorage);
    window.addEventListener(DEVICE_NAME_UPDATED_EVENT, syncName);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener(DEVICE_MODEL_UPDATED_EVENT, syncModel);
      window.removeEventListener(ACTION_BUTTON_UPDATED_EVENT, syncAction);
      window.removeEventListener(PHONE_CHASSIS_COLOR_UPDATED_EVENT, syncColor);
      window.removeEventListener(DEVICE_STORAGE_UPDATED_EVENT, syncStorage);
      window.removeEventListener(DEVICE_NAME_UPDATED_EVENT, syncName);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const upgradeToIPhone17Pro = useCallback(() => {
    setDeviceModel('iPhone17Pro');
    setDeviceModelState('iPhone17Pro');
    if (!isDeviceNameCustomized()) {
      const nextDefault = formatDefaultDeviceName(undefined, 'iPhone17Pro');
      setDeviceName(nextDefault, false);
      setDeviceNameState(nextDefault);
    }
  }, []);

  const updateActionButtonConfig = useCallback((config: ActionButtonConfig) => {
    saveActionButtonConfig(config);
    setActionButtonConfigState(config);
  }, []);

  const updateChassisColor = useCallback((color: PhoneChassisColor) => {
    setPhoneChassisColor(color);
    setChassisColorState(color);
  }, []);

  const updateDeviceStorage = useCallback((storage: DeviceStorageCapacity) => {
    setDeviceStorage(storage);
    setDeviceStorageState(storage);
  }, []);

  const updateDeviceName = useCallback((name: string) => {
    setDeviceName(name, true);
    setDeviceNameState(name);
  }, []);

  return {
    deviceModel,
    isIPhone16: deviceModel === 'iPhone16',
    isIPhone16Plus: deviceModel === 'iPhone16Plus',
    isIPhone16Pro: deviceModel === 'iPhone16Pro',
    isIPhone17Pro: deviceModel === 'iPhone17Pro',
    isIPhone17Air: deviceModel === 'iPhone17Air',
    upgradeToIPhone17Pro,
    actionButtonConfig,
    updateActionButtonConfig,
    chassisColor,
    updateChassisColor,
    deviceStorage,
    updateDeviceStorage,
    deviceName,
    updateDeviceName,
  };
}
