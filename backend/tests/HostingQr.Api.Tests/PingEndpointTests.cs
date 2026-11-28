using System.Data;
using System.Net;
using System.Net.Http.Json;
using HostingQr.Infrastructure.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace HostingQr.Api.Tests;

public sealed class PingEndpointTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public PingEndpointTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetPing_ReturnsOkWithServiceName()
    {
        HttpClient client = _factory.CreateClient();

        HttpResponseMessage response = await client.GetAsync("/api/ping");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        PingResponse? payload = await response.Content.ReadFromJsonAsync<PingResponse>();

        Assert.NotNull(payload);
        Assert.Equal("HostingQr.Api", payload.Name);
        Assert.False(string.IsNullOrWhiteSpace(payload.Environment));
    }

    [Fact]
    public async Task GetReady_ReturnsUnavailableWithoutDatabaseConfiguration()
    {
        await using UnavailableDatabaseFactory factory = new();
        HttpClient client = factory.CreateClient();

        HttpResponseMessage response = await client.GetAsync("/api/ready");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
    }

    public sealed record PingResponse(string Name, string Environment, DateTimeOffset UtcTime);

    private sealed class UnavailableDatabaseFactory : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<IDbConnectionFactory>();
                services.AddSingleton<IDbConnectionFactory, UnavailableConnectionFactory>();
            });
        }
    }

    private sealed class UnavailableConnectionFactory : IDbConnectionFactory
    {
        public IDbConnection CreateConnection() => throw new InvalidOperationException("Database unavailable.");
    }
}
