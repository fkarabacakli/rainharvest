using RainHarvest.Contracts;
using RainHarvest.DeviceSimulator;

namespace RainHarvest.Api.UnitTests.Simulator;

/// <summary>The simulator must behave like the ESP32 board (docs/mqtt.md, firmware/esp32).</summary>
public sealed class DeviceControllerTests
{
    private static readonly TelemetryPayload Good = new(Rssi: -60, LevelPct: 70, SoilPct: 20);
    private static readonly TimeSpan T0 = TimeSpan.FromMinutes(10);

    private static StatePayload State(bool on, string id, string result, string? reason = null, string lid = LidStates.Unknown) =>
        new(on, on, id, result, reason, lid);

    private static CommandPayload Irrigate(string id, int? seconds = 60) => new(id, CommandActions.Irrigate, seconds);

    [Theory]
    [InlineData(CommandActions.Irrigate)]
    [InlineData(CommandActions.PumpOn)]
    public void A_requested_run_ends_after_its_time(string action)
    {
        var c = new DeviceController();

        Assert.Equal([State(true, "c1", CommandResults.Accepted)], c.Handle(new CommandPayload("c1", action, 60), Good, T0));
        Assert.Equal("panel", c.PumpReason);
        Assert.Empty(c.Tick(Good, T0 + TimeSpan.FromSeconds(59)));

        Assert.Equal([State(false, "c1", CommandResults.Completed)], c.Tick(Good, T0 + TimeSpan.FromSeconds(60)));
        Assert.Equal("time up", c.PumpReason);
    }

    public static TheoryData<TelemetryPayload?, int?, string> Refusals => new()
    {
        { Good with { LevelPct = 15 }, 60, RejectReasons.TankEmpty },
        { Good with { LevelPct = null }, 60, RejectReasons.Invalid },
        { null, 60, RejectReasons.Invalid },
        { Good, null, RejectReasons.Invalid },
    };

    [Theory]
    [MemberData(nameof(Refusals))]
    public void Irrigate_is_refused_when_unsafe(TelemetryPayload? reading, int? seconds, string reason)
    {
        var c = new DeviceController();

        Assert.Equal([State(false, "c1", CommandResults.Rejected, reason)], c.Handle(Irrigate("c1", seconds), reading, T0));
    }

    [Fact]
    public void A_second_irrigate_while_busy_is_refused()
    {
        var c = new DeviceController();
        c.Handle(Irrigate("c1"), Good, T0);

        Assert.Equal([State(true, "c2", CommandResults.Rejected, RejectReasons.Busy)], c.Handle(Irrigate("c2"), Good, T0));
    }

    [Fact]
    public void Stop_completes_the_running_irrigation_and_itself()
    {
        var c = new DeviceController();
        c.Handle(Irrigate("c1"), Good, T0);

        Assert.Equal(
            [State(false, "c1", CommandResults.Completed), State(false, "s1", CommandResults.Completed)],
            c.Handle(new CommandPayload("s1", CommandActions.Stop), Good, T0 + TimeSpan.FromSeconds(5)));
    }

    [Fact]
    public void Pumps_stop_when_the_tank_runs_dry_and_runs_are_capped_by_config()
    {
        var c = new DeviceController { Config = new ConfigPayload(LevelMinPct: 15, PumpMaxS: 30) };
        c.Handle(Irrigate("c1", 600), Good, T0);

        Assert.Equal(30, c.PumpSecondsBetween(T0, T0 + TimeSpan.FromMinutes(5)));
        Assert.Equal(
            [State(false, "c1", CommandResults.Completed, RejectReasons.TankEmpty)],
            c.Tick(Good with { LevelPct = 10 }, T0 + TimeSpan.FromSeconds(10)));
    }

    [Fact]
    public void The_lid_moves_on_request_and_there_is_no_valve()
    {
        var c = new DeviceController();
        Assert.Equal(LidStates.Unknown, c.Current().Lid);

        Assert.Equal([State(false, "l1", CommandResults.Completed, lid: LidStates.Open)], c.Handle(new CommandPayload("l1", CommandActions.LidOpen), Good, T0));
        Assert.Equal([State(false, "l2", CommandResults.Completed, lid: LidStates.Closed)], c.Handle(new CommandPayload("l2", CommandActions.LidClose), Good, T0));
        Assert.Equal(RejectReasons.Invalid, c.Handle(new CommandPayload("v1", "valve_open"), Good, T0)[^1].Reason);
    }

