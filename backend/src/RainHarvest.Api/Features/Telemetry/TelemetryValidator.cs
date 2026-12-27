using RainHarvest.Contracts;

namespace RainHarvest.Api.Features.Telemetry;

/// <summary>
/// Physical-range checks. A reading outside these bounds means a wiring,
/// calibration or firmware fault; storing it would corrupt averages and rules.
/// Missing values are fine: not every device has every sensor.
/// </summary>
public static class TelemetryValidator
{
    public const int MaxTextLength = 64;
    public const int MaxSensors = 16;

    public static IReadOnlyList<string> Validate(TelemetryPayload p)
    {
        var errors = new List<string>();

        Check(errors, nameof(p.LevelPct), p.LevelPct, 0, 100);
        Check(errors, nameof(p.SoilPct), p.SoilPct, 0, 100);
        Check(errors, nameof(p.AirTempC), p.AirTempC, -40, 80);
        Check(errors, nameof(p.AirHumidityPct), p.AirHumidityPct, 0, 100);
        Check(errors, nameof(p.Light1Pct), p.Light1Pct, 0, 100);
        Check(errors, nameof(p.Light2Pct), p.Light2Pct, 0, 100);
        Check(errors, nameof(p.SolarDeg), p.SolarDeg, 0, 180);
        Check(errors, nameof(p.UptimeS), p.UptimeS, 0, uint.MaxValue);
        Check(errors, nameof(p.Rssi), p.Rssi, -127, 0);

        // Stored as received, so keep a faulty device from growing its row.
        if (p.PumpReason?.Length > MaxTextLength)
        {
            errors.Add($"PumpReason is longer than {MaxTextLength} characters");
        }

        if (p.Sensors is { } sensors && (sensors.Count > MaxSensors
                || sensors.Any(s => s.Key.Length > MaxTextLength || s.Value is null || s.Value.Status?.Length > MaxTextLength)))
        {
            errors.Add("Sensors has too many or malformed entries");
        }

        if (p.MessageId is { } messageId &&
            (string.IsNullOrWhiteSpace(messageId) || messageId.Length > 96 || messageId.Any(char.IsControl)))
        {
            errors.Add("MessageId must contain 1–96 printable characters");
        }

        if (p.Replayed && string.IsNullOrWhiteSpace(p.MessageId))
        {
            errors.Add("Replayed telemetry requires a MessageId");
        }

        return errors;
    }

    private static void Check(List<string> errors, string field, double? reported, double min, double max)
    {
        if (reported is { } value && (!double.IsFinite(value) || value < min || value > max))
        {
            errors.Add($"{field}={value} outside [{min}, {max}]");
        }
    }
}
