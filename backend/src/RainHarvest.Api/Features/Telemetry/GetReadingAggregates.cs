using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using RainHarvest.Api.Common.Endpoints;
using RainHarvest.Api.Infrastructure.Persistence;

namespace RainHarvest.Api.Features.Telemetry;

/// <summary>
/// GET /api/v1/devices/{deviceId}/readings/aggregate?bucket=1m|15m|1h&amp;from&amp;to
/// Time-bucketed statistics for charts. 15m and 1h come from TimescaleDB
/// continuous aggregates (real-time, so the newest bucket is included);
/// 1m is computed from raw readings on the fly.
/// </summary>
public sealed class GetReadingAggregates : IEndpoint
{
    public sealed record Stat(double Avg, double Min, double Max);

    /// <summary>A null value: nothing was measured in this bucket.</summary>
    public sealed record Point(
        DateTimeOffset Time,
        long Samples,
        Stat? LevelPct,
        Stat? SoilPct,
        Stat? AirTempC,
        Stat? AirHumidityPct,
        double? Light1PctAvg,
        double? Light2PctAvg,
        double RssiAvg);

    public sealed record Response(string DeviceId, string Bucket, DateTimeOffset From, DateTimeOffset To, IReadOnlyList<Point> Points);

    /// <summary>Allowed buckets: PostgreSQL interval, default window, maximum window, source.</summary>
    public static readonly IReadOnlyDictionary<string, BucketSpec> Buckets = new Dictionary<string, BucketSpec>
    {
        ["1m"] = new("1 minute", TimeSpan.FromHours(6), TimeSpan.FromDays(7), Source: null),
        ["15m"] = new("15 minutes", TimeSpan.FromDays(7), TimeSpan.FromDays(90), Source: "readings_15m", AirSource: "readings_air_15m"),
        ["1h"] = new("1 hour", TimeSpan.FromDays(30), TimeSpan.FromDays(400), Source: "readings_1h", AirSource: "readings_air_1h"),
    };

    public sealed record BucketSpec(string Interval, TimeSpan DefaultSpan, TimeSpan MaxSpan, string? Source, string? AirSource = null);

    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapGet("/devices/{deviceId}/readings/aggregate", Handle)
            .WithName(nameof(GetReadingAggregates))
            .WithTags("Readings")
            .WithSummary("Bucketed reading statistics (bucket = 1m, 15m or 1h)");

