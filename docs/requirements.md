# ĐẶC TẢ YÊU CẦU HỆ THỐNG (SYSTEM REQUIREMENTS)

**Đề tài**: Xây dựng nền tảng thương mại điện tử và xúc tiến thương mại sản phẩm OCOP tích hợp Blockchain truy xuất nguồn gốc và AI gợi ý đặc sản vùng miền  
**Sinh viên thực hiện**: Nguyễn Hữu Vinh

---

## 1. Yêu cầu Chức năng (Functional Requirements)

1. **Quản lý Tài khoản & Phân quyền**:
   - Đăng ký, đăng nhập (JWT), cập nhật hồ sơ cá nhân, quên mật khẩu và đặt lại mật khẩu qua Email.
   - 3 vai trò: `CUSTOMER` (Khách hàng), `PRODUCER` (Chủ thể OCOP), `ADMIN` (Quản trị viên).
2. **Thương mại điện tử OCOP & Thanh toán VNPay**:
   - Xem, tìm kiếm, lọc sản phẩm theo danh mục, tỉnh/thành, hạng sao OCOP (3–5 sao).
   - Chủ thể OCOP đăng bán sản phẩm, upload nhiều hình ảnh.
   - Giỏ hàng, đặt hàng, theo dõi trạng thái đơn hàng và thanh toán trực tuyến qua cổng **VNPay**.
3. **Bản đồ số GIS OCOP**:
   - Hiển thị vị trí các chủ thể và đặc sản OCOP theo từng địa phương trên bản đồ tương tác Leaflet.
4. **Truy xuất nguồn gốc Blockchain & Mã QR**:
   - Tạo lô sản xuất (`ProductionBatch`), ghi nhận các sự kiện (`ProductionEvent`), băm dữ liệu và lưu lên Smart Contract `OcopTraceability.sol`.
   - Quét mã QR hoặc nhập mã lô để kiểm tra tính toàn vẹn dữ liệu giữa CSDL và Blockchain.
5. **AI Gợi ý đặc sản & Trợ lý ảo Chatbot**:
   - Gợi ý sản phẩm tương đồng bằng AI Service (TF-IDF + Cosine Similarity).
   - Chatbot AI (n8n + Google Gemini) tư vấn sản phẩm kèm thẻ tương tác `[PRODUCT_CARD]`, kể câu chuyện văn hóa OCOP và tra cứu đơn hàng cá nhân.
6. **Quản trị Hệ thống (Admin)**:
   - Kiểm duyệt chứng nhận OCOP, quản lý người dùng và xem thống kê Dashboard.

---

## 2. Yêu cầu Phi chức năng (Non-Functional Requirements)
- **Bảo mật**: Mật khẩu mã hóa BCrypt, xác thực API bằng JWT Bearer Token, bảo vệ giao dịch VNPay bằng chữ ký HMAC-SHA512.
- **Tính toàn vẹn dữ liệu**: Thông tin lô hàng truy xuất nguồn gốc được đối chiếu hash trực tiếp với Smart Contract trên Blockchain.
- **Hiệu năng & Trải nghiệm**: Giao diện SPA phản hồi nhanh (React + Vite + Ant Design), hỗ trợ responsive trên desktop và thiết bị di động.
