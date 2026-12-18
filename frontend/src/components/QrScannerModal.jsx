import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, X, QrCode, AlertCircle, Upload } from 'lucide-react';

const extractBatchCode = (rawText) => {
  const trimmed = (rawText || '').trim();
  if (!trimmed) return '';
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      const traceParam = url.searchParams.get('trace') || url.searchParams.get('batchCode');
      if (traceParam) return traceParam.trim();

      const dataParam = url.searchParams.get('data');
      if (dataParam && dataParam !== trimmed) {
        const nested = extractBatchCode(dataParam);
        if (nested) return nested;
      }

      const parts = url.pathname.split('/').filter(Boolean);
      const traceIdx = parts.indexOf('trace');
      if (traceIdx >= 0 && parts[traceIdx + 1]) return parts[traceIdx + 1].trim();
    }
  } catch {
    // ignore URL parse error, fallback below
  }

  const batchMatch = trimmed.match(/(BATCH-[A-Za-z0-9_-]+)/i);
  if (batchMatch && batchMatch[1]) {
    return batchMatch[1].trim();
  }
  return trimmed;
};

export default function QrScannerModal({ open, onClose, onScanSuccess }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  const [cameraError, setCameraError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      return undefined;
    }

    let cancelled = false;
    setCameraError('');

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Trình duyệt không hỗ trợ truy cập camera. Bạn có thể tải ảnh chụp tem QR bên dưới.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);

          const scanFrame = () => {
            if (cancelled || !videoRef.current || !canvasRef.current) return;
            const video = videoRef.current;
            if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
              const canvas = canvasRef.current;
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imgData.data, imgData.width, imgData.height, {
                  inversionAttempts: 'dontInvert',
                });
                if (code && code.data) {
                  const batchCode = extractBatchCode(code.data);
                  if (batchCode) {
                    stopCamera();
                    onScanSuccess(batchCode);
                    return;
                  }
                }
              }
            }
            rafRef.current = requestAnimationFrame(scanFrame);
          };
          rafRef.current = requestAnimationFrame(scanFrame);
        }
      } catch {
        setCameraError(
          'Không thể mở camera (chưa cấp quyền hoặc thiết bị không có camera). Bạn có thể tải ảnh tem QR từ máy.'
        );
      }
    };

    startCamera();

    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        stopCamera();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleEsc);
      stopCamera();
    };
  }, [open]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code && code.data) {
          const batchCode = extractBatchCode(code.data);
          if (batchCode) {
            stopCamera();
            onScanSuccess(batchCode);
            return;
          }
        }
        setCameraError('Không đọc được mã QR từ ảnh vừa chọn. Vui lòng chọn ảnh rõ nét hơn.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-title"
      className="fixed inset-0 z-[1200] flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        onClick={() => {
          stopCamera();
          onClose();
        }}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Camera className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="qr-scanner-title" className="font-heading text-base font-bold text-emerald-950">
                Quét Tem QR Truy Xuất OCOP
              </h2>
              <p className="text-[11px] text-slate-500">
                Đưa mã QR trên bao bì vào khung hình camera
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Đóng camera quét QR"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {cameraError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
              <span>{cameraError}</span>
            </div>
          ) : (
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-950">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {/* Scanning reticle */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-52 w-52 rounded-2xl border-2 border-emerald-400 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
              </div>
              {!cameraReady && (
                <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                  Đang khởi động camera...
                </div>
              )}
            </div>
          )}

          <canvas ref={canvasRef} style={{ display: 'none' }} />

          <div className="flex items-center justify-between gap-3 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Tải ảnh tem QR từ máy</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>Đóng</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
