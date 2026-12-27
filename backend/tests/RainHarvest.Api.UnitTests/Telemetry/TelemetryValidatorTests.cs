using RainHarvest.Api.Features.Telemetry;
using RainHarvest.Contracts;

namespace RainHarvest.Api.UnitTests.Telemetry;

public sealed class TelemetryValidatorTests
{
    private static readonly TelemetryPayload Valid = new(
        Rssi: -61, LevelPct: 64, SoilPct: 31, AirTempC: 23.4, AirHumidityPct: 45, Light1Pct: 72, Light2Pct: 70,
        Ts: 1798380000, UptimeS: 3600, SolarDeg: 90);

    [Fact]
    public void Accepts_a_realistic_reading() => Assert.Empty(TelemetryValidator.Validate(Valid));

    [Fact]
    public void Rejects_replayed_telemetry_without_a_message_id() =>
        Assert.Contains("Replayed telemetry requires a MessageId",
            TelemetryValidator.Validate(Valid with { Replayed = true }));

    [Fact]
    public void Rejects_overlong_message_ids() =>
        Assert.Contains("MessageId must contain 1–96 printable characters",
            TelemetryValidator.Validate(Valid with { MessageId = new string('x', 97) }));

    [Fact]
    public void Limits_free_text_and_the_number_of_sensors()
    {
        Assert.Single(TelemetryValidator.Validate(Valid with { PumpReason = new string('x', 65) }));
        Assert.Single(TelemetryValidator.Validate(Valid with
        {
            Sensors = Enumerable.Range(0, 17).ToDictionary(i => $"s{i}", _ => new SensorReport(1)),
        }));
        Assert.Single(TelemetryValidator.Validate(Valid with
        {
            Sensors = new Dictionary<string, SensorReport> { ["soil"] = null! },
        }));
    }

    public static TheoryData<TelemetryPayload, string> OutOfRange => new()
    {
        { Valid with { LevelPct = 100.1 }, "LevelPct" },
        { Valid with { LevelPct = -1 }, "LevelPct" },
        { Valid with { SoilPct = 120 }, "SoilPct" },
        { Valid with { Rssi = 5 }, "Rssi" },
        { Valid with { SoilPct = double.NaN }, "SoilPct" },
        { Valid with { AirTempC = 200 }, "AirTempC" },
        { Valid with { AirHumidityPct = 101 }, "AirHumidityPct" },
        { Valid with { Light1Pct = -1 }, "Light1Pct" },
        { Valid with { Light2Pct = 101 }, "Light2Pct" },
        { Valid with { SolarDeg = 181 }, "SolarDeg" },
        { Valid with { UptimeS = -1 }, "UptimeS" },
    };

    [Theory]
    [MemberData(nameof(OutOfRange))]
    public void Rejects_out_of_range_values(TelemetryPayload payload, string field)
    {
        var errors = TelemetryValidator.Validate(payload);

        var error = Assert.Single(errors);
        Assert.StartsWith(field + "=", error);
    }
}
