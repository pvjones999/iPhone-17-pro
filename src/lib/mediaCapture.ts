import { domToCanvas } from 'modern-screenshot';
import html2canvas from 'html2canvas-pro';

const TRANSPARENT_1PX_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

// Strict module-level concurrency lock so rapid triggers never stack overlapping captures
let isCapturing = false;

export function isScreenshotCapturing(): boolean {
  return isCapturing;
}

/**
 * Synthesizes a realistic camera shutter sound using Web Audio API.
 * Strictly respects the global device mute flag (`ios_is_muted`).
 */
export function playCameraShutterSound(volumePercent = 80): void {
  const isMuted = localStorage.getItem('ios_is_muted') === 'true';
  if (isMuted) return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    const vol = Math.max(0.05, Math.min(1, volumePercent / 100));
    masterGain.gain.value = vol * 0.45;
    masterGain.connect(ctx.destination);

    const triggerClick = (startOffset: number, freq: number, duration: number, amp: number) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const decay = Math.pow(1 - i / bufferSize, 3.2);
        data[i] = (Math.random() * 2 - 1) * decay;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 1.4;

      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(amp, ctx.currentTime + startOffset);
      clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

      noise.connect(filter);
      filter.connect(clickGain);
      clickGain.connect(masterGain);

      noise.start(ctx.currentTime + startOffset);
      noise.stop(ctx.currentTime + startOffset + duration);
    };

    // Crisp two-stage mechanical leaf shutter click
    triggerClick(0, 2600, 0.038, 0.95);
    triggerClick(0.048, 1900, 0.045, 0.7);

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 350);
  } catch {
    // Ignore audio playback errors if blocked by browser autoplay policy
  }
}

export interface CaptureScreenshotOptions {
  ignoreControlCenter?: boolean;
}

function shouldIncludeCaptureNode(node: Node, ignoreControlCenter = false): boolean {
  if (node instanceof HTMLElement) {
    if (
      node.dataset?.captureIgnore === 'true' ||
      node.dataset?.html2canvasIgnore === 'true'
    ) {
      return false;
    }
    if (ignoreControlCenter && node.id === 'control_center_overlay') {
      return false;
    }
  }
  return true;
}

/**
 * Releases canvas backing memory immediately to prevent GPU/RAM leaks across repeated captures.
 */
function releaseCanvasMemory(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  try {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    canvas.width = 0;
    canvas.height = 0;
  } catch {
    // ignore cleanup failures
  }
}

/**
 * Sweeps any orphaned hidden capture containers or iframes left behind by DOM capture libraries.
 */
function cleanupOrphanedCaptureNodes(): void {
  try {
    const selectors = [
      '.html2canvas-container',
      'iframe.html2canvas-container',
      '[data-domtoimage-clone]',
    ];
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => {
        if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
      });
    });
  } catch {
    // ignore DOM cleanup failures
  }
}

function canvasToCompressedJpegBlob(canvas: HTMLCanvasElement, quality = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode screenshot canvas to JPEG Blob.'));
        }
      },
      'image/jpeg',
      quality
    );
  });
}

export interface CapturedScreenshotResult {
  blob: Blob;
  width: number;
  height: number;
}

// Bounded in-memory cache of external image failures/inlines so repeated screenshots stay instant
const failedExternalUrls = new Set<string>();
const MAX_FAILED_URL_CACHE = 80;

function sanitizeClonedNode(clonedNode: Node): void {
  if (clonedNode instanceof HTMLElement) {
    clonedNode.style.removeProperty('-webkit-mask-image');
    clonedNode.style.removeProperty('mask-image');
    clonedNode.style.removeProperty('mask');
    clonedNode.style.removeProperty('-webkit-mask');
    clonedNode.style.contentVisibility = 'visible';
    clonedNode.style.contain = 'none';
    clonedNode.style.removeProperty('contain-intrinsic-size');
    clonedNode.style.removeProperty('contain-intrinsic-block-size');
    clonedNode.style.removeProperty('contain-intrinsic-inline-size');
    clonedNode.style.removeProperty('contain-intrinsic-width');
    clonedNode.style.removeProperty('contain-intrinsic-height');
    if (clonedNode.style.position === 'sticky') {
      clonedNode.style.position = 'relative';
    }
    clonedNode.style.transition = 'none';
    clonedNode.style.animation = 'none';
  }
}

function withCaptureTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Screenshot capture timed out after ${timeoutMs}ms`));
    }, timeoutMs);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function buildModernScreenshotOptions(
  width: number,
  height: number,
  scale: number,
  stripExternalImages: boolean,
  ignoreControlCenter = false
) {
  return {
    width,
    height,
    scale,
    backgroundColor: '#000000',
    timeout: 1200,
    features: {
      copyScrollbar: false,
      removeAbnormalAttributes: true,
      removeControlCharacter: true,
      fixSvgXmlDecode: true,
      restoreScrollPosition: true,
    },
    fetch: {
      placeholderImage: TRANSPARENT_1PX_PNG,
    },
    fetchFn: async (url: string) => {
      const isExternal = /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin);
      if (isExternal && (stripExternalImages || failedExternalUrls.has(url))) {
        return TRANSPARENT_1PX_PNG;
      }
      return false as const;
    },
    style: {
      margin: '0',
      transform: 'none',
      borderRadius: '0',
    },
    filter: (node: Node) => shouldIncludeCaptureNode(node, ignoreControlCenter),
    onCloneEachNode: sanitizeClonedNode,
  };
}

/**
 * Fast, accurate, non-blocking screenshot capture directly to a compressed JPEG Blob for real device download:
 * 1. Strict `isCapturing` concurrency lock prevents overlapping calls
 * 2. Capped to `scale: 1` (never multiplied by high mobile devicePixelRatio)
 * 3. Primary `html2canvas-pro` (native Canvas 2D rendering using real loaded fonts, Tailwind v4 `oklch()`/`color-mix()`,
 *    `object-fit`, and exact inner scroll positions without SVG `<foreignObject>` overlap/WebKit bugs)
 *    + `modern-screenshot` fallback
 * 4. Compresses output directly to a JPEG Blob (`quality: 0.8`) — NOT saved to in-simulator Photos app
 * 5. Immediately releases canvas memory (`canvas.width = 0; canvas.height = 0;`) right after Blob creation
 */
export async function captureScreenToJpegBlob(
  element: HTMLElement,
  options?: CaptureScreenshotOptions
): Promise<CapturedScreenshotResult | null> {
  if (isCapturing) return null;
  isCapturing = true;

  const ignoreControlCenter = Boolean(options?.ignoreControlCenter);
  let capturedCanvas: HTMLCanvasElement | null = null;

  try {
    const width = element.clientWidth || 366;
    const height = element.clientHeight || 820;

    if (failedExternalUrls.size > MAX_FAILED_URL_CACHE) {
      failedExternalUrls.clear();
    }

    let blob: Blob | null = null;
    let outWidth = width;
    let outHeight = height;

    // Pass 1 (Primary): html2canvas-pro at scale: 1 (exact fonts, exact scroll clipping, oklch/object-fit safe)
    try {
      capturedCanvas = await withCaptureTimeout(
        html2canvas(element, {
          scale: 1,
          logging: false,
          removeContainer: true,
          useCORS: true,
          allowTaint: false,
          imageTimeout: 1500,
          backgroundColor: '#000000',
          ignoreElements: (el) => !shouldIncludeCaptureNode(el, ignoreControlCenter),
          onclone: (clonedDoc, clonedEl) => {
            // Prevent CSS @keyframes animations (e.g. .animate-fadeIn / .animate-scaleIn)
            // from restarting at `from { opacity: 0 }` inside the cloned capture iframe
            const freezeStyle = clonedDoc.createElement('style');
            freezeStyle.textContent = `
              *, *::before, *::after {
                animation: none !important;
                animation-duration: 0s !important;
                animation-delay: 0s !important;
                transition: none !important;
                transition-duration: 0s !important;
              }
            `;
            (clonedDoc.head || clonedDoc.documentElement).appendChild(freezeStyle);

            if (clonedEl instanceof HTMLElement) {
              clonedEl.style.removeProperty('-webkit-mask-image');
              clonedEl.style.removeProperty('mask-image');
              clonedEl.style.transform = 'none';
              clonedEl.style.borderRadius = '0px';
              clonedEl.style.transition = 'none';
              clonedEl
                .querySelectorAll<HTMLElement>('.chat-bubble-opt, .feed-card-opt, .poster-card-opt')
                .forEach((el) => {
                  el.style.contentVisibility = 'visible';
                  el.style.contain = 'none';
                });
            }
          },
        }),
        4500
      );
      if (capturedCanvas.width > 0 && capturedCanvas.height > 0) {
        outWidth = capturedCanvas.width;
        outHeight = capturedCanvas.height;
        blob = await canvasToCompressedJpegBlob(capturedCanvas, 0.8);
      }
    } catch {
      // Fall through to Pass 2
    } finally {
      releaseCanvasMemory(capturedCanvas);
      capturedCanvas = null;
    }

    // Pass 2 (Fallback): modern-screenshot at scale: 1
    if (!blob) {
      try {
        capturedCanvas = await withCaptureTimeout(
          domToCanvas(
            element,
            buildModernScreenshotOptions(width, height, 1, false, ignoreControlCenter)
          ),
          3500
        );
        if (capturedCanvas.width > 0 && capturedCanvas.height > 0) {
          outWidth = capturedCanvas.width;
          outHeight = capturedCanvas.height;
          blob = await canvasToCompressedJpegBlob(capturedCanvas, 0.8);
        }
      } catch {
        // Fall through to Pass 3
      } finally {
        releaseCanvasMemory(capturedCanvas);
        capturedCanvas = null;
      }
    }

    // Pass 3 (Safe Fallback): modern-screenshot stripping cross-origin external images
    if (!blob) {
      capturedCanvas = await withCaptureTimeout(
        domToCanvas(
          element,
          buildModernScreenshotOptions(width, height, 1, true, ignoreControlCenter)
        ),
        3500
      );
      outWidth = capturedCanvas.width || width;
      outHeight = capturedCanvas.height || height;
      blob = await canvasToCompressedJpegBlob(capturedCanvas, 0.8);
      releaseCanvasMemory(capturedCanvas);
      capturedCanvas = null;
    }

    cleanupOrphanedCaptureNodes();

    return {
      blob,
      width: outWidth,
      height: outHeight,
    };
  } finally {
    releaseCanvasMemory(capturedCanvas);
    capturedCanvas = null;
    cleanupOrphanedCaptureNodes();
    isCapturing = false;
  }
}

export interface SyntheticScreenRecorderHandle {
  stop: () => void;
  cleanup: () => void;
}

const RECORDING_SCALE = 0.6; // Scales 366x820 -> 220x492 (~64% fewer pixels)
const RECORDING_MAX_FPS = 6; // Strictly capped within 5-10 FPS to prevent UI lag
const FRAME_INTERVAL_MS = Math.round(1000 / RECORDING_MAX_FPS); // ~167ms
const MIN_MAIN_THREAD_IDLE_MS = 85; // Guaranteed UI responsiveness gap between captures

/**
 * Mobile-compatible synthetic screen recorder using scaled-down dom-to-image-more
 * throttled to 6 FPS onto canvas.captureStream() compiled into a MediaRecorder Blob.
 */
export function startSyntheticScreenRecorder(
  targetEl: HTMLElement,
  onComplete: (blob: Blob, mimeType: string) => void,
  onError?: (err: unknown) => void
): SyntheticScreenRecorderHandle {
  const cssWidth = targetEl.clientWidth || 366;
  const cssHeight = targetEl.clientHeight || 820;

  // Scale down & round to even pixel dimensions required by H.264/VP8/VP9 encoders
  const width = Math.max(2, Math.floor((cssWidth * RECORDING_SCALE) / 2) * 2);
  const height = Math.max(2, Math.floor((cssHeight * RECORDING_SCALE) / 2) * 2);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });

  if (!ctx) {
    releaseCanvasMemory(canvas);
    throw new Error('Canvas 2D context is unavailable.');
  }

  // Paint initial frame so stream has active video frames from t=0
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const captureStreamFn =
    canvas.captureStream ||
    (canvas as unknown as { mozCaptureStream?: (fps?: number) => MediaStream }).mozCaptureStream;

  if (typeof captureStreamFn !== 'function' || typeof MediaRecorder === 'undefined') {
    releaseCanvasMemory(canvas);
    throw new Error('Canvas stream recording is not supported in this browser.');
  }

  const stream = captureStreamFn.call(canvas, RECORDING_MAX_FPS);
  const videoTrack = stream.getVideoTracks()[0] as
    | (MediaStreamTrack & { requestFrame?: () => void })
    | undefined;

  const mimeOptions = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp8',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  const chosenMimeType =
    mimeOptions.find((t) => {
      try {
        return MediaRecorder.isTypeSupported(t);
      } catch {
        return false;
      }
    }) || '';

  const recorderOptions: MediaRecorderOptions = {
    videoBitsPerSecond: 650_000,
  };
  if (chosenMimeType) {
    recorderOptions.mimeType = chosenMimeType;
  }

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, recorderOptions);
  } catch {
    recorder = chosenMimeType
      ? new MediaRecorder(stream, { mimeType: chosenMimeType })
      : new MediaRecorder(stream);
  }

  const chunks: BlobPart[] = [];
  const imageDataCache = new Map<string, string>();
  let stopped = false;
  let loopTimer: ReturnType<typeof setTimeout> | null = null;

  const cleanup = () => {
    stopped = true;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    imageDataCache.clear();
    stream.getTracks().forEach((track) => track.stop());
    releaseCanvasMemory(canvas);
    cleanupOrphanedCaptureNodes();
  };

  recorder.ondataavailable = (event: BlobEvent) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.onerror = (event) => {
    cleanup();
    if (onError) onError(event);
  };

  recorder.onstop = () => {
    cleanup();
    const finalMime = chosenMimeType || recorder.mimeType || 'video/mp4';
    if (chunks.length > 0) {
      const blob = new Blob(chunks, { type: finalMime });
      onComplete(blob, finalMime);
    }
  };

  const scheduleNextFrame = (elapsedMs: number) => {
    if (stopped) return;
    const delay = Math.max(MIN_MAIN_THREAD_IDLE_MS, FRAME_INTERVAL_MS - elapsedMs);
    loopTimer = setTimeout(() => {
      void captureNextFrame();
    }, delay);
  };

  const captureNextFrame = async () => {
    if (stopped) return;
    const frameStart = performance.now();
    let frameCanvas: HTMLCanvasElement | null = null;

    try {
      frameCanvas = await domToCanvas(
        targetEl,
        buildModernScreenshotOptions(cssWidth, cssHeight, RECORDING_SCALE, false)
      );

      if (!stopped && frameCanvas) {
        ctx.drawImage(frameCanvas, 0, 0, width, height);
        if (videoTrack && typeof videoTrack.requestFrame === 'function') {
          videoTrack.requestFrame();
        }
      }
    } catch {
      // Keep recording alive gracefully if a single frame glitches
    } finally {
      releaseCanvasMemory(frameCanvas);
      frameCanvas = null;
    }

    scheduleNextFrame(performance.now() - frameStart);
  };

  recorder.start(500);
  // Delay initial capture briefly so Control Center exit animation runs smoothly first
  loopTimer = setTimeout(() => {
    void captureNextFrame();
  }, 160);

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      if (loopTimer) {
        clearTimeout(loopTimer);
        loopTimer = null;
      }
      if (recorder.state !== 'inactive') {
        try {
          if (recorder.state === 'recording' && typeof recorder.requestData === 'function') {
            recorder.requestData();
          }
          recorder.stop();
        } catch {
          cleanup();
        }
      } else {
        cleanup();
      }
    },
    cleanup,
  };
}

export function triggerFileDownload(href: string, filename: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }, 150);
}
