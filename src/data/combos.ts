export interface CardComboPack {
  id: string;
  name: string;
  packCode: string;
  categoryName: string;
  categorySlug: string;
  languageType?: "en-vi" | "zh-vi" | "all";
  cardsCount: number;
  price: number;
  originalPrice: number;
  discountPercent: number;
  badge: string;
  subBadge?: string;
  badgeVariant?: "primary" | "secondary" | "success" | "warning";
  imageSrc: string;
  sampleSlug: string;
  targetUrl?: string;
  description: string;
  highlights: string[];
  isFeatured?: boolean;
}

export const DEFAULT_FEATURED_COMBO: CardComboPack = {
  id: "pack-all-vip-300",
  name: "Siêu Combo Trọn Bộ 10 Chủ Đề (300 Thẻ AR)",
  packCode: "POLY300-ALLVIP",
  categoryName: "SIÊU COMBO 10 BỘ",
  categorySlug: "all-vip",
  languageType: "all",
  cardsCount: 300,
  price: 1490000,
  originalPrice: 3000000,
  discountPercent: 50,
  badge: "Tiết Kiệm 1.510K • Bản Giới Hạn",
  subBadge: "Đầy Đủ 5 Bộ Anh - Việt & 5 Bộ Trung - Việt Toàn Diện Nhất",
  imageSrc: "/images/combo-10-bo/combo-10bo.jpg",
  sampleSlug: "polycards",
  targetUrl: "/order?combo=10-all",
  description:
    "Sở hữu toàn bộ 10 bộ thẻ (300 thẻ AR đa ngữ: Động vật, Hành động, Phương tiện, Trái cây, Nghề nghiệp — cả bản Anh - Việt và Trung - Việt). Tặng hộp quà cao cấp và bảo hành WebAR trọn đời.",
  highlights: [
    "Trọn bộ 10 Bộ • 300 Thẻ AR 3D",
    "Đủ Song Ngữ Anh - Việt & Trung - Việt",
    "Bảo hành WebAR trọn đời",
  ],
  isFeatured: true,
};

export const COMBO_5_PACKS: CardComboPack[] = [
  {
    id: "combo-5-en-vi",
    name: "Combo 5 Bộ Flashcard AR Anh - Việt (150 Thẻ)",
    packCode: "POLY150-ENVI",
    categoryName: "Combo 5 Bộ Anh - Việt",
    categorySlug: "combo-5-anh-viet",
    languageType: "en-vi",
    cardsCount: 150,
    price: 990000,
    originalPrice: 1500000,
    discountPercent: 34,
    badge: "Tiết Kiệm 510K • 5 Chủ Đề",
    subBadge: "Phát Âm Chuẩn Bản Xứ Quốc Tế IPA",
    imageSrc: "/images/combo-5-anh-viet/combo-5bo-anh-viet.jpg",
    sampleSlug: "polycards",
    targetUrl: "/order?combo=5-en-vi",
    description:
      "Trọn bộ 5 chủ đề Tiếng Anh thiết yếu cho bé 3–8 tuổi: Động Vật, Hành Động, Phương Tiện, Trái Cây và Nghề Nghiệp. Quét QR mở thế giới 3D tương tác ngay.",
    highlights: [
      "5 Bộ • 150 Thẻ Từ Vựng Anh - Việt",
      "Phiên âm chuẩn IPA & Giọng bản xứ",
      "Freeship & Kiểm tra hàng trước khi trả",
    ],
    isFeatured: true,
  },
  {
    id: "combo-5-zh-vi",
    name: "Combo 5 Bộ Flashcard AR Trung - Việt (150 Thẻ)",
    packCode: "POLY150-ZHVI",
    categoryName: "Combo 5 Bộ Trung - Việt",
    categorySlug: "combo-5-trung-viet",
    languageType: "zh-vi",
    cardsCount: 150,
    price: 990000,
    originalPrice: 1500000,
    discountPercent: 34,
    badge: "Tiết Kiệm 510K • 5 Chủ Đề",
    subBadge: "Phiên Âm Pinyin Chuẩn Thanh Điệu",
    imageSrc: "/images/combo-5-trung-viet/combo-5bo-trung-viet.jpg",
    sampleSlug: "polycards",
    targetUrl: "/order?combo=5-zh-vi",
    description:
      "Trọn bộ 5 chủ đề Tiếng Trung sinh động cho bé 3–8 tuổi: Động Vật, Hành Động, Phương Tiện, Trái Cây và Nghề Nghiệp. Học chữ Hán, Pinyin chuẩn kèm mô hình 3D.",
    highlights: [
      "5 Bộ • 150 Thẻ Từ Vựng Trung - Việt",
      "Pinyin chuẩn thanh điệu & Giọng đọc chuẩn",
      "Freeship & Kiểm tra hàng trước khi trả",
    ],
    isFeatured: true,
  },
];

