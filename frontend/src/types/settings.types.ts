export interface DeviceSettings {
  deviceId: string
  phMin: number | string
  phMax: number | string
  turbidityMaxNtu: number | string
  levelMinPct: number | string
  soilDryPct: number | string
  soilWetPct: number | string
  irrigationDurationS: number | string
  irrigationCooldownS: number | string
  pumpMaxS: number | string
  autoIrrigation: boolean
  isDefault: boolean
  updatedAt: string | null
}

export interface UpdateDeviceSettingsRequest {
  phMin: number
  phMax: number
  turbidityMaxNtu: number
  levelMinPct: number
  soilDryPct: number
  soilWetPct: number
  irrigationDurationS: number
  irrigationCooldownS: number
  pumpMaxS: number
  autoIrrigation: boolean
}

export interface UpdateDeviceSettingsResponse {
  settings: DeviceSettings
  configPublished: boolean
}