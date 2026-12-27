using System.Text.Json;
using RainHarvest.Contracts;

namespace RainHarvest.Api.UnitTests.Telemetry;

/// <summary>Pins the JSON contract the ESP32 firmware has to follow (docs/mqtt.md).</summary>
public sealed class TelemetryPayloadJsonTests
{
    /// <summary>The record from the connection guide, exactly as firmware/esp32 builds it.</summary>
    [Fact]
    public void Parses_the_esp32_record()
    {
        const string json =
            """
            {"levelPct":64,"soilPct":31,"light1Pct":72,"light2Pct":70,"airTempC":23.4,"airHumidityPct":45,"rssi":-61,
             "ts":1798380000,"uptimeS":3600,"auto":false,"pump1":false,"pump2":false,"pumpReason":"auto off","lamp":false,
             "solarDeg":90,"sensors":{"soil":{"raw":2100,"status":"ok"},"water":{"raw":1280,"status":"ok"},
             "light1":{"raw":2948},"light2":{"raw":2867},"air":{"status":"ok"}}}
            """;

        var p = JsonSerializer.Deserialize<TelemetryPayload>(json, MqttJson.Options)!;

        Assert.Equal(
            new TelemetryPayload(Rssi: -61, LevelPct: 64, SoilPct: 31, AirTempC: 23.4, AirHumidityPct: 45, Light1Pct: 72,
                Light2Pct: 70, Ts: 1798380000, UptimeS: 3600, Auto: false, Pump1: false, Pump2: false,
                PumpReason: "auto off", Lamp: false, SolarDeg: 90),
            p with { Sensors = null });
        Assert.Equal(new SensorReport(2100, "ok"), p.Sensors!["soil"]);
        Assert.Equal(new SensorReport(2948), p.Sensors["light1"]);
        Assert.Equal(new SensorReport(null, "ok"), p.Sensors["air"]);
        Assert.Empty(RainHarvest.Api.Features.Telemetry.TelemetryValidator.Validate(p));
    }

    [Fact]
    public void An_uncalibrated_board_leaves_values_out_instead_of_sending_zero()
    {
        var p = JsonSerializer.Deserialize<TelemetryPayload>("""{"light1Pct":72,"rssi":-61}""", MqttJson.Options)!;

        Assert.Null(p.LevelPct);
        Assert.Null(p.SoilPct);
        Assert.Null(p.AirTempC);
        Assert.Empty(RainHarvest.Api.Features.Telemetry.TelemetryValidator.Validate(p));
    }

    [Fact]
    public void Optional_fields_may_be_omitted()
    {
        const string json =
            """{"levelPct":1,"soilPct":1,"rssi":-50}""";

        var payload = JsonSerializer.Deserialize<TelemetryPayload>(json, MqttJson.Options)!;

        Assert.Null(payload.Ts);
        Assert.Null(payload.MessageId);
        Assert.False(payload.Replayed);
    }

    [Fact]
    public void Parses_recovery_identity_and_replay_marker()
    {
        const string json =
            """{"levelPct":1,"soilPct":1,"rssi":-50,"messageId":"node1-000042","replayed":true}""";

        var payload = JsonSerializer.Deserialize<TelemetryPayload>(json, MqttJson.Options)!;

        Assert.Equal("node1-000042", payload.MessageId);
        Assert.True(payload.Replayed);
    }

    [Fact]
    public void Unknown_fields_are_ignored_for_forward_compatibility()
    {
        const string json =
            """{"levelPct":1,"soilPct":1,"rssi":-50,"fw":"1.2.0","ph":7}""";

        Assert.NotNull(JsonSerializer.Deserialize<TelemetryPayload>(json, MqttJson.Options));
    }

    [Theory]
    [InlineData("""{"levelPct":1}""")]
    [InlineData("""{"levelPct":1,"rssi":null}""")]
    [InlineData("""{"levelPct":"high","rssi":-50}""")]
    [InlineData("""{"sensors":[1,2],"rssi":-50}""")]
    public void A_missing_rssi_or_mistyped_field_is_rejected(string json) =>
        Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<TelemetryPayload>(json, MqttJson.Options));
}
