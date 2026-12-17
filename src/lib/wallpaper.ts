import React from 'react';

export const DEFAULT_WALLPAPER = 'linear-gradient(45deg, #d1fae5 0%, #bfdbfe 50%, #fef3c7 100%)';

export const PRESET_WALLPAPERS: string[] = [
  'linear-gradient(135deg, #1e3c72 0%, #2a5298 40%, #20b2aa 100%)', // Aurora Forest
  'linear-gradient(135deg, #fffcf0 0%, #ffebcc 33%, #ffe0b3 66%, #ffd1b3 100%)', // Solaris Peach
  'linear-gradient(135deg, #e3f0e5 0%, #bfdad0 25%, #daebd3 50%, #bbc5de 75%, #a6bcd8 100%)', // Original Sage
  'linear-gradient(135deg, #0f0c20 0%, #1a103c 50%, #05040a 100%)', // Midnight Neon
  'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 45%, #a18cd1 100%)', // Sunset Prism
  'linear-gradient(135deg, #09203f 0%, #537895 100%)', // Titanium Ocean
];

export function pickNewDistinctWallpaper(previousWallpaper?: string | null): string {
  const prev = (previousWallpaper || '').trim();
  const candidates = PRESET_WALLPAPERS.filter((wp) => wp !== prev && wp !== DEFAULT_WALLPAPER);
  const pool = candidates.length > 0 ? candidates : PRESET_WALLPAPERS;
  return pool[Math.floor(Math.random() * pool.length)] || PRESET_WALLPAPERS[0];
}

export function isImageWallpaper(wp: string): boolean {
  if (!wp) return false;
  return (
    wp.startsWith('data:image/') ||
    wp.startsWith('http://') ||
    wp.startsWith('https://') ||
    wp.startsWith('blob:') ||
    wp.startsWith('url(')
  );
}

export function isDarkWallpaper(wp: string): boolean {
  if (!wp) return false;
  if (isImageWallpaper(wp)) return true;
  return wp.includes('#1e3c72') || wp.includes('#0f0c20') || wp.includes('#05040a');
}

export function getWallpaperStyle(wp: string): React.CSSProperties {
  const val = wp || DEFAULT_WALLPAPER;
  if (isImageWallpaper(val)) {
    const bgUrl = val.startsWith('url(') ? val : `url("${val}")`;
    return {
      backgroundImage: bgUrl,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    };
  }
  return {
    backgroundImage: val,
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  };
}
