# WMS Backend API - Hoang Duc Huu

## 1. Tổng quan đề tài
Đây là đồ án `ASP.NET Core Web API` mô phỏng hệ thống quản lý kho `WMS - Warehouse Management System`.

Mục tiêu của project là xây dựng backend quản lý các nghiệp vụ kho cơ bản và nâng cao như:
- quản lý sản phẩm, kho, vị trí lưu trữ, lô hàng
- quản lý tồn kho và lịch sử giao dịch kho
- nhập kho, xuất kho, chuyển kho, điều chỉnh tồn kho
- xác thực bằng `JWT`
- phân quyền theo vai trò `Operator`, `Supervisor`, `Admin`
- ghi nhận `Audit Log`
- hỗ trợ `Idempotency` cho các request `POST`

---

## 2. Công nghệ sử dụng
- `.NET 8`
- `ASP.NET Core Web API`
- `Entity Framework Core 8`
- `SQL Server / LocalDB`
- `JWT Authentication + Refresh Token`
- `Swagger / OpenAPI`
- `xUnit` cho test cơ bản
- `ILogger` + custom middleware logging

---

## 3. Cấu trúc chức năng chính
Project hiện có các nhóm API chính:
- `AuthController`
- `ProductController`
- `WarehousesController`
- `LocationsController`
- `BatchesController`
- `InventoryItemsController`
- `InboundOrdersController`
- `OutboundOrdersController`
- `TransferOrdersController`
- `AdjustmentDocumentsController`
- `StockTransactionsController`

Các luồng nghiệp vụ chính đã hỗ trợ:
- `Inbound Order`: Create -> Confirm -> Receive -> Complete
- `Outbound Order`: Create -> Confirm -> Allocate -> Ship -> Complete
- `Transfer Order`: Create -> Confirm -> Ship -> Complete
- `Adjustment Document`: Create -> Approve -> Complete

---

## 4. Yêu cầu môi trường
Cần chuẩn bị:
- `.NET SDK 8.0`
- `SQL Server` hoặc `LocalDB`
- `dotnet-ef` tool

### Kiểm tra SDK
```bash
dotnet --list-sdks
```

Nên thấy dòng tương tự:
```bash
8.0.420 [C:\Program Files\dotnet\sdk]
```

### Kiểm tra version đang dùng trong thư mục project
```bash
dotnet --version
```

Project đã có `global.json` để khóa SDK về `.NET 8`.

---

## 5. Cấu hình project
### Connection String
Cập nhật trong file `appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=HuuWmsDb;Trusted_Connection=True;TrustServerCertificate=True"
}
```

### JWT Configuration
Cập nhật trong `appsettings.json`:

```json
"Jwt": {
  "Issuer": "HuuWms",
  "Audience": "HuuWmsUsers",
  "Key": "CHANGE_THIS_IN_USER_SECRETS_OR_ENVIRONMENT_VARIABLES",
  "AccessTokenMinutes": 120
}
```

Khuyến nghị:
- thay `Jwt:Key` bằng chuỗi bí mật dài ít nhất `32 ký tự`
- nếu nộp bài/demo nội bộ, có thể dùng key demo đủ dài

Ví dụ key demo:

```json
"Key": "HuuWmsDemoSecretKey_2026_AtLeast32Chars"
```

---

## 6. Hướng dẫn chạy project
### Bước 1: Restore package
```bash
dotnet restore
```

### Bước 2: Build project
```bash
dotnet build
```

### Bước 3: Cập nhật database
Project hiện đã có migration cho `AppUser`, vì vậy chỉ cần chạy:

```bash
dotnet ef database update
```

Nếu máy chưa có EF CLI thì cài bằng:

```bash
dotnet tool install --global dotnet-ef
```

### Bước 4: Chạy project
```bash
dotnet run
```

---

## 7. Swagger
Khi chạy ở môi trường Development, mở Swagger tại:
- `https://localhost:{port}/swagger`
- hoặc `http://localhost:{port}/swagger`

---

## 8. Tài khoản đăng nhập demo
Sau khi chạy `database update`, hệ thống có seed sẵn 3 tài khoản:

| Username | Password | Role |
|---|---|---|
| operator | 123456 | Operator |
| supervisor | 123456 | Supervisor |
| admin | 123456 | Admin |

Lưu ý:
- password hiện được lưu dưới dạng `hash`
- dữ liệu user được seed sẵn trong database
- hệ thống hiện hỗ trợ `refresh token`
- admin có thể quản lý user qua `UsersController`

---

## 9. Hướng dẫn test nhanh trên Swagger
### Bước 1: Đăng nhập lấy token
Gọi API:
- `POST /api/Auth/login`

Body mẫu:

```json
{
  "username": "admin",
  "password": "123456"
}
```

Kết quả trả về sẽ có:
- `accessToken`
- `refreshToken`

Nếu access token hết hạn, có thể gọi:
- `POST /api/Auth/refresh`

Body mẫu:

```json
{
  "refreshToken": "your-refresh-token"
}
```

