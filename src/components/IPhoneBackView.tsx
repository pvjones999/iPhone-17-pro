import React from 'react';
import { DeviceModel, PhoneChassisColor } from '../lib/hardware';

interface IPhoneBackViewProps {
  isIPhone17Pro: boolean;
  deviceModel?: DeviceModel;
  chassisColor?: PhoneChassisColor;
  isFlashlightOn?: boolean;
  onFlipToFront?: () => void;
}

interface BackColorPalette {
  btnLeftBg: string;
  btnRightBg: string;
  frameBg: string;
  frameShadow: string;
  topSheenBg: string;
  bottomSheenBg: string;
  antennaLeftBg: string;
  antennaRightBg: string;
  plateauBg: string;
  plateauShadow: string;
  lensRingBg: string;
  lensRingShadow: string;
  flashOuterRingShadow: string;
  micBevelBg: string;
  micHoleBg: string;
  micHoleShadow: string;
  glassPanelBg: string;
  glassPanelShadow: string;
  glassGrainBg: string;
  appleLogoStops: [string, string, string];
  appleLogoStroke: string;
}

const BACK_COLOR_PALETTES: Record<PhoneChassisColor, BackColorPalette> = {
  orange: {
    btnLeftBg: 'linear-gradient(90deg, #ffb475 0%, #e56d2a 55%, #b94410 100%)',
    btnRightBg: 'linear-gradient(270deg, #ffb475 0%, #e26a27 55%, #b6410e 100%)',
    frameBg:
      'linear-gradient(90deg, #c84f18 0%, #fa9f5e 3.2%, #f4863f 7.5%, #ea732e 24%, #e56b26 52%, #dc611e 82%, #d25617 93%, #f79754 97.2%, #b53f0c 100%)',
    frameShadow:
      '0 28px 80px rgba(0,0,0,0.85), inset 0 3px 5px rgba(255, 222, 188, 0.78), inset 0 -4px 8px rgba(130, 42, 6, 0.72), inset 2px 0 4px rgba(255, 210, 168, 0.5), inset -2px 0 5px rgba(125, 38, 6, 0.55)',
    topSheenBg:
      'linear-gradient(180deg, rgba(255, 224, 190, 0.42) 0%, rgba(255, 195, 145, 0.08) 55%, rgba(255,195,145,0) 100%)',
    bottomSheenBg:
      'linear-gradient(0deg, rgba(132, 42, 6, 0.42) 0%, rgba(160, 58, 12, 0.06) 60%, rgba(160,58,12,0) 100%)',
    antennaLeftBg:
      'linear-gradient(90deg, rgba(168, 60, 14, 0.72) 0%, rgba(196, 82, 28, 0.45) 100%)',
    antennaRightBg:
      'linear-gradient(270deg, rgba(154, 52, 10, 0.75) 0%, rgba(188, 76, 24, 0.45) 100%)',
    plateauBg:
      'linear-gradient(142deg, #f38f4b 0%, #e77430 42%, #d86120 78%, #ca5217 100%)',
    plateauShadow:
      '2px 5px 14px rgba(102, 32, 4, 0.28), 5px 10px 24px rgba(96, 28, 4, 0.16), 0 1px 3px rgba(110, 36, 6, 0.22), inset 1.5px 2px 4px rgba(255, 222, 188, 0.58), inset -1.5px -2px 4px rgba(136, 44, 8, 0.3)',
    lensRingBg:
      'linear-gradient(138deg, #ffd1a6 0%, #f59452 24%, #df6927 56%, #b4410d 84%, #8f3008 100%)',
    lensRingShadow:
      '3px 6px 12px rgba(78, 22, 3, 0.46), 6px 10px 20px rgba(64, 18, 2, 0.24), 1px 2px 3px rgba(68, 20, 2, 0.32), inset 1.5px 1.5px 2px rgba(255, 232, 208, 0.76), inset -1.5px -1.5px 2.5px rgba(112, 34, 4, 0.58)',
    flashOuterRingShadow:
      'inset 0 1.5px 3px rgba(92, 32, 6, 0.34), inset 0 -1px 2px rgba(255, 222, 192, 0.45), 0 0 0 0.75px rgba(154, 62, 16, 0.22)',
    micBevelBg:
      'linear-gradient(135deg, rgba(104, 34, 6, 0.55) 0%, rgba(162, 64, 18, 0.3) 48%, rgba(255, 208, 164, 0.72) 100%)',
    micHoleBg: '#120602',
    micHoleShadow:
      'inset 0 0.8px 1.2px rgba(0,0,0,0.95), 0.5px 0.5px 0.8px rgba(255, 214, 174, 0.65)',
    glassPanelBg:
      'linear-gradient(172deg, #f88943 0%, #f37d35 46%, #eb722b 100%)',
    glassPanelShadow:
      'inset 0 1.5px 2px rgba(255, 214, 178, 0.36), inset 0 -1.5px 2px rgba(162, 58, 12, 0.25), 0 0 0 1px rgba(162, 58, 12, 0.28)',
    glassGrainBg:
      'radial-gradient(circle at 50% 35%, rgba(255, 200, 152, 0.14) 0%, rgba(255, 200, 152, 0) 68%)',
    appleLogoStops: ['#e8702b', '#df6521', '#d75d1b'],
    appleLogoStroke: 'rgba(255, 206, 168, 0.22)',
  },
  skyblue: {
    btnLeftBg: 'linear-gradient(90deg, #cbe9ff 0%, #73bdf6 55%, #3779b5 100%)',
    btnRightBg: 'linear-gradient(270deg, #cbe9ff 0%, #73bdf6 55%, #3779b5 100%)',
    frameBg:
      'linear-gradient(90deg, #3c7db8 0%, #a9dcff 3.2%, #86cbfb 7.5%, #6cbcf7 24%, #61b2f1 52%, #52a4e6 82%, #4495d8 93%, #9cd4fd 97.2%, #316ca5 100%)',
    frameShadow:
      '0 28px 80px rgba(0,0,0,0.85), inset 0 3px 5px rgba(224, 244, 255, 0.82), inset 0 -4px 8px rgba(24, 72, 120, 0.68), inset 2px 0 4px rgba(210, 238, 255, 0.55), inset -2px 0 5px rgba(24, 72, 120, 0.5)',
    topSheenBg:
      'linear-gradient(180deg, rgba(226, 246, 255, 0.45) 0%, rgba(176, 224, 255, 0.1) 55%, rgba(176,224,255,0) 100%)',
    bottomSheenBg:
      'linear-gradient(0deg, rgba(28, 78, 128, 0.38) 0%, rgba(45, 108, 166, 0.06) 60%, rgba(45,108,166,0) 100%)',
    antennaLeftBg:
      'linear-gradient(90deg, rgba(38, 92, 146, 0.68) 0%, rgba(62, 124, 184, 0.42) 100%)',
    antennaRightBg:
      'linear-gradient(270deg, rgba(34, 84, 136, 0.72) 0%, rgba(58, 118, 178, 0.42) 100%)',
    plateauBg:
      'linear-gradient(142deg, #8ecffe 0%, #6cbbf6 42%, #52a4e6 78%, #4292d4 100%)',
    plateauShadow:
      '2px 5px 14px rgba(18, 58, 98, 0.25), 5px 10px 24px rgba(16, 52, 90, 0.14), 0 1px 3px rgba(20, 62, 106, 0.2), inset 1.5px 2px 4px rgba(232, 248, 255, 0.64), inset -1.5px -2px 4px rgba(32, 84, 138, 0.26)',
    lensRingBg:
      'linear-gradient(138deg, #dcf1ff 0%, #86cbfb 24%, #5aaee9 56%, #3179ba 84%, #21598f 100%)',
    lensRingShadow:
      '3px 6px 12px rgba(14, 46, 82, 0.44), 6px 10px 20px rgba(14, 46, 82, 0.22), 1px 2px 3px rgba(16, 48, 86, 0.3), inset 1.5px 1.5px 2px rgba(238, 250, 255, 0.8), inset -1.5px -1.5px 2.5px rgba(24, 66, 108, 0.52)',
    flashOuterRingShadow:
      'inset 0 1.5px 3px rgba(28, 72, 116, 0.3), inset 0 -1px 2px rgba(226, 246, 255, 0.52), 0 0 0 0.75px rgba(46, 102, 156, 0.22)',
    micBevelBg:
      'linear-gradient(135deg, rgba(22, 60, 98, 0.55) 0%, rgba(44, 96, 148, 0.3) 48%, rgba(218, 242, 255, 0.76) 100%)',
    micHoleBg: '#081828',
    micHoleShadow:
      'inset 0 0.8px 1.2px rgba(0,0,0,0.95), 0.5px 0.5px 0.8px rgba(218, 242, 255, 0.7)',
    glassPanelBg:
      'linear-gradient(172deg, #86cbfe 0%, #6dbcf8 46%, #5aaeec 100%)',
    glassPanelShadow:
      'inset 0 1.5px 2px rgba(224, 244, 255, 0.44), inset 0 -1.5px 2px rgba(34, 90, 145, 0.22), 0 0 0 1px rgba(42, 102, 160, 0.25)',
    glassGrainBg:
      'radial-gradient(circle at 50% 35%, rgba(222, 244, 255, 0.18) 0%, rgba(222, 244, 255, 0) 68%)',
    appleLogoStops: ['#59a9e8', '#4c9ce0', '#418fd2'],
    appleLogoStroke: 'rgba(218, 240, 255, 0.3)',
  },
  silver: {
    btnLeftBg: 'linear-gradient(90deg, #ffffff 0%, #d4d8df 55%, #8f96a2 100%)',
    btnRightBg: 'linear-gradient(270deg, #ffffff 0%, #d4d8df 55%, #8f96a2 100%)',
    frameBg:
      'linear-gradient(90deg, #8b919c 0%, #f5f7fa 3.2%, #e6e9ef 7.5%, #d6dbe3 24%, #cfd4dd 52%, #c5cbd5 82%, #b9c0cb 93%, #eef1f5 97.2%, #7d8490 100%)',
    frameShadow:
      '0 28px 80px rgba(0,0,0,0.82), inset 0 3px 5px rgba(255, 255, 255, 0.9), inset 0 -4px 8px rgba(86, 92, 104, 0.55), inset 2px 0 4px rgba(255, 255, 255, 0.72), inset -2px 0 5px rgba(86, 92, 104, 0.45)',
    topSheenBg:
      'linear-gradient(180deg, rgba(255, 255, 255, 0.55) 0%, rgba(240, 243, 248, 0.12) 55%, rgba(240,243,248,0) 100%)',
    bottomSheenBg:
      'linear-gradient(0deg, rgba(96, 102, 114, 0.32) 0%, rgba(120, 126, 138, 0.05) 60%, rgba(120,126,138,0) 100%)',
    antennaLeftBg:
      'linear-gradient(90deg, rgba(112, 118, 128, 0.65) 0%, rgba(142, 148, 158, 0.38) 100%)',
    antennaRightBg:
      'linear-gradient(270deg, rgba(102, 108, 118, 0.68) 0%, rgba(136, 142, 152, 0.38) 100%)',
    plateauBg:
      'linear-gradient(142deg, #f2f4f8 0%, #dee2ea 42%, #ced3dd 78%, #c0c6d1 100%)',
    plateauShadow:
      '2px 5px 14px rgba(48, 54, 66, 0.18), 5px 10px 24px rgba(48, 54, 66, 0.1), 0 1px 3px rgba(56, 62, 74, 0.15), inset 1.5px 2px 4px rgba(255, 255, 255, 0.78), inset -1.5px -2px 4px rgba(104, 112, 126, 0.24)',
    lensRingBg:
      'linear-gradient(138deg, #ffffff 0%, #e7eaf0 24%, #c2c8d3 56%, #949ba8 84%, #727986 100%)',
    lensRingShadow:
      '3px 6px 12px rgba(32, 36, 44, 0.34), 6px 10px 20px rgba(32, 36, 44, 0.18), 1px 2px 3px rgba(32, 36, 44, 0.22), inset 1.5px 1.5px 2px rgba(255, 255, 255, 0.92), inset -1.5px -1.5px 2.5px rgba(84, 90, 102, 0.45)',
    flashOuterRingShadow:
      'inset 0 1.5px 3px rgba(72, 78, 90, 0.24), inset 0 -1px 2px rgba(255, 255, 255, 0.72), 0 0 0 0.75px rgba(136, 142, 154, 0.25)',
    micBevelBg:
      'linear-gradient(135deg, rgba(64, 70, 82, 0.55) 0%, rgba(110, 116, 128, 0.3) 48%, rgba(255, 255, 255, 0.88) 100%)',
    micHoleBg: '#16181d',
    micHoleShadow:
      'inset 0 0.8px 1.2px rgba(0,0,0,0.95), 0.5px 0.5px 0.8px rgba(255, 255, 255, 0.82)',
    glassPanelBg:
      'linear-gradient(172deg, #f1f3f7 0%, #e5e8ef 46%, #d9dde6 100%)',
    glassPanelShadow:
      'inset 0 1.5px 2px rgba(255, 255, 255, 0.65), inset 0 -1.5px 2px rgba(112, 118, 132, 0.22), 0 0 0 1px rgba(126, 132, 146, 0.28)',
    glassGrainBg:
      'radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 68%)',
    appleLogoStops: ['#cfd5df', '#c2c8d4', '#b4bcc9'],
    appleLogoStroke: 'rgba(255, 255, 255, 0.45)',
  },
  lightgold: {
    btnLeftBg: 'linear-gradient(90deg, #fff9e6 0%, #d8c694 55%, #8a7848 100%)',
    btnRightBg: 'linear-gradient(270deg, #fff9e6 0%, #d8c694 55%, #8a7848 100%)',
    frameBg:
      'linear-gradient(90deg, #7f6d3d 0%, #f8f0d8 2.4%, #d6c598 5.2%, #f4ecd5 14%, #faf6e8 50%, #f3ebd3 86%, #d4c293 94.8%, #f8f0d6 97.6%, #776537 100%)',
    frameShadow:
      '0 28px 80px rgba(0,0,0,0.82), inset 0 2.5px 4px rgba(255, 252, 240, 0.92), inset 0 -3px 6px rgba(122, 104, 58, 0.55), inset 2px 0 3px rgba(255, 250, 232, 0.78), inset -2px 0 4px rgba(112, 94, 48, 0.5)',
    topSheenBg:
      'linear-gradient(180deg, rgba(255, 253, 245, 0.55) 0%, rgba(248, 242, 224, 0.12) 55%, rgba(248,242,224,0) 100%)',
    bottomSheenBg:
      'linear-gradient(0deg, rgba(126, 110, 68, 0.25) 0%, rgba(164, 148, 106, 0.04) 60%, rgba(164,148,106,0) 100%)',
    antennaLeftBg:
      'linear-gradient(90deg, rgba(146, 130, 88, 0.65) 0%, rgba(188, 172, 132, 0.35) 100%)',
    antennaRightBg:
      'linear-gradient(270deg, rgba(138, 122, 80, 0.68) 0%, rgba(182, 166, 126, 0.35) 100%)',
    plateauBg:
      'linear-gradient(142deg, #fcfaf0 0%, #f6f0df 48%, #ede4cd 100%)',
    plateauShadow:
      '1px 5px 14px rgba(112, 98, 62, 0.18), 3px 9px 22px rgba(98, 84, 52, 0.1), inset 1.5px 2px 4px rgba(255, 255, 255, 0.94), inset -1px -1.5px 3px rgba(176, 162, 126, 0.28)',
    lensRingBg:
      'linear-gradient(138deg, #fffbe8 0%, #dfd0a2 24%, #b5a16a 56%, #7d6b3b 84%, #524522 100%)',
    lensRingShadow:
      '2px 5px 11px rgba(68, 56, 26, 0.42), 5px 9px 18px rgba(58, 48, 22, 0.2), inset 1.5px 1.5px 2px rgba(255, 252, 238, 0.92), inset -1.5px -1.5px 2.5px rgba(82, 68, 32, 0.5)',
    flashOuterRingShadow:
      'inset 0 1.5px 3px rgba(108, 96, 66, 0.24), inset 0 -1px 2px rgba(255, 255, 255, 0.8), 0 0 0 0.75px rgba(170, 158, 126, 0.3)',
    micBevelBg:
      'linear-gradient(135deg, rgba(118, 108, 82, 0.48) 0%, rgba(168, 156, 126, 0.3) 48%, rgba(255, 255, 255, 0.88) 100%)',
    micHoleBg: '#3e3a32',
    micHoleShadow:
      'inset 0 0.8px 1.2px rgba(0,0,0,0.8), 0.5px 0.5px 0.8px rgba(255, 255, 255, 0.85)',
    glassPanelBg:
      'linear-gradient(174deg, #fcf9f0 0%, #f7f2e3 48%, #f1ead6 100%)',
    glassPanelShadow:
      'inset 0 1.5px 2px rgba(255, 255, 255, 0.8), inset 0 -1.5px 2px rgba(164, 148, 108, 0.16), 0 0 0 1px rgba(154, 138, 96, 0.25)',
    glassGrainBg:
      'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 252, 240, 0) 68%)',
    appleLogoStops: ['#ffffff', '#fdfcf7', '#f7f4eb'],
    appleLogoStroke: 'rgba(220, 212, 188, 0.28)',
  },
  cloudwhite: {
    btnLeftBg: 'linear-gradient(90deg, #ffffff 0%, #e4e8f0 55%, #a1a9b8 100%)',
    btnRightBg: 'linear-gradient(270deg, #ffffff 0%, #e4e8f0 55%, #a1a9b8 100%)',
    frameBg:
      'linear-gradient(90deg, #98a0ae 0%, #ffffff 2.4%, #dce1ea 5.2%, #f5f7fa 14%, #fcfdfe 50%, #f3f5f9 86%, #d9dee7 94.8%, #ffffff 97.6%, #8e96a4 100%)',
    frameShadow:
      '0 28px 80px rgba(0,0,0,0.8), inset 0 2.5px 4px rgba(255, 255, 255, 0.96), inset 0 -3px 6px rgba(108, 116, 132, 0.42), inset 2px 0 3px rgba(255, 255, 255, 0.86), inset -2px 0 4px rgba(104, 112, 128, 0.4)',
    topSheenBg:
      'linear-gradient(180deg, rgba(255, 255, 255, 0.65) 0%, rgba(240, 244, 250, 0.14) 55%, rgba(240,244,250,0) 100%)',
    bottomSheenBg:
      'linear-gradient(0deg, rgba(124, 132, 148, 0.22) 0%, rgba(164, 172, 188, 0.04) 60%, rgba(164,172,188,0) 100%)',
    antennaLeftBg:
      'linear-gradient(90deg, rgba(132, 140, 154, 0.58) 0%, rgba(176, 184, 198, 0.32) 100%)',
    antennaRightBg:
      'linear-gradient(270deg, rgba(124, 132, 146, 0.62) 0%, rgba(170, 178, 192, 0.32) 100%)',
    plateauBg:
      'linear-gradient(142deg, #ffffff 0%, #f5f7fb 48%, #ebeff6 100%)',
    plateauShadow:
      '1px 5px 14px rgba(74, 84, 102, 0.16), 3px 9px 22px rgba(74, 84, 102, 0.08), inset 1.5px 2px 4px rgba(255, 255, 255, 0.96), inset -1px -1.5px 3px rgba(160, 170, 188, 0.24)',
    lensRingBg:
      'linear-gradient(138deg, #ffffff 0%, #eceff5 24%, #c7cdd8 56%, #949ca9 84%, #6e7684 100%)',
    lensRingShadow:
      '2px 5px 11px rgba(42, 48, 60, 0.34), 5px 9px 18px rgba(42, 48, 60, 0.16), inset 1.5px 1.5px 2px rgba(255, 255, 255, 0.96), inset -1.5px -1.5px 2.5px rgba(84, 92, 106, 0.42)',
    flashOuterRingShadow:
      'inset 0 1.5px 3px rgba(86, 94, 110, 0.22), inset 0 -1px 2px rgba(255, 255, 255, 0.85), 0 0 0 0.75px rgba(154, 162, 178, 0.28)',
    micBevelBg:
      'linear-gradient(135deg, rgba(84, 92, 108, 0.48) 0%, rgba(142, 150, 166, 0.28) 48%, rgba(255, 255, 255, 0.92) 100%)',
    micHoleBg: '#2b303a',
    micHoleShadow:
      'inset 0 0.8px 1.2px rgba(0,0,0,0.82), 0.5px 0.5px 0.8px rgba(255, 255, 255, 0.88)',
    glassPanelBg:
      'linear-gradient(174deg, #fefeff 0%, #f6f8fc 48%, #edf1f7 100%)',
    glassPanelShadow:
      'inset 0 1.5px 2px rgba(255, 255, 255, 0.88), inset 0 -1.5px 2px rgba(148, 158, 176, 0.16), 0 0 0 1px rgba(156, 166, 184, 0.22)',
    glassGrainBg:
      'radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.48) 0%, rgba(255, 255, 255, 0) 68%)',
    appleLogoStops: ['#ffffff', '#f8fafc', '#edf1f6'],
    appleLogoStroke: 'rgba(196, 204, 218, 0.34)',
  },
  spaceblack: {
    btnLeftBg: 'linear-gradient(90deg, #4b4d53 0%, #202226 55%, #090a0c 100%)',
    btnRightBg: 'linear-gradient(270deg, #4b4d53 0%, #202226 55%, #090a0c 100%)',
    frameBg:
      'linear-gradient(90deg, #090a0c 0%, #4b4d54 2.4%, #202226 5.4%, #2f3135 14%, #333539 50%, #2d2f33 86%, #1f2125 94.6%, #494b52 97.6%, #08090b 100%)',
    frameShadow:
      '0 28px 80px rgba(0,0,0,0.92), inset 0 2.5px 4px rgba(255, 255, 255, 0.26), inset 0 -4px 8px rgba(0, 0, 0, 0.9), inset 2px 0 3px rgba(255, 255, 255, 0.2), inset -2px 0 4px rgba(0, 0, 0, 0.85)',
    topSheenBg:
      'linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 55%, rgba(255,255,255,0) 100%)',
    bottomSheenBg:
      'linear-gradient(0deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.06) 60%, rgba(0,0,0,0) 100%)',
    antennaLeftBg:
      'linear-gradient(90deg, rgba(16, 17, 20, 0.85) 0%, rgba(42, 44, 48, 0.5) 100%)',
    antennaRightBg:
      'linear-gradient(270deg, rgba(14, 15, 18, 0.88) 0%, rgba(38, 40, 44, 0.5) 100%)',
    // Distinctly darker camera plateau than the lighter matte graphite back glass
    plateauBg:
      'linear-gradient(148deg, #181a1e 0%, #111317 48%, #0c0e11 100%)',
    plateauShadow:
      '0 6px 18px rgba(0, 0, 0, 0.52), 0 2px 6px rgba(0, 0, 0, 0.36), inset 0 1px 2px rgba(255, 255, 255, 0.14), inset 0 -1.5px 3px rgba(0, 0, 0, 0.72)',
    lensRingBg:
      'linear-gradient(138deg, #52555e 0%, #26282e 24%, #141519 56%, #08090b 84%, #030304 100%)',
    lensRingShadow:
      '2px 5px 12px rgba(0, 0, 0, 0.78), 5px 9px 18px rgba(0, 0, 0, 0.45), inset 1.2px 1.2px 2px rgba(255, 255, 255, 0.24), inset -1.2px -1.2px 2px rgba(0, 0, 0, 0.9)',
    flashOuterRingShadow:
      'inset 0 1.5px 3px rgba(0, 0, 0, 0.55), inset 0 -1px 2px rgba(255, 255, 255, 0.18), 0 0 0 0.75px rgba(255, 255, 255, 0.1)',
    micBevelBg:
      'linear-gradient(135deg, rgba(6, 7, 8, 0.85) 0%, rgba(32, 34, 38, 0.45) 48%, rgba(120, 124, 134, 0.42) 100%)',
    micHoleBg: '#23252a',
    micHoleShadow:
      'inset 0 0.8px 1.2px rgba(0,0,0,0.95), 0.5px 0.5px 0.8px rgba(255, 255, 255, 0.18)',
    // Lighter matte graphite/charcoal back body so camera bar is noticeably darker
    glassPanelBg:
      'linear-gradient(174deg, #3c3e42 0%, #323438 46%, #2a2c30 100%)',
    glassPanelShadow:
      'inset 0 1.5px 2px rgba(255, 255, 255, 0.12), inset 0 -1.5px 2px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(18, 19, 22, 0.7)',
    glassGrainBg:
      'radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 68%)',
    appleLogoStops: ['#16181c', '#101215', '#0b0c0e'],
    appleLogoStroke: 'rgba(255, 255, 255, 0.05)',
  },
};

