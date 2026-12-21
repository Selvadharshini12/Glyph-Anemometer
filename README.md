# Glyph Anemometer

Glyph Anemometer is a browser-based wind-balancing puzzle set in an ancient sandstone monolith court. Adjust interconnected anemometer rotors, bring their wind-speed gauges into harmony, and keep a fragile crystal balanced as desert gusts shift the readings.

The game runs locally in a modern browser using VS Code Live Server. It has no package installation, build step, framework, or external runtime dependency.

## Team Members

**Team Leader**

- Selvadharshini S

**Team Members**

1. Dinesh Kumar C
2. RithviKK M V
3. Navina T

## Story and objective

The monolith court's old wind instruments have fallen out of harmony. Restore them by adjusting each tower's rotor until its gauge matches the displayed target. Level 1 introduces the instruments; Level 2 adds changing desert winds and a crystal carried by a tilting beam.

## Technologies

- HTML5 and CSS3
- Vanilla JavaScript ES modules
- HTML5 Canvas 2D API
- `requestAnimationFrame` for the animation loop
- `ResizeObserver` for resizing the canvas with the game area

## Features

- Animated sandstone desert court, bronze rotors, wind effects, and crystal
- Canvas-rendered towers, gauges, wind streaks, erosion, and crystal beam
- Independent rotor controls and target feedback
- Responsive game layout and HUD
- Main menu, instructions, pause, replay, restart, and level transitions
- Level 2 crystal failure and victory screens

## Level 1: Three measures

Level 1 has two interconnected towers and three stages:

| Stage | Target wind speed |
| --- | ---: |
| 1 - The First Measure | 40 knots |
| 2 - The Higher Measure | 60 knots |
| 3 - The Highest Measure | 80 knots |

Adjust both rotors until both gauges match the target. Complete all three stages to unlock Level 2.

## Level 2: The Interconnected Court

Level 2 has four independently adjustable towers and four wind-speed gauges. Its active desert wind cycles through calm, warning, gust, and settling phases, with changing directions, warning messages, and wind effects on the readings.

A crystal sits on a tilting beam. Wind forces move the beam and crystal; monitor the stability meter and keep the crystal balanced while tuning all four gauges to the 60-knot target.

- **Game over:** crystal stability reaches 25% or lower.
- **Victory:** all four gauges match the target while crystal stability is at least 70% for 1.2 seconds.

## Controls

| Input | Action |
| --- | --- |
| Left / Right Arrow | Rotate the selected rotor by 5 degrees |
| Up / Down Arrow | Select the next / previous tower |
| Space | Pause or resume |
| R | Restart the current trial during play or pause |
| Click a tower | Select that tower |
| − / + buttons | Rotate the selected rotor |

Use the on-screen buttons to start, view instructions, continue to the next stage or level, replay, restart, resume, or return to the main menu.

## Run with VS Code Live Server

1. Open the project folder in VS Code.
2. Install or enable the **Live Server** extension if it is not already available.
3. Open `index.html`, then choose **Open with Live Server**.
4. In the browser, choose **Enter the court** or **How to play**.

Serve the project over HTTP so the browser can load the JavaScript ES modules; opening `index.html` directly as a `file://` URL is not the supported run method.

## Project structure

```text
Glyph Anemometer/
├── index.html
├── style.css
├── README.md
├── assets/
│   ├── images/
│   │   └── .gitkeep
│   └── sounds/
│       └── .gitkeep
└── js/
    ├── anemometer.js
    ├── controls.js
    ├── crystal.js
    ├── effects.js
    ├── game.js
    ├── hud.js
    ├── levels.js
    ├── main.js
    └── wind.js
```

The asset folders are placeholders; the current visuals are drawn with Canvas and CSS. JavaScript modules divide the game loop and state, levels, tower rendering, wind, crystal, effects, HUD, and controls.

## Testing

The final development check included:

- JavaScript syntax validation with `node --check` for every file in `js/`
- `git diff --check`
- Browser checks of all three Level 1 targets and their progression, Level 2 tower controls and wind phases, crystal balancing and stability, failure/restart, and victory/Play Again
- Pause, resume, restart, replay, main-menu, and level-transition checks
- Responsive layout and canvas-resize checks from 320x500 through 1440x900; the tested viewports had no horizontal or vertical page overflow
- Verification that the HTML, stylesheet, module imports, and referenced local files resolve; no external runtime dependencies or media assets are required
