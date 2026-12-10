import { useState, useEffect } from 'react';

export interface BatteryState {
  batteryLevel: number;
  isCharging: boolean;
  lowPowerMode: boolean;
  chargerCableColor: string;
}

const BATTERY_LEVEL_KEY = 'batteryLevel';
const IS_CHARGING_KEY = 'isCharging';
const LOW_POWER_MODE_KEY = 'lowPowerMode';
const CABLE_COLOR_KEY = 'chargerCableColor';

export const DEFAULT_CABLE_COLOR = '#F4F4F5';
export const DRAIN_INTERVAL_MS = 120_000; // 2 minutes per -1% (LPM off)
export const LPM_DRAIN_INTERVAL_MS = 180_000; // 3 minutes per -1% (LPM on)
export const CHARGE_INTERVAL_MS = 30_000; // 30 seconds per +1%

export const BATTERY_UPDATED_EVENT = 'ios_battery_updated';
export const CHARGING_STARTED_EVENT = 'ios_charging_started';

export const CABLE_COLOR_PRESETS = [
  { name: 'Silver White', hex: '#F4F4F5' },
  { name: 'Midnight Black', hex: '#27272A' },
  { name: 'Sky Blue', hex: '#38BDF8' },
  { name: 'Mint Green', hex: '#34D399' },
  { name: 'Coral Rose', hex: '#FB7185' },
  { name: 'Warm Gold', hex: '#FBBF24' },
];

export function readBatteryState(): BatteryState {
  const rawLevel = localStorage.getItem(BATTERY_LEVEL_KEY);
  let batteryLevel = 100;
  if (rawLevel !== null) {
    const parsed = parseInt(rawLevel, 10);
    if (!Number.isNaN(parsed)) {
      batteryLevel = Math.max(0, Math.min(100, parsed));
    }
  } else {
    localStorage.setItem(BATTERY_LEVEL_KEY, '100');
  }

  const rawCharging = localStorage.getItem(IS_CHARGING_KEY);
  let isCharging = false;
  if (rawCharging !== null) {
    isCharging = rawCharging === 'true';
  } else {
    localStorage.setItem(IS_CHARGING_KEY, 'false');
  }

  const rawLpm = localStorage.getItem(LOW_POWER_MODE_KEY);
  let lowPowerMode = false;
  if (rawLpm !== null) {
    lowPowerMode = rawLpm === 'true';
  } else {
    localStorage.setItem(LOW_POWER_MODE_KEY, 'false');
  }

  const rawColor = localStorage.getItem(CABLE_COLOR_KEY);
  const chargerCableColor = rawColor || DEFAULT_CABLE_COLOR;
  if (!rawColor) {
    localStorage.setItem(CABLE_COLOR_KEY, DEFAULT_CABLE_COLOR);
  }

  return {
    batteryLevel,
    isCharging,
    lowPowerMode,
    chargerCableColor,
  };
}

function broadcastBatteryState(state: BatteryState) {
  window.dispatchEvent(new CustomEvent<BatteryState>(BATTERY_UPDATED_EVENT, { detail: state }));
}

// Track elapsed time for consolidated background scheduler (no redundant setInterval needed)
let lastBatteryTickWallMs = Date.now();
let lastBatteryMode: 'charge' | 'drain' | 'drain-lpm' | null = null;

/**
 * Driven by the single consolidated OS background scheduler (`src/lib/scheduler.ts`).
 * Only writes to `localStorage` when the battery level actually changes.
 */
export function tickBatteryLifecycle(nowWallMs: number = Date.now()): void {
  const state = readBatteryState();
  const mode: 'charge' | 'drain' | 'drain-lpm' = state.isCharging
    ? 'charge'
    : state.lowPowerMode
      ? 'drain-lpm'
      : 'drain';

  if (lastBatteryMode !== mode) {
    lastBatteryMode = mode;
    lastBatteryTickWallMs = nowWallMs;
    return;
  }

  const intervalMs =
    mode === 'charge'
      ? CHARGE_INTERVAL_MS
      : mode === 'drain-lpm'
        ? LPM_DRAIN_INTERVAL_MS
        : DRAIN_INTERVAL_MS;

  const elapsed = nowWallMs - lastBatteryTickWallMs;
  if (elapsed < intervalMs) return;

  const steps = Math.floor(elapsed / intervalMs);
  lastBatteryTickWallMs += steps * intervalMs;

  if (state.isCharging) {
    if (state.batteryLevel < 100) {
      const nextLevel = Math.min(100, state.batteryLevel + steps);
      if (nextLevel !== state.batteryLevel) {
        localStorage.setItem(BATTERY_LEVEL_KEY, String(nextLevel));
        broadcastBatteryState({ ...state, batteryLevel: nextLevel });
      }
    }
  } else if (state.batteryLevel > 0) {
    const nextLevel = Math.max(0, state.batteryLevel - steps);
    if (nextLevel !== state.batteryLevel) {
      localStorage.setItem(BATTERY_LEVEL_KEY, String(nextLevel));
      broadcastBatteryState({ ...state, batteryLevel: nextLevel });
    }
  }
}

export function startGlobalBatteryLifecycle(): () => void {
  readBatteryState();
  const intervalId = setInterval(() => {
    tickBatteryLifecycle(Date.now());
  }, 5000);
  return () => {
    clearInterval(intervalId);
  };
}

export function setChargingState(isCharging: boolean): BatteryState {
  const current = readBatteryState();
  if (current.isCharging !== isCharging) {
    localStorage.setItem(IS_CHARGING_KEY, String(isCharging));
  }
  const next: BatteryState = { ...current, isCharging };
  lastBatteryMode = isCharging ? 'charge' : next.lowPowerMode ? 'drain-lpm' : 'drain';
  lastBatteryTickWallMs = Date.now();
  broadcastBatteryState(next);

  if (isCharging) {
    window.dispatchEvent(new CustomEvent<BatteryState>(CHARGING_STARTED_EVENT, { detail: next }));
  }

  return next;
}

export function setLowPowerMode(lowPowerMode: boolean): BatteryState {
  const current = readBatteryState();
  if (current.lowPowerMode !== lowPowerMode) {
    localStorage.setItem(LOW_POWER_MODE_KEY, String(lowPowerMode));
  }
  const next: BatteryState = { ...current, lowPowerMode };
  lastBatteryMode = next.isCharging ? 'charge' : lowPowerMode ? 'drain-lpm' : 'drain';
  lastBatteryTickWallMs = Date.now();
  broadcastBatteryState(next);

  return next;
}

export function setChargerCableColor(color: string): BatteryState {
  const current = readBatteryState();
  if (current.chargerCableColor !== color) {
    localStorage.setItem(CABLE_COLOR_KEY, color);
  }
  const next: BatteryState = { ...current, chargerCableColor: color };
  broadcastBatteryState(next);
  return next;
}

export function useBatteryState() {
  const [battery, setBattery] = useState<BatteryState>(readBatteryState);

  useEffect(() => {
    const sync = (e?: Event) => {
      const ce = e as CustomEvent<BatteryState> | undefined;
      if (ce?.detail && typeof ce.detail.batteryLevel === 'number') {
        setBattery(ce.detail);
      } else {
        setBattery(readBatteryState());
      }
    };

    window.addEventListener(BATTERY_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(BATTERY_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    battery,
    setChargingState,
    setLowPowerMode,
    setChargerCableColor,
  };
}
