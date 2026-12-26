export const meter = {
  functions: {
    voltage: { label: "AC / DC voltage", max: 600, resolution: 0.1, unit: "V" },
    current: { label: "AC current (clamp)", max: 600, resolution: 0.1, unit: "A" },
    resistance: {
      label: "Resistance / continuity",
      ranges: [
        { max: 600, resolution: 0.1, unit: "Ω" },
        { max: 6000, resolution: 1, unit: "Ω" },
        { max: 60000, resolution: 10, unit: "Ω" }
      ],
      continuityLimit: 30
    },
    microamps: { label: "DC microamps", max: 200, resolution: 0.1, unit: "μA" },
    temperature: {
      label: "Temperature",
      celsius: { min: -40, max: 400, resolution: 0.1, unit: "°C" },
      fahrenheit: {
        min: -40,
        max: 752,
        resolution: 0.1,
        unit: "°F",
        todo: "TODO: confirm Fahrenheit display resolution against the manual."
      }
    },
    capacitance: {
      label: "Capacitance",
      ranges: [
        { max: 100, resolution: 0.1, unit: "μF" },
        { max: 1000, resolution: 1, unit: "μF" }
      ]
    }
  },
  scenarios: [
    {
      id: "line-voltage",
      label: "Check line voltage",
      task: "Measure a live supply using test leads in voltage mode.",
      expectedFunction: "voltage",
      connection: "leads",
      energized: true,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    },
    {
      id: "control-voltage",
      label: "Check control voltage",
      task: "Measure a live control circuit using test leads in voltage mode.",
      expectedFunction: "voltage",
      connection: "leads",
      energized: true,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    },
    {
      id: "compressor-current",
      label: "Measure compressor current",
      task: "Clamp around one conductor only. Remove test leads before measuring current.",
      expectedFunction: "current",
      connection: "clamp",
      energized: true,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    },
    {
      id: "flame-sensor",
      label: "Test a flame sensor",
      task: "Practice a DC microamp flame-sensor measurement with leads in series.",
      expectedFunction: "microamps",
      connection: "leads",
      energized: true,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    },
    {
      id: "run-capacitor",
      label: "Check a run capacitor",
      task: "Turn off power, disconnect and discharge the capacitor before measuring.",
      expectedFunction: "capacitance",
      connection: "leads",
      energized: false,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    },
    {
      id: "open-winding",
      label: "Check an isolated winding",
      task: "With power off, measure resistance across an isolated winding.",
      expectedFunction: "resistance",
      connection: "leads",
      energized: false,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    },
    {
      id: "thermocouple",
      label: "Measure temperature",
      task: "Connect a compatible temperature probe and take a temperature reading.",
      expectedFunction: "temperature",
      connection: "probe",
      energized: false,
      todo: "TODO: confirm a scenario circuit value against a provided training source."
    }
  ]
};
