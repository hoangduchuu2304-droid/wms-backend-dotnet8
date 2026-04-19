$outputPath = "d:\ASP.NET\HoangDucHuu_2123110406\HoangDucHuu_2123110406\PhanTichNghiepVu_WMS_HoangDucHuu.docx"

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()
$selection = $word.Selection

function Add-Heading($text, $level = 1) {
    $selection.Style = "Heading $level"
    $selection.TypeText($text)
    $selection.TypeParagraph()
}

function Add-Paragraph($text) {
    $selection.Style = "Normal"
    $selection.TypeText($text)
    $selection.TypeParagraph()
}

function Add-Bullet($text) {
    $selection.Style = "Normal"
    $selection.Range.ListFormat.ApplyBulletDefault()
    $selection.TypeText($text)
    $selection.TypeParagraph()
    $selection.Range.ListFormat.RemoveNumbers()
}

Add-Heading "PHÂN TÍCH NGHIỆP VỤ CHUẨN VẬN HÀNH" 1
Add-Paragraph "Dự án: Warehouse Management System (WMS) - HoangDucHuu_2123110406"
Add-Paragraph ("Ngày cập nhật: " + (Get-Date -Format "dd/MM/yyyy HH:mm"))

Add-Heading "1. Mục tiêu dự án" 2
Add-Bullet "Số hóa toàn bộ quy trình nhập - xuất - chuyển - điều chỉnh tồn kho theo chuẩn vận hành thực tế."
Add-Bullet "Đảm bảo dữ liệu tồn kho chính xác theo thời gian gần real-time, có khả năng truy vết và kiểm soát sai lệch."
Add-Bullet "Cung cấp API backend .NET có thể tích hợp với app nội bộ, thiết bị quét mã và hệ thống ERP/TMĐT trong tương lai."

Add-Heading "2. Phạm vi nghiệp vụ (Business Scope)" 2
Add-Bullet "Master Data: Product, Warehouse, Location, Batch, Partner, ReasonCode."
Add-Bullet "Inventory Core: InventoryItem, StockTransaction, InventoryReservation."
Add-Bullet "Chứng từ: InboundOrder, OutboundOrder, TransferOrder, AdjustmentDocument và các bảng line chi tiết."
Add-Bullet "Quy trình chuẩn: Create -> Confirm -> Allocate/Receive -> Ship/Complete (theo từng phân hệ)."
Add-Bullet "Phân quyền vai trò: Operator, Supervisor, Admin bằng JWT Bearer Authentication."
Add-Paragraph "Ngoài phạm vi hiện tại (đề xuất phase sau): Wave picking, ASN nâng cao, cycle count tự động, tích hợp 3PL/ERP."

Add-Heading "3. Quy trình nghiệp vụ chuẩn" 2
Add-Heading "3.1 Inbound (Nhập kho)" 3
Add-Bullet "Tạo InboundOrder (Draft) với danh sách line sản phẩm, số lượng dự kiến, batch (nếu có)."
Add-Bullet "Confirm chứng từ: khóa thông tin chính, chuyển trạng thái sang Confirmed."
Add-Bullet "Receive: hệ thống thực nhận hàng, put-away vào Location hợp lệ, tăng tồn InventoryItem."
Add-Bullet "Ghi StockTransaction loại Inbound cho từng biến động tồn."
Add-Bullet "Complete khi tất cả line đã nhận đủ theo quy định."

Add-Heading "3.2 Outbound (Xuất kho)" 3
Add-Bullet "Tạo OutboundOrder (Draft) từ nhu cầu xuất."
Add-Bullet "Confirm chứng từ."
Add-Bullet "Allocate: giữ chỗ tồn kho (Reservation) theo FEFO/FIFO; tăng ReservedQuantity, chưa trừ OnHand."
Add-Bullet "Ship: trừ tồn thực tế (Quantity), đồng thời consume reservation."
Add-Bullet "Complete khi shipped đạt yêu cầu."

Add-Heading "3.3 Transfer (Chuyển kho)" 3
Add-Bullet "Tạo TransferOrder giữa 2 kho khác nhau, không cho from = to."
Add-Bullet "Confirm chứng từ trước khi xử lý thực tế."

Add-Heading "3.4 Adjustment (Điều chỉnh tồn)" 3
Add-Bullet "Tạo AdjustmentDocument (Draft) kèm ReasonCode và line điều chỉnh +/- số lượng."
Add-Bullet "Supervisor/Admin thực hiện Approve."
Add-Bullet "Complete: cập nhật tồn kho, ghi StockTransaction loại Adjust."
Add-Bullet "Không cho phép complete nếu làm âm kho trái quy định."

Add-Heading "4. Business Rules cốt lõi" 2
Add-Bullet "BR-01: Chứng từ chỉ được chuyển trạng thái theo đúng state machine, không nhảy bước."
Add-Bullet "BR-02: Không allocate nếu đơn chưa Confirmed."
Add-Bullet "BR-03: Không ship nếu không có reservation active hợp lệ."
Add-Bullet "BR-04: ReservedQuantity không được vượt quá Quantity của InventoryItem."
Add-Bullet "BR-05: Không cho phép điều chỉnh gây âm kho (trừ khi bật chính sách đặc thù)."
Add-Bullet "BR-06: BatchId (nếu có) phải thuộc đúng ProductId trong cùng line."
Add-Bullet "BR-07: Tổ hợp ProductId-LocationId-BatchId là duy nhất trong InventoryItem."
Add-Bullet "BR-08: Mọi biến động tồn bắt buộc ghi vào StockTransaction để truy vết audit."

Add-Heading "5. Chuẩn API & Bảo mật" 2
Add-Bullet "API tách endpoint nghiệp vụ theo hành động: confirm/allocate/ship/complete."
Add-Bullet "Dùng DTO để tách entity nội bộ khỏi contract API."
Add-Bullet "Lỗi nghiệp vụ trả về theo ProblemDetails (400/409/401/403)."
Add-Bullet "JWT Authentication + Role Authorization cho Operator/Supervisor/Admin."

Add-Heading "6. KPI đề xuất" 2
Add-Bullet "Inventory Accuracy (%)."
Add-Bullet "Picking/Shipping Accuracy (%)."
Add-Bullet "Order Lead Time."
Add-Bullet "Dock-to-Stock Time."
Add-Bullet "Stock Aging/Near Expiry."

Add-Heading "7. Kết luận" 2
Add-Paragraph "Hệ thống hiện tại đã đạt mức vận hành tốt cho WMS backend của đồ án: có luồng chứng từ chuẩn, kiểm soát tồn kho theo transaction, phân quyền theo vai trò, và đủ khả năng mở rộng sang production. Để đạt mức enterprise hoàn chỉnh, nên bổ sung cycle count nâng cao, concurrency token (rowversion), và tích hợp hệ thống bên ngoài theo event-driven architecture."

$doc.SaveAs([ref]$outputPath)
$doc.Close()
$word.Quit()

[System.Runtime.Interopservices.Marshal]::ReleaseComObject($selection) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($doc) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null

Write-Output $outputPath
