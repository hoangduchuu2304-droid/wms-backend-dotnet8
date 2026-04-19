from docx import Document
from docx.shared import Pt
from datetime import datetime

output_path = r"d:/ASP.NET/HoangDucHuu_2123110406/HoangDucHuu_2123110406/PhanTichNghiepVu_WMS_HoangDucHuu.docx"

doc = Document()

style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)

doc.add_heading('PHÂN TÍCH NGHIỆP VỤ CHUẨN VẬN HÀNH', level=1)
doc.add_paragraph('Dự án: Warehouse Management System (WMS) - HoangDucHuu_2123110406')
doc.add_paragraph(f'Ngày cập nhật: {datetime.now().strftime("%d/%m/%Y %H:%M")}.')

doc.add_heading('1. Mục tiêu dự án', level=2)
for t in [
    'Số hóa toàn bộ quy trình nhập - xuất - chuyển - điều chỉnh tồn kho theo chuẩn vận hành thực tế.',
    'Đảm bảo dữ liệu tồn kho chính xác theo thời gian gần real-time, có khả năng truy vết và kiểm soát sai lệch.',
    'Cung cấp API backend .NET có thể tích hợp với app nội bộ, thiết bị quét mã và hệ thống ERP/TMĐT trong tương lai.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('2. Phạm vi nghiệp vụ (Business Scope)', level=2)
doc.add_paragraph('Trong phạm vi triển khai hiện tại:')
for t in [
    'Master Data: Product, Warehouse, Location, Batch, Partner, ReasonCode.',
    'Inventory Core: InventoryItem, StockTransaction, InventoryReservation.',
    'Chứng từ: InboundOrder, OutboundOrder, TransferOrder, AdjustmentDocument và các bảng line chi tiết.',
    'Quy trình chuẩn: Create -> Confirm -> Allocate/Receive -> Ship/Complete (theo từng phân hệ).',
    'Phân quyền vai trò: Operator, Supervisor, Admin bằng JWT Bearer Authentication.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_paragraph('Ngoài phạm vi hiện tại (đề xuất phase sau): Wave picking, ASN nâng cao, cycle count tự động, tích hợp 3PL/ERP.')

doc.add_heading('3. Vai trò người dùng (Stakeholders & Roles)', level=2)
rows = [
    ('Operator', 'Thao tác nhập/xuất/chuyển theo chứng từ, tra cứu tồn kho.'),
    ('Supervisor', 'Phê duyệt chứng từ nhạy cảm (approve adjustment, hoàn tất thao tác có ảnh hưởng lớn).'),
    ('Admin', 'Toàn quyền cấu hình và xử lý nghiệp vụ, quản trị dữ liệu và tài khoản.'),
    ('Kế toán/Kiểm soát', 'Đối chiếu transaction log, kiểm tra chênh lệch tồn kho.'),
]
for role, desc in rows:
    p = doc.add_paragraph()
    p.add_run(f'{role}: ').bold = True
    p.add_run(desc)

doc.add_heading('4. Quy trình nghiệp vụ chuẩn', level=2)

doc.add_heading('4.1 Inbound (Nhập kho)', level=3)
for t in [
    'B1. Tạo InboundOrder (Draft) với danh sách line sản phẩm, số lượng dự kiến, batch (nếu có).',
    'B2. Confirm chứng từ: khóa thông tin chính, chuyển trạng thái sang Confirmed.',
    'B3. Receive: hệ thống thực nhận hàng, put-away vào Location hợp lệ, tăng tồn InventoryItem.',
    'B4. Ghi StockTransaction loại Inbound cho từng biến động tồn.',
    'B5. Complete khi tất cả line đã nhận đủ theo quy định.'
]:
    doc.add_paragraph(t, style='List Number')

doc.add_heading('4.2 Outbound (Xuất kho)', level=3)
for t in [
    'B1. Tạo OutboundOrder (Draft) từ nhu cầu xuất.',
    'B2. Confirm chứng từ.',
    'B3. Allocate: giữ chỗ tồn kho (Reservation) theo FEFO/FIFO; tăng ReservedQuantity, chưa trừ OnHand.',
    'B4. Ship: trừ tồn thực tế (Quantity), đồng thời consume reservation.',
    'B5. Complete khi shipped đạt yêu cầu.'
]:
    doc.add_paragraph(t, style='List Number')

doc.add_heading('4.3 Transfer (Chuyển kho)', level=3)
for t in [
    'Tạo TransferOrder giữa 2 kho khác nhau, không cho from = to.',
    'Confirm chứng từ trước khi xử lý thực tế.',
    'Giai đoạn nâng cao có thể thêm InTransit/Receive tại kho đích để phản ánh lead time vận chuyển.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('4.4 Adjustment (Điều chỉnh tồn)', level=3)
for t in [
    'Tạo AdjustmentDocument (Draft) kèm ReasonCode và line điều chỉnh +/- số lượng.',
    'Supervisor/Admin thực hiện Approve.',
    'Complete: cập nhật tồn kho, ghi StockTransaction loại Adjust.',
    'Không cho phép complete nếu làm âm kho trái quy định.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('5. Business Rules cốt lõi', level=2)
for t in [
    'BR-01: Chứng từ chỉ được chuyển trạng thái theo đúng state machine, không nhảy bước.',
    'BR-02: Không allocate nếu đơn chưa Confirmed.',
    'BR-03: Không ship nếu không có reservation active hợp lệ.',
    'BR-04: ReservedQuantity không được vượt quá Quantity của InventoryItem.',
    'BR-05: Không cho phép điều chỉnh gây âm kho (trừ khi doanh nghiệp bật chính sách backorder/negative stock).',
    'BR-06: BatchId (nếu có) phải thuộc đúng ProductId trong cùng line.',
    'BR-07: Tổ hợp ProductId-LocationId-BatchId là duy nhất trong InventoryItem.',
    'BR-08: Mọi biến động tồn bắt buộc ghi vào StockTransaction để truy vết audit.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('6. Thiết kế dữ liệu (ERD logic)', level=2)
for t in [
    'Master: Products, Warehouses, Locations, Batches, Partners, ReasonCodes.',
    'Inventory: InventoryItems (OnHand/Reserved), StockTransactions (ledger), InventoryReservations.',
    'Documents: InboundOrders + Lines, OutboundOrders + Lines, TransferOrders + Lines, AdjustmentDocuments + Lines.',
    'Index quan trọng: SKU code, Warehouse code, Bin code, Order number, composite inventory key.',
    'Ràng buộc kiểu dữ liệu số lượng dùng decimal(18,3) để đảm bảo chính xác nghiệp vụ kho.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('7. Chuẩn API và bảo mật', level=2)
for t in [
    'API đã tổ chức theo REST và tách endpoint nghiệp vụ (confirm/allocate/ship/complete).',
    'Sử dụng DTO để giảm rủi ro circular reference và tách entity khỏi contract API.',
    'Trả lỗi nghiệp vụ bằng ProblemDetails (400/409/401/403 rõ nguyên nhân).',
    'JWT Authentication + Role Authorization cho Operator/Supervisor/Admin.',
    'Các endpoint nhạy cảm (approve/complete) giới hạn Supervisor/Admin.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('8. Chỉ số KPI vận hành đề xuất', level=2)
for t in [
    'Inventory Accuracy (%): độ khớp tồn hệ thống và tồn thực tế.',
    'Picking/Shipping Accuracy (%): tỷ lệ xuất đúng SKU-số lượng-lô.',
    'Order Lead Time: thời gian từ confirm đến ship.',
    'Dock-to-Stock Time: thời gian từ nhận hàng đến sẵn sàng xuất.',
    'Stock Aging/Near Expiry: tỷ lệ hàng cận date và tồn lâu ngày.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('9. Kịch bản kiểm thử end-to-end', level=2)
for t in [
    'Case 1: Inbound hoàn chỉnh -> tồn tăng, phát sinh transaction Inbound.',
    'Case 2: Outbound allocate + ship -> reserved tăng/giảm đúng, onhand giảm đúng.',
    'Case 3: Adjustment approved -> tồn cập nhật đúng, không âm kho.',
    'Case 4: Phân quyền -> Operator không approve được, Supervisor/Admin approve được.',
    'Case 5: Sai trạng thái -> API trả 409 với thông điệp rõ ràng.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('10. Rủi ro và khuyến nghị triển khai', level=2)
for t in [
    'Rủi ro dữ liệu sai do thao tác handheld không chuẩn -> cần SOP + đào tạo + bắt buộc scan barcode.',
    'Rủi ro race condition khi thao tác đồng thời -> bổ sung concurrency token (rowversion) ở phase tiếp theo.',
    'Rủi ro thiếu kiểm soát tích hợp -> chuẩn bị event/queue để đồng bộ ERP/sàn TMĐT.',
    'Khuyến nghị: bổ sung audit trail chi tiết user/time/ip cho môi trường production.'
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('11. Kết luận', level=2)
doc.add_paragraph(
    'Hệ thống hiện tại đã đạt mức vận hành tốt cho WMS backend của đồ án: có luồng chứng từ chuẩn, '
    'kiểm soát tồn kho theo transaction, phân quyền theo vai trò, và đủ khả năng mở rộng sang production. '
    'Để đạt mức enterprise hoàn chỉnh, nên bổ sung thêm cycle counting nâng cao, kiểm soát cạnh tranh dữ liệu, '
    'và tích hợp hệ thống bên ngoài theo kiến trúc event-driven.'
)

doc.save(output_path)
print(output_path)
