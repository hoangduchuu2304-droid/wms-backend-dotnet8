namespace HoangDucHuu_2123110406.DTOs;

public record InventoryKpiResponse(
    decimal TotalOnHand,
    decimal TotalReserved,
    int ExpiringBatchCount,
    int AgingInventoryCount,
    decimal OrderCompletionRate,
    double AverageOrderLeadTimeHours);
