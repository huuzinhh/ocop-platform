# HƯỚNG DẪN CÀI ĐẶT VÀ TRIỂN KHAI (SETUP GUIDE)

**Đề tài**: Xây dựng nền tảng thương mại điện tử và xúc tiến thương mại sản phẩm OCOP tích hợp Blockchain truy xuất nguồn gốc và AI gợi ý đặc sản vùng miền  
**Môi trường phát triển**: Windows 10/11 Local Development

---

## 1. Yêu cầu Cài đặt Trước (Prerequisites)
1. **Java Development Kit**: JDK 21 hoặc JDK 23
2. **Node.js**: v20+
3. **Python**: 3.11+ (cho `ai-service`)
4. **PostgreSQL**: v15+ (chạy trên port `5432`, user: `postgres`, pass: `123456`)
5. **n8n**: Chạy qua Docker hoặc `npx n8n` trên port `5678` (cho Chatbot AI)
6. **Git**: Đã cài đặt

---

## 2. Thiết lập Cơ sở Dữ liệu PostgreSQL

```sql
CREATE DATABASE ocop_db WITH OWNER postgres ENCODING 'UTF8';
```

Kiểm tra kết nối:
```bash
psql -U postgres -h localhost -d ocop_db
```

---

## 3. Cấu hình & Chạy Blockchain Local (Hardhat)

```powershell
cd "D:\Đồ án tốt nghiệp\blockchain"
npm install
npx hardhat node
```

Mở terminal mới để triển khai Smart Contract `OcopTraceability.sol`:
```powershell
cd "D:\Đồ án tốt nghiệp\blockchain"
npx hardhat run scripts/deploy.js --network localhost
```

---

## 4. Cấu hình & Chạy Backend (Spring Boot 3.x)

1. Kiểm tra cấu hình database, VNPay và Email trong `backend/src/main/resources/application.yml`.
2. Chạy backend:
   ```powershell
   cd "D:\Đồ án tốt nghiệp\backend"
   .\mvnw spring-boot:run
   ```
3. Kiểm tra:
   - Health check: `http://localhost:8080/api/health`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`

---

## 5. Cấu hình & Chạy AI Service (Python FastAPI)

```powershell
cd "D:\Đồ án tốt nghiệp\ai-service"
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```
- AI Service chạy tại: `http://localhost:5000`

---

## 6. Cấu hình & Chạy Frontend (React + Vite)

```powershell
cd "D:\Đồ án tốt nghiệp\frontend"
npm install
npm run dev
```
- Truy cập giao diện web tại: `http://localhost:5173`
