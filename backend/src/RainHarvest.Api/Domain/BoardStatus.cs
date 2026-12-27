using RainHarvest.Contracts;

namespace RainHarvest.Api.Domain;

/// <summary>
/// The board's own state from its latest telemetry. Only the newest one is kept, as
/// jsonb on the device; measurements worth charting are columns of <see cref="Reading"/>.
/// </summary>
public sealed record BoardStatus(
    DateTimeOffset ReportedAt,
    long? UptimeS,
    bool? Auto,
    bool? Pump1,
    bool? Pump2,
    string? PumpReason,
    bool? Lamp,
    double? SolarDeg,
    IReadOnlyDictionary<string, SensorReport>? Sensors)
{
    /// <summary>Null when the device sends none of these fields.</summary>
    public static BoardStatus? From(TelemetryPayload p, DateTimeOffset at) =>
        p is { UptimeS: null, Auto: null, Pump1: null, Pump2: null, PumpReason: null, Lamp: null, SolarDeg: null, Sensors: null }
            ? null
            : new BoardStatus(at, p.UptimeS, p.Auto, p.Pump1, p.Pump2, p.PumpReason, p.Lamp, p.SolarDeg, p.Sensors);
}
