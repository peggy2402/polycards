"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Animal, DbComboRule } from "@/types/animal";
import { CardComboPack, COMBO_PACKS, DEFAULT_FEATURED_COMBO } from "@/data/combos";
import { INITIAL_PRODUCTS } from "@/data/seed-data";
import { ComboPackCard } from "./combo-pack-card";
import { ComboCollectionsShowcase } from "./combo-collections-showcase";
import { SubjectFocusImage } from "@/components/common/subject-focus-image";
import {
  getMergedProducts,
  getFeaturedCombo,
  PRODUCTS_UPDATED_EVENT,
  COMBO_UPDATED_EVENT,
} from "@/lib/products-store";
import { formatVndCurrency } from "@/lib/formatters";
import { computePackDynamicPricing } from "@/lib/pricing";
import { DEFAULT_COMBO_RULES } from "@/lib/combo-engine";
import {
  Layers,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
} from "lucide-react";

function HomeMiniProductCard({ card }: { card: Animal }) {
  const cardDetailHref = `/ar/${card.slug}`;
  const price = card.price || 219000;
  const originalPrice = card.originalPrice || Math.round(price * 1.3);
  const discountPercent =
    originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;
  const hasBadge = Boolean(card.badge && card.badge.trim() !== "");

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-amber-200/90 bg-white p-2.5 sm:p-3.5 shadow-md shadow-amber-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/15">
      {/* Toàn bộ khối Ảnh + Tiêu đề chữ trên thẻ điều hướng mượt sang trang chi tiết 3D & AR */}
      <Link
        href={cardDetailHref}
        className="block space-y-2 sm:space-y-3 cursor-pointer focus:outline-hidden"
        title={`Mở thẻ 3D & WebAR: ${card.nameVi} (${card.nameEn})`}
      >
        <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-b from-sky-50 via-amber-50/40 to-emerald-50/60 border border-amber-100">
          <SubjectFocusImage
            primaryUrl={card.images?.[0]}
            secondaryUrl={card.posterUrl}
            alt={`Thẻ học thông minh AR ${card.nameVi} (${card.nameEn})`}
            className="transition-transform duration-500 group-hover:scale-106"
          />

          {/* Top-Left: Danh mục + AR 3D */}
          <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 z-10 flex items-center gap-1 flex-wrap">
            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/75 text-white backdrop-blur-md border border-white/15">
              {card.category || "Động Vật"}
            </span>
            {card.arEnabled !== false && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-xs">
                <Sparkles className="h-2.5 w-2.5" />
                <span>AR 3D</span>
              </span>
            )}
          </div>

          {/* Top-Right: Huy hiệu nổi bật */}
          {hasBadge && (
            <span className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 z-10 text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 border border-amber-300 shadow-sm">
              {card.badge}
            </span>
          )}

          {/* Bottom-Right: Nhãn Xem 3D khi hover */}
          <div className="absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-stone-900/80 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold text-amber-300 backdrop-blur-md border border-white/10 transition-colors group-hover:bg-amber-400 group-hover:text-stone-950">
            <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            <span>Xem 3D</span>
          </div>
        </div>

        {/* Khối chữ trên thẻ */}
        <div className="px-0.5 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between gap-1">
            <h3 className="text-sm sm:text-lg font-black tracking-tight text-slate-900 group-hover:text-amber-600 transition-colors truncate">
              {card.nameEn}
            </h3>
            {card.ipa && (
              <span className="font-mono text-[9px] sm:text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/80 shrink-0">
                {card.ipa}
              </span>
            )}
          </div>

          <p className="text-[11px] sm:text-sm font-bold text-amber-800 group-hover:text-amber-600 transition-colors truncate">
            {card.nameVi}
            {card.enableZhVi && card.nameZh ? ` • ${card.nameZh}` : ""}
          </p>
        </div>
      </Link>

      {/* Chân thẻ: Giá tiền + Nút mua & Xem */}
      <div className="mt-2.5 pt-2 border-t border-amber-100 flex items-center justify-between gap-1.5 px-0.5">
        <Link href={cardDetailHref} className="block cursor-pointer min-w-0">
          <div className="flex items-baseline gap-1">
            <span className="text-xs sm:text-base font-black text-amber-950 truncate">
              {formatVndCurrency(price)}
            </span>
          </div>
          {originalPrice > price && (
            <span className="block text-[10px] sm:text-[11px] text-stone-400 line-through font-mono leading-tight">
              {formatVndCurrency(originalPrice)}
            </span>
          )}
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            href={card.buyUrl || `/order?animal=${card.slug}`}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-200 transition-colors"
            title={`Đặt mua thẻ ${card.nameVi}`}
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Link>

          <Link
            href={cardDetailHref}
            className="inline-flex h-8 sm:h-9 items-center gap-1 rounded-lg sm:rounded-xl bg-amber-400 hover:bg-amber-300 px-2 sm:px-3 text-[11px] sm:text-xs font-black text-stone-950 shadow-2xs transition-all active:scale-95"
          >
            <span className="hidden xs:inline sm:inline">Mở</span>
            <span className="inline xs:hidden sm:hidden">Xem</span>
            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function resolveFeaturedComboImage(combo: CardComboPack): CardComboPack {
  const isLegacyPlaceholder =
    !combo.imageSrc ||
    combo.imageSrc.includes("butterfly-card.png") ||
    combo.imageSrc.includes("lion-card");
  return isLegacyPlaceholder
    ? { ...combo, imageSrc: DEFAULT_FEATURED_COMBO.imageSrc }
    : combo;
}

