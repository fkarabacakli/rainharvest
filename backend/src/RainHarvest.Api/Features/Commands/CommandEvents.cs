namespace RainHarvest.Api.Features.Commands;

/// <summary>Raised when the device reports its pump and lid state.</summary>
public sealed record ActuatorStateChanged(string DeviceId, bool PumpOn, bool Irrigating, DateTimeOffset At, string? Lid = null);

/// <summary>Raised when a command is created or its status changes.</summary>
public sealed record CommandUpdated(CommandDto Command);
