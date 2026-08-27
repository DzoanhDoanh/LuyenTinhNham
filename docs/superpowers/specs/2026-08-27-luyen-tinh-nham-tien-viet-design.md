# Thiết kế website luyện tính nhẩm tiền Việt

## Mục tiêu

Tạo một website cho người lớn luyện phản xạ cộng, trừ tiền Việt thông qua mô phỏng quầy thanh toán. Một phiên kéo dài 3 phút, hoạt động tốt trên máy tính và điện thoại, không cần tài khoản.

## Phạm vi phiên bản đầu

- Trang chào hiển thị thành tích gần nhất và nút bắt đầu.
- Phiên luyện xen kẽ hai dạng câu hỏi: cộng tổng hóa đơn và tính tiền thối lại.
- Mỗi hóa đơn có 2–4 mặt hàng với tên và giá thực tế.
- Độ khó tăng theo số câu đúng: ban đầu dùng bội số 1.000đ, sau đó thêm giá có 500đ và nhiều mặt hàng hơn.
- Người dùng nhập bằng bàn phím vật lý hoặc bàn phím số trên màn hình.
- Trả lời đúng/sai được báo ngay và tự chuyển câu để giữ nhịp.
- Sau 3 phút, hiển thị số câu đúng, tổng số câu, độ chính xác, tốc độ và kỷ lục.
- Lưu tối đa 10 phiên gần nhất trong `localStorage`.

## Luồng sử dụng

1. Người dùng mở trang và chọn “Bắt đầu 3 phút”.
2. Website tạo một hóa đơn và hỏi tổng tiền hoặc tiền cần thối.
3. Người dùng nhập số tiền và gửi đáp án.
4. Website phản hồi ngắn, cập nhật điểm, tăng độ khó khi đủ điều kiện rồi tạo câu tiếp theo.
5. Đồng hồ về 0 thì khóa nhập liệu, lưu kết quả và mở màn hình tổng kết.
6. Người dùng có thể luyện lại ngay.

## Kiến trúc

Ứng dụng frontend tĩnh dùng Vite, React và TypeScript. Logic tạo bài, chấm đáp án và xác định độ khó là các hàm thuần độc lập với giao diện để kiểm thử bằng Vitest. Trạng thái phiên nằm trong component chính; dữ liệu lịch sử chỉ đi qua một mô-đun `localStorage`. Không có backend, tài khoản hoặc đồng bộ thiết bị.

## Giao diện

Hướng mỹ thuật là một quầy tạp hóa Việt hiện đại, sáng và tập trung. Bảng màu gồm xanh mực `#12372A`, xanh lá `#2D6A4F`, vàng nhãn giá `#F4C95D`, đỏ dấu mộc `#D1495B`, giấy hóa đơn `#FFFDF5` và nền xanh nhạt `#EAF4EE`. Tiêu đề dùng `Be Vietnam Pro`; số tiền và dữ liệu dùng `Roboto Mono`; hệ thống font có phương án dự phòng để trang vẫn chạy khi ngoại tuyến.

Bố cục desktop chia hai phần: hóa đơn/quầy hàng ở trái và câu hỏi/bàn phím ở phải. Trên điện thoại, câu hỏi nằm ngay dưới hóa đơn, bàn phím số cố định trong luồng và các nút có vùng chạm tối thiểu 44px. Dấu ấn thị giác là hóa đơn giấy có mép răng cưa và dấu mộc đúng/sai, nhưng chuyển động chỉ dùng cho phản hồi đáp án và bị tắt khi người dùng chọn giảm chuyển động.

## Dữ liệu và quy tắc bài tập

- Giá mặt hàng nằm trong khoảng 5.000đ–200.000đ và luôn không âm.
- Cấp 1: 2 món, giá là bội số 1.000đ.
- Cấp 2: 3 món, giá có thể là bội số 500đ.
- Cấp 3: 4 món, giá có thể là bội số 500đ; tiền khách đưa chọn từ mệnh giá đủ lớn gần nhất.
- Câu tính tiền thối luôn có số tiền khách đưa lớn hơn hoặc bằng tổng hóa đơn.
- Đáp án chỉ nhận chữ số; dấu chấm, dấu phẩy và ký hiệu tiền được loại bỏ trước khi chấm.

## Xử lý lỗi và khả năng truy cập

- Dữ liệu lịch sử hỏng hoặc bị chặn sẽ được bỏ qua an toàn; phiên luyện vẫn hoạt động.
- Không cho gửi đáp án rỗng; hiển thị hướng dẫn ngắn thay vì làm mất câu hiện tại.
- Có nhãn truy cập cho đồng hồ, ô nhập và bàn phím số; trạng thái đúng/sai được thông báo qua vùng `aria-live`.
- Có focus rõ ràng, hỗ trợ `Enter`, `Backspace`, phím số và `Escape` để kết thúc sớm sau xác nhận.
- Tôn trọng `prefers-reduced-motion`.

## Kiểm thử và tiêu chí hoàn thành

- Kiểm thử hàm tạo bài đảm bảo đúng bội số, số món, tổng tiền và tiền thối không âm.
- Kiểm thử chuẩn hóa đáp án và tính chỉ số phiên.
- Build production hoàn tất không lỗi TypeScript.
- Kiểm tra thủ công một phiên trên kích thước desktop và mobile: bắt đầu, nhập bằng cả hai bàn phím, hết giờ, lưu và đọc lại lịch sử.

## Ngoài phạm vi

Không có đăng nhập, đồng bộ đám mây, bảng xếp hạng, âm thanh, bài nhân/chia, hệ thống bài học, quản trị mặt hàng hoặc mô phỏng tiền giấy có hình ảnh thật.