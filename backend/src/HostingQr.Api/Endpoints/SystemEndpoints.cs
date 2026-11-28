using HostingQr.Application.Abstractions;
using HostingQr.Infrastructure.Data;
using System.Data.Common;

namespace HostingQr.Api.Endpoints;

public static class SystemEndpoints
{
    public static IEndpointRouteBuilder MapSystemEndpoints(this IEndpointRouteBuilder endpoints)
    {
        RouteGroupBuilder group = endpoints.MapGroup("/api").WithTags("System");

        group.MapGet("/ping", (IBackendInfoService infoService) =>
            Results.Ok(infoService.GetServiceInfo()))
            .WithName("Ping")
            .WithSummary("Returns a simple backend health payload.")
            .WithDescription("Useful as a first smoke test endpoint while the backend foundation is being built.")
            .Produces(StatusCodes.Status200OK);

        group.MapGet("/ready", async (IDbConnectionFactory connectionFactory, ILogger<Program> logger, CancellationToken cancellationToken) =>
        {
            try
            {
                await using DbConnection connection = (DbConnection)connectionFactory.CreateConnection();
                await connection.OpenAsync(cancellationToken);
                await using DbCommand command = connection.CreateCommand();
                command.CommandText = "select count(*) from schema_migrations;";
                int migrationCount = Convert.ToInt32(await command.ExecuteScalarAsync(cancellationToken));

                return migrationCount >= 15
                    ? Results.Ok(new { status = "ready", migrationCount })
                    : Results.Json(new { status = "unavailable" }, statusCode: StatusCodes.Status503ServiceUnavailable);
            }
            catch (Exception exception)
            {
                logger.LogError(exception, "Readiness check failed.");
                return Results.Json(new { status = "unavailable" }, statusCode: StatusCodes.Status503ServiceUnavailable);
            }
        })
            .WithName("Readiness")
            .WithSummary("Checks database connectivity and migration state.")
            .Produces(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status503ServiceUnavailable);

        return endpoints;
    }
}
