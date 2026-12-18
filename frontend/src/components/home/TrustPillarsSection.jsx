import React from 'react';
import { Award, ShieldCheck, MapPin, Sprout } from 'lucide-react';

const PILLARS = [
  {
    Icon: Award,
    title: 'Chuẩn OCOP 3–5 Sao',
    description:
      'Sản phẩm được hội đồng chuyên môn thẩm định chất lượng, an toàn thực phẩm và bản sắc địa phương.',
    accentBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  {
    Icon: ShieldCheck,
    title: 'Bảo chứng Blockchain',
    description:
      'Nhật ký thu hoạch, chế biến và kiểm định được băm SHA-256, chống giả mạo và sửa đổi dữ liệu.',
    accentBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  {
    Icon: MapPin,
    title: 'Minh bạch bản đồ GIS',
    description:
      'Định vị chính xác tọa độ vùng nguyên liệu, làng nghề truyền thống và hợp tác xã trên toàn quốc.',
    accentBg: 'bg-sky-50 text-sky-700 border-sky-200/80',
  },
  {
    Icon: Sprout,
    title: 'Kết nối tận gốc HTX',
    description:
      'Mua sắm trực tiếp từ chủ thể sản xuất, giữ trọn hương vị nông sản tươi sạch và giá trị bền vững.',
    accentBg: 'bg-orange-50 text-orange-700 border-orange-200/80',
  },
];

export default function TrustPillarsSection() {
  return (
    <section aria-labelledby="trust-pillars-heading" className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
      <h2 id="trust-pillars-heading" className="sr-only">
        Cam kết chất lượng và truy xuất nguồn gốc OCOP
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {PILLARS.map((pillar) => {
          const IconComponent = pillar.Icon;
          return (
            <div
              key={pillar.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:border-emerald-200 hover:shadow-md"
            >
              <div
                className={`mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${pillar.accentBg}`}
              >
                <IconComponent className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                {pillar.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
