export interface DeviceSettings {
  deviceId: string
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