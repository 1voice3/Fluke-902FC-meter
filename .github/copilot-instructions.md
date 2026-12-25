# Copilot Instructions: HVAC Simulator Portal

## Project purpose
This repo is a free, public training portal of interactive HVAC simulators hosted on GitHub Pages. The first simulator is a **Fluke 902 FC HVAC clamp meter simulator**. Later simulators cover VFDs, control boards, and other HVAC equipment and tools. The audience is HVAC technicians and apprentices who use the simulators to practice and learn. They are training aids, not service references.

## Hard constraints
- Static site only. No backend, no server code, no databases, no build step.
- Vanilla HTML, CSS, and JavaScript only. No frameworks, no npm packages, no bundlers.
- No external CDNs or network requests at runtime. The site must work offline once loaded.
- Must deploy as-is on GitHub Pages from the `main` branch root.
- Use relative paths only (for example `./style.css`), because the site is served from a repo subpath.
- Mobile-first and touch-friendly. Techs will use phones and tablets in the field. Minimum tap target is 44px.

## Folder structure
```
/index.html                  Portal landing page linking to every simulator
/assets/                     Shared CSS, JS, and icons used by all simulators
/simulators/
  fluke-902fc/
    index.html
    style.css
    script.js
    data.js                  All spec values, ranges, and scenarios live here
    README.md                Sources used and what is simulated
  <next-simulator>/          Same layout, one folder per simulator
/.github/copilot-instructions.md
```
- One self-contained folder per simulator. Do not make simulators depend on each other.
- Shared styles or helpers go in `/assets/` only when two or more simulators use them.
- When adding a simulator, also add a card linking to it on the root `index.html`.

## Code conventions
- Use `const` and `let`, never `var`. Use ES modules only if they work from GitHub Pages without a build.
- Keep logic separate from display. Put meter, device, and scenario logic in plain functions that take inputs and return values. Keep DOM updates in a small set of render functions.
- Put every spec value, range, unit, fault code, and scenario in `data.js`. Do not hard-code them in logic or HTML.
- Use clear names, small functions, and short comments that explain why, not what.
- Use semantic HTML, label every control, support keyboard use, and keep text contrast high.
- No `alert()` popups. Show messages in the page.

## Fluke 902 FC simulator requirements
Simulate a handheld HVAC clamp meter on screen.

**Interface**
- A realistic meter layout: LCD display, rotary function dial, buttons, and a clamp-jaw graphic.
- A dial that selects functions: AC voltage, DC voltage, AC current (clamp), resistance, continuity, capacitance, temperature, and microamps DC (flame sensor). Confirm the real function list against the manual excerpt in the repo before finalizing.
- LCD behavior: units, decimal placement, and auto-ranging as the real meter does. Show "OL" for over-range and an appropriate display for open circuits.
- Buttons modeled on the real meter, such as Hold, Min/Max, and Range, only if the manual excerpt confirms them.

**Training scenarios**
- Provide a selectable scenario list. Examples: check a run capacitor, measure compressor amp draw, check line and control voltage, test a flame sensor, measure a thermocouple temperature.
- Each scenario sets the "true" circuit values. The meter reading must follow from the dial position and where the user places the leads or clamp.
- Include good and faulty cases, such as a capacitor out of tolerance or an open winding.
- After the user takes a reading, give brief feedback on what it indicates.

**Safety teaching**
- Remind users to select the correct function before connecting leads.
- If the user picks a mismatched function, for example resistance on a live circuit, show a clear on-screen warning that explains why it is wrong. Do not simulate a damaged meter.

## Accuracy and source rules
- Only use specifications and behavior that come from manual excerpts or notes I have placed in the repo (for example in `/simulators/fluke-902fc/sources/`). If a value is not in a provided source, do not invent it. Mark it `TODO: confirm against manual` in `data.js` and tell me.
- Do not copy manual text, diagrams, photos, or Fluke logos into the site. Write original wording and draw original graphics (CSS or SVG).
- Do not use the Fluke trademark in a way that suggests this is an official Fluke product. Include this footer on every simulator page: "Independent training simulator. Not affiliated with or endorsed by Fluke Corporation. Not a substitute for the manufacturer's manual or safe work practices."
- Note in each simulator's `README.md` which sources the data came from.

## Workflow rules for agents
- Make small, focused changes and open a pull request. Do not push directly to `main`.
- Before finishing, check that the page loads with no console errors and that all links and asset paths work with relative paths.
- Briefly describe in the PR what changed, which values came from which source, and any `TODO: confirm` items left.
- Ask me before adding a new dependency, changing the folder structure, or changing the deployment setup.
