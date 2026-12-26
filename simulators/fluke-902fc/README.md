# HVAC clamp meter simulator

An independent, static browser training simulator for guided HVAC meter practice. It is not affiliated with or endorsed by Fluke Corporation and is not a substitute for the manufacturer's manual or safe work practices.

## Sources

- `../../0db4718f-5d1a-4de1-9f71-b10800c2c1ec_original file.pdf` — *902 FC Users Manual*. The function list and controls are based on pages 10–12; operating behavior is based on pages 12–18; measurement ranges and resolution are based on page 26.
- `../../copilot-instructions.md` and `../../.github/copilot-instructions.md` — portal structure, simulator features, and safety requirements.

The simulator uses the manual's listed maximums, resistance/capacitance ranges, resolution, and continuity threshold. It models Hold, MIN/MAX, backlight, AC/DC selection, and °C/°F selection described in the manual. Its input value is supplied by the learner; no circuit or equipment values are presented as manufacturer specifications. The manual's specifications list temperature resolution in Celsius but not Fahrenheit; the Fahrenheit display resolution remains marked TODO in `data.js`.

## Source gaps

The manual does not provide HVAC training-circuit target values or diagnostic pass/fail criteria. Each scenario in `data.js` therefore asks the learner to supply a practice value and is marked `TODO: confirm a scenario circuit value against a provided training source.` Do not treat the example task labels as service guidance.

## Run

Open `index.html` in a modern browser or publish the repository root with GitHub Pages. The site uses only relative paths, vanilla JavaScript modules, and local CSS; it requires no build step, backend, or external runtime requests.
