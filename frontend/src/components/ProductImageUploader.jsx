import React, { useRef, useState } from 'react';
import { message } from 'antd';
import {
  UploadCloud,
  Trash2,
  Star,
  Loader2,
  Link2,
  Plus,
  ImagePlus,
} from 'lucide-react';
import { ocopApi } from '../api/ocopApi';

export default function ProductImageUploader({
  value = [],
  onChange,
  maxCount = 5,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const images = Array.isArray(value) ? value.filter(Boolean) : [];
  const remainingSlots = Math.max(0, maxCount - images.length);

  const handleFilesSelected = async (fileList) => {
    if (disabled || uploading) return;
    const rawFiles = Array.from(fileList || []);
    if (rawFiles.length === 0) return;

    if (remainingSlots <= 0) {
      message.warning(`Mỗi sản phẩm chỉ được chọn tối đa ${maxCount} ảnh.`);
      return;
    }

    const validImageFiles = rawFiles.filter((f) => f.type?.startsWith('image/'));
    if (validImageFiles.length !== rawFiles.length) {
      message.warning('Một số tệp không phải hình ảnh đã được bỏ qua.');
    }
    if (validImageFiles.length === 0) return;

    let filesToUpload = validImageFiles;
    if (validImageFiles.length > remainingSlots) {
      message.warning(
        `Chỉ thêm được tối đa ${remainingSlots} ảnh nữa (giới hạn ${maxCount} ảnh/sản phẩm).`
      );
      filesToUpload = validImageFiles.slice(0, remainingSlots);
    }

    setUploading(true);
    try {
      const res = await ocopApi.uploadProductImages(filesToUpload);
      if (res && res.success && Array.isArray(res.data)) {
        const merged = [...images];
        res.data.forEach((url) => {
          if (url && !merged.includes(url) && merged.length < maxCount) {
            merged.push(url);
          }
        });
        onChange?.(merged);
        message.success(`Đã tải lên ${res.data.length} ảnh thành công.`);
      } else {
        message.error(res?.message || 'Không thể tải ảnh lên máy chủ');
      }
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'Lỗi khi tải ảnh lên máy chủ');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (remainingSlots <= 0) {
      message.warning(`Mỗi sản phẩm chỉ được chọn tối đa ${maxCount} ảnh.`);
      return;
    }
    if (!/^https?:\/\/.+/i.test(trimmed) && !trimmed.startsWith('/uploads/')) {
      message.warning('Vui lòng nhập đường dẫn URL ảnh hợp lệ (bắt đầu bằng http:// hoặc https://)');
      return;
    }
    if (images.includes(trimmed)) {
      message.info('Ảnh này đã có trong danh sách.');
      return;
    }
    onChange?.([...images, trimmed]);
    setUrlInput('');
  };

  const handleRemove = (indexToRemove) => {
    if (disabled) return;
    onChange?.(images.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSetPrimary = (indexToPromote) => {
    if (disabled || indexToPromote === 0) return;
    const next = [...images];
    const [picked] = next.splice(indexToPromote, 1);
    next.unshift(picked);
    onChange?.(next);
  };

  return (
    <div className="space-y-3">
      {/* Header status */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-600">
          Tải ảnh từ máy tính (JPG, PNG, WEBP — tối đa {maxCount} ảnh)
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 font-bold tabular-nums ${
            images.length >= maxCount
              ? 'bg-amber-50 text-amber-800 border border-amber-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          {images.length} / {maxCount} ảnh
        </span>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && remainingSlots > 0) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) handleFilesSelected(e.dataTransfer.files);
        }}
        onClick={() => {
          if (!disabled && !uploading && remainingSlots > 0) {
            fileInputRef.current?.click();
          }
        }}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
          disabled || remainingSlots <= 0
            ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
            : isDragging
            ? 'cursor-pointer border-emerald-500 bg-emerald-50/80'
            : 'cursor-pointer border-emerald-200 bg-emerald-50/30 hover:border-emerald-400 hover:bg-emerald-50/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          disabled={disabled || uploading || remainingSlots <= 0}
          onChange={(e) => handleFilesSelected(e.target.files)}
          style={{ display: 'none' }}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-emerald-700">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
            <span className="text-xs font-bold">Đang tải ảnh lên máy chủ...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-xs border border-emerald-100">
              {remainingSlots > 0 ? (
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-5 w-5 text-slate-400" aria-hidden="true" />
              )}
            </span>
            <div className="text-xs font-bold text-emerald-950">
              {remainingSlots > 0
                ? 'Nhấn để chọn ảnh từ máy hoặc kéo thả vào đây'
                : `Đã đạt tối đa ${maxCount} ảnh cho sản phẩm này`}
            </div>
            <div className="text-[11px] text-slate-500">
              {remainingSlots > 0
                ? `Còn chọn thêm được ${remainingSlots} ảnh (tối đa 10MB/ảnh)`
                : 'Xóa bớt ảnh bên dưới nếu muốn thay thế ảnh mới'}
            </div>
          </div>
        )}
      </div>

      {/* Uploaded Previews Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`group relative aspect-square overflow-hidden rounded-xl border bg-slate-50 ${
                idx === 0 ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200'
              }`}
            >
              <img
                src={url}
                alt={`Ảnh sản phẩm ${idx + 1}`}
                className="h-full w-full object-cover"
              />

              {idx === 0 ? (
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                  <span>Ảnh chính</span>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSetPrimary(idx)}
                  title="Đặt làm ảnh đại diện chính"
                  className="absolute left-1.5 top-1.5 cursor-pointer rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 opacity-90 shadow-xs transition-opacity hover:bg-emerald-700 hover:text-white group-hover:opacity-100"
                >
                  Đặt chính
                </button>
              )}

              <button
                type="button"
                disabled={disabled}
                onClick={() => handleRemove(idx)}
                aria-label={`Xóa ảnh ${idx + 1}`}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-rose-600/90 text-white shadow-xs transition-colors hover:bg-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Optional URL paste */}
      {remainingSlots > 0 && !disabled && (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Link2
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              placeholder="Hoặc dán thêm link ảnh URL (https://...) rồi bấm Thêm"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleAddUrl}
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thêm URL</span>
          </button>
        </div>
      )}
    </div>
  );
}
