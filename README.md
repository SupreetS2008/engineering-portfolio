# Supreet Sudharshana · Interactive Engineering Portfolio

An interactive, flight-themed personal portfolio that uses browser-based graphics to present engineering projects and experience.

## Visual preview

![Grand Teton environment artwork used in the portfolio](assets/teton-golden-hour.jpg)

| Cockpit overlay | Pilot artwork |
| --- | --- |
| ![Cockpit frame asset](assets/raptor-flight-deck.webp) | ![Pilot illustration asset](assets/rialto-pilot.webp) |

These are graphical assets used in the project, not screenshots of a validated simulator. See [asset credits](credits.html) for attribution.

## Live portfolio

[View the engineering portfolio](https://supreets2008.github.io/engineering-portfolio/) · [Enter the flight experience](https://supreets2008.github.io/engineering-portfolio/fly.html#home) · [View résumé](https://supreets2008.github.io/engineering-portfolio/resume.html)

The portfolio presents recruiter-friendly, accessible project case studies at the main URL and preserves the original 3D experience as an optional flight mode. No separate Flightline project is listed.

## Overview

The portfolio combines a static briefing interface with an optional interactive flight experience organized into home, projects, experience, and contact sections. Its flight environment includes aircraft visualization, terrain, a heads-up display, camera controls, and audio. This is an entertainment and visualization prototype, not a validated flight-dynamics model or training simulator.

## Run locally

Start a local static server from the repository root:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 for the portfolio; select Fly or visit http://localhost:8000/fly.html#home in a current browser with WebGL support. Use the on-screen flight controls and section navigation; keyboard shortcuts are displayed in the interface. Reduced-motion and sound controls are available.

## Code map

| Component | Purpose |
| --- | --- |
| `index.html`, `briefing.css`, `resume.html`, `projects/` | Accessible portfolio and individual case studies |
| `fly.html`, `style.css` | Original interactive cockpit and presentation |
| `flight.mjs` | Interactive application and navigation |
| `portfolio-flight.mjs`, `arcade-flight.mjs` | Flight behavior and camera |
| `terrain.mjs`, `aircraft.mjs` | Terrain and aircraft rendering |
| `hud.mjs`, `cinematic.mjs`, `audio.mjs` | Visual/audio feedback |

## Project status

Personal portfolio using a browser-based interactive flight environment. Aircraft controls and terrain are illustrative, not a validated simulator.

## Attribution

See [asset credits](credits.html) for model, terrain, imagery, and library attribution. Third-party assets and dependencies retain their original license terms. Do not assume that a license for an asset extends to all project files.

Built with AI-assisted development and iterative design.
