using System.Net;
using System.Net.Http.Json;
using RainHarvest.Api.Domain;
using RainHarvest.Api.Features.Devices;
using RainHarvest.Api.Features.Telemetry;
using RainHarvest.Api.IntegrationTests.Infrastructure;
using RainHarvest.Contracts;
using static RainHarvest.Api.IntegrationTests.Infrastructure.TestHelpers;

namespace RainHarvest.Api.IntegrationTests;

/// <summary>M1: MQTT in → TimescaleDB → REST out, against real containers.</summary>
[Collection(ApiCollection.Name)]
public sealed class TelemetryIngestTests(ApiFixture fixture) : IAsyncLifetime
{
    private HttpClient _http = null!;
    private readonly TestDevice _device = new(fixture);

    public async Task InitializeAsync()
    {
        _http = await fixture.CreateAdminClientAsync();
        await _device.ConnectAsync();
    }

    public async Task DisposeAsync()
    {
        await _device.DisposeAsync();
        _http.Dispose();
    }

    [Fact]
    public async Task Published_telemetry_registers_the_device_and_becomes_the_latest_reading()
    {
        var deviceId = NewDeviceId();
        var sent = SampleTelemetry(levelPct: 64.2);

        await _device.PublishTelemetryAsync(deviceId, sent);

        var latest = await EventuallyAsync(() => TryGetAsync<ReadingDto>($"/api/v1/devices/{deviceId}/readings/latest"));
        Assert.Equal(64.2, latest.LevelPct);
        Assert.Equal(23.4, latest.AirTempC);
        Assert.Null(latest.Light1Pct); // not sent: unknown, not zero
        Assert.Equal(DateTimeOffset.FromUnixTimeSeconds(sent.Ts!.Value), latest.DeviceTs);
        Assert.InRange(latest.ReceivedAt, DateTimeOffset.UtcNow.AddMinutes(-1), DateTimeOffset.UtcNow.AddSeconds(5));

        var devices = await _http.GetFromJsonAsync<List<DeviceDto>>("/api/v1/devices", Json);
        var device = Assert.Single(devices!, d => d.Id == deviceId);
        Assert.True(device.IsOnline);
        Assert.Equal(deviceId, device.Name);
        Assert.NotNull(device.LastSeenAt);
    }

    [Fact]
    public async Task Replayed_sample_with_the_same_message_id_is_stored_only_once()
    {
        var deviceId = NewDeviceId();
        var sent = SampleTelemetry(levelPct: 64.2) with { MessageId = Guid.NewGuid().ToString("N") };

        await _device.PublishTelemetryAsync(deviceId, sent);
        await EventuallyAsync(() => TryGetAsync<ReadingDto>($"/api/v1/devices/{deviceId}/readings/latest"));

        await _device.PublishTelemetryAsync(deviceId, sent with { Replayed = true, LevelPct = 12 });
        await Task.Delay(TimeSpan.FromMilliseconds(500));

        var page = await _http.GetFromJsonAsync<GetReadings.Response>($"/api/v1/devices/{deviceId}/readings", Json);
        var reading = Assert.Single(page!.Items);
        Assert.Equal(64.2, reading.LevelPct);
        Assert.False(reading.IsRecovered);
    }

    [Fact]
    public async Task Bad_messages_are_dropped_and_the_pipeline_keeps_working()
    {
        var deviceId = NewDeviceId();

        await _device.PublishRawAsync(deviceId, MqttTopics.Telemetry, "not json");
        await _device.PublishRawAsync(deviceId, MqttTopics.Telemetry, """{"levelPct":50}""");
        await _device.PublishTelemetryAsync(deviceId, SampleTelemetry(levelPct: 250)); // out of range
        await _device.PublishTelemetryAsync(deviceId, SampleTelemetry(levelPct: 42));

        var latest = await EventuallyAsync(() => TryGetAsync<ReadingDto>($"/api/v1/devices/{deviceId}/readings/latest"));
        Assert.Equal(42, latest.LevelPct);

        var page = await _http.GetFromJsonAsync<GetReadings.Response>($"/api/v1/devices/{deviceId}/readings", Json);
        Assert.Single(page!.Items);
    }

