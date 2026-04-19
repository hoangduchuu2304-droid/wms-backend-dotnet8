using System.Text.Json;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;

namespace HoangDucHuu_2123110406.Middleware;

public class IdempotencyMiddleware
{
    private readonly RequestDelegate _next;

    public IdempotencyMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, IIdempotencyService idempotencyService)
    {
        if (!HttpMethods.IsPost(context.Request.Method))
        {
            await _next(context);
            return;
        }

        var key = context.Request.Headers["Idempotency-Key"].ToString();
        if (string.IsNullOrWhiteSpace(key))
        {
            await _next(context);
            return;
        }

        var existing = await idempotencyService.GetAsync(key, context.Request.Path, context.Request.Method, context.RequestAborted);
        if (existing is not null)
        {
            context.Response.StatusCode = existing.StatusCode;
            context.Response.ContentType = "application/json";
            if (!string.IsNullOrWhiteSpace(existing.ResponseBody))
                await context.Response.WriteAsync(existing.ResponseBody);
            return;
        }

        var originalBody = context.Response.Body;
        await using var memoryStream = new MemoryStream();
        context.Response.Body = memoryStream;

        await _next(context);

        memoryStream.Position = 0;
        var responseText = await new StreamReader(memoryStream).ReadToEndAsync(context.RequestAborted);
        memoryStream.Position = 0;
        await memoryStream.CopyToAsync(originalBody, context.RequestAborted);
        context.Response.Body = originalBody;

        if (!string.IsNullOrWhiteSpace(key) && context.Response.StatusCode is >= 200 and < 500)
        {
            await idempotencyService.AddAsync(new RequestIdempotency
            {
                Key = key,
                Path = context.Request.Path,
                Method = context.Request.Method,
                ResponseBody = responseText,
                StatusCode = context.Response.StatusCode
            }, context.RequestAborted);
        }
    }
}
