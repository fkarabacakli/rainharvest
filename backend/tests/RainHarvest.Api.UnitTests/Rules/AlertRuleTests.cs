using RainHarvest.Api.Domain;
using RainHarvest.Api.Features.Alerts;

namespace RainHarvest.Api.UnitTests.Rules;

public sealed class AlertRuleTests
{
    private static readonly DeviceSettings Settings = DeviceSettings.Defaults("node1"); // level ≥15

    private static Reading Reading(double? level = 70) => new()
    {
        DeviceId = "node1", ReceivedAt = DateTimeOffset.UnixEpoch, LevelPct = level,
    };

    private static IReadOnlyList<AlertRule.Change> Eval(Reading r, params AlertType[] open) =>
        AlertRule.Evaluate(r, Settings, open.ToHashSet());

    [Fact]
    public void Good_readings_change_nothing() => Assert.Empty(Eval(Reading()));

    [Fact]
    public void Tank_low_raises_below_minimum_and_resolves_five_points_above()
    {
        Assert.Contains(Eval(Reading(level: 14)), c => c is { Type: AlertType.TankLow, Raise: true });
        Assert.Empty(Eval(Reading(level: 19), AlertType.TankLow));
        Assert.Contains(Eval(Reading(level: 20), AlertType.TankLow), c => c is { Type: AlertType.TankLow, Raise: false });
    }

    [Fact]
    public void Tank_low_is_raised_only_once() => Assert.Empty(Eval(Reading(level: 10), AlertType.TankLow));

    [Fact]
    public void A_missing_level_neither_raises_nor_resolves()
    {
        Assert.Empty(Eval(Reading(level: null)));
        Assert.Empty(Eval(Reading(level: null), AlertType.TankLow));
    }

    [Fact]
    public void Offline_is_critical_low_tank_is_a_warning()
    {
        Assert.Equal(AlertSeverity.Critical, AlertService.SeverityOf(AlertType.DeviceOffline));
        Assert.Equal(AlertSeverity.Warning, AlertService.SeverityOf(AlertType.TankLow));
    }
}
