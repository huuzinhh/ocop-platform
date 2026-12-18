import React from 'react';
import { ShieldCheck, Leaf, MapPin, QrCode, Store } from 'lucide-react';

export default function Footer({ onSelectNav }) {
  return (
    <footer className="border-t border-emerald-100 bg-white">
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-white ring-2 ring-white">
                  <Leaf className="h-2 w-2" aria-hidden="true" />
                </span>
              </span>
              <div>
                <div className="font-heading text-base font-bold text-emerald-950">
                  OCOP VIỆT NAM
                </div>
                <div className="text-xs text-slate-500">
                  Sàn thương mại điện tử đặc sản vùng miền &amp; Truy xuất nguồn gốc
                </div>
              </div>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-slate-600">
              Nền tảng kết nối người tiêu dùng với các hợp tác xã, làng nghề đạt chuẩn OCOP 3–5 sao,
              tích hợp Blockchain SHA-256 bảo chứng minh bạch, bản đồ GIS vùng nguyên liệu và AI gợi
              ý đặc sản địa phương.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-900">
              Khám phá nền tảng
            </h3>
            <ul className="space-y-2 text-xs font-semibold text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('home')}
                  className="inline-flex cursor-pointer items-center gap-2 hover:text-emerald-700"
                >
                  <Store className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Danh mục đặc sản OCOP</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('gis')}
                  className="inline-flex cursor-pointer items-center gap-2 hover:text-emerald-700"
                >
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Bản đồ vùng sản xuất GIS</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('trace')}
                  className="inline-flex cursor-pointer items-center gap-2 hover:text-emerald-700"
                >
                  <QrCode className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Tra cứu tem QR Blockchain</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-900">
              Thông tin đồ án
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              <strong className="text-slate-800">ĐỒ ÁN TỐT NGHIỆP — CÔNG NGHỆ THÔNG TIN</strong>
              <br />
              Hệ thống thương mại điện tử đặc sản OCOP tích hợp Blockchain truy xuất nguồn gốc, GIS
              và AI gợi ý.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
