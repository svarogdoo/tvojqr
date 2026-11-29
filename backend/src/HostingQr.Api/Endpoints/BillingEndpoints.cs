using HostingQr.Application.Abstractions;
using Microsoft.AspNetCore.Authorization;

namespace HostingQr.Api.Endpoints;

public static class BillingEndpoints
{
    public static IEndpointRouteBuilder MapBillingEndpoints(this IEndpointRouteBuilder endpoints)
    {
        RouteGroupBuilder group = endpoints.MapGroup("/api/billing").WithTags("Billing");

        group.MapGet("/entitlement", [Authorize] async (IEntitlementService entitlementService, CancellationToken cancellationToken) =>
            Results.Ok(await entitlementService.GetCurrentEntitlementAsync(cancellationToken)))
            .WithName("GetCurrentEntitlement")
            .WithSummary("Returns the current user's active pricing tier entitlement.");

        group.MapGet("/manual-profile", [Authorize] async (ICurrentUserContext currentUserContext, IAdminClientRepository repository, CancellationToken cancellationToken) =>
        {
            var profile = await repository.GetBillingAsync(currentUserContext.GetCurrentUserId(), cancellationToken);
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        })
            .WithName("GetCurrentManualBillingProfile")
            .WithSummary("Returns the current user's owner-managed billing profile.");

        group.MapGet("/account-summary", [Authorize] async (ICurrentUserContext currentUserContext, IAdminClientRepository repository, CancellationToken cancellationToken) =>
        {
            var summary = await repository.GetAccountSummaryAsync(currentUserContext.GetCurrentUserId(), cancellationToken);
            return summary is null ? Results.NotFound() : Results.Ok(summary);
        })
            .WithName("GetCurrentAccountSummary")
            .WithSummary("Returns the current user's joined, menu, and owner-managed billing summary.");

        return endpoints;
    }
}
