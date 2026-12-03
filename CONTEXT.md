# Ngữ Cảnh Dự Án: Sổ Sức Khỏe Gia Đình Đa Hồ Sơ (`lich-truc-cham-soc-dinh-hong-phong`)

- **Mã định danh (Slug):** `lich-truc-cham-soc-dinh-hong-phong`
- **Kho lưu trữ GitHub:** `https://github.com/longkeutn/lich-truc-cham-soc-dinh-hong-phong.git` (Branch: `main`)
- **Đường dẫn Next.js trong Vault:** `/brains/Brain Default/webapps/nextjs/lich-truc-cham-soc-dinh-hong-phong/`
- **Đường dẫn Google Apps Script (`clasp`) trong Vault (03 dự án):**
  - GAS #1 (`Lịch Trực Chăm Sóc - Đinh Hồng Phong`): `/brains/Brain Default/webapps/gas/lich-truc-cham-soc-dinh-hong-phong/` - Script ID: `1MTFA72_0Qu0az5dsj2akpjKji0wD5-P7B7WzyU3TvbJ3zP1qI_Z8vILn` (Deployment ID: `AKfycbxWvlOCwCzYC3eSSjms76R150X-kK1V3dyQKx5aE5x6zkETogYMiq4ykKRPQUFwq13x`)
  - GAS #2 (`Script_Suc khoe ong ba noi`): `/brains/Brain Default/webapps/gas/so-suc-khoe-ong-ba-noi/` - Script ID: `1iGMMFq0aMUpD4tyuGgVoOmkCRhJlI1FMQeG0pOIBBA94auXIKMcgc7Z6` (Deployment ID: `AKfycbxpTopog0S7n72cgYt2a6ZWEJTi6nOkILXIREFKjnomeqjyf4blU3CJy5YFd0aiuYP6`)
  - GAS #3 (`Sổ Sức Khỏe Gia Đình Nhỏ - Hà Nội`): `/brains/Brain Default/webapps/gas/so-suc-khoe-gia-dinh-nho/` - Script ID: `1olTjZFWjpciEyCanCOsm1jjEQUG6A31i1NAhSCxZriOkopXQ17EUowv4` (Deployment ID: `AKfycbwZ1BEh-KOG5Q7Pa5-j8xrLyB7qqVq_dR9EszXpLcQYvo8CKWpK4oTEypfMJJ3ChtCLuA`)
- **Công nghệ chính:**
  - **Frontend:** Next.js 15.1.7 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Lucide React, Recharts 2.15, Motion, `html-to-image`, `jspdf`.
  - **Backend & Lưu trữ:** Hỗ trợ kép (1) Google Apps Script Web App (`GOOGLE_SHEETS_WEBAPP_URL` - `Code.gs`) và (2) Google Sheets API qua Service Account (`GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`), kèm bộ nhớ dự phòng `MemoryStore` trong `lib/sheets.ts`.
- **Kiến trúc 2 Phiên bản Triển khai (Multi-Family Edition qua biến môi trường):**
  1. **Bản Mặc định (`Sổ Sức Khỏe Bố - Đinh Hồng Phong`):**
     - Hồ sơ chính: **Bố Đinh Hồng Phong** (`post_stroke_cranioplasty` - phục hồi chức năng sau đột quỵ & ghép sọ tại nhà).
     - Đầy đủ tính năng: Ghi huyết áp & sinh hiệu nhanh (hỗ trợ nhập bằng giọng nói `voiceVitalsParser.ts` và đọc phản hồi TTS `useSpeech.ts`), Đơn thuốc & bài tập phục hồi 4 buổi, Báo cáo lâm sàng in A4 (`ClinicalVitalsReportSection.tsx`), Sổ Thu Chi điều trị (`ExpenseTrackerView.tsx`), Lịch trực & Gia đình đồng hành.
  2. **Bản Gia đình Ông Bà Nội (`NEXT_PUBLIC_APP_MODE=family_standard` / `so-suc-khoe-ong-ba-noi.vercel.app`):**
     - Hồ sơ mặc định: **Bố Nguyễn Thành Đô** (`general_health` - theo dõi huyết áp, tim mạch) và **Mẹ Đoàn Thị Bạch Yến** (`thyroid_post_op` - theo dõi hậu phẫu tuyến giáp, liều Hormone Levothyroxine, mục tiêu ức chế TSH, chỉ số hóa sinh máu).
     - Hỗ trợ chuyển đổi linh hoạt giữa nhiều hồ sơ sức khỏe (`HealthProfileSwitcher.tsx`), đồng bộ 2 chiều với danh sách Thành viên gia đình (`MembersManagementModal.tsx`).
- **Cấu trúc Bảng tính Google Sheets (`lib/sheets.ts` & `Code.gs`):**
  - **5 bảng gốc:** `Shifts`, `Members`, `Settings`, `Contacts`, `Reminders`.
  - **5 bảng mở rộng V2.0 - V2.3:**
    - `VitalsLog` (14 cột): Nhật ký huyết áp, mạch, SpO2, nhiệt độ, đường huyết.
    - `CareRoutines` (14-16 cột): Đơn thuốc & bài tập phục hồi theo giai đoạn.
    - `DailyLogs` (8 cột): Trạng thái tích hoàn thành hàng ngày.
    - `Expenses` (13 cột): Sổ thu chi điều trị (bảo vệ bằng `expense_pin`).
    - `LabResults` (8 cột JSON linh hoạt) + tương thích đọc/ghi trực tiếp 2 bảng lịch sử tuyến giáp của Mẹ Bạch Yến: **`Data` (24 cột)** và **`BiochemistryData` (23 cột)**.
- **Quy ước kỹ thuật bắt buộc:**
  - Phân tách dữ liệu đa hồ sơ bằng tiền tố `p_<profileId>__` trên ID bản ghi (`ensureRecordProfilePrefix`, `filterRecordsByProfile`). Hồ sơ mặc định `'father'` giữ nguyên ID không tiền tố để tương thích ngược 100%.
  - **Đồng bộ tự động 4 đích mỗi khi cập nhật tính năng hoặc sửa lỗi:** Luôn đồng bộ khớp 100% giữa (1) `webapps/gas/lich-truc-cham-soc-dinh-hong-phong/Code.js`, (2) `webapps/gas/so-suc-khoe-ong-ba-noi/Mã.js`, (3) `Code.gs` ở thư mục gốc repo Next.js và (4) hằng số `APPS_SCRIPT_5_SHEETS_CODE` trong `components/GoogleSheetGuideModal.tsx`, sau đó tự động chạy `clasp push -f` + `clasp deploy` cho cả 2 dự án GAS và `git push origin main`.
  - Khai báo mọi React Hook phía trên câu lệnh thoát sớm `if (!isOpen) return null;`.
