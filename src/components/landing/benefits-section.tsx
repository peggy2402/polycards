import React from "react";
import Link from "next/link";
import {
  Globe2,
  BookHeart,
  Puzzle,
  QrCode,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

interface ParentBenefitItem {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  hoverBorder: string;
}

const PARENT_BENEFITS: ParentBenefitItem[] = [
  {
    number: "01",
    title: "Học tập đa ngôn ngữ",
    description:
      "Giúp trẻ tiếp cận ngoại ngữ thông qua hình ảnh sinh động, phát âm chuẩn và mô hình 3D.",
    icon: Globe2,
    accentBg: "bg-sky-100/90",
    accentText: "text-sky-700",
    accentBorder: "border-sky-200/80",
    hoverBorder: "hover:border-sky-400",
  },
  {
    number: "02",
    title: "Nội dung gần gũi",
    description:
      "Từ vựng được giải thích và miêu tả phù hợp với văn hóa, khả năng nhận thức của trẻ em Việt Nam.",
    icon: BookHeart,
    accentBg: "bg-amber-100/90",
    accentText: "text-amber-700",
    accentBorder: "border-amber-200/80",
    hoverBorder: "hover:border-amber-400",
  },
  {
    number: "03",
    title: "Vừa học vừa chơi",
    description:
      "Đa dạng hình thức học tập, khuyến khích trẻ chủ động khám phá, phát triển tư duy và ghi nhớ từ vựng.",
    icon: Puzzle,
    accentBg: "bg-violet-100/90",
    accentText: "text-violet-700",
    accentBorder: "border-violet-200/80",
    hoverBorder: "hover:border-violet-400",
  },
  {
    number: "04",
    title: "Công nghệ tiện lợi",
    description:
      "Trải nghiệm WebAR thông qua quét mã QR mà không cần tải ứng dụng riêng.",
    icon: QrCode,
    accentBg: "bg-emerald-100/90",
    accentText: "text-emerald-700",
    accentBorder: "border-emerald-200/80",
    hoverBorder: "hover:border-emerald-400",
  },
  {
    number: "05",
    title: "Trải nghiệm số có định hướng",
    description:
      "Kết hợp học tập với thẻ vật lý và công nghệ tương tác, hướng đến môi trường học tập số an toàn.",
    icon: ShieldCheck,
    accentBg: "bg-teal-100/90",
    accentText: "text-teal-700",
    accentBorder: "border-teal-200/80",
    hoverBorder: "hover:border-teal-400",
  },
  {
    number: "06",
    title: "Gắn kết gia đình",
    description:
      "Tạo cơ hội để ba mẹ cùng học, cùng chơi và đồng hành với con trong quá trình phát triển ngôn ngữ.",
    icon: HeartHandshake,
    accentBg: "bg-rose-100/90",
    accentText: "text-rose-700",
    accentBorder: "border-rose-200/80",
    hoverBorder: "hover:border-rose-400",
  },
];

export function BenefitsSection() {
  return (
    <section
      id="for-parents"
      className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-[#FCFBF7] via-amber-50/35 to-[#FCFBF7] transition-colors"
    >
      {/* Trang trí ánh sáng nền nhẹ nhàng */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[36rem] rounded-full bg-amber-200/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center space-y-3.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/90 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-950 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Dành Cho Ba Mẹ</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-tight">
            Giải Pháp Học Ngoại Ngữ{" "}
            <span className="bg-gradient-to-r from-amber-600 via-orange-500 to-emerald-600 bg-clip-text text-transparent">
              Tương Tác Ngay Tại Nhà
            </span>
          </h2>

          <p className="text-sm sm:text-base lg:text-lg text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
            Được nghiên cứu và thiết kế dựa trên tâm lý tiếp thu tự nhiên của trẻ em Việt Nam từ 3 đến 8 tuổi, giúp ba mẹ an tâm đồng hành cùng con mỗi ngày.
          </p>
        </div>

        {/* 6 Giá Trị Cốt Lõi — Lưới 3 cột Desktop, 2 cột Tablet, 1 cột Mobile */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {PARENT_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.number}
                className={`group relative flex flex-col justify-between rounded-3xl border-2 ${item.accentBorder} ${item.hoverBorder} bg-white/95 backdrop-blur-xs p-5 sm:p-6 shadow-lg shadow-amber-950/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-amber-500/10`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.accentBg} ${item.accentText} border ${item.accentBorder} shadow-2xs transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-xs font-black tracking-widest text-slate-300 group-hover:text-amber-500 transition-colors">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base sm:text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-amber-700 transition-colors">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 font-medium">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>An toàn &amp; thân thiện cho bé 3–8 tuổi</span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Thanh Cam Kết & Điều Hướng Nhanh Dành Cho Ba Mẹ */}
        <div className="mt-8 sm:mt-10 rounded-3xl border-2 border-amber-200/90 bg-gradient-to-r from-amber-50/90 via-white to-emerald-50/80 p-4 sm:p-6 shadow-md shadow-amber-900/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3">
            {[
              "0 quảng cáo rác & link ngoài",
              "Quét QR dùng ngay không cần cài App",
              "Học song ngữ Anh - Việt & Trung - Việt",
            ].map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 border border-amber-200/80 shadow-2xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{point}</span>
              </span>
            ))}
          </div>

          <Link
            href="#products"
            className="btn-toy-3d w-full md:w-auto inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400 px-5 py-2.5 text-xs sm:text-sm font-black text-stone-950 shadow-md shadow-amber-500/20 transition-all hover:scale-102 active:scale-95"
          >
            <span>Chọn Bộ Thẻ Cho Bé</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
