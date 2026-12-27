namespace RainHarvest.Api.Domain;

/// <summary>
/// One telemetry sample. Stored in the <c>readings</c> TimescaleDB hypertable,
/// partitioned by <see cref="ReceivedAt"/>; the key is (DeviceId, ReceivedAt).
/// A null measurement means the device has no such sensor or could not read it.
/// </summary>
public sealed class Reading
{
    public required string DeviceId { get; init; }

    /// <summary>Server receive time (UTC). The authoritative timestamp.</summary>
    public DateTimeOffset ReceivedAt { get; init; }

    /// <summary>Timestamp reported by the device; its clock may drift.</summary>
    public DateTimeOffset? DeviceTs { get; init; }

    public double? LevelPct { get; init; }

    public double? SoilPct { get; init; }

    public double? AirTempC { get; init; }

    public double? AirHumidityPct { get; init; }

    /// <summary>LDR reading, % of the ADC range.</summary>
    public double? Light1Pct { get; init; }

    public double? Light2Pct { get; init; }

    public int Rssi { get; init; }

    /// <summary>True when stored after an offline device replay.</summary>
    public bool IsRecovered { get; init; }
}
