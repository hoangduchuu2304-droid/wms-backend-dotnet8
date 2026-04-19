using Microsoft.Extensions.Primitives;

namespace HoangDucHuu_2123110406.Middleware;

public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var traceId = context.TraceIdentifier;
        var path = context.Request.Path;
        var method = context.Request.Method;
        var user = context.User.Identity?.Name ?? "anonymous";
        var requestId = context.Request.Headers.TryGetValue("Idempotency-Key", out StringValues requestKey)
            ? requestKey.ToString()
            : string.Empty;

        using (_logger.BeginScope(new Dictionary<string, object?>
        {
            ["TraceId"] = traceId,
            ["RequestPath"] = path,
            ["RequestMethod"] = method,
            ["UserName"] = user,
            ["IdempotencyKey"] = requestId
        }))
        {
            _logger.LogInformation("Handling request {Method} {Path}", method, path);

            var startedAt = DateTime.UtcNow;
            await _next(context);
            var elapsedMs = (DateTime.UtcNow - startedAt).TotalMilliseconds;

            _logger.LogInformation(
                "Completed request {Method} {Path} with status {StatusCode} in {ElapsedMs}ms",
                method,
                path,
                context.Response.StatusCode,
                Math.Round(elapsedMs, 2));
        }
    }
}
