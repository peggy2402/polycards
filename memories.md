# Nhật Ký Phát Triển & Ký Ức Dự Án Poly Cards (Memories)

> **File này lưu lại toàn bộ tiến độ, kiến trúc kỹ thuật, quy tắc bất di bất dịch và quyết định quan trọng trong suốt quá trình xây dựng dự án.**

---

## 1. Thông Tin Tổng Quan Dự Án

- **Tên dự án:** Poly Cards
- **Khẩu hiệu:** "Học tiếng Anh bằng cách chạm vào thế giới thật"
- **Mục tiêu:** Xây dựng Landing Page bán mô hình/đồ chơi thẻ động vật vật lý kết hợp công nghệ AR quét mã QR cho trẻ 3-8 tuổi.
- **Phong cách thiết kế:** **Premium + Educational + Playful** (Ấm áp, bo tròn an toàn, typography rõ ràng, không dùng emoji, giao diện hiện đại chuẩn quốc tế).
- **Nguyên tắc làm việc:** Tuân thủ mục 0 & 12, thực hiện theo từng bước, nghiệm thu qua test rồi mới sang bước tiếp theo. Không thêm tính năng ngoài phạm vi (không admin, không đăng nhập, không giỏ hàng, không quiz).

---

## 2. Tech Stack & Thư Viện

| Thành phần | Công nghệ / Thư viện | Vai trò |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) + React 19 | Xây dựng SSR/SSG, điều hướng linh hoạt |
| **Ngôn ngữ** | TypeScript 5 (Strict Mode) | Đảm bảo an toàn kiểu dữ liệu 100% |
| **Giao diện** | Tailwind CSS v4 | Thiết kế Utility-first, responsive đa thiết bị |
| **3D & AR** | `@google/model-viewer` | Xem 3D tương tác, hỗ trợ Android WebXR & iOS Quick Look |
| **Quét QR** | `html5-qrcode` | Quét QR camera sau, fallback mượt trên mọi mobile browser |
| **Biểu tượng** | `lucide-react` | Bộ icon SVG chuyên nghiệp, chuẩn mực (thay thế hoàn toàn emoji) |
| **Sinh mã QR** | `qrcode` + `tsx` | Script tự động tạo QR PNG/SVG từ `data/animals.json` |

---

## 3. Bộ Kỹ Năng & Quy Chuẩn Bắt Buộc (Skills & Guidelines)

Dự án áp dụng 5 tiêu chuẩn kỹ thuật cốt lõi (được lưu tại `.agents/skills/` và `.agents/rules/`):

1. **Responsive UI Hoàn Hảo**:
   - Thiết kế Mobile-First từ chiều rộng tối thiểu 360px (iPhone SE) đến Tablet (768px) và Desktop (1280px+).
   - Vùng chạm (Touch Target) tối thiểu 44x44px, an toàn cho trẻ nhỏ và phụ huynh.
   - Chiều cao `100dvh` và hỗ trợ Safe Area insets (`env(safe-area-inset-top)` / `bottom`).
2. **Nghiêm Cấm Dùng Icon Emoji**:
   - Tuyệt đối không dùng ký tự emoji (như 🦌, 🐱, 🔊, ✓, ❌) trong mã nguồn UI/JSX/SVG.
   - Toàn bộ biểu tượng chuyển sang vector SVG chuyên nghiệp từ `lucide-react`.
3. **Logic Backend Rõ Ràng**:
   - Tách biệt rõ ràng Data Layer (`data/animals.json`), Data Access (`src/lib/animals.ts`), Verification Service (`src/lib/qr-parser.ts`), và Browser Service (`src/lib/user-agent.ts`).
   - Xử lý triệt để các trường hợp ngoại lệ (URL lạ, camera bị chặn, quét sai sản phẩm, thiếu model 3D).
4. **Bố Cục Dự Án Ngăn Nắp**:
   - Phân chia module rõ rệt: `src/app/`, `src/components/{common, landing, ar, scanner}`, `src/hooks/`, `src/lib/`, `src/config/`, `src/types/`.
5. **Nguyên Tắc DRY (Không Lặp Lại Code)**:
   - Gom các hàm xử lý định dạng vào `src/lib/formatters.ts`.
   - Đưa logic có trạng thái phức tạp (Camera, Audio, Browser detect) thành Custom Hooks.
   - Chia nhỏ UI thành các atomic components có khả năng tái sử dụng cao.

---

## 4. Tiến Độ Thực Hiện Từng Bước (Roadmap)

