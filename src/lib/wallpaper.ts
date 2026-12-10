import React from 'react';

export const DEFAULT_WALLPAPER = 'linear-gradient(45deg, #d1fae5 0%, #bfdbfe 50%, #fef3c7 100%)';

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