Khi muốn đăng xuất và vô hiệu hóa refresh token hiện tại, có thể gọi:
- `POST /api/Auth/logout`

Body mẫu:

```json
{
  "refreshToken": "your-refresh-token"
}
```

### Bước 2: Authorize Swagger
Nhấn nút `Authorize` và nhập:

```text
Bearer {accessToken}
```

### Bước 3: Tạo dữ liệu master
Nên test theo thứ tự:
1. `Product`
2. `Warehouse`
3. `Location`
4. `Batch`
5. `Partner` nếu cần
6. `ReasonCode` nếu cần

### Bước 4: Test nghiệp vụ nhập kho
Thứ tự gợi ý:
1. `Create Inbound Order`
2. `Confirm`
3. `Receive`
4. `Complete`

### Bước 5: Test nghiệp vụ xuất kho
Thứ tự gợi ý:
1. `Create Outbound Order`
2. `Confirm`
3. `Allocate`
4. `Ship`
5. `Complete`

### Bước 6: Test nghiệp vụ chuyển kho
Thứ tự gợi ý:
1. `Create Transfer Order`
2. `Confirm`
3. `Ship`
4. `Complete`

### Bước 7: Test điều chỉnh tồn kho
Thứ tự gợi ý:
1. `Create Adjustment Document`
2. `Approve`
3. `Complete`

### Bước 8: Dùng file HTTP có sẵn để test full flow
Project đã có file `HoangDucHuu_2123110406.http` chứa sẵn các request theo đúng luồng nghiệp vụ:
- login / refresh / logout
- tạo master data
- inbound flow
- outbound flow
- transfer flow
- adjustment flow
- KPI / stock transaction
- negative test cho duplicate order number, duplicate line, invalid role

Khuyến nghị khi test:
- chạy tuần tự từ trên xuống dưới
- sau mỗi bước `POST`, lấy `id` thực tế trả về để cập nhật cho request tiếp theo nếu cần
- cập nhật lại `@token`, `@refreshToken` sau bước login hoặc refresh
- nếu database đã có dữ liệu cũ, nên đổi `orderNumber`, `skuCode`, `code`, `batchNumber` để tránh lỗi trùng dữ liệu

---

## 10. Điểm nổi bật kỹ thuật
Project hiện đã có các điểm đáng chú ý sau:
- dùng `JWT Authentication`, `Refresh Token` và `Role-based Authorization`
- phân tầng `Controller / Service / Data`
- chuẩn hóa nhiều API bằng `DTO`
- transaction cho các luồng nghiệp vụ chính
- hỗ trợ `Audit Log`
- hỗ trợ `Idempotency Middleware`
- có `Global Exception Middleware`
- có `Request Logging Middleware`
- kiểm soát concurrency tồn kho bằng `RowVersion`
- seed sẵn user demo và xác thực qua database
- có API quản lý user cơ bản cho admin
- có KPI API phục vụ dashboard / báo cáo nhanh
- đã refactor các controller nghiệp vụ lớn theo hướng service-oriented hơn
- có test project cơ bản bằng `xUnit`

---

## 11. Những file/cấu hình quan trọng
- `Program.cs`: cấu hình DI, JWT, Swagger, middleware
- `Data/AppDbContext.cs`: cấu hình EF Core, entity, seed user
- `Controllers/`: các API controller
- `Services/`: xử lý nghiệp vụ
- `DTOs/WmsDtos.cs`: request/response DTO
- `appsettings.json`: cấu hình kết nối DB và JWT
- `global.json`: khóa SDK `.NET 8`

---

## 12. Lưu ý khi chấm bài / demo
- Project target `net8.0`
- Cần chạy `dotnet ef database update` trước khi `dotnet run`
- Nếu thay đổi model, cần tạo migration mới rồi update database
- Nếu Swagger login thành công nhưng API khác lỗi `401`, cần kiểm tra đã bấm `Authorize` và nhập đúng `Bearer {token}` chưa
- Nếu build lỗi do file `.exe` đang bị khóa, cần dừng tiến trình đang chạy project trước

---

## 13. Test project cơ bản
Project test đã được thêm ở thư mục:
- `HoangDucHuu_2123110406.Tests`

Chạy test bằng lệnh:

```bash
dotnet test ..\HoangDucHuu_2123110406.Tests\HoangDucHuu_2123110406.Tests.csproj
```

Hiện tại đã có test cơ bản cho:
- `ProductValidationService`
- `OutboundOrderService`

## 14. Hướng phát triển thêm
Nếu tiếp tục phát triển sâu hơn, có thể bổ sung tiếp:
- refresh token rotation đầy đủ hơn ở mức nâng cao (reuse detection, device/session tracking)
- quản lý phân quyền chi tiết theo permission
- integration test cho controller/API
- dashboard frontend cho KPI và báo cáo
- clean architecture sâu hơn với application/domain/infrastructure

---

## 15. Tác giả
- Họ tên: `Hoàng Đức Hữu`
- Mã sinh viên: `2123110406`
- Đề tài: `WMS Backend API`
