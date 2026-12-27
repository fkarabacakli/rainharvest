# Electronics list

What the current ESP32 board uses. The pins are in [architecture.md](architecture.md#6-pins).

## Controller and wiring

- 1 classic ESP32 DevKit, 38-pin (buy 2, so you have a spare)
- 1 or 2 breadboards, plus jumper wires (male-male and male-female)
- Data-capable USB cable and a 5V USB adapter to power the ESP32

## Sensors

- Analog water level sensor: tank level
- Soil moisture sensor: planter dryness
- DHT11: air temperature and humidity
- 2 LDRs with a 10 kΩ resistor each: light, for the solar platform and the streetlight

## Outputs

- 2-channel relay module: one channel per pump
- 2 small water pumps
- MG996R servo: solar platform
- Small servo: tank lid
- LED with a 220 Ω resistor: streetlight
- Separate 5V supply for the servos, sharing ground with the ESP32

## Before you wire

- The ESP32 pins only handle 3.3V.
- Wi-Fi interferes with some ESP32 analog pins. Use GPIO32 to GPIO39 for analog sensors.

# Software list

- **Firmware:** Arduino IDE with the ESP32 board package 3.x, no extra libraries
- **Everything else:** Docker, see [README.md](README.md)
- **Analytics:** Python with `pandas` and `matplotlib`, reading the exported CSV
