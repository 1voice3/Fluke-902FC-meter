import { meter } from "./data.js";

const $ = (selector) => document.querySelector(selector);
const scenarioSelect = $("#scenario-select");
const functionSelect = $("#function-select");
const circuitValue = $("#circuit-value");
const openCircuit = $("#open-circuit");
const reading = $("#reading");
const unit = $("#unit");
const status = $("#status");
const modeIndicator = $("#mode-indicator");
const holdIndicator = $("#hold-indicator");
const recordIndicator = $("#record-indicator");
const warning = $("#warning");
const feedback = $("#feedback");
const measureButton = $("#measure-button");
const inputUnit = $("#input-unit");
const history = [];
let displayHold = false;
let heldReading = null;
let minMaxActive = false;
let mode = "AC";

for (const scenario of meter.scenarios) {
  const option = document.createElement("option");
  option.value = scenario.id;
  option.textContent = scenario.label;
  scenarioSelect.append(option);
}

const activeScenario = () => meter.scenarios.find(({ id }) => id === scenarioSelect.value);

function expectedUnit() {
  const selectedFunction = functionSelect.value;
  if (selectedFunction === "voltage") return "V";
  if (selectedFunction === "current") return "A";
  if (selectedFunction === "resistance") return "Ω";
  if (selectedFunction === "microamps") return "μA";
  if (selectedFunction === "temperature") return mode === "C" ? "°C" : "°F";
  return "μF";
}

function setSetup() {
  const scenario = activeScenario();
  const taskInput = $("#circuit-value");
  const connection = $("#connection-summary");
  const circuit = $("#circuit-summary");
  openCircuit.checked = false;
  taskInput.disabled = false;
  $("#scenario-task").textContent = scenario.task;
  connection.textContent = `Connection: ${scenario.connection}`;
  circuit.textContent = `Circuit: ${scenario.energized ? "energized" : "de-energized"}`;
  inputUnit.textContent = expectedUnit();
  $("#input-help").textContent = `${scenario.todo} Enter a practice value; it is not a device specification.`;
  if (scenario.expectedFunction !== functionSelect.value) {
    feedback.textContent = `For this task, select ${meter.functions[scenario.expectedFunction].label}.`;
  }
  renderWarning();
}

function renderWarning() {
  const scenario = activeScenario();
  const unsafeFunction = scenario.energized && ["resistance", "capacitance"].includes(functionSelect.value);
  const mismatched = scenario.expectedFunction !== functionSelect.value;
  warning.hidden = !unsafeFunction && !mismatched;
  if (unsafeFunction) {
    warning.textContent = "Safety warning: do not measure resistance or capacitance on an energized circuit. Stop and de-energize the circuit before continuing. This simulator will not take the reading.";
  } else if (mismatched) {
    warning.textContent = `Function mismatch: this task calls for ${meter.functions[scenario.expectedFunction].label}. Select the correct function before taking a reading.`;
  }
  measureButton.disabled = unsafeFunction || mismatched;
  measureButton.setAttribute("aria-disabled", String(measureButton.disabled));
}

function formatReading(value, resolution) {
  const decimals = resolution < 1 ? Math.max(0, `${resolution}`.split(".")[1]?.length ?? 0) : 0;
  const rounded = Math.round(value / resolution) * resolution;
  return rounded.toFixed(decimals);
}

function supportedRange(value, selectedFunction) {
  const config = meter.functions[selectedFunction];
  const ranges = config.ranges ?? [{ max: config.max, resolution: config.resolution, unit: config.unit }];
  return ranges.find((range) => Math.abs(value) <= range.max);
}

function normalizedInput() {
  const value = Number(circuitValue.value);
  if (!Number.isFinite(value) || circuitValue.value.trim() === "") return null;
  if (mode === "F" && functionSelect.value === "temperature") {
    return (value - 32) * 5 / 9;
  }
  return value;
}

function showValue(value, isOpen = false) {
  const selectedFunction = functionSelect.value;
  const config = meter.functions[selectedFunction];
  let displayValue = value;
  let displayUnit = expectedUnit();
  let resolution;

  if (isOpen || value === null) {
    reading.textContent = "OL";
    unit.textContent = isOpen ? "OPEN CIRCUIT" : "ENTER VALUE";
    status.textContent = isOpen ? "OPEN" : "INPUT";
    return { text: reading.textContent, unit: unit.textContent };
  }

  if (selectedFunction === "temperature") {
    if (mode === "F") {
      displayValue = value * 9 / 5 + 32;
      displayUnit = "°F";
    }
    const limits = mode === "F" ? config.fahrenheit : config.celsius;
    if (displayValue < limits.min || displayValue > limits.max) {
      reading.textContent = "OL";
      unit.textContent = displayUnit;
      status.textContent = "OVER";
      return { text: "OL", unit: displayUnit };
    }
  }

  if (selectedFunction === "temperature" && mode === "F") {
    resolution = config.fahrenheit.resolution;
  } else if (selectedFunction === "temperature") {
    resolution = config.celsius.resolution;
  } else {
    const range = supportedRange(value, selectedFunction);
    if (!range) {
      reading.textContent = "OL";
      unit.textContent = displayUnit;
      status.textContent = "OVER";
      return { text: "OL", unit: displayUnit };
    }
    resolution = range.resolution;
    displayUnit = range.unit;
  }

  const text = formatReading(displayValue, resolution);
  reading.textContent = text;
  unit.textContent = displayUnit;
  status.textContent = selectedFunction === "resistance" && Math.abs(value) < config.continuityLimit ? "BEEP" : "READ";
  return { text, unit: displayUnit };
}

