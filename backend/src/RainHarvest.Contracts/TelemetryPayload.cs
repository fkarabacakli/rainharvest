namespace RainHarvest.Contracts;

/// <summary>
/// Body of <c>rainwater/{deviceId}/telemetry</c>, published by the device every 5–10 s.
/// Only <paramref name="Rssi"/> is required: a device leaves out what it has no sensor
/// for or cannot read right now, and a missing value is never treated as zero.
/// Unknown JSON fields are ignored.
/// </summary>
/// <param name="Rssi">Wi-Fi signal, dBm.</param>
/// <param name="LevelPct">Storage tank level, 0–100 %.</param>
/// <param name="SoilPct">Soil moisture, 0–100 %.</param>
/// <param name="AirTempC">Air temperature (DHT11), °C.</param>
/// <param name="AirHumidityPct">Relative air humidity (DHT11), %.</param>
/// <param name="Light1Pct">LDR 1, % of the ADC range.</param>
/// <param name="Light2Pct">LDR 2, % of the ADC range.</param>
/// <param name="Ts">Device clock, Unix seconds. Ignored if the clock is not synced.</param>
/// <param name="UptimeS">Seconds since the board started.</param>
/// <param name="Auto">
/// Whether the board's own automatic irrigation is on. A board that sends this field runs
/// its irrigation itself, so the backend's rule leaves it alone.
/// </param>
/// <param name="Pump1">Pump 1 is running.</param>
/// <param name="Pump2">Pump 2 is running.</param>
/// <param name="PumpReason">Why the pumps are in their current state.</param>
/// <param name="Lamp">Streetlight is on.</param>
/// <param name="SolarDeg">Commanded angle of the solar platform; not measured.</param>
/// <param name="Sensors">Raw value and status per sensor, for calibration and diagnosis.</param>
/// <param name="MessageId">Stable per-sample ID, reused unchanged when an offline sample is replayed.</param>
/// <param name="Replayed">True when a sample was buffered during an outage and recovered after reconnect.</param>
public sealed record TelemetryPayload(
    int Rssi,
    double? LevelPct = null,
    double? SoilPct = null,
    double? AirTempC = null,
    double? AirHumidityPct = null,
    double? Light1Pct = null,
    double? Light2Pct = null,
    long? Ts = null,
    long? UptimeS = null,
    bool? Auto = null,
    bool? Pump1 = null,
    bool? Pump2 = null,
    string? PumpReason = null,
    bool? Lamp = null,
    double? SolarDeg = null,
    IReadOnlyDictionary<string, SensorReport>? Sensors = null,
    string? MessageId = null,
    bool Replayed = false);

/// <param name="Raw">ADC value; the range depends on the board.</param>
/// <param name="Status">ok, fault or uncalibrated; null when the sensor has no fault detection.</param>
public sealed record SensorReport(double? Raw = null, string? Status = null);
