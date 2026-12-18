import React, { useState } from 'react';
import {
  Search,
  QrCode,
  ShieldCheck,
  MapPin,
  Star,
  ArrowRight,
  CheckCircle2,
  Sprout,
  Lock,
} from 'lucide-react';

const FALLBACK_HERO_IMG =
  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80';

export default function HeroSection({
  searchQuery,
  onSearchChange,
  onScrollToCatalog,
  onQuickTrace,
  onNavigateGis,
  spotlightProduct,
  onOpenProductDetail,
  totalProductsCount,
  totalProvincesCount,
}) {
  const [heroMode, setHeroMode] = useState('search'); // 'search' | 'trace'
  const [localBatchCode, setLocalBatchCode] = useState('BATCH-P001-20260408');

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    if (heroMode === 'search') {
      onScrollToCatalog();
    } else {
      onQuickTrace(localBatchCode);
    }
  };

  const featured = spotlightProduct || {
    name: 'Trà Shan Tuyết Cổ Thụ Hà Giang',
    price: 380000,
    unit: 'Hộp 200g',
    ocopStarRating: 5,
    thumbnail: FALLBACK_HERO_IMG,
    producer: {
      name: 'HTX Nông sản Bản địa Hoàng Su Phì',
      location: { province: 'Hà Giang' },
    },
    ocopCertificate: {
      status: 'APPROVED',
      certificateCode: 'OCOP-VN-5S-2026',
    },
  };

  return (
    <section className="ocop-hero-pattern relative overflow-hidden border-b border-emerald-100">
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN: VALUE PROPOSITION + DUAL SEARCH / TRACE BAR */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-emerald-800 shadow-xs">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>Chương trình OCOP Quốc gia • Bảo chứng Blockchain SHA-256</span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.15]">
              Tinh hoa nông sản địa phương,{' '}
              <span className="text-emerald-700">minh bạch từng vụ mùa</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Kết nối trực tiếp với các hợp tác xã và làng nghề đạt chuẩn OCOP 3–5 sao trên toàn
              quốc. Mỗi lô hàng đều được gắn tem QR định danh và ký số nguồn gốc trên sổ cái
              Blockchain bất biến.
            </p>

            {/* DUAL-MODE SEARCH / QR TRACE BOX */}
            <div className="rounded-2xl border border-emerald-200/90 bg-white p-2 shadow-lg shadow-emerald-950/5">
              {/* Mode Switch Tabs */}
              <div className="mb-2 flex items-center gap-1 border-b border-slate-100 pb-2 px-1">
                <button
                  type="button"
                  onClick={() => setHeroMode('search')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    heroMode === 'search'
                      ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tìm đặc sản OCOP</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroMode('trace')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    heroMode === 'trace'
                      ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tra cứu mã lô QR</span>
                </button>
              </div>

              <form onSubmit={handleHeroSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {heroMode === 'search' ? (
                  <>
                    <label htmlFor="hero-product-search" className="sr-only">
                      Tìm kiếm tên đặc sản, hợp tác xã hoặc tỉnh thành
                    </label>
                    <div className="relative flex-1 min-w-0">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="hero-product-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Tìm trà shan tuyết, mật ong, kẹo dừa Bến Tre, HTX..."
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-emerald-800 whitespace-nowrap"
                    >
                      <span>Khám phá ngay</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <>
                    <label htmlFor="hero-batch-trace" className="sr-only">
                      Nhập mã lô sản xuất OCOP để truy xuất nguồn gốc
                    </label>
                    <div className="relative flex-1 min-w-0">
                      <QrCode
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-600"
                        aria-hidden="true"
                      />
                      <input
                        id="hero-batch-trace"
                        type="text"
                        value={localBatchCode}
                        onChange={(e) => setLocalBatchCode(e.target.value)}
                        placeholder="Nhập mã lô (VD: BATCH-P001-20260408)"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-4 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-orange-700 whitespace-nowrap"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Xác thực nguồn gốc</span>
                    </button>
                  </>
                )}
              </form>

              {/* Quick action hints */}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 text-xs text-slate-500">
                {heroMode === 'search' ? (
                  <>
                    <span className="font-semibold text-slate-600">Gợi ý nhanh:</span>
                    {['Kẹo dừa', 'Trà', 'Mật ong', 'Sầu riêng'].map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          onSearchChange(kw);
                          onScrollToCatalog();
                        }}
                        className="cursor-pointer rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        {kw}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={onNavigateGis}
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Xem bản đồ vùng nguyên liệu</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-slate-600">Mã lô mẫu:</span>
                    {['BATCH-P001-20260408', 'BATCH-P002-20260504'].map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setLocalBatchCode(code);
                          onQuickTrace(code);
                        }}
                        className="cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                      >
                        {code}
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* TRUST METRICS */}
            <dl className="grid grid-cols-3 gap-4 pt-2 sm:max-w-lg">
              <div className="rounded-xl border border-emerald-100 bg-white/80 px-3.5 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Sản phẩm OCOP
                </dt>
                <dd className="mt-0.5 font-heading text-xl font-bold text-emerald-950 tabular-nums">
                  {totalProductsCount > 0 ? `${totalProductsCount}+` : '100%'}
                </dd>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-white/80 px-3.5 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Tỉnh thành kết nối
                </dt>
                <dd className="mt-0.5 font-heading text-xl font-bold text-emerald-950 tabular-nums">
                  {totalProvincesCount > 0 ? `${totalProvincesCount} tỉnh` : 'Toàn quốc'}
                </dd>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-white/80 px-3.5 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Xác thực sổ cái
                </dt>
                <dd className="mt-0.5 font-heading text-xl font-bold text-emerald-700">
                  SHA-256
                </dd>
              </div>
            </dl>
          </div>

          {/* RIGHT COLUMN: CURATED PROVENANCE SPOTLIGHT CARD */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Spotlight Card */}
              <div className="overflow-hidden rounded-3xl border border-emerald-200/80 bg-white p-3.5 shadow-xl shadow-emerald-950/8">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-emerald-50">
                  <img
                    src={featured.thumbnail || FALLBACK_HERO_IMG}
                    alt={featured.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_HERO_IMG;
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/65 to-transparent" />

                  {featured.ocopCertificate?.status === 'APPROVED' && (
                    <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm backdrop-blur-xs">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Đã thẩm định OCOP</span>
                    </div>
                  )}

                  <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>{featured.ocopStarRating || 5} Sao</span>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-200">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {featured.producer?.location?.province || 'Đặc sản Việt Nam'}
                        </span>
                      </div>
                      <p className="truncate font-heading text-base font-bold leading-snug">
                        {featured.name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-extrabold text-emerald-900 tabular-nums">
                      {Number(featured.price || 0).toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>

                {/* Provenance Ledger Snippet inside Spotlight */}
                <div className="mt-3.5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
                        <Sprout className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-emerald-950">
                          {featured.producer?.name || 'Hợp tác xã OCOP Việt Nam'}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-600">
                          <Lock className="h-3 w-3 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span className="truncate font-mono">
                            Hash: 8f4e...c91a • Hợp lệ trên Blockchain
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        spotlightProduct
                          ? onOpenProductDetail(spotlightProduct)
                          : onQuickTrace('BATCH-P001-20260408')
                      }
                      className="shrink-0 cursor-pointer rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-700 hover:text-white hover:border-emerald-700"
                    >
                      {spotlightProduct ? 'Xem chi tiết' : 'Kiểm chứng'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
