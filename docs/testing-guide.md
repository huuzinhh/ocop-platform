# HƯỚNG DẪN KIỂM THỬ (TESTING GUIDE)

---

## 1. Kiểm thử Unit Test (Backend)
Chạy bộ test có sẵn trong Backend (bao gồm `VnPayUtilTest.java`):
```powershell
cd "D:\Đồ án tốt nghiệp\backend"
.\mvnw test
```

## 2. Kiểm thử Luồng Nghiệp vụ (PowerShell Scripts)
Thư mục `scripts/` cung cấp sẵn các script kiểm thử API tự động:
- `test_auth.ps1` / `test_reg.ps1`: Kiểm thử đăng ký, đăng nhập và lấy JWT Token.
- `test_producer_flow.ps1` / `test_producer_products.ps1`: Kiểm thử luồng chủ thể OCOP tạo sản phẩm.
- `test_ecommerce.ps1`: Kiểm thử giỏ hàng và đặt hàng.
- `test_traceability_flow.ps1`: Kiểm thử tạo lô sản xuất, ghi sự kiện và truy xuất nguồn gốc Blockchain.
- `test_gis_flow.ps1`: Kiểm thử API bản đồ GIS.
- `test_admin_certificate_audit.ps1`: Kiểm thử Admin duyệt chứng nhận OCOP.
- `test_dashboard_stats.ps1`: Kiểm thử API thống kê Dashboard.

## 3. Kiểm thử Tích hợp (E2E)
1. **VNPay**: Tạo đơn hàng trên Frontend → Chuyển hướng sang cổng VNPay Sandbox → Thanh toán thử → Kiểm tra kết quả trả về tại `VnPayResultModal`.
2. **Blockchain & QR**: Tạo lô hàng mới → Kiểm tra transaction hash trên Hardhat node → Quét mã QR trên `QrScannerModal` để xác minh trạng thái hợp lệ.
3. **AI & Chatbot**: Mở trang chi tiết sản phẩm để kiểm tra mục gợi ý AI (port 5000); mở `ChatBotWidget` để hỏi về sản phẩm OCOP và kiểm tra tra cứu đơn hàng qua n8n (port 5678).
