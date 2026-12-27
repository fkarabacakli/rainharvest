import { Download } from "lucide-react"

import { Button } from "@/components/ui/button"

import type {
  AnalyticsChartPoint,
  AnalyticsRange,
} from "@/types/analytics.types"

interface ExportCsvButtonProps {
  data: AnalyticsChartPoint[]
  deviceId: string
  range: AnalyticsRange
}

export default function ExportCsvButton({
  data,
  deviceId,
  range,
}: ExportCsvButtonProps) {
  function exportCsv() {
    if (data.length === 0) return

    const headers = [
      "Timestamp_UTC",
      "Samples",
      "Tank_Level_Avg_Pct",
      "Tank_Level_Min_Pct",
      "Tank_Level_Max_Pct",
      "Soil_Moisture_Avg_Pct",
      "Soil_Moisture_Min_Pct",
      "Soil_Moisture_Max_Pct",
      "Air_Temperature_Avg_C",
      "Air_Humidity_Avg_Pct",
      "Light_1_Avg_Pct",
      "Light_2_Avg_Pct",
      "RSSI_Avg",
    ]

    const rows = data.map((point) => [
      new Date(point.timestamp).toISOString(),
      point.samples,
      point.tankLevel,
      point.tankMin,
      point.tankMax,
      point.soilMoisture,
      point.soilMin,
      point.soilMax,
      point.airTemperature,
      point.airHumidity,
      point.light1,
      point.light2,
      point.rssi,
    ])

    // join() writes null as an empty cell
    const csv = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\r\n")

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    )

    const url = URL.createObjectURL(blob)

    const link = document.createElement("a")

    const date = new Date()
      .toISOString()
      .slice(0, 10)

    const safeDeviceId = deviceId.replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    )

    link.href = url

    link.download =
      `rainharvest-${safeDeviceId}-${range}-${date}.csv`

    document.body.appendChild(link)

    link.click()

    link.remove()

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    )
  }

  return (
    <Button
      variant="outline"
      className="gap-2"
      disabled={data.length === 0}
      onClick={exportCsv}
    >
      <Download className="size-4" />

      Export CSV
    </Button>
  )
}