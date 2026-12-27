using RainHarvest.Api.Domain;

namespace RainHarvest.Api.Features.Devices;

public sealed record DeviceDto(
    string Id,
    string Name,
    Guid? SiteId,
    bool IsOnline,
    DateTimeOffset? LastSeenAt,
    DateTimeOffset CreatedAt,
    ActuatorStateDto Actuators,
    BoardStatus? Board)
{
    public static DeviceDto From(Device d) => new(
        d.Id, d.Name, d.SiteId, d.IsOnline, d.LastSeenAt, d.CreatedAt,
        new ActuatorStateDto(d.PumpOn, d.Irrigating, d.StateReportedAt, d.Lid),
        d.Board);
}

/// <summary>As last reported by the device; ReportedAt is null until it reports, Lid is null without a lid.</summary>
public sealed record ActuatorStateDto(bool PumpOn, bool Irrigating, DateTimeOffset? ReportedAt, string? Lid = null);
