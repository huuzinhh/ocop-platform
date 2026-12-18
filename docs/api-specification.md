# ĐẶC TẢ API (API SPECIFICATION)

**Base URL Backend**: `http://localhost:8080`  
**Swagger UI**: `http://localhost:8080/swagger-ui.html`  
**Base URL AI Service**: `http://localhost:5000`

---

## 1. Nhóm API Backend (Spring Boot)

- **Health Check** (`HealthController`):
  - `GET /api/health` — Kiểm tra trạng thái hoạt động của Backend.
- **Xác thực & Tài khoản** (`AuthController`):
  - `POST /api/v1/auth/register` — Đăng ký tài khoản.
  - `POST /api/v1/auth/login` — Đăng nhập, trả về JWT Token.
  - `POST /api/v1/auth/forgot-password` — Gửi email đặt lại mật khẩu.
  - `POST /api/v1/auth/reset-password` — Xác nhận đặt lại mật khẩu mới.
  - `PUT /api/v1/auth/profile` — Cập nhật thông tin cá nhân.
- **Sản phẩm & Danh mục** (`ProductController`, `CategoryController`, `UploadController`):
  - `GET /api/v1/products` — Lấy danh sách sản phẩm (lọc, tìm kiếm, phân trang).
  - `GET /api/v1/products/{id}` — Chi tiết sản phẩm.
  - `GET /api/v1/products/ai-search` — Endpoint chuẩn hóa dữ liệu cho AI / n8n tra cứu.
  - `POST /api/v1/products` — Tạo sản phẩm mới (Producer).
  - `GET /api/v1/categories` — Danh sách danh mục OCOP.
  - `POST /api/v1/upload` — Upload hình ảnh sản phẩm.
- **Giỏ hàng, Đơn hàng & Thanh toán VNPay** (`CartController`, `OrderController`, `PaymentController`):
  - `GET / POST / PUT / DELETE /api/v1/cart` — Quản lý giỏ hàng.
  - `POST /api/v1/orders` — Tạo đơn hàng mới.
  - `GET /api/v1/orders/my-orders` — Lấy lịch sử đơn hàng của người dùng (dùng JWT, hỗ trợ cả n8n).
  - `POST /api/v1/payment/vnpay/create` — Tạo URL thanh toán VNPay.
  - `GET /api/v1/payment/vnpay/return` — Xử lý kết quả trả về từ VNPay.
- **Truy xuất nguồn gốc Blockchain** (`TraceController`):
  - `POST /api/v1/trace/batches` — Tạo lô sản xuất và ghi hash lên Smart Contract.
  - `POST /api/v1/trace/events` — Ghi nhận sự kiện sản xuất/vận chuyển.
  - `GET /api/v1/trace/{batchCode}` — Truy xuất thông tin lô hàng và đối chiếu xác thực Blockchain.
- **Bản đồ GIS & Quản trị** (`GisController`, `AdminCertificateController`, `AdminUserController`, `StatsController`):
  - `GET /api/v1/gis/producers` — Dữ liệu tọa độ chủ thể & sản phẩm trên bản đồ GIS.
  - `GET / PUT /api/v1/admin/certificates/**` — Duyệt chứng nhận OCOP.
  - `GET / PUT /api/v1/admin/users/**` — Quản lý người dùng.
  - `GET /api/v1/stats/**` — Thống kê doanh thu, đơn hàng, sản phẩm cho Dashboard.

---

## 2. Nhóm API AI Service (FastAPI - Port 5000)

- `GET /health` — Kiểm tra trạng thái AI Service.
- `GET /recommend/{product_id}` — Gợi ý các sản phẩm OCOP tương đồng dựa trên TF-IDF và Cosine Similarity.
