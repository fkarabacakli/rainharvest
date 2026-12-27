using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RainHarvest.Api.Infrastructure.Persistence.Migrations
{
    /// <summary>
    /// Storage follows the ESP32 board: its own measurements are added, and it may leave out
    /// what it cannot read. The columns of the retired sensors (pH, turbidity, rain, flow, water
    /// temperature, height) are no longer mapped or written, but stay: they hold past readings,
    /// and readings_15m / readings_1h, whose history outlives the raw data, are built on them.
    /// Going back fails on purpose once a device has stored such a reading; restore a backup
    /// instead of inventing values.
    /// </summary>
    public partial class Esp32Telemetry : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE readings
                    ALTER COLUMN level_pct DROP NOT NULL,
                    ALTER COLUMN soil_pct DROP NOT NULL,
                    ALTER COLUMN level_cm DROP NOT NULL,
                    ALTER COLUMN turbidity_ntu DROP NOT NULL,
                    ALTER COLUMN ph DROP NOT NULL,
                    ALTER COLUMN raining DROP NOT NULL,
                    ALTER COLUMN flow_lpm DROP NOT NULL,
                    ALTER COLUMN flow_total_l DROP NOT NULL;

                -- Nothing raises or clears these any more; close the ones left open.
                UPDATE alerts SET resolved_at = now()
                WHERE resolved_at IS NULL AND type IN ('WaterQualityBad', 'UnexpectedFlow', 'PumpNoFlow');
                """);

            migrationBuilder.DropColumn(name: "ph_min", table: "device_settings");
            migrationBuilder.DropColumn(name: "ph_max", table: "device_settings");
            migrationBuilder.DropColumn(name: "turbidity_max_ntu", table: "device_settings");
            migrationBuilder.DropColumn(name: "valve_open", table: "devices");

            migrationBuilder.AddColumn<double>(name: "air_temp_c", table: "readings", type: "double precision", nullable: true);
            migrationBuilder.AddColumn<double>(name: "air_humidity_pct", table: "readings", type: "double precision", nullable: true);
            migrationBuilder.AddColumn<double>(name: "light1pct", table: "readings", type: "double precision", nullable: true);
            migrationBuilder.AddColumn<double>(name: "light2pct", table: "readings", type: "double precision", nullable: true);
            migrationBuilder.AddColumn<string>(name: "board", table: "devices", type: "jsonb", nullable: true);
            migrationBuilder.AddColumn<string>(name: "lid", table: "devices", type: "character varying(16)", maxLength: 16, nullable: true);

            migrationBuilder.Sql(AirAggregate("readings_air_15m", "15 minutes"));
            migrationBuilder.Sql(AirAggregate("readings_air_1h", "1 hour"));

            // Same schedule as readings_15m and readings_1h.
            migrationBuilder.Sql(
                """
                SELECT add_continuous_aggregate_policy('readings_air_15m',
                    start_offset => INTERVAL '3 hours', end_offset => INTERVAL '15 minutes',
                    schedule_interval => INTERVAL '5 minutes');
                SELECT add_continuous_aggregate_policy('readings_air_1h',
                    start_offset => INTERVAL '3 days', end_offset => INTERVAL '1 hour',
                    schedule_interval => INTERVAL '30 minutes');
                """);
        }

        private static string AirAggregate(string name, string bucket) =>
            $"""
            CREATE MATERIALIZED VIEW {name}
            WITH (timescaledb.continuous, timescaledb.materialized_only = false) AS
            SELECT device_id,
                   time_bucket(INTERVAL '{bucket}', received_at) AS bucket,
                   avg(air_temp_c)                AS air_temp_c_avg,
                   min(air_temp_c)                AS air_temp_c_min,
                   max(air_temp_c)                AS air_temp_c_max,
                   avg(air_humidity_pct)          AS air_humidity_pct_avg,
                   min(air_humidity_pct)          AS air_humidity_pct_min,
                   max(air_humidity_pct)          AS air_humidity_pct_max,
                   avg(light1pct)                 AS light1pct_avg,
                   avg(light2pct)                 AS light2pct_avg
            FROM readings
            GROUP BY device_id, bucket
            WITH NO DATA;
            """;

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DROP MATERIALIZED VIEW IF EXISTS readings_air_1h;
                DROP MATERIALIZED VIEW IF EXISTS readings_air_15m;
                """);

            migrationBuilder.DropColumn(name: "air_temp_c", table: "readings");
            migrationBuilder.DropColumn(name: "air_humidity_pct", table: "readings");
            migrationBuilder.DropColumn(name: "light1pct", table: "readings");
            migrationBuilder.DropColumn(name: "light2pct", table: "readings");
            migrationBuilder.DropColumn(name: "board", table: "devices");
            migrationBuilder.DropColumn(name: "lid", table: "devices");

            migrationBuilder.AddColumn<bool>(name: "valve_open", table: "devices", type: "boolean", nullable: false, defaultValue: false);
            migrationBuilder.AddColumn<double>(name: "ph_min", table: "device_settings", type: "double precision", nullable: false, defaultValue: 6.0);
            migrationBuilder.AddColumn<double>(name: "ph_max", table: "device_settings", type: "double precision", nullable: false, defaultValue: 8.5);
            migrationBuilder.AddColumn<double>(name: "turbidity_max_ntu", table: "device_settings", type: "double precision", nullable: false, defaultValue: 25.0);

            migrationBuilder.Sql(
                """
                ALTER TABLE readings
                    ALTER COLUMN level_pct SET NOT NULL,
                    ALTER COLUMN soil_pct SET NOT NULL,
                    ALTER COLUMN level_cm SET NOT NULL,
                    ALTER COLUMN turbidity_ntu SET NOT NULL,
                    ALTER COLUMN ph SET NOT NULL,
                    ALTER COLUMN raining SET NOT NULL,
                    ALTER COLUMN flow_lpm SET NOT NULL,
                    ALTER COLUMN flow_total_l SET NOT NULL;
                """);
        }
    }
}
