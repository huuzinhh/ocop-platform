# NỀN TẢNG THƯƠNG MẠI ĐIỆN TỬ VÀ XÚC TIẾN THƯƠNG MẠI SẢN PHẨM OCOP TÍCH HỢP BLOCKCHAIN VÀ AI

> **Đề tài**: Xây dựng nền tảng thương mại điện tử và xúc tiến thương mại sản phẩm OCOP tích hợp Blockchain truy xuất nguồn gốc và AI gợi ý đặc sản vùng miền  
> **Sinh viên thực hiện**: Nguyễn Hữu Vinh  
> **Thời gian thực hiện**: 28/09/2026 – 09/12/2026

---

## 1. Giới thiệu Tổng quan
Hệ thống cung cấp giải pháp toàn diện xúc tiến thương mại và bảo vệ thương hiệu sản phẩm OCOP Việt Nam (Chương trình Mỗi xã một sản phẩm):
1. **Sàn thương mại điện tử OCOP**: Tìm kiếm, giỏ hàng, đặt hàng, quản lý đơn hàng, upload nhiều ảnh sản phẩm, quên mật khẩu qua Email và thanh toán **VNPay**.
2. **Bản đồ số GIS OCOP**: Bản đồ tương tác (Leaflet) hiển thị vùng nguyên liệu, nhà sản xuất và phân bố sản phẩm theo tỉnh/thành.
3. **Truy xuất nguồn gốc bằng Blockchain**: Smart Contract (`OcopTraceability.sol`) lưu trữ mã băm (hash) của từng lô hàng và chuỗi sự kiện sản xuất - vận chuyển, hỗ trợ quét & xác minh qua mã QR.
4. **AI Gợi ý đặc sản & Trợ lý ảo (n8n + Google Gemini)**:
   - **AI Recommendation Service** (Python FastAPI + TF-IDF / Cosine Similarity) gợi ý đặc sản tương đồng theo vùng miền và mô tả.
   - **Chatbot AI Agent** (n8n + Google Gemini + Postgres Chat Memory) tư vấn sản phẩm, kể câu chuyện văn hóa OCOP và tra cứu đơn hàng cá nhân.

---

## 2. Cấu trúc Thư mục

```text
├── ai-service/           # Dịch vụ AI gợi ý sản phẩm (Python FastAPI, port 5000)
├── backend/              # Mã nguồn Spring Boot 3.x (Java 23, port 8080)
├── blockchain/           # Smart Contract Solidity (OcopTraceability.sol) & Hardhat (port 8545)
├── frontend/             # Ứng dụng Web React + Vite + Ant Design + Leaflet (port 5173)
├── docs/                 # Toàn bộ tài liệu đặc tả, kiến trúc, cài đặt, kiểm thử
└── README.md             # Tài liệu tổng quan dự án
```

---

## 3. Yêu cầu Môi trường Khởi chạy
- **Java**: Oracle JDK / OpenJDK 21+ (Khuyến nghị JDK 23)
- **Node.js**: v20+
- **Python**: 3.11+ (cho `ai-service`)
- **PostgreSQL**: 15+ (chạy trên port `5432`)
- **n8n** (Docker hoặc npm): chạy trên port `5678` (cho Chatbot AI Agent)

---

## 4. Hướng dẫn Khởi chạy Từng bước

### Bước 1: Khởi tạo Cơ sở Dữ liệu
1. Mở PostgreSQL (port `5432`).
2. Tạo database `ocop_db`:
   ```sql
   CREATE DATABASE ocop_db WITH OWNER postgres ENCODING 'UTF8';
   ```

### Bước 2: Khởi chạy Blockchain Local (Hardhat)
```bash
cd blockchain
npm install
npx hardhat node
```
Mở terminal khác triển khai Smart Contract:
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

### Bước 3: Khởi chạy Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```
- API chạy tại: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### Bước 4: Khởi chạy AI Service (Python FastAPI)
```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```
- AI Service chạy tại: `http://localhost:5000`

### Bước 5: Khởi chạy Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Giao diện web truy cập tại: `http://localhost:5173`

---

## 5. Tài liệu Chi tiết
Xem thêm các tài liệu thiết kế và đặc tả trong thư mục `docs/`:
- [Yêu cầu hệ thống](docs/requirements.md)
- [Kiến trúc hệ thống](docs/architecture.md)
- [Thiết kế Cơ sở Dữ liệu](docs/database-design.md)
- [Đặc tả API](docs/api-specification.md)
- [Hướng dẫn Cài đặt](docs/setup-guide.md)
- [Hướng dẫn Kiểm thử](docs/testing-guide.md)
- [Nhật ký Tiến độ Hàng tuần](docs/weekly-progress.md)
- [Kịch bản Demo Bảo vệ](docs/demo-script.md)
