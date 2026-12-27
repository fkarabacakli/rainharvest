using System.Globalization;
using RainHarvest.Api.Domain;

namespace RainHarvest.Api.Features.Alerts;

/// <summary>
/// Which reading-based alerts to raise or resolve. Pure, so every branch is
/// unit tested. Resolving needs a margin beyond the raise threshold
/// (hysteresis): a value jittering around the limit raises once instead of
/// opening and closing an alert on every reading.
/// </summary>
public static class AlertRule
{
    public const double LevelResolveMarginPct = 5;

    public sealed record Change(AlertType Type, bool Raise, string Message);

    public static IReadOnlyList<Change> Evaluate(Reading r, DeviceSettings s, IReadOnlySet<AlertType> open)
    {
        var changes = new List<Change>();

        if (r.LevelPct < s.LevelMinPct && !open.Contains(AlertType.TankLow))
        {
            changes.Add(new Change(AlertType.TankLow, true,
                $"Tank at {F(r.LevelPct)}%, below the {F(s.LevelMinPct)}% minimum. The pump will not run."));
        }
        else if (r.LevelPct >= s.LevelMinPct + LevelResolveMarginPct && open.Contains(AlertType.TankLow))
        {
            changes.Add(new Change(AlertType.TankLow, false, "Tank level recovered."));
        }

        return changes;
    }

    private static string F(double? value) => value?.ToString("0.##", CultureInfo.InvariantCulture) ?? "not measured";
}
