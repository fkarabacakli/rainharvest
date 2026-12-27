namespace RainHarvest.DeviceSimulator;

/// <summary>Weather the simulated board lives in, and whether it waters on its own.</summary>
/// <param name="Showers">It rains for a few minutes every hour.</param>
/// <param name="SoilDryPerMin">Soil moisture lost per simulated minute without rain or watering.</param>
/// <param name="Auto">The board's own automatic irrigation is on.</param>
/// <param name="Flaky">Drop the connection abruptly now and then (broker publishes the Last Will).</param>
public sealed record Scenario(
    string Name,
    string Description,
    bool Showers,
    double SoilDryPerMin,
    (double Min, double Max) StartSoil,
    (double Min, double Max) StartLevel,
    bool Auto = false,
    bool Flaky = false)
{
    public static readonly IReadOnlyDictionary<string, Scenario> All = new[]
    {
        new Scenario("normal", "hourly showers, slow drying, automatic irrigation off", true, 0.12, (45, 65), (40, 70)),
        new Scenario("drought", "no rain, soil dries fast; the board waters on its own", false, 1.0, (37, 40), (65, 75), Auto: true),
        new Scenario("flaky", "normal weather, connection drops every ~45 s; readings from the gap are lost", true, 0.12, (45, 65), (40, 70), Flaky: true),
    }.ToDictionary(s => s.Name);
}
