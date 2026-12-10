import React from 'react';

interface IPhoneBackViewProps {
  isIPhone17Pro: boolean;
  isFlashlightOn?: boolean;
  onFlipToFront?: () => void;
}

const CameraLens: React.FC<{
  size?: number;
  lensTint?: string;
  innerPupilSize?: number;
}> = ({ size = 90, lensTint = 'rgba(72, 102, 178, 0.36)', innerPupilSize = 24 }) => {
  return (
    <div
      className="relative rounded-full flex items-center justify-center select-none"
      style={{
        width: size,
        height: size,
        background:
          'linear-gradient(145deg, #ffba7e 0%, #e7712e 38%, #ba440f 85%, #993409 100%)',
        boxShadow:
          '0 7px 14px rgba(82, 24, 3, 0.52), 0 2px 4px rgba(68, 20, 2, 0.4), inset 0 1.5px 1.5px rgba(255, 228, 198, 0.72)',
        padding: 4.5,
      }}
    >
      {/* Machined dark outer titanium-black ring */}
      <div
        className="w-full h-full rounded-full flex items-center justify-center relative"
        style={{
          background:
            'linear-gradient(145deg, #2a2a2e 0%, #101012 45%, #060607 100%)',
          boxShadow:
            'inset 0 1px 2px rgba(255,255,255,0.22), inset 0 -1px 2px rgba(0,0,0,0.85)',
          padding: 5,
        }}
      >
        {/* Matte anodized inner optical housing */}
        <div
          className="w-full h-full rounded-full flex items-center justify-center relative"
          style={{
            background:
              'radial-gradient(circle at 38% 32%, #232327 0%, #121215 62%, #09090b 100%)',
            boxShadow:
              'inset 0 0 0 1.5px rgba(255,255,255,0.06), inset 0 3px 7px rgba(0,0,0,0.9)',
          }}
        >
          {/* Stepped baffle ring */}
          <div
            className="rounded-full flex items-center justify-center relative"
            style={{
              width: '74%',
              height: '74%',
              background:
                'radial-gradient(circle at 42% 36%, #1c1d24 0%, #0b0c10 70%, #050507 100%)',
              boxShadow:
                'inset 0 0 0 1px rgba(255,255,255,0.08), 0 0 4px rgba(0,0,0,0.85)',
            }}
          >
            {/* Sapphire crystal optical glass element */}
            <div
              className="rounded-full flex items-center justify-center relative overflow-hidden"
              style={{
                width: innerPupilSize + 18,
                height: innerPupilSize + 18,
                background: `radial-gradient(circle at 35% 32%, ${lensTint} 0%, rgba(16, 23, 42, 0.88) 48%, #040508 88%)`,
                boxShadow:
                  'inset 0 1px 2px rgba(140, 175, 255, 0.28), inset 0 -2px 5px rgba(0,0,0,0.92)',
              }}
            >
              {/* Deep dark aperture pupil */}
              <div
                className="rounded-full relative"
                style={{
                  width: innerPupilSize * 0.58,
                  height: innerPupilSize * 0.58,
                  background:
                    'radial-gradient(circle at 42% 40%, #1c243a 0%, #050609 65%, #000000 100%)',
                  boxShadow: '0 0 0 2px rgba(0,0,0,0.65)',
                }}
              >
                {/* Tiny crisp optical catchlight */}
                <div
                  className="absolute rounded-full"
                  style={{
                    width: 4,
                    height: 4,
                    top: 2,
                    left: 3,
                    background: 'rgba(186, 214, 255, 0.72)',
                    filter: 'blur(0.4px)',
                  }}
                />
              </div>

              {/* Subtle curved glass anti-reflective sheen */}
              <div
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: '55%',
                  height: '32%',
                  top: '10%',
                  left: '16%',
                  background:
                    'linear-gradient(180deg, rgba(168, 200, 255, 0.24) 0%, rgba(168, 200, 255, 0) 100%)',
                  transform: 'rotate(-24deg)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const IPhoneBackView: React.FC<IPhoneBackViewProps> = ({
  isIPhone17Pro,
  isFlashlightOn = false,
  onFlipToFront,
}) => {
  const lensSize = isIPhone17Pro ? 92 : 86;

  return (
    <div
      id="iphone17_back_chassis"
      className={`relative w-full h-full select-none overflow-visible ${
        isIPhone17Pro ? 'rounded-[56px]' : 'rounded-[55px]'
      }`}
    >
      {/* Left Side Hardware Button (Power / Side Button mirrored on rear view) */}
      <div
        className="absolute -left-[4px] top-[31.5%] w-[4.5px] h-[94px] rounded-l-[3px] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, #ffb475 0%, #e56d2a 55%, #b94410 100%)',
          boxShadow: '-1.5px 0 4px rgba(0,0,0,0.45)',
        }}
      />

      {/* Right Side Hardware Buttons (Action + Volume Up + Volume Down mirrored on rear view) */}
      <div className="absolute -right-[4px] top-[19.5%] flex flex-col gap-3 pointer-events-none">
        <div
          className="w-[4.5px] h-[30px] rounded-r-[3px]"
          style={{
            background:
              'linear-gradient(270deg, #ffb475 0%, #e26a27 55%, #b6410e 100%)',
            boxShadow: '1.5px 0 4px rgba(0,0,0,0.45)',
          }}
        />
        <div
          className="w-[4.5px] h-[54px] rounded-r-[3px] mt-1"
          style={{
            background:
              'linear-gradient(270deg, #ffb475 0%, #e26a27 55%, #b6410e 100%)',
            boxShadow: '1.5px 0 4px rgba(0,0,0,0.45)',
          }}
        />
        <div
          className="w-[4.5px] h-[54px] rounded-r-[3px]"
          style={{
            background:
              'linear-gradient(270deg, #ffb475 0%, #e26a27 55%, #b6410e 100%)',
            boxShadow: '1.5px 0 4px rgba(0,0,0,0.45)',
          }}
        />
      </div>

      {/* Main Cosmic Orange Anodized Aluminum Unibody Frame */}
      <div
        className={`relative w-full h-full overflow-hidden ${
          isIPhone17Pro ? 'rounded-[56px]' : 'rounded-[55px]'
        }`}
        style={{
          background:
            'linear-gradient(90deg, #c84f18 0%, #fa9f5e 3.2%, #f4863f 7.5%, #ea732e 24%, #e56b26 52%, #dc611e 82%, #d25617 93%, #f79754 97.2%, #b53f0c 100%)',
          boxShadow:
            '0 28px 80px rgba(0,0,0,0.85), inset 0 3px 5px rgba(255, 222, 188, 0.78), inset 0 -4px 8px rgba(130, 42, 6, 0.72), inset 2px 0 4px rgba(255, 210, 168, 0.5), inset -2px 0 5px rgba(125, 38, 6, 0.55)',
        }}
      >
        {/* Top & Bottom subtle cylindrical sheen highlights across aluminum unibody */}
        <div
          className="absolute inset-x-0 top-0 h-14 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 224, 190, 0.42) 0%, rgba(255, 195, 145, 0.08) 55%, rgba(255,195,145,0) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-14 pointer-events-none"
          style={{
            background:
              'linear-gradient(0deg, rgba(132, 42, 6, 0.42) 0%, rgba(160, 58, 12, 0.06) 60%, rgba(160,58,12,0) 100%)',
          }}
        />

        {/* 4 Subtle Flush Antenna Bands along the outer curved rails */}
        <div
          className="absolute left-0 top-[96px] w-[15px] h-[5.5px] pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(168, 60, 14, 0.72) 0%, rgba(196, 82, 28, 0.45) 100%)',
          }}
        />
        <div
          className="absolute right-0 top-[96px] w-[15px] h-[5.5px] pointer-events-none"
          style={{
            background:
              'linear-gradient(270deg, rgba(154, 52, 10, 0.75) 0%, rgba(188, 76, 24, 0.45) 100%)',
          }}
        />
        <div
          className="absolute left-0 bottom-[82px] w-[15px] h-[5.5px] pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(168, 60, 14, 0.72) 0%, rgba(196, 82, 28, 0.45) 100%)',
          }}
        />
        <div
          className="absolute right-0 bottom-[82px] w-[15px] h-[5.5px] pointer-events-none"
          style={{
            background:
              'linear-gradient(270deg, rgba(154, 52, 10, 0.75) 0%, rgba(188, 76, 24, 0.45) 100%)',
          }}
        />

        {/* ============================================================
            FULL-WIDTH RAISED CAMERA PLATEAU (Exact iPhone 17 Pro Max)
           ============================================================ */}
        <div
          className="absolute left-[22px] right-[22px] top-[24px] rounded-[38px]"
          style={{
            height: isIPhone17Pro ? 236 : 224,
            background:
              'linear-gradient(148deg, #f8934e 0%, #ec7732 42%, #dd6322 78%, #cf5518 100%)',
            boxShadow:
              '0 11px 22px rgba(105, 34, 5, 0.46), 0 3px 6px rgba(105, 34, 5, 0.34), inset 0 2px 2.5px rgba(255, 224, 192, 0.76), inset 2px 0 3px rgba(255, 206, 162, 0.44), inset 0 -2px 4px rgba(140, 48, 9, 0.45)',
            border: '1px solid rgba(255, 198, 152, 0.25)',
          }}
        >
          {/* Left Triple Pro Camera Array (Triangular Arrangement) */}
          {/* Top-Left Ultra-Wide Lens */}
          <div className="absolute left-[14px] top-[14px]">
            <CameraLens size={lensSize} lensTint="rgba(76, 108, 186, 0.4)" innerPupilSize={22} />
          </div>

          {/* Bottom-Left Main Wide Lens */}
          <div className="absolute left-[14px] bottom-[14px]">
            <CameraLens size={lensSize} lensTint="rgba(90, 114, 192, 0.42)" innerPupilSize={24} />
          </div>

          {/* Middle-Right Telephoto Lens */}
          <div
            className="absolute"
            style={{
              left: isIPhone17Pro ? 114 : 106,
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          >
            <CameraLens size={lensSize} lensTint="rgba(104, 126, 198, 0.44)" innerPupilSize={26} />
          </div>

          {/* Right Vertical Sensor Column: True Tone Flash, Mic Pinhole, LiDAR Scanner */}
          <div className="absolute right-[26px] top-[28px] bottom-[28px] flex flex-col items-center justify-between">
            {/* True Tone Adaptive LED Flash */}
            <div
              className="w-[38px] h-[38px] rounded-full relative flex items-center justify-center transition-all duration-300"
              style={{
                background: isFlashlightOn
                  ? 'radial-gradient(circle, #ffffff 0%, #fffbeb 55%, #fde68a 100%)'
                  : 'radial-gradient(circle at 42% 38%, #ffffff 0%, #f4f2ee 42%, #dfdcd7 74%, #c2bcb4 100%)',
                boxShadow: isFlashlightOn
                  ? '0 0 38px 14px rgba(255, 248, 214, 0.92), 0 0 16px 4px rgba(255, 255, 255, 0.95), inset 0 1px 2px #ffffff'
                  : 'inset 0 2px 4px rgba(0,0,0,0.22), inset 0 -1px 2px rgba(255,255,255,0.65), 0 1px 2px rgba(255, 206, 162, 0.55)',
                border: '1.5px solid rgba(168, 72, 22, 0.42)',
              }}
            >
              {/* Micro Fresnel concentric flash rings */}
              <div
                className="w-[24px] h-[24px] rounded-full"
                style={{
                  border: '1px solid rgba(180, 174, 164, 0.35)',
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.95) 0%, rgba(235, 231, 224, 0.4) 70%, transparent 100%)',
                }}
              />
            </div>

            {/* Rear Acoustic Microphone Pinhole */}
            <div
              className="w-[7px] h-[7px] rounded-full"
              style={{
                background: 'radial-gradient(circle at 45% 40%, #4d200a 0%, #1c0902 75%)',
                boxShadow:
                  'inset 0 1px 1.5px rgba(0,0,0,0.9), 0 1px 0.5px rgba(255, 202, 158, 0.52)',
              }}
            />

            {/* LiDAR Scanner */}
            <div
              className="w-[38px] h-[38px] rounded-full relative overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 36% 32%, #292727 0%, #141313 55%, #090808 100%)',
                boxShadow:
                  'inset 0 2px 4px rgba(0,0,0,0.85), 0 1px 1.5px rgba(255, 204, 160, 0.52)',
                border: '1px solid rgba(135, 50, 12, 0.45)',
              }}
            >
              <div
                className="absolute inset-[4px] rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.06) 0%, transparent 60%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* ============================================================
            LOWER MATTE CERAMIC SHIELD GLASS INSET PANEL + APPLE LOGO
           ============================================================ */}
        <div
          className="absolute left-[22px] right-[22px] bottom-[26px] rounded-[38px] flex items-center justify-center"
          style={{
            top: isIPhone17Pro ? 284 : 270,
            background:
              'linear-gradient(172deg, #f88943 0%, #f37d35 46%, #eb722b 100%)',
            boxShadow:
              'inset 0 1.5px 2px rgba(255, 214, 178, 0.36), inset 0 -1.5px 2px rgba(162, 58, 12, 0.25), 0 0 0 1px rgba(162, 58, 12, 0.28)',
          }}
        >
          {/* Subtle fine matte glass grain sheen */}
          <div
            className="absolute inset-0 rounded-[38px] pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, rgba(255, 200, 152, 0.14) 0%, rgba(255, 200, 152, 0) 68%)',
            }}
          />

          {/* Centered Tone-on-Tone Satin Orange Apple Logo (clickable to flip back) */}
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
                <linearGradient id="cosmicOrangeAppleLogo" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e8702b" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#df6521" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#d75d1b" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <path
                d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
                fill="url(#cosmicOrangeAppleLogo)"
                stroke="rgba(255, 206, 168, 0.22)"
                strokeWidth="3"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
