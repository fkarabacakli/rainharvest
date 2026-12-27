using RainHarvest.Contracts;

namespace RainHarvest.DeviceSimulator;

/// <summary>
/// What the ESP32 board does (docs/mqtt.md; <c>PumpControl</c> and <c>RemoteControl</c> in
/// firmware/esp32): both pumps work as one, the limits from <c>config</c> always apply, the
/// lid moves only on request, and every change is reported as <c>state</c>.
/// Not thread-safe; the caller serialises access.
/// </summary>
/// <param name="auto">The board's own automatic irrigation is on.</param>
public sealed class DeviceController(bool auto = false)
{
    // Firmware defaults (control.h).
    public const double SoilStartPct = 35;
    public const double SoilStopPct = 60;
    private const double LevelStartPct = 25;
    private const int AutoRunMaxS = 60;
    private static readonly TimeSpan Soak = TimeSpan.FromSeconds(600);

    private const string TankLow = "storage low";

    private TimeSpan _startedAt;
    private TimeSpan _runUntil;
    private TimeSpan? _restUntil;
    private bool _automaticRun;
    private string? _activeCommandId;
    private StatePayload _last = new(false, false, Lid: LidStates.Unknown);

    /// <summary>Firmware defaults, used until the backend sends a config.</summary>
    public ConfigPayload Config { get; set; } = new(LevelMinPct: 15, PumpMaxS: 300);

    public bool Auto => auto;
    public bool PumpOn { get; private set; }

    /// <summary>Why the pumps are in their current state.</summary>
    public string PumpReason { get; private set; } = auto ? "startup" : "auto off";

    /// <summary>Unknown until the first command, because nothing measures it.</summary>
    public string Lid { get; private set; } = LidStates.Unknown;

    /// <summary>The state to publish after connecting: current outputs, last command.</summary>
    public StatePayload Current() => _last with { PumpOn = PumpOn, Irrigating = PumpOn, Lid = Lid };

    /// <summary>Simulated seconds the pumps ran within [from, to).</summary>
    public double PumpSecondsBetween(TimeSpan from, TimeSpan to)
    {
        if (!PumpOn)
        {
            return 0;
        }

        var start = from > _startedAt ? from : _startedAt;
        var end = to < _runUntil ? to : _runUntil;
        return Math.Max(0, (end - start).TotalSeconds);
    }

    public IReadOnlyList<StatePayload> Handle(CommandPayload cmd, TelemetryPayload? latest, TimeSpan now)
    {
        switch (cmd.Action)
        {
            case CommandActions.Irrigate or CommandActions.PumpOn:
                if (PumpOn) return [Finish(cmd.CommandId, CommandResults.Rejected, RejectReasons.Busy)];
                if (latest?.LevelPct is not { } level || cmd.DurationS is not > 0)
                {
                    return [Finish(cmd.CommandId, CommandResults.Rejected, RejectReasons.Invalid)];
                }

                if (level <= Config.LevelMinPct) return [Finish(cmd.CommandId, CommandResults.Rejected, RejectReasons.TankEmpty)];
                Start(now, Math.Min(cmd.DurationS.Value, Config.PumpMaxS), "panel", automatic: false);
                _activeCommandId = cmd.CommandId;
                return [Finish(cmd.CommandId, CommandResults.Accepted)];

            case CommandActions.Stop or CommandActions.PumpOff:
                var interrupted = StopPumps(now, "panel stop");
                var done = Finish(cmd.CommandId, CommandResults.Completed);
                return interrupted is null ? [done] : [interrupted, done];

            case CommandActions.LidOpen or CommandActions.LidClose:
                Lid = cmd.Action == CommandActions.LidOpen ? LidStates.Open : LidStates.Closed;
                return [Finish(cmd.CommandId, CommandResults.Completed)];

            default:
                return [Finish(cmd.CommandId, CommandResults.Rejected, RejectReasons.Invalid)];
        }
    }

    /// <summary>Ends runs, protects the pumps and, if automatic irrigation is on, starts watering.</summary>
    public IReadOnlyList<StatePayload> Tick(TelemetryPayload latest, TimeSpan now)
    {
        if (PumpOn)
        {
            var why = latest.LevelPct is not { } level ? "water sensor fault"
                : level <= Config.LevelMinPct ? TankLow
                : _automaticRun && latest.SoilPct is null ? "soil sensor fault"
                : _automaticRun && latest.SoilPct >= SoilStopPct ? "soil wet"
                : now >= _runUntil ? (_automaticRun ? "max runtime" : "time up")
                : null;
            return why is null ? [] : [StopPumps(now, why) ?? Current()];
        }

        if (!auto || now < _restUntil)
        {
            return [];
        }

        if (latest.SoilPct is not { } soil) PumpReason = "soil sensor fault";
        else if (latest.LevelPct is not { } tank) PumpReason = "water sensor fault";
        else if (soil >= SoilStartPct) PumpReason = "soil ok";
        else if (tank < Math.Max(LevelStartPct, Config.LevelMinPct + 5)) PumpReason = TankLow;
        else
        {
            Start(now, Math.Min(AutoRunMaxS, Config.PumpMaxS), "soil dry", automatic: true);
            return [Current()];
        }

        return [];
    }

    private void Start(TimeSpan now, int seconds, string reason, bool automatic)
    {
        PumpOn = true;
        PumpReason = reason;
        _automaticRun = automatic;
        _startedAt = now;
        _runUntil = now + TimeSpan.FromSeconds(seconds);
    }

    /// <returns>The answer to the command that was running, if any.</returns>
    private StatePayload? StopPumps(TimeSpan now, string reason)
    {
        if (PumpOn)
        {
            _restUntil = now + Soak; // let the water reach the sensor before an automatic start
        }

        PumpOn = false;
        PumpReason = reason;
        if (_activeCommandId is not { } running)
        {
            return null;
        }

        _activeCommandId = null;
        return Finish(running, CommandResults.Completed, reason == TankLow ? RejectReasons.TankEmpty : null);
    }

    private StatePayload Finish(string commandId, string result, string? reason = null)
    {
        _last = new StatePayload(PumpOn, PumpOn, commandId, result, reason, Lid);
        return _last;
    }
}
