namespace HoangDucHuu_2123110406.Models;

public enum InboundOrderStatus
{
    Draft = 1,
    Confirmed = 2,
    PartiallyReceived = 3,
    Receiving = 4,
    Putaway = 5,
    Completed = 6,
    Cancelled = 7
}

public enum OutboundOrderStatus
{
    Draft = 1,
    Confirmed = 2,
    PartiallyAllocated = 3,
    Allocating = 4,
    Allocated = 5,
    PartiallyShipped = 6,
    Picking = 7,
    Packed = 8,
    Shipped = 9,
    Completed = 10,
    Cancelled = 11
}

public enum TransferOrderStatus
{
    Draft = 1,
    Confirmed = 2,
    InTransit = 3,
    Completed = 4,
    Cancelled = 5
}

public enum AdjustmentStatus
{
    Draft = 1,
    Approved = 2,
    Completed = 3,
    Cancelled = 4
}

public enum InventoryReservationStatus
{
    Active = 1,
    Released = 2,
    Consumed = 3,
    Cancelled = 4
}

public enum InventoryCondition
{
    Available = 1,
    Hold = 2,
    Damaged = 3,
    Quarantine = 4
}
