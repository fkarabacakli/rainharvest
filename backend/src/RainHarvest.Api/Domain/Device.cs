using System.Text.RegularExpressions;

namespace RainHarvest.Api.Domain;

public sealed partial class Device
{
    public const int MaxIdLength = 64;

    /// <summary>Letters, digits, '-' and '_' only, so ids are safe in MQTT topics and URLs.</summary>
    public static bool IsValidId(string id) => id.Length <= MaxIdLength && IdPattern().IsMatch(id);

    [GeneratedRegex("^[A-Za-z0-9_-]+$")]
    private static partial Regex IdPattern();

    /// <summary>The id the device uses in its MQTT topics, e.g. <c>node1</c>.</summary>
    public required string Id { get; init; }

    public required string Name { get; set; }

    /// <summary>The site (mahal) the device belongs to; null = unassigned, visible to admins only.</summary>
    public Guid? SiteId { get; set; }

    public bool IsOnline { get; set; }

    public DateTimeOffset? LastSeenAt { get; set; }

    // Actuator state as last reported by the device (MQTT "state"); the device is the source of truth.
    public bool PumpOn { get; set; }

    public bool Irrigating { get; set; }

    /// <summary>Tank lid, one of <see cref="Contracts.LidStates"/>; null when the device has none.</summary>
    public string? Lid { get; set; }

    public DateTimeOffset? StateReportedAt { get; set; }

    /// <summary>From the latest telemetry; null for devices that do not report it.</summary>
    public BoardStatus? Board { get; set; }

    public DateTimeOffset CreatedAt { get; init; }
}
