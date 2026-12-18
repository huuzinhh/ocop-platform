import React from 'react';
import {
  LayoutGrid,
  Leaf,
  Coffee,
  Wheat,
  Sparkles,
  Package,
  Award,
} from 'lucide-react';

const pickCategoryIcon = (name = '') => {
  const lower = name.toLowerCase();
  if (lower.includes('trà') || lower.includes('cà phê') || lower.includes('uống')) return Coffee;
  if (lower.includes('nông') || lower.includes('gạo') || lower.includes('trái')) return Wheat;
  if (lower.includes('thảo') || lower.includes('dược') || lower.includes('mật')) return Leaf;
  if (lower.includes('thủ công') || lower.includes('làng nghề')) return Sparkles;
  return Package;
};

export default function CategoryShowcase({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedStar,
  onSelectStar,
  onScrollToCatalog,
}) {
  const handlePickCategory = (catId) => {
    onSelectCategory(catId);
    onScrollToCatalog();
  };

  return (
    <section aria-labelledby="categories-heading" className="mx-auto max-w-[1600px] px-4 pb-6 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 id="categories-heading" className="font-heading text-lg font-bold text-emerald-950 sm:text-xl">
            Khám phá theo ngành hàng OCOP
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Chọn nhanh nhóm đặc sản vùng miền hoặc lọc theo phân hạng sao quốc gia
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectStar(selectedStar === 5 ? null : 5);
            onScrollToCatalog();
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200 whitespace-nowrap ${
            selectedStar === 5
              ? 'border-amber-400 bg-amber-50 text-amber-900 shadow-xs'
              : 'border-amber-200 bg-white text-amber-800 hover:bg-amber-50'
          }`}
        >
          <Award className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          <span>Đặc sản 5 Sao Quốc gia</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => handlePickCategory(null)}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
            selectedCategory === null
              ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
              : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
          }`}
        >
          <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Tất cả ngành hàng</span>
        </button>

        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          const IconComponent = pickCategoryIcon(cat.name);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handlePickCategory(isActive ? null : cat.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
              }`}
            >
              <IconComponent
                className={`h-4 w-4 shrink-0 ${isActive ? 'text-emerald-100' : 'text-emerald-600'}`}
                aria-hidden="true"
              />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
