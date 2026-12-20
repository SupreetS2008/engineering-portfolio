# Flightline · Interactive Engineering Portfolio

An interactive, flight-themed personal portfolio that uses browser-based graphics to present engineering projects and experience.

## Visual preview

![Grand Teton environment artwork used in Flightline](assets/teton-golden-hour.jpg)

| Cockpit overlay | Pilot artwork |
| --- | --- |
| ![Cockpit frame asset](assets/raptor-flight-deck.webp) | ![Pilot illustration asset](assets/rialto-pilot.webp) |

These are graphical assets used in the project, not screenshots of a validated simulator. See [asset credits](credits.html) for attribution.

## Overview

Flightline combines an animated introduction with an interactive portfolio organized into home, projects, experience, and contact sections. Its flight environment includes aircraft visualization, terrain, a heads-up display, camera controls, and audio. This is an entertainment and visualization prototype, not a validated flight-dynamics model or training simulator.

## Run locally

Start a local static server from the repository root:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a current desktop browser with WebGL support. Use the on-screen flight controls and section navigation; keyboard shortcuts are displayed in the interface. Reduced-motion and sound controls are available.

## Code map

| Component | Purpose |
| --- | --- |
| `index.html` / `style.css` | Portfolio structure and presentation |
| `flight.mjs` | Interactive application and navigation |
| `portfolio-flight.mjs`, `arcade-flight.mjs` | Flight behavior and camera |
| `terrain.mjs`, `aircraft.mjs` | Terrain and aircraft rendering |
| `hud.mjs`, `cinematic.mjs`, `audio.mjs` | Visual/audio feedback |

## Project status

Existing local prototype. The current source snapshot is preserved; source syntax was checked during portfolio preparation. Browser behavior and device compatibility should be tested again before a release.

## Attribution

See [asset credits](credits.html) for model, terrain, imagery, and library attribution. Third-party assets and dependencies retain their original license terms. Do not assume that a license for an asset extends to all project files.

Built with AI-assisted development and iterative design.