    [Fact]
    public void With_auto_on_the_board_waters_dry_soil_then_waits_for_the_water_to_soak_in()
    {
        var c = new DeviceController(auto: true);

        Assert.True(Assert.Single(c.Tick(Good, T0)).PumpOn);
        Assert.Equal("soil dry", c.PumpReason);
        Assert.False(Assert.Single(c.Tick(Good, T0 + TimeSpan.FromSeconds(60))).PumpOn);
        Assert.Equal("max runtime", c.PumpReason);

        Assert.Empty(c.Tick(Good, T0 + TimeSpan.FromSeconds(659)));
        Assert.True(Assert.Single(c.Tick(Good, T0 + TimeSpan.FromSeconds(660))).PumpOn);
        Assert.False(Assert.Single(c.Tick(Good with { SoilPct = 60 }, T0 + TimeSpan.FromSeconds(670))).PumpOn);
        Assert.Equal("soil wet", c.PumpReason);
    }

    public static TheoryData<TelemetryPayload, bool, string> AutoHoldBacks => new()
    {
        { Good, false, "auto off" },
        { Good with { SoilPct = 35 }, true, "soil ok" },
        { Good with { SoilPct = null }, true, "soil sensor fault" },
        { Good with { LevelPct = null }, true, "water sensor fault" },
        { Good with { LevelPct = 24 }, true, "storage low" },
    };

    [Theory]
    [MemberData(nameof(AutoHoldBacks))]
    public void The_board_does_not_water_on_its_own(TelemetryPayload reading, bool auto, string reason)
    {
        var c = new DeviceController(auto);

        Assert.Empty(c.Tick(reading, T0));
        Assert.False(c.PumpOn);
        Assert.Equal(reason, c.PumpReason);
    }

    [Fact]
    public void Simulated_readings_are_valid_and_carry_the_boards_own_state()
    {
        foreach (var scenario in Scenario.All.Values)
        {
            var model = new DeviceModel(new Random(1), scenario);
            var board = new DeviceController(scenario.Auto);
            for (var i = 0; i < 300; i++)
            {
                var now = TimeSpan.FromMinutes(i * 5);
                model.Advance(now, TimeSpan.FromMinutes(5), 0);
                var p = model.Sample(now, DateTimeOffset.UnixEpoch, board);

                Assert.Empty(RainHarvest.Api.Features.Telemetry.TelemetryValidator.Validate(p));
                Assert.Equal((scenario.Auto, false, "ok"), (p.Auto, p.Pump1, p.Sensors!["soil"].Status));
            }
        }
    }

    [Fact]
    public void A_short_watering_is_visible_in_the_readings()
    {
        var model = new DeviceModel(new Random(1), Scenario.All["drought"]);
        var board = new DeviceController();
        var before = model.Sample(TimeSpan.Zero, DateTimeOffset.UnixEpoch, board);

        model.Advance(TimeSpan.FromSeconds(15), TimeSpan.FromSeconds(15), pumpSeconds: 15);
        var after = model.Sample(TimeSpan.FromSeconds(15), DateTimeOffset.UnixEpoch, board);

        // Tank -5 %, soil +7.5 %, give or take sensor noise and rounding.
        Assert.InRange(before.LevelPct!.Value - after.LevelPct!.Value, 3, 7);
        Assert.InRange(after.SoilPct!.Value - before.SoilPct!.Value, 5, 10);
    }

    [Fact]
    public void An_hour_with_a_shower_refills_the_tank()
    {
        var model = new DeviceModel(new Random(1), Scenario.All["normal"]);
        var board = new DeviceController();
        var before = model.Sample(TimeSpan.Zero, DateTimeOffset.UnixEpoch, board);

        for (var minute = 1; minute <= 60; minute++)
        {
            model.Advance(TimeSpan.FromMinutes(minute), TimeSpan.FromMinutes(1), pumpSeconds: 0);
        }

        var after = model.Sample(TimeSpan.FromHours(1), DateTimeOffset.UnixEpoch, board);

        // About +40 %, or full: the tank starts at 40-70 %.
        Assert.True(after.LevelPct >= Math.Min(before.LevelPct!.Value + 35, 98), $"{before.LevelPct} -> {after.LevelPct}");
    }
}
