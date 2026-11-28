namespace HostingQr.Infrastructure.Assets;

public sealed record PreparedImageAsset(byte[] Bytes, string ContentType, string Extension);

public static class ImageCompressionDecision
{
    public static async Task<PreparedImageAsset> PrepareAsync(Stream stream, string originalFileName, string contentType, CancellationToken cancellationToken = default)
    {
        await using MemoryStream original = new();
        await stream.CopyToAsync(original, cancellationToken);
        byte[] originalBytes = original.ToArray();
        if (!HasValidSignature(originalBytes, contentType))
        {
            throw new ArgumentException("File content is not a valid image.");
        }

        return new PreparedImageAsset(originalBytes, contentType, GetSafeExtension(originalFileName, contentType));
    }

    private static bool HasValidSignature(byte[] bytes, string contentType) => contentType switch
    {
        "image/jpeg" => bytes.Length >= 3 && bytes[0] == 0xff && bytes[1] == 0xd8 && bytes[2] == 0xff,
        "image/png" => bytes.Length >= 8 && bytes.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a }),
        "image/webp" => bytes.Length >= 12 && bytes.AsSpan(0, 4).SequenceEqual("RIFF"u8) && bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8),
        "image/gif" => bytes.Length >= 6 && (bytes.AsSpan(0, 6).SequenceEqual("GIF87a"u8) || bytes.AsSpan(0, 6).SequenceEqual("GIF89a"u8)),
        _ => false,
    };

    private static string GetSafeExtension(string originalFileName, string contentType)
    {
        string expectedExtension = contentType switch
        {
            "image/jpeg" => ".jpg",
            "image/png" => ".png",
            "image/webp" => ".webp",
            "image/gif" => ".gif",
            _ => ".img",
        };

        string extension = Path.GetExtension(originalFileName).ToLowerInvariant();
        return contentType == "image/jpeg" && extension is ".jpg" or ".jpeg"
            ? extension
            : expectedExtension;
    }
}