function takeReading() {
  renderWarning();
  if (measureButton.disabled) return;
  const value = openCircuit.checked ? null : normalizedInput();
  if (!openCircuit.checked && value === null) {
    feedback.textContent = "Enter a numeric practice-circuit value before taking a reading.";
    circuitValue.focus();
    return;
  }

  const result = showValue(value, openCircuit.checked);
  if (!displayHold || !heldReading) {
    heldReading = result;
  } else if (heldReading) {
    reading.textContent = heldReading.text;
    unit.textContent = heldReading.unit;
  }
  if (result.text !== "OL") {
    history.push(Number(result.text));
    if (minMaxActive) {
      const extrema = `MIN ${Math.min(...history)} / MAX ${Math.max(...history)}`;
      recordIndicator.textContent = extrema;
    }
  }
  feedback.textContent = openCircuit.checked
    ? "OL indicates an open circuit / over-range display for this resistance practice case."
    : functionSelect.value === "resistance" && Math.abs(value) < meter.functions.resistance.continuityLimit
      ? `The entered resistance is below the manual's ${meter.functions.resistance.continuityLimit} Ω continuity threshold; continuity indication is active.`
      : `Practice reading shown. Compare it with the equipment documentation and the task’s expected value.`;
}

function resetReading() {
  reading.textContent = "----";
  unit.textContent = "SELECT FUNCTION";
  status.textContent = "PRACTICE";
  history.length = 0;
  recordIndicator.textContent = "";
  heldReading = null;
  displayHold = false;
  minMaxActive = false;
  holdIndicator.textContent = "";
  $("#hold-button").setAttribute("aria-pressed", "false");
  $("#minmax-button").setAttribute("aria-pressed", "false");
}

function syncFunctionMode() {
  if (functionSelect.value === "temperature") mode = "C";
  else if (functionSelect.value === "microamps") mode = "DC";
  else if (functionSelect.value === "current") mode = "AC";
  else if (!["voltage"].includes(functionSelect.value)) mode = "—";
  modeIndicator.textContent = mode;
  $("#mode-button").textContent = functionSelect.value === "temperature" ? "°C / °F" : "AC / DC";
  $("#mode-button").disabled = !["voltage", "temperature"].includes(functionSelect.value);
}

scenarioSelect.addEventListener("change", () => {
  setSetup();
  resetReading();
});

functionSelect.addEventListener("change", () => {
  syncFunctionMode();
  setSetup();
  resetReading();
});

circuitValue.addEventListener("input", () => {
  inputUnit.textContent = expectedUnit();
});

openCircuit.addEventListener("change", () => {
  circuitValue.disabled = openCircuit.checked;
});

measureButton.addEventListener("click", takeReading);

$("#hold-button").addEventListener("click", (event) => {
  displayHold = !displayHold;
  event.currentTarget.setAttribute("aria-pressed", String(displayHold));
  holdIndicator.textContent = displayHold ? "H" : "";
  feedback.textContent = displayHold ? "Display hold is on; new readings will not replace the displayed value." : "Display hold is off.";
});

$("#minmax-button").addEventListener("click", (event) => {
  minMaxActive = !minMaxActive;
  if (minMaxActive) history.length = 0;
  event.currentTarget.setAttribute("aria-pressed", String(minMaxActive));
  if (!minMaxActive) recordIndicator.textContent = "";
  feedback.textContent = minMaxActive ? "MIN / MAX recording is on for readings taken from now on." : "MIN / MAX recording is off.";
});

$("#backlight-button").addEventListener("click", (event) => {
  const enabled = event.currentTarget.getAttribute("aria-pressed") !== "true";
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
  document.body.classList.toggle("backlight-on", enabled);
});

$("#mode-button").addEventListener("click", () => {
  if (functionSelect.value === "voltage") mode = mode === "AC" ? "DC" : "AC";
  else if (functionSelect.value === "temperature") mode = mode === "C" ? "F" : "C";
  else return;
  modeIndicator.textContent = mode;
  inputUnit.textContent = expectedUnit();
  resetReading();
});

syncFunctionMode();
setSetup();
