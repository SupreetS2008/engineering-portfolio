# Supreet Sudharshana · Interactive Engineering Portfolio

An interactive, flight-themed personal portfolio that uses browser-based graphics to present engineering projects and experience.

**[Live portfolio](https://supreets2008.github.io/engineering-portfolio/)** · [Résumé](https://supreets2008.github.io/engineering-portfolio/resume.html) · [Flight experience](https://supreets2008.github.io/engineering-portfolio/fly.html#home)

[![Engineering checks](https://github.com/SupreetS2008/engineering-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/SupreetS2008/engineering-portfolio/actions/workflows/ci.yml)

## Visual preview

![REDstone control GUI case-study screenshot](media/redstone-gui-live-data.jpg)

*Actual engineering project interface documented in the portfolio; the following images show the separate flight visualization assets.*

![Grand Teton environment artwork used in the portfolio](assets/teton-golden-hour.jpg)

| Cockpit overlay | Pilot artwork |
| --- | --- |
| ![Cockpit frame asset](assets/raptor-flight-deck.webp) | ![Pilot illustration asset](assets/rialto-pilot.webp) |

These are graphical assets used in the project, not screenshots of a validated simulator. See [asset credits](credits.html) for attribution.

## Live portfolio

[View the engineering portfolio](https://supreets2008.github.io/engineering-portfolio/) · [Enter the flight experience](https://supreets2008.github.io/engineering-portfolio/fly.html#home) · [View résumé](https://supreets2008.github.io/engineering-portfolio/resume.html)

The portfolio presents recruiter-friendly, accessible project case studies at the main URL and preserves the original 3D experience as an optional flight mode. The aerospace experience is part of the portfolio, not a separate project.

## Overview

The portfolio combines a static briefing interface with an optional interactive flight experience organized into home, projects, experience, and contact sections. Its flight environment includes aircraft visualization, terrain, a heads-up display, camera controls, and audio. This is an entertainment and visualization prototype, not a validated flight-dynamics model or training simulator.

## Blueprint site (v2)

The main page is a black-and-white blueprint / aerospace design built with Vite + React, Tailwind, Lenis and Motion, using components from [React Bits](https://reactbits.dev) (MagnetLines, Crosshair, DecryptedText, SplitFlapText, ScrollReveal, CountUp, TiltedCard, Radar, Noise) plus the smooth-scroll, bending-marquee and preloader patterns from the SPADE site.

- **Edit content:** `web/src/data.js` holds every project, stat, job and skill.
- **Edit layout:** `web/src/sections/` (one file per section) and `web/src/components/`.
- **Develop:** `cd web && npm ci && npm run dev`, then open http://localhost:5173.
- **Build:** `cd web && npm run build`. This writes `index.html` and `build/` into the repository root, which GitHub Pages serves. Commit both.
- **Preview the build:** from the repository root, `python3 -m http.server 8000` and open http://localhost:8000.
- **Résumé:** the Résumé buttons print a one-page résumé (print → Save as PDF).
- **3D blueprints:** `web/src/components/BlueprintJet.jsx` draws any GLB or STL as a hidden-line wireframe. The hero F-22 (`web/public/jets/f22.glb`) is a geometry-only copy of `assets/raptor.glb` made by `node scripts/make-jet-models.mjs` (run in `web/`). REDstone CAD is `web/public/cad/redstone-elysium.stl`; Mach is `Tiltwing_Study.stl` from the tiltwing-cad-study repo.

The original 3D flight mode is still available at `fly.html`.

## Project status

Personal portfolio using a browser-based interactive flight environment. Aircraft controls and terrain are illustrative, not a validated simulator.

## Attribution

See [asset credits](credits.html) for model, terrain, imagery, and library attribution. Third-party assets and dependencies retain their original license terms. Do not assume that a license for an asset extends to all project files.

Built with AI-assisted development and iterative design.

## Reproduce and test

Prerequisites: Node.js 24, npm (included with Node), Git, and a modern WebGL-capable browser. No API keys or environment files are required.

```sh
git clone https://github.com/SupreetS2008/engineering-portfolio.git
cd engineering-portfolio
node --test tests/*.test.mjs
cd web
npm ci
npm run dev
```

The offline regression suite covers fixed-step integration, reset, bounds and finite flight state; it does not validate physical aerodynamics. CI also builds the Vite site. For a production preview run `npm run build` from `web/`, then serve the repository root over HTTP.

## Engineering takeaways

The project separates the visual portfolio from the experimental flight model; the next improvement is broader browser and accessibility regression coverage. Actual flight performance is not claimed.
