import { useState, useEffect, useCallback } from 'react';
import { INITIAL_APPS, DOCK_APPS } from '../data';
import { AppStoreItem } from '../types';

export type DeviceModel =
  | 'standard'
  | 'iPhone16'
  | 'iPhone16Plus'
  | 'iPhone16Pro'
  | 'iPhone17Pro'
  | 'iPhone17Air'
  | 'android';

export type ShopitDeviceModelLabel =
  | 'iPhone 16 Pro'
  | 'iPhone 16 Plus'
  | 'iPhone 16'
  | 'iPhone 17 Pro'
  | 'iPhone 17 Air'
  | 'Android';

export type AndroidCameraType =
  | 'cam1'
  | 'cam2'
  | 'cam3'
  | 'cam4'
  | 'cam5'
  | 'cam6'
  | 'cam7'
  | 'cam8'
  | 'cam9';

export type AndroidInterfaceType = 'waterdrop' | 'punchhole';

export const ANDROID_CAMERA_OPTIONS: Array<{
  id: AndroidCameraType;
  label: string;
  subtitle: string;
}> = [
  { id: 'cam1', label: 'Camera Type 1', subtitle: 'Triple Vertical Island + Flash' },
  { id: 'cam2', label: 'Camera Type 2', subtitle: 'Dual Vertical Island + Flash' },
  { id: 'cam3', label: 'Camera Type 3', subtitle: 'Squircle Dual Lenses + Flash' },
  { id: 'cam4', label: 'Camera Type 4', subtitle: 'Twin Ring Trio + Flash' },
  { id: 'cam5', label: 'Camera Type 5', subtitle: 'Squircle Dual + Fingerprint' },
  { id: 'cam6', label: 'Camera Type 6', subtitle: 'Triple Strip + Flash + Fingerprint' },
  { id: 'cam7', label: 'Camera Type 7', subtitle: 'Dual Rounded-Square + Flash' },
  { id: 'cam8', label: 'Camera Type 8', subtitle: 'Centered Halo Circle Module' },
  { id: 'cam9', label: 'Camera Type 9', subtitle: 'Spark Squircle + Accent Ring' },
];

export const ANDROID_INTERFACE_OPTIONS: Array<{
  id: AndroidInterfaceType;
  label: string;
  subtitle: string;
}> = [
  { id: 'waterdrop', label: 'Interface 1', subtitle: 'Waterdrop V-Notch · Big Bezels' },
  { id: 'punchhole', label: 'Interface 2', subtitle: 'Center Punch-Hole · Big Bezels' },
];

export const ANDROID_BATTERY_OPTIONS: number[] = [
  3500, 4000, 4500, 5000, 5500, 6000, 6200, 6500, 6700, 7000, 7500, 8000, 10000,
];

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
  | 'black'
  | 'blue'
  | 'steel'
  | 'darkred'
  | 'navyblue'
  | 'ash';

export type DeviceStorageCapacity = '32GB' | '64GB' | '128GB' | '256GB' | '512GB' | '1TB';

export const DEVICE_STORAGE_OPTIONS: DeviceStorageCapacity[] = ['256GB', '512GB', '1TB'];
export const IPHONE_16_STORAGE_OPTIONS: DeviceStorageCapacity[] = ['128GB', '256GB', '512GB'];
export const ANDROID_STORAGE_OPTIONS: DeviceStorageCapacity[] = [
  '32GB',
  '64GB',
  '128GB',
  '256GB',
  '512GB',
];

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
  'blue',
  'steel',
  'darkred',
  'navyblue',
  'ash',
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

