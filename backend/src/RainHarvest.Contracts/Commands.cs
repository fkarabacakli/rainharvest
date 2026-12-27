namespace RainHarvest.Contracts;

/// <summary>
/// Body of <c>rainwater/{deviceId}/cmd</c> (backend → device, QoS 1, not retained).
/// </summary>
/// <param name="CommandId">Unique id; the device echoes it in <see cref="StatePayload.LastCommandId"/>.</param>
/// <param name="Action">One of <see cref="CommandActions"/>.</param>
/// <param name="DurationS">Seconds; required for <c>irrigate</c> and <c>pump_on</c>, ignored otherwise.</param>
public sealed record CommandPayload(string CommandId, string Action, int? DurationS = null);

/// <summary>Allowed <see cref="CommandPayload.Action"/> values.</summary>
public static class CommandActions
{
    /// <summary>Run both pumps for the given time; the device enforces its own limits.</summary>
    public const string Irrigate = "irrigate";

    /// <summary>Stop the pumps, whoever started them.</summary>
    public const string Stop = "stop";

    // Same as irrigate and stop on the current board: its pumps are one unit.
    public const string PumpOn = "pump_on";
    public const string PumpOff = "pump_off";

    // The lid moves only when a person asks for it. Its position is not measured:
    // "completed" means the servo was told to move.
    public const string LidOpen = "lid_open";
    public const string LidClose = "lid_close";

    public static readonly IReadOnlySet<string> All =
        new HashSet<string> { Irrigate, Stop, PumpOn, PumpOff, LidOpen, LidClose };

    public static bool NeedsDuration(string action) => action is Irrigate or PumpOn;
}

/// <summary>
/// Body of <c>rainwater/{deviceId}/state</c> (device → backend, QoS 1, retained).
/// Published on every change. The device is the source of truth for actuator state.
/// </summary>
/// <param name="PumpOn">The pumps are running.</param>
/// <param name="Irrigating">Watering is in progress.</param>
/// <param name="LastCommandId">The command this state change answers, if any.</param>
/// <param name="LastCommandResult">One of <see cref="CommandResults"/>.</param>
/// <param name="Reason">For <c>rejected</c>: one of <see cref="RejectReasons"/>.</param>
/// <param name="Lid">One of <see cref="LidStates"/>; null when the device has no lid.</param>
public sealed record StatePayload(
    bool PumpOn,
    bool Irrigating,
    string? LastCommandId = null,
    string? LastCommandResult = null,
    string? Reason = null,
    string? Lid = null);

/// <summary>Tank lid position, taken from the last command rather than measured.</summary>
public static class LidStates
{
    public const string Open = "open";
    public const string Closed = "closed";
    public const string Moving = "moving";
    public const string Unknown = "unknown";

    public static readonly IReadOnlySet<string> All = new HashSet<string> { Open, Closed, Moving, Unknown };
}

public static class CommandResults
{
    /// <summary>Device started executing the command.</summary>
    public const string Accepted = "accepted";

    /// <summary>Device refused; see <see cref="StatePayload.Reason"/>.</summary>
    public const string Rejected = "rejected";

    /// <summary>A timed command (irrigate, pump_on) finished or was stopped.</summary>
    public const string Completed = "completed";
}

public static class RejectReasons
{
    public const string TankEmpty = "tank_empty";
    public const string Busy = "busy";
    public const string Invalid = "invalid";
}

/// <summary>
/// Body of <c>rainwater/{deviceId}/config</c> (backend → device, QoS 1, retained).
/// The device's own safety limits; it applies them even when the backend is unreachable.
/// </summary>
public sealed record ConfigPayload(
    double LevelMinPct,
    int PumpMaxS);
