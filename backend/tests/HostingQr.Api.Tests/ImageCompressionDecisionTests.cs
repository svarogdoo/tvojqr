using HostingQr.Infrastructure.Assets;

namespace HostingQr.Api.Tests;

public sealed class ImageCompressionDecisionTests
{
    [Fact]
    public async Task PrepareAsync_KeepsSmallOriginalImage()
    {
        byte[] bytes = Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");
        using MemoryStream stream = new(bytes);

        PreparedImageAsset prepared = await ImageCompressionDecision.PrepareAsync(stream, "tiny.png", "image/png");

        Assert.Equal("image/png", prepared.ContentType);
        Assert.Equal(".png", prepared.Extension);
        Assert.Equal(bytes.Length, prepared.Bytes.Length);
    }

    [Fact]
    public async Task PrepareAsync_RejectsInvalidSmallImageContent()
    {
        using MemoryStream stream = new([1, 2, 3, 4]);

        ArgumentException exception = await Assert.ThrowsAsync<ArgumentException>(() =>
            ImageCompressionDecision.PrepareAsync(stream, "fake.png", "image/png"));

        Assert.Equal("File content is not a valid image.", exception.Message);
    }

}
