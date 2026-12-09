"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import JSZip from "jszip";
import {
  QrCode,
  Layers,
  Tag,
  Receipt,
  Eye,
  Unlock,
  Archive,
  FolderArchive,
  ShoppingBag,
  KeyRound,
  Users,
  ExternalLink,
  Bot,
  Boxes,
} from "lucide-react";
import {
  getProductCategories,
  addProductCategory,
  updateProductCategory,
  deleteProductCategory,
  saveProductToLanding,
  deleteCustomProduct,
  getMergedProducts,
  getFeaturedCombo,
  saveFeaturedComboLocal,
  slugify,
  CATEGORIES_UPDATED_EVENT,
  PRODUCTS_UPDATED_EVENT,
  COMBO_UPDATED_EVENT,
} from "@/lib/products-store";
import { normalizeCategorySlug } from "@/lib/activation";
import { Animal, ProductCategory } from "@/types/animal";
import { CardComboPack, DEFAULT_FEATURED_COMBO } from "@/data/combos";

// Import Types & Constants đã chuẩn hóa
import {
  CardPreset,
  PrintQueueItem,
  ProductFormData,
  EditProductFormData,
  QrPosition,
  ConfirmState,
  ToastItem,
  StudioTab,
  ZipExportProgressState,
  ZipExportProgressItem,
} from "@/components/tools/types";
import { CARD_PRESETS, PRESET_3D_MODELS } from "@/components/tools/constants";

// Import Widgets & Modals
import { ToastNotification } from "@/components/tools/widgets/toast-notification";
import { ConfirmModal } from "@/components/tools/widgets/confirm-modal";
import { AuthModal } from "@/components/tools/modals/auth-modal";
import { PublishProductModal } from "@/components/tools/modals/publish-product-modal";
import { EditProductModal } from "@/components/tools/modals/edit-product-modal";
import { CategoryModal } from "@/components/tools/modals/category-modal";
import { ComboConfigModal } from "@/components/tools/modals/combo-config-modal";
import { ComboRulesModal } from "@/components/tools/modals/combo-rules-modal";
import { ShippingConfigModal } from "@/components/tools/modals/shipping-config-modal";
import { ZipProgressIndicator } from "@/components/tools/widgets/zip-progress-indicator";
import { getPackCodeForCategory } from "@/lib/pack-codes-store";

// Import Tabs
import { EditorTab } from "@/components/tools/tabs/editor-tab";
import { ProductsTab } from "@/components/tools/tabs/products-tab";
import { CategoriesTab } from "@/components/tools/tabs/categories-tab";
import { LicensesTab } from "@/components/tools/tabs/licenses-tab";
import { InvoicesTab } from "@/components/tools/tabs/invoices-tab";
import { CustomersTab } from "@/components/tools/tabs/customers-tab";
import { AiTab } from "@/components/tools/tabs/ai-tab";
import { InventoryTab } from "@/components/tools/tabs/inventory-tab";

