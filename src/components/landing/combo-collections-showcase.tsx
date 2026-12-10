"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { CardComboPack, COMBO_5_PACKS } from "@/data/combos";
import { DbComboRule } from "@/types/animal";
import { evaluateBestCombo } from "@/lib/combo-engine";
import { formatVndCurrency } from "@/lib/formatters";
import {
  Layers,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Globe2,
  BookOpen,
  Eye,
} from "lucide-react";

interface ComboCollectionsShowcaseProps {
  singlePacks: CardComboPack[];
  comboRules?: DbComboRule[];
}

type LanguageFilter = "all" | "en-vi" | "zh-vi";

const TOPIC_TAGS = [
  "Động Vật",
  "Hành Động",
  "Phương Tiện",
  "Trái Cây",
  "Nghề Nghiệp",
];

function ComboFivePackCard({ pack }: { pack: CardComboPack }) {
  const isZh = pack.languageType === "zh-vi";
  const orderHref = pack.targetUrl || `/order?pack=${pack.packCode}`;

  return (
    <article
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border-2 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${
        isZh
          ? "border-rose-200/90 hover:border-rose-400 shadow-rose-900/5 hover:shadow-rose-500/15"
          : "border-sky-200/90 hover:border-sky-400 shadow-sky-900/5 hover:shadow-sky-500/15"
      }`}
    >
      {/* Ảnh vuông 1:1 vừa khít 100% ảnh gốc 1254x1254 */}
      <Link
        href={orderHref}
        className="relative aspect-square w-full overflow-hidden bg-gradient-to-b from-amber-50 to-orange-50/40 block cursor-pointer"
        title={`Đặt mua ${pack.name}`}
      >
        <Image
          src={pack.imageSrc}
          alt={pack.name}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-103"
        />

        {/* Chỉ giữ 1 pill tiết kiệm gọn ở góc trên phải ảnh để không che chữ tiêu đề ảnh gốc */}
        {pack.discountPercent > 0 && (
          <div className="absolute top-2.5 right-2.5 z-10 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] sm:text-[11px] font-black text-stone-950 shadow-md ring-2 ring-white/90 whitespace-nowrap">
            Tiết kiệm {pack.discountPercent}%
          </div>
        )}
      </Link>

      {/* Thông tin chi tiết Combo 5 Bộ */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 lg:p-6 space-y-4">
        <div className="space-y-3">
          {/* Hàng badge phân loại sạch sẽ ngay trong thân thẻ (không bao giờ đè lên ảnh hay dính nhau) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-white shadow-2xs ${
                isZh
                  ? "bg-gradient-to-r from-rose-500 to-orange-500"
                  : "bg-gradient-to-r from-sky-600 to-indigo-600"
              }`}
            >
              <Globe2 className="h-3 w-3 shrink-0" />
              <span>{isZh ? "Trung - Việt" : "Anh - Việt"}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold text-white shadow-2xs">
              <Layers className="h-3 w-3 shrink-0" />
              <span>{pack.cardsCount} Thẻ AR</span>
            </span>
            {pack.subBadge && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-black border ${
                  isZh
                    ? "bg-rose-50 text-rose-800 border-rose-200"
                    : "bg-sky-50 text-sky-800 border-sky-200"
                }`}
              >
                <Sparkles
                  className={`h-3 w-3 shrink-0 ${
                    isZh ? "text-rose-500" : "text-sky-600"
                  }`}
                />
                <span>{pack.subBadge}</span>
              </span>
            )}
          </div>

          <Link href={orderHref} className="block group/title">
            <h3 className="text-lg sm:text-xl font-black tracking-tight text-stone-900 group-hover/title:text-amber-700 transition-colors">
              {pack.name}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
              {pack.description}
            </p>
          </Link>

          {/* 5 chủ đề trong bộ */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {TOPIC_TAGS.map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50/90 px-2.5 py-1 text-[11px] font-bold text-stone-700 border border-amber-200/80"
              >
                <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                <span>{topic}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Chân thẻ: Giá ưu đãi + CTA (Xếp dọc trên Mobile & iPad để nút không bao giờ bị khuất, ngang trên màn hình rộng xl) */}
        <div className="pt-3.5 border-t border-stone-100 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-stone-500">
              Giá trọn bộ 5 chủ đề ({pack.cardsCount} thẻ):
            </span>
            <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-amber-950">
                {formatVndCurrency(pack.price)}
              </span>
              {pack.originalPrice > pack.price && (
                <span className="text-xs font-mono text-stone-400 line-through">
                  {formatVndCurrency(pack.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <Link
            href={orderHref}
            className={`btn-toy-3d w-full xl:w-auto shrink-0 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-md transition-all hover:scale-102 active:scale-95 whitespace-nowrap ${
              isZh
                ? "bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 shadow-rose-500/25"
                : "bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 shadow-sky-600/25"
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>Đặt Combo 5 Bộ</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function SinglePackVerticalCard({ pack }: { pack: CardComboPack }) {
  const isZh = pack.languageType === "zh-vi";
  const orderHref = `/order?pack=${encodeURIComponent(pack.packCode)}`;
  const exploreHref = `/products?category=${encodeURIComponent(pack.categorySlug)}`;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-amber-200/80 bg-white shadow-md shadow-amber-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/15">
      {/* Ảnh dọc tỷ lệ chuẩn 1044x1507 để hiển thị trọn vẹn bìa hộp & lá bài mẫu */}
      <Link
        href={orderHref}
        className="relative aspect-[1044/1507] w-full overflow-hidden bg-gradient-to-b from-sky-50 to-amber-50 block cursor-pointer"
        title={`Đặt mua ${pack.name}`}
      >
        <Image
          src={pack.imageSrc}
          alt={pack.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-104"
        />

        {/* Thanh Badge phía trên (1 Flex Container duy nhất: tránh dính nhau trên màn hình nhỏ) */}
        <div className="absolute top-2 inset-x-2 z-10 flex items-center justify-between gap-1 pointer-events-none">
          <span
            className={`min-w-0 truncate inline-flex items-center rounded-full px-2 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-white shadow-sm ring-1 ring-white/80 ${
              isZh
                ? "bg-rose-600/95"
                : "bg-sky-600/95"
            }`}
          >
            {isZh ? "Trung - Việt" : "Anh - Việt"}
          </span>
          <span className="shrink-0 whitespace-nowrap inline-flex items-center rounded-full bg-stone-900/80 px-2 py-0.5 text-[9px] sm:text-[10px] font-extrabold text-amber-300 backdrop-blur-sm border border-white/15">
            {pack.cardsCount} thẻ
          </span>
        </div>
      </Link>

      {/* Thông tin bộ lẻ */}
      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3.5 space-y-2.5">
        <div>
          <Link href={orderHref} className="block">
            <h4 className="text-xs sm:text-sm font-black tracking-tight text-stone-900 group-hover:text-amber-700 transition-colors line-clamp-2 leading-snug">
              {pack.categoryName}
            </h4>
            <p className="mt-0.5 text-[10px] sm:text-[11px] font-bold text-stone-500 truncate">
              {isZh ? "Song ngữ Trung - Việt" : "Song ngữ Anh - Việt"}
            </p>
          </Link>
        </div>

        <div className="pt-2 border-t border-amber-100/90 space-y-2">
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-sm sm:text-base font-black text-amber-950">
              {formatVndCurrency(pack.price)}
            </span>
            {pack.originalPrice > pack.price && (
              <span className="text-[10px] font-mono text-stone-400 line-through">
                {formatVndCurrency(pack.originalPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={orderHref}
              className="inline-flex flex-1 min-h-[38px] items-center justify-center gap-1 rounded-xl bg-amber-400 hover:bg-amber-300 px-2 sm:px-2.5 py-1.5 text-[11px] font-black text-stone-950 shadow-2xs transition-all active:scale-95 whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">Đặt Bộ</span>
              <span className="hidden sm:inline">Đặt Bộ Này</span>
            </Link>
            <Link
              href={exploreHref}
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-700 border border-stone-200 hover:border-emerald-300 transition-colors"
              title={`Xem các thẻ mẫu trong bộ ${pack.categoryName}`}
            >
              <Eye className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ComboCollectionsShowcase({
  singlePacks,
  comboRules = [],
}: ComboCollectionsShowcaseProps) {
  const [langFilter, setLangFilter] = useState<LanguageFilter>("all");

  // Tính giá động 100% cho Bộ Đôi Combo 5 Bộ từ giá 5 bộ lẻ (/api/pack-codes) + Quy tắc Combo (/api/combos)
  const dynamicCombo5Packs = useMemo(() => {
    return COMBO_5_PACKS.map((combo) => {
      const matchedPacks = singlePacks.filter(
        (p) => p.languageType === combo.languageType
      );
      if (matchedPacks.length === 0) return combo;

      const totalCards = matchedPacks.reduce(
        (sum, p) => sum + (p.cardsCount || 30),
        0
      );
      const originalSum = matchedPacks.reduce(
        (sum, p) => sum + Math.max(p.originalPrice || 0, p.price || 0),
        0
      );

      const evalResult = evaluateBestCombo(
        matchedPacks.map((p) => ({
          id: p.id,
          packCode: p.packCode,
          categorySlug: p.categorySlug,
          quantity: 1,
          salePrice: p.price,
          originalPrice: p.originalPrice,
        })),
        comboRules
      );

      const finalPrice = evalResult.finalPrice > 0 ? evalResult.finalPrice : originalSum;
      const baseOriginal = Math.max(originalSum, evalResult.subtotal);
      const discountPercent =
        baseOriginal > finalPrice && baseOriginal > 0
          ? Math.round(((baseOriginal - finalPrice) / baseOriginal) * 100)
          : 0;

      return {
        ...combo,
        cardsCount: totalCards,
        price: finalPrice,
        originalPrice: baseOriginal,
        discountPercent,
      };
    });
  }, [singlePacks, comboRules]);

  const maxCombo5Discount = useMemo(
    () => Math.max(...dynamicCombo5Packs.map((p) => p.discountPercent || 0), 0),
    [dynamicCombo5Packs]
  );

  const filteredSinglePacks = useMemo(() => {
    if (langFilter === "all") return singlePacks;
    return singlePacks.filter((p) => p.languageType === langFilter);
  }, [singlePacks, langFilter]);

  const enCount = useMemo(
    () => singlePacks.filter((p) => p.languageType === "en-vi").length,
    [singlePacks]
  );
  const zhCount = useMemo(
    () => singlePacks.filter((p) => p.languageType === "zh-vi").length,
    [singlePacks]
  );

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* TẦNG 2: BỘ ĐÔI COMBO 5 BỘ SONG NGỮ (5 BỘ ANH - VIỆT & 5 BỘ TRUNG - VIỆT) */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100/90 px-3 py-1 text-[11px] font-black text-sky-900 border border-sky-200">
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              <span>Gói Combo 5 Chủ Đề Bán Chạy Nhất</span>
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-stone-900">
              Bộ Đôi Combo 5 Bộ Song Ngữ (150 Thẻ AR / Combo)
            </h3>
          </div>
          <p className="text-xs sm:text-sm font-medium text-stone-600 max-w-md">
            {maxCombo5Discount > 0
              ? `Chọn trọn bộ 5 chủ đề Tiếng Anh hoặc Tiếng Trung với mức ưu đãi tự động giảm ${maxCombo5Discount}% so với mua lẻ từng bộ.`
              : "Chọn trọn bộ 5 chủ đề Tiếng Anh hoặc Tiếng Trung đầy đủ 150 thẻ AR 3D tương tác sống động cho bé."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7">
          {dynamicCombo5Packs.map((pack) => (
            <ComboFivePackCard key={pack.id} pack={pack} />
          ))}
        </div>
      </div>

      {/* TẦNG 3: 10 BỘ THẺ LẺ THEO CHỦ ĐỀ (CÓ BỘ LỌC NGÔN NGỮ) */}
      <div className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-black text-emerald-900 border border-emerald-200">
              <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
              <span>Tự Do Chọn Lẻ Từng Chủ Đề Yêu Thích</span>
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-stone-900">
              Trọn Bộ 10 Bộ Thẻ Lẻ AR (30 Thẻ / Bộ)
            </h3>
          </div>

          {/* Bộ lọc Tabs: Tất Cả | Anh - Việt | Trung - Việt */}
          <div
            role="tablist"
            aria-label="Lọc bộ thẻ theo ngôn ngữ"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-2xl bg-amber-100/70 p-1.5 border border-amber-200/90 w-full sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={langFilter === "all"}
              onClick={() => setLangFilter("all")}
              className={`min-h-[40px] rounded-xl px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                langFilter === "all"
                  ? "bg-stone-900 text-amber-300 shadow-sm"
                  : "text-stone-700 hover:bg-white/70"
              }`}
            >
              Tất Cả ({singlePacks.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={langFilter === "en-vi"}
              onClick={() => setLangFilter("en-vi")}
              className={`min-h-[40px] rounded-xl px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                langFilter === "en-vi"
                  ? "bg-sky-600 text-white shadow-sm"
                  : "text-stone-700 hover:bg-white/70"
              }`}
            >
              Anh - Việt ({enCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={langFilter === "zh-vi"}
              onClick={() => setLangFilter("zh-vi")}
              className={`min-h-[40px] rounded-xl px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                langFilter === "zh-vi"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-stone-700 hover:bg-white/70"
              }`}
            >
              Trung - Việt ({zhCount})
            </button>
          </div>
        </div>

        {/* Grid 10 Bộ Lẻ: 2 cột mobile, 3 cột tablet, 5 cột desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {filteredSinglePacks.map((pack) => (
            <SinglePackVerticalCard key={pack.id} pack={pack} />
          ))}
        </div>
      </div>
    </div>
  );
}
