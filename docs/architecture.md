# KIẾN TRÚC HỆ THỐNG (SYSTEM ARCHITECTURE)

**Đề tài**: Xây dựng nền tảng thương mại điện tử và xúc tiến thương mại sản phẩm OCOP tích hợp Blockchain truy xuất nguồn gốc và AI gợi ý đặc sản vùng miền

---

## 1. Kiến trúc Tổng thể

Hệ thống được thiết kế theo mô hình **Modular Monolith kết hợp Microservices phụ trợ**, tách biệt rõ ràng giữa các tầng:

1. **Tầng Giao diện (Frontend - React + Vite, Port 5173)**:
   - Giao diện thương mại điện tử, giỏ hàng, thanh toán VNPay, quản trị Admin/Producer, bản đồ số GIS (Leaflet), quét mã QR truy xuất nguồn gốc và `ChatBotWidget`.
2. **Tầng Nghiệp vụ Trung tâm (Backend - Spring Boot 3.x, Port 8080)**:
   - Xử lý xác thực JWT, phân quyền (`CUSTOMER`, `PRODUCER`, `ADMIN`), quản lý sản phẩm, ảnh sản phẩm, đơn hàng, tích hợp cổng thanh toán VNPay, gửi email đặt lại mật khẩu, giao tiếp với Smart Contract và cung cấp API cho AI/n8n.
3. **Tầng Dữ liệu (PostgreSQL, Port 5432)**:
   - Lưu trữ toàn bộ dữ liệu nghiệp vụ, tài khoản, sản phẩm, chứng nhận OCOP, đơn hàng, thanh toán và lịch sử chat của n8n.
4. **Tầng Blockchain (Hardhat Local Node, Port 8545)**:
   - Triển khai Smart Contract `OcopTraceability.sol` lưu trữ mã băm (SHA-256) của lô sản xuất và chuỗi sự kiện truy xuất nguồn gốc bất biến.
5. **Tầng AI & Tự động hóa**:
   - **AI Recommendation Service (`ai-service/`, Python FastAPI, Port 5000)**: Gợi ý sản phẩm OCOP tương đồng dựa trên TF-IDF và Cosine Similarity.
   - **n8n AI Agent (Port 5678)**: Điều phối Chatbot kết hợp Google Gemini, Postgres Chat Memory và Tool Calling gọi về Backend Spring Boot (`/api/v1/products/ai-search`, `/api/v1/orders/my-orders`).

---

## 2. Luồng Tương tác Chính

- **Luồng Thương mại điện tử & VNPay**: Frontend → Backend (`OrderController`, `PaymentController`) → VNPay Sandbox → Callback cập nhật trạng thái `Payment` & `Order`.
- **Luồng Truy xuất nguồn gốc Blockchain**: Producer tạo lô hàng & sự kiện → Backend (`TraceService`, `BlockchainService`) tính hash và ghi lên `OcopTraceability.sol` → Người dùng quét QR gọi `TraceController` để đối chiếu dữ liệu trên chuỗi.
- **Luồng AI Gợi ý sản phẩm**: Frontend (`aiApi.js`) → AI Service (`main.py` port 5000) → Lấy dữ liệu từ Backend → Tính toán độ tương đồng và trả về danh sách gợi ý.
- **Luồng Chatbot AI (n8n)**: `ChatBotWidget.jsx` → Webhook n8n (`POST /webhook/ocop-ai-agent`) → AI Agent (Google Gemini + Postgres Chat Memory) → Gọi Tool Backend → Trả về câu trả lời kèm thẻ `[PRODUCT_CARD:...]`.