export default function ToolsPage() {
  // 1. Quản lý xác thực bảo mật tác giả Poly Cards
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // 2. Chế độ tạo mã QR theo thẻ WebAR chính thức polycards.vn
  const [slug, setSlug] = useState<string>("");
  const [directAr, setDirectAr] = useState<boolean>(true);
  const [includeLicense, setIncludeLicense] = useState<boolean>(false);
  const [licenseCode, setLicenseCode] = useState<string>("");

  // 3. Tùy chỉnh màu sắc & Logo mã QR
  const [qrColor, setQrColor] = useState<string>("#0F172A");
  const [includeLogo, setIncludeLogo] = useState<boolean>(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvgString, setQrSvgString] = useState<string>("");
  const [isGeneratingQr, setIsGeneratingQr] = useState<boolean>(false);
  const [qrGeneratedCount, setQrGeneratedCount] = useState<number>(1);

  // 4. Trạng thái Thẻ Mẫu & Các Lớp Layer (Photoshop Style)
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");
  const [cardImageSrc, setCardImageSrc] = useState<string>("");
  const [isBackgroundVisible, setIsBackgroundVisible] = useState<boolean>(true);
  const [stickerLayer, setStickerLayer] = useState<{
    id: string;
    name: string;
    src: string;
    isVisible: boolean;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [cardDimensions, setCardDimensions] = useState<{ width: number; height: number }>({
    width: 709,
    height: 1024,
  });
  const [cardFileName, setCardFileName] = useState<string>("Chưa nạp phôi thẻ");
  const [isDraggingOverFile, setIsDraggingOverFile] = useState(false);
  const [rawImageUrl, setRawImageUrl] = useState<string>("");
  const [rawImageBlob, setRawImageBlob] = useState<Blob | null>(null);

  // 5. Tọa độ & Kích thước QR trên Thẻ (% chuẩn xác theo ô vàng thực tế: Cỡ 22.8%, X: 4.1%, Y: 74.2%)
  const [qrPos, setQrPos] = useState<QrPosition>({
    x: 4.1,
    y: 74.2,
    size: 22.8,
  });
  const [isQrOverlayEnabled, setIsQrOverlayEnabled] = useState<boolean>(true);

  // 6. Tương tác Canvas (Kéo thả di chuyển, Kéo góc đổi kích thước 1:1, Phím Alt)
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const cardElementRef = useRef<HTMLDivElement>(null);
  const [isDraggingQr, setIsDraggingQr] = useState<boolean>(false);
  const [resizingHandle, setResizingHandle] = useState<string | null>(null);
  const [isAltKeyPressed, setIsAltKeyPressed] = useState<boolean>(false);
  const interactionStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    initialQrX: number;
    initialQrY: number;
    initialQrSize: number;
    cardRenderWidth: number;
    cardRenderHeight: number;
  }>({
    pointerX: 0,
    pointerY: 0,
    initialQrX: 0,
    initialQrY: 0,
    initialQrSize: 0,
    cardRenderWidth: 1,
    cardRenderHeight: 1,
  });

  // 7. Trạng thái xuất file & Feedback
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [copiedImage, setCopiedImage] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isPreviewFinal, setIsPreviewFinal] = useState<boolean>(false);

  // 8. Cấu hình Sinh Mã Bản Quyền Cho Bộ Thẻ (In Xưởng / Tem Dán)
  const [selectedPackForCard, setSelectedPackForCard] = useState<string>("POLY30-DONGVAT");
  const [packGeneratedCode, setPackGeneratedCode] = useState<string>("");
  const [copiedPackCode, setCopiedPackCode] = useState<boolean>(false);

  // 9. Toast Notification System
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const showToast = useCallback((message: string, type: "success" | "error" | "warning" | "info" = "info") => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 10. Modal Xác Nhận Tùy Biến
  const [confirmDialog, setConfirmDialog] = useState<ConfirmState | null>(null);
  const requestConfirm = useCallback((options: ConfirmState) => {
    setConfirmDialog(options);
  }, []);

  // 11. Quản lý Danh Mục Sản Phẩm (Categories)
  const [categoriesList, setCategoriesList] = useState<ProductCategory[]>([]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState<string>("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState<string>("");
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
    iconName: "Layers",
  });

  // 12. Modal "Lưu / Cập Nhật Thẻ Vào #products Trang Chủ"
  const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false);
  const [productForm, setProductForm] = useState<ProductFormData>({
    nameEn: "Jump",
    nameVi: "Nhảy Vui Nhộn",
    nameZh: "跳",
    ipa: "/dʒʌmp/",
    pinyinZh: "tiào",
    enableEnVi: true,
    enableZhVi: false,
    category: "Hành Động",
    packCode: "POLY30-HANHDONG",
    price: 219000,
    originalPrice: 300000,
    badge: "Mới ra mắt",
    showOnHome: false,
    description: "Thẻ học thông minh phát triển kỹ năng vận động và phản xạ thể chất cho trẻ.",
    useCompositeCardImage: true,
    modelPresetId: "polycards",
    modelUrl: "/models/polycards.glb",
    iosModelUrl: "/models/polycards.usdz",
    targetUrl: "",
    audioUrl: "",
    audioUrlEn: "",
    audioUrlZh: "",
    audioEnUrl: "",
    audioViUrl: "",
    audioZhUrl: "",
  });
  const [isPublishingProduct, setIsPublishingProduct] = useState<boolean>(false);

  // 13. Tabs phân hệ Studio
  const [activeStudioTab, setActiveStudioTab] = useState<StudioTab>("editor");
  const isTabInitializedRef = useRef<boolean>(false);

  // 14. Hàng Đợi Xuất File In Ấn (Print Queue) & Đóng gói ZIP
  const [printQueue, setPrintQueue] = useState<PrintQueueItem[]>([]);
  const [zipFileName, setZipFileName] = useState<string>("bo-the-polycards-in-an");
  const [isAddingToQueue, setIsAddingToQueue] = useState<boolean>(false);
  const [isGeneratingZip, setIsGeneratingZip] = useState<boolean>(false);
  const [isQueueExpanded, setIsQueueExpanded] = useState<boolean>(true);
  const cancelZipExportRef = useRef<boolean>(false);
  const [zipProgress, setZipProgress] = useState<ZipExportProgressState>({
    isOpen: false,
    isActive: false,
    current: 0,
    total: 0,
    percent: 0,
    currentCardName: "",
    zipFileName: "",
    isCompressing: false,
    isCompleted: false,
    isCancelled: false,
    items: [],
  });

  // 15. Quản lý Thẻ Bài Sản Phẩm (CRUD Products Studio)
  const [productsList, setProductsList] = useState<Animal[]>(() => {
    try {
      return getMergedProducts();
    } catch {
      return [];
    }
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [filterCardCategory, setFilterCardCategory] = useState<string>("all");

  // 16. Modal Chỉnh Sửa Thông Tin Thẻ Bài
  const [editingProduct, setEditingProduct] = useState<Animal | null>(null);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState<boolean>(false);
  const [editProductForm, setEditProductForm] = useState<EditProductFormData>({
    nameVi: "",
    nameEn: "",
    nameZh: "",
    ipa: "",
    pinyinZh: "",
    enableEnVi: true,
    enableZhVi: false,
    category: "Động Vật",
    packCode: "",
    price: 219000,
    originalPrice: 300000,
    badge: "Mới ra mắt",
    showOnHome: false,
    description: "",
    imageUrl: "",
    modelUrl: "/models/polycards.glb",
    iosModelUrl: "/models/polycards.usdz",
    targetUrl: "",
    audioUrl: "",
    audioUrlEn: "",
    audioUrlZh: "",
    audioEnUrl: "",
    audioViUrl: "",
    audioZhUrl: "",
  });
  const [isSavingEditProduct, setIsSavingEditProduct] = useState<boolean>(false);

  // 17. Cấu hình Khối Combo Lớn trên Trang Chủ (#products)
  const [featuredCombo, setFeaturedCombo] = useState<CardComboPack>(DEFAULT_FEATURED_COMBO);
  const [isComboModalOpen, setIsComboModalOpen] = useState<boolean>(false);
  const [isComboRulesModalOpen, setIsComboRulesModalOpen] = useState<boolean>(false);
  const [isShippingModalOpen, setIsShippingModalOpen] = useState<boolean>(false);
  const [isSavingCombo, setIsSavingCombo] = useState<boolean>(false);

  useEffect(() => {
    const loadCombo = async () => {
      setFeaturedCombo(getFeaturedCombo());
      try {
        const res = await fetch("/api/featured-combo");
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            setFeaturedCombo(json.data);
          }
        }
      } catch {}
    };
    loadCombo();
    window.addEventListener(COMBO_UPDATED_EVENT, loadCombo);
    return () => {
      window.removeEventListener(COMBO_UPDATED_EVENT, loadCombo);
    };
  }, []);

  const handleSaveFeaturedCombo = async (updatedCombo: CardComboPack) => {
    try {
      setIsSavingCombo(true);
      await fetch("/api/featured-combo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCombo),
      });
      saveFeaturedComboLocal(updatedCombo);
      setFeaturedCombo(updatedCombo);
      setIsComboModalOpen(false);
      showToast("Đã cập nhật Khối Combo Lớn tại Trang Chủ (#products) thành công!", "success");
    } catch (err: any) {
      showToast(`Lỗi lưu Khối Combo: ${err.message}`, "error");
    } finally {
      setIsSavingCombo(false);
    }
  };

  // Tải danh mục sản phẩm từ API MongoDB (hoặc fallback store)
  useEffect(() => {
    const loadCategories = async () => {
      setCategoriesList(getProductCategories());
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            setCategoriesList(json.data);
          }
        }
      } catch {}
    };
    loadCategories();
    window.addEventListener(CATEGORIES_UPDATED_EVENT, loadCategories);
    return () => {
      window.removeEventListener(CATEGORIES_UPDATED_EVENT, loadCategories);
    };
  }, []);

  // Tải danh sách sản phẩm từ API (hoặc fallback store) — Hỗ trợ chế độ silent không làm nháy/reload danh sách
  const loadStudioProducts = useCallback(async (silent = false) => {
    try {
      if (!silent && productsList.length === 0) {
        setIsLoadingProducts(true);
      }
      const res = await fetch("/api/products");
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setProductsList(json.data);
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("poly_custom_products", JSON.stringify(json.data));
            } catch {}
          }
          return;
        }
      }
    } catch (e) {
      console.warn("Fallback getMergedProducts:", e);
    } finally {
      setIsLoadingProducts(false);
    }
    setProductsList(getMergedProducts());
  }, [productsList.length]);

  useEffect(() => {
    loadStudioProducts(false);
    const handleUpdate = () => loadStudioProducts(true);
    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
    };
  }, [loadStudioProducts]);

  // Khôi phục tab khi tải lại trang (Ưu tiên từ URL searchParams ?tab=..., sau đó đến localStorage)
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const urlTab = params.get("tab") as StudioTab;
        const validTabs: StudioTab[] = ["editor", "products", "categories", "licenses", "invoices", "customers", "inventory", "ai-chat"];
        let targetTab: StudioTab | null = null;

        if (urlTab && validTabs.includes(urlTab)) {
          targetTab = urlTab;
        } else {
          const savedTab = localStorage.getItem("poly_studio_active_tab") as StudioTab;
          if (savedTab && validTabs.includes(savedTab)) {
            targetTab = savedTab;
          }
        }

        if (targetTab) {
          setActiveStudioTab(targetTab);
          if (targetTab === "products") {
            loadStudioProducts(true);
          }
        }
      }
    } catch {} finally {
      isTabInitializedRef.current = true;
    }
  }, [loadStudioProducts]);

  // Đồng bộ tab đang chọn vào URL query và localStorage để khi F5 / reload không bị mất trạng thái
  useEffect(() => {
    if (!isTabInitializedRef.current) return;
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("poly_studio_active_tab", activeStudioTab);
        const url = new URL(window.location.href);
        if (url.searchParams.get("tab") !== activeStudioTab) {
          url.searchParams.set("tab", activeStudioTab);
          window.history.replaceState(null, "", url.toString());
        }
      }
    } catch {}
  }, [activeStudioTab]);

  // Lắng nghe nút Back / Forward trên trình duyệt để chuyển tab tương ứng
  useEffect(() => {
    const handlePopState = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlTab = params.get("tab") as StudioTab;
        const validTabs: StudioTab[] = ["editor", "products", "categories", "licenses", "invoices", "customers", "inventory", "ai-chat"];
        if (urlTab && validTabs.includes(urlTab)) {
          setActiveStudioTab(urlTab);
        }
      } catch {}
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Nhận diện session bảo mật & đồng bộ Cookie
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("polycards_tools_auth");
      if (saved === "true") {
        fetch("/api/tools/auth")
          .then((r) => r.json())
          .then((data) => {
            if (data?.authenticated) {
              setIsAuthenticated(true);
            } else {
              setIsAuthenticated(false);
              sessionStorage.removeItem("polycards_tools_auth");
            }
          })
          .catch(() => {
            setIsAuthenticated(true);
          });
      }
    }
  }, []);

  // Lắng nghe phím Alt
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Alt") setIsAltKeyPressed(true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") setIsAltKeyPressed(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Tính toán URL đích khi quét mã QR chuẩn domain https://polycards.vn
  const computedTargetUrl = useCallback(() => {
    const cleanSlug = slug.trim().toLowerCase();
    if (!cleanSlug) return "";

    const baseUrl = "https://polycards.vn";
    let url = `${baseUrl}/ar/${cleanSlug}`;
    const params = new URLSearchParams();
    if (directAr) {
      params.set("ar", "1");
    }
    if (productForm.enableEnVi && !productForm.enableZhVi) {
      params.set("lang", "en-vi");
    } else if (!productForm.enableEnVi && productForm.enableZhVi) {
      params.set("lang", "zh-vi");
    }
    const categoryPackCode = getPackCodeForCategory(productForm.category);
    const effectiveCode =
      (includeLicense && licenseCode.trim()) ||
      productForm.packCode?.trim() ||
      categoryPackCode ||
      "";
    if (effectiveCode) {
      params.set("code", effectiveCode);
    }
    const queryString = params.toString();
    return queryString ? `${url}?${queryString}` : url;
  }, [
    slug,
    directAr,
    productForm.enableEnVi,
    productForm.enableZhVi,
    productForm.packCode,
    includeLicense,
    licenseCode,
  ]);

  const targetUrl = computedTargetUrl();

  // Tạo ảnh mã QR có độ phân giải cao kết hợp logo tròn thương hiệu Poly Cards
  const handleGenerateQr = useCallback(async () => {
    if (!targetUrl) return;
    try {
      setIsGeneratingQr(true);

      const svg = await QRCode.toString(targetUrl, {
        type: "svg",
        errorCorrectionLevel: "H",
        margin: 1,
        color: {
          dark: qrColor,
          light: "#FFFFFF",
        },
      });
      setQrSvgString(svg);

      const rawDataUrl = await QRCode.toDataURL(targetUrl, {
        errorCorrectionLevel: "H",
        margin: 1,
        width: 1024,
        color: {
          dark: qrColor,
          light: "#FFFFFF",
        },
      });

      if (includeLogo && typeof window !== "undefined") {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const qrImg = new window.Image();
          qrImg.crossOrigin = "anonymous";
          qrImg.onload = () => {
            ctx.drawImage(qrImg, 0, 0, 1024, 1024);

            const badgeSize = 1024 * 0.22;
            const center = 1024 / 2;

            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(center, center, badgeSize / 2 + 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.lineWidth = 6;
            ctx.strokeStyle = qrColor;
            ctx.stroke();

            const logo = new window.Image();
            logo.crossOrigin = "anonymous";
            logo.onload = () => {
              const innerSize = badgeSize * 0.8;
              ctx.drawImage(
                logo,
                center - innerSize / 2,
                center - innerSize / 2,
                innerSize,
                innerSize
              );
              setQrDataUrl(canvas.toDataURL("image/png"));
              setIsGeneratingQr(false);
              setQrGeneratedCount((prev) => prev + 1);
            };
            logo.onerror = () => {
              setQrDataUrl(rawDataUrl);
              setIsGeneratingQr(false);
              setQrGeneratedCount((prev) => prev + 1);
            };
            logo.src = "/images/icons/logo.png";
          };
          qrImg.src = rawDataUrl;
          return;
        }
      }

      setQrDataUrl(rawDataUrl);
      setQrGeneratedCount((prev) => prev + 1);
    } catch (err) {
      console.error("QR Generation Error:", err);
    } finally {
      setIsGeneratingQr(false);
    }
  }, [targetUrl, qrColor, includeLogo]);

  useEffect(() => {
    handleGenerateQr();
  }, [handleGenerateQr]);

  // Sinh mã bản quyền tự động theo bộ
  const handleGeneratePackCodeForCard = async () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newCode = `${selectedPackForCard}-${randomNum}`;

    let packSampleSlug = "lion";
    if (selectedPackForCard === "POLY30-HANHDONG") packSampleSlug = "jump";
    else if (selectedPackForCard === "POLY30-XECO") packSampleSlug = "car";
    else if (selectedPackForCard === "POLY30-HOAQUA") packSampleSlug = "apple";

    setSlug(packSampleSlug);
    setLicenseCode(newCode);
    setIncludeLicense(true);
    setDirectAr(true);
    setPackGeneratedCode(newCode);
    setQrPos({ x: 4.1, y: 74.2, size: 22.8 });

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCode,
          customerType: "TRUCTIEP",
          customerName: `Bộ Thẻ ${selectedPackForCard} (In Xưởng)`,
          packCode: selectedPackForCard,
          packTitle: `Bộ 30 Thẻ AR ${selectedPackForCard}`,
          allowedCategorySlug: selectedPackForCard.toLowerCase().replace("poly30-", ""),
          creditAmount: 249000,
          debitAmount: 249000,
          remainingAmount: 0,
          paymentMethod: "TIEN_MAT",
          status: "PAID",
          directUrl: `https://polycards.vn/ar/${packSampleSlug}?ar=1&code=${newCode}`,
          note: `Mã bản quyền sinh tự động trong Studio Chế Bản Thẻ & QR`,
        }),
      });
    } catch (e) {
      console.warn("Lưu backend orders:", e);
    }

    showToast(`Đã sinh mã ${newCode} cho ${selectedPackForCard} và nhúng vào mã QR!`, "success");
  };

  const handleCopyPackCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedPackCode(true);
    showToast(`Đã sao chép mã bản quyền: ${code}`, "success");
    setTimeout(() => setCopiedPackCode(false), 2000);
  };

  // Nạp ảnh thẻ mẫu mới từ máy tính (lưu cả phôi sạch để tái sử dụng bền vững)
  const handleLoadImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP).", "warning");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setCardImageSrc(objectUrl);
      setRawImageUrl(objectUrl);

      // Giữ nguyên file phôi gốc nguyên bản (100% độ nét, không nén JPEG) để file in ấn luôn sắc nét
      setRawImageBlob(file);

      setCardDimensions({
        width: img.naturalWidth || 709,
        height: img.naturalHeight || 1024,
      });
      setCardFileName(file.name);
      setSelectedPresetId("custom-upload");
      setIsQrOverlayEnabled(true);

      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      const cleanSlug = nameWithoutExt.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/^-+|-+$/g, "");
      if (cleanSlug && cleanSlug.length >= 2) {
        setSlug(cleanSlug);
      }
    };
    img.src = objectUrl;
  };

  // Nạp ảnh phôi sạch (chưa có QR) mới cho thẻ bài đang chế bản
  const handleLoadCleanTemplate = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP).", "warning");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setCardImageSrc(objectUrl);
      setRawImageUrl(objectUrl);

      // Giữ nguyên file phôi gốc nguyên bản (100% độ nét, không nén JPEG) để file in ấn luôn sắc nét
      setRawImageBlob(file);

      setCardDimensions({
        width: img.naturalWidth || 709,
        height: img.naturalHeight || 1024,
      });
      setCardFileName(file.name);
      setIsQrOverlayEnabled(true);
      setQrPos({ x: 4.1, y: 74.2, size: 22.8 });
      showToast(
        "Đã nạp ảnh phôi sạch mới thành công! Mã QR giờ đây đã nổi bên trên, bạn có thể tự do căn chỉnh lại sắc nét.",
        "success"
      );
    };
    img.src = objectUrl;
  };

  // Khôi phục lại ảnh ban đầu của thẻ bài từ hệ thống
  const handleRestoreOriginalCardImage = () => {
    const existing =
      productsList.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ||
      getMergedProducts().find((p) => p.slug.toLowerCase() === slug.toLowerCase());

    const origImg =
      existing?.rawImageUrl ||
      existing?.posterUrl ||
      (Array.isArray(existing?.images) && existing.images[0]) ||
      `/images/cards/${slug}-template.jpg`;

    setCardImageSrc(origImg);
    setRawImageUrl(existing?.rawImageUrl || "");
    setRawImageBlob(null);

    const isAlreadyHasQr = origImg.includes("-card.") || !origImg.includes("-template.");
    setIsQrOverlayEnabled(!isAlreadyHasQr);

    if (existing?.qrPosition && typeof existing.qrPosition.x === "number") {
      setQrPos({
        x: existing.qrPosition.x,
        y: existing.qrPosition.y,
        size: existing.qrPosition.size,
      });
    } else {
      setQrPos({ x: 4.1, y: 74.2, size: 22.8 });
    }

    showToast("Đã khôi phục lại ảnh nguyên bản của thẻ bài!", "info");
  };

  const handleAutoSnap = () => {
    setQrPos({ x: 4.1, y: 74.2, size: 22.8 });
  };

  const handleResetQrToStandard = () => {
    setQrPos({ x: 4.1, y: 74.2, size: 22.8 });
    showToast("Đã căn mã QR vào vị trí ô vàng tiêu chuẩn (Cỡ: 22.8%, X: 4.1%, Y: 74.2%).", "info");
  };

  const handleToggleQrOverlay = () => {
    setIsQrOverlayEnabled((prev) => !prev);
    showToast(
      !isQrOverlayEnabled
        ? "Đã bật lớp ghép mã QR lên thẻ."
        : "Đã tắt lớp ghép mã QR (phù hợp thẻ đã in sẵn QR).",
      "info"
    );
  };

  // Quản lý các lớp Layer (Photoshop Style)
  const isDraggingStickerRef = useRef<boolean>(false);
  const dragStickerStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
  }>({ pointerX: 0, pointerY: 0, origX: 0, origY: 0 });

  const handlePointerDownSticker = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (!stickerLayer) return;
    isDraggingStickerRef.current = true;
    dragStickerStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: stickerLayer.x,
      origY: stickerLayer.y,
    };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handleAddSpeechBubbleSticker = () => {
    setStickerLayer({
      id: `sticker-bubble-${Date.now()}`,
      name: "Khung Thoại Comic",
      src: "/images/stickers/speech-bubble.png",
      isVisible: true,
      x: 32,
      y: 18,
      width: 40,
      height: 28,
    });
    showToast("Đã chèn Khung Thoại lên thẻ! Bạn có thể kéo thả để di chuyển vị trí.", "success");
  };

  const handleToggleSticker = () => {
    setStickerLayer((prev) => (prev ? { ...prev, isVisible: !prev.isVisible } : null));
  };

  const handleRemoveSticker = () => {
    setStickerLayer(null);
    showToast("Đã xóa lớp Sticker khỏi thẻ.", "info");
  };

  const handleToggleBackground = () => {
    setIsBackgroundVisible((prev) => !prev);
  };

  const handleRemoveBackground = () => {
    setCardImageSrc("");
    setRawImageUrl("");
    setRawImageBlob(null);
    setCardFileName("Chưa nạp phôi thẻ");
    showToast("Đã gỡ phôi thẻ bài khỏi Canvas.", "info");
  };

  // Pointer events trên Canvas
  const handleQrPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (!cardElementRef.current) return;

    const rect = cardElementRef.current.getBoundingClientRect();
    interactionStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      initialQrX: qrPos.x,
      initialQrY: qrPos.y,
      initialQrSize: qrPos.size,
      cardRenderWidth: rect.width,
      cardRenderHeight: rect.height,
    };
    setIsDraggingQr(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleResizePointerDown = (handle: string, e: React.PointerEvent) => {
    e.stopPropagation();
    if (!cardElementRef.current) return;

    const rect = cardElementRef.current.getBoundingClientRect();
    interactionStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      initialQrX: qrPos.x,
      initialQrY: qrPos.y,
      initialQrSize: qrPos.size,
      cardRenderWidth: rect.width,
      cardRenderHeight: rect.height,
    };
    setResizingHandle(handle);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleWorkspacePointerMove = (e: React.PointerEvent) => {
    // Kéo thả lớp Sticker
    if (isDraggingStickerRef.current && stickerLayer && cardElementRef.current) {
      const rect = cardElementRef.current.getBoundingClientRect();
      const deltaPercentX = ((e.clientX - dragStickerStartRef.current.pointerX) / rect.width) * 100;
      const deltaPercentY = ((e.clientY - dragStickerStartRef.current.pointerY) / rect.height) * 100;
      const nextX = Math.max(0, Math.min(100 - stickerLayer.width, dragStickerStartRef.current.origX + deltaPercentX));
      const nextY = Math.max(0, Math.min(100 - stickerLayer.height, dragStickerStartRef.current.origY + deltaPercentY));
      setStickerLayer((prev) =>
        prev
          ? {
              ...prev,
              x: Math.round(nextX * 10) / 10,
              y: Math.round(nextY * 10) / 10,
            }
          : null
      );
      return;
    }

    const {
      pointerX,
      pointerY,
      initialQrX,
      initialQrY,
      initialQrSize,
      cardRenderWidth,
      cardRenderHeight,
    } = interactionStartRef.current;

    if (cardRenderWidth <= 0 || cardRenderHeight <= 0) return;

    const deltaPixelX = e.clientX - pointerX;
    const deltaPixelY = e.clientY - pointerY;

    if (isDraggingQr) {
      const deltaPercentX = (deltaPixelX / cardRenderWidth) * 100;
      const deltaPercentY = (deltaPixelY / cardRenderHeight) * 100;
      const cardAspect = cardDimensions.height / cardDimensions.width;
      const qrHeightPercent = initialQrSize / cardAspect;

      const nextX = Math.max(0, Math.min(100 - initialQrSize, initialQrX + deltaPercentX));
      const nextY = Math.max(0, Math.min(100 - qrHeightPercent, initialQrY + deltaPercentY));

      setQrPos((prev) => ({
        ...prev,
        x: Math.round(nextX * 10) / 10,
        y: Math.round(nextY * 10) / 10,
      }));
      return;
    }

    if (resizingHandle) {
      let deltaPercent = (deltaPixelX / cardRenderWidth) * 100;
      if (resizingHandle === "nw" || resizingHandle === "sw") {
        deltaPercent = -deltaPercent;
      }

      const isAlt = e.altKey || isAltKeyPressed;
      const scaleMultiplier = isAlt ? 2 : 1;

      let nextSize = initialQrSize + deltaPercent * scaleMultiplier;
      nextSize = Math.max(12, Math.min(55, nextSize));

      const sizeDiff = nextSize - initialQrSize;
      const cardAspect = cardDimensions.height / cardDimensions.width;

      let nextX = initialQrX;
      let nextY = initialQrY;

      if (isAlt) {
        nextX = initialQrX - sizeDiff / 2;
        nextY = initialQrY - (sizeDiff / 2) / cardAspect;
      } else {
        if (resizingHandle === "nw") {
          nextX = initialQrX - sizeDiff;
          nextY = initialQrY - sizeDiff / cardAspect;
        } else if (resizingHandle === "ne") {
          nextY = initialQrY - sizeDiff / cardAspect;
        } else if (resizingHandle === "sw") {
          nextX = initialQrX - sizeDiff;
        }
      }

      setQrPos({
        x: Math.max(0, Math.min(100 - nextSize, Math.round(nextX * 10) / 10)),
        y: Math.max(0, Math.min(100 - (nextSize / cardAspect), Math.round(nextY * 10) / 10)),
        size: Math.round(nextSize * 10) / 10,
      });
    }
  };

  const handleWorkspacePointerUp = (e: React.PointerEvent) => {
    setIsDraggingQr(false);
    isDraggingStickerRef.current = false;
    setResizingHandle(null);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Tạo ảnh thẻ thành phẩm full-res (Bảo toàn 100% độ phân giải tự nhiên của ảnh phôi gốc, tuyệt đối không co nén)
  const generateCompositeCanvas = useCallback((): Promise<HTMLCanvasElement> => {
    return new Promise((resolve, reject) => {
      // Helper vẽ các lớp tiếp theo (Sticker & QR) theo đúng kích thước thật của canvas
      const renderOverlaysAndResolve = (
        canvas: HTMLCanvasElement,
        ctx: CanvasRenderingContext2D,
        exportWidth: number,
        exportHeight: number
      ) => {
        const drawQr = () => {
          if (!isQrOverlayEnabled || !qrDataUrl) {
            resolve(canvas);
            return;
          }
          const realQrX = (qrPos.x / 100) * exportWidth;
          const realQrY = (qrPos.y / 100) * exportHeight;
          const realQrSize = (qrPos.size / 100) * exportWidth;

          const qrImg = new window.Image();
          qrImg.crossOrigin = "anonymous";
          qrImg.onload = () => {
            ctx.drawImage(qrImg, realQrX, realQrY, realQrSize, realQrSize);
            resolve(canvas);
          };
          qrImg.onerror = () => reject(new Error("Lỗi nạp ảnh mã QR"));
          qrImg.src = qrDataUrl;
        };

        if (stickerLayer && stickerLayer.isVisible) {
          const stickerImg = new window.Image();
          stickerImg.crossOrigin = "anonymous";
          stickerImg.onload = () => {
            const stX = (stickerLayer.x / 100) * exportWidth;
            const stY = (stickerLayer.y / 100) * exportHeight;
            const stW = (stickerLayer.width / 100) * exportWidth;
            const stH = (stickerLayer.height / 100) * exportWidth;
            ctx.drawImage(stickerImg, stX, stY, stW, stH);
            drawQr();
          };
          stickerImg.onerror = () => {
            drawQr();
          };
          stickerImg.src = stickerLayer.src;
        } else {
          drawQr();
        }
      };

      // 1. Vẽ Lớp Nền Phôi Thẻ (Trích xuất 100% naturalWidth & naturalHeight từ file gốc)
      if (cardImageSrc && isBackgroundVisible) {
        const cardImg = new window.Image();
        cardImg.crossOrigin = "anonymous";
        cardImg.onload = () => {
          // Bắt buộc lấy kích thước thực tự nhiên của file ảnh phôi gốc (tránh bị ép theo state 997x1440)
          const exportWidth = cardImg.naturalWidth > 0 ? cardImg.naturalWidth : (cardDimensions.width || 1063);
          const exportHeight = cardImg.naturalHeight > 0 ? cardImg.naturalHeight : (cardDimensions.height || 1535);

          // Tự động đồng bộ lại state kích thước bàn chế bản nếu phát hiện chênh lệch
          if (cardDimensions.width !== exportWidth || cardDimensions.height !== exportHeight) {
            setCardDimensions({ width: exportWidth, height: exportHeight });
          }

          const canvas = document.createElement("canvas");
          canvas.width = exportWidth;
          canvas.height = exportHeight;
          const ctx = canvas.getContext("2d");

          if (!ctx) {
            reject(new Error("Không thể khởi tạo Canvas 2D"));
            return;
          }

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";

          ctx.drawImage(cardImg, 0, 0, exportWidth, exportHeight);
          renderOverlaysAndResolve(canvas, ctx, exportWidth, exportHeight);
        };
        cardImg.onerror = () => reject(new Error("Lỗi nạp ảnh thẻ bài"));
        // Cloudflare R2 CDN đã cấu hình Access-Control-Allow-Origin: * -> tải trực tiếp 0% băng thông Vercel
        const isR2Url =
          cardImageSrc.includes(".r2.dev") ||
          cardImageSrc.includes(".r2.cloudflarestorage.com");
        const finalSrc =
          !isR2Url &&
          (cardImageSrc.startsWith("http://") || cardImageSrc.startsWith("https://"))
            ? `/api/proxy/image?url=${encodeURIComponent(cardImageSrc)}`
            : cardImageSrc;
        cardImg.src = finalSrc;
      } else {
        const exportWidth = cardDimensions.width || 1063;
        const exportHeight = cardDimensions.height || 1535;

        const canvas = document.createElement("canvas");
        canvas.width = exportWidth;
        canvas.height = exportHeight;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Không thể khởi tạo Canvas 2D"));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        // Nền trắng tinh khôi chuẩn in ấn nếu chưa nạp phôi
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, exportWidth, exportHeight);
        renderOverlaysAndResolve(canvas, ctx, exportWidth, exportHeight);
      }
    });
  }, [cardDimensions, cardImageSrc, isBackgroundVisible, stickerLayer, qrPos, qrDataUrl, isQrOverlayEnabled]);

  // Xuất file in ấn
  const handleExportFullCard = async () => {
    try {
      setIsExporting(true);
      const canvas = await generateCompositeCanvas();
      const link = document.createElement("a");
      link.download = `polycards-${slug || "card"}-ready-to-print.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
      showToast("Đã xuất tệp in ấn hoàn tất thành công!", "success");
    } catch (err: any) {
      showToast(`Lỗi xuất file: ${err.message}`, "error");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.download = `polycards-qr-${slug || "target"}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const handleDownloadQrSvg = () => {
    if (!qrSvgString) return;
    const blob = new Blob([qrSvgString], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `polycards-qr-${slug || "target"}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCardImage = async () => {
    try {
      const canvas = await generateCompositeCanvas();
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedImage(true);
        showToast("Đã sao chép ảnh thẻ vào Clipboard!", "success");
        setTimeout(() => setCopiedImage(false), 2500);
      }, "image/png");
    } catch {
      handleExportFullCard();
    }
  };

  const handlePrint = async () => {
    try {
      const canvas = await generateCompositeCanvas();
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>In Thẻ Poly Cards - ${slug}</title>
              <style>
                @page { size: auto; margin: 0; }
                body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #fff; }
                img { max-width: 95vw; max-height: 95vh; object-fit: contain; }
              </style>
            </head>
            <body>
              <img src="${canvas.toDataURL("image/png")}" />
              <script>window.onload = function() { window.print(); }</script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    } catch (err: any) {
      showToast(`Lỗi chuẩn bị in: ${err.message}`, "error");
    }
  };

  // Print Queue Handlers
  const handleAddToPrintQueue = async () => {
    try {
      setIsAddingToQueue(true);
      const canvas = await generateCompositeCanvas();
      const previewUrl = canvas.toDataURL("image/png", 0.4);

      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error("Không thể chuyển đổi canvas thành tệp ảnh"));
        }, "image/png");
      });

      const nextOrder = printQueue.length + 1;
      const cardTitle = productForm.nameVi || slug || "Thẻ Poly Cards";

      const newItem: PrintQueueItem = {
        id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        orderNumber: nextOrder,
        name: cardTitle,
        slug: slug || "card",
        category: productForm.category || "Động Vật",
        previewUrl,
        blob,
        addedAt: new Date().toLocaleTimeString("vi-VN"),
      };

      setPrintQueue((prev) => [...prev, newItem]);
      setIsQueueExpanded(true);
      showToast(`Đã thêm "${cardTitle}" vào Hàng Đợi In (Xuất: ${nextOrder}.png)`, "success");
    } catch (err: any) {
      showToast(`Lỗi thêm vào hàng đợi: ${err.message}`, "error");
    } finally {
      setIsAddingToQueue(false);
    }
  };

  const handleRemoveQueueItem = (id: string) => {
    setPrintQueue((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      return filtered.map((item, idx) => ({ ...item, orderNumber: idx + 1 }));
    });
    showToast("Đã xóa thẻ khỏi hàng đợi in", "info");
  };

  const handleClearQueue = () => {
    if (printQueue.length === 0) return;
    requestConfirm({
      title: "Làm Rỗng Hàng Đợi In",
      message: `Bạn có chắc muốn xóa toàn bộ ${printQueue.length} thẻ đang chờ trong hàng đợi không?`,
      confirmText: "Xóa Hàng Đợi",
      danger: true,
      onConfirm: () => {
        setPrintQueue([]);
        showToast("Đã xóa toàn bộ thẻ trong hàng đợi in", "info");
      },
    });
  };

  const handleDownloadZip = async () => {
    if (printQueue.length === 0) {
      showToast("Hàng đợi in đang trống! Hãy thêm thẻ vào trước khi tải file .ZIP.", "warning");
      return;
    }

    let rawName = zipFileName.trim() || "bo-the-polycards-in-an";
    if (!rawName.toLowerCase().endsWith(".zip")) {
      rawName += ".zip";
    }

    cancelZipExportRef.current = false;
    setIsGeneratingZip(true);

    const initialItems: ZipExportProgressItem[] = printQueue.map((item, idx) => ({
      slug: item.slug,
      nameVi: item.name,
      category: item.category,
      orderNum: idx + 1,
      status: "done",
    }));

    setZipProgress({
      isOpen: true,
      isActive: true,
      current: printQueue.length,
      total: printQueue.length,
      percent: 90,
      currentCardName: "Đang nén dữ liệu từ hàng đợi in...",
      zipFileName: rawName,
      isCompressing: true,
      isCompleted: false,
      isCancelled: false,
      items: initialItems,
    });

    try {
      const zip = new JSZip();

      const manifestLines: string[] = [
        `============================================================`,
        `POLY CARDS - DANH MỤC THẺ IN ẤN XƯỞNG CHUẨN ĐỘ NÉT CAO (PNG 1:1)`,
        `Tổng số thẻ: ${printQueue.length} thẻ`,
        `Thời gian xuất file: ${new Date().toLocaleString("vi-VN")}`,
        `Quy ước: Thứ tự file 1.png, 2.png, 3.png... tương ứng vị trí trong hàng đợi`,
        `============================================================\n`,
      ];

      printQueue.forEach((item, index) => {
        const orderNumber = index + 1;
        const fileName = `${orderNumber}.png`;
        zip.file(fileName, item.blob);
        manifestLines.push(
          `[${fileName}] ${item.name} | Slug: ${item.slug} | Phân loại: ${item.category} | Thêm lúc: ${item.addedAt}`
        );
      });

      manifestLines.push(`\n------------------------------------------------------------`);
      manifestLines.push(`Poly Cards Studio - Chế bản & In ấn thẻ học thông minh AR 3D.`);
      zip.file("danh-sach-the-in.txt", manifestLines.join("\n"));

      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "STORE",
      });

      const downloadUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = rawName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setZipProgress((prev) => ({
        ...prev,
        isActive: false,
        isCompressing: false,
        isCompleted: true,
        percent: 100,
        currentCardName: `Đã hoàn tất tải gói ZIP (${printQueue.length} thẻ in)!`,
      }));

      showToast(`Đã tải xuống thành công tệp ZIP "${rawName}"!`, "success");
    } catch (err: any) {
      console.error("Lỗi xuất ZIP hàng đợi:", err);
      setZipProgress((prev) => ({
        ...prev,
        isActive: false,
        isCompressing: false,
        isCancelled: true,
      }));
      showToast(`Lỗi tạo file .ZIP: ${err.message}`, "error");
    } finally {
      setIsGeneratingZip(false);
    }
  };

  // Helper render phôi thẻ in kèm mã QR chất lượng cao cho bất kỳ thẻ nào trong hệ thống
  const generateCardCompositeBlob = async (
    card: Animal
  ): Promise<{ blob: Blob; previewUrl: string }> => {
    return new Promise(async (resolve, reject) => {
      try {
        const hasRawTemplate = Boolean(card.rawImageUrl && card.rawImageUrl.trim());
        const rawCardImgSrc =
          card.rawImageUrl ||
          card.posterUrl ||
          (Array.isArray(card.images) && card.images[0]) ||
          `/images/cards/${card.slug}-card.jpg`;

        // Cloudflare R2 CDN đã hỗ trợ CORS 100% -> tải trực tiếp tiết kiệm 100% băng thông Vercel
        const isR2Card =
          rawCardImgSrc.includes(".r2.dev") ||
          rawCardImgSrc.includes(".r2.cloudflarestorage.com");
        const cardImgSrc =
          !isR2Card &&
          (rawCardImgSrc.startsWith("http://") || rawCardImgSrc.startsWith("https://"))
            ? `/api/proxy/image?url=${encodeURIComponent(rawCardImgSrc)}`
            : rawCardImgSrc;

        // Nếu thẻ có ảnh phôi sạch riêng (rawImageUrl) thì bắt buộc phải ghép QR mới
        const isAlreadyComposite =
          !hasRawTemplate &&
          (cardImgSrc.includes("-card.") ||
            cardImgSrc.includes("jump-card") ||
            cardImgSrc.includes("lion-card") ||
            cardImgSrc.includes("walk-card"));

        const effectivePackCode =
          card.packCode && card.packCode.trim() !== ""
            ? card.packCode.trim()
            : card.categorySlug === "hanh-dong" || card.category === "Hành Động"
            ? "POLY30-HANHDONG"
            : card.categorySlug === "dong-vat" || card.category === "Động Vật"
            ? "POLY30-DONGVAT"
            : card.categorySlug === "xe-co" || card.category === "Xe Cộ"
            ? "POLY30-XECO"
            : card.categorySlug === "hoa-qua" || card.category === "Hoa Quả"
            ? "POLY30-HOAQUA"
            : "";

        // Luôn sử dụng domain chính thức cho file in ấn xưởng để điện thoại quét trúng production kèm code
        const baseUrl = "https://polycards.vn";
        const targetWebArUrl = `${baseUrl}/ar/${card.slug}?ar=1${
          effectivePackCode ? `&code=${encodeURIComponent(effectivePackCode)}` : ""
        }`;

        // Sinh mã QR nét cao chứa đúng mã bộ và logo tròn Poly Cards ở trung tâm
        let qrDataUrl = "";
        const rawDataUrl = await QRCode.toDataURL(targetWebArUrl, {
          errorCorrectionLevel: "H",
          margin: 1,
          width: 1024,
          color: { dark: "#000000", light: "#FFFFFF" },
        });

        const qrCanvas = document.createElement("canvas");
        qrCanvas.width = 1024;
        qrCanvas.height = 1024;
        const qrCtx = qrCanvas.getContext("2d");
        if (qrCtx) {
          await new Promise<void>((resQr) => {
            const qrImg = new window.Image();
            qrImg.crossOrigin = "anonymous";
            qrImg.onload = () => {
              qrCtx.drawImage(qrImg, 0, 0, 1024, 1024);
              const badgeSize = 1024 * 0.22;
              const center = 1024 / 2;
              qrCtx.fillStyle = "#FFFFFF";
              qrCtx.beginPath();
              qrCtx.arc(center, center, badgeSize / 2 + 10, 0, Math.PI * 2);
              qrCtx.fill();
              qrCtx.lineWidth = 6;
              qrCtx.strokeStyle = "#F59E0B";
              qrCtx.stroke();

              const logo = new window.Image();
              logo.crossOrigin = "anonymous";
              logo.onload = () => {
                const innerSize = badgeSize * 0.8;
                qrCtx.drawImage(
                  logo,
                  center - innerSize / 2,
                  center - innerSize / 2,
                  innerSize,
                  innerSize
                );
                qrDataUrl = qrCanvas.toDataURL("image/png");
                resQr();
              };
              logo.onerror = () => {
                qrDataUrl = rawDataUrl;
                resQr();
              };
              logo.src = "/images/icons/logo.png";
            };
            qrImg.onerror = () => {
              qrDataUrl = rawDataUrl;
              resQr();
            };
            qrImg.src = rawDataUrl;
          });
        }

        // Tạo canvas hoàn chỉnh
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Không thể khởi tạo Canvas Context");

        const baseImg = new window.Image();
        baseImg.crossOrigin = "anonymous";
        baseImg.onload = () => {
          // Bảo toàn 100% kích thước gốc tự nhiên của phôi thẻ (chuẩn xưởng in Poly Cards 1063 x 1535)
          const width = baseImg.naturalWidth > 0 ? baseImg.naturalWidth : 1063;
          const height = baseImg.naturalHeight > 0 ? baseImg.naturalHeight : 1535;
          canvas.width = width;
          canvas.height = height;

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(baseImg, 0, 0, width, height);

          // Luôn vẽ lớp QR chuẩn xác theo mã bộ vào vị trí chuẩn (mặc định x=4.1%, y=74.2%, size=22.8%)
          if (qrDataUrl) {
            const qrX = card.qrPosition?.x ?? 4.1;
            const qrY = card.qrPosition?.y ?? 74.2;
            const qrSize = card.qrPosition?.size ?? 22.8;

            const realQrX = (qrX / 100) * width;
            const realQrY = (qrY / 100) * height;
            const realQrSize = (qrSize / 100) * width;

            // Tự động che sạch vùng QR cũ trước khi dán mã QR mới độ nét cao
            ctx.fillStyle = "#FFFBEB";
            ctx.fillRect(realQrX - 4, realQrY - 4, realQrSize + 8, realQrSize + 8);

            const qrEl = new window.Image();
            qrEl.crossOrigin = "anonymous";
            qrEl.onload = () => {
              ctx.drawImage(qrEl, realQrX, realQrY, realQrSize, realQrSize);
              finish();
            };
            qrEl.onerror = () => finish();
            qrEl.src = qrDataUrl;
          } else {
            finish();
          }

          function finish() {
            canvas.toBlob(
              (b) => {
                if (b) {
                  resolve({
                    blob: b,
                    previewUrl: canvas.toDataURL("image/png", 0.4),
                  });
                } else {
                  reject(new Error("Không thể tạo Blob từ Canvas"));
                }
              },
              "image/png",
              1.0
            );
          }
        };
        let hasTriedFallback = false;
        baseImg.onerror = () => {
          if (!hasTriedFallback) {
            hasTriedFallback = true;
            // Thử fallback sang ảnh cục bộ dự phòng
            baseImg.src = `/images/cards/${card.slug}-card.jpg`;
            return;
          }
          reject(new Error(`Không thể nạp ảnh của thẻ ${card.nameVi}`));
        };
        baseImg.src = cardImgSrc;
      } catch (err) {
        reject(err);
      }
    });
  };

  // Thêm 1 thẻ từ Kho Thẻ Bài vào Hàng Đợi In
  const handleAddCardToPrintQueue = async (card: Animal) => {
    try {
      showToast(`Đang chuẩn bị phôi in thẻ "${card.nameVi}"...`, "info");
      const { blob, previewUrl } = await generateCardCompositeBlob(card);
      const nextOrder = printQueue.length + 1;
      const newItem: PrintQueueItem = {
        id: `queue-${Date.now()}-${card.slug}`,
        orderNumber: nextOrder,
        name: card.nameVi,
        slug: card.slug,
        category: card.category || "Động Vật",
        previewUrl,
        blob,
        addedAt: new Date().toLocaleTimeString("vi-VN"),
      };
      setPrintQueue((prev) => [...prev, newItem]);
      setIsQueueExpanded(true);
      showToast(
        `Đã thêm "${card.nameVi}" vào Hàng Đợi In (${nextOrder}.png)!`,
        "success"
      );
    } catch (err: any) {
      showToast(`Lỗi thêm thẻ vào hàng đợi: ${err.message}`, "error");
    }
  };

  // Thêm nhiều thẻ từ Kho Thẻ Bài vào Hàng Đợi In
  const handleBatchAddToPrintQueue = async (cards: Animal[]) => {
    if (!cards || cards.length === 0) return;
    try {
      showToast(`Đang nạp ${cards.length} thẻ vào Hàng Đợi In...`, "info");
      const newItems: PrintQueueItem[] = [];
      let currentOrder = printQueue.length;

      for (const card of cards) {
        currentOrder++;
        const { blob, previewUrl } = await generateCardCompositeBlob(card);
        newItems.push({
          id: `queue-${Date.now()}-${card.slug}-${currentOrder}`,
          orderNumber: currentOrder,
          name: card.nameVi,
          slug: card.slug,
          category: card.category || "Động Vật",
          previewUrl,
          blob,
          addedAt: new Date().toLocaleTimeString("vi-VN"),
        });
      }

      setPrintQueue((prev) => [...prev, ...newItems]);
      setIsQueueExpanded(true);
      showToast(
        `Đã thêm thành công ${newItems.length} thẻ vào Hàng Đợi In!`,
        "success"
      );
    } catch (err: any) {
      showToast(`Lỗi thêm hàng loạt: ${err.message}`, "error");
    }
  };

  // Tải trực tiếp file in ấn (PNG kèm QR) cho 1 thẻ bài
  const handleDownloadSingleCardPrint = async (card: Animal) => {
    try {
      showToast(`Đang xuất phôi in thẻ "${card.nameVi}"...`, "info");
      const { blob } = await generateCardCompositeBlob(card);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `polycards-${card.slug}-card-ready-to-print.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast(`Đã xuất ảnh in "${card.nameVi}" (PNG kèm QR) thành công!`, "success");
    } catch (err: any) {
      showToast(`Lỗi xuất ảnh in: ${err.message}`, "error");
    }
  };

  const handleCancelZipExport = () => {
    cancelZipExportRef.current = true;
    setZipProgress((prev) => ({
      ...prev,
      isActive: false,
      isCancelled: true,
      currentCardName: "Đã yêu cầu hủy tiến trình...",
    }));
    showToast("Đang dừng và hủy tiến trình tạo tệp ZIP...", "info");
  };

  const handleCloseZipProgress = () => {
    setZipProgress((prev) => ({ ...prev, isOpen: false }));
  };

  // Tải file .ZIP theo Bộ Thẻ hoặc danh sách thẻ đã chọn (Toàn bộ là PNG kèm QR)
  const handleDownloadZipForCards = async (
    cards: Animal[],
    customZipName?: string
  ) => {
    if (!cards || cards.length === 0) {
      showToast("Không có thẻ bài nào để tạo tệp ZIP!", "warning");
      return;
    }

    let rawName = (customZipName || "bo-the-polycards-in-an").trim();
    if (!rawName.toLowerCase().endsWith(".zip")) {
      rawName += ".zip";
    }

    cancelZipExportRef.current = false;
    setIsGeneratingZip(true);

    const initialItems: ZipExportProgressItem[] = cards.map((c, i) => ({
      slug: c.slug,
      nameVi: c.nameVi,
      nameEn: c.nameEn,
      category: c.category,
      orderNum: i + 1,
      status: "pending",
    }));

    setZipProgress({
      isOpen: true,
      isActive: true,
      current: 0,
      total: cards.length,
      percent: 0,
      currentCardName: cards[0]?.nameVi || "",
      zipFileName: rawName,
      isCompressing: false,
      isCompleted: false,
      isCancelled: false,
      items: initialItems,
    });

    try {
      const zip = new JSZip();

      const manifestLines: string[] = [
        `============================================================`,
        `POLY CARDS - GÓI THẺ BÀI IN ẤN XƯỞNG CHUẨN ĐỘ NÉT CAO (PNG 1:1 KÈM QR)`,
        `Tổng số thẻ: ${cards.length} thẻ`,
        `Thời gian xuất file: ${new Date().toLocaleString("vi-VN")}`,
        `Quy ước: Thứ tự file 01-[slug].png, 02-[slug].png...`,
        `============================================================\n`,
      ];

      const concurrency = 3;
      let completedCount = 0;

      for (let i = 0; i < cards.length; i += concurrency) {
        // Kiểm tra xem người dùng có bấm hủy không
        if (cancelZipExportRef.current) {
          setIsGeneratingZip(false);
          setZipProgress((prev) => ({
            ...prev,
            isActive: false,
            isCancelled: true,
            currentCardName: "Tiến trình đã bị người dùng hủy bỏ.",
          }));
          showToast("Đã dừng và hủy thành công tiến trình tạo tệp ZIP.", "info");
          return;
        }

        const batch = cards.slice(i, i + concurrency);

        // Đánh dấu các thẻ trong batch là processing
        setZipProgress((prev) => ({
          ...prev,
          currentCardName: batch.map((b) => b.nameVi).join(", "),
          items: prev.items.map((item, idx) =>
            idx >= i && idx < i + concurrency ? { ...item, status: "processing" } : item
          ),
        }));

        await Promise.all(
          batch.map(async (card, batchIdx) => {
            const actualIdx = i + batchIdx;
            const orderNum = String(actualIdx + 1).padStart(2, "0");
            const fileName = `${orderNum}-${card.slug}.png`;

            try {
              const { blob } = await generateCardCompositeBlob(card);
              zip.file(fileName, blob);

              const effectivePackCode =
                card.packCode && card.packCode.trim() !== ""
                  ? card.packCode.trim()
                  : getPackCodeForCategory(card.categorySlug || card.category);

              manifestLines.push(
                `[${fileName}] ${card.nameVi} (${card.nameEn}) | Mã Bộ: ${
                  effectivePackCode || "Chưa có"
                } | Danh mục: ${card.category} | WebAR: /ar/${card.slug}?ar=1${
                  effectivePackCode ? `&code=${effectivePackCode}` : ""
                }`
              );

              completedCount++;
              setZipProgress((prev) => ({
                ...prev,
                current: completedCount,
                percent: Math.round((completedCount / cards.length) * 100),
                items: prev.items.map((item, idx) =>
                  idx === actualIdx ? { ...item, status: "done" } : item
                ),
              }));
            } catch (cardErr: any) {
              console.warn(`Lỗi tạo phôi in cho ${card.nameVi}:`, cardErr);
              completedCount++;
              setZipProgress((prev) => ({
                ...prev,
                current: completedCount,
                percent: Math.round((completedCount / cards.length) * 100),
                items: prev.items.map((item, idx) =>
                  idx === actualIdx ? { ...item, status: "error" } : item
                ),
              }));
            }
          })
        );
      }

      // Kiểm tra lại trước khi tiến hành nén file
      if (cancelZipExportRef.current) {
        setIsGeneratingZip(false);
        setZipProgress((prev) => ({
          ...prev,
          isActive: false,
          isCancelled: true,
        }));
        showToast("Đã hủy tiến trình tạo tệp ZIP.", "info");
        return;
      }

      setZipProgress((prev) => ({
        ...prev,
        isCompressing: true,
        currentCardName: "Đang đóng gói file .ZIP...",
      }));

      manifestLines.push(
        `\n------------------------------------------------------------`
      );
      manifestLines.push(
        `Poly Cards Studio - Chế bản & In ấn thẻ học thông minh AR 3D.`
      );
      zip.file("danh-sach-the-in.txt", manifestLines.join("\n"));

      // Tối ưu tốc độ: PNG đã được nén sẵn bằng Deflate nội tại nên dùng STORE để đóng gói tức thì không tốn CPU
      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "STORE",
      });

      const downloadUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = rawName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setZipProgress((prev) => ({
        ...prev,
        isActive: false,
        isCompressing: false,
        isCompleted: true,
        percent: 100,
        current: cards.length,
        currentCardName: `Đã hoàn tất xuất ${cards.length} thẻ in!`,
      }));

      showToast(
        `Đã xuất và tải xuống thành công tệp ZIP "${rawName}" (${cards.length} thẻ)!`,
        "success"
      );
    } catch (err: any) {
      console.error("Lỗi xuất ZIP:", err);
      setZipProgress((prev) => ({
        ...prev,
        isActive: false,
        isCompressing: false,
        isCancelled: true,
      }));
      showToast(`Lỗi xuất file ZIP: ${err.message}`, "error");
    } finally {
      setIsGeneratingZip(false);
    }
  };

  // CRUD Thẻ Bài Handlers
  const handleDeleteProduct = (product: Animal) => {
    requestConfirm({
      title: "Xác Nhận Xóa Thẻ Bài",
      message: `Bạn có chắc muốn xóa thẻ "${product.nameVi} (${product.nameEn})"? Thao tác này sẽ gỡ thẻ khỏi danh mục #products và /products.`,
      confirmText: "Xóa Thẻ Bài",
      danger: true,
      onConfirm: async () => {
        try {
          await fetch(`/api/products?id=${encodeURIComponent(product.id)}&slug=${encodeURIComponent(product.slug)}`, {
            method: "DELETE",
          });
          deleteCustomProduct(product.id);
          deleteCustomProduct(product.slug);
          setProductsList((prev) =>
            prev.filter((p) => p.id !== product.id && p.slug !== product.slug)
          );
          await loadStudioProducts(true);
          showToast(`Đã xóa thẻ bài "${product.nameVi}" thành công!`, "success");
        } catch (err: any) {
          showToast(`Lỗi xóa thẻ bài: ${err.message}`, "error");
        }
      },
    });
  };

  const handleBatchDeleteProducts = (slugs: string[]) => {
    if (!slugs || slugs.length === 0) return;
    const count = slugs.length;
    requestConfirm({
      title: "Xác Nhận Xóa Hàng Loạt",
      message: `Bạn có chắc chắn muốn xóa ${count} thẻ bài đã chọn khỏi hệ thống? Thao tác này sẽ gỡ hoàn toàn dữ liệu thẻ khỏi MongoDB và không thể hoàn tác.`,
      confirmText: `Xóa Vĩnh Viễn (${count} Thẻ)`,
      danger: true,
      onConfirm: async () => {
        try {
          const res = await fetch("/api/products", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slugs }),
          });
          const json = await res.json();
          if (!res.ok || !json.success) {
            throw new Error(json.message || "Lỗi xóa thẻ hàng loạt");
          }
          slugs.forEach((s) => deleteCustomProduct(s));
          setProductsList((prev) =>
            prev.filter((p) => !slugs.includes(p.slug) && !slugs.includes(p.id))
          );
          await loadStudioProducts(true);
          showToast(`Đã xóa thành công ${count} thẻ bài khỏi hệ thống!`, "success");
        } catch (err: any) {
          showToast(`Lỗi xóa hàng loạt: ${err.message}`, "error");
        }
      },
    });
  };

  const handleToggleShowOnHome = async (product: Animal) => {
    const nextPinned = !product.showOnHome;

    // 1. Optimistic UI: Cập nhật ngay tức thì trên giao diện (0ms, giữ nguyên vị trí cuộn, không tải lại danh sách)
    setProductsList((prev) =>
      prev.map((item) =>
        item.id === product.id || item.slug === product.slug
          ? { ...item, showOnHome: nextPinned }
          : item
      )
    );

    const updatedData: Partial<Animal> & {
      nameEn: string;
      nameVi: string;
      category: string;
      price: number;
    } = {
      ...product,
      nameEn: product.nameEn,
      nameVi: product.nameVi,
      category: product.category || "Động Vật",
      packCode: product.packCode || "",
      price: product.price || 10000,
      showOnHome: nextPinned,
    };

    // 2. Đồng bộ xuống MongoDB qua POST /api/products và cập nhật LocalStorage
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || `HTTP ${res.status}`);
      }
      saveProductToLanding(updatedData);
      try {
        localStorage.removeItem("poly_cached_products_catalog");
      } catch {}
      showToast(
        nextPinned
          ? `Đã ghim thẻ "${product.nameVi}" lên Trang Chủ (#products)!`
          : `Đã gỡ thẻ "${product.nameVi}" khỏi Trang Chủ (#products).`,
        "success"
      );
    } catch (err: any) {
      // Hoàn tác nếu lỗi mạng hoặc chưa xác thực
      setProductsList((prev) =>
        prev.map((item) =>
          item.id === product.id || item.slug === product.slug
            ? { ...item, showOnHome: !nextPinned }
            : item
        )
      );
      showToast(`Không thể lưu trạng thái ghim: ${err.message}`, "error");
    }
  };

  // Làm mới danh sách sản phẩm từ MongoDB Atlas
  const handleRefreshProducts = async () => {
    try {
      showToast("Đang đồng bộ danh sách thẻ bài mới nhất...", "info");
      await loadStudioProducts(false);
      showToast("Đã làm mới danh sách thẻ bài thành công!", "success");
    } catch (err: any) {
      showToast(`Lỗi khi làm mới: ${err.message}`, "error");
    }
  };

  // Tiện ích nhanh: Gán Mã Bộ hàng loạt cho danh sách thẻ bài đã chọn
  const handleBatchAssignPackCode = async (slugs: string[], packCode: string) => {
    if (!slugs || slugs.length === 0) return;
    const cleanPackCode = packCode.trim();

    // 1. Optimistic update local state ngay lập tức (không reload danh sách, zero delay)
    setProductsList((prev) =>
      prev.map((item) =>
        slugs.includes(item.slug) ? { ...item, packCode: cleanPackCode } : item
      )
    );

    // 2. Cập nhật localStorage
    slugs.forEach((slug) => {
      const existing = productsList.find((p) => p.slug === slug);
      if (existing) {
        saveProductToLanding({
          ...existing,
          category: existing.category || "Động Vật",
          packCode: cleanPackCode,
        });
      }
    });

    // 3. Gửi batch update lên MongoDB qua API
    try {
      const itemsToUpdate = slugs.map((slug) => ({ slug, packCode: cleanPackCode }));
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batch: itemsToUpdate }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      showToast(
        cleanPackCode
          ? `Đã gán Mã Bộ "${cleanPackCode}" cho ${slugs.length} thẻ thành công!`
          : `Đã xóa Mã Bộ của ${slugs.length} thẻ thành công!`,
        "success"
      );
    } catch (err: any) {
      console.warn("Lỗi đồng bộ mã bộ lên server:", err);
      showToast(`Đã lưu cục bộ nhưng đồng bộ server bị lỗi: ${err.message}`, "warning");
    }
  };

  // Cập nhật Mã Bộ cho 1 thẻ đơn lẻ (ví dụ từ ProductDetailModal)
  const handleUpdateSinglePackCode = async (card: Animal, newPackCode: string) => {
    await handleBatchAssignPackCode([card.slug], newPackCode);
  };

  // Cập nhật chế độ Song Ngữ (Anh - Việt / Trung - Việt / Cả hai) hàng loạt cho các thẻ đã chọn
  const handleBatchUpdateLanguage = async (
    slugs: string[],
    langMode: "en-vi" | "zh-vi" | "both"
  ) => {
    if (!slugs || slugs.length === 0) return;
    const updateFields = {
      enableEnVi: langMode === "en-vi" || langMode === "both",
      enableZhVi: langMode === "zh-vi" || langMode === "both",
    };

    // 1. Optimistic update local state ngay lập tức
    setProductsList((prev) =>
      prev.map((item) =>
        slugs.includes(item.slug) ? { ...item, ...updateFields } : item
      )
    );

    // 2. Cập nhật localStorage
    slugs.forEach((slug) => {
      const existing = productsList.find((p) => p.slug === slug);
      if (existing) {
        saveProductToLanding({
          ...existing,
          category: existing.category || "Động Vật",
          price: existing.price || 219000,
          ...updateFields,
        });
      }
    });

    // 3. Gửi batch update lên MongoDB qua API
    try {
      const itemsToUpdate = slugs.map((slug) => ({ slug, ...updateFields }));
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batch: itemsToUpdate }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const modeText =
        langMode === "en-vi"
          ? "Anh - Việt (EN-VI)"
          : langMode === "zh-vi"
          ? "Trung - Việt (ZH-VI)"
          : "Cả hai (EN & ZH)";
      showToast(`Đã chuyển ${slugs.length} thẻ sang chế độ "${modeText}" thành công!`, "success");
    } catch (err: any) {
      console.warn("Lỗi đồng bộ song ngữ lên server:", err);
      showToast(`Đã lưu cục bộ nhưng đồng bộ server bị lỗi: ${err.message}`, "warning");
    }
  };

  const handleOpenEditProduct = (product: Animal) => {
    setEditingProduct(product);
    setEditProductForm({
      nameVi: product.nameVi,
      nameEn: product.nameEn,
      nameZh: product.nameZh || "",
      ipa: product.ipa || `/${product.slug}/`,
      pinyinZh: product.pinyinZh || "",
      enableEnVi: product.enableEnVi !== false,
      enableZhVi:
        product.enableZhVi !== undefined
          ? product.enableZhVi
          : Boolean(product.nameZh && product.nameZh.trim()),
      category: product.category || "Động Vật",
      packCode: product.packCode || "",
      price: product.price || 219000,
      originalPrice: product.originalPrice || Math.round((product.price || 219000) * 1.3),
      badge: product.badge !== undefined ? product.badge : "Mới ra mắt",
      showOnHome: Boolean(product.showOnHome),
      description: product.description || "",
      imageUrl: product.posterUrl || (Array.isArray(product.images) && product.images[0]) || "",
      modelUrl: product.modelUrl || "/models/polycards.glb",
      iosModelUrl: product.iosModelUrl || "/models/polycards.usdz",
      targetUrl: product.targetUrl || "",
      audioUrl: product.audioUrl || "",
      audioUrlEn: product.audioUrlEn || product.audioUrl || "",
      audioUrlZh: product.audioUrlZh || "",
      audioEnUrl: product.audios?.en || "",
      audioViUrl: product.audios?.vi || "",
      audioZhUrl: product.audios?.zh || "",
    });
    setIsEditProductModalOpen(true);
  };

  const handleSaveEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      setIsSavingEditProduct(true);
      const updatedData: Partial<Animal> & { nameEn: string; nameVi: string; category: string; price: number } = {
        ...editingProduct,
        nameVi: editProductForm.nameVi.trim(),
        nameEn: editProductForm.nameEn.trim() || editProductForm.nameVi.trim(),
        nameZh: editProductForm.nameZh.trim(),
        ipa: editProductForm.ipa.trim(),
        pinyinZh: editProductForm.pinyinZh.trim(),
        enableEnVi: editProductForm.enableEnVi,
        enableZhVi: editProductForm.enableZhVi,
        category: editProductForm.category.trim(),
        categorySlug:
          categoriesList.find((c) => c.name === editProductForm.category.trim())?.slug ||
          normalizeCategorySlug(editProductForm.category),
        packCode:
          editProductForm.packCode !== undefined
            ? editProductForm.packCode.trim()
            : editingProduct.packCode || "",
        price: Number(editProductForm.price) || 219000,
        originalPrice: Number(editProductForm.originalPrice) || 300000,
        badge: editProductForm.badge.trim(),
        showOnHome: editProductForm.showOnHome,
        description: editProductForm.description.trim(),
        posterUrl: editProductForm.imageUrl.trim() || editingProduct.posterUrl,
        images: editProductForm.imageUrl.trim() ? [editProductForm.imageUrl.trim()] : editingProduct.images,
        modelUrl: editProductForm.modelUrl.trim() || "/models/polycards.glb",
        iosModelUrl: editProductForm.iosModelUrl.trim() || "/models/polycards.usdz",
        targetUrl: editProductForm.targetUrl.trim(),
        audioUrl: editProductForm.audioUrl.trim(),
        audioUrlEn: editProductForm.audioUrlEn?.trim() || editProductForm.audioUrl.trim(),
        audioUrlZh: editProductForm.audioUrlZh?.trim() || "",
        audios: {
          en: editProductForm.audioEnUrl.trim(),
          vi: editProductForm.audioViUrl.trim(),
          zh: editProductForm.audioZhUrl.trim(),
        },
      };

      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });

      saveProductToLanding(updatedData);
      setIsEditProductModalOpen(false);
      setEditingProduct(null);
      await loadStudioProducts(true);
      showToast(`Đã cập nhật thông tin thẻ "${updatedData.nameVi}" thành công!`, "success");
    } catch (err: any) {
      showToast(`Lỗi lưu thông tin thẻ: ${err.message}`, "error");
    } finally {
      setIsSavingEditProduct(false);
    }
  };

  // Helper đối chiếu tên danh mục chuẩn xác với danh sách categoriesList hiện có
  const resolveCanonicalCategoryName = useCallback(
    (rawCategory?: string, rawCategorySlug?: string): string => {
      const allCats = categoriesList.length > 0 ? categoriesList : getProductCategories();
      if (rawCategory) {
        const cleanRaw = rawCategory.trim().toLowerCase();
        const rawSlug = slugify(rawCategory);
        const matched = allCats.find(
          (c) =>
            c.name.trim().toLowerCase() === cleanRaw ||
            c.slug.toLowerCase() === cleanRaw ||
            c.slug.toLowerCase() === rawSlug
        );
        if (matched) return matched.name;
      }
      if (rawCategorySlug) {
        const cleanSlugVal = rawCategorySlug.trim().toLowerCase();
        const matchedBySlug = allCats.find((c) => c.slug.toLowerCase() === cleanSlugVal);
        if (matchedBySlug) return matchedBySlug.name;
      }
      if (rawCategory && rawCategory.trim()) {
        return rawCategory.trim();
      }
      return allCats[0]?.name || "Động Vật";
    },
    [categoriesList]
  );

  const handleLoadCardToCanvas = (product: Animal) => {
    // 1. Ưu tiên nạp ảnh phôi sạch (rawImageUrl) nếu có
    const hasRawTemplate = Boolean(product.rawImageUrl && product.rawImageUrl.trim());
    const rawCardImg = hasRawTemplate
      ? product.rawImageUrl!
      : product.posterUrl ||
        (Array.isArray(product.images) && product.images[0]) ||
        `/images/cards/${product.slug}-template.jpg`;

    const isR2Raw =
      rawCardImg.includes(".r2.dev") ||
      rawCardImg.includes(".r2.cloudflarestorage.com");
    const cardImg =
      !isR2Raw &&
      (rawCardImg.startsWith("http://") || rawCardImg.startsWith("https://"))
        ? `/api/proxy/image?url=${encodeURIComponent(rawCardImg)}`
        : rawCardImg;

    setCardImageSrc(cardImg);
    setRawImageUrl(product.rawImageUrl || "");
    setRawImageBlob(null);
    setSlug(product.slug);
    setCardFileName(`${product.slug}-card.jpg`);

    // Tự động nhận diện và cập nhật kích thước chuẩn tự nhiên (naturalWidth x naturalHeight) của thẻ vừa nạp
    const probeImg = new window.Image();
    probeImg.crossOrigin = "anonymous";
    probeImg.onload = () => {
      if (probeImg.naturalWidth > 0 && probeImg.naturalHeight > 0) {
        setCardDimensions({
          width: probeImg.naturalWidth,
          height: probeImg.naturalHeight,
        });
      }
    };
    probeImg.src = cardImg;

    // 2. Khôi phục tọa độ QR tùy chỉnh của thẻ hoặc vị trí chuẩn
    if (product.qrPosition && typeof product.qrPosition.x === "number") {
      setQrPos({
        x: product.qrPosition.x,
        y: product.qrPosition.y,
        size: product.qrPosition.size,
      });
    } else {
      setQrPos({ x: 4.1, y: 74.2, size: 22.8 });
    }

    const resolvedCategory = resolveCanonicalCategoryName(
      product.category,
      product.categorySlug
    );
    const effectivePackCode =
      product.packCode && product.packCode.trim() !== ""
        ? product.packCode.trim()
        : getPackCodeForCategory(product.categorySlug || resolvedCategory);

    // 3. Đồng bộ Mã Bộ vào licenseCode và QR URL
    setLicenseCode(effectivePackCode);
    setIncludeLicense(true);
    setSelectedPackForCard(effectivePackCode);

    // 4. Nếu có ảnh phôi sạch, BẬT NGAY lớp QR ghép nổi bên trên
    if (hasRawTemplate) {
      setIsQrOverlayEnabled(true);
      showToast(
        `Đã nạp phôi thẻ sạch của "${product.nameVi}". Bạn có thể tự do căn chỉnh lại mã QR nổi bên trên!`,
        "success"
      );
    } else {
      const isAlreadyHasQr = cardImg.includes("-card.") || !cardImg.includes("-template.");
      if (isAlreadyHasQr) {
        setIsQrOverlayEnabled(false);
        showToast(
          `Thẻ "${product.nameVi}" đang dùng ảnh đã in sẵn QR. Nhấn "Thay Phôi Sạch" hoặc "Tẩy QR Cũ" nếu muốn căn chỉnh lại!`,
          "info"
        );
      } else {
        setIsQrOverlayEnabled(true);
        showToast(`Đã nạp phôi thẻ "${product.nameVi}" lên Bàn Chế Bản!`, "success");
      }
    }

    const matchedProductPreset = PRESET_3D_MODELS.find(
      (p) => p.modelUrl === product.modelUrl
    );

    setProductForm({
      nameEn: product.nameEn,
      nameVi: product.nameVi,
      nameZh: product.nameZh || "",
      ipa: product.ipa || `/${product.slug}/`,
      pinyinZh: product.pinyinZh || "",
      enableEnVi: product.enableEnVi !== false,
      enableZhVi:
        product.enableZhVi !== undefined
          ? product.enableZhVi
          : Boolean(product.nameZh && product.nameZh.trim()),
      category: resolvedCategory,
      packCode: effectivePackCode,
      price: product.price || 219000,
      originalPrice: product.originalPrice || Math.round((product.price || 219000) * 1.3),
      badge: product.badge !== undefined ? product.badge : "Mới ra mắt",
      showOnHome: Boolean(product.showOnHome),
      description: product.description || "",
      useCompositeCardImage: true,
      modelPresetId: matchedProductPreset ? matchedProductPreset.id : "custom",
      modelUrl: product.modelUrl || "/models/polycards.glb",
      iosModelUrl: product.iosModelUrl || "/models/polycards.usdz",
      targetUrl: product.targetUrl || "",
      audioUrl: product.audioUrl || "",
      audioUrlEn: product.audioUrlEn || product.audioUrl || "",
      audioUrlZh: product.audioUrlZh || "",
      audioEnUrl: product.audios?.en || "",
      audioViUrl: product.audios?.vi || "",
      audioZhUrl: product.audios?.zh || "",
    });
    setActiveStudioTab("editor");
  };

  const handleOpenPublishModal = () => {
    const cleanSlug = slug.trim().toLowerCase() || "jump";

    // Kiểm tra xem thẻ với slug này đã tồn tại trên hệ thống (chế độ Cập nhật) hay chưa
    const existingProduct =
      productsList.find((p) => p.slug.toLowerCase() === cleanSlug) ||
      getMergedProducts().find((p) => p.slug.toLowerCase() === cleanSlug);

    if (existingProduct) {
      const resolvedCategory = resolveCanonicalCategoryName(
        existingProduct.category,
        existingProduct.categorySlug
      );
      const effectivePackCode =
        existingProduct.packCode && existingProduct.packCode.trim() !== ""
          ? existingProduct.packCode.trim()
          : getPackCodeForCategory(existingProduct.categorySlug || resolvedCategory);
      const matchedPreset = PRESET_3D_MODELS.find(
        (p) => p.modelUrl === existingProduct.modelUrl
      );

      const isCanvasMatchingThisCard =
        slug.toLowerCase() === cleanSlug &&
        cardImageSrc !== "/images/cards/jump-template.jpg";

      setProductForm({
        nameEn: existingProduct.nameEn || cleanSlug.charAt(0).toUpperCase() + cleanSlug.slice(1),
        nameVi: existingProduct.nameVi || existingProduct.nameEn,
        nameZh: existingProduct.nameZh || "",
        ipa: existingProduct.ipa || `/${cleanSlug}/`,
        pinyinZh: existingProduct.pinyinZh || "",
        enableEnVi: existingProduct.enableEnVi !== false,
        enableZhVi:
          existingProduct.enableZhVi !== undefined
            ? existingProduct.enableZhVi
            : Boolean(existingProduct.nameZh && existingProduct.nameZh.trim()),
        category: resolvedCategory,
        packCode: effectivePackCode,
        price: existingProduct.price || 219000,
        originalPrice:
          existingProduct.originalPrice ||
          Math.round((existingProduct.price || 219000) * 1.3),
        badge: existingProduct.badge !== undefined ? existingProduct.badge : "Mới ra mắt",
        showOnHome: Boolean(existingProduct.showOnHome),
        description:
          existingProduct.description ||
          `Thẻ học thông minh tương tác thực tế ảo AR Poly Cards: ${existingProduct.nameVi} (${existingProduct.nameEn}).`,
        useCompositeCardImage: isCanvasMatchingThisCard,
        modelPresetId: matchedPreset ? matchedPreset.id : "custom",
        modelUrl: existingProduct.modelUrl || "/models/polycards.glb",
        iosModelUrl: existingProduct.iosModelUrl || "/models/polycards.usdz",
        targetUrl: existingProduct.targetUrl || `/targets/${cleanSlug}.mind`,
        audioUrl: existingProduct.audioUrl || "",
        audioEnUrl: existingProduct.audios?.en || "",
        audioViUrl: existingProduct.audios?.vi || "",
        audioZhUrl: existingProduct.audios?.zh || "",
      });

      setIsPublishModalOpen(true);
      return;
    }

    // Trường hợp tạo thẻ mới hoàn toàn
    let defaultCat = "Động Vật";
    let defaultEn = cleanSlug.charAt(0).toUpperCase() + cleanSlug.slice(1);
    let defaultVi = defaultEn;
    let defaultZh = "";
    let defaultPinyin = "";

    if (cleanSlug === "jump") {
      defaultCat = "Hành Động";
      defaultVi = "Nhảy (Vui Nhộn)";
      defaultZh = "跳";
      defaultPinyin = "tiào";
    } else if (cleanSlug === "lion") {
      defaultCat = "Động Vật";
      defaultVi = "Sư Tử Vàng";
      defaultZh = "狮子";
      defaultPinyin = "shīzi";
    } else if (cleanSlug === "cat") {
      defaultCat = "Động Vật";
      defaultVi = "Con Mèo Nhỏ";
      defaultZh = "小猫";
      defaultPinyin = "xiǎomāo";
    } else if (cleanSlug === "dog") {
      defaultCat = "Động Vật";
      defaultVi = "Con Chó Con";
      defaultZh = "小狗";
      defaultPinyin = "xiǎogǒu";
    } else if (cleanSlug === "deer") {
      defaultCat = "Động Vật";
      defaultVi = "Hươu Cổ Tích";
      defaultZh = "小鹿";
      defaultPinyin = "xiǎolù";
    } else if (cleanSlug === "elephant") {
      defaultCat = "Động Vật";
      defaultVi = "Chú Voi Con";
      defaultZh = "大象";
      defaultPinyin = "dàxiàng";
    } else if (cleanSlug === "panda") {
      defaultCat = "Động Vật";
      defaultVi = "Gấu Trúc Đáng Yêu";
      defaultZh = "熊猫";
      defaultPinyin = "xióngmāo";
    }

    const resolvedDefaultCat = resolveCanonicalCategoryName(defaultCat);
    const defaultPackCode = getPackCodeForCategory(resolvedDefaultCat);
    const matchedPreset = PRESET_3D_MODELS.find((p) => p.id === cleanSlug);

    // Nếu người dùng đã tải file .glb/.usdz/.mind lên trong phiên hiện tại thì giữ nguyên
    const isCurrentSlugSame = slugify(productForm.nameEn) === cleanSlug;

    setProductForm((prev) => ({
      nameEn: isCurrentSlugSame && prev.nameEn ? prev.nameEn : defaultEn,
      nameVi: isCurrentSlugSame && prev.nameVi ? prev.nameVi : defaultVi,
      nameZh: isCurrentSlugSame && prev.nameZh ? prev.nameZh : defaultZh,
      ipa: `/${cleanSlug}/`,
      pinyinZh: isCurrentSlugSame && prev.pinyinZh ? prev.pinyinZh : defaultPinyin,
      enableEnVi: prev.enableEnVi !== undefined ? prev.enableEnVi : true,
      enableZhVi: prev.enableZhVi !== undefined ? prev.enableZhVi : false,
      category: isCurrentSlugSame && prev.category ? prev.category : resolvedDefaultCat,
      packCode: isCurrentSlugSame && prev.packCode ? prev.packCode : defaultPackCode,
      price: prev.price || 219000,
      originalPrice: prev.originalPrice || 300000,
      badge: prev.badge !== undefined ? prev.badge : "Mới ra mắt",
      showOnHome: prev.showOnHome !== undefined ? prev.showOnHome : false,
      description:
        isCurrentSlugSame && prev.description
          ? prev.description
          : `Thẻ học thông minh tương tác thực tế ảo AR Poly Cards: ${defaultVi} (${defaultEn}).`,
      useCompositeCardImage: true,
      modelPresetId: "polycards",
      modelUrl:
        isCurrentSlugSame && prev.modelUrl
          ? prev.modelUrl
          : "/models/polycards.glb",
      iosModelUrl:
        isCurrentSlugSame && prev.iosModelUrl
          ? prev.iosModelUrl
          : "/models/polycards.usdz",
      targetUrl: isCurrentSlugSame && prev.targetUrl ? prev.targetUrl : "",
      audioUrl: isCurrentSlugSame && prev.audioUrl ? prev.audioUrl : "",
      audioEnUrl: isCurrentSlugSame && prev.audioEnUrl ? prev.audioEnUrl : "",
      audioViUrl: isCurrentSlugSame && prev.audioViUrl ? prev.audioViUrl : "",
      audioZhUrl: isCurrentSlugSame && prev.audioZhUrl ? prev.audioZhUrl : "",
    }));

    setIsPublishModalOpen(true);
  };

  const handleSaveProductToLanding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.nameVi.trim()) {
      showToast("Vui lòng nhập tên tiếng Việt cho thẻ bài.", "warning");
      return;
    }
    if (productForm.enableEnVi && !productForm.nameEn.trim()) {
      showToast("Vui lòng nhập từ vựng Tiếng Anh khi bật chế độ Song Ngữ Anh - Việt.", "warning");
      return;
    }
    if (productForm.enableZhVi && !productForm.nameZh.trim()) {
      showToast("Vui lòng nhập từ vựng Tiếng Trung khi bật chế độ Song Ngữ Trung - Việt.", "warning");
      return;
    }
    if (!productForm.category.trim()) {
      showToast("Vui lòng chọn danh mục cho thẻ bài.", "warning");
      return;
    }

    try {
      setIsPublishingProduct(true);

      // 1. Lưu ảnh phôi sạch nguyên bản (chưa ghép QR) nếu người dùng vừa nạp phôi mới từ máy
      let savedRawImageUrl = rawImageUrl;
      if (rawImageBlob) {
        try {
          const rawFormData = new FormData();
          rawFormData.append("file", rawImageBlob, `${slug}-raw.jpg`);
          rawFormData.append("type", "image");
          rawFormData.append("name", `${slug}-raw`);
          const rawUploadRes = await fetch("/api/tools/upload", {
            method: "POST",
            body: rawFormData,
          });
          if (rawUploadRes.ok) {
            const rawJson = await rawUploadRes.json();
            if (rawJson.success && rawJson.url) {
              savedRawImageUrl = rawJson.url;
              setRawImageUrl(rawJson.url);
            }
          }
        } catch (err) {
          console.warn("Không thể tải ảnh phôi sạch lên GridFS:", err);
        }
      }

      const existingTargetProduct =
        productsList.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ||
        getMergedProducts().find((p) => p.slug.toLowerCase() === slug.toLowerCase());

      let imageToSave =
        existingTargetProduct?.images?.[0] || existingTargetProduct?.posterUrl || cardImageSrc;
      if (productForm.useCompositeCardImage) {
        try {
          const canvas = await generateCompositeCanvas();
          const dataUrl = canvas.toDataURL("image/png");
          imageToSave = dataUrl;

          // Tải ảnh thẻ đã gộp lên Storage với chất lượng sắc nét 100% PNG (không nén mờ JPEG)
          const blob: Blob | null = await new Promise((resolve) =>
            canvas.toBlob((b) => resolve(b), "image/png", 1.0)
          );
          if (blob) {
            const formData = new FormData();
            formData.append("file", blob, `${slug}-card.png`);
            formData.append("type", "image");
            formData.append("name", `${slug}-card`);
            const uploadRes = await fetch("/api/tools/upload", {
              method: "POST",
              body: formData,
            });
            if (uploadRes.ok) {
              const uploadJson = await uploadRes.json();
              if (uploadJson.success && uploadJson.url) {
                imageToSave = uploadJson.url;
              }
            }
          }
        } catch (err) {
          console.warn("Không thể chụp hoặc tải canvas thẻ, dùng ảnh mẫu gốc:", err);
        }
      }

      const selectedCatObj = categoriesList.find((c) => c.name === productForm.category);
      const catSlug = selectedCatObj?.slug || slugify(productForm.category);
      const catId = selectedCatObj?.id || `cat-${catSlug}`;

      const finalNameEn = productForm.nameEn.trim() || productForm.nameVi.trim();
      const customAudios = {
        en: productForm.audioEnUrl.trim(),
        vi: productForm.audioViUrl.trim(),
        zh: productForm.audioZhUrl.trim(),
      };

      let savedProductData: any = null;
      try {
        const apiRes = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug,
            nameEn: finalNameEn,
            nameVi: productForm.nameVi,
            nameZh: productForm.nameZh,
            ipa: productForm.ipa,
            pinyinZh: productForm.pinyinZh,
            enableEnVi: productForm.enableEnVi,
            enableZhVi: productForm.enableZhVi,
            category: productForm.category,
            categorySlug: catSlug,
            categoryId: catId,
            packCode: productForm.packCode ? productForm.packCode.trim() : "",
            price: productForm.price,
            originalPrice: productForm.originalPrice,
            badge: productForm.badge,
            showOnHome: productForm.showOnHome,
            description: productForm.description,
            images: [imageToSave],
            posterUrl: imageToSave,
            rawImageUrl: savedRawImageUrl || "",
            qrPosition: {
              x: qrPos.x,
              y: qrPos.y,
              size: qrPos.size,
            },
            modelUrl: productForm.modelUrl.trim() || "/models/polycards.glb",
            iosModelUrl: productForm.iosModelUrl.trim() || "/models/polycards.usdz",
            targetUrl: productForm.targetUrl.trim(),
            audioUrl: productForm.audioUrl.trim(),
            audioUrlEn: productForm.audioUrlEn?.trim() || productForm.audioUrl.trim(),
            audioUrlZh: productForm.audioUrlZh?.trim() || "",
            audios: customAudios,
          }),
        });
        const apiJson = await apiRes.json();
        if (apiJson.success && apiJson.data) {
          savedProductData = apiJson.data;
        }
      } catch (err) {
        console.warn("Lỗi khi lưu sản phẩm vào MongoDB qua API:", err);
      }

      const cleanImageUrl = savedProductData?.images?.[0] || imageToSave;

      const saved = saveProductToLanding({
        slug,
        nameEn: finalNameEn,
        nameVi: productForm.nameVi,
        nameZh: productForm.nameZh,
        ipa: productForm.ipa,
        pinyinZh: productForm.pinyinZh,
        enableEnVi: productForm.enableEnVi,
        enableZhVi: productForm.enableZhVi,
        category: productForm.category,
        categorySlug: catSlug,
        categoryId: catId,
        packCode: productForm.packCode ? productForm.packCode.trim() : "",
        price: productForm.price,
        originalPrice: productForm.originalPrice,
        badge: productForm.badge,
        showOnHome: productForm.showOnHome,
        description: productForm.description,
        images: [cleanImageUrl],
        posterUrl: cleanImageUrl,
        rawImageUrl: savedRawImageUrl || "",
        qrPosition: {
          x: qrPos.x,
          y: qrPos.y,
          size: qrPos.size,
        },
        modelUrl: productForm.modelUrl.trim() || "/models/polycards.glb",
        iosModelUrl: productForm.iosModelUrl.trim() || "/models/polycards.usdz",
        targetUrl: productForm.targetUrl.trim(),
        audioUrl: productForm.audioUrl.trim(),
        audioUrlEn: productForm.audioUrlEn?.trim() || productForm.audioUrl.trim(),
        audioUrlZh: productForm.audioUrlZh?.trim() || "",
        audios: customAudios,
      });

      await loadStudioProducts(true);
      setIsPublishModalOpen(false);
      showToast(`Đã xuất bản thẻ "${saved.nameVi} (${saved.nameEn})" lên Hệ Thống thành công!`, "success");
    } catch (err: any) {
      console.error("Lỗi xuất bản sản phẩm:", err);
      showToast(`Lỗi xuất bản sản phẩm: ${err.message}`, "error");
    } finally {
      setIsPublishingProduct(false);
    }
  };

  // CRUD Danh Mục Handlers
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;
    try {
      const newCat = addProductCategory({
        name: categoryForm.name,
        description: categoryForm.description,
        iconName: categoryForm.iconName,
      });

      try {
        await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newCat),
        });
      } catch {}

      setCategoryForm({ name: "", description: "", iconName: "Layers" });
      setCategoriesList(getProductCategories());
      setProductForm((prev) => ({ ...prev, category: newCat.name }));
      showToast(`Đã thêm danh mục mới "${newCat.name}"`, "success");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleUpdateCategory = async (id: string, name: string) => {
    if (!name.trim()) return;
    try {
      updateProductCategory(id, { name });
      try {
        await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, name }),
        });
      } catch {}
      setEditingCategoryId(null);
      setEditingCategoryName("");
      setCategoriesList(getProductCategories());
      showToast(`Đã cập nhật danh mục thành "${name}"`, "success");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteCategory = (id: string, name: string) => {
    requestConfirm({
      title: "Xác Nhận Xóa Danh Mục",
      message: `Bạn có chắc chắn muốn xóa danh mục "${name}"? Các sản phẩm trong danh mục này có thể cần được phân loại lại.`,
      confirmText: "Xóa Danh Mục",
      danger: true,
      onConfirm: async () => {
        try {
          await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
            method: "DELETE",
          });
        } catch {}
        deleteProductCategory(id);
        setCategoriesList(getProductCategories());
        showToast(`Đã xóa danh mục "${name}"`, "info");
      },
    });
  };

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError("Vui lòng nhập mã bảo mật của tác giả.");
      return;
    }

    try {
      setIsAuthenticating(true);
      const res = await fetch("/api/tools/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem("polycards_tools_auth", "true");
      } else {
        setAuthError(data.message || "Mã bảo mật không đúng.");
      }
    } catch {
      setAuthError("Không thể kết nối đến máy chủ xác thực.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("polycards_tools_auth");
    setPasscode("");
    fetch("/api/tools/auth", { method: "DELETE" }).catch(() => {});
  };

  // Màn hình khóa PIN nếu chưa đăng nhập
  if (!isAuthenticated) {
    return (
      <AuthModal
        passcode={passcode}
        authError={authError}
        isAuthenticating={isAuthenticating}
        onChangePasscode={setPasscode}
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-white flex flex-col font-sans">
      {/* 1. Header Studio Chuyên Nghiệp (Responsive Mobile 360px+) */}
      <header className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-md border-b border-white/10 px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 text-amber-300 hover:text-amber-200 transition-colors min-w-0"
          >
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-amber-500 flex items-center justify-center text-stone-950 font-black shadow-md shrink-0">
              <QrCode className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black leading-tight flex items-center gap-1.5 truncate">
                <span className="truncate">Poly Cards Studio</span>
                <span className="hidden xs:inline-block text-[9px] sm:text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                  QR MAKER
                </span>
              </div>
              <p className="hidden md:block text-[10px] text-stone-400 truncate">
                Tạo mã QR WebAR &amp; Kéo thả vào thẻ 1:1 chuẩn in ấn xưởng
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/#products"
            target="_blank"
            className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-emerald-300 hover:text-white px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 transition-all hover:bg-emerald-500/25 active:scale-95"
            title="Mở xem trang sản phẩm #products"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xs:inline">#products</span>
          </Link>

          <Link
            href={`/invoices?fromTab=${activeStudioTab}`}
            className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-black text-amber-300 hover:text-stone-950 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-400 border border-amber-500/40 transition-all shadow-sm active:scale-95"
            title="Mở Module Lập Hóa Đơn Bán Hàng & POS chuyên biệt"
          >
            <Receipt className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span><span className="hidden sm:inline">Hóa Đơn </span>POS</span>
          </Link>

          <Link
            href="/ar/cat?ar=1"
            target="_blank"
            className="hidden lg:flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Thử WebAR</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1 text-xs font-bold text-stone-400 hover:text-rose-400 px-2.5 py-1.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
            title="Đăng xuất khỏi Studio"
          >
            <Unlock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Khóa Studio</span>
          </button>
        </div>
      </header>

      {/* THANH ĐIỀU HƯỚNG TABS PHÂN HỆ STUDIO (Vuốt chạm mượt mà chuẩn Mobile Touch) */}
      <div className="relative bg-stone-900/95 border-b border-white/10 shrink-0 z-30">
        <div className="px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none touch-pan-x flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setActiveStudioTab("editor")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "editor"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span>Chế Bản &amp; QR Studio</span>
              {printQueue.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-stone-950 text-amber-300 font-black">
                  {printQueue.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveStudioTab("products");
                loadStudioProducts(true);
              }}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "products"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span>Kho Thẻ Bài</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${activeStudioTab === "products" ? "bg-stone-950 text-amber-300" : "bg-white/10 text-stone-300"}`}>
                {productsList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStudioTab("inventory")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "inventory"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Boxes className="h-4 w-4 shrink-0" />
              <span>Kho Hàng</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black uppercase ${
                activeStudioTab === "inventory" ? "bg-stone-950 text-amber-300" : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              }`}>
                10 Bộ
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStudioTab("categories")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "categories"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Tag className="h-4 w-4 shrink-0" />
              <span>Quản Lý Danh Mục</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${activeStudioTab === "categories" ? "bg-stone-950 text-amber-300" : "bg-white/10 text-stone-300"}`}>
                {categoriesList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStudioTab("licenses")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "licenses"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <KeyRound className="h-4 w-4 shrink-0" />
              <span>Mã Thẻ/Bộ</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStudioTab("invoices")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "invoices"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Receipt className="h-4 w-4 shrink-0" />
              <span>Hóa Đơn</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStudioTab("customers")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "customers"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>Khách Hàng</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStudioTab("ai-chat")}
              className={`py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeStudioTab === "ai-chat"
                  ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                  : "text-stone-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span>Trợ Lý AI</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase ${
                activeStudioTab === "ai-chat" ? "bg-stone-950 text-emerald-400" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              }`}>
                New
              </span>
            </button>

            <Link
              href={`/invoices?fromTab=${activeStudioTab}`}
              className="py-2 px-3 sm:px-3.5 rounded-xl font-black text-xs flex items-center gap-1.5 text-stone-300 hover:text-amber-400 hover:bg-white/5 border border-dashed border-white/15 transition-all whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>Điểm Bán Hàng (POS)</span>
            </Link>
          </div>

          {/* Trạng thái hàng đợi in nhanh */}
          {printQueue.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 px-2.5 py-1.5 rounded-xl">
                <FolderArchive className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Hàng đợi: <strong>{printQueue.length}</strong> thẻ</span>
                <span className="sm:hidden font-mono"><strong>{printQueue.length}</strong></span>
              </span>
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={isGeneratingZip}
                className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 font-black text-xs flex items-center gap-1.5 shadow-md hover:from-amber-300 hover:to-amber-400 active:scale-95 transition-all"
              >
                <Archive className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isGeneratingZip ? "Đang Nén..." : "Tải ZIP Hàng Đợi"}</span>
                <span className="sm:hidden">ZIP</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. TAB 1: BÀN CHẾ BẢN & QR STUDIO (BỐ CỤC 3 PANEL CHUYÊN NGHIỆP) */}
      {activeStudioTab === "editor" && (
        <EditorTab
          qrGeneratedCount={qrGeneratedCount}
          slug={slug}
          directAr={directAr}
          includeLicense={includeLicense}
          licenseCode={licenseCode}
          isGeneratingQr={isGeneratingQr}
          qrDataUrl={qrDataUrl}
          targetUrl={targetUrl}
          copiedUrl={copiedUrl}
          onSetSlug={setSlug}
          onSetDirectAr={setDirectAr}
          onSetIncludeLicense={setIncludeLicense}
          onSetLicenseCode={setLicenseCode}
          onGenerateQr={async () => {
            setIsQrOverlayEnabled(true);
            await handleGenerateQr();
            showToast(
              `Đã cập nhật mã QR (${targetUrl}) và gắn lên thẻ bài!`,
              "success"
            );
          }}
          onDownloadQrPng={handleDownloadQrPng}
          onCopyUrl={() => {
            navigator.clipboard.writeText(targetUrl);
            setCopiedUrl(true);
            showToast("Đã sao chép link quét AR vào Clipboard!", "success");
            setTimeout(() => setCopiedUrl(false), 2000);
          }}
          existingCards={productsList}
          onSelectExistingCard={handleLoadCardToCanvas}
          cardDimensions={cardDimensions}
          cardFileName={cardFileName}
          isDraggingOverFile={isDraggingOverFile}
          onSetIsDraggingOverFile={setIsDraggingOverFile}
          onLoadImageFile={handleLoadImageFile}
          isBackgroundVisible={isBackgroundVisible}
          onToggleBackground={handleToggleBackground}
          onRemoveBackground={handleRemoveBackground}
          stickerLayer={stickerLayer}
          onToggleSticker={handleToggleSticker}
          onRemoveSticker={handleRemoveSticker}
          onAddSpeechBubbleSticker={handleAddSpeechBubbleSticker}
          qrPos={qrPos}
          isQrOverlayEnabled={isQrOverlayEnabled}
          isExporting={isExporting}
          isAddingToQueue={isAddingToQueue}
          copiedImage={copiedImage}
          printQueue={printQueue}
          isQueueExpanded={isQueueExpanded}
          zipFileName={zipFileName}
          isGeneratingZip={isGeneratingZip}
          onSetQrPos={setQrPos}
          onAutoSnap={handleAutoSnap}
          onToggleQrOverlay={handleToggleQrOverlay}
          onDownloadCard={handleExportFullCard}
          onAddToPrintQueue={handleAddToPrintQueue}
          onCopyImage={handleCopyCardImage}
          onPrint={handlePrint}
          onSetIsQueueExpanded={setIsQueueExpanded}
          onSetZipFileName={setZipFileName}
          onRemoveQueueItem={handleRemoveQueueItem}
          onDownloadZip={handleDownloadZip}
          onClearQueue={handleClearQueue}
          onOpenPublishModal={handleOpenPublishModal}
          canvasContainerRef={canvasContainerRef}
          cardElementRef={cardElementRef}
          cardImageSrc={cardImageSrc}
          isPreviewFinal={isPreviewFinal}
          cardHasBakedQr={cardImageSrc.includes("-card.") || (!cardImageSrc.includes("-template.") && !rawImageUrl && !rawImageBlob)}
          onSetIsPreviewFinal={setIsPreviewFinal}
          onPointerDownQr={handleQrPointerDown}
          onResizePointerDown={handleResizePointerDown}
          onWorkspacePointerMove={handleWorkspacePointerMove}
          onWorkspacePointerUp={handleWorkspacePointerUp}
          onUploadCleanTemplate={handleLoadCleanTemplate}
          onRestoreOriginalImage={handleRestoreOriginalCardImage}
          onResetQrToStandard={handleResetQrToStandard}
          onPointerDownSticker={handlePointerDownSticker}
        />
      )}

      {/* 3. TAB 2: KHO THẺ BÀI SẢN PHẨM (CRUD) */}
      {activeStudioTab === "products" && (
        <ProductsTab
          productsList={productsList}
          categoriesList={categoriesList}
          isLoadingProducts={isLoadingProducts}
          onRefreshProducts={handleRefreshProducts}
          onNavigateToEditor={() => setActiveStudioTab("editor")}
          onLoadCardToCanvas={handleLoadCardToCanvas}
          onOpenEditProduct={handleOpenEditProduct}
          onDeleteProduct={handleDeleteProduct}
          onBatchDeleteProducts={handleBatchDeleteProducts}
          onToggleShowOnHome={handleToggleShowOnHome}
          onOpenComboModal={() => setIsComboModalOpen(true)}
          onOpenComboRulesModal={() => setIsComboRulesModalOpen(true)}
          onOpenShippingModal={() => setIsShippingModalOpen(true)}
          onBatchAssignPackCode={handleBatchAssignPackCode}
          onBatchUpdateLanguage={handleBatchUpdateLanguage}
          onUpdatePackCode={handleUpdateSinglePackCode}
          onAddToPrintQueue={handleAddCardToPrintQueue}
          onBatchAddToPrintQueue={handleBatchAddToPrintQueue}
          onDownloadSingleCard={handleDownloadSingleCardPrint}
          onDownloadZipForCards={handleDownloadZipForCards}
          printQueueCount={printQueue.length}
          isGeneratingZip={isGeneratingZip}
        />
      )}

      {/* TAB: QUẢN LÝ KHO THÀNH PHẨM & ĐẶT TRƯỚC (INVENTORY & BACKORDER) */}
      {activeStudioTab === "inventory" && (
        <InventoryTab
          onShowToast={showToast}
          onNavigateToInvoices={() => setActiveStudioTab("invoices")}
        />
      )}

      {/* 4. TAB 3: QUẢN LÝ DANH MỤC THẺ BÀI (CRUD) */}
      {activeStudioTab === "categories" && (
        <CategoriesTab
          categoriesList={categoriesList}
          productsList={productsList}
          categoryForm={categoryForm}
          setCategoryForm={setCategoryForm}
          handleAddCategory={handleAddCategory}
          categorySearchQuery={categorySearchQuery}
          setCategorySearchQuery={setCategorySearchQuery}
          editingCategoryId={editingCategoryId}
          setEditingCategoryId={setEditingCategoryId}
          editingCategoryName={editingCategoryName}
          setEditingCategoryName={setEditingCategoryName}
          handleUpdateCategory={handleUpdateCategory}
          handleDeleteCategory={handleDeleteCategory}
          setFilterCardCategory={setFilterCardCategory}
          setActiveStudioTab={setActiveStudioTab}
        />
      )}

      {/* 5. TAB 4: QUẢN LÝ MÃ THẺ / MÃ BỘ BẢN QUYỀN */}
      {activeStudioTab === "licenses" && (
        <LicensesTab
          productsList={productsList}
          categoriesList={categoriesList}
          onNavigateToPOS={() => {
            window.location.href = "/invoices?fromTab=licenses";
          }}
        />
      )}

      {/* 6. TAB 5: QUẢN LÝ HÓA ĐƠN BÁN HÀNG */}
      {activeStudioTab === "invoices" && (
        <InvoicesTab
          onNavigateToPOS={() => {
            window.location.href = "/invoices?fromTab=invoices";
          }}
          onEditInvoice={(inv) => {
            window.location.href = `/invoices?editId=${encodeURIComponent(inv.id || inv.code)}&fromTab=invoices`;
          }}
        />
      )}

      {/* 7. TAB 6: QUẢN LÝ KHÁCH HÀNG (CRM) */}
      {activeStudioTab === "customers" && (
        <CustomersTab
          onNavigateToPOS={() => {
            window.location.href = "/invoices?fromTab=customers";
          }}
        />
      )}

      {/* 8. TAB 7: CẤU HÌNH TRỢ LÝ AI CHATBOT & SYSTEM PROMPT */}
      {activeStudioTab === "ai-chat" && (
        <AiTab onShowToast={showToast} />
      )}

      {/* 8. CÁC MODAL HỆ THỐNG */}
      <PublishProductModal
        isOpen={isPublishModalOpen}
        slug={slug}
        productForm={productForm}
        categoriesList={categoriesList}
        isPublishing={isPublishingProduct}
        isEditingExistingCard={Boolean(
          slug && productsList.some((p) => p.slug.toLowerCase() === slug.trim().toLowerCase())
        )}
        onClose={() => setIsPublishModalOpen(false)}
        onChangeSlug={setSlug}
        onChangeForm={(data) => setProductForm((prev) => ({ ...prev, ...data }))}
        onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
        onSubmit={handleSaveProductToLanding}
        onShowToast={showToast}
      />

      <EditProductModal
        isOpen={isEditProductModalOpen}
        editingProduct={editingProduct}
        editProductForm={editProductForm}
        categoriesList={categoriesList}
        isSaving={isSavingEditProduct}
        onClose={() => setIsEditProductModalOpen(false)}
        onChangeForm={(data) => setEditProductForm((prev) => ({ ...prev, ...data }))}
        onSubmit={handleSaveEditProduct}
        onShowToast={showToast}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        categoriesList={categoriesList}
        onClose={() => setIsCategoryModalOpen(false)}
        onSaveCategory={(data) => {
          addProductCategory(data);
          setCategoriesList(getProductCategories());
          showToast(`Đã thêm danh mục "${data.name}"`, "success");
        }}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={(cat) => handleDeleteCategory(cat.id, cat.name)}
      />

      <ComboConfigModal
        isOpen={isComboModalOpen}
        comboData={featuredCombo}
        isSaving={isSavingCombo}
        onClose={() => setIsComboModalOpen(false)}
        onSave={handleSaveFeaturedCombo}
        onShowToast={showToast}
      />

      <ComboRulesModal
        isOpen={isComboRulesModalOpen}
        onClose={() => setIsComboRulesModalOpen(false)}
        onShowToast={showToast}
      />

      <ShippingConfigModal
        isOpen={isShippingModalOpen}
        onClose={() => setIsShippingModalOpen(false)}
        onShowToast={showToast}
      />

      <ConfirmModal
        confirmState={confirmDialog}
        onCancel={() => setConfirmDialog(null)}
      />

      {/* 9. TIẾN TRÌNH ĐÓNG GÓI & TẢI FILE ZIP (BOTTOM-RIGHT FLOATING WIDGET) */}
      <ZipProgressIndicator
        progress={zipProgress}
        onCancel={handleCancelZipExport}
        onClose={handleCloseZipProgress}
      />

      <ToastNotification
        toasts={toasts}
        onDismiss={removeToast}
      />
    </div>
  );
}