export const ANDROID_COLORS: PhoneChassisColor[] = [
  'black',
  'blue',
  'steel',
  'silver',
  'white',
  'darkred',
  'skyblue',
  'navyblue',
  'ash',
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
    id: 'blue',
    label: 'Blue',
    swatchStyle: 'linear-gradient(145deg, #3b82f6 0%, #1d4ed8 100%)',
    accentHex: '#2563eb',
  },
  {
    id: 'steel',
    label: 'Steel',
    swatchStyle: 'linear-gradient(145deg, #94a3b8 0%, #475569 100%)',
    accentHex: '#64748b',
  },
  {
    id: 'darkred',
    label: 'Dark Red',
    swatchStyle: 'linear-gradient(145deg, #b91c1c 0%, #6b0f1a 100%)',
    accentHex: '#8b1420',
  },
  {
    id: 'navyblue',
    label: 'Navy Blue',
    swatchStyle: 'linear-gradient(145deg, #273e6b 0%, #111f3d 100%)',
    accentHex: '#1b2f57',
  },
  {
    id: 'ash',
    label: 'Ash',
    swatchStyle: 'linear-gradient(145deg, #c4c9d0 0%, #7d8590 100%)',
    accentHex: '#9aa2ad',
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

export function isValidAndroidCameraType(raw: unknown): raw is AndroidCameraType {
  return (
    raw === 'cam1' ||
    raw === 'cam2' ||
    raw === 'cam3' ||
    raw === 'cam4' ||
    raw === 'cam5' ||
    raw === 'cam6' ||
    raw === 'cam7' ||
    raw === 'cam8' ||
    raw === 'cam9'
  );
}

export function isValidAndroidInterfaceType(raw: unknown): raw is AndroidInterfaceType {
  return raw === 'waterdrop' || raw === 'punchhole';
}

export function getColorsForDeviceModel(
  model: ShopitDeviceModelLabel | DeviceModel
): typeof PHONE_CHASSIS_COLOR_OPTIONS {
  let allowed: PhoneChassisColor[];
  if (model === 'Android' || model === 'android') {
    allowed = ANDROID_COLORS;
  } else if (model === 'iPhone 16 Pro' || model === 'iPhone16Pro') {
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
  if (model === 'Android' || model === 'android') {
    return ANDROID_STORAGE_OPTIONS;
  }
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
): 'iPhone16' | 'iPhone16Plus' | 'iPhone16Pro' | 'iPhone17Air' | 'iPhone17Pro' | 'android' {
  if (modelLabel === 'Android' || modelLabel === 'android') return 'android';
  if (modelLabel === 'iPhone 16 Pro' || modelLabel === 'iPhone16Pro') return 'iPhone16Pro';
  if (modelLabel === 'iPhone 16 Plus' || modelLabel === 'iPhone16Plus') return 'iPhone16Plus';
  if (modelLabel === 'iPhone 16' || modelLabel === 'iPhone16') return 'iPhone16';
  if (modelLabel === 'iPhone 17 Air' || modelLabel === 'iPhone17Air') return 'iPhone17Air';
  if (modelLabel === 'iPhone 17 Pro' || modelLabel === 'iPhone17Pro') return 'iPhone17Pro';
  return 'android';
}

export function formatDeviceModelLabel(model: DeviceModel, customAndroidName?: string): string {
  if (model === 'android') return customAndroidName?.trim() || readAndroidPhoneName();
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

export const ANDROID_PHONE_NAME_KEY = 'ios_android_phone_name';
export const ANDROID_CAMERA_TYPE_KEY = 'ios_android_camera_type';
export const ANDROID_INTERFACE_TYPE_KEY = 'ios_android_interface_type';
export const ANDROID_BATTERY_MAH_KEY = 'ios_android_battery_mah';

export const DEVICE_MODEL_UPDATED_EVENT = 'ios_device_model_updated';
export const ACTION_BUTTON_UPDATED_EVENT = 'ios_action_button_updated';
export const FLASHLIGHT_UPDATED_EVENT = 'cc_flashlight_change';
export const PHONE_CHASSIS_COLOR_UPDATED_EVENT = 'ios_phone_chassis_color_updated';
export const DEVICE_STORAGE_UPDATED_EVENT = 'ios_device_storage_updated';
export const DEVICE_NAME_UPDATED_EVENT = 'ios_device_name_updated';
export const ANDROID_SPECS_UPDATED_EVENT = 'ios_android_specs_updated';

export const DEFAULT_ANDROID_PHONE_NAME = 'Tecno Pop 10';
export const DEFAULT_ANDROID_CAMERA_TYPE: AndroidCameraType = 'cam6';
export const DEFAULT_ANDROID_INTERFACE_TYPE: AndroidInterfaceType = 'waterdrop';
export const DEFAULT_ANDROID_BATTERY_MAH = 5000;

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
    if (raw === 'iPhone17Pro') return 'iPhone17Pro';
    if (raw === 'standard') return 'standard';
    if (raw === 'android') return 'android';
    return 'android';
  } catch {
    return 'android';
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

export function readAndroidPhoneName(): string {
  try {
    const raw = localStorage.getItem(ANDROID_PHONE_NAME_KEY);
    if (raw && raw.trim().length > 0) return raw.trim();
    return DEFAULT_ANDROID_PHONE_NAME;
  } catch {
    return DEFAULT_ANDROID_PHONE_NAME;
  }
}

export function setAndroidPhoneName(name: string): void {
  const clean = name.trim() || DEFAULT_ANDROID_PHONE_NAME;
  try {
    localStorage.setItem(ANDROID_PHONE_NAME_KEY, clean);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(ANDROID_SPECS_UPDATED_EVENT, { detail: { phoneName: clean } }));
}

export function readAndroidCameraType(): AndroidCameraType {
  try {
    const raw = localStorage.getItem(ANDROID_CAMERA_TYPE_KEY);
    if (isValidAndroidCameraType(raw)) return raw;
    return DEFAULT_ANDROID_CAMERA_TYPE;
  } catch {
    return DEFAULT_ANDROID_CAMERA_TYPE;
  }
}

export function setAndroidCameraType(cameraType: AndroidCameraType): void {
  try {
    localStorage.setItem(ANDROID_CAMERA_TYPE_KEY, cameraType);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(ANDROID_SPECS_UPDATED_EVENT, { detail: { cameraType } }));
}

export function readAndroidInterfaceType(): AndroidInterfaceType {
  try {
    const raw = localStorage.getItem(ANDROID_INTERFACE_TYPE_KEY);
    if (isValidAndroidInterfaceType(raw)) return raw;
    return DEFAULT_ANDROID_INTERFACE_TYPE;
  } catch {
    return DEFAULT_ANDROID_INTERFACE_TYPE;
  }
}

export function setAndroidInterfaceType(interfaceType: AndroidInterfaceType): void {
  try {
    localStorage.setItem(ANDROID_INTERFACE_TYPE_KEY, interfaceType);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(ANDROID_SPECS_UPDATED_EVENT, { detail: { interfaceType } }));
}

export function readAndroidBatteryMah(): number {
  try {
    const raw = Number(localStorage.getItem(ANDROID_BATTERY_MAH_KEY));
    if (Number.isFinite(raw) && raw >= 1000) return raw;
    return DEFAULT_ANDROID_BATTERY_MAH;
  } catch {
    return DEFAULT_ANDROID_BATTERY_MAH;
  }
}

export function setAndroidBatteryMah(mah: number): void {
  const valid = Number.isFinite(mah) && mah >= 1000 ? Math.round(mah) : DEFAULT_ANDROID_BATTERY_MAH;
  try {
    localStorage.setItem(ANDROID_BATTERY_MAH_KEY, String(valid));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(ANDROID_SPECS_UPDATED_EVENT, { detail: { batteryMah: valid } }));
}

export function readPhoneChassisColor(): PhoneChassisColor {
  try {
    const raw = localStorage.getItem(PHONE_CHASSIS_COLOR_STORAGE_KEY);
    if (isValidChassisColor(raw)) {
      return raw;
    }
    return readDeviceModel() === 'android' ? 'navyblue' : 'orange';
  } catch {
    return 'navyblue';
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
    if (
      raw === '32GB' ||
      raw === '64GB' ||
      raw === '128GB' ||
      raw === '256GB' ||
      raw === '512GB' ||
      raw === '1TB'
    ) {
      return raw;
    }
    return readDeviceModel() === 'android' ? '64GB' : '256GB';
  } catch {
    return '64GB';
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
  model: DeviceModel = readDeviceModel(),
  customAndroidName?: string
): string {
  if (model === 'android') {
    return customAndroidName?.trim() || readAndroidPhoneName();
  }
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
  const model = readDeviceModel();
  if (model === 'android') {
    return readAndroidPhoneName();
  }
  try {
    const saved = localStorage.getItem(DEVICE_NAME_STORAGE_KEY);
    if (saved && saved.trim().length > 0) {
      return saved;
    }
  } catch {
    // ignore
  }
  return formatDefaultDeviceName(firstNameFallback, model);
}

export function setDeviceName(name: string, markCustom = true): void {
  try {
    localStorage.setItem(DEVICE_NAME_STORAGE_KEY, name);
    if (markCustom) {
      localStorage.setItem(DEVICE_NAME_CUSTOM_KEY, 'true');
    } else {
      localStorage.removeItem(DEVICE_NAME_CUSTOM_KEY);
    }
    if (readDeviceModel() === 'android' && name.trim().length > 0) {
      localStorage.setItem(ANDROID_PHONE_NAME_KEY, name.trim());
    }
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(DEVICE_NAME_UPDATED_EVENT, { detail: { name } }));
  if (readDeviceModel() === 'android') {
    window.dispatchEvent(new CustomEvent(ANDROID_SPECS_UPDATED_EVENT, { detail: { phoneName: name.trim() } }));
  }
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
  pushApp('calculator', 'Calculator', 'bg-zinc-900');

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
  const [androidPhoneName, setAndroidPhoneNameState] = useState<string>(() => readAndroidPhoneName());
  const [androidCameraType, setAndroidCameraTypeState] = useState<AndroidCameraType>(() =>
    readAndroidCameraType()
  );
  const [androidInterfaceType, setAndroidInterfaceTypeState] = useState<AndroidInterfaceType>(() =>
    readAndroidInterfaceType()
  );
  const [androidBatteryMah, setAndroidBatteryMahState] = useState<number>(() =>
    readAndroidBatteryMah()
  );

  useEffect(() => {
    const syncModel = () => {
      setDeviceModelState(readDeviceModel());
      setDeviceNameState(readDeviceName());
      setChassisColorState(readPhoneChassisColor());
      setDeviceStorageState(readDeviceStorage());
    };
    const syncAction = () => setActionButtonConfigState(readActionButtonConfig());
    const syncColor = () => setChassisColorState(readPhoneChassisColor());
    const syncStorage = () => setDeviceStorageState(readDeviceStorage());
    const syncName = () => setDeviceNameState(readDeviceName());
    const syncAndroid = () => {
      setAndroidPhoneNameState(readAndroidPhoneName());
      setAndroidCameraTypeState(readAndroidCameraType());
      setAndroidInterfaceTypeState(readAndroidInterfaceType());
      setAndroidBatteryMahState(readAndroidBatteryMah());
      setDeviceNameState(readDeviceName());
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === DEVICE_MODEL_STORAGE_KEY || e.key === null) syncModel();
      if (e.key === ACTION_BUTTON_CONFIG_STORAGE_KEY || e.key === null) syncAction();
      if (e.key === PHONE_CHASSIS_COLOR_STORAGE_KEY || e.key === null) syncColor();
      if (e.key === DEVICE_STORAGE_KEY || e.key === null) syncStorage();
      if (e.key === DEVICE_NAME_STORAGE_KEY || e.key === null) syncName();
      if (
        e.key === ANDROID_PHONE_NAME_KEY ||
        e.key === ANDROID_CAMERA_TYPE_KEY ||
        e.key === ANDROID_INTERFACE_TYPE_KEY ||
        e.key === ANDROID_BATTERY_MAH_KEY ||
        e.key === null
      ) {
        syncAndroid();
      }
    };

    window.addEventListener(DEVICE_MODEL_UPDATED_EVENT, syncModel);
    window.addEventListener(ACTION_BUTTON_UPDATED_EVENT, syncAction);
    window.addEventListener(PHONE_CHASSIS_COLOR_UPDATED_EVENT, syncColor);
    window.addEventListener(DEVICE_STORAGE_UPDATED_EVENT, syncStorage);
    window.addEventListener(DEVICE_NAME_UPDATED_EVENT, syncName);
    window.addEventListener(ANDROID_SPECS_UPDATED_EVENT, syncAndroid);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener(DEVICE_MODEL_UPDATED_EVENT, syncModel);
      window.removeEventListener(ACTION_BUTTON_UPDATED_EVENT, syncAction);
      window.removeEventListener(PHONE_CHASSIS_COLOR_UPDATED_EVENT, syncColor);
      window.removeEventListener(DEVICE_STORAGE_UPDATED_EVENT, syncStorage);
      window.removeEventListener(DEVICE_NAME_UPDATED_EVENT, syncName);
      window.removeEventListener(ANDROID_SPECS_UPDATED_EVENT, syncAndroid);
      window.removeEventListener('storage', handleStorage);
    };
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
    if (readDeviceModel() === 'android' && name.trim().length > 0) {
      setAndroidPhoneNameState(name.trim());
    }
  }, []);

  const updateAndroidPhoneName = useCallback((name: string) => {
    setAndroidPhoneName(name);
    setAndroidPhoneNameState(name.trim() || DEFAULT_ANDROID_PHONE_NAME);
  }, []);

  return {
    deviceModel,
    isAndroid: deviceModel === 'android',
    isIPhone16: deviceModel === 'iPhone16',
    isIPhone16Plus: deviceModel === 'iPhone16Plus',
    isIPhone16Pro: deviceModel === 'iPhone16Pro',
    isIPhone17Pro: deviceModel === 'iPhone17Pro',
    isIPhone17Air: deviceModel === 'iPhone17Air',
    actionButtonConfig,
    updateActionButtonConfig,
    chassisColor,
    updateChassisColor,
    deviceStorage,
    updateDeviceStorage,
    deviceName,
    updateDeviceName,
    androidPhoneName,
    updateAndroidPhoneName,
    androidCameraType,
    androidInterfaceType,
    androidBatteryMah,
  };
}
