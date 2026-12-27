using RainHarvest.Api.Domain;

namespace RainHarvest.Api.Features.Telemetry;

/// <summary>A null measurement: the device has no such sensor or could not read it.</summary>
public sealed record ReadingDto(
    DateTimeOffset ReceivedAt,
    DateTimeOffset? DeviceTs,
    double? LevelPct,
    double? SoilPct,
    double? AirTempC,
    double? AirHumidityPct,
    double? Light1Pct,
    double? Light2Pct,
    int Rssi,
    bool IsRecovered)
{
    public static ReadingDto From(Reading r) => new(
        r.ReceivedAt, r.DeviceTs, r.LevelPct, r.SoilPct,
        r.AirTempC, r.AirHumidityPct, r.Light1Pct, r.Light2Pct, r.Rssi, r.IsRecovered);
}
