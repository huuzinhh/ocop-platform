# KỊCH BẢN DEMO BẢO VỆ ĐỒ ÁN (DEMO SCRIPT)

**Đề tài**: Nền tảng Thương mại điện tử và Xúc tiến thương mại sản phẩm OCOP tích hợp Blockchain và AI  
**Sinh viên thực hiện**: Nguyễn Hữu Vinh

---

## Trình tự Demo (Dự kiến 10 – 15 phút)

1. **Khởi động & Tổng quan Giao diện (2 phút)**:
   - Mở trang chủ (`http://localhost:5173`), giới thiệu danh mục sản phẩm OCOP 3–5 sao và bản đồ số GIS phân bố đặc sản vùng miền.
2. **Luồng Mua hàng & Thanh toán VNPay (3 phút)**:
   - Đăng nhập tài khoản khách hàng → Thêm sản phẩm vào giỏ hàng → Đặt hàng và chọn thanh toán **VNPay** → Thực hiện thanh toán trên Sandbox → Xem kết quả đơn hàng thành công.
3. **Luồng Chủ thể OCOP & Truy xuất nguồn gốc Blockchain (4 phút)**:
   - Đăng nhập tài khoản Chủ thể OCOP (`PRODUCER`) → Tạo lô sản xuất mới và thêm sự kiện sản xuất/đóng gói → Hệ thống ghi nhận mã băm lên Smart Contract `OcopTraceability.sol`.
   - Mở tính năng **Quét mã QR** → Hiển thị đầy đủ lịch sử lô hàng và trạng thái xác thực **Hợp lệ trên Blockchain**.
4. **AI Gợi ý đặc sản & Chatbot Trợ lý ảo n8n + Gemini (3 phút)**:
   - Xem mục **AI Gợi ý đặc sản tương đồng** trên giao diện trang chủ/sản phẩm (gọi `ai-service` port 5000).
   - Mở **ChatBotWidget**, đặt câu hỏi: *"Gợi ý đặc sản 5 sao"* và *"Kiểm tra đơn hàng của tôi"* → Chatbot trả lời kèm thẻ sản phẩm tương tác `[PRODUCT_CARD]` và thông tin đơn hàng thực tế từ Backend.
5. **Quản trị Admin (1–2 phút)**:
   - Đăng nhập tài khoản `ADMIN` → Xem Dashboard thống kê và duyệt chứng nhận OCOP.
