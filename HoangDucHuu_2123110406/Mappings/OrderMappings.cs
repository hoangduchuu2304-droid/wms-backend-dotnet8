using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Mappings;

public static class OrderMappings
{
    public static InboundOrderResponse ToResponse(this InboundOrder order)
        => new(
            order.Id,
            order.OrderNumber,
            order.WarehouseId,
            order.PartnerId,
            order.Status,
            order.ExpectedDate,
            order.CreatedAt,
            order.Lines.Select(l => new InboundOrderLineResponse(
                l.Id,
                l.ProductId,
                l.OrderedQty,
                l.ReceivedQty,
                l.BatchId,
                l.Condition)).ToList());

    public static OutboundOrderResponse ToResponse(this OutboundOrder order)
        => new(
            order.Id,
            order.OrderNumber,
            order.WarehouseId,
            order.PartnerId,
            order.Status,
            order.RequiredShipDate,
            order.CreatedAt,
            order.Lines.Select(l => new OutboundOrderLineResponse(
                l.Id,
                l.ProductId,
                l.RequestedQty,
                l.AllocatedQty,
                l.PickedQty,
                l.ShippedQty)).ToList());

    public static TransferOrderResponse ToResponse(this TransferOrder order)
        => new(
            order.Id,
            order.OrderNumber,
            order.FromWarehouseId,
            order.ToWarehouseId,
            order.Status,
            order.CreatedAt,
            order.Lines.Select(l => new TransferOrderLineResponse(l.Id, l.ProductId, l.Quantity)).ToList());
}
