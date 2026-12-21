# Glyph Anemometer

Glyph Anemometer is a small, atmospheric wind-balancing puzzle built with HTML5 Canvas, CSS, and vanilla JavaScript modules. It is designed to run locally with the VS Code Live Server extension; it needs no package install or build step.

## Level 1: The First and Higher Measures

The first level introduces the two sandstone anemometers across three-stage progression. Stage 1 targets **40 knots**, Stage 2 targets **60 knots**, and Stage 3 targets **80 knots**.

- Use **Left / Right Arrow** to rotate the selected rotor by 5 degrees.
- Use **Up / Down Arrow** to select a tower.
- Click a tower to select it, or use the **− / +** controls.
- Press **Space** to pause or resume.
- Press **R** to restart the current stage.

The instructions screen and pause overlay repeat the controls in-game.

## Level 2 Foundation

Level 2 uses the existing sandstone court with four independent anemometer towers. Click a tower or use **Up / Down Arrow** to select it, then use **Left / Right Arrow** or the − / + controls to adjust the rotor. The HUD shows each selected tower, its angle, target reading, timer, and alignment count.

Level 2 includes bounded animated wind cycles: changing compass directions, calm/build/warning/gust/settling phases, gust-adjusted tower readings, and sand erosion effects. The crystal payload now rides on a wind-driven tilting beam; rotor adjustments affect its balance, and the HUD reports its stability and drift warnings. Crystal failure conditions and Level 2 completion are not part of this milestone.

## Run locally

1. Open this folder in VS Code.
2. Install or enable the **Live Server** extension if needed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Choose **Enter the court** (or open **How to play**) to begin.

The game uses ES modules, so open it through a local server rather than directly as a `file://` page.

## Project structure

```text
Glyph Anemometer/
├── index.html
├── style.css
├── README.md
├── assets/
│   ├── images/
│   └── sounds/
└── js/
    ├── anemometer.js
    ├── controls.js
    ├── effects.js
    ├── game.js
    ├── hud.js
    ├── levels.js
    ├── main.js
    └── wind.js
```

Gameplay state, stage settings, canvas scenery, wind readings, tower drawings, and controls are kept in separate modules. All three Level 1 stages and the Level 2 four-tower foundation are implemented; crystal physics and active wind hazards are intentionally not included yet.

## Git

This project has its own repository, separate from the surrounding user folder. Once you have tested this stage, make its first checkpoint from this folder:

```powershell
git add .gitignore index.html style.css README.md js assets
git commit -m "Build the first playable wind-balancing stage" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

Stage 2 extends Level 1 from the 40-knot target to the 60-knot target. Stage 3 and later features should be added in separate, tested checkpoints.