export const COMBO_THUMBNAIL_PRESETS = [
  {
    label: "Siêu Combo 10 Bộ (300 Thẻ)",
    url: "/images/combo-10-bo/combo-10bo.jpg",
  },
  {
    label: "Combo 5 Bộ Anh - Việt (150 Thẻ)",
    url: "/images/combo-5-anh-viet/combo-5bo-anh-viet.jpg",
  },
  {
    label: "Combo 5 Bộ Trung - Việt (150 Thẻ)",
    url: "/images/combo-5-trung-viet/combo-5bo-trung-viet.jpg",
  },
];

export const COMBO_PACKS: CardComboPack[] = [
  // --- 1. ĐỘNG VẬT HOANG DÃ (ANH - VIỆT) ---
  {
    id: "pack-dongvat-envi-30",
    name: "Bộ 30 Thẻ AR Động Vật Hoang Dã (Anh - Việt)",
    packCode: "POLY30-DONGVAT-ENVI",
    categoryName: "Động Vật",
    categorySlug: "dong-vat",
    languageType: "en-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Anh - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-dongvat-en-vi.jpg",
    sampleSlug: "polycards",
    description: "Sư tử, voi, chó, mèo, hươu, gấu trúc... Khám phá thế giới muông thú với âm thanh gầm rú chân thực và phát âm tiếng Anh chuẩn IPA.",
    highlights: ["30 Thẻ AR 3D Động Vật", "Chống nước 100%", "Phát âm chuẩn Anh - Việt"],
    isFeatured: true,
  },

  // --- 2. ĐỘNG VẬT HOANG DÃ (TRUNG - VIỆT) ---
  {
    id: "pack-dongvat-zhvi-30",
    name: "Bộ 30 Thẻ AR Động Vật Hoang Dã (Trung - Việt)",
    packCode: "POLY30-DONGVAT-ZHVI",
    categoryName: "Động Vật",
    categorySlug: "dong-vat",
    languageType: "zh-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Trung - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-dongvat-zh-vi.jpg",
    sampleSlug: "polycards",
    description: "Học từ vựng tiếng Trung qua 30 loài động vật với Pinyin chuẩn và giọng đọc người bản xứ truyền cảm.",
    highlights: ["30 Thẻ AR Động Vật", "Pinyin chuẩn thanh điệu", "Hình ảnh 3D hoạt hình"],
  },

  // --- 3. HÀNH ĐỘNG & THỂ CHẤT (ANH - VIỆT) ---
  {
    id: "pack-hanhdong-envi-30",
    name: "Bộ 30 Thẻ AR Hành Động & Thể Chất (Anh - Việt)",
    packCode: "POLY30-HANHDONG-ENVI",
    categoryName: "Hành Động",
    categorySlug: "hanh-dong",
    languageType: "en-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Anh - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-hanhdong-en-vi.jpg",
    sampleSlug: "polycards",
    description: "Nhảy, chạy, bơi lội, khiêu vũ, bắt bóng... Giúp bé vừa học động từ tiếng Anh vừa vận động thể chất dẻo dai khỏe mạnh.",
    highlights: ["30 Thẻ AR Chuyển Động", "Phát âm chuẩn IPA", "Tương tác chạm chuyển động"],
    isFeatured: true,
  },

  // --- 4. HÀNH ĐỘNG & THỂ CHẤT (TRUNG - VIỆT) ---
  {
    id: "pack-hanhdong-zhvi-30",
    name: "Bộ 30 Thẻ AR Hành Động & Thể Chất (Trung - Việt)",
    packCode: "POLY30-HANHDONG-ZHVI",
    categoryName: "Hành Động",
    categorySlug: "hanh-dong",
    languageType: "zh-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Trung - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-hanhdong-zh-vi.jpg",
    sampleSlug: "polycards",
    description: "30 động từ thể chất và hành động hàng ngày kèm phiên âm Pinyin và mô phỏng 3D sinh động.",
    highlights: ["30 Động từ tiếng Trung", "Mô phỏng 3D trực quan", "Kích thích vận động"],
  },

  // --- 5. HOA QUẢ & TRÁI CÂY (ANH - VIỆT) ---
  {
    id: "pack-hoaqua-envi-30",
    name: "Bộ 30 Thẻ AR Trái Cây & Hoa Quả (Anh - Việt)",
    packCode: "POLY30-HOAQUA-ENVI",
    categoryName: "Hoa Quả & Trái Cây",
    categorySlug: "hoa-qua",
    languageType: "en-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Anh - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-traicay-en-vi.jpg",
    sampleSlug: "strawberry",
    description: "Dâu tây, táo, chuối, cam, xoài, dưa hấu... Giúp bé nhận biết màu sắc, mùi vị và tên gọi các loại quả tươi mát.",
    highlights: ["30 Thẻ AR Trái Cây 3D", "Nhận biết vị giác & màu sắc", "Tương tác xoay 360°"],
    isFeatured: true,
  },

  // --- 6. HOA QUẢ & TRÁI CÂY (TRUNG - VIỆT) ---
  {
    id: "pack-hoaqua-zhvi-30",
    name: "Bộ 30 Thẻ AR Trái Cây & Hoa Quả (Trung - Việt)",
    packCode: "POLY30-HOAQUA-ZHVI",
    categoryName: "Hoa Quả & Trái Cây",
    categorySlug: "hoa-qua",
    languageType: "zh-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Trung - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-traicay-zh-vi.jpg",
    sampleSlug: "strawberry",
    description: "Khám phá thế giới hoa quả tươi ngon với từ vựng tiếng Trung và phát âm chuẩn bản xứ.",
    highlights: ["30 Thẻ AR Trái Cây 3D", "Pinyin chuẩn thanh điệu", "Tương tác xoay 360°"],
  },

  // --- 7. NGHỀ NGHIỆP ƯỚC MƠ (ANH - VIỆT) ---
  {
    id: "pack-nghenghiep-envi-30",
    name: "Bộ 30 Thẻ AR Nghề Nghiệp Ước Mơ (Anh - Việt)",
    packCode: "POLY30-NGHENGHIEP-ENVI",
    categoryName: "Nghề Nghiệp",
    categorySlug: "nghe-nghiep",
    languageType: "en-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Anh - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-nghenghiep-en-vi.jpg",
    sampleSlug: "polycards",
    description: "Bác sĩ, phi công, lính cứu hỏa, giáo viên, đầu bếp, kỹ sư... Định hướng tương lai và bồi dưỡng ước mơ cho bé ngay từ nhỏ.",
    highlights: ["30 Thẻ AR Nghề Nghiệp", "Mô phỏng trang phục 3D", "Phát âm song ngữ Anh - Việt"],
    isFeatured: true,
  },

  // --- 8. NGHỀ NGHIỆP ƯỚC MƠ (TRUNG - VIỆT) ---
  {
    id: "pack-nghenghiep-zhvi-30",
    name: "Bộ 30 Thẻ AR Nghề Nghiệp Ước Mơ (Trung - Việt)",
    packCode: "POLY30-NGHENGHIEP-ZHVI",
    categoryName: "Nghề Nghiệp",
    categorySlug: "nghe-nghiep",
    languageType: "zh-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Trung - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-nghenghiep-zh-vi.jpg",
    sampleSlug: "polycards",
    description: "Khám phá 30 nghề nghiệp cao quý trong xã hội với vốn từ vựng tiếng Trung phong phú và chính xác.",
    highlights: ["30 Nghề nghiệp xã hội", "Phát âm chuẩn bản xứ", "Hình ảnh 3D chân thực"],
  },

  // --- 9. PHƯƠNG TIỆN GIAO THÔNG (ANH - VIỆT) ---
  {
    id: "pack-xeco-envi-30",
    name: "Bộ 30 Thẻ AR Phương Tiện Giao Thông (Anh - Việt)",
    packCode: "POLY30-XECO-ENVI",
    categoryName: "Xe Cộ & Giao Thông",
    categorySlug: "xe-co",
    languageType: "en-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Anh - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-phuongtien-en-vi.jpg",
    sampleSlug: "polycards",
    description: "Ô tô, máy bay, tàu hỏa, tàu ngầm, trực thăng... Khám phá cấu tạo các phương tiện cùng tiếng còi và động cơ chân thực.",
    highlights: ["30 Thẻ AR Phương Tiện", "Mô phỏng động cơ 3D", "Kích thích tư duy logic"],
    isFeatured: true,
  },

  // --- 10. PHƯƠNG TIỆN GIAO THÔNG (TRUNG - VIỆT) ---
  {
    id: "pack-xeco-zhvi-30",
    name: "Bộ 30 Thẻ AR Phương Tiện Giao Thông (Trung - Việt)",
    packCode: "POLY30-XECO-ZHVI",
    categoryName: "Xe Cộ & Giao Thông",
    categorySlug: "xe-co",
    languageType: "zh-vi",
    cardsCount: 30,
    price: 300000,
    originalPrice: 300000,
    discountPercent: 0,
    badge: "Song Ngữ Trung - Việt",
    imageSrc: "/images/combo-10-bo-le/combo-10bo-phuongtien-zh-vi.jpg",
    sampleSlug: "polycards",
    description: "Học tên gọi các phương tiện giao thông đường bộ, đường thủy, đường hàng không bằng tiếng Trung sống động.",
    highlights: ["30 Phương tiện đa dạng", "Âm thanh còi máy chân thực", "Tương tác 3D đa góc nhìn"],
  },
];