const CameraLens: React.FC<{
  size?: number;
  apertureSize?: number;
  ringBg: string;
  ringShadow: string;
}> = ({
  size = 92,
  apertureSize = 24,
  ringBg,
  ringShadow,
}) => {
  return (
    <div
      className="relative rounded-full flex items-center justify-center select-none"
      style={{
        width: size,
        height: size,
        background: ringBg,
        boxShadow: ringShadow,
        padding: 5.5,
      }}
    >
      {/* Fine dark machined titanium-black rim & undercut */}
      <div
        className="w-full h-full rounded-full flex items-center justify-center relative"
        style={{
          background:
            'linear-gradient(142deg, #27272b 0%, #111113 42%, #070709 100%)',
          boxShadow:
            '0 0 0 0.8px rgba(0,0,0,0.65), inset 0.8px 0.8px 1.2px rgba(255,255,255,0.16), inset -0.8px -0.8px 1.5px rgba(0,0,0,0.9)',
          padding: 2.5,
        }}
      >
        {/* Wide solid dark matte-black inner optical surround (~70-75% of lens diameter) */}
        <div
          className="w-full h-full rounded-full flex items-center justify-center relative"
          style={{
            background:
              'radial-gradient(circle at 46% 42%, #151518 0%, #0e0e11 58%, #09090b 100%)',
            boxShadow:
              'inset 0 1.5px 4px rgba(0,0,0,0.92), inset 0 0 0 1px rgba(255,255,255,0.03)',
          }}
        >
          {/* Subtle stepped matte baffle ring inside the dark housing */}
          <div
            className="rounded-full flex items-center justify-center relative"
            style={{
              width: '64%',
              height: '64%',
              background:
                'radial-gradient(circle at 48% 45%, #121215 0%, #0b0b0d 72%, #070709 100%)',
              boxShadow:
                'inset 0 0 0 0.8px rgba(255,255,255,0.035), 0 0 2px rgba(0,0,0,0.8)',
            }}
          >
            {/* Smaller recessed deep near-black optical glass pupil in dead center */}
            <div
              className="rounded-full flex items-center justify-center relative overflow-hidden"
              style={{
                width: apertureSize,
                height: apertureSize,
                background:
                  'radial-gradient(circle at 50% 50%, #0a0b12 0%, #040408 62%, #010102 100%)',
                boxShadow:
                  '0 0 0 1.5px #030304, inset 0 2px 5px rgba(0,0,0,0.98), inset 0 0 0 0.75px rgba(255,255,255,0.06)',
              }}
            >
              {/* Tiny subtle dark-purple / deep-blue upper-left AR glint */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse 52% 38% at 34% 30%, rgba(78, 60, 142, 0.34) 0%, rgba(44, 68, 134, 0.22) 52%, transparent 82%)',
                }}
              />
              {/* Tiny subtle dark-purple / indigo lower-right counter AR glint */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse 46% 34% at 72% 72%, rgba(90, 62, 138, 0.24) 0%, rgba(42, 62, 122, 0.14) 50%, transparent 80%)',
                }}
              />

              {/* Faint micro-iris in dead center */}
              <div
                className="rounded-full flex items-center justify-center relative"
                style={{
                  width: Math.max(10, Math.round(apertureSize * 0.46)),
                  height: Math.max(10, Math.round(apertureSize * 0.46)),
                  background:
                    'radial-gradient(circle at 46% 44%, #181d30 0%, #080a12 58%, #020204 100%)',
                  boxShadow:
                    '0 0 0 1px rgba(102, 118, 178, 0.14), inset 0 1px 2px rgba(0,0,0,0.95)',
                }}
              >
                {/* Dead-center dark aperture pinhole */}
                <div
                  className="rounded-full relative"
                  style={{
                    width: Math.max(4, Math.round(apertureSize * 0.2)),
                    height: Math.max(4, Math.round(apertureSize * 0.2)),
                    background: '#010103',
                  }}
                >
                  {/* Microscopic cool-indigo optical catchlight */}
                  <div
                    className="absolute rounded-full"
                    style={{
                      width: 2,
                      height: 2,
                      top: 0.5,
                      left: 0.5,
                      background: 'rgba(180, 200, 255, 0.42)',
                      filter: 'blur(0.3px)',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const IPhoneBackView: React.FC<IPhoneBackViewProps> = ({
  isIPhone17Pro,
  deviceModel = isIPhone17Pro ? 'iPhone17Pro' : 'standard',
  chassisColor = 'orange',
  isFlashlightOn = false,
  onFlipToFront,
}) => {
  const isAir = deviceModel === 'iPhone17Air';
  const isModernShell = isIPhone17Pro || isAir;
  const lensSize = isModernShell ? 104 : 98;
  const palette = BACK_COLOR_PALETTES[chassisColor] || BACK_COLOR_PALETTES.orange;
  const logoGradId = `iphoneBackAppleLogo_${deviceModel}_${chassisColor}`;
  const grainFilterId = `iphoneBackPlateauGrain_${deviceModel}_${chassisColor}`;

  return (
    <div
      id="iphone17_back_chassis"
      data-device-model={deviceModel}
      data-chassis-color={chassisColor}
      className={`relative w-full h-full select-none overflow-visible ${
        isModernShell ? 'rounded-[62px]' : 'rounded-[60px]'
      }`}
    >
      {/* Left Side Hardware Button (Power / Side Button mirrored on rear view) */}
      <div
        className="absolute -left-[4px] top-[31.5%] w-[4.5px] h-[94px] rounded-l-[3px] pointer-events-none"
        style={{
          background: palette.btnLeftBg,
          boxShadow: '-1.5px 0 4px rgba(0,0,0,0.45)',
        }}
      />

      {/* Right Side Hardware Buttons (Action + Volume Up + Volume Down mirrored on rear view) */}
      <div className="absolute -right-[4px] top-[19.5%] flex flex-col gap-3 pointer-events-none">
        <div
          className="w-[4.5px] h-[30px] rounded-r-[3px]"
          style={{
            background: palette.btnRightBg,
            boxShadow: '1.5px 0 4px rgba(0,0,0,0.45)',
          }}
        />
        <div
          className="w-[4.5px] h-[54px] rounded-r-[3px] mt-1"
          style={{
            background: palette.btnRightBg,
            boxShadow: '1.5px 0 4px rgba(0,0,0,0.45)',
          }}
        />
        <div
          className="w-[4.5px] h-[54px] rounded-r-[3px]"
          style={{
            background: palette.btnRightBg,
            boxShadow: '1.5px 0 4px rgba(0,0,0,0.45)',
          }}
        />
      </div>

      {/* Main Anodized Titanium / Aluminum Unibody Frame */}
      <div
        className={`relative w-full h-full overflow-hidden ${
          isModernShell ? 'rounded-[62px]' : 'rounded-[60px]'
        }`}
        style={{
          background: palette.frameBg,
          boxShadow: palette.frameShadow,
        }}
      >
        {isAir ? (
          /* ============================================================
             iPHONE 17 AIR REAR CHASSIS:
             - Continuous frosted matte glass back (no lower Pro cutout)
             - Sleek top horizontal capsule camera plateau
             - Single large camera lens on left + mic & flash on right
             ============================================================ */
          <>
            {/* Continuous Frosted Back Glass inside slim polished outer metallic frame rim */}
            <div
              className="absolute inset-[4px] rounded-[58px] overflow-hidden"
              style={{
                background: palette.glassPanelBg,
                boxShadow: palette.glassPanelShadow,
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: palette.glassGrainBg }}
              />
            </div>

            {/* Subtle top & bottom metallic edge sheen highlights */}
            <div
              className="absolute inset-x-0 top-0 h-10 pointer-events-none"
              style={{ background: palette.topSheenBg }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
              style={{ background: palette.bottomSheenBg }}
            />

            {/* 4 Subtle Flush Antenna Bands along outer titanium rails */}
            <div
              className="absolute left-0 top-[74px] w-[12px] h-[5px] pointer-events-none"
              style={{ background: palette.antennaLeftBg }}
            />
            <div
              className="absolute right-0 top-[74px] w-[12px] h-[5px] pointer-events-none"
              style={{ background: palette.antennaRightBg }}
            />
            <div
              className="absolute left-0 bottom-[82px] w-[12px] h-[5px] pointer-events-none"
              style={{ background: palette.antennaLeftBg }}
            />
            <div
              className="absolute right-0 bottom-[82px] w-[12px] h-[5px] pointer-events-none"
              style={{ background: palette.antennaRightBg }}
            />

            {/* Full-Width Horizontal Capsule/Pill Camera Plateau */}
            <div
              id="iphone17_air_camera_bar"
              className="absolute left-[14px] right-[14px] top-[16px] rounded-[56px]"
              style={{
                height: 112,
                background: palette.plateauBg,
                boxShadow: palette.plateauShadow,
              }}
            >
              {/* Subtle milled anodized matte micro-grain */}
              <svg
                className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none mix-blend-overlay rounded-[56px]"
                aria-hidden="true"
              >
                <filter id={grainFilterId}>
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.92"
                    numOctaves="3"
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
                <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
              </svg>

              {/* Single Left 48MP Fusion Camera Lens centered inside capsule end */}
              <div className="absolute left-[11px] top-1/2 -translate-y-1/2">
                <CameraLens
                  size={90}
                  apertureSize={26}
                  ringBg={palette.lensRingBg}
                  ringShadow={palette.lensRingShadow}
                />
              </div>

              {/* Right Horizontal Sensor Pair: Mic Pinhole + Frosted True Tone Flash */}
              <div className="absolute right-[24px] top-1/2 -translate-y-1/2 flex items-center gap-[18px]">
                {/* Micro-Perforated Acoustic Microphone Dot */}
                <div
                  className="w-[9px] h-[9px] rounded-full flex items-center justify-center"
                  style={{ background: palette.micBevelBg }}
                >
                  <div
                    className="w-[5.5px] h-[5.5px] rounded-full"
                    style={{
                      background: palette.micHoleBg,
                      boxShadow: palette.micHoleShadow,
                    }}
                  />
                </div>

                {/* Compact Frosted True Tone LED Flash */}
                <div
                  className="w-[30px] h-[30px] rounded-full relative flex items-center justify-center overflow-hidden transition-all duration-300"
                  style={{
                    background: isFlashlightOn
                      ? 'radial-gradient(circle, #ffffff 0%, #fffbeb 55%, #fde68a 100%)'
                      : 'radial-gradient(circle at 48% 46%, rgba(255, 253, 248, 0.96) 0%, rgba(238, 240, 244, 0.9) 42%, rgba(212, 215, 222, 0.84) 76%, rgba(186, 190, 198, 0.88) 100%)',
                    boxShadow: isFlashlightOn
                      ? '0 0 36px 13px rgba(255, 248, 214, 0.92), 0 0 14px 4px rgba(255, 255, 255, 0.95), inset 0 1px 2px #ffffff'
                      : palette.flashOuterRingShadow,
                  }}
                >
                  <div
                    className="absolute inset-[2px] rounded-full pointer-events-none"
                    style={{
                      background:
                        'repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1.5px, rgba(168,172,180,0.16) 2.5px, rgba(245,245,248,0.18) 4px)',
                      opacity: isFlashlightOn ? 0.25 : 0.72,
                    }}
                  />
                  <div
                    className="w-[15px] h-[15px] rounded-full relative pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(255, 253, 246, 0.94) 0%, rgba(244, 243, 242, 0.6) 54%, rgba(220, 221, 226, 0) 100%)',
                      boxShadow: 'inset 0 0 3px rgba(255,255,255,0.7)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Dead-Centered Apple Logo on Seamless Frosted Back Glass */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={onFlipToFront}
                aria-label="Flip back to front screen"
                title="Tap to flip back to front screen"
                className="pointer-events-auto flex items-center justify-center p-6 rounded-full cursor-pointer active:scale-95 transition-transform focus:outline-none"
              >
                <svg viewBox="0 0 384 512" className="w-[82px] h-[98px]" aria-hidden="true">
                  <defs>
                    <linearGradient id={logoGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={palette.appleLogoStops[0]} stopOpacity="0.96" />
                      <stop offset="55%" stopColor={palette.appleLogoStops[1]} stopOpacity="0.96" />
                      <stop offset="100%" stopColor={palette.appleLogoStops[2]} stopOpacity="0.96" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
                    fill={`url(#${logoGradId})`}
                    stroke={palette.appleLogoStroke}
                    strokeWidth="2.5"
                  />
                </svg>
              </button>
            </div>
          </>
        ) : (
          /* ============================================================
             iPHONE 17 PRO REAR CHASSIS:
             - Full-width tall triple-camera CNC plateau + LiDAR
             - Lower matte Ceramic Shield inset panel + Apple Logo
             ============================================================ */
          <>
            {/* Top & Bottom subtle cylindrical sheen highlights across aluminum unibody */}
            <div
              className="absolute inset-x-0 top-0 h-14 pointer-events-none"
              style={{
                background: palette.topSheenBg,
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-14 pointer-events-none"
              style={{
                background: palette.bottomSheenBg,
              }}
            />

            {/* 4 Subtle Flush Antenna Bands along the outer curved rails */}
            <div
              className="absolute left-0 top-[74px] w-[15px] h-[5.5px] pointer-events-none"
              style={{
                background: palette.antennaLeftBg,
              }}
            />
            <div
              className="absolute right-0 top-[74px] w-[15px] h-[5.5px] pointer-events-none"
              style={{
                background: palette.antennaRightBg,
              }}
            />
            <div
              className="absolute left-0 bottom-[82px] w-[15px] h-[5.5px] pointer-events-none"
              style={{
                background: palette.antennaLeftBg,
              }}
            />
            <div
              className="absolute right-0 bottom-[82px] w-[15px] h-[5.5px] pointer-events-none"
              style={{
                background: palette.antennaRightBg,
              }}
            />

            {/* FULL-WIDTH RAISED CAMERA PLATEAU (CNC-Milled iPhone 17 Pro Max) */}
            <div
              className={`absolute left-[16px] right-[16px] top-[18px] ${
                isIPhone17Pro ? 'rounded-[58px]' : 'rounded-[54px]'
              }`}
              style={{
                height: isIPhone17Pro ? 234 : 220,
                background: palette.plateauBg,
                boxShadow: palette.plateauShadow,
              }}
            >
              {/* Fine bead-blasted anodized matte aluminum micro-grain */}
              <svg
                className={`absolute inset-0 w-full h-full opacity-[0.065] pointer-events-none mix-blend-overlay ${
                  isIPhone17Pro ? 'rounded-[58px]' : 'rounded-[54px]'
                }`}
                aria-hidden="true"
              >
                <filter id={grainFilterId}>
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.92"
                    numOctaves="3"
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
                <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
              </svg>

              {/* Left Triple Pro Camera Array */}
              <div className="absolute left-[7px] top-[7px]">
                <CameraLens
                  size={lensSize}
                  apertureSize={isIPhone17Pro ? 28 : 26}
                  ringBg={palette.lensRingBg}
                  ringShadow={palette.lensRingShadow}
                />
              </div>

              <div className="absolute left-[7px] bottom-[7px]">
                <CameraLens
                  size={lensSize}
                  apertureSize={isIPhone17Pro ? 30 : 28}
                  ringBg={palette.lensRingBg}
                  ringShadow={palette.lensRingShadow}
                />
              </div>

              <div
                className="absolute"
                style={{
                  left: isIPhone17Pro ? 108 : 100,
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              >
                <CameraLens
                  size={lensSize}
                  apertureSize={isIPhone17Pro ? 35 : 33}
                  ringBg={palette.lensRingBg}
                  ringShadow={palette.lensRingShadow}
                />
              </div>

              {/* Right Vertical Sensor Column: True Tone Flash, Mic Pinhole, LiDAR Scanner */}
              <div className="absolute right-[26px] top-[20px] bottom-[20px] flex flex-col items-center justify-between">
                {/* True Tone Adaptive LED Flash */}
                <div
                  className="w-[38px] h-[38px] rounded-full relative flex items-center justify-center overflow-hidden transition-all duration-300"
                  style={{
                    background: isFlashlightOn
                      ? 'radial-gradient(circle, #ffffff 0%, #fffbeb 55%, #fde68a 100%)'
                      : 'radial-gradient(circle at 48% 46%, rgba(255, 253, 248, 0.94) 0%, rgba(240, 240, 243, 0.88) 38%, rgba(218, 219, 224, 0.82) 72%, rgba(192, 194, 200, 0.86) 100%)',
                    boxShadow: isFlashlightOn
                      ? '0 0 38px 14px rgba(255, 248, 214, 0.92), 0 0 16px 4px rgba(255, 255, 255, 0.95), inset 0 1px 2px #ffffff'
                      : palette.flashOuterRingShadow,
                  }}
                >
                  <div
                    className="absolute inset-[2px] rounded-full pointer-events-none"
                    style={{
                      background:
                        'repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1.5px, rgba(168,172,180,0.14) 2.5px, rgba(245,245,248,0.18) 4px)',
                      opacity: isFlashlightOn ? 0.25 : 0.72,
                    }}
                  />
                  <div
                    className="w-[20px] h-[20px] rounded-full relative pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(255, 253, 246, 0.92) 0%, rgba(244, 243, 242, 0.58) 54%, rgba(220, 221, 226, 0) 100%)',
                      boxShadow: 'inset 0 0 4px rgba(255,255,255,0.65)',
                    }}
                  />
                </div>

                {/* Rear Acoustic Microphone Pinhole */}
                <div
                  className="w-[7.5px] h-[7.5px] rounded-full flex items-center justify-center"
                  style={{
                    background: palette.micBevelBg,
                  }}
                >
                  <div
                    className="w-[4.5px] h-[4.5px] rounded-full"
                    style={{
                      background: palette.micHoleBg,
                      boxShadow: palette.micHoleShadow,
                    }}
                  />
                </div>

                {/* LiDAR Scanner — Completely Flat, Flush, Pure Pitch-Black Disc */}
                <div
                  className="w-[38px] h-[38px] rounded-full"
                  style={{
                    background: '#050505',
                  }}
                />
              </div>
            </div>

            {/* LOWER MATTE CERAMIC SHIELD GLASS INSET PANEL + APPLE LOGO */}
            <div
              className="absolute left-[18px] right-[18px] bottom-[24px] rounded-[46px] flex items-center justify-center"
              style={{
                top: isIPhone17Pro ? 270 : 256,
                background: palette.glassPanelBg,
                boxShadow: palette.glassPanelShadow,
              }}
            >
              <div
                className="absolute inset-0 rounded-[46px] pointer-events-none"
                style={{
                  background: palette.glassGrainBg,
                }}
              />

              <button
                type="button"
                onClick={onFlipToFront}
                aria-label="Flip back to front screen"
                title="Tap to flip back to front screen"
                className="relative z-10 flex items-center justify-center p-6 rounded-full cursor-pointer active:scale-95 transition-transform focus:outline-none"
              >
                <svg
                  viewBox="0 0 384 512"
                  className="w-[86px] h-[104px]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={logoGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={palette.appleLogoStops[0]} stopOpacity="0.95" />
                      <stop offset="55%" stopColor={palette.appleLogoStops[1]} stopOpacity="0.95" />
                      <stop offset="100%" stopColor={palette.appleLogoStops[2]} stopOpacity="0.95" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
                    fill={`url(#${logoGradId})`}
                    stroke={palette.appleLogoStroke}
                    strokeWidth="3"
                  />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