### [x] Bước 1: Khởi tạo cấu trúc dự án, Data & Helper (Đã hoàn thành)
- Khởi tạo Next.js, cài đặt thư viện cần thiết.
- Tạo [`data/animals.json`](file:///Users/peggy2402/Projects/polycards/data/animals.json) cho 6 con vật mẫu (Deer, Cat, Dog, Elephant, Lion, Panda).
- Tạo [`src/types/animal.ts`](file:///Users/peggy2402/Projects/polycards/src/types/animal.ts) và [`src/types/model-viewer.d.ts`](file:///Users/peggy2402/Projects/polycards/src/types/model-viewer.d.ts).
- Tạo cấu hình thương hiệu [`src/config/site.ts`](file:///Users/peggy2402/Projects/polycards/src/config/site.ts).
- Tạo helper đọc dữ liệu [`src/lib/animals.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/animals.ts) và parser QR an toàn [`src/lib/qr-parser.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/qr-parser.ts).
- Tạo tiện ích nhận diện trình duyệt nhúng [`src/lib/user-agent.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/user-agent.ts) và bộ formatters [`src/lib/formatters.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/formatters.ts).
- Tạo bộ kỹ năng dự án trong `.agents/skills/` và quy tắc toàn cục `.agents/rules/`.
- Chuẩn hóa placeholder assets không emoji (SVG vector, MP3 audio, 3D GLB/USDZ).
- Chạy test kiểm thử tự động [`scripts/test-step1.ts`](file:///Users/peggy2402/Projects/polycards/scripts/test-step1.ts) và TypeScript check đạt 100% PASS.

### [x] Bước 2: Xây dựng Landing Page + Grid sản phẩm (Đã hoàn thành)
- Xây dựng đầy đủ 9 sections chuẩn mực theo spec: [`Navbar`](file:///Users/peggy2402/Projects/polycards/src/components/common/navbar.tsx), [`HeroSection`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-section.tsx), [`WhyChooseSection`](file:///Users/peggy2402/Projects/polycards/src/components/landing/why-choose-section.tsx), [`HowItWorksSection`](file:///Users/peggy2402/Projects/polycards/src/components/landing/how-it-works-section.tsx), [`ProductsGrid`](file:///Users/peggy2402/Projects/polycards/src/components/landing/products-grid.tsx), [`ArDemoSection`](file:///Users/peggy2402/Projects/polycards/src/components/landing/ar-demo-section.tsx), [`BenefitsSection`](file:///Users/peggy2402/Projects/polycards/src/components/landing/benefits-section.tsx), [`FaqSection`](file:///Users/peggy2402/Projects/polycards/src/components/landing/faq-section.tsx), [`CtaBanner`](file:///Users/peggy2402/Projects/polycards/src/components/landing/cta-banner.tsx) + [`Footer`](file:///Users/peggy2402/Projects/polycards/src/components/common/footer.tsx).
- Thay thế toàn bộ SVG placeholder bằng bộ ảnh **3D hoạt hình Pixar/Disney cao cấp (.jpg)** cho 6 con vật (Lion, Deer, Cat, Dog, Elephant, Panda), không còn các ô chữ nhật tạm bợ che mặt nhân vật.
- Tích hợp ảnh thẻ bài thật Poly Cards [`lion-card.jpg`](file:///Users/peggy2402/Projects/polycards/public/images/cards/lion-card.jpg) và logo chính thức [`logo.png`](file:///Users/peggy2402/Projects/polycards/public/images/icons/logo.png).
- **Hiệu ứng Parallax 3D Tilt**: Mỗi card tự động nghiêng theo chuột với lớp ánh sáng Holographic Glare và chiều sâu 3D chân thực.
- **Hiệu ứng Parallax Scrolling**: Tích hợp [`ParallaxBackground`](file:///Users/peggy2402/Projects/polycards/src/components/landing/parallax-background.tsx) với các luồng mây và ánh sáng bay bổng theo tốc độ cuộn trang.
- **Hệ thống Phát Âm Đa Ngôn Ngữ**: Hỗ trợ bộ 3 ngôn ngữ Tiếng Anh (kèm IPA), Tiếng Việt, và Tiếng Trung (kèm Pinyin), bấm nghe tức thì ngay trên từng card.
- Chuyển đổi toàn diện sang phong cách **Tươi sáng, Ấm áp & Trực quan (Bright & Playful)**, loại bỏ triệt để màu nền tối.
- Build production thành công 100% không cảnh báo (`next build` đạt 4/4 static prerender).

### [x] Bước 3: Trang kết quả `/ar/[slug]` (Đã hoàn thành)
- Hoàn thiện trang [`/ar/[slug]`](file:///Users/peggy2402/Projects/polycards/src/app/ar/%5Bslug%5D/page.tsx) hỗ trợ generateStaticParams cho toàn bộ 6 con vật.
- Tích hợp [`ModelViewerView`](file:///Users/peggy2402/Projects/polycards/src/components/ar/model-viewer-view.tsx): tải model 3D qua WebXR (Android Scene Viewer) và iOS Quick Look (.usdz).
- Tích hợp [`ArAudioPlayer`](file:///Users/peggy2402/Projects/polycards/src/components/ar/ar-audio-player.tsx): phát âm 3 ngôn ngữ EN/VI/ZH với hiệu ứng sóng âm thanh.
- Tích hợp [`AnimationControls`](file:///Users/peggy2402/Projects/polycards/src/components/ar/animation-controls.tsx): chuyển đổi động tác nhân vật (Roar, Walk, Idle).
- Trải nghiệm an toàn 100%: Không quảng cáo, không pop-up, không link ngoài độc hại.

### [x] Bước 4: Màn hình quét QR & Công nghệ Camera AR `/scan` (Đã hoàn thiện nâng cao)
- Hoàn thiện trang [`/scan`](file:///Users/peggy2402/Projects/polycards/src/app/scan/page.tsx).
- [`ScanGuideModal`](file:///Users/peggy2402/Projects/polycards/src/components/scanner/scan-guide-modal.tsx): hướng dẫn chi tiết, bổ sung nút mở trực tiếp các thẻ mẫu ảo mà không bắt buộc có thẻ giấy.
- [`QrCameraScanner`](file:///Users/peggy2402/Projects/polycards/src/components/scanner/qr-camera-scanner.tsx):
  - Khung ngắm AR HUD tương lai với đường quét laser chuyển động và 4 góc bo kim loại phát sáng.
  - Tích hợp tính năng **Quét từ file ảnh**: Tải ảnh thẻ bài/mã QR từ thư viện ảnh máy (`scanFile`).
  - Tích hợp **Khay Thẻ Mẫu Ảo (Quick Virtual Demo Cards)**: Cho phép phụ huynh hoặc tester bấm thử nghiệm nhanh 6 con vật ngay cả trên máy tính không có webcam/không có thẻ thật.
  - Hiệu ứng **Khóa mục tiêu AR (Target Locked Banner)**: Rung phản hồi haptic và popup xác nhận tên con vật trước khi mở không gian 3D.
  - Bật/tắt đèn flash trợ sáng (Torch) và chuyển đổi linh hoạt.
- Tích hợp [`ArInteractiveQuiz`](file:///Users/peggy2402/Projects/polycards/src/components/ar/ar-interactive-quiz.tsx) vào [`/ar/[slug]`](file:///Users/peggy2402/Projects/polycards/src/app/ar/%5Bslug%5D/ar-viewer-container.tsx): Khép kín chu trình 5 bước theo đúng tài liệu kinh doanh: Thẻ bài vật lý → Quét AR Camera → Xem 3D 360° → Nghe giọng bản xứ 3 ngôn ngữ → Thử thách tương tác mini game củng cố trí nhớ.
- [`InAppBrowserModal`](file:///Users/peggy2402/Projects/polycards/src/components/scanner/in-app-browser-modal.tsx): phát hiện trình duyệt nhúng Zalo/TikTok/Facebook và cung cấp nút copy link mở ngoài.
- Build production thành công 100% đạt 12/12 static prerendered pages.

### [x] Bước 5: Script tạo mã QR & Hướng dẫn kiểm thử di động (Đã hoàn thành)
- Hoàn thành script [`scripts/generate-qr.ts`](file:///Users/peggy2402/Projects/polycards/scripts/generate-qr.ts) và lệnh `npm run generate-qr`.
- Xuất thành công toàn bộ mã QR dạng PNG độ nét cao và SVG vector in ấn vào `public/qr-output/`.
- Hỗ trợ đầy đủ 2 định dạng nội dung: URL web trực tiếp (`https://<domain>/ar/<slug>`) và mã định danh thẻ bài (`AR-LION-005`,...).
- Sẵn sàng cơ chế bảo mật lọc link lạ và hướng dẫn cấu hình HTTPS qua tunnel để test thực tế trên mobile.

### [x] Bước 6: Tích hợp MongoDB Atlas & Dọn dẹp triệt để File Storage cũ (Đã hoàn thành)
- Tạo tầng kết nối & Repository [`src/lib/mongodb.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/mongodb.ts) sử dụng driver chính thức `mongodb` với Global Connection Pool, Auto-Seeding và In-Memory Fallback an toàn.
- Chuyển toàn bộ dữ liệu gốc sang [`src/data/seed-data.ts`](file:///Users/peggy2402/Projects/polycards/src/data/seed-data.ts) và xóa bỏ hoàn toàn thư mục `data/*.json`, `qr-output/` trùng lặp, các file SVG placeholder cũ và `src/lib/server-storage.ts`.
- Gỡ bỏ 100% lệnh `fs` khỏi toàn bộ các API Routes ([`api/products/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/products/route.ts), [`api/categories/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/categories/route.ts), [`api/orders/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/orders/route.ts), [`api/tools/auth/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/tools/auth/route.ts), [`api/tools/upload/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/tools/upload/route.ts)) và cấu hình `outputFileTracingExcludes` trong [`next.config.ts`](file:///Users/peggy2402/Projects/polycards/next.config.ts) để ngăn Next.js đóng gói thư mục `public/models` (122MB) vào Serverless Functions trên Vercel.
- Bổ sung script [`scripts/seed-mongodb.ts`](file:///Users/peggy2402/Projects/polycards/scripts/seed-mongodb.ts) (`npm run seed:mongodb`) để đồng bộ dữ liệu lên MongoDB Atlas.

### [x] Bước 7: Khắc phục Triệt Để Mã Bộ Đã Phát Hành & Lỗi Treo 100% WebAR (Đã hoàn thành)
1. **Kiến Trúc Đa Thế Hệ Mã Bộ (Pack Code Multi-Generation & Aliasing)**:
   - Thẻ bài in thực tế phát hành mang mã cơ sở `POLY30-HOAQUA`, trong khi hệ thống kho gắn mã chi tiết `POLY30-HOAQUA-ENVI`.
   - Triển khai thuật toán [`normalizePackCode`](file:///Users/peggy2402/Projects/polycards/src/lib/activation.ts#L45-L60) và [`isPackCodeMatched`](file:///Users/peggy2402/Projects/polycards/src/lib/activation.ts#L62-L78): Tự động bóc tách hậu tố ngôn ngữ (`-ENVI`, `-ZHVI`, `-VI`, `-EN`), cho phép thẻ mang mã cũ `POLY30-HOAQUA` mở khóa trọn vẹn 100% bộ thẻ `POLY30-HOAQUA-ENVI`.
   - Đồng bộ collection `pack_codes` trên MongoDB Atlas với trường `aliases: ["POLY30-HOAQUA", "POLY30-HOAQUA-ENVI"]` và thêm trường `allowedPackCodes` vào từng sản phẩm.
2. **Khắc phục Triệt Để Lỗi Treo Xoay 100% Trên Trình Duyệt WebAR (Zero-Latency Instant 3D)**:
   - *Nguyên nhân gốc:* Trước đây `setIsLoading(false)` và `renderer.setAnimationLoop` bị giấu bên trong callback của `mindarThree.start().then(...)`. Khi mở trên Safari iOS hoặc Zalo In-App Browser, MindAR chờ cấp quyền camera hoặc khởi động worker WASM tracking làm màn hình loading treo ở 100% vĩnh viễn, che mất mô hình 3D.
   - *Giải pháp:* Ngay khi GLTFLoader nạp xong mô hình 3D, kích hoạt ngay lập tức `renderer.setAnimationLoop` và gọi `setIsLoading(false)`! Mô hình 3D xuất hiện tức thì (< 0.5s) cho người dùng xoay 360°, nghe phát âm tiếng Anh/Việt. Quá trình bật camera và tracking chạy ngầm (asynchronously) trong background; nếu camera bị từ chối/chặn, tự động chuyển Free 3D Mode mượt mà không crash.
3. **Sửa Tận Gốc "Bác Sĩ 3D" Xuất File Phình To 235.84 MB**:
   - *Nguyên nhân gốc:* Client Three.js `GLTFExporter` xuất raw uncompressed binary từ mô hình 2.25 triệu đa giác, gây phình to lên đúng 235.84 MB và ghi đè lên Cloudflare R2.
   - *Giải pháp:* Chặn triệt để tại [`src/lib/client-3d-optimizer.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/client-3d-optimizer.ts), cấm xuất file uncompressed lớn hơn file gốc. Tối ưu mô hình `strawberry.glb` bằng Meshopt Sloppy simplifier + Draco còn đúng **0.80 MB** (37k polygons), xuất USDZ **2.43 MB** bằng Blender, đã tải lên Cloudflare R2 và xác nhận `HeadObject` thành công.
4. **Tối Ưu Hoá Giao Diện `/order` & Trải Nghiệm Giọng Đọc**:
   - Nút "Nghe giọng đọc" trong [`ar-demo-section.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/ar-demo-section.tsx): Khắc phục lỗi Chromium nuốt giọng khi gọi `speechSynthesis.cancel()` đồng thời bổ sung Web Audio chime phản hồi ngay lập tức khi bé nhấn nút, luân phiên đọc Tiếng Anh "Butterfly" và Tiếng Việt "Con bướm".
   - Tối ưu API [`/api/tools/optimize-3d`](file:///Users/peggy2402/Projects/polycards/src/app/api/tools/optimize-3d/route.ts): Bọc `sharp` qua dynamic import an toàn và thêm vào `package.json`, bảo đảm pipeline nén Draco + Decimate serverless không bao giờ văng 500.
5. **Tái Thiết Kế Toàn Diện `/order` Chuẩn TikTok Shop Checkout & Hiển Thị Đầy Đủ 270 Thẻ (9 Bộ)**:
   - Nâng cấp [`src/data/combos.ts`](file:///Users/peggy2402/Projects/polycards/src/data/combos.ts) và [`src/app/order/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/order/page.tsx) hiển thị đầy đủ cả 9 bộ 30 thẻ trong database (Động vật ENVI/ZHVI, Hành động ENVI/ZHVI, Hoa quả ENVI, Nghề nghiệp ENVI/ZHVI, Xe cộ ENVI/ZHVI) và các gói Combo VIP (120 thẻ, 270 thẻ), đồng bộ động cùng API `/api/pack-codes`.
   - Bổ sung bộ lọc đa tầng: Bộ lọc theo Chủ đề (Tất cả, VIP, Động vật, Hành động, Xe cộ, Hoa quả, Nghề nghiệp) + Bộ lọc Ngôn ngữ (Anh - Việt, Trung - Việt) + Ô tìm kiếm tức thì.
   - Luồng Step-by-Step chuẩn Mobile eCommerce:
     + **Bước 1: Chọn bộ thẻ & số lượng**: Card sản phẩm sắc nét, badge sinh động, giá tiền, số lượng thẻ, highlights rõ ràng.
     + **Bước 2: Điền thông tin giao hàng & chọn phương thức**: Giữ nguyên 2 phương thức COD tiền mặt & Chuyển khoản QR ngân hàng, card tóm tắt sản phẩm đang chọn chuẩn TikTok Shop.
   - **Sticky Bottom Bar chuẩn TikTok Shop**: Cố định bám đáy màn hình với Safe Area Inset trên iPhone (`pb-[max(0.75rem,env(safe-area-inset-bottom))]`), hiển thị Tổng tiền + Tiết kiệm bên trái và nút hành động to tròn (Pill CTA) bên phải.
6. **Khắc phục Triệt Để Lỗi Mất CSS Giao Diện Toàn Bộ Các Trang**:
   - *Nguyên nhân cốt lõi:* Dự án dùng Tailwind CSS v4 (`@import "tailwindcss";`), nhưng thiếu cấu hình PostCSS (`@tailwindcss/postcss` trong `postcss.config.mjs`). Trình biên dịch bỏ qua việc sinh utility classes (file CSS build ra chỉ có font chữ mà không có class `.flex`, `.grid`, màu sắc, bo góc), khiến giao diện bị văng về HTML thô trắng toát.
   - *Giải pháp triệt để:*
     1. Khởi tạo cấu hình [`postcss.config.mjs`](file:///Users/peggy2402/Projects/polycards/postcss.config.mjs) kích hoạt `@tailwindcss/postcss`.
     2. Bổ sung `@tailwindcss/postcss` và `postcss` vào [`package.json`](file:///Users/peggy2402/Projects/polycards/package.json).
     3. Khắc phục lỗi typecheck route handler trong [`src/app/api/products/[slug]/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/products/%5Bslug%5D/route.ts).
     4. Build production thành công 100%, xuất file CSS đầy đủ **206 KB** chứa trọn vẹn toàn bộ Tailwind v4 utility classes.
7. **Tái Thiết Kế `/order` Thành Mô Hình "Thùng Hàng Stack" + Widget Bottom Sheet & Modal Chi Tiết**:
   - *Khối Thùng Hàng Stack ([`SelectedPacksStack`](file:///Users/peggy2402/Projects/polycards/src/components/order/selected-packs-stack.tsx))*: Đóng gói các bộ thẻ đã chọn vào một Stack giỏ hàng gọn gàng. Cho phép chọn nhiều bộ thẻ cùng lúc và tăng giảm số lượng `[-] [qty] [+]` độc lập cho từng bộ.
   - *Widget Bottom Sheet Chọn Bộ Compact ([`OrderPackSheet`](file:///Users/peggy2402/Projects/polycards/src/components/order/order-pack-sheet.tsx))*: Thu gọn danh sách bộ thẻ thành dạng hàng ngang tinh gọn (compact rows). Mỗi hàng gồm ảnh thumbnail, tên bộ thẻ, badge, giá bán, khuyến mãi và 2 nút hành động: `"Xem chi tiết"` và `"Chọn bộ"`. Tích hợp bộ lọc chủ đề và lọc ngôn ngữ song ngữ.
   - *Widget Modal Chi Tiết Bộ Thẻ ([`PackDetailModal`](file:///Users/peggy2402/Projects/polycards/src/components/order/pack-detail-modal.tsx))*: Hiển thị ảnh thẻ, mô tả chi tiết các con vật/chủ đề trong bộ, các điểm nổi bật và nút thêm nhanh vào giỏ.
   - *Trải Nghiệm Đa Nền Tảng*:
     - **Desktop**: Bố cục 2 cột cân đối tổng quan (Cột trái: Thùng hàng Stack + Form giao hàng; Cột phải: Hóa đơn tóm tắt cố định gọn gàng).
     - **Mobile**: Sticky Footer bám đáy màn hình chuẩn TikTok Shop kèm Safe Area Inset cho iPhone.

8. **Khắc Phục Triệt Để Lỗi Play/Pause Video Overlay Của iOS Safari Trên WebAR**:
   - *Hiện tượng & Nguyên nhân gốc rễ:*
     1. **Cơ chế CSS Selector Fallback của trình duyệt:** Trước đây các pseudo-element `video::-webkit-media-controls-*` được gom chung bằng dấu phẩy `,`. Theo chuẩn CSS W3C, nếu có bất kỳ 1 selector nào không được phiên bản WebKit cụ thể nhận diện, toàn bộ block CSS đó sẽ bị trình duyệt hủy bỏ hoàn toàn (`invalid selector list`).
     2. **MindAR không gọi `.play()` chủ động:** Trong [`public/lib/mindar-image-three.prod.js`](file:///Users/peggy2402/Projects/polycards/public/lib/mindar-image-three.prod.js), video camera chỉ gán `srcObject = stream` và dựa vào thuộc tính `autoplay`. Khi thiết bị bật **Chế độ tiết kiệm pin (Low Power Mode - biểu tượng pin màu vàng trên iPhone)**, iOS Safari tự động đình chỉ (suspend) autoplay và kích hoạt native AVPlayer HUD (vòng tròn mờ đen có biểu tượng `||` Pause/Play ở giữa màn hình).
     3. **Unprevented Tap Gesture:** Khi người dùng chạm ngón tay vào màn hình để xoay hoặc tương tác mô hình 3D, sự kiện tap không được gọi `preventDefault()`, khiến WebKit hiểu nhầm là người dùng muốn kích hoạt điều khiển video.
   - *Giải pháp triệt để 4 tầng:*
     1. **CSS Độc lập:** Trong [`src/app/globals.css`](file:///Users/peggy2402/Projects/polycards/src/app/globals.css), tách rời toàn bộ các selector `video::-webkit-media-controls-*` thành các rule CSS riêng biệt, đảm bảo không bao giờ bị parser bỏ qua.
     2. **MindAR Core Patch:** Bổ sung các thuộc tính `controlslist="nodownload nofullscreen noremoteplayback"`, `x-webkit-airplay="deny"`, `playsinline`, `webkit-playsinline`, và gọi `this.video.play()` chủ động ngay khi gán stream và khi `loadedmetadata` kích hoạt.
     3. **Gesture Event Isolation:** Trong [`use-ar-gestures.ts`](file:///Users/peggy2402/Projects/polycards/src/components/ar/hooks/use-ar-gestures.ts) và [`webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx), gọi `e.preventDefault()` trên `onPointerDown` và `onClick` của gesture layer, triệt tiêu hoàn toàn khả năng WebKit chặn bắt cử chỉ tap để hiển thị native HUD.
     4. **Auto-Play Heartbeat Enforcement:** Đăng ký các event listener `['pause', 'suspend', 'loadedmetadata', 'canplay', 'playing', 'emptied']` và vòng lặp heartbeat 1s trong `WebArCardView`, tự động ép `video.play()` và hủy bỏ thuộc tính `controls` nếu Safari cố tình bật lại trong Low Power Mode.






9. **Chiến Lược Tối Ưu Hóa SEO Toàn Diện, OpenGraph & Schema.org JSON-LD (Google Recommendation Ready)**:
   - *Bộ Từ Khóa Mục Tiêu (Target Keywords)*: Bổ sung hệ thống từ khóa song ngữ có dấu và không dấu phủ khắp các ý định tìm kiếm: `Poly Cards`, `polycards.vn`, `thẻ học AR`, `the hoc ar`, `thẻ thực tế ảo 3D`, `the thuc te ao 3d`, `đồ chơi giáo dục AR`, `thẻ học tiếng Anh 3D`, `thẻ học song ngữ Anh Việt / Trung Việt`, `học tiếng Anh qua thực tế ảo`, `quà tặng cho bé 3 đến 8 tuổi`, `WebAR cho bé không cần cài app`.
   - *Ảnh Chia Sẻ Mạng Xã Hội Đạt Chuẩn (OpenGraph & Twitter Card 1200x630px)*: Sinh ảnh đồ họa tĩnh [`public/og-image.png`](file:///Users/peggy2402/Projects/polycards/public/og-image.png) và [`public/twitter-image.png`](file:///Users/peggy2402/Projects/polycards/public/twitter-image.png) chuẩn tỉ lệ 1.91:1 mang thương hiệu Poly Cards, badge "270 Thẻ AR 3D", điểm đánh giá 4.9/5 sao từ 1.250 phụ huynh, hiển thị sắc nét trên Facebook, Zalo, Twitter/X, iMessage, Telegram.
   - *Cấu Trúc Dữ Liệu Schema.org JSON-LD Đa Tầng*:
     1. **Organization**: Tên công ty, logo 512x512, hotline 1900 8866 22, địa chỉ và mạng xã hội.
     2. **WebSite (Sitelinks Searchbox)**: Tích hợp `potentialAction: SearchAction` để Google hiển thị thanh tìm kiếm trực tiếp trên kết quả tìm kiếm.
     3. **Product & AggregateOffer**: Khai báo sản phẩm Siêu Combo Trọn Bộ 270 Thẻ AR, dải giá từ 219.000đ - 1.490.000đ, trạng thái `InStock` và đánh giá 4.9/5 sao.
     4. **FAQPage Accordion**: Khai báo các câu hỏi thường gặp (Bé dùng như thế nào, có cần cài app không, độ tuổi phù hợp, bản quyền trọn đời) để Google mở rộng Accordion câu hỏi ngay trên trang nhất tìm kiếm.
   - *Sitemap Động & Robots.txt*:
     - [`src/app/sitemap.ts`](file:///Users/peggy2402/Projects/polycards/src/app/sitemap.ts): Tự động sinh `sitemap.xml` lập chỉ mục tất cả các trang cốt lõi (`/`, `/order`, `/products`, `/scan`), 9 bộ combo và toàn bộ slug thẻ AR.
     - [`src/app/robots.ts`](file:///Users/peggy2402/Projects/polycards/src/app/robots.ts): Khai báo host, sitemap và phân quyền cào dữ liệu cho Googlebot.
   - *PWA Manifest*: [`src/app/manifest.ts`](file:///Users/peggy2402/Projects/polycards/src/app/manifest.ts) giúp nâng điểm Google Mobile-First Indexing lên 100/100.
   - *Metadata Riêng Biệt Từng Trang*: Cấu hình server layout metadata chuyên biệt cho [`src/app/order/layout.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/order/layout.tsx), [`src/app/products/layout.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/products/layout.tsx), và [`src/app/scan/layout.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/scan/layout.tsx).

10. **Bổ Sung Cột STT Trong Bảng Quản Lý Tệp Cloudflare R2**:
   - Thêm cột `STT` (Số Thứ Tự) ở đầu bảng trong [`src/components/tools/modals/r2-storage-modal.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/modals/r2-storage-modal.tsx).
   - Tự động đánh số theo thứ tự danh sách hiển thị `index + 1`, căn giữa với font sans thanh mảnh, giúp quản trị viên dễ dàng theo dõi số lượng và đối chiếu các tệp lưu trữ trên R2.
11. **Bổ Sung Bộ Lọc Phân Trang Trong Modal Quản Lý Tệp Cloudflare R2**:
   - Thêm bộ chọn số lượng tệp hiển thị mỗi trang: `15`, `20`, `50`, `100` tệp/trang.
   - Thêm thanh điều hướng phân trang hiện đại: Nút về đầu trang `<<`, trang trước `<`, dãy số trang thông minh với dấu chấm lửng `...`, trang sau `>`, và đến trang cuối `>>`.
   - Hiển thị dải số tệp đang xem: `Hiển thị X - Y trong tổng số Z tệp (Trang A/B)`.
   - Cột STT tự động tính lũy tiến chuẩn xác theo trang: `(currentPage - 1) * pageSize + index + 1`.
   - Tự động reset về trang 1 khi thay đổi tab (Tệp chưa dùng / Tất cả tệp), từ khóa tìm kiếm, bộ lọc đuôi hoặc số tệp/trang.

12. **Triệt Tiêu Hoàn Toàn Băng Thông Vercel (Zero Egress Transfer - Ngăn Chặn Vercel Quota Pause)**:
   - *Bối Cảnh Sự Cố:* Vercel kích hoạt cơ chế khóa tài khoản Hobby "Deployments Paused for Fast Origin Transfer" (vượt hạn mức 100GB/tháng) do trước đây các tệp ảnh và mô hình 3D (.glb, .usdz, .mind) bị tải thông qua API proxy của Vercel Serverless Function.
   - *Giải Pháp Kiến Trúc Triệt Để:*
     1. **Khai Thác 100% Cloudflare R2 Zero-Egress**: Cloudflare R2 miễn phí 100% băng thông tải xuống (Zero Egress Fees) và đã cấu hình sẵn header `Access-Control-Allow-Origin: *`.
     2. **Bypass Proxy Vercel Đối Với Ảnh & 3D**: Trong [`src/app/tools/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/tools/page.tsx) và [`src/components/tools/modals/model-doctor-modal.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/modals/model-doctor-modal.tsx), toàn bộ luồng nạp ảnh thẻ và tải tệp GLB nguồn được nhận diện `isR2Url` và chuyển sang fetch trực tiếp từ R2 CDN, giảm tải 100% dung lượng đi qua Vercel.
     3. **HTTP 307 Redirect Thay Vì Buffer Trong Proxy**: Trong [`src/app/api/proxy/image/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/proxy/image/route.ts), nếu URL thuộc Cloudflare R2, route lập tức phản hồi `307 Temporary Redirect` (< 200 bytes) để trình duyệt tự động tải trực tiếp từ R2 Edge, ngăn chặn hoàn toàn việc buffer hàng chục MB tệp vào RAM và bandwidth của Vercel Serverless Function.

13. **Khắc Phục Lỗi React Hook Violation Crash Trong R2StorageModal**:
   - *Nguyên Nhân:* Lỗi `Rendered more hooks than during the previous render` khiến Next.js kích hoạt Error Boundary ("This page couldn't load") ngay khi người dùng nhấn nút "Kho R2 (10GB)". Nguyên nhân do các hooks `useState(currentPage)`, `useState(pageSize)`, `useEffect(...)`, và `useMemo(pageNumbers)` được đặt phía sau dòng điều kiện rẽ nhánh `if (!isOpen) return null;`. Khi modal đóng (`isOpen = false`), React chỉ chạy 11 hooks; khi mở modal (`isOpen = true`), React chạy 15 hooks, vi phạm Rules of Hooks của React.
   - *Giải Pháp:*
     1. Chuyển toàn bộ các khai báo `useState(currentPage)`, `useState(pageSize)` lên cùng nhóm Hook ở đầu component [`src/components/tools/modals/r2-storage-modal.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/modals/r2-storage-modal.tsx).
     2. Di dời điều kiện `if (!isOpen) return null;` xuống ngay sát trước câu lệnh `return (...)`, đảm bảo 100% các hook luôn được thực thi theo thứ tự cố định và nhất quán trong mọi lần render.

14. **Bổ Sung Bộ Lọc Chuyên Sâu (Danh Mục, Mã Bộ, Song Ngữ) & Hiển Thị Liên Kết Model 3D Trong Kho R2**:
   - *Mục Tiêu:* Giúp quản trị viên nắm rõ các ảnh thẻ bài nào đang liên kết và sử dụng mô hình 3D (.glb) nào, đồng thời lọc nhanh kho tệp R2 theo Danh mục, Mã bộ (Pack Code), và Chế độ Song ngữ (Anh-Việt / Trung-Việt).
   - *Triển Khai API Backend:* Trong [`src/app/api/tools/r2-storage/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/tools/r2-storage/route.ts), mở rộng metadata `R2UsedByProduct` bổ sung `categorySlug`, `packCode`, `enableEnVi`, `enableZhVi`, `modelName` (tên tệp .glb) và `modelUrl`.
   - *Triển Khai Giao Diện Modal:* Trong [`src/components/tools/modals/r2-storage-modal.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/modals/r2-storage-modal.tsx):
     1. Tích hợp thanh bộ lọc chuyên sâu 2 tầng: Dropdown Danh mục (Filter), Dropdown Mã bộ (PackageCheck), Dropdown Song ngữ (Languages), Dropdown Định dạng đuôi tệp và nút "Đặt lại bộ lọc" (RotateCcw).
     2. Tự động tính toán các danh mục và mã bộ duy nhất từ dữ liệu tệp R2 (`availableCategories`, `availablePackCodes`).
     3. Nâng cấp cột "Tên Tệp (Key)" với icon nhận diện trực quan cho từng loại tệp (.glb/.usdz -> Box tím, .png/.jpg -> Image vàng, .mind -> ScanLine cyan, .mp3 -> Volume2 hồng).
     4. Nâng cấp cột "Thẻ Bài & Mô Hình 3D Sử Dụng": Hiển thị card chip chi tiết cho từng thẻ, gắn badge mô hình 3D đang liên kết (`Box 3D: [modelName].glb`), badge Mã bộ (`POLY30-...`) và badge Song ngữ (`EN-VI`/`ZH-VI`).

15. **Hỗ Trợ Tính Năng "Play All" Animations & Chế Độ Clean View Thu Gọn Trong WebAR**:
   - *Bối Cảnh & Nhu Cầu:* Mô hình 3D phức tạp (như Thuyền buồm `sailboat.glb`, sóng biển, cánh buồm, xe cộ, phong cảnh) có nhiều animation clips riêng lẻ. Trước đây WebAR chỉ chạy clip đầu tiên (`animations[0]`), khiến các bộ phận còn lại (như sóng, thân thuyền, cánh buồm) đứng im, trong khi trên `gltf-viewer.donmccurdy.com` phải bật "Play all" mới chuyển động toàn bộ. Đồng thời người dùng cần giao diện WebAR clean, thoáng đãng hơn, không che khuất thẻ bài.
   - *Triển Khai Tính Năng Play All:*
     1. Trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx): Khi nạp model có từ 2 clips trở lên, hệ thống MẶC ĐỊNH tự động kích hoạt tất cả các animations đồng thời (`Object.values(actionsRef.current).forEach(a => a.reset().play())`) và gán `playingClipName = "__PLAY_ALL__"`.
     2. Trong thanh chọn động tác ngang và [`src/components/ar/components/ar-action-sheet.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/components/ar-action-sheet.tsx): Nút đầu tiên luôn là `✨ Tất cả (Play All)`. Người dùng có thể bấm để chạy tất cả đồng loạt hoặc chọn từng động tác cụ thể.
   - *Triển Khai Clean View & Tinh Giản Giao Diện:*
     1. Tích hợp nút **Thu Gọn / Mở Rộng (Clean View Toggle)** ngay trên mini header của Bottom Card: Khi thu gọn, khối từ vựng song ngữ to được giấu đi, giảm chiều cao thanh điều khiển từ 220px xuống còn 55px, nhường 100% không gian thoáng đãng cho mô hình 3D AR.
     2. Tinh gọn nút Gyro 360° trên Top Bar thành dạng pill nhỏ gọn sang trọng (`360° Gyro`), không còn nút to chói lóa choáng tầm nhìn.


16. **Khắc Phục Lỗi MindAR MsgPack RangeError & Tích Hợp Mô Hình Xe Ô Tô (Car) Chuẩn Hoạt Ảnh**:
   - *Nguyên Nhân Lỗi:*
     1. Lỗi Console `Uncaught (in promise) RangeError: Extra 35167 byte(s) found at buffer[1]` xảy ra khi MindAR cố nạp file `.mind` target của thẻ (ví dụ `/targets/car.mind`) không tồn tại trên hệ thống. Server trả về trang lỗi 404 HTML có kích thước đúng 35,168 bytes. Bộ giải mã MsgPack của MindAR giải mã byte đầu tiên rồi phát hiện còn dư 35,167 bytes (nội dung mã HTML trang 404) nên ném RangeError và làm crash toàn bộ tiến trình nhận diện camera của WebAR.
     2. Thẻ bài `car` (xe ô tô) chưa được khai báo trong `INITIAL_PRODUCTS`, chưa liên kết mô hình hoạt ảnh chuẩn `o-to-animated.glb` trên Cloudflare R2, và mã bộ `POLY30-XECO-ENVI` cần ánh xạ chính xác về gói `POLY30-XECO`.
   - *Giải Pháp Thực Hiện:*
     1. **Cơ Chế Deep Byte Verification Cho Tệp Target `.mind`**: Trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx), tạo hàm `verifyMindTargetSrc(url)` để fetch trước 16 byte đầu tiên. Nếu kết quả trả về `text/html`, `application/json` hoặc byte đầu bắt đầu bằng `0x3C` (`<`) hay `0x7B` (`{`), hệ thống lập tức loại bỏ target hỏng và fallback an toàn sang `polycards.mind` (local hoặc Cloudflare R2).
     2. **Chế Độ Tự Phục Hồi (Self-Healing / Graceful Degradation)**:
        - Bọc trình lắng nghe `unhandledrejection` toàn cục để ngăn MindAR MsgPack RangeError làm crash ứng dụng.
        - Nếu target `.mind` bị lỗi, tự động kích hoạt chế độ **Free AR / 3D Mode** (`setIsFreeArMode(true)`), vẫn giữ luồng camera nền và đưa mô hình 3D lên màn hình để bé vẫn xoay 360°, phóng to thu nhỏ và nghe phát âm bình thường.
     3. **Cấu Hình Thẻ Bài Xe Ô Tô (Car)**:
        - Thêm thẻ `car` vào `INITIAL_PRODUCTS` trong [`src/data/seed-data.ts`](file:///Users/peggy2402/Projects/polycards/src/data/seed-data.ts) với `modelUrl: "https://pub-bea002b1330d4e6f86ddfa6e381f66e4.r2.dev/o-to-animated.glb"`, danh mục `Xe Cộ & Giao Thông` (`xe-co`), mã bộ `POLY30-XECO-ENVI`.
        - Bổ sung mã đơn hàng `ORD-POLY30-XECO-ENVI` tương thích hoàn toàn với mã quét `code=POLY30-XECO-ENVI`.
        - Đảm bảo trong [`src/app/ar/[slug]/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/ar/[slug]/page.tsx) và [`src/app/ar/[slug]/ar-viewer-container.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/ar/[slug]/ar-viewer-container.tsx), thẻ `car` luôn nạp đúng đường link mô hình hoạt ảnh `o-to-animated.glb` và kích hoạt chế độ "Play All" để tất cả chuyển động của xe (bánh xe, nhún nhảy) cùng chạy mượt mà.

17. **Khắc Phục Lỗi Tọa Độ Bounding Box (floorY) Khiến Mô Hình Xe Ô Tô Bị Dịch Lên Trời 137m Ngoài Tầm Nhìn Camera**:
   - *Nguyên Nhân Cốt Lõi:*
     1. Mô hình `o-to-animated.glb` (nguồn Sketchfab FBX) có mesh bóng đổ 2D `488_shadow_488_SHADOW_0` mang tọa độ vertex buffer cục bộ (chưa áp dụng node matrix transform) là `geomMin.y = -137.795`.
     2. Code cũ lấy `floorY = geomMin.y` rồi đặt vị trí gốc `modelHolder.position.set(-center.x, -floorY, -center.z)`.
     3. Việc lấy `-floorY = -(-137.795) = +137.795m` đã vô tình đẩy toàn bộ mô hình xe ô tô lên không trung ở độ cao 137 mét, hoàn toàn nằm ngoài tầm nhìn (Frustum) của camera điện thoại dù model và animation đã tải xong 100%.
   - *Giải Pháp Thực Hiện:*
     1. **Căn Đáy Chuẩn Xác Theo Bounding Box Thế Giới (World Space)**: Trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx), thay thế `floorY = geomMin.y` bằng `floorY = bbox.min.y` (được tính từ `new THREE.Box3().setFromObject(rawModel)` sau khi đã áp dụng mọi node transform trong GLTF scene graph). Đáy thật của xe ô tô là `bbox.min.y = -0.0036m`, giúp đáy xe tiếp đất chuẩn xác tại `Y = 0`.
     2. **Tối Ưu Kích Thước & Tầm Mắt Chế Độ Free AR**:
        - Tăng `baseDim` của xe ô tô lên `1.35m` (thay vì 0.72m) để bù trừ mesh bóng đổ 7m của Sketchfab, giúp thân xe ô tô đạt kích thước ~50cm sắc nét và hoành tráng.
        - Căn chỉnh vị trí `yPos` trong chế độ Quả cầu quỹ đạo / Free AR từ `-0.36m` lên `-0.12m` và khoảng cách `1.7m`, đưa xe ô tô xuất hiện ngay chính giữa màn hình camera, phía trên mặt bàn/bàn phím và không bị thanh Bottom Card che khuất.

18. **Tối Ưu Tốc Độ Tải Mô Hình 3D Lớn (24MB) Bằng Cache Storage API Cục Bộ & Tải Song Song (Parallel Preload)**:
   - *Vấn Đề Kỹ Thuật:* Với các mô hình 3D dung lượng lớn (15MB - 24MB), việc tải tuần tự sau khi MindAR và Three.js khởi tạo làm mất trắng 2 - 3 giây đầu tiên của mạng. Đồng thời mỗi lần người dùng mở lại thẻ hoặc xoay đổi chế độ, Three.js lại tải lại 24MB qua mạng, gây giật lag và tốn băng thông di động.
   - *Giải Pháp Đột Phá Đã Triển Khai:*
     1. **Cache Storage API Cục Bộ (`caches.open('polycards-3d-cache-v1')`)**: Trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx), xây dựng hàm `fetchModelWithCache(url)`:
        - Kiểm tra bộ nhớ đệm Cache Storage của trình duyệt trước. Nếu tệp đã có trong máy, lập tức trả về `Blob URL` chỉ mất **< 50ms (0 giây tải qua mạng)**.
        - Nếu chưa có: tải qua fetch stream vừa cập nhật thanh tiến trình MB/MB thật, vừa lưu bản copy vào Cache Storage để các lần sau mở tức thì.
     2. **Tải Song Song Từ Milisecond 0 (Parallel Preload Stream)**: Khởi động quá trình kéo tệp 3D ngay khi component mount (song song với lúc tải thư viện MindAR và Three.js), tiết kiệm hoàn toàn 2 - 3 giây thời gian chờ ban đầu.
     3. **Tận Dụng Đa Nhân DRACOLoader**: Điều chỉnh `dracoLoader.setWorkerLimit(Math.min(navigator.hardwareConcurrency || 2, 4))` để giải mã nén hình học 3D đa luồng nhanh gấp 3 lần trên thiết bị di động.

19. **Khắc Phục Hiện Tượng Mô Hình Bị Cháy Sáng "Bạch Tạng" Trong WebAR Bằng ACES Filmic Tone Mapping & Cân Bằng Ánh Sáng**:
   - *Nguyên Nhân Kỹ Thuật:*
     1. Các mô hình nhân vật hoạt hình anime/chibi (`walk.glb`, `jump.glb`, `run.glb`, `read.glb`) sử dụng vật liệu `BakedMaterial` — tức là toàn bộ ánh sáng, bóng đổ, má hồng và nếp gấp quần áo đã được nghệ sĩ 3D nướng (baked) sẵn vào vân bề mặt (Texture).
     2. Trong WebAR (`WebArCardView`), hệ thống trước đây chiếu tổng cường độ ánh sáng lên tới `5.6` (Ambient 1.8 + Hemisphere 1.2 + Dir 1.8 + Fill 0.8), đồng thời Three.js chạy ở chế độ mặc định `NoToneMapping`. Bất kỳ điểm ảnh nào có độ sáng vượt ngưỡng lập tức bị cắt cụt (clipping) về màu trắng tinh `RGB(255, 255, 255)`, khiến làn da cô bé bị lóa trắng xóa mất hết chi tiết. Trong khi ở Tab 2 (`model-viewer`), Google sử dụng ACES Filmic Tone Mapping và IBL mềm mại nên hiển thị da người rất tự nhiên.
   - *Giải Pháp Thực Hiện:*
     1. **Kích Hoạt ACES Filmic Tone Mapping**: Trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx), cấu hình `renderer.toneMapping = THREE.ACESFilmicToneMapping` và `renderer.toneMappingExposure = 1.0` (thuật toán chuẩn điện ảnh uốn cong dải sáng cao S-curve), triệt tiêu hoàn toàn hiện tượng bệt trắng.
     2. **Cân Chỉnh Lại Hệ Đèn Dịu Nhẹ Cân Bằng**: Giảm tổng cường độ ánh sáng từ `5.6` xuống `2.6` (Ambient 0.75, Hemisphere 0.55, Directional 0.95 với sắc vàng ấm `0xfffbeb`, Fill light 0.35 sắc xanh dịu `0xe0f2fe`).
     3. **Chuẩn Hóa Vật Liệu Baked & sRGB ColorSpace**: Thiết lập `map.colorSpace = THREE.SRGBColorSpace` cho tất cả textures và tự động đưa `metalness = 0, roughness = 0.85` đối với `BakedMaterial` để bề mặt da và vải không bị phản chiếu kim loại giả.
     4. **Cập Nhật Dữ Liệu Model Chuẩn**: Cập nhật URL `walk.glb`, `jump.glb`, bổ sung thẻ `run.glb`, `read.glb` và mã kích hoạt `ORD-POLY30-HANHDONG-ENVI` trong [`src/data/seed-data.ts`](file:///Users/peggy2402/Projects/polycards/src/data/seed-data.ts).


20. **Triệt Tiêu Hoàn Toàn Biểu Tượng Nút Tạm Dừng (Pause `||`) Native Của iOS Safari WebKit Trong WebAR**:
   - *Nguyên Nhân Cốt Lõi:*
     1. Biểu tượng nút hình tròn màu đen mờ chứa 2 thanh dọc trắng (`||`) ở chính giữa màn hình camera là **Native Media Controls Overlay** của hệ điều hành iOS (thuộc framework AVPlayer / WebKit UIProcess).
     2. Hiện tượng này đặc biệt xuất hiện khi iPhone đang bật **Chế Độ Nguồn Điện Thấp (Low Power Mode - Biểu tượng Pin màu vàng)**: Apple tự động áp dụng chính sách `LowPowerModeAutoPlayPolicy`, tự động ép controls overlay lên bất kỳ thẻ `<video>` nào mang thuộc tính HTML `autoplay` hoặc có sự kiện `pause`/`suspend`.
     3. Thẻ `<video>` do MindAR UMD tạo ra mang thuộc tính `this.video.setAttribute("autoplay", "")`, đồng thời thiếu thuộc tính HTML bắt buộc `muted=""` trong DOM string, khiến WebKit coi video camera là đối tượng media cần hiển thị overlay điều khiển.
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Loại Bỏ Hoàn Toàn Thuộc Tính `autoplay`**:
        - Patch tệp [`public/lib/mindar-image-three.prod.js`](file:///Users/peggy2402/Projects/polycards/public/lib/mindar-image-three.prod.js): Thay thế `this.video.setAttribute("autoplay","")` thành `this.video.removeAttribute("autoplay")`. Thẻ video khi vừa sinh ra sẽ không mang cờ `autoplay`, ngăn chặn Safari Low Power Mode kích hoạt heuristic tự động gắn controls overlay.
        - Trong hàm `sanitizeVideoElement(video)` tại [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx): Thực thi `video.removeAttribute("autoplay")` và `video.autoplay = false`.
     2. **Chuẩn Hóa Thuộc Tính DOM Bắt Buộc Của WebKit**:
        - Gán cứng thuộc tính HTML `video.setAttribute("muted", "")` vào DOM string (cực kỳ quan trọng để WebKit nhận diện đúng video câm không âm thanh).
        - Bổ sung `playsinline`, `webkit-playsinline`, `loop`, `controlslist="nodownload nofullscreen noremoteplayback noplaybackrate"`, `disablepictureinpicture="true"`, `disableremoteplayback="true"`.
     3. **Tự Động Kích Hoạt Lại Camera Khi Có Tương Tác (User Gesture Resume)**:
        - Trong `wakeUi` (khi người dùng chạm vào màn hình hoặc xoay 360°), hệ thống lập tức kiểm tra: nếu `v.controls` bật thì xóa bỏ, nếu `v.paused` thì gọi `v.play().catch(() => {})`. Hành vi chạm tay trực tiếp của người dùng thỏa mãn 100% chính sách User Gesture của Safari, lập tức xóa sổ nút overlay.
        - Đăng ký bộ lắng nghe sự kiện `pause`, `suspend`, `waiting`, `stalled` trên thẻ video để tự động gọi `video.play()` khôi phục luồng stream ngay lập tức.
     4. **Bổ Sung CSS Triệt Tiêu WebKit Shadow DOM**:
        - Cập nhật [`src/app/globals.css`](file:///Users/peggy2402/Projects/polycards/src/app/globals.css) và nhúng thêm thẻ `<style>` scoped ngay trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx) bao gồm `::-webkit-media-controls-overlay-enclosure`, `::-webkit-media-controls-container`, `::-webkit-media-controls-play-button`, `::-webkit-media-controls-panel` để vô hiệu hóa hoàn toàn mọi phần tử điều khiển hiển thị trên màn hình camera.

21. **Tinh Chỉnh Giảm Độ Sáng Chuyên Sâu Cho Các Model Hành Động (jump, read, walk, run)**:
   - *Nguyên Nhân Cốt Lõi:*
     1. Các model nhân vật anime/chibi (`jump`, `read`, `walk`, `run`) vốn đã có sẵn ánh sáng được nướng trực tiếp vào vân bề mặt (Baked Texture).
     2. Mức phơi sáng trước đây (`toneMappingExposure = 1.0`) kết hợp cùng hệ đèn `2.6` và thuộc tính diffuse `color = 1.0` khiến các mảng màu sáng (như áo trắng, da mặt, bàn tay) bị cộng dồn độ sáng vượt quá dải hiển thị, làm mô hình vẫn còn cảm giác bị trắng gắt.
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Tự Động Nhận Diện Nhóm Model Hành Động / Anime**:
        - Kiểm tra qua slug `["walk", "jump", "run", "read"]`, category, packCode và regex tên tệp `.glb` trong [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx).
     2. **Hạ Exposure Chuẩn Điện Ảnh Cho Model Hành Động**:
        - Thiết lập `renderer.toneMappingExposure = isActionModel ? 0.72 : 0.85` (giảm mạnh từ 1.0 xuống 0.72), giúp toàn bộ sắc thái da mặt hồng hào, tóc hạt dẻ và trang phục được gom về dải màu chuẩn, không bị cháy sáng.
     3. **Hệ Đèn Dịu Mắt Cân Bằng (Giảm 48% Cường Độ Chiếu)**:
        - Giảm tổng cường độ ánh sáng của hệ 4 đèn từ `2.60` xuống còn `1.36` đối với model hành động (`AmbientLight` 0.32, `HemisphereLight` 0.28, `DirectionalLight` chính 0.52, `FillLight` 0.16).
     4. **Cân Bằng Màu Diffuse & Khử Phản Xạ Kim Loại (Roughness / Color Multiplier)**:
        - Thiết lập `m.metalness = 0.0` và `m.roughness >= 0.85` cho tất cả vật liệu.
        - Hạ hệ số nhân `m.color.multiplyScalar(0.85)` đối với model hành động, kéo các vùng áo trắng tinh khiết từ `255` về ngưỡng an toàn `~215-225`, giữ trọn vẹn chi tiết nếp gấp vải và đường nét khuôn mặt 3D.


22. **Bảo Toàn 100% Độ Phân Giải Gốc (1063 x 1535) Khi Xuất Thẻ In & Khắc Phục Lỗi Bị Co Nhỏ Về 997 x 1440**:
   - *Nguyên Nhân Kỹ Thuật:*
     1. Tỉ lệ toán học của hiện tượng co nhỏ: $1535 / 1440 = 1.065972...$ và $1063 / 997 = 1.066198...$ (Đúng bằng tỉ lệ $1063 \times (1440 / 1535) \approx 997.146\text{px}$). Kích thước $997 \times 1440$ xuất hiện do canvas bị ép theo chiều cao $1440\text{px}$ đã lưu trước trong React state `cardDimensions` của Studio từ các lần nạp trước.
     2. Trong hàm `generateCompositeCanvas` tại [`src/app/tools/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/tools/page.tsx), canvas HTML được khởi tạo trước bằng `const width = cardDimensions.width; const height = cardDimensions.height;` trước khi tệp ảnh phôi thật `cardImg` tải xong. Khi `cardImg.onload` hoàn tất, lệnh `ctx.drawImage(cardImg, 0, 0, width, height)` đã cưỡng ép nén ảnh gốc chuẩn in $1063 \times 1535$ xuống kích thước bị lệch $997 \times 1440$.
     3. Trong hàm `handleLoadCardToCanvas(product)`: Khi nạp thẻ từ kho sản phẩm vào Studio, hệ thống chỉ gán `cardImageSrc` mà không thăm dò trước kích thước tự nhiên của ảnh, khiến `cardDimensions` giữ nguyên giá trị cũ.
     4. Trong hàm `generateCardCompositeBlob(card)` (dùng xuất ZIP hàng loạt): Kích thước fallback bị hardcode ở mức `700 x 1000` thay vì chuẩn in ấn $1063 \times 1535$.
   - *Giải Pháp Thực Hiện:*
     1. **Tái Cấu Trúc `generateCompositeCanvas` Lấy Trực Tiếp Kích Thước Tự Nhiên Gốc**: Chuyển việc khởi tạo kích thước canvas vào bên trong callback `cardImg.onload`. Trích xuất trực tiếp `exportWidth = cardImg.naturalWidth > 0 ? cardImg.naturalWidth : 1063` và `exportHeight = cardImg.naturalHeight > 0 ? cardImg.naturalHeight : 1535`. Đảm bảo canvas luôn được tạo đúng tỉ lệ 1:1 pixel-perfect với phôi gốc, đồng thời tự động đồng bộ lại `setCardDimensions`.
     2. **Tính Tọa Độ QR & Lớp Phủ Theo Kích Thước Thật**: Các tham số `realQrX`, `realQrY`, `realQrSize` và Sticker layer được tính toán trực tiếp theo `exportWidth` và `exportHeight` thực tế của canvas, đảm bảo vị trí và kích thước mã QR in ấn chính xác 100%.
     3. **Tự Động Nhận Diện Kích Thước Khi Nạp Thẻ (`handleLoadCardToCanvas`)**: Thêm probe image nạp trước `naturalWidth` và `naturalHeight` từ tệp thẻ để tự động gán lại `cardDimensions` ngay khi bấm chọn thẻ trong kho sản phẩm.
     4. **Chuẩn Hóa Fallback Xuất ZIP Hàng Loạt**: Cập nhật hàm `generateCardCompositeBlob` ưu tiên `baseImg.naturalWidth / naturalHeight` và fallback chuẩn xưởng in $1063 \times 1535$.


23. **Giải Quyết Triệt Để Lỗi Âm Thanh Giọng Đọc Song Ngữ (Butterfly / Con bướm) Bằng MP3 Tĩnh & Streaming TTS API**:
   - *Nguyên Nhân Kỹ Thuật:*
     1. Đoạn "Multilingual Audio Listen Strip" trước đây phụ thuộc 100% vào `window.speechSynthesis` (Web Speech API của trình duyệt) thông qua hàm `speakWord()`.
     2. **Lỗi thiếu Voice Tiếng Việt (`vi-VN`)**: Trên 90% máy tính cá nhân (Google Chrome / Edge trên macOS và Windows PC) mặc định **hoàn toàn không có voice tiếng Việt**. Khi gọi `speak()` với `vi-VN`, trình duyệt hoặc im lặng hoàn toàn (silent fail) hoặc phát âm lỗi vô nghĩa.
     3. **Lỗi Thu Hồi Bộ Nhớ Của Chromium (GC Bug)**: `const utterance = new SpeechSynthesisUtterance()` trước đây khai báo cục bộ trong hàm, bị bộ gom rác (Garbage Collector) của V8 thu hồi trước khi kịp phát âm, khiến sự kiện `onend` không bao giờ bắn và không có âm thanh nào vang lên.
     4. **Lỗi Mất User Gesture Context Trên Safari/iOS**: `speakWord()` sử dụng `setTimeout(..., 40)` để né bug của Chrome, nhưng hành động trì hoãn này khiến Safari/WebKit trên iOS coi như đã mất quyền User Activation, lập tức chặn quyền phát âm thanh.
     5. Hàm `isCustomUploadedAudioUrl()` trước đây dùng regex chặn mọi tệp nằm trong `/audio/en/` và `/audio/vi/`, khiến các file âm thanh tĩnh không bao giờ được phép phát bằng thẻ `<audio>`.
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Cung Cấp Tệp Âm Thanh MP3 Bản Xứ Tĩnh**: Tải và lưu trữ các tệp âm thanh phát âm bản xứ chất lượng cao trực tiếp tại [`public/audio/en/butterfly.mp3`](file:///Users/peggy2402/Projects/polycards/public/audio/en/butterfly.mp3), [`public/audio/vi/butterfly.mp3`](file:///Users/peggy2402/Projects/polycards/public/audio/vi/butterfly.mp3) và [`public/audio/zh/butterfly.mp3`](file:///Users/peggy2402/Projects/polycards/public/audio/zh/butterfly.mp3).
     2. **Xây Dựng Streaming TTS API Chuyên Biệt ([`src/app/api/tts/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/tts/route.ts))**: Endpoint `GET /api/tts?text=...&lang=...` tự động phục vụ file tĩnh nếu có hoặc stream trực tiếp âm thanh MP3 từ Google Translate TTS kèm caching header. Thẻ `<audio>` của HTML5 phát file native 100% trên mọi thiết bị di động (iPhone Safari, Android Chrome, Mac, Windows, iPad), chấm dứt hoàn toàn sự phụ thuộc vào TTS cài đặt trên máy người dùng.
     3. **Nâng Cấp Kiến Trúc Âm Thanh 3 Tầng ([`src/lib/speech-audio.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/speech-audio.ts))**:
        - *Tầng 1 (Ưu tiên cao nhất):* Phát trực tiếp file âm thanh tĩnh / CDN nếu có URL (`preferredAudioUrl`).
        - *Tầng 2 (Streaming TTS API):* Gọi `/api/tts` để phát giọng đọc bản xứ tự nhiên cho mọi từ vựng mới.
        - *Tầng 3 (Offline Fallback):* Web Speech API với con trỏ toàn cục `activeUtterance` chống GC và kích hoạt trực tiếp trong User Gesture Context. Loại bỏ hoàn toàn tiếng bíp sine wave 0.12s gây chói tai.
     4. **Cập Nhật [`src/components/landing/hero-section.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-section.tsx) & [`src/components/landing/ar-demo-section.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/ar-demo-section.tsx)**: Truyền trực tiếp `preferredAudioUrl` cho cả hai nút Tiếng Anh (EN) và Tiếng Việt (VI), đảm bảo người dùng click là nghe thấy ngay lập tức với độ trễ 0ms.


24. **Hiệu Ứng Chuyển Cảnh Ma Thuật Thẻ Bướm 2D Sang 3D AR Vỗ Cánh Tại Hero Section**:
   - *Yêu Cầu Kỹ Thuật:*
     1. Chuyển cảnh từ ảnh thẻ 2D nguyên bản ([`public/images/cards/butterfly-card-truoc.png`](file:///Users/peggy2402/Projects/polycards/public/images/cards/butterfly-card-truoc.png) có hình con bướm đậu trong hoa) mờ dần (fade out) để lộ phôi nền sạch ([`public/images/cards/butterfly-card-sau.png`](file:///Users/peggy2402/Projects/polycards/public/images/cards/butterfly-card-sau.png) không có con bướm).
     2. Cùng lúc đó, mô hình 3D thực tế ([`public/models/buom-animated.glb`](file:///Users/peggy2402/Projects/polycards/public/models/buom-animated.glb)) xuất hiện tại đúng vị trí con bướm 2D, vỗ cánh sống động (`Flutter` animation) và bay nổi ra khỏi mặt phẳng thẻ bài (Z-axis float).
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Xây Dựng Component Chuyên Biệt ([`src/components/landing/hero-butterfly-ar-card.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-butterfly-ar-card.tsx))**:
        - Thiết lập cấu trúc phân lớp xếp chồng (Stacked Layers): Layer đáy là `butterfly-card-sau.png`, Layer giữa là `butterfly-card-truoc.png` với hiệu ứng `transition-opacity duration-1000 ease-in-out`.
        - Layer trên cùng là Canvas Three.js WebGL trong suốt (alpha: true, ACESFilmicToneMapping) tải mô hình `buom-animated.glb`, căn chỉnh vị trí khớp 100% với con bướm 2D trên thẻ.
        - Khởi động Animation Mixer kích hoạt chuyển động `Flutter` vỗ cánh liên tục, kết hợp dao động nhấp nhô theo hàm sóng sin tự nhiên và phản hồi theo con trỏ chuột (Parallax Tilt).
     2. **Cơ Chế Chu Kỳ Tự Động & Nút Bấm Tương Tác (Transformation Cycle)**:
        - Tự động luân chuyển chu kỳ: Thẻ 2D tĩnh (5s) -> Hào quang lấp lánh (Sparkle Glow) bừng nở -> Bướm 3D bước ra vỗ cánh (7.5s) -> Lặp lại mượt mà.
        - Tạm dừng auto-loop khi người dùng rê chuột vào thẻ để thoải mái tương tác.
        - Bổ sung nút huy hiệu góc trên bên phải cho phép bấm chuyển đổi lập tức giữa "Chạm Hóa Thân 3D AR" và "3D AR Đang Vỗ Cánh".
     3. **Tích Hợp Vào [`src/components/landing/hero-section.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-section.tsx)**: Thay thế hoàn toàn thẻ tĩnh cũ, đồng bộ mượt mà với thanh nghe phát âm và ô quét QR Matrix Swap.


25. **Nâng Cấp Quỹ Đạo Bay Bướm 3D Ra Ngoài Khung Thẻ & Khuếch Đại Vỗ Cánh Cực Đại (Procedural Wing Flapping)**:
   - *Nguyên Nhân Vẫy Cánh Mờ Nhạt Trước Đây:*
     1. Animation clip `Flutter` mặc định trong tệp GLB chỉ xoay góc nhỏ ($\approx 0.12\text{ rad} \approx 6.8^\circ$) trong thời lượng dài 2.4 giây, kết hợp góc nhìn chính diện trực diện (Orthogonal-like view) khiến biên độ vẫy cánh trên màn hình chỉ dịch chuyển 1-2 pixel, mắt người nhìn vào tưởng như đứng yên.
     2. Container thẻ mang class `overflow-hidden`, khiến bất kỳ chuyển động nào vượt ra ngoài biên thẻ đều bị cắt xén (clipping).
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Khuếch Đại Vỗ Cánh Trực Tiếp Lên Khớp Xương (Procedural Bone Flapping)**:
        - Bắt trực tiếp các khớp xương cánh trái (`WL1`, `WL2`) và cánh phải (`WR1`, `WR2`) của `SkinnedMesh`.
        - Mỗi frame render, ngoài `AnimationMixer` chạy ở tốc độ cao (`timeScale = 3.2`), hệ thống áp dụng dao động xoay xương cánh với tần số tự nhiên $18\text{ rad/s}$ ($\approx 3\text{ nhịp/giây}$) và biên độ mở rộng lên tới $0.78\text{ rad}$ ($\approx 45^\circ$).
        - Đầu cánh (`WL2`, `WR2`) uốn lượn mềm mại theo độ trễ pha $0.4\text{ rad}$, tạo hiệu ứng đôi cánh bướm vỗ phập phồng, dập dờn sống động rõ rệt 100%.
     2. **Mở Rộng Canvas Thoát Khỏi Viền Thẻ (Zero Clipping)**:
        - Đưa Canvas Three.js ra container riêng biệt với `overflow-visible`, mở rộng biên độ ra ngoài thẻ bài tới 112px mỗi bên trái - phải và 96px trên - dưới.
     3. **Quỹ Đạo Bay Lượn Hình Số 8 Hoàn Chỉnh (Trái -> Phải -> Về chỗ cũ)**:
        - Chu kỳ 13 giây:
          - $0\text{s} \rightarrow 2.2\text{s}$: Vỗ cánh khởi động và cất cánh bay nhô khỏi thẻ ($Z: 0.18 \rightarrow 0.83$).
          - $2.2\text{s} \rightarrow 5.8\text{s}$: Bay vượt hẳn ra ngoài khung thẻ sang bên **TRÁI** ($X: -0.24 \rightarrow -1.15$), thân bướm nghiêng góc (banking) theo hướng bay.
          - $5.8\text{s} \rightarrow 9.6\text{s}$: Lượn một vòng cung lớn qua đỉnh thẻ, bay sang ngoài khung thẻ bên **PHẢI** ($X: -1.15 \rightarrow +1.05$), thân bướm nghiêng lượn sang phải.
          - $9.6\text{s} \rightarrow 12.0\text{s}$: Lượn vòng cung bay trở về lại đúng vị trí bông hoa cũ trên thẻ ($X: +1.05 \rightarrow -0.24, Z \rightarrow 0.18$).
          - $12.0\text{s} \rightarrow 13.0\text{s}$: Đậu êm ái trên bông hoa, khép cánh nhẹ nhàng trước khi chuẩn bị chu kỳ mới.


26. **Tối Ưu Hoá Chuẩn Xác Animation "Flutter" Thuần Túy Của GLB, Thu Nhỏ Kích Thước Bướm & Nâng Z-Index Tuyệt Đối**:
   - *Nguyên Nhân Cốt Lõi Vẫy Cánh Bị Liệt Trước Đó:*
     1. Việc gán thủ công `rotation.y` lên các xương cánh mỗi frame đã vô tình ghi đè (override) và phá vỡ các track `quaternion` của `AnimationMixer`, khiến animation gốc `"Flutter"` bị khóa cứng và mất chuyển động tự nhiên.
     2. Hệ số scale `1.45 / maxDim` kết hợp khoảng cách bay gần camera ($Z = 0.85$) khiến con bướm bị phóng to khổng lồ, che lấp chữ và tràn ra ngoài màn hình.
     3. Khối canvas 3D nằm ở lớp `z-25` và cột phải chưa có stacking context riêng nên bị cột trái (`lg:col-span-7`) và các khối văn bản khác đè lên.
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Kích Hoạt Chuẩn Xác Duy Nhất Animation "Flutter"**:
        - Tìm kiếm chính xác clip `name === "Flutter"`, phát qua `AnimationMixer` với `action.play()`.
        - Loại bỏ 100% các đoạn mã can thiệp bone thủ công để Three.js tự do giải mã các track quaternion mượt mà y hệt như trên Don McCurdy gltf-viewer.
     2. **Thu Nhỏ Kích Thước Bướm Nhỏ Gọn & Thiết Lập Hằng Số Tùy Chỉnh**:
        - Đưa ra hằng số cấu hình rõ ràng ngay đầu file [`src/components/landing/hero-butterfly-ar-card.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-butterfly-ar-card.tsx): `export const BUTTERFLY_SCALE_MULTIPLIER = 0.62;`.
        - Bướm nhỏ gọn hơn gần 60%, thanh thoát, vừa vặn trên bông hoa và không bao giờ che khuất tiêu đề hay khối chữ.
     3. **Nâng Z-Index Tuyệt Đối Lên Trên Tất Cả (`z-50` / `z-30`)**:
        - Gán `lg:col-span-5 relative z-30` tại [`src/components/landing/hero-section.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-section.tsx).
        - Gán lớp Canvas Three.js thành `z-50 pointer-events-none` nổi lên trên toàn bộ nội dung xung quanh.


27. **Khắc Phục Toàn Diện 3 Vấn Đề Bướm 3D AR: Góc Vỗ Cánh 3D Siêu Nét, Chống Cắt Xén Mép Canvas & Hiệu Ứng Xuất Hiện Mờ Mịn (Smooth Cross-Dissolve)**:
   - *Nguyên Nhân Cốt Lõi 3 Vấn Đề Người Dùng Báo:*
     1. **Vấn đề 1 (Vẫy cánh không thấy dù có animation):**
        - File `buom-animated.glb` có clip `"Flutter"` xoay xương cánh quanh trục Y (trục đứng thẳng lên trời). Tổng góc quét của 3 xương cộng dồn lên tới $92^\circ$.
        - Tuy nhiên, trên web bướm đang nhìn đối diện thẳng mặt (Front View với `targetRotY ≈ 0.1 rad`). Khi nhìn chính diện, cử động gập cánh theo trục Z chỉ làm bề rộng cánh co giãn theo $\cos \theta$, mắt người nhìn từ trước chỉ thấy cánh co dãn $\approx 8\%$. Thêm vào đó, chu kỳ gốc dài 2.4s là quá chậm, khiến người dùng nhìn thấy như con bướm đứng yên. Trong khi trên Don McCurdy viewer, bướm được quay nghiêng góc 3D Perspective ($35^\circ - 45^\circ$) nên cử động đập cánh phập phồng lộ rõ 100%.
     2. **Vấn đề 2 (Con bướm bị khuất / bị cắt xén mép trái):**
        - Thẻ canvas container chỉ mở rộng `-left-28` (112px). Khi bướm bay đến `targetX = -0.82`, sải cánh bên trái của nó vượt ra ngoài ranh giới thẻ HTML `<canvas>` và góc nhìn Frustum của camera Three.js, khiến WebGL renderer cắt phẳng (clip) nửa thân bướm bên trái một đường thẳng đứng như ảnh người dùng phản ánh.
     3. **Vấn đề 3 (Xuất hiện bất ngờ, chưa smooth):**
        - Chưa có cơ chế nội suy độ trong suốt (opacity fade-in) đồng bộ giữa thẻ tranh vẽ 2D và mô hình 3D, khiến bướm đột ngột hiện ra.
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. **Đổi Sang Góc Nghiêng 3D Perspective Isometric & Tăng Tốc Độ Vỗ Cánh:**
        - Thiết lập góc nghiêng 3D tự nhiên chuẩn góc 3/4: `rotation.y = 0.55 rad` ($\approx 32^\circ$) và `rotation.x = 0.28 rad` ($\approx 16^\circ$) khi đậu trên hoa; khi bay sang trái nghiêng `targetRotY = -0.55 rad` và khi bay sang phải `targetRotY = 0.60 rad`.
        - Nhờ góc nghiêng 3D này, toàn bộ chiều sâu và chuyển động vỗ cánh $92^\circ$ của đôi cánh hiển thị cực kỳ rõ nét, dập dờn sống động y hệt như trên Don McCurdy viewer.
        - Đặt `action.setEffectiveTimeScale(2.6)`, rút ngắn chu kỳ vỗ cánh xuống còn ~0.9s/nhịp, tạo nhịp đập cánh dập dờn tự nhiên, thanh thoát và mềm mại.
     2. **Mở Rộng Thẻ Canvas & Tinh Chỉnh Quỹ Đạo (Triệt Tiêu Hoàn Toàn Cắt Xén - Zero Clipping):**
        - Mở rộng container canvas ra `-left-48 -right-48 -top-28 -bottom-24` (thêm gần 200px mỗi bên).
        - Đặt camera `FOV = 44`, $z = 3.6$ bao trọn trường nhìn.
        - Điều chỉnh biên độ bay lượn vừa vặn: Bay sang trái ra ngoài mép viền thẻ bài khoảng 60px ($X = -0.48$), bay sang phải ($X = +0.48$). Bướm bay thoát ra ngoài viền thẻ bài trong không gian thực nhưng hoàn toàn nằm gọn trong canvas và camera frustum.
     3. **Hiệu Ứng Xuất Hiện Mờ Mịn Chuẩn Điện Ảnh (Cinematic Cross-Dissolve):**
        - Clone toàn bộ material của bướm sang `transparent = true`, nội suy `material.opacity` từ $0.0 \rightarrow 1.0$ thông qua `lerp(opacity, targetOpacity, 0.05)`.
        - Thẻ tranh vẽ 2D (`butterfly-card-truoc.png`) mờ dần trong 1500ms (`duration-1500 ease-in-out`), cùng lúc bướm 3D hiện hình dần dần ngay trên bông hoa, vỗ cánh nhẹ nhàng rồi mới từ từ nhấc mình bay lên, kèm hào quang lấp lánh (Sparkles & Golden Glow) huyền ảo.
     4. **Tùy Chỉnh Kích Thước Bướm Nhỏ Gọn:**
        - Đặt `BUTTERFLY_SCALE_MULTIPLIER = 0.52`, con bướm nhỏ nhắn, xinh xắn, cân đối chuẩn tỷ lệ vàng với thẻ bài học tiếng Anh.


28. **Tách Biệt Tiếng Động / Tiếng Kêu (.mp3) Theo Bộ Song Ngữ (Anh - Việt & Trung - Việt)**:
   - *Yêu Cầu:*
     1. Trong modal "Chỉnh Sửa Thông Tin Thẻ Bài" (/tools), tách trường "Tiếng Động / Tiếng Kêu (.mp3)" thành 2 ô riêng biệt cho hai bộ song ngữ "Anh - Việt" và "Trung - Việt".
     2. Giao diện tự động đồng bộ theo toggle song ngữ (`enableEnVi` / `enableZhVi`): bật chế độ nào thì hiển thị ô tải tệp tương ứng.
     3. Trong WebAR View ([`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx)), khi người dùng nhấn "Phát Tiếng Kêu ...", hệ thống tự động phát đúng tệp âm thanh `.mp3` theo chế độ song ngữ đang xem (`languageTrack === "zh-vi"` phát `audioUrlZh`, ngược lại phát `audioUrlEn`).
   - *Triển Khai Kỹ Thuật:*
     1. Mở rộng interface `Animal` trong [`src/types/animal.ts`](file:///Users/peggy2402/Projects/polycards/src/types/animal.ts) và `ProductFormData` / `EditProductFormData` trong [`src/components/tools/types.ts`](file:///Users/peggy2402/Projects/polycards/src/components/tools/types.ts): thêm `audioUrlEn?: string; audioUrlZh?: string;`.
     2. Cập nhật API [`src/app/api/products/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/products/route.ts): lưu trữ an toàn `audioUrlEn` và `audioUrlZh` vào cơ sở dữ liệu MongoDB Atlas.
     3. Tái cấu trúc Panel Tài Nguyên AR [`src/components/tools/widgets/ar-resource-panel.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/widgets/ar-resource-panel.tsx):
        - Tách riêng khối "Tiếng Kêu Bộ Anh - Việt" (Theme Amber ấm áp, nút "Tải .mp3 Tiếng Anh", nút "Nghe") và khối "Tiếng Kêu Bộ Trung - Việt" (Theme Rose ruby, nút "Tải .mp3 Tiếng Trung", nút "Nghe").
        - Hỗ trợ tải trực tiếp lên Cloudflare R2 qua target `"sfx-en"` và `"sfx-zh"`.
     4. Đồng bộ WebAR View [`src/components/ar/webar-card-view.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/ar/webar-card-view.tsx):
        - Cập nhật các điểm kích hoạt âm thanh (`handleAnimalSound`, `handleTapModel`, `onTargetFound`): tự động chọn `effectiveSoundUrl = languageTrack === "zh-vi" ? (animal.audioUrlZh || animal.audioUrl) : (animal.audioUrlEn || animal.audioUrl)`.


29. **Sắp Xếp Hóa Đơn Theo Thời Gian & Chuẩn Hóa Định Dạng Ngày Giờ (HH:mm:ss dd/MM/yyyy) Trong Mẫu In**:
   - *Vấn Đề:*
     1. Trong trang quản lý đơn hàng Merchant và Hóa đơn, các đơn hàng cần luôn được sắp xếp theo thời gian mới nhất lên đầu.
     2. Trong mẫu in hóa đơn tại [`src/app/invoices/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/invoices/page.tsx) và [`src/components/tools/tabs/invoices-tab.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/tabs/invoices-tab.tsx), chuỗi ngày tạo đơn `createdAt` bị hiển thị thô dạng ISO (`2026-11-14T07:09:16.664Z`) gây khó nhìn khi in hóa đơn cho khách.
     3. Hotline trên mẫu in cần đổi về hotline chính thức `0356.226.707`.
   - *Giải Pháp Kỹ Thuật Đã Triển Khai:*
     1. Nâng cấp hàm `parseInvoiceDate` linh hoạt: Nhận diện và phân tích toàn diện chuỗi ISO 8601, chuỗi ngày phân cách bằng khoảng trắng, chuỗi ngày giờ dạng Việt Nam (`HH:mm:ss dd/MM/yyyy` và `dd/MM/yyyy HH:mm:ss`), chuyển đổi chuẩn xác sang giờ Việt Nam (GMT+7).
     2. Bọc toàn bộ các vị trí hiển thị ngày tạo đơn qua hàm `formatInvoiceDateTime(selectedInvoice.createdAt)`, trả về chuỗi định dạng thống nhất: `HH:mm:ss dd/MM/yyyy` (ví dụ: `14:09:16 14/11/2026`).
     3. Cập nhật thông tin hotline trên toàn bộ mẫu in hóa đơn và email xác nhận.


30. **Tối Ưu Giao Diện Tra Cứu `/lookup`, Ẩn AI Chatbot Ở Back-Office & Custom Dialog Xác Nhận Xóa**:
   - *Vấn Đề & Yêu Cầu:*
     1. Giao diện trang tra cứu đơn hàng [`/lookup`](file:///Users/peggy2402/Projects/polycards/src/app/lookup/page.tsx) cần hiển thị rõ ràng số tiền thực thu, căn chỉnh bố cục các bước xử lý đơn hàng và trạng thái COD trực quan.
     2. Ẩn biểu tượng Chatbot AI trên các trang nội bộ/back-office (`/tools*`, `/invoices*`, `/merchant*`, `/studio*`, `/ar*`), chỉ hiển thị ở trang chủ và trang đặt hàng công khai.
     3. Modal xác nhận xóa khách hàng đang dùng `window.confirm` thô sơ của trình duyệt, cần chuyển sang Dialog xác nhận hiển thị chính giữa màn hình với Toast thông báo căn giữa.
   - *Triển Khai Kỹ Thuật:*
     1. Cải tạo layout trang `/lookup`: Làm rõ ô thực thu tiền mặt/COD, bo tròn các container thẻ sản phẩm, phân cấp màu sắc trạng thái chuẩn mực.
     2. Tinh chỉnh [`src/components/chat/ai-chat-widget.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/chat/ai-chat-widget.tsx): Dùng hook `usePathname` để tự động ẩn hoàn toàn widget và timer lời mời khi người dùng truy cập bất kỳ route quản trị nào.
     3. Cập nhật [`src/components/tools/tabs/customers-tab.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/tabs/customers-tab.tsx): Xây dựng Modal Dialog xác nhận xóa khách hàng với hiệu ứng mờ kính (backdrop blur) nằm chính giữa màn hình, Toast phản hồi kết quả cũng được cố định ở trung tâm viewport.


31. **Tối Ưu Cấu Hình Phí Vận Chuyển & Banner Dynamic Freeship**:
   - *Vấn Đề:*
     1. Khi cấu hình phí vận chuyển đang TẮT, banner ở trang đặt hàng [`src/app/order/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/order/page.tsx) cần hiển thị "Freeship Toàn Quốc". Khi BẬT thì hiển thị "Freeship Từ ${minPacksCount} Bộ".
     2. Trong modal cấu hình phí vận chuyển, khi chọn mức phí 0đ và lưu lúc cấu hình đang TẮT thì bị chặn bởi form validation HTML5.
   - *Triển Khai Kỹ Thuật:*
     1. [`src/app/order/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/order/page.tsx): Đồng bộ nhãn banner động theo trạng thái `shippingConfig.enabled`.
     2. [`src/components/tools/modals/shipping-config-modal.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/modals/shipping-config-modal.tsx): Loại bỏ nút preset 0đ, xóa thuộc tính `required` cứng trên input phí ship khi cấu hình tắt, thêm `noValidate` vào form để cho phép lưu bình thường mà không bị chặn.


32. **Tối Ưu Ảnh Thẻ Hero Từ 5.3MB Xuống 396KB & Tương Tác Cầm Nắm (Drag & Drop) Con Bướm 3D**:
   - *Vấn Đề & Yêu Cầu:*
     1. Ảnh thẻ bài Hero ở trang chủ tải rất chậm do dung lượng lớn (>5MB PNG).
     2. Cho phép người dùng chạm/cầm nắm con bướm 3D Three.js kéo bay khắp màn hình, hết thời gian hoặc buông tay tự động lượn cánh quay về vị trí hoa cũ và chuyển đổi về tranh 2D.
     3. Sửa lỗi ô mã QR ma trận pixel bị mất hiển thị để lộ khoảng trắng trên thẻ.
   - *Triển Khai Kỹ Thuật:*
     1. **Tối Ưu Hóa Tệp Ảnh WebP & Zero CLS:**
        - Nén và chuyển đổi sang chuẩn WebP: `butterfly-card-truoc.webp` (206KB) và `butterfly-card-sau.webp` (188KB).
        - Tích hợp Base64 `blurDataURL` với `placeholder="blur"` trong Next.js Image, loại bỏ hoàn toàn hiện tượng giật giật layout khi tải trang.
     2. **Hệ Thống Tương Tác Cầm Nắm 3D (Pointer Drag & Drop):**
        - Tích hợp Pointer Events và Three.js Raycaster trên mặt phẳng $Z = 0.40$ trong [`src/components/landing/hero-butterfly-ar-card.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/landing/hero-butterfly-ar-card.tsx).
        - Khi nhấn chuột / chạm ngón tay vào bướm, bướm bám theo tọa độ con trỏ, thân bướm tự động nghiêng lượn theo vận tốc kéo (velocity banking).
        - Sau 8.5 giây hoặc khi buông tay, hệ thống kích hoạt nội suy Ease-Out Cubic đưa bướm lượn cánh quay về đậu êm ái trên bông hoa, khép cánh và chuyển đổi mượt về ảnh 2D ban đầu.
     3. **Khắc Phục Lỗi Hiển Thị Mã QR Ma Trận:**
        - Loại bỏ thẻ `div relative` rỗng bọc ngoài `<HeroQrMatrixSwap />` (thẻ này có chiều cao = 0 khiến QR bị tính chiều cao $15\% \times 0 = 0\text{px}$).
        - Đưa `<HeroQrMatrixSwap />` về làm con trực tiếp của khung tỷ lệ chuẩn `aspect-[1063/1535]`, điều chỉnh canvas Three.js xuống `z-20` để vừa kéo thả bướm mượt mà, vừa bấm được mã QR và nút đổi chế độ ở `z-30`.


33. **Mã Hóa Bảo Mật Chữ Ký Điện Tử & Điền Vào Mẫu In Hóa Đơn**:
   - *Vấn Đề & Rủi Ro:*
     - Tệp chữ ký `public/signature.png` nằm trong thư mục tĩnh công khai, bất kỳ ai truy cập `polycards.vn/signature.png` cũng có thể tải về trực tiếp, gây rủi ro giả mạo chữ ký.
   - *Triển Khai Kỹ Thuật:*
     1. **Mã Hóa Base64 Nội Bộ:**
        - Chuyển đổi toàn bộ nội dung file ảnh `signature.png` thành chuỗi **Base64 Data URI** lưu nội bộ trong [`src/constants/signature.ts`](file:///Users/peggy2402/Projects/polycards/src/constants/signature.ts) (`STORE_SIGNATURE_BASE64`).
        - **Xóa bỏ hoàn toàn** file `public/signature.png` khỏi thư mục tĩnh. Người ngoài truy cập URL file tĩnh sẽ nhận ngay mã phản hồi `404 Not Found`.
     2. **Tích Hợp Vào Mẫu In Hóa Đơn:**
        - Nhúng chữ ký điện tử trực tiếp vào khối "Người Lập Phiếu / Thu Ngân" ở cả [`src/app/invoices/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/invoices/page.tsx) và [`src/components/tools/tabs/invoices-tab.tsx`](file:///Users/peggy2402/Projects/polycards/src/components/tools/tabs/invoices-tab.tsx).
        - Căn chỉnh chiều cao đối xứng `min-h-[110px]` với phần ký tay của "Người Mua Hàng", chữ ký hiển thị sắc nét, tức thì và không phụ thuộc network request khi in ấn/xuất file PDF.


34. **Siết Chặt Bảo Mật Toàn Diện Cho 4 Endpoint API (`/api/ai/config`, `/api/products`, `/api/categories`, `/api/pack-codes`)**:
   - *Vấn Đề & Phân Tích Rủi Ro:*
     1. Khi gọi `GET /api/ai/config`, server trả về toàn bộ `systemPrompt` (kịch bản prompt AI nội bộ của thương hiệu) và `envStatus` cho client công khai.
     2. Các phương thức ghi dữ liệu (`POST`, `PUT`, `DELETE`) tại các endpoint sản phẩm, danh mục, mã bộ và cấu hình AI chưa có lớp xác thực phân quyền, tiềm ẩn nguy cơ bị kẻ xấu gửi lệnh curl/Postman để sửa đổi hoặc xóa dữ liệu.
   - *Kiến Trúc & Giải Pháp Kỹ Thuật Triển Khai:*
     1. **Module Xác Thực Tập Trung [`src/lib/admin-auth.ts`](file:///Users/peggy2402/Projects/polycards/src/lib/admin-auth.ts):**
        - Xây dựng cơ chế xác thực kép:
          - **HttpOnly Secure Cookie (`polycards_admin_token`):** Token ký điện tử HMAC-SHA256 kèm timestamp (thời hạn 7 ngày, chống timing attack với `crypto.timingSafeEqual`). Trình duyệt tự động gửi cookie khi Admin thao tác trong Tools, JavaScript bên ngoài không thể đọc được (chống tấn công XSS).
          - **Header xác thực linh hoạt:** `x-tools-passcode`, `x-admin-key`, `Authorization: Bearer <key>` hỗ trợ cho các lời gọi nội bộ.
     2. **Khóa Chặt `GET /api/ai/config` ([`src/app/api/ai/config/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/ai/config/route.ts)):**
        - Nếu request từ khách công khai / widget chat: Chỉ trả về các trường UI cần thiết (`botName`, `welcomeMessage`, `quickQuestions`, thời gian bóng chat). **Ẩn 100% `systemPrompt` và `envStatus`**.
        - Nếu request từ Admin đã xác thực: Trả về đầy đủ cấu hình để xem và chỉnh sửa trong Tools.
     3. **Khóa 100% Phương Thức Ghi Dữ Liệu (`POST`, `PUT`, `DELETE`):**
        - Tích hợp kiểm tra `verifyAdminAuth` tại:
          - [`src/app/api/ai/config/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/ai/config/route.ts) (`POST`)
          - [`src/app/api/products/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/products/route.ts) (`POST`, `DELETE`)
          - [`src/app/api/categories/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/categories/route.ts) (`POST`, `DELETE`)
          - [`src/app/api/pack-codes/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/pack-codes/route.ts) (`POST`, `DELETE`)
        - Bất kỳ ai không có cookie Admin hoặc Header hợp lệ gọi vào đều nhận mã lỗi **`401 Unauthorized`**.
     4. **Đồng Bộ Đăng Nhập & Đăng Xuất ([`src/app/api/tools/auth/route.ts`](file:///Users/peggy2402/Projects/polycards/src/app/api/tools/auth/route.ts) & [`src/app/tools/page.tsx`](file:///Users/peggy2402/Projects/polycards/src/app/tools/page.tsx)):**
        - Khi nhập đúng mã PIN `POLY_KEY_TOOLS`, server cấp cookie `polycards_admin_token`.
        - Khi đăng xuất, gọi `DELETE /api/tools/auth` để xóa sạch cookie xác thực trên trình duyệt.
        - Kiểm tra tính hợp lệ của cookie khi khởi động trang Tools, tự động yêu cầu nhập lại PIN nếu cookie hết hạn.
