import React from 'react';
import { QrCode, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';

export default function TraceabilityCtaSection({ onNavigateTrace, onNavigateGis }) {
  return (
    <section aria-labelledby="trace-cta-heading" className="mx-auto max-w-[1600px] px-4 pb-14 sm:px-6 lg:px-10">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 p-7 text-white shadow-lg sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-100">
              <ShieldCheck className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>Minh bạch chuỗi cung ứng từ nông trại đến bàn ăn</span>
            </div>
            <h2
              id="trace-cta-heading"
              className="font-heading text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Kiểm chứng nguồn gốc lô hàng chỉ trong 3 giây
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              Quét mã QR trên bao bì hoặc nhập mã lô sản xuất để đối chiếu nhật ký thu hoạch, kiểm
              định chất lượng và mã giao dịch Blockchain của từng hợp tác xã OCOP.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row lg:justify-end">
            <button
              type="button"
              onClick={onNavigateTrace}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-emerald-950 shadow-sm transition-colors hover:bg-amber-300 whitespace-nowrap"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>Tra cứu QR ngay</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNavigateGis}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Bản đồ vùng trồng GIS</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
