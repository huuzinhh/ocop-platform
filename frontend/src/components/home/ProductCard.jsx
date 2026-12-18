import React from 'react';
import {
  Star,
  ShieldCheck,
  MapPin,
  ShoppingBag,
  ArrowRight,
  Store,
} from 'lucide-react';

const FALLBACK_PRODUCT_IMG =
  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80';

export default function ProductCard({
  item,
  isAdminUser = false,
  onOpenDetail,
  onAddToCart,
}) {
  const starRating = Number(item.ocopStarRating || item.ocop_star_rating || 4);
  const isApproved = item.ocopCertificate?.status === 'APPROVED';
  const isOutOfStock = item.stockQuantity !== undefined && item.stockQuantity <= 0;
  const originLabel =
    item.producer?.location?.province ||
    item.province ||
    item.producer?.name ||
    'Việt Nam';
  const categoryName = item.category?.name || item.category_name || 'Đặc sản OCOP';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-950/6">
      {/* MEDIA */}
      <div
        onClick={() => onOpenDetail(item)}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-emerald-50"
      >
        <img
          src={item.thumbnail || FALLBACK_PRODUCT_IMG}
          alt={item.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMG;
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Top-left Verified Certificate Badge */}
        {isApproved && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-xs backdrop-blur-xs whitespace-nowrap">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Đã thẩm định</span>
          </span>
        )}

        {/* Top-right OCOP Star Badge */}
        <span
          className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-xs whitespace-nowrap ${
            starRating === 5
              ? 'bg-amber-500 text-white'
              : 'bg-emerald-800/90 text-white backdrop-blur-xs'
          }`}
        >
          <Star className="h-3 w-3 fill-current shrink-0" aria-hidden="true" />
          <span>OCOP {starRating}</span>
        </span>
      </div>

      {/* BODY */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Category + Stars */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-block max-w-[65%] truncate rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-100">
              {categoryName}
            </span>
            <div className="flex items-center gap-0.5 shrink-0" aria-label={`Xếp hạng ${starRating} trên 5 sao`}>
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`h-3.5 w-3.5 ${
                    idx < starRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-slate-200 text-slate-200'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>

          {/* Title */}
          <h3 className="font-heading text-base font-bold leading-snug text-slate-900 line-clamp-2 min-h-[2.75rem]">
            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="cursor-pointer text-left transition-colors hover:text-emerald-700"
            >
              {item.name}
            </button>
          </h3>

          {/* Short Description */}
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2 min-h-[2.25rem]">
            {item.description ||
              'Đặc sản địa phương đạt tiêu chuẩn OCOP, truy xuất minh bạch từ vùng nguyên liệu.'}
          </p>
        </div>

        {/* FOOTER / META & ACTIONS */}
        <div className="mt-4 pt-3.5 border-t border-slate-100">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="font-heading text-lg font-extrabold text-orange-600 tabular-nums">
                {Number(item.price || 0).toLocaleString('vi-VN')} đ
              </span>
              {item.unit && (
                <span className="truncate text-xs font-medium text-slate-500">
                  /{item.unit}
                </span>
              )}
            </div>
          </div>

          <div className="mb-3.5 flex items-center gap-1.5 text-xs text-slate-600 min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="truncate font-medium">{originLabel}</span>
          </div>

          {isAdminUser ? (
            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>Xem chi tiết &amp; Quản trị</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail(item)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800"
              >
                <span>Chi tiết</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => onAddToCart(item)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  isOutOfStock
                    ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                    : 'cursor-pointer bg-emerald-700 text-white hover:bg-emerald-800'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{isOutOfStock ? 'Hết hàng' : 'Chọn mua'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