    [Fact]
    public async Task Esp32_record_is_stored_with_the_boards_own_status()
    {
        var deviceId = NewDeviceId();

        await _device.PublishRawAsync(deviceId, MqttTopics.Telemetry, Esp32Telemetry);

        var detail = await EventuallyAsync(async () => (await TryGetAsync<GetDevice.Response>($"/api/v1/devices/{deviceId}"))
            is { LatestReading: not null, Device.Board: not null } r ? r : null);
        var reading = detail.LatestReading!;
        Assert.Equal((64, 31, 23.4, 45, 72, 70, -61),
            (reading.LevelPct, reading.SoilPct, reading.AirTempC, reading.AirHumidityPct, reading.Light1Pct, reading.Light2Pct, reading.Rssi));

        var board = detail.Device.Board!;
        Assert.Equal((3600, false, false, false, "auto off", false, 90),
            (board.UptimeS, board.Auto, board.Pump1, board.Pump2, board.PumpReason, board.Lamp, board.SolarDeg));
        Assert.Equal(new SensorReport(2100, "ok"), board.Sensors!["soil"]);
        Assert.Equal(new SensorReport(null, "ok"), board.Sensors["air"]);
    }

    [Fact]
    public async Task Board_status_follows_the_newest_live_message_only()
    {
        var deviceId = NewDeviceId();
        Task<GetReadings.Response> ReadingsReach(int count) =>
            EventuallyAsync(async () => (await TryGetAsync<GetReadings.Response>($"/api/v1/devices/{deviceId}/readings"))
                is { } page && page.Items.Count == count ? page : null);
        // The status is written right after the reading, so wait for it instead of reading it once.
        Task<GetDevice.Response> BoardIs(Func<BoardStatus?, bool> expected) =>
            EventuallyAsync(async () => await TryGetAsync<GetDevice.Response>($"/api/v1/devices/{deviceId}")
                is { } r && expected(r.Device.Board) ? r : null);

        await _device.PublishTelemetryAsync(deviceId, new TelemetryPayload(Rssi: -60, Lamp: true));
        await BoardIs(b => b?.Lamp == true);

        // A recovered sample describes the past, so it must not change the current state.
        await _device.PublishTelemetryAsync(deviceId, new TelemetryPayload(Rssi: -60, Lamp: false,
            Ts: DateTimeOffset.UtcNow.AddMinutes(-5).ToUnixTimeSeconds(), MessageId: "m1", Replayed: true));
        await ReadingsReach(2);
        await Task.Delay(TimeSpan.FromMilliseconds(500));
        await BoardIs(b => b?.Lamp == true);

        await _device.PublishTelemetryAsync(deviceId, SampleTelemetry());
        await BoardIs(b => b is null);
        await ReadingsReach(3);
    }

    [Fact]
    public async Task Status_messages_toggle_online_state()
    {
        var deviceId = NewDeviceId();

        await _device.PublishRawAsync(deviceId, MqttTopics.Status, DeviceStatus.Online);
        await EventuallyAsync(async () => (await TryGetAsync<GetDevice.Response>($"/api/v1/devices/{deviceId}"))
            is { Device.IsOnline: true } r ? r : null);

        await _device.PublishRawAsync(deviceId, MqttTopics.Status, DeviceStatus.Offline);
        var offline = await EventuallyAsync(async () => (await TryGetAsync<GetDevice.Response>($"/api/v1/devices/{deviceId}"))
            is { Device.IsOnline: false } r ? r : null);

        Assert.Null(offline.LatestReading);
    }

    [Fact]
    public async Task Unknown_device_returns_problem_details_404()
    {
        var response = await _http.GetAsync("/api/v1/devices/no-such-device/readings/latest");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    private async Task<T?> TryGetAsync<T>(string url) where T : class
    {
        var response = await _http.GetAsync(url);
        return response.IsSuccessStatusCode ? await response.Content.ReadFromJsonAsync<T>(Json) : null;
    }
}
