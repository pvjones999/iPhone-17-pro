import { useState, useEffect, useCallback } from 'react';
import { INITIAL_APPS, DOCK_APPS } from '../data';
import { AppStoreItem } from '../types';

export type DeviceModel = 'standard' | 'iPhone17Pro';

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

export const DEVICE_MODEL_UPDATED_EVENT = 'ios_device_model_updated';
export const ACTION_BUTTON_UPDATED_EVENT = 'ios_action_button_updated';
export const FLASHLIGHT_UPDATED_EVENT = 'cc_flashlight_change';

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
    return raw === 'iPhone17Pro' ? 'iPhone17Pro' : 'standard';
  } catch {
    return 'standard';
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

  useEffect(() => {
    const syncModel = () => setDeviceModelState(readDeviceModel());
    const syncAction = () => setActionButtonConfigState(readActionButtonConfig());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === DEVICE_MODEL_STORAGE_KEY || e.key === null) syncModel();
      if (e.key === ACTION_BUTTON_CONFIG_STORAGE_KEY || e.key === null) syncAction();
    };

    window.addEventListener(DEVICE_MODEL_UPDATED_EVENT, syncModel);
    window.addEventListener(ACTION_BUTTON_UPDATED_EVENT, syncAction);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener(DEVICE_MODEL_UPDATED_EVENT, syncModel);
      window.removeEventListener(ACTION_BUTTON_UPDATED_EVENT, syncAction);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const upgradeToIPhone17Pro = useCallback(() => {
    setDeviceModel('iPhone17Pro');
    setDeviceModelState('iPhone17Pro');
  }, []);

  const updateActionButtonConfig = useCallback((config: ActionButtonConfig) => {
    saveActionButtonConfig(config);
    setActionButtonConfigState(config);
  }, []);

  return {
    deviceModel,
    isIPhone17Pro: deviceModel === 'iPhone17Pro',
    upgradeToIPhone17Pro,
    actionButtonConfig,
    updateActionButtonConfig,
  };
}
