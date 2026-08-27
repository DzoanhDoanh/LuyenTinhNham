# Luyện Tính Nhẩm Tiền Việt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xây website mô phỏng quầy thanh toán để luyện cộng hóa đơn và tính tiền thối trong phiên 3 phút.

**Architecture:** Ứng dụng Vite + React + TypeScript một trang. Logic miền là hàm thuần có kiểm thử; component chính điều phối ba màn hình chào, luyện và tổng kết; lịch sử lưu cục bộ qua một mô-đun nhỏ.

**Tech Stack:** React, TypeScript, Vite, Vitest, CSS thuần, `localStorage`.

## Global Constraints

- Không backend, tài khoản hoặc đồng bộ thiết bị.
- Phiên mặc định kéo dài đúng 180 giây.
- Câu hỏi chỉ dùng cộng hóa đơn và tính tiền thối bằng VND.
- Nhập được bằng bàn phím vật lý và bàn phím số trên màn hình.
- Responsive, có focus rõ ràng, `aria-live` và hỗ trợ giảm chuyển động.
- Không thêm dependency ngoài bộ Vite React và Vitest cần cho kiểm thử.

---

### Task 1: Nền dự án và logic bài tập

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `src/vite-env.d.ts`
- Create: `src/game.ts`
- Test: `src/game.test.ts`

**Interfaces:**
- Produces: `createQuestion(level: 1 | 2 | 3, random?: () => number): Question`
- Produces: `normalizeMoneyInput(value: string): number | null`
- Produces: `calculateStats(correct: number, total: number, seconds: number): SessionStats`

- [ ] **Step 1: Tạo cấu hình Vite React TypeScript tối thiểu**

Dùng scripts `dev`, `build` và `test`; cài phiên bản mới nhất của `react`, `react-dom`, `vite`, `typescript`, `@vitejs/plugin-react`, `vitest`, `@types/react`, `@types/react-dom` bằng npm.

- [ ] **Step 2: Viết kiểm thử thất bại cho logic bài tập**

Kiểm tra số món theo cấp, giá chia hết cho bước tiền, tổng bằng tổng dòng hàng, tiền thối không âm, chuẩn hóa `"37.500đ"` thành `37500`, đầu vào rỗng thành `null`, và thống kê độ chính xác/tốc độ.

- [ ] **Step 3: Chạy kiểm thử để xác nhận trạng thái đỏ**

Run: `npm test -- --run`
Expected: FAIL vì `src/game.ts` chưa cung cấp các hành vi cần thiết.

- [ ] **Step 4: Viết logic tối thiểu để qua kiểm thử**

Định nghĩa `Product`, `LineItem`, `Question`, `SessionStats`; chọn sản phẩm từ danh sách cố định; tạo câu `total` hoặc `change`; dùng bước giá 1.000 cho cấp 1 và 500 cho cấp 2–3; chọn tiền khách đưa từ các mệnh giá đủ lớn.

- [ ] **Step 5: Chạy kiểm thử để xác nhận trạng thái xanh**

Run: `npm test -- --run`
Expected: tất cả test PASS.

### Task 2: Luồng phiên luyện và lưu lịch sử

**Files:**
- Create: `src/storage.ts`
- Create: `src/App.tsx`
- Create: `src/main.tsx`
- Test: `src/storage.test.ts`

**Interfaces:**
- Consumes: `createQuestion`, `normalizeMoneyInput`, `calculateStats` từ `src/game.ts`.
- Produces: `loadSessions(): SessionRecord[]`
- Produces: `saveSession(record: SessionRecord): SessionRecord[]`
- Produces: component mặc định `App`.

- [ ] **Step 1: Viết kiểm thử thất bại cho lịch sử**

Kiểm tra dữ liệu JSON hợp lệ được đọc, JSON hỏng trả `[]`, và khi lưu quá 10 phiên chỉ giữ 10 phiên mới nhất.

- [ ] **Step 2: Chạy kiểm thử để xác nhận trạng thái đỏ**

Run: `npm test -- --run src/storage.test.ts`
Expected: FAIL vì mô-đun lưu trữ chưa tồn tại.

- [ ] **Step 3: Cài đặt lưu trữ tối thiểu**

Dùng khóa `tinh-nham-vnd:sessions`; bọc đọc/ghi trong `try/catch`; xác thực dữ liệu đọc là mảng trước khi trả về.

- [ ] **Step 4: Xây ba trạng thái giao diện**

`home` hiển thị lời giới thiệu, kỷ lục và lịch sử; `playing` quản lý đồng hồ 180 giây, điểm, cấp độ, câu hỏi và nhập đáp án; `result` hiển thị thống kê và nút luyện lại. Gửi đáp án rỗng phải giữ nguyên câu và báo hướng dẫn qua `aria-live`.

- [ ] **Step 5: Hỗ trợ bàn phím vật lý**

Ô nhập nhận số, `Enter` gửi, `Backspace` xóa; các phím số trên màn hình dùng chung một hàm cập nhật. Hết giờ khóa gửi, lưu đúng một bản ghi rồi chuyển sang tổng kết.

- [ ] **Step 6: Chạy toàn bộ kiểm thử**

Run: `npm test -- --run`
Expected: tất cả test PASS.

### Task 3: Giao diện quầy thanh toán responsive

**Files:**
- Create: `src/styles.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: cấu trúc ba màn hình từ `App`.
- Produces: giao diện desktop/mobile hoàn chỉnh, không thay đổi API logic miền.

- [ ] **Step 1: Tạo token và kiểu chữ**

Khai báo biến CSS cho `#12372A`, `#2D6A4F`, `#F4C95D`, `#D1495B`, `#FFFDF5`, `#EAF4EE`; dùng `Be Vietnam Pro` cho tiêu đề và `Roboto Mono` cho số tiền với fallback hệ thống.

- [ ] **Step 2: Tạo bố cục hóa đơn và bàn phím**

Desktop chia hai cột; hóa đơn có mép răng cưa bằng CSS; bàn phím là lưới 3 cột với vùng chạm tối thiểu 44px; phản hồi đúng/sai dùng dấu mộc màu nhưng không phụ thuộc riêng vào màu.

- [ ] **Step 3: Hoàn thiện mobile và accessibility**

Ở chiều rộng nhỏ, chuyển về một cột, giữ câu hỏi và ô nhập trong vùng nhìn thấy; thêm `:focus-visible`; thêm media query `prefers-reduced-motion: reduce` để tắt animation.

- [ ] **Step 4: Build production**

Run: `npm run build`
Expected: Vite hoàn thành với exit code 0 và không lỗi TypeScript.

- [ ] **Step 5: Kiểm tra thủ công**

Run: `npm run dev -- --host 127.0.0.1`
Expected: có thể bắt đầu phiên, trả lời bằng bàn phím vật lý và bàn phím số, thấy phản hồi, kết thúc phiên và tải lại trang vẫn thấy lịch sử; bố cục không tràn ngang ở 375px.
