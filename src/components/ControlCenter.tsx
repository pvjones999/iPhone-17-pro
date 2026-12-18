import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Wifi,
  Bluetooth,
  Plane,
  Radio,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Sun,
  Volume2,
  VolumeX,
  Moon,
  Tv,
  Flashlight,
  Calculator,
  Camera,
  ShieldCheck,
  ChevronUp,
  RotateCcw,
  Share2,
  Settings,
  BatteryCharging,
  Bell,
  BellOff,
} from 'lucide-react';
import { Song } from '../types';
import { INITIAL_SONGS } from '../data';
import { useConnectivityState } from '../lib/connectivity';
import { useBatteryState } from '../lib/battery';

interface ControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  activeSong: Song | null;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  onLaunchApp: (appId: string) => void;
  onTakeScreenshot: () => void;
  onStartScreenRecord: () => void;
  onStopScreenRecord: () => void;
  isScreenRecording?: boolean;
  songs?: Song[];
  setActiveSong?: (song: Song) => void;
  setPlaybackSeconds?: (sec: number) => void;
}

interface VerticalSliderProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (nextVal: number) => void;
  icon: React.ReactNode;
}

const IOSVerticalSlider: React.FC<VerticalSliderProps> = ({
  id,
  label,
  value,
  min = 0,
  max = 100,
  onChange,
  icon,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const percent = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - (clientY - rect.top) / rect.height;
    const clamped = Math.max(0, Math.min(1, ratio));
    const mapped = Math.round(min + clamped * (max - min));
    onChange(mapped);
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientY(e.clientY);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative h-[136px] rounded-[24px] bg-white/15 border border-white/15 backdrop-blur-xl overflow-hidden cursor-ns-resize touch-none select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
      role="group"
      aria-label={label}
    >
      {/* Dynamic bottom-up liquid fill */}
      <div
        className="absolute inset-x-0 bottom-0 bg-white/90 transition-[height] duration-75 ease-out pointer-events-none"
        style={{ height: `${percent}%` }}
      />

      {/* Accessible range input for keyboard/screen-reader & scripted interactions */}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="sr-only"
      />

      {/* Top percentage readout */}
      <div className="absolute top-2.5 inset-x-0 flex justify-center pointer-events-none">
        <span
          className={`text-[10px] font-semibold tabular-nums transition-colors ${
            percent > 82 ? 'text-zinc-700' : 'text-white/75'
          }`}
        >
          {value}%
        </span>
      </div>

      {/* Bottom icon inside slider */}
      <div
        className={`absolute bottom-3.5 inset-x-0 flex justify-center pointer-events-none transition-colors ${
          percent > 18 ? 'text-zinc-800' : 'text-white'
        }`}
      >
        {icon}
      </div>
    </div>
  );
};

