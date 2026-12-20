# ThreeJSASCIIWaterfallSeasons

**Live demo:** https://waterfall-three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> A waterfall between two rocky cliffs drawn in coloured ASCII letters, looping through spring, summer, autumn and winter, by day and by night, rendered live with three.js.

ThreeJSASCIIWaterfallSeasons is a single-page WebGL piece. A tall waterfall pours between a warm, sunlit cliff and a shadowed purple-blue one, into a misty plunge pool, and a stream winds down to the bottom of the screen. Pines stand on the cliff tops, a broad tree grows in the lower left and a wooden bench waits by the stream. Spring brings pink blossom, petals and butterflies; summer turns everything deep green; autumn colours the tree orange and red and drops its leaves; winter covers it all in snow and freezes the water's edges. Every pixel on screen is a letter from a 17-step ASCII ramp. It is for anyone who wants a calm, changing landscape in a terminal look.

## Screenshots

![ThreeJSASCIIWaterfallSeasons screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSASCIIWaterfallSeasons screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSASCIIWaterfallSeasons screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSASCIIWaterfallSeasons screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSASCIIWaterfallSeasons screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The scene is painted by one fragment shader into a small off-screen image with 2 texels across and 3.5 down per character cell, and the moving things (spray, petals, leaves, snowflakes, butterflies, fireflies and gust lines) are drawn on top as points. A second full-screen shader then reads each cell's colour, picks a letter by its brightness and draws that letter in the cell's colour. The timeline, the layout and the particles are plain JavaScript, shared line for line with the terminal version, [PythonASCIIWaterfallSeasonsTerminal](https://github.com/SUDARSHANCHAUDHARI/PythonASCIIWaterfallSeasonsTerminal). There is no model, no texture file, no npm install and no build step.

## Features

- A 48-second loop through spring, summer, autumn and winter. Each season fades in over 2.5 s.
- **Spring**: a pink blossom tree, fresh green grass with small flowers, drifting petals and six butterflies.
- **Summer**: a deep green tree and lush grass.
- **Autumn**: an orange and red tree, falling leaves and leaves piling up on the ground.
- **Winter**: a white, snow-covered tree, snow on the cliffs, pines, banks and bench, snowfall, five snow heaps and ice creeping in from the edges of the pool, the stream and the waterfall.
- **Day and night**: in **Auto** every season has a day and a night. At night the scene turns dark blue under a full moon with a glow and twinkling stars, 40 fireflies come out in spring and summer, and the waterfall stays faintly lit.
- The waterfall moves: streaks run down it, foam churns at its foot, spray jumps out of the pool, a mist cloud drifts over it and rings spread across the pool.
- **Click** for a gust of wind: petals, leaves and snowflakes within 24 units are blown sideways away from the click (the ones lying on the ground are lifted again), butterflies and fireflies scatter, and wind lines run out from the spot.
- The scene fills any window shape, portrait or landscape: the waterfall stays in the middle and the cliffs, pool, tree and bench are placed from the width.
- A status line such as `waterfall · winter · night · spray 41 · snowflakes 320`, with the time mode, cell size and grid under it.
- A hamburger button opens the settings: **Season**, **Time** (Auto, Day, Night), **Cell size** and **Capture**.
- **Screenshot** saves a PNG; **Record** saves a video (MP4 where the browser supports it, otherwise WebM).
- Keyboard shortcuts: `N` next season, `D` day / night / auto, `H` cell size, `S` screenshot, `V` record, `Space` pause, `R` restart.
- URL options: `?t=40` (start at 40 seconds, wrapped into the loop, so `?t=-8` is the same) and `?time=night` (or `day`, `auto`).
- Reduced-motion support: with `prefers-reduced-motion` the scene starts paused; clicks, keys and the panel still work.
- A plain message instead of a blank screen when WebGL is not available.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSASCIIWaterfallSeasons.git
cd ThreeJSASCIIWaterfallSeasons
python3 -m http.server -b 127.0.0.1 8080
# open http://127.0.0.1:8080
```

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN.

## How It Works

- **Two passes.** The scene renders into an off-screen target with 2 texels across and 3.5 down per character cell, so a texel is square on screen. A full-screen shader samples each cell, takes its brightest colour channel as brightness and picks glyph `floor(clamp(lum^0.75 × 1.1, 0, 0.999) × 17)` from the ramp ` .,:-~=+*vxo%#&W@`. The letter comes from a glyph atlas drawn on a 2D canvas and is tinted with the cell's colour.
- **Season timeline.** `seasonParams(t)` turns the clock into four season weights that always add up to 1, plus slower weights for snow cover, ice and fallen leaves. Names switch at 9 s (summer), 21 s (autumn), 33 s (winter) and 45 s (spring), and each change is a 2.5 s smoothstep. Negative times wrap, so the loop has no seam. `N` jumps to the next of those marks; the panel buttons land at 0, 12, 24 and 36 s, where a season is fully in.
- **Day and night.** In **Auto**, each 12 s season block starts by day, dusk begins at 6.5 s, night lasts from 8 to 10.5 s and dawn ends at the next mark, so every new season starts with a new day. **Day** and **Night** hold the light.
- **Painted scene.** The scene is 100 units tall and as wide as the window. The waterfall is 6 to 12 units wide at the lip (9% of the width) and widens by 35% on the way down from the lip at 74 to the pool at 30. The pool reaches 11 to 30 units out to each side of the falls, and the stream swings by 12% of the width (5 to 22 units) as it widens toward the bottom. One shader paints the sky, a far ridge, both cliffs with rock strata, cracks and moss, the pines, the banks, the pool, the stream, the waterfall, the foam, the mist, the tree and the bench. Season weights blend four colour sets for each part.
- **Particles.** The spray, petals, leaves and snowflakes come from one seeded mulberry32 generator. Spray leaves the pool at 45 per second; petals, leaves and snowflakes fall at 10, 14 and 24 per second for every 100 units of width at full season weight, sway in a breeze and settle on the banks or the water. A new scene starts with 3 s of history and 8 s worth of falling things, so it never begins empty.
- **Gust.** A click pushes every petal, leaf and snowflake within 24 units sideways by up to 28 units per second and lifts it by up to 7, then the breeze takes over again. Butterflies and fireflies in range flee for 1.6 s.
- **Colour.** three.js colour management is off and the output is linear, so shader colours are screen colours. The sky is darker than the waterfall and the tree, so the subject stands out. At night, colours are tinted dark blue; water, foam and the moon keep more light than the land.
- **Same scene every time.** The pines and snow heaps are placed from fixed seeds and the particles from a seeded generator, so a given time always gives the same frame.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- WebGL 2 and GLSL
- `MediaRecorder` for video capture
- HTML and CSS, no framework and no build step
- Fonts: Chakra Petch and IBM Plex Mono from Google Fonts
- Node checks: three.js r170 (MIT), fetched into `checks/vendor/` and not committed

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://waterfall-three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the top-left corner; while a recording is running the `● REC` line shares that corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `waterfall`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
