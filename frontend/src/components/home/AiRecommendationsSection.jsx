import React from 'react';
import { Sparkles, CheckCircle2, Star, MapPin, ArrowRight } from 'lucide-react';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=500&q=80';

export default function AiRecommendationsSection({
  items,
  aiStrategy,
  loading,
  onOpenProductDetail,
}) {
  if (!loading && (!items || items.length === 0)) return null;

  const isPersonalized = aiStrategy?.strategy === 'COLLABORATIVE_FILTERING';

  return (
    <section
      aria-labelledby="ai-recommendations-heading"
      className="mb-8 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/50 p-5 sm:p-6 shadow-xs"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm shadow-emerald-700/20">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="ai-recommendations-heading"
                className="font-heading text-lg font-bold text-emerald-950"
              >
                Tuyển Chọn Dành Riêng Cho Bạn
              </h2>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  isPersonalized
                    ? 'border-violet-200 bg-violet-50 text-violet-800'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                {isPersonalized ? 'Gợi ý theo sở thích' : 'Top đặc sản tiêu biểu'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              {aiStrategy?.message ||
                'Đặc sản OCOP nổi bật được đề xuất dựa trên độ uy tín chứng nhận và mức độ quan tâm'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-800 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>Gợi ý thông minh</span>
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-xl border border-emerald-100 bg-white/80 p-3"
            >
              <div className="h-32 rounded-lg bg-emerald-100/70" />
              <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 4).map((recItem) => {
            const star = Number(recItem.ocop_star_rating || recItem.ocopStarRating || 4);
            const province =
              recItem.province || recItem.producer?.location?.province || 'Việt Nam';
            return (
              <article
                key={`rec-${recItem.id}`}
                onClick={() => onOpenProductDetail(recItem)}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-emerald-50">
                  <img
                    src={recItem.thumbnail || FALLBACK_IMG}
                    alt={recItem.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span
                    className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-xs ${
                      star === 5 ? 'bg-amber-500 text-white' : 'bg-emerald-800 text-white'
                    }`}
                  >
                    <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                    <span>{star} Sao</span>
                  </span>
                  <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shadow-xs">
                    <Sparkles className="h-2.5 w-2.5 text-emerald-600" aria-hidden="true" />
                    <span>AI Pick</span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="font-heading text-sm font-bold leading-snug text-slate-900 line-clamp-2 min-h-[2.4rem] group-hover:text-emerald-700">
                      {recItem.name}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="truncate">{province}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <span className="font-heading text-sm font-extrabold text-orange-600 tabular-nums">
                      {Number(recItem.price || 0).toLocaleString('vi-VN')} đ
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                      <span>Chi tiết</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