export const ControlCenter: React.FC<ControlCenterProps> = React.memo(({
  isOpen,
  onClose,
  activeSong,
  isPlaying,
  setIsPlaying,
  onLaunchApp,
  onTakeScreenshot,
  onStartScreenRecord,
  onStopScreenRecord,
  isScreenRecording = false,
  songs,
  setActiveSong,
  setPlaybackSeconds,
}) => {
  const { connectivity, toggleConnectivity } = useConnectivityState();
  const { airplaneMode, cellular, wifi, bluetooth } = connectivity;
  const { battery, setLowPowerMode } = useBatteryState();

  const [airdrop, setAirdrop] = useState(() => localStorage.getItem('cc_airdrop') !== 'false');
  const [orientationLock, setOrientationLock] = useState(
    () => localStorage.getItem('cc_orientation_lock') === 'true'
  );
  const [airplayActive, setAirplayActive] = useState(false);
  const [vpnConnected, setVpnConnected] = useState(() => localStorage.getItem('vpn_connected') === 'true');

  const [brightness, setBrightness] = useState(() => {
    const saved = localStorage.getItem('cc_brightness');
    return saved ? parseInt(saved, 10) : 100;
  });
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('cc_volume');
    return saved ? parseInt(saved, 10) : 80;
  });

  const [flashlight, setFlashlight] = useState(() => localStorage.getItem('cc_flashlight') === 'true');
  const [focusMode, setFocusMode] = useState(() => localStorage.getItem('cc_focus') === 'true');
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem('ios_is_muted') === 'true');

  const swipeStartYRef = useRef<number | null>(null);

  useEffect(() => {
    const syncVpn = () => {
      const next = localStorage.getItem('vpn_connected') === 'true';
      setVpnConnected((prev) => (prev === next ? prev : next));
    };
    syncVpn();
    window.addEventListener('vpn_status_changed', syncVpn);
    window.addEventListener('storage', syncVpn);
    return () => {
      window.removeEventListener('vpn_status_changed', syncVpn);
      window.removeEventListener('storage', syncVpn);
    };
  }, []);

  useEffect(() => {
    const next = String(airdrop);
    if (localStorage.getItem('cc_airdrop') !== next) {
      localStorage.setItem('cc_airdrop', next);
    }
  }, [airdrop]);

  useEffect(() => {
    const next = String(orientationLock);
    if (localStorage.getItem('cc_orientation_lock') !== next) {
      localStorage.setItem('cc_orientation_lock', next);
    }
  }, [orientationLock]);

  useEffect(() => {
    const next = String(brightness);
    if (localStorage.getItem('cc_brightness') !== next) {
      localStorage.setItem('cc_brightness', next);
      window.dispatchEvent(new CustomEvent('cc_brightness_change', { detail: { brightness } }));
    }
  }, [brightness]);

  useEffect(() => {
    const next = String(volume);
    if (localStorage.getItem('cc_volume') !== next) {
      localStorage.setItem('cc_volume', next);
      window.dispatchEvent(new CustomEvent('cc_volume_change', { detail: { volume } }));
    }
  }, [volume]);

  useEffect(() => {
    const nextStr = String(flashlight);
    if (localStorage.getItem('cc_flashlight') !== nextStr) {
      localStorage.setItem('cc_flashlight', nextStr);
      window.dispatchEvent(new CustomEvent('cc_flashlight_change', { detail: { flashlight } }));
    }
  }, [flashlight]);

  useEffect(() => {
    const syncFlashlight = (e: Event) => {
      const ce = e as CustomEvent<{ flashlight?: boolean }>;
      if (ce.detail && typeof ce.detail.flashlight === 'boolean') {
        setFlashlight(ce.detail.flashlight);
      } else {
        setFlashlight(localStorage.getItem('cc_flashlight') === 'true');
      }
    };
    window.addEventListener('cc_flashlight_change', syncFlashlight);
    return () => window.removeEventListener('cc_flashlight_change', syncFlashlight);
  }, []);

  useEffect(() => {
    const next = String(focusMode);
    if (localStorage.getItem('cc_focus') !== next) {
      localStorage.setItem('cc_focus', next);
    }
  }, [focusMode]);

  useEffect(() => {
    const syncMuted = () => {
      setIsMuted(localStorage.getItem('ios_is_muted') === 'true');
    };
    syncMuted();
    window.addEventListener('ios_mute_updated', syncMuted);
    window.addEventListener('storage', syncMuted);
    return () => {
      window.removeEventListener('ios_mute_updated', syncMuted);
      window.removeEventListener('storage', syncMuted);
    };
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    localStorage.setItem('ios_is_muted', String(nextMuted));
    window.dispatchEvent(new CustomEvent('ios_mute_updated', { detail: { isMuted: nextMuted } }));
  };

  const playlist = songs || INITIAL_SONGS;

  const handleForwardSong = () => {
    if (!playlist || playlist.length === 0) return;
    const current = activeSong || playlist[0];
    const idx = playlist.findIndex((s) => s.id === current.id);
    const nextIdx = idx <= 0 ? playlist.length - 1 : idx - 1;
    if (setActiveSong) setActiveSong(playlist[nextIdx]);
    if (setPlaybackSeconds) setPlaybackSeconds(0);
  };

  const handleBackwardSong = () => {
    if (!playlist || playlist.length === 0) return;
    const current = activeSong || playlist[0];
    const idx = playlist.findIndex((s) => s.id === current.id);
    const prevIdx = (idx + 1) % playlist.length;
    if (setActiveSong) setActiveSong(playlist[prevIdx]);
    if (setPlaybackSeconds) setPlaybackSeconds(0);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      id="control_center_overlay"
      initial={{ y: '-100%', opacity: 0.92 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '-100%', opacity: 0.85 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          swipeStartYRef.current = e.clientY;
        }
      }}
      onPointerUp={(e) => {
        if (swipeStartYRef.current !== null && swipeStartYRef.current - e.clientY > 40) {
          onClose();
        }
        swipeStartYRef.current = null;
      }}
      className="absolute inset-0 z-[120] bg-zinc-950/60 backdrop-blur-2xl px-4 pt-13 pb-5 flex flex-col justify-between text-white font-sans select-none overflow-y-auto scrollbar-none ios-gpu-layer"
    >
      {/* Top Status & Dismiss Row */}
      <div className="flex items-center justify-between px-1 mb-2 shrink-0">
        <div className="flex items-center gap-2 text-[11px] font-medium text-white/75">
          <span>{airplaneMode ? 'Airplane Mode' : cellular ? 'Ferizon 5G' : 'No Service'}</span>
          {vpnConnected && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-sky-300 font-semibold">VPN</span>
            </>
          )}
        </div>
        <button
          id="cc_close_btn"
          type="button"
          onClick={onClose}
          aria-label="Close Control Center"
          className="min-w-[40px] min-h-[34px] px-2.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/15 flex items-center justify-center text-white/90 cursor-pointer active:scale-95 transition"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>

      {/* Main iOS 17 Modules Grid */}
      <div className="flex-1 flex flex-col justify-center gap-3 my-auto">
        {/* ROW 1: Connectivity 2x2 Squircle & Now Playing Media Squircle */}
        <div className="grid grid-cols-2 gap-3">
          {/* Connectivity Module (2x2 iOS circular controls) */}
          <div className="rounded-[26px] bg-white/12 border border-white/15 backdrop-blur-xl p-3.5 flex flex-col justify-between shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
            <div className="grid grid-cols-2 gap-2.5 place-items-center">
              {/* Airplane Mode */}
              <button
                id="cc_toggle_airplane"
                type="button"
                onClick={() => toggleConnectivity('airplaneMode')}
                aria-pressed={airplaneMode}
                aria-label="Airplane Mode"
                title="Airplane Mode"
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-92 ${
                  airplaneMode
                    ? 'bg-[#FF9F0A] text-white shadow-[0_4px_14px_rgba(255,159,10,0.45)]'
                    : 'bg-white/16 text-white/80 hover:bg-white/25'
                }`}
              >
                <Plane className="w-5 h-5" />
              </button>

              {/* Cellular */}
              <button
                id="cc_toggle_cellular"
                type="button"
                onClick={() => toggleConnectivity('cellular')}
                aria-pressed={cellular && !airplaneMode}
                aria-label="Cellular Data"
                title="Cellular Data"
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-92 ${
                  cellular && !airplaneMode
                    ? 'bg-[#30D158] text-white shadow-[0_4px_14px_rgba(48,209,88,0.45)]'
                    : 'bg-white/16 text-white/55 hover:bg-white/25'
                }`}
              >
                <Radio className="w-5 h-5" />
              </button>

              {/* Wi-Fi */}
              <button
                id="cc_toggle_wifi"
                type="button"
                onClick={() => toggleConnectivity('wifi')}
                aria-pressed={wifi}
                aria-label="Wi-Fi"
                title="Wi-Fi"
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-92 ${
                  wifi
                    ? 'bg-[#0A84FF] text-white shadow-[0_4px_14px_rgba(10,132,255,0.45)]'
                    : 'bg-white/16 text-white/55 hover:bg-white/25'
                }`}
              >
                <Wifi className="w-5 h-5" />
              </button>

              {/* Bluetooth */}
              <button
                id="cc_toggle_bluetooth"
                type="button"
                onClick={() => toggleConnectivity('bluetooth')}
                aria-pressed={bluetooth}
                aria-label="Bluetooth"
                title="Bluetooth"
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-92 ${
                  bluetooth
                    ? 'bg-[#0A84FF] text-white shadow-[0_4px_14px_rgba(10,132,255,0.45)]'
                    : 'bg-white/16 text-white/55 hover:bg-white/25'
                }`}
              >
                <Bluetooth className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Now Playing Media Player Module */}
          <div className="rounded-[26px] bg-white/12 border border-white/15 backdrop-blur-xl p-3.5 flex flex-col justify-between shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${
                  activeSong ? activeSong.coverGradient : 'from-rose-500 to-pink-600'
                } flex items-center justify-center text-white shrink-0 shadow-md`}
              >
                <Radio className="w-5 h-5 text-white/85" />
              </div>
              <span className="text-[10px] font-medium text-white/55 whitespace-nowrap">
                {isPlaying ? 'Playing' : 'Paused'}
              </span>
            </div>

            <div className="min-w-0 text-left my-1.5">
              <p className="text-[12px] font-semibold text-white truncate leading-tight">
                {activeSong ? activeSong.title : 'Not Playing'}
              </p>
              <p className="text-[10.5px] text-white/65 truncate leading-tight mt-0.5">
                {activeSong ? activeSong.artist : 'Apple Music'}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <button
                id="cc_media_prev_btn"
                type="button"
                onClick={handleBackwardSong}
                aria-label="Previous Track"
                className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 cursor-pointer active:scale-90 transition"
              >
                <SkipBack className="w-4 h-4 fill-current" />
              </button>
              <button
                id="cc_media_play_pause"
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-9 h-9 rounded-full bg-white/18 hover:bg-white/28 flex items-center justify-center text-white cursor-pointer active:scale-90 transition"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </button>
              <button
                id="cc_media_next_btn"
                type="button"
                onClick={handleForwardSong}
                aria-label="Next Track"
                className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 cursor-pointer active:scale-90 transition"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: Left 2x2 Utility Cluster (Orientation, AirPlay, Wide Focus) + Right Vertical Sliders */}
        <div className="grid grid-cols-4 gap-3 items-stretch">
          <div className="col-span-2 grid grid-cols-2 gap-3">
            {/* Rotation Lock */}
            <button
              id="cc_toggle_rotation"
              type="button"
              onClick={() => setOrientationLock((prev) => !prev)}
              aria-pressed={orientationLock}
              aria-label="Orientation Lock"
              title="Orientation Lock"
              className={`h-[62px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all active:scale-95 ${
                orientationLock
                  ? 'bg-white text-rose-500 border-white shadow-md'
                  : 'bg-white/12 border-white/15 text-white/85 hover:bg-white/20'
              }`}
            >
              <RotateCcw className="w-5 h-5" />
              <span className="text-[10px] font-medium whitespace-nowrap">
                {orientationLock ? 'Locked' : 'Rotate'}
              </span>
            </button>

            {/* Screen Mirroring / AirPlay */}
            <button
              id="cc_toggle_mirroring"
              type="button"
              onClick={() => setAirplayActive((prev) => !prev)}
              aria-pressed={airplayActive}
              aria-label="Screen Mirroring"
              title="Screen Mirroring"
              className={`h-[62px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all active:scale-95 ${
                airplayActive
                  ? 'bg-[#0A84FF] text-white border-sky-300/60 shadow-md'
                  : 'bg-white/12 border-white/15 text-white/85 hover:bg-white/20'
              }`}
            >
              <Tv className="w-5 h-5" />
              <span className="text-[10px] font-medium whitespace-nowrap">
                {airplayActive ? 'Mirroring' : 'AirPlay'}
              </span>
            </button>

            {/* Focus Mode (Wide 2-col iOS Pill/Squircle) */}
            <button
              id="cc_toggle_focus"
              type="button"
              onClick={() => setFocusMode((prev) => !prev)}
              aria-pressed={focusMode}
              className={`col-span-2 h-[62px] rounded-[22px] border backdrop-blur-xl px-3.5 flex items-center gap-2.5 cursor-pointer transition-all active:scale-97 ${
                focusMode
                  ? 'bg-white text-indigo-600 border-white shadow-md'
                  : 'bg-white/12 border-white/15 text-white hover:bg-white/20'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  focusMode ? 'bg-indigo-500 text-white' : 'bg-white/14 text-white'
                }`}
              >
                <Moon className="w-4 h-4" />
              </div>
              <div className="min-w-0 text-left">
                <p className="text-[11.5px] font-semibold leading-tight truncate">Focus</p>
                <p
                  className={`text-[9.5px] leading-tight truncate ${
                    focusMode ? 'text-indigo-500' : 'text-white/60'
                  }`}
                >
                  {focusMode ? 'Do Not Disturb' : 'Off'}
                </p>
              </div>
            </button>
          </div>

          {/* Brightness Vertical Pill Slider */}
          <IOSVerticalSlider
            id="cc_brightness_slider"
            label="Screen Brightness"
            value={brightness}
            min={20}
            max={100}
            onChange={setBrightness}
            icon={<Sun className="w-5 h-5" />}
          />

          {/* Volume Vertical Pill Slider */}
          <IOSVerticalSlider
            id="cc_volume_slider"
            label="Audio Volume"
            value={volume}
            min={0}
            max={100}
            onChange={setVolume}
            icon={volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          />
        </div>

        {/* ROW 3: Rounded Square Quick-Control Tiles (4x2 Grid including Screenshot & Screen Record) */}
        <div className="grid grid-cols-4 gap-3">
          {/* Flashlight */}
          <button
            id="cc_toggle_flashlight"
            type="button"
            onClick={() => setFlashlight((prev) => !prev)}
            aria-pressed={flashlight}
            className={`h-[66px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 ${
              flashlight
                ? 'bg-white text-amber-500 border-white shadow-lg'
                : 'bg-white/12 border-white/15 text-white/90 hover:bg-white/20'
            }`}
          >
            <Flashlight className="w-5 h-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">Torch</span>
          </button>

          {/* Calculator */}
          <button
            id="cc_launch_calculator"
            type="button"
            onClick={() => {
              onClose();
              onLaunchApp('calculator');
            }}
            className="h-[66px] rounded-[22px] bg-white/12 border border-white/15 backdrop-blur-xl text-white/90 hover:bg-white/20 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
          >
            <Calculator className="w-5 h-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">Calc</span>
          </button>

          {/* Camera */}
          <button
            id="cc_launch_camera"
            type="button"
            onClick={() => {
              onClose();
              onLaunchApp('camera');
            }}
            className="h-[66px] rounded-[22px] bg-white/12 border border-white/15 backdrop-blur-xl text-white/90 hover:bg-white/20 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
          >
            <Camera className="w-5 h-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">Camera</span>
          </button>

          {/* Screenshot */}
          <button
            id="cc_screenshot_btn"
            type="button"
            onClick={onTakeScreenshot}
            className="h-[66px] rounded-[22px] bg-white/12 border border-white/15 backdrop-blur-xl text-white/90 hover:bg-white/22 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            title="Take Screenshot & Download"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 8V6a2 2 0 0 1 2-2h2" />
              <path d="M16 4h2a2 2 0 0 1 2 2v2" />
              <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
              <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span className="text-[10px] font-medium whitespace-nowrap">Screenshot</span>
          </button>

          {/* Screen Record */}
          <button
            id="cc_screen_record_btn"
            type="button"
            aria-pressed={isScreenRecording}
            onClick={() => {
              if (isScreenRecording) {
                onStopScreenRecord();
              } else {
                onStartScreenRecord();
              }
            }}
            className={`h-[66px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 ${
              isScreenRecording
                ? 'bg-[#FF3B30] border-rose-200/80 text-white shadow-[0_6px_18px_rgba(255,59,48,0.55)] hover:bg-[#ff2d20]'
                : 'bg-white/12 border-white/15 text-white/90 hover:bg-white/22'
            }`}
            title={isScreenRecording ? 'Tap to stop recording and save video' : 'Start Screen Recording'}
          >
            <span className="relative flex items-center justify-center w-5 h-5">
              <span className="w-4.5 h-4.5 rounded-full border-[1.8px] border-current flex items-center justify-center">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isScreenRecording ? 'bg-white animate-pulse' : 'bg-[#FF453A]'
                  }`}
                />
              </span>
            </span>
            <span className="text-[10px] font-medium whitespace-nowrap">
              {isScreenRecording ? 'Stop Rec' : 'Record'}
            </span>
          </button>

          {/* AirDrop */}
          <button
            id="cc_toggle_airdrop"
            type="button"
            onClick={() => setAirdrop((prev) => !prev)}
            aria-pressed={airdrop}
            className={`h-[66px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 ${
              airdrop
                ? 'bg-[#0A84FF] border-sky-300/50 text-white shadow-md'
                : 'bg-white/12 border-white/15 text-white/75 hover:bg-white/20'
            }`}
          >
            <Share2 className="w-5 h-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">AirDrop</span>
          </button>

          {/* VPN */}
          <button
            id="cc_vpn_status_btn"
            type="button"
            onClick={() => {
              onClose();
              onLaunchApp('vpn');
            }}
            className={`h-[66px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 ${
              vpnConnected
                ? 'bg-indigo-500/85 border-indigo-300/60 text-white shadow-md'
                : 'bg-white/12 border-white/15 text-white/90 hover:bg-white/20'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">VPN</span>
          </button>

          {/* Settings */}
          <button
            id="cc_launch_settings"
            type="button"
            onClick={() => {
              onClose();
              onLaunchApp('settings');
            }}
            className="h-[66px] rounded-[22px] bg-white/12 border border-white/15 backdrop-blur-xl text-white/90 hover:bg-white/20 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">Settings</span>
          </button>

          {/* Low Power Mode & Mute / Silent Row */}
          <button
            id="cc_toggle_low_power"
            type="button"
            onClick={() => setLowPowerMode(!battery.lowPowerMode)}
            aria-pressed={battery.lowPowerMode}
            className={`col-span-3 h-[56px] rounded-[22px] border backdrop-blur-xl px-3.5 flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] ${
              battery.lowPowerMode
                ? 'bg-white text-zinc-900 border-white shadow-[0_6px_20px_rgba(255,214,10,0.3)]'
                : 'bg-white/12 border-white/15 text-white hover:bg-white/20'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  battery.lowPowerMode
                    ? 'bg-[#FFD60A] text-zinc-900'
                    : battery.isCharging
                      ? 'bg-[#30D158]/25 text-[#30D158]'
                      : 'bg-white/14 text-white'
                }`}
              >
                <BatteryCharging className="w-4 h-4" />
              </div>
              <div className="text-left min-w-0">
                <p className="text-[11.5px] font-semibold leading-tight truncate">Low Power Mode</p>
                <p
                  className={`text-[9.5px] leading-tight mt-0.5 truncate ${
                    battery.lowPowerMode ? 'text-amber-600 font-medium' : 'text-white/60'
                  }`}
                >
                  {battery.lowPowerMode
                    ? `On · ${battery.batteryLevel}%`
                    : `Off · ${battery.batteryLevel}%${battery.isCharging ? ' · Charging' : ''}`}
                </p>
              </div>
            </div>
            <div
              className={`w-9 h-5.5 rounded-full p-0.5 transition-colors shrink-0 ${
                battery.lowPowerMode ? 'bg-[#FFD60A]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${
                  battery.lowPowerMode ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          {/* Silent / Mute Toggle Tile */}
          <button
            id="cc_toggle_mute"
            type="button"
            onClick={handleToggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Silent Mode On' : 'Ring Mode Active'}
            title={isMuted ? 'Tap to turn Ring on' : 'Tap to Mute'}
            className={`col-span-1 h-[56px] rounded-[22px] border backdrop-blur-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all active:scale-95 ${
              isMuted
                ? 'bg-white text-[#FF3B30] border-white shadow-[0_6px_18px_rgba(255,59,48,0.3)]'
                : 'bg-white/12 border-white/15 text-white/90 hover:bg-white/20'
            }`}
          >
            {isMuted ? <BellOff className="w-4.5 h-4.5" /> : <Bell className="w-4.5 h-4.5" />}
            <span className="text-[10px] font-medium whitespace-nowrap">
              {isMuted ? 'Silent' : 'Ring'}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Swipe-Up Handle */}
      <div className="pt-2 flex justify-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss Control Center"
          className="py-2 px-8 cursor-pointer group focus:outline-none"
        >
          <div className="w-28 h-1.5 bg-white/45 group-hover:bg-white/75 rounded-full transition-colors" />
        </button>
      </div>
    </motion.div>
  );
});
