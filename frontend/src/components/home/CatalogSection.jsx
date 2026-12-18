import React, { useState } from 'react';
import {
  SlidersHorizontal,
  X,
  Check,
  MapPin,
  Star,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  PackageX,
} from 'lucide-react';
import ProductCard from './ProductCard';

const PRICE_PRESETS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'UNDER_100K', label: 'Dưới 100k' },
  { key: '100K_300K', label: '100k – 300k' },
  { key: '300K_500K', label: '300k – 500k' },
  { key: '500K_1M', label: '500k – 1 triệu' },
  { key: 'OVER_1M', label: 'Trên 1 triệu' },
];

const STAR_OPTIONS = [
  { star: 5, label: '5 Sao Quốc gia' },
  { star: 4, label: '4 Sao Cấp tỉnh' },
  { star: 3, label: '3 Sao Tiêu biểu' },
];

const SORT_OPTIONS = [
  { key: 'DEFAULT', label: 'Phổ biến' },
  { key: 'NEWEST', label: 'Mới nhất' },
  { key: 'STAR_DESC', label: 'Hạng sao cao' },
];

function FilterPanel({
  availableCategories,
  availableProvinces,
  selectedCategory,
  setSelectedCategory,
  selectedProvince,
  setSelectedProvince,
  selectedStar,
  setSelectedStar,
  priceRangePreset,
  setPriceRangePreset,
  customMinPrice,
  setCustomMinPrice,
  customMaxPrice,
  setCustomMaxPrice,
  activeFilterCount,
  isFilterActive,
  onResetFilters,
  idPrefix = 'desktop',
}) {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-900">
            Bộ lọc tìm kiếm
          </h3>
        </div>
        {isFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="cursor-pointer text-xs font-bold text-rose-600 hover:text-rose-700"
          >
            Xóa lọc ({activeFilterCount})
          </button>
        )}
      </div>

      {/* 1. Categories */}
      <div>
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          Ngành hàng
        </div>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              selectedCategory === null
                ? 'bg-emerald-50 font-bold text-emerald-800'
                : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span>Tất cả ngành hàng</span>
            {selectedCategory === null && (
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            )}
          </button>

          {availableCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? 'bg-emerald-50 font-bold text-emerald-800'
                    : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100" />

      {/* 2. Province / Origin */}
      <div>
        <label
          htmlFor={`${idPrefix}-filter-province`}
          className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
        >
          Nơi sản xuất
        </label>
        <div className="relative">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
            aria-hidden="true"
          />
          <select
            id={`${idPrefix}-filter-province`}
            value={selectedProvince || ''}
            onChange={(e) => setSelectedProvince(e.target.value || null)}
            className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-800 transition-colors hover:border-emerald-300 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">Tất cả Tỉnh / Thành phố</option>
            {availableProvinces.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="border-t border-slate-100" />

      {/* 3. Price Range */}
      <div>
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          Khoảng giá (VNĐ)
        </div>
        <div className="mb-2.5 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={`${idPrefix}-min-price-input`} className="sr-only">
              Giá tối thiểu
            </label>
            <input
              id={`${idPrefix}-min-price-input`}
              type="number"
              min={0}
              step={10000}
              placeholder="Từ đ"
              value={customMinPrice ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                setCustomMinPrice(val === '' ? null : Number(val));
                setPriceRangePreset('CUSTOM');
              }}
              className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-max-price-input`} className="sr-only">
              Giá tối đa
            </label>
            <input
              id={`${idPrefix}-max-price-input`}
              type="number"
              min={0}
              step={10000}
              placeholder="Đến đ"
              value={customMaxPrice ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                setCustomMaxPrice(val === '' ? null : Number(val));
                setPriceRangePreset('CUSTOM');
              }}
              className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((pr) => {
            const active = priceRangePreset === pr.key;
            return (
              <button
                key={pr.key}
                type="button"
                onClick={() => {
                  setPriceRangePreset(pr.key);
                  if (pr.key !== 'CUSTOM') {
                    setCustomMinPrice(null);
                    setCustomMaxPrice(null);
                  }
                }}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/60'
                }`}
              >
                {pr.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100" />

      {/* 4. OCOP Star Rating */}
      <div>
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          Chứng nhận OCOP
        </div>
        <div className="space-y-1.5">
          {STAR_OPTIONS.map((opt) => {
            const isSelected = selectedStar === opt.star;
            return (
              <button
                key={opt.star}
                type="button"
                onClick={() => setSelectedStar(isSelected ? null : opt.star)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors ${
                  isSelected
                    ? 'border-amber-300 bg-amber-50/80 text-amber-950'
                    : 'border-transparent bg-slate-50/70 text-slate-700 hover:border-slate-200 hover:bg-slate-100/70'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: opt.star }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className={`text-xs ${isSelected ? 'font-bold' : 'font-medium'}`}>
                    {opt.label}
                  </span>
                </span>
                {isSelected && <Check className="h-4 w-4 text-amber-600" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          disabled={!isFilterActive}
          onClick={onResetFilters}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
            isFilterActive
              ? 'cursor-pointer border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Xóa tất cả bộ lọc</span>
        </button>
      </div>
    </div>
  );
}

export default function CatalogSection({
  catalogRef,
  productsLoading,
  filteredProducts,
  paginatedProducts,
  availableCategories,
  availableProvinces,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedProvince,
  setSelectedProvince,
  selectedStar,
  setSelectedStar,
  priceRangePreset,
  setPriceRangePreset,
  customMinPrice,
  setCustomMinPrice,
  customMaxPrice,
  setCustomMaxPrice,
  sortBy,
  setSortBy,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  activeFilterCount,
  isFilterActive,
  onResetFilters,
  isAdminUser,
  onOpenProductDetail,
  onAddToCart,
}) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));

  const selectedCategoryName = availableCategories.find((c) => c.id === selectedCategory)?.name;

  const filterPanelProps = {
    availableCategories,
    availableProvinces,
    selectedCategory,
    setSelectedCategory,
    selectedProvince,
    setSelectedProvince,
    selectedStar,
    setSelectedStar,
    priceRangePreset,
    setPriceRangePreset,
    customMinPrice,
    setCustomMinPrice,
    customMaxPrice,
    setCustomMaxPrice,
    activeFilterCount,
    isFilterActive,
    onResetFilters,
  };

  return (
    <section
      ref={catalogRef}
      aria-labelledby="catalog-heading"
      className="mx-auto max-w-[1600px] px-4 pb-12 sm:px-6 lg:px-10"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)] lg:gap-7">
        {/* DESKTOP STICKY SIDEBAR FILTER */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <FilterPanel {...filterPanelProps} idPrefix="desktop" />
          </div>
        </aside>

        {/* MAIN PRODUCT AREA */}
        <div className="min-w-0">
          {/* Catalog Heading Row */}
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="catalog-heading"
                className="font-heading text-xl font-bold text-emerald-950 sm:text-2xl"
              >
                Tất Cả Đặc Sản OCOP{' '}
                <span className="text-emerald-700 tabular-nums">({filteredProducts.length})</span>
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                Nông sản và đặc sản vùng miền đạt chuẩn OCOP, sẵn sàng truy xuất nguồn gốc
              </p>
            </div>

            {filteredProducts.length > 0 && (
              <div className="text-xs font-medium text-slate-500 tabular-nums">
                Trang <span className="font-bold text-slate-800">{currentPage}</span> / {totalPages}{' '}
                • Hiển thị {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filteredProducts.length)}
              </div>
            )}
          </div>

          {/* SORT + IN-CATALOG SEARCH TOOLBAR */}
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {/* Mobile Filter Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bộ lọc</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <span className="hidden sm:inline text-xs font-bold text-slate-500 mr-1">
                Sắp xếp:
              </span>

              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSortBy(opt.key)}
                    className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              <label htmlFor="catalog-price-sort" className="sr-only">
                Sắp xếp theo giá
              </label>
              <select
                id="catalog-price-sort"
                value={sortBy.startsWith('PRICE') ? sortBy : 'PRICE_DEFAULT'}
                onChange={(e) => {
                  if (e.target.value !== 'PRICE_DEFAULT') setSortBy(e.target.value);
                }}
                className={`h-8 cursor-pointer rounded-xl border px-2.5 text-xs font-bold focus:border-emerald-500 focus:outline-none ${
                  sortBy.startsWith('PRICE')
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <option value="PRICE_DEFAULT">Theo giá</option>
                <option value="PRICE_ASC">Giá: Thấp đến Cao</option>
                <option value="PRICE_DESC">Giá: Cao đến Thấp</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <label htmlFor="catalog-search-input" className="sr-only">
                Tìm kiếm nhanh theo tên đặc sản hoặc hợp tác xã
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="catalog-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên đặc sản, HTX..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* ACTIVE FILTER CHIPS */}
          {isFilterActive && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Đang lọc:</span>
              {searchQuery?.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <span>Từ khóa: “{searchQuery.trim()}”</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {selectedCategoryName && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <span>Ngành: {selectedCategoryName}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {selectedProvince && (
                <button
                  type="button"
                  onClick={() => setSelectedProvince(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <span>Tỉnh: {selectedProvince}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {selectedStar && (
                <button
                  type="button"
                  onClick={() => setSelectedStar(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <span>OCOP {selectedStar} Sao</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {priceRangePreset !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => {
                    setPriceRangePreset('ALL');
                    setCustomMinPrice(null);
                    setCustomMaxPrice(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <span>
                    Giá:{' '}
                    {PRICE_PRESETS.find((p) => p.key === priceRangePreset)?.label || 'Tùy chỉnh'}
                  </span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onResetFilters}
                className="cursor-pointer text-xs font-bold text-rose-600 hover:underline ml-1"
              >
                Xóa hết
              </button>
            </div>
          )}

          {/* PRODUCT GRID / LOADING / EMPTY */}
          {productsLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[370px] animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="aspect-[4/3] rounded-xl bg-emerald-100/60" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
                  <div className="mt-2 h-3 w-full rounded bg-slate-100" />
                  <div className="mt-6 h-9 w-full rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <PackageX className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                Không tìm thấy sản phẩm OCOP phù hợp
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Hãy thử chọn tỉnh thành khác, mở rộng khoảng giá hoặc xóa bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Xóa tất cả bộ lọc</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {paginatedProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    isAdminUser={isAdminUser}
                    onOpenDetail={onOpenProductDetail}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>

              {/* PAGINATION */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span>Hiển thị</span>
                  <select
                    aria-label="Số sản phẩm mỗi trang"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-800"
                  >
                    {[9, 12, 18, 24].map((sz) => (
                      <option key={sz} value={sz}>
                        {sz} / trang
                      </option>
                    ))}
                  </select>
                </div>

                <nav aria-label="Phân trang sản phẩm" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => {
                      setCurrentPage(currentPage - 1);
                      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    aria-label="Trang trước"
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm transition-colors ${
                      currentPage <= 1
                        ? 'cursor-not-allowed border-slate-200 text-slate-300'
                        : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const page = idx + 1;
                    // Show first, last, current, and neighbors
                    if (
                      totalPages > 7 &&
                      page !== 1 &&
                      page !== totalPages &&
                      Math.abs(page - currentPage) > 1
                    ) {
                      if (page === 2 || page === totalPages - 1) {
                        return (
                          <span key={page} className="px-1 text-xs text-slate-400">
                            ...
                          </span>
                        );
                      }
                      return null;
                    }
                    const active = page === currentPage;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => {
                          setCurrentPage(page);
                          catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors ${
                          active
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => {
                      setCurrentPage(currentPage + 1);
                      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    aria-label="Trang tiếp theo"
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm transition-colors ${
                      currentPage >= totalPages
                        ? 'cursor-not-allowed border-slate-200 text-slate-300'
                        : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                    }`}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </nav>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MOBILE FILTER SLIDE-OVER DRAWER */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc sản phẩm OCOP"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-heading text-base font-bold text-emerald-950">Bộ lọc</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Đóng bộ lọc"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <FilterPanel {...filterPanelProps} idPrefix="mobile" />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full cursor-pointer rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white"
            >
              Xem {filteredProducts.length} sản phẩm
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
