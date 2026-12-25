import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { ImageUp, Loader2, QrCode, RefreshCw, X } from 'lucide-react';

interface CameraScannerModalProps {
  onDetected: (decodedText: string) => void;
  onClose: () => void;
}

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export function CameraScannerModal({
  onDetected,
  onClose,
}: CameraScannerModalProps) {
  const rawId = useId();
  const hiddenScannerId = `qr-file-scanner-${rawId.replace(/:/g, '')}`;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const [retryToken, setRetryToken] = useState(0);

  const onDetectedRef = useRef(onDetected);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onDetectedRef.current = onDetected;
    onCloseRef.current = onClose;
  }, [onDetected, onClose]);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopStream();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stopStream]);

  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let timerId: number | null = null;
    let startDelayId: number | null = null;
    let detected = false;

    const finishWithResult = (text: string) => {
      if (detected || cancelled) return;
      detected = true;
      stopStream();
      onDetectedRef.current(text);
      onCloseRef.current();
    };

    const startCamera = async () => {
      setIsStarting(true);
      setCameraError(null);

      try {
        if (window.isSecureContext === false) {
          setCameraError(
            "Kamera faqat HTTPS yoki localhost orqali ishlaydi."
          );
          setIsStarting(false);
          return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError(
            "Brauzer kamerani qo'llab-quvvatlamaydi (yoki HTTPS/localhost talab qilinadi)."
          );
          setIsStarting(false);
          return;
        }

        if (navigator.permissions?.query) {
          try {
            const perm = await navigator.permissions.query({
              name: 'camera' as PermissionName,
            });
            if (cancelled) return;
            if (perm.state === 'denied') {
              setCameraError(
                "Kameradan foydalanishga ruxsat rad etilgan. Brauzer manzil satri chapidagi qulf/kamera belgisidan kamera ruxsatini yoqing va 'Qayta urinish' ni bosing."
              );
              setIsStarting(false);
              return;
            }
          } catch {
            // permissions.query('camera') not supported in all browsers
          }
        }

        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false,
          });
        } catch {
          if (cancelled) return;
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        video.srcObject = stream;
        await video.play();
        if (cancelled) return;
        setIsStarting(false);

        // 1) Fast native BarcodeDetector if available (Chrome/Edge)
        if (typeof window.BarcodeDetector === 'function') {
          const detector = new window.BarcodeDetector({
            formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
          });

          const tick = async () => {
            if (cancelled || detected || !videoRef.current) return;
            try {
              if (videoRef.current.readyState >= 2) {
                const results = await detector.detect(videoRef.current);
                const first = results.find((r) => Boolean(r.rawValue));
                if (first?.rawValue) {
                  finishWithResult(first.rawValue);
                  return;
                }
              }
            } catch {
              // ignore frame errors
            }
            if (!cancelled && !detected) {
              timerId = window.setTimeout(() => {
                rafId = requestAnimationFrame(() => void tick());
              }, 160);
            }
          };

          rafId = requestAnimationFrame(() => void tick());
          return;
        }

        // 2) Fallback: Html5Qrcode scanFile on periodic canvas snapshots
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const fileScanner = new Html5Qrcode(hiddenScannerId, { verbose: false });

        const tickFallback = async () => {
          if (cancelled || detected || !videoRef.current || !ctx) return;
          const v = videoRef.current;
          if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
            canvas.width = v.videoWidth;
            canvas.height = v.videoHeight;
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob((b) => resolve(b), 'image/png')
            );
            if (blob && !cancelled && !detected) {
              try {
                const file = new File([blob], 'frame.png', { type: 'image/png' });
                const result = await fileScanner.scanFile(file, false);
                if (result) {
                  finishWithResult(result);
                  return;
                }
              } catch {
                // no barcode in this frame
              }
            }
          }
          if (!cancelled && !detected) {
            timerId = window.setTimeout(() => void tickFallback(), 350);
          }
        };

        timerId = window.setTimeout(() => void tickFallback(), 350);
      } catch (err) {
        if (cancelled) return;
        const errName = err instanceof Error ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setCameraError(
            "Kameradan foydalanishga ruxsat rad etildi. Brauzer manzil satri chapidagi qulf/kamera belgisidan ruxsatni yoqing va 'Qayta urinish' ni bosing."
          );
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setCameraError("Qurilmada kamera topilmadi.");
        } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
          setCameraError(
            "Kamera boshqa dastur tomonidan band. Uni yopib qayta urining."
          );
        } else if (errName === 'OverconstrainedError') {
          setCameraError(
            "Kamera o'lchami mos kelmadi. 'Qayta urinish' tugmasini bosing."
          );
        } else if (errName === 'SecurityError') {
          setCameraError(
            "Kamera faqat HTTPS yoki localhost orqali ishlaydi."
          );
        } else {
          setCameraError(
            `Kamerani ishga tushirib bo'lmadi${errName ? ` (${errName})` : ''}. Chek rasmini yuklashingiz yoki ID ni qo'lda kiritishingiz mumkin.`
          );
        }
        setIsStarting(false);
      }
    };

    startDelayId = window.setTimeout(() => {
      if (!cancelled) {
        void startCamera();
      }
    }, 40);

    return () => {
      cancelled = true;
      if (startDelayId !== null) clearTimeout(startDelayId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
      stopStream();
    };
  }, [hiddenScannerId, retryToken, stopStream]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fileScanner = new Html5Qrcode(hiddenScannerId, { verbose: false });
      const decoded = await fileScanner.scanFile(file, false);
      if (decoded) {
        stopStream();
        onDetectedRef.current(decoded);
        onCloseRef.current();
      }
    } catch {
      setCameraError("Yuklangan rasmda QR yoki shtrix-kod topilmadi.");
    } finally {
      e.target.value = '';
    }
  };

  const modal = (
    <div
      onClick={() => {
        stopStream();
        onClose();
      }}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Hidden element for Html5Qrcode file scanning */}
        <div id={hiddenScannerId} className="hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
              <QrCode className="h-4 w-4" />
            </div>
            <h3 className="text-xs font-extrabold tracking-wide text-slate-900 uppercase">
              QR / SHTRIX KOD SKANERI
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            aria-label="Yopish"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col items-center p-5">
          {cameraError ? (
            <div className="w-full space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
              <p className="text-xs font-semibold text-rose-700">
                {cameraError}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setRetryToken((t) => t + 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Qayta urinish</span>
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700">
                  <ImageUp className="h-3.5 w-3.5" />
                  <span>Rasmdan skanerlash</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="relative aspect-square w-full max-w-[290px] overflow-hidden rounded-xl border-2 border-emerald-500/70 bg-slate-950 shadow-inner">
              {isStarting && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-slate-950/90 px-4 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
                  <span className="text-[11px] font-bold tracking-wider text-slate-200 uppercase">
                    KAMERA ISHGA TUSHMOQDA...
                  </span>
                </div>
              )}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <p className="mt-3.5 text-center text-xs font-medium text-slate-600">
            Chekdagi QR yoki shtrix kodni kamera markaziga to&apos;g&apos;rilang
          </p>

          <div className="mt-4 flex items-center gap-2">
            {!cameraError && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100">
                <ImageUp className="h-3.5 w-3.5" />
                <span>Rasmdan o&apos;qish</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
            <button
              type="button"
              onClick={() => {
                stopStream();
                onClose();
              }}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-6 py-2 text-xs font-extrabold tracking-wide text-slate-700 uppercase transition-colors hover:bg-slate-100"
            >
              YOPISH
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