export function ProductsGrid() {
  // Khởi tạo ban đầu với INITIAL_PRODUCTS đồng nhất 100% giữa Server SSR và Client Hydration (chống Hydration Mismatch)
  const [products, setProducts] = useState<Animal[]>(INITIAL_PRODUCTS);
  const [singlePacks, setSinglePacks] = useState<CardComboPack[]>(COMBO_PACKS);
  const [comboRules, setComboRules] = useState<DbComboRule[]>(DEFAULT_COMBO_RULES);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [featuredCombo, setFeaturedCombo] = useState<CardComboPack>(
    DEFAULT_FEATURED_COMBO
  );

  const loadHomeData = useCallback(async () => {
    let loadedProducts: Animal[] = INITIAL_PRODUCTS;

    // 1. Đồng bộ danh sách thẻ bài, cấu hình mã bộ & quy tắc Combo từ MongoDB
    try {
      const [prodRes, packsRes, combosRes] = await Promise.all([
        fetch("/api/products").catch(() => null),
        fetch("/api/pack-codes").catch(() => null),
        fetch("/api/combos").catch(() => null),
      ]);

      if (prodRes && prodRes.ok) {
        const json = await prodRes.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          loadedProducts = getMergedProducts(json.data);
          setProducts(loadedProducts);
          try {
            localStorage.setItem(
              "poly_cached_products_catalog",
              JSON.stringify(loadedProducts)
            );
          } catch {}
        }
      }

      if (combosRes && combosRes.ok) {
        const combosJson = await combosRes.json();
        if (combosJson.success && Array.isArray(combosJson.data)) {
          setComboRules(combosJson.data);
        }
      }

      if (packsRes && packsRes.ok) {
        const packsJson = await packsRes.json();
        const packConfigsList: any[] = Array.isArray(packsJson?.data)
          ? packsJson.data
          : [];
        const packConfigMap = new Map<string, any>();
        for (const p of packConfigsList) {
          if (p?.code) packConfigMap.set(String(p.code).toUpperCase(), p);
        }

        setSinglePacks(
          COMBO_PACKS.map((pack) => {
            const cfg = packConfigMap.get(pack.packCode.toUpperCase());
            if (!cfg) return pack;
            const dynamicPricing = computePackDynamicPricing(
              pack.packCode,
              cfg,
              loadedProducts
            );
            return {
              ...pack,
              cardsCount: dynamicPricing.cardsCount || pack.cardsCount,
              price: dynamicPricing.price || pack.price,
              originalPrice: dynamicPricing.originalPrice || pack.originalPrice,
              discountPercent: dynamicPricing.discountPercent,
            };
          })
        );
      }
    } catch {
      // Giữ nguyên products hiện tại
    } finally {
      setIsLoading(false);
    }

    // 2. Đồng bộ Khối Combo Lớn từ MongoDB + Local Store (Tùy Chỉnh Khối Combo Lớn Tại Trang Chủ)
    setFeaturedCombo(resolveFeaturedComboImage(getFeaturedCombo()));
    try {
      const comboRes = await fetch("/api/featured-combo");
      if (comboRes.ok) {
        const comboJson = await comboRes.json();
        if (comboJson.success && comboJson.data) {
          setFeaturedCombo(resolveFeaturedComboImage(comboJson.data));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    // Đọc cache offline an toàn sau khi Client đã Hydrate xong 100%
    try {
      const cached = localStorage.getItem("poly_cached_products_catalog");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }
    } catch {}

    loadHomeData();
    const handleRefresh = () => loadHomeData();
    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleRefresh);
    window.addEventListener(COMBO_UPDATED_EVENT, handleRefresh);
    return () => {
      window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleRefresh);
      window.removeEventListener(COMBO_UPDATED_EVENT, handleRefresh);
    };
  }, [loadHomeData]);

  // Lọc các thẻ được ghim lên Trang Chủ (showOnHome === true). Nếu chưa chọn thủ công thì hiển thị 4 thẻ đầu tiên
  const pinnedCards = products.filter((p) => Boolean(p.showOnHome));
  const homeFeaturedCards =
    pinnedCards.length > 0 ? pinnedCards : products.slice(0, 4);

  return (
    <section
      id="products"
      className="scroll-mt-20 py-16 sm:py-24 bg-gradient-to-b from-white via-amber-50/30 to-sky-50/25 transition-colors"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-bold text-amber-950 border border-amber-300 shadow-2xs">
            <Layers className="h-4 w-4 text-amber-600" />
            <span>Bộ Sưu Tập 10 Chủ Đề &amp; Siêu Combo AR Poly Cards</span>
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
            Khám Phá Thẻ Học &amp; Bộ Combo AR Poly Cards
          </h2>

          <p className="mt-3 text-base text-stone-700 sm:text-lg leading-relaxed">
            Đầy đủ 10 bộ thẻ song ngữ Anh - Việt và Trung - Việt (300 thẻ AR 3D). Chọn mua siêu combo tiết kiệm tối đa hoặc chọn lẻ từng chủ đề bé yêu thích.
          </p>
        </div>

        {/* TẦNG 1: KHỐI SIÊU COMBO 10 BỘ LỚN (ĐỒNG BỘ VỚI CẤU HÌNH TRONG ADMIN TOOLS) */}
        <div>
          <ComboPackCard pack={featuredCombo} isVipBanner={true} />
        </div>

        {/* TẦNG 2 & TẦNG 3: COMBO 5 BỘ (ANH-VIỆT / TRUNG-VIỆT) + 10 BỘ LẺ CHUYÊN SÂU */}
        <ComboCollectionsShowcase singlePacks={singlePacks} comboRules={comboRules} />

        {/* TẦNG 4: TRẢI NGHIỆM NHANH 4 THẺ AR 3D GHIM TRÊN TRANG CHỦ */}
        <div className="space-y-5 pt-4 border-t border-amber-200/70">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-[11px] font-black text-amber-900 border border-amber-300/80">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                <span>Chạm Xem Thử 3D &amp; Nghe Phát Âm Miễn Phí</span>
              </div>
              <h3 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-stone-900">
                Thẻ Bài AR Tiêu Biểu Trải Nghiệm Ngay
              </h3>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-black text-amber-700 hover:text-amber-600 transition-colors"
            >
              <span>Xem tất cả thẻ lẻ</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {isLoading && homeFeaturedCards.length === 0 ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-amber-100 bg-white p-3.5 shadow-md shadow-amber-900/5 animate-pulse"
                >
                  <div className="aspect-[4/4.2] w-full rounded-2xl bg-amber-50/70 mb-3" />
                  <div className="space-y-2">
                    <div className="h-5 w-3/4 rounded-lg bg-amber-100/80" />
                    <div className="h-4 w-1/2 rounded-md bg-stone-100" />
                    <div className="flex justify-between items-center pt-2">
                      <div className="h-6 w-20 rounded-lg bg-amber-200/60" />
                      <div className="h-8 w-20 rounded-xl bg-amber-300/40" />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              homeFeaturedCards.map((card) => (
                <HomeMiniProductCard key={card.id || card.slug} card={card} />
              ))
            )}
          </div>
        </div>

        {/* Nút điều hướng sang Kho Thẻ Bài đầy đủ (/products) & Cam kết bản quyền */}
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/products"
            className="btn-toy-3d inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-400 px-6 py-3 text-xs sm:text-sm font-black text-stone-900 shadow-md transition-all hover:scale-102 active:scale-95"
          >
            <Layers className="h-4 w-4 text-amber-600" />
            <span>Xem Toàn Bộ Kho Thẻ Bài Tất Cả Chủ Đề</span>
            <ArrowRight className="h-4 w-4 text-amber-600" />
          </Link>

          <div className="w-full rounded-2xl border border-amber-200/80 bg-white/90 p-4 text-center text-xs font-bold text-slate-700 shadow-xs backdrop-blur-md">
            <p className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                100% Bộ thẻ chính hãng Poly Cards đi kèm mã bộ bản quyền bảo hành trọn đời và quyền truy cập không giới hạn vào ứng dụng WebAR tương tác 3D.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
