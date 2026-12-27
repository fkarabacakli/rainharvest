using RainHarvest.Api.Domain;

namespace RainHarvest.Api.Features.Telemetry;

/// <summary>Raised after a valid reading has been stored.</summary>
/// <param name="Board">The board's own state from the same message; null when absent or recovered.</param>
public sealed record TelemetryReceived(Reading Reading, BoardStatus? Board = null);
