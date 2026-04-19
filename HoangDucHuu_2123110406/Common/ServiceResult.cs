namespace HoangDucHuu_2123110406.Common;

public record ServiceResult(bool IsSuccess, string? ErrorTitle = null, string? ErrorDetail = null)
{
    public static ServiceResult Success() => new(true);

    public static ServiceResult Failure(string errorTitle, string errorDetail)
        => new(false, errorTitle, errorDetail);
}

public record ServiceResult<T>(bool IsSuccess, T? Data = default, string? ErrorTitle = null, string? ErrorDetail = null)
{
    public static ServiceResult<T> Success(T data) => new(true, data);

    public static ServiceResult<T> Failure(string errorTitle, string errorDetail)
        => new(false, default, errorTitle, errorDetail);
}
