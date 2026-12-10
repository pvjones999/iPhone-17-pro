import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Mail,
  User,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ICloudAccountProfile,
  completeICloudSetupAndActivate,
} from '../lib/icloudSystem';
import { compressImageFileToDataUrl } from '../lib/facebookDb';

export type IPhoneSetupOverlayMode =
  | { type: 'reset_loading'; keptAppIds: string[] }
  | { type: 'switching_icloud'; targetName: string }
  | { type: 'setup_wizard'; source: 'reset' | 'add_icloud' };

interface IPhoneSetupOverlayProps {
  mode: IPhoneSetupOverlayMode;
  onResetLoadingDone: () => void;
  onCompleteSetup: (profile: ICloudAccountProfile) => void;
  onCancelAddICloud?: () => void;
}

const AppleLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.7-.15 1.85-1.01 2.97 1.07.08 2.16-.53 2.83-1.34z" />
  </svg>
);

export const IPhoneSetupOverlay: React.FC<IPhoneSetupOverlayProps> = ({
  mode,
  onResetLoadingDone,
  onCompleteSetup,
  onCancelAddICloud,
}) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState<'icloud' | 'email' | 'email_name' | 'starting'>('icloud');

  // Setup Wizard Form Fields
  const [icloudName, setIcloudName] = useState('');
  const [icloudEmail, setIcloudEmail] = useState('');
  const [icloudEmailEdited, setIcloudEmailEdited] = useState(false);
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [mailEmail, setMailEmail] = useState('');
  const [mailName, setMailName] = useState('');
  const [mailNameEdited, setMailNameEdited] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Loading progress bar for Reset or iCloud Switching
  useEffect(() => {
    if (mode.type !== 'reset_loading' && mode.type !== 'switching_icloud') return;
    setProgress(4);
    const totalMs = mode.type === 'reset_loading' ? 3200 : 1900;
    const started = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - started;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);
      if (elapsed >= totalMs) {
        window.clearInterval(interval);
        if (mode.type === 'reset_loading') {
          onResetLoadingDone();
        }
      }
    }, 50);
    return () => window.clearInterval(interval);
  }, [mode.type]);

  // Reset wizard fields whenever setup_wizard starts
  useEffect(() => {
    if (mode.type === 'setup_wizard') {
      setStep('icloud');
      setIcloudName('');
      setIcloudEmail('');
      setIcloudEmailEdited(false);
      setAvatarDataUrl(null);
      setMailEmail('');
      setMailName('');
      setMailNameEdited(false);
      setErrorMsg(null);
    }
  }, [mode.type]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file, 420, 0.85);
      setAvatarDataUrl(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setAvatarDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContinueFromICloud = () => {
    setErrorMsg(null);
    const cleanName = icloudName.trim();
    const cleanId = icloudEmail.trim();
    if (!cleanName) {
      setErrorMsg('Please enter your iCloud name to continue.');
      return;
    }
    if (!cleanId || !cleanId.includes('@')) {
      setErrorMsg('Please enter a valid iCloud Apple ID (e.g. name@icloud.com).');
      return;
    }
    if (!mailEmail.trim()) {
      setMailEmail(cleanId);
    }
    if (!mailNameEdited) {
      setMailName(cleanName);
    }
    setStep('email');
  };

  const handleContinueFromEmail = () => {
    setErrorMsg(null);
    const cleanMail = mailEmail.trim();
    if (!cleanMail || !cleanMail.includes('@')) {
      setErrorMsg('Please enter a valid email address for your Mail app.');
      return;
    }
    if (!mailNameEdited && !mailName.trim()) {
      setMailName(icloudName.trim());
    }
    setStep('email_name');
  };

  const handleFinishSetup = async () => {
    setErrorMsg(null);
    const cleanMailName = mailName.trim();
    if (!cleanMailName) {
      setErrorMsg('Please enter your Email display name.');
      return;
    }

    setStep('starting');
    setProgress(8);

    const isAddICloud = mode.type === 'setup_wizard' && mode.source === 'add_icloud';
    const profilePromise = completeICloudSetupAndActivate({
      icloudName: icloudName.trim(),
      icloudEmail: icloudEmail.trim(),
      mailEmail: mailEmail.trim(),
      mailName: cleanMailName,
      avatarDataUrl,
      resetAllAppsFirst: isAddICloud,
    });

    const totalMs = 2000;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - started;
      setProgress(Math.min(100, Math.round((elapsed / totalMs) * 100)));
      if (elapsed >= totalMs) {
        window.clearInterval(timer);
      }
    }, 50);

    const [createdProfile] = await Promise.all([
      profilePromise,
      new Promise((res) => window.setTimeout(res, totalMs)),
    ]);
    window.clearInterval(timer);
    onCompleteSetup(createdProfile);
  };

  // 1. Apple Boot / Reset / Switching Loading Screen
  if (mode.type === 'reset_loading' || mode.type === 'switching_icloud' || step === 'starting') {
    const caption =
      mode.type === 'reset_loading'
        ? mode.keptAppIds.length > 0
          ? `Resetting iPhone (keeping ${mode.keptAppIds.length} selected ${mode.keptAppIds.length === 1 ? 'app' : 'apps'})...`
          : 'Erasing & Resetting iPhone...'
        : mode.type === 'switching_icloud'
          ? `Switching to ${mode.targetName}...`
          : 'Starting your iPhone...';

    return (
      <div className="absolute inset-0 z-[95] bg-black text-white flex flex-col items-center justify-center px-8 select-none">
        <AppleLogoSvg className="w-16 h-16 text-white mb-10" />
        <div className="w-48 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[11px] text-zinc-400 font-medium mt-4 text-center">{caption}</p>
      </div>
    );
  }

  // 2. Post-Reset / Add iCloud Setup Assistant Wizard
  const canCancel = mode.source === 'add_icloud' && !!onCancelAddICloud;

  return (
    <div className="absolute inset-0 z-[95] bg-[#F5F5F7] text-zinc-900 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="pt-12 pb-2 px-4 flex items-center justify-between shrink-0">
        {step !== 'icloud' ? (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setStep(step === 'email_name' ? 'email' : 'icloud');
            }}
            className="flex items-center gap-0.5 text-[#007AFF] text-xs font-semibold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        ) : canCancel ? (
          <button
            type="button"
            onClick={onCancelAddICloud}
            className="flex items-center gap-1 text-[#007AFF] text-xs font-semibold cursor-pointer"
          >
            <X className="w-4 h-4" /> Cancel
          </button>
        ) : (
          <div className="w-12" />
        )}

        <div className="flex items-center gap-1.5">
          {(['icloud', 'email', 'email_name'] as const).map((s) => (
            <span
              key={s}
              className={`h-1.5 rounded-full transition-all ${
                step === s ? 'w-5 bg-[#007AFF]' : 'w-1.5 bg-zinc-300'
              }`}
            />
          ))}
        </div>

        <div className="w-12" />
      </div>

      {/* Wizard Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col">
        {step === 'icloud' && (
          <div className="space-y-5 flex-1">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#007AFF] to-[#5AC8FA] text-white flex items-center justify-center mx-auto shadow-md">
                <Cloud className="w-6 h-6" />
              </div>
              <h2 className="text-[20px] font-bold tracking-tight text-zinc-900">
                Add iCloud Account
              </h2>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Set up your Apple Account and optional profile photo for this iPhone.
              </p>
            </div>

            {/* Optional iCloud Profile Image */}
            <div className="flex flex-col items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative w-20 h-20 rounded-full bg-white border-2 border-dashed border-zinc-300 hover:border-[#007AFF] flex items-center justify-center overflow-hidden shadow-xs transition cursor-pointer group"
              >
                {avatarDataUrl ? (
                  <img src={avatarDataUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center text-zinc-400 group-hover:text-[#007AFF]">
                    <Camera className="w-5 h-5" />
                    <span className="text-[9px] font-semibold mt-0.5">Optional</span>
                  </div>
                )}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-semibold text-[#007AFF] cursor-pointer"
                >
                  {avatarDataUrl ? 'Change Profile Photo' : 'Add iCloud Photo (Optional)'}
                </button>
                {avatarDataUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarDataUrl(null)}
                    className="text-[11px] font-semibold text-rose-500 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* iCloud Fields */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 divide-y divide-zinc-100 overflow-hidden shadow-xs">
              <div className="px-3.5 py-2.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                  iCloud Name
                </label>
                <input
                  type="text"
                  value={icloudName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setIcloudName(val);
                    if (!icloudEmailEdited) {
                      const handle = val.toLowerCase().replace(/[^a-z0-9]/g, '');
                      setIcloudEmail(handle ? `${handle}@icloud.com` : '');
                    }
                  }}
                  placeholder="e.g. Jordan Cole"
                  className="w-full text-[13px] font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none mt-0.5 bg-transparent"
                />
              </div>
              <div className="px-3.5 py-2.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                  iCloud Apple ID
                </label>
                <input
                  type="email"
                  value={icloudEmail}
                  onChange={(e) => {
                    setIcloudEmailEdited(true);
                    setIcloudEmail(e.target.value);
                  }}
                  placeholder="name@icloud.com"
                  className="w-full text-[13px] font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none mt-0.5 bg-transparent"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-[11px] font-semibold text-rose-600 text-center">{errorMsg}</p>
            )}
          </div>
        )}

        {step === 'email' && (
          <div className="space-y-5 flex-1">
            <div className="text-center space-y-1.5 pt-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center mx-auto shadow-md">
                <Mail className="w-6 h-6" />
              </div>
              <h2 className="text-[20px] font-bold tracking-tight text-zinc-900">
                Add Email Account
              </h2>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                This email address automatically becomes your primary Mail account across this iPhone.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 shadow-xs">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                Email Address
              </label>
              <input
                type="email"
                value={mailEmail}
                onChange={(e) => setMailEmail(e.target.value)}
                placeholder="you@gmail.com"
                autoFocus
                className="w-full text-[14px] font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none mt-1 bg-transparent"
              />
            </div>

            {errorMsg && (
              <p className="text-[11px] font-semibold text-rose-600 text-center">{errorMsg}</p>
            )}
          </div>
        )}

        {step === 'email_name' && (
          <div className="space-y-5 flex-1">
            <div className="text-center space-y-1.5 pt-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mx-auto shadow-md">
                <User className="w-6 h-6" />
              </div>
              <h2 className="text-[20px] font-bold tracking-tight text-zinc-900">
                Add Email Name
              </h2>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Choose the display name shown on emails and your iPhone profile.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 shadow-xs">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                Email Name
              </label>
              <input
                type="text"
                value={mailName}
                onChange={(e) => {
                  setMailNameEdited(true);
                  setMailName(e.target.value);
                }}
                placeholder="e.g. Jordan Cole"
                autoFocus
                className="w-full text-[14px] font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none mt-1 bg-transparent"
              />
            </div>

            {/* Setup Summary */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 space-y-2 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#007AFF]" /> Ready to Start
              </p>
              <div className="flex items-center gap-2.5">
                {avatarDataUrl ? (
                  <img src={avatarDataUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-zinc-200 shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#007AFF] to-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {(icloudName.trim()[0] || 'I').toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-zinc-900 truncate">{icloudName.trim()}</p>
                  <p className="text-[10px] text-zinc-500 truncate">iCloud: {icloudEmail.trim()}</p>
                  <p className="text-[10px] text-[#007AFF] font-semibold truncate">
                    Mail: {mailName.trim() || icloudName.trim()} ({mailEmail.trim()})
                  </p>
                </div>
              </div>
            </div>

            {errorMsg && (
              <p className="text-[11px] font-semibold text-rose-600 text-center">{errorMsg}</p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Sticky Action Button */}
      <div className="p-5 pb-7 bg-[#F5F5F7] shrink-0">
        {step === 'icloud' && (
          <button
            type="button"
            onClick={handleContinueFromICloud}
            className="w-full py-3 rounded-2xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition cursor-pointer"
          >
            Continue <ChevronRight className="w-4 h-4" />
          </button>
        )}
        {step === 'email' && (
          <button
            type="button"
            onClick={handleContinueFromEmail}
            className="w-full py-3 rounded-2xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition cursor-pointer"
          >
            Continue <ChevronRight className="w-4 h-4" />
          </button>
        )}
        {step === 'email_name' && (
          <button
            type="button"
            onClick={handleFinishSetup}
            className="w-full py-3 rounded-2xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition cursor-pointer"
          >
            <Check className="w-4 h-4" /> Start iPhone
          </button>
        )}
      </div>
    </div>
  );
};