    private static async Task<Results<Ok<Response>, ValidationProblem, ProblemHttpResult>> Handle(
        string deviceId,
        string? bucket,
        DateTimeOffset? from,
        DateTimeOffset? to,
        AppDbContext db,
        TimeProvider timeProvider,
        CancellationToken cancellationToken)
    {
        var bucketKey = bucket ?? "15m";
        if (!Buckets.TryGetValue(bucketKey, out var spec))
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["bucket"] = [$"'bucket' must be one of: {string.Join(", ", Buckets.Keys)}."],
            });
        }

        if (!TimeRange.TryResolve(from, to, timeProvider.GetUtcNow(), spec.DefaultSpan, spec.MaxSpan, out var range, out var errors))
        {
            return TypedResults.ValidationProblem(errors);
        }

        if (!await db.Devices.AnyAsync(d => d.Id == deviceId, cancellationToken))
        {
            return ApiProblems.DeviceNotFound(deviceId);
        }

        var rows = await db.Database
            .SqlQueryRaw<AggregateRow>(BuildSql(spec), deviceId, range.From, range.To)
            .ToListAsync(cancellationToken);

        return TypedResults.Ok(new Response(deviceId, bucketKey, range.From, range.To, rows.Select(ToPoint).ToList()));
    }

    // Air and light live in their own aggregates: extending the older ones would mean
    // rebuilding them, and they hold history that the raw table no longer has.
    // Interval and view names come only from the Buckets table above, never from user input.
    private static string BuildSql(BucketSpec spec) => spec.Source is { } view
        ? $$"""
          SELECT {{Columns}}
          FROM (
              SELECT * FROM {{view}}
              WHERE device_id = {0}
                AND bucket >= time_bucket(INTERVAL '{{spec.Interval}}', {1})
                AND bucket < {2}
          ) r
          LEFT JOIN (
              SELECT * FROM {{spec.AirSource}}
              WHERE device_id = {0}
                AND bucket >= time_bucket(INTERVAL '{{spec.Interval}}', {1})
                AND bucket < {2}
          ) a USING (device_id, bucket)
          ORDER BY bucket
          """
        : $$"""
          SELECT {{Columns}}
          FROM (
              SELECT time_bucket(INTERVAL '{{spec.Interval}}', received_at) AS bucket,
                     count(*)                    AS sample_count,
                     avg(level_pct)              AS level_pct_avg,
                     min(level_pct)              AS level_pct_min,
                     max(level_pct)              AS level_pct_max,
                     avg(soil_pct)               AS soil_pct_avg,
                     min(soil_pct)               AS soil_pct_min,
                     max(soil_pct)               AS soil_pct_max,
                     avg(air_temp_c)             AS air_temp_c_avg,
                     min(air_temp_c)             AS air_temp_c_min,
                     max(air_temp_c)             AS air_temp_c_max,
                     avg(air_humidity_pct)       AS air_humidity_pct_avg,
                     min(air_humidity_pct)       AS air_humidity_pct_min,
                     max(air_humidity_pct)       AS air_humidity_pct_max,
                     avg(light1pct)              AS light1pct_avg,
                     avg(light2pct)              AS light2pct_avg,
                     avg(rssi)::double precision AS rssi_avg
              FROM readings
              WHERE device_id = {0}
                AND received_at >= time_bucket(INTERVAL '{{spec.Interval}}', {1})
                AND received_at < {2}
              GROUP BY bucket
          ) b
          ORDER BY bucket
          """;

    private const string Columns =
        "bucket, sample_count, level_pct_avg, level_pct_min, level_pct_max, " +
        "soil_pct_avg, soil_pct_min, soil_pct_max, " +
        "air_temp_c_avg, air_temp_c_min, air_temp_c_max, air_humidity_pct_avg, air_humidity_pct_min, air_humidity_pct_max, " +
        "light1pct_avg, light2pct_avg, rssi_avg";

    private static Point ToPoint(AggregateRow r) => new(
        r.Bucket,
        r.SampleCount,
        ToStat(r.LevelPctAvg, r.LevelPctMin, r.LevelPctMax),
        ToStat(r.SoilPctAvg, r.SoilPctMin, r.SoilPctMax),
        ToStat(r.AirTempCAvg, r.AirTempCMin, r.AirTempCMax),
        ToStat(r.AirHumidityPctAvg, r.AirHumidityPctMin, r.AirHumidityPctMax),
        r.Light1PctAvg,
        r.Light2PctAvg,
        r.RssiAvg);

    private static Stat? ToStat(double? avg, double? min, double? max) =>
        avg is { } a && min is { } lo && max is { } hi ? new Stat(a, lo, hi) : null;

    /// <summary>Row shape of the SQL above; columns map by snake_case name.</summary>
    public sealed class AggregateRow
    {
        public DateTimeOffset Bucket { get; init; }
        public long SampleCount { get; init; }
        public double? LevelPctAvg { get; init; }
        public double? LevelPctMin { get; init; }
        public double? LevelPctMax { get; init; }
        public double? SoilPctAvg { get; init; }
        public double? SoilPctMin { get; init; }
        public double? SoilPctMax { get; init; }
        public double? AirTempCAvg { get; init; }
        public double? AirTempCMin { get; init; }
        public double? AirTempCMax { get; init; }
        public double? AirHumidityPctAvg { get; init; }
        public double? AirHumidityPctMin { get; init; }
        public double? AirHumidityPctMax { get; init; }
        public double? Light1PctAvg { get; init; }
        public double? Light2PctAvg { get; init; }
        public double RssiAvg { get; init; }
    }
}
