# THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE DESIGN)

**Hệ quản trị CSDL**: PostgreSQL (`ocop_db`)

---

## Danh sách các Thực thể (Entities) trong Hệ thống

Dựa trên mã nguồn `backend/src/main/java/com/ocop/entity/`, hệ thống gồm **16 thực thể** chính:

1. **Người dùng & Phân quyền**:
   - `User` (`users`): Lưu thông tin tài khoản, mật khẩu mã hóa BCrypt, họ tên, số điện thoại, địa chỉ, token đặt lại mật khẩu.
   - `Role` (`roles`): Vai trò hệ thống (`CUSTOMER`, `PRODUCER`, `ADMIN`).
2. **Chủ thể & Địa phương**:
   - `Producer` (`producers`): Thông tin hợp tác xã / doanh nghiệp / chủ thể OCOP.
   - `Location` (`locations`): Dữ liệu địa lý (tỉnh/thành, tọa độ GIS).
3. **Sản phẩm & Chứng nhận OCOP**:
   - `Category` (`categories`): Danh mục sản phẩm OCOP.
   - `Product` (`products`): Thông tin sản phẩm, giá, đơn vị, số sao OCOP, mô tả, câu chuyện sản phẩm.
   - `ProductImage` (`product_images`): Danh sách nhiều hình ảnh cho mỗi sản phẩm.
   - `OcopCertificate` (`ocop_certificates`): Chứng nhận OCOP gắn với sản phẩm và quy trình Admin kiểm duyệt.
4. **Thương mại điện tử & Thanh toán**:
   - `Cart` (`carts`) & `CartItem` (`cart_items`): Giỏ hàng của người dùng.
   - `Order` (`orders`) & `OrderItem` (`order_items`): Đơn hàng và chi tiết từng sản phẩm trong đơn.
   - `Payment` (`payments`): Thông tin giao dịch thanh toán (hỗ trợ VNPay: `vnp_TxnRef`, `vnp_TransactionNo`, trạng thái).
   - `Shipment` (`shipments`): Thông tin vận chuyển và trạng thái giao hàng.
5. **Truy xuất nguồn gốc Blockchain**:
   - `ProductionBatch` (`production_batches`): Lô sản xuất gắn với `batchCode`, `txHash` trên Smart Contract.
   - `ProductionEvent` (`production_events`): Chuỗi sự kiện sản xuất/đóng gói/vận chuyển của lô hàng.
