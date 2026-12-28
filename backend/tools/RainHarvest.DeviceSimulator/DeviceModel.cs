using RainHarvest.Contracts;

namespace RainHarvest.DeviceSimulator;

/// <summary>
/// Physical model around one ESP32 board: a 200 L tank, a planter, the weather and
/// the board's sensors. Time is simulated time, so <c>--speed</c> compresses hours into minutes.
/// </summary>
public sealed class DeviceModel(Random random, Scenario scenario)
{
    private const double TankLiters = 200;

    // Ten times a small real pump, so a 15 s watering shows on the panel (tank -5 %, soil +7.5 %).
    private const double PumpLitersPerMin = 40;
    private const double SoilPctPerPumpMin = 30;

    // Rain is raised to match the pump: one shower adds about 40 % to the tank.
    private const double RainMinutesPerHour = 8;
    private const double RainLevelPctPerMin = 5;

    // Firmware defaults: streetlight on below, off above.
    private const double LampOnPct = 20;
    private const double LampOffPct = 30;

    private double _levelPct = Between(random, scenario.StartLevel);
    private double _soilPct = Between(random, scenario.StartSoil);
    private bool _lamp;

    /// <summary>Phase offset so several devices do not rain in lockstep.</summary>
    private readonly double _phaseMinutes = random.NextDouble() * 60;

    /// <param name="pumpSeconds">How long the pumps ran during <paramref name="elapsed"/> (simulated seconds).</param>
    public void Advance(TimeSpan simulatedNow, TimeSpan elapsed, double pumpSeconds)
    {
        var minutes = elapsed.TotalMinutes;
        var pumpMinutes = Math.Min(pumpSeconds / 60, minutes);
        var raining = scenario.Showers && (simulatedNow.TotalMinutes + _phaseMinutes) % 60 < RainMinutesPerHour;

        if (raining)
        {
            _levelPct += RainLevelPctPerMin * minutes;
            _soilPct += 1.2 * minutes;
        }
        else
        {
            _levelPct -= 0.005 * minutes; // evaporation
            _soilPct -= scenario.SoilDryPerMin * minutes;
        }

        // Watering moves water from the tank into the planter.
        _levelPct -= PumpLitersPerMin * pumpMinutes / TankLiters * 100;
        _soilPct += SoilPctPerPumpMin * pumpMinutes;

        _levelPct = Math.Clamp(_levelPct, 0, 100);
        _soilPct = Math.Clamp(_soilPct, 5, 95);
    }

    /// <summary>The record the board publishes; no message id, because it does not buffer.</summary>
    public TelemetryPayload Sample(TimeSpan simulatedNow, DateTimeOffset wallClock, DeviceController board)
    {
        var level = Percent(_levelPct + Noise(0.3));
        var soil = Percent(_soilPct + Noise(0.5));
        var day = Math.Max(0, Math.Sin((simulatedNow.TotalHours + 3) * Math.PI / 12));
        var light1 = Percent(5 + 80 * day + Noise(2));
        var light2 = Percent(5 + 76 * day + Noise(2));
        var light = (light1 + light2) / 2;
        _lamp = light < LampOnPct || (_lamp && light <= LampOffPct);

        return new TelemetryPayload(
            Rssi: (int)Math.Round(-60 + Noise(3)),
            LevelPct: level,
            SoilPct: soil,
            AirTempC: Math.Round(20 + 6 * day + Noise(0.2), 1),
            AirHumidityPct: Percent(60 - 20 * day + Noise(1)),
            Light1Pct: light1,
            Light2Pct: light2,
            Ts: wallClock.ToUnixTimeSeconds(),
            UptimeS: (long)simulatedNow.TotalSeconds,
            Auto: board.Auto,
            Pump1: board.PumpOn,
            Pump2: board.PumpOn,
            PumpReason: board.PumpReason,
            Lamp: _lamp,
            SolarDeg: 90,
            Sensors: new Dictionary<string, SensorReport>
            {
                ["soil"] = new(Math.Round(3000 - 17 * soil), "ok"),
                ["water"] = new(Math.Round(20 * level), "ok"),
                ["light1"] = new(Math.Round(40.95 * light1)),
                ["light2"] = new(Math.Round(40.95 * light2)),
                ["air"] = new(Status: "ok"),
            });
    }

    private double Noise(double amplitude) => (random.NextDouble() * 2 - 1) * amplitude;

    private static double Between(Random random, (double Min, double Max) range) =>
        range.Min + random.NextDouble() * (range.Max - range.Min);

    private static double Percent(double value) => Math.Round(Math.Clamp(value, 0, 100));
}
