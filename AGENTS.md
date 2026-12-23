# ThreeJSASCIIWaterfallSeasons Repository Instructions

## Scope

ThreeJSASCIIWaterfallSeasons is a single static page, `index.html`, with no build step and no asset files. Node checks live in `checks/`, and the shared `threejs-sites` Worker answers `/api/visits` and holds the `DB` binding; `functions/api/visits.js` is the older Cloudflare Pages version of the visit counter, kept but not deployed. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- The timeline, day and night, the layout, the particles and the click gust live between `// SIM-START` and `// SIM-END`. It is plain JavaScript with no THREE or DOM use, so `checks/season-check.mjs` can cut it out and run it. The Python terminal version (`PythonASCIIWaterfallSeasonsTerminal/waterfall.py`) is a line-for-line port with the same constants, mulberry32 `rng`, spawn order and step order, so both give the same numbers to about 1e-13. Keep the two in step.
- `seasonParams(t)` is the only season timeline. The loop is 48 s (`CYCLE`) and wraps negative times too, so `?t=-8` shows the same frame as `t = 40`. The four season weights stay in 0..1 and add up to 1; `snow`, `ice` and `litter` stay in 0..1; the end of the loop meets its start.
- Season names switch at the marks 9 s (summer), 21 s (autumn), 33 s (winter) and 45 s (spring), where a 2.5 s change starts. `N` jumps to the next of `SEASON_MARKS` (9, 21, 33, 45, 57). The panel's season buttons jump to `SEASON_START` (0, 12, 24, 36 s) within the current loop, where the season is fully in.
- Time modes are `auto`, `day` and `night` (`D` cycles them). In `auto`, `nightAuto` gives each 12 s season block a day, a dusk from 6.5 s, a night from 8 to 10.5 s and a dawn that ends at the next mark.
- The scene is `WORLD_H` = 100 units tall and as wide as the screen; `layout(Wu)` places the waterfall in the middle and sizes the falls, pool, stream, tree and bench from the width, so it fills portrait and landscape. A resize keeps the particles where they are on screen.
- Spring: petals and up to `BUTTERFLIES` (6) by day. Autumn: falling leaves and `litter` on the ground. Winter: snowflakes, snow cover, snow heaps and ice. Spring and summer nights: up to `FIREFLIES` (40). Spray leaves the pool all year.
- A click is `poke`, a gust of wind: every petal, leaf and snowflake within `GUST_RADIUS` (24) gets `GUST_POWER` × (0.4 + 0.6 k) sideways, away from the click (k is 1 at the click and 0 at the edge), and 7 k upward; the ones lying on the ground are lifted again; butterflies and fireflies flee for `SCARE_TIME`. Wind lines are drawn for `GUST_LIFE` seconds.
- A new scene (`makeSim`) starts with `PREFILL` (8 s) worth of falling things and `WARM_STEPS` (3 s) of physics at the start time, so it never begins empty.
- Rendering is two passes, like the ASCII koi pond. Pass 1 draws into a render target with 2 texels per cell across and 3.5 down: one full-screen fragment shader paints the scene, then layer 0 (solid points) and layer 1 (additive firefly glow). Points are at least 4.5 texels across so each one covers a cell centre. Pass 2 is the ASCII shader: glyph index `floor(clamp(pow(lum, 0.75) * 1.1, 0.0, 0.999) * uCount)` over ` .,:-~=+*vxo%#&W@`.
- Colour management is off before the first `THREE.Color`, and the output is linear, so shader colours are screen colours. The sky stays dimmer than the waterfall and the tree. At night water, foam and the moon keep more light than the land (`TBRIGHT`), and snow keeps only `SNOW_NIGHT` of that extra light, so the waterfall still stands out.
- The shader clock wraps every 480 s (`SCENE_TIME_WRAP`) so float32 noise stays sharp in long sessions.
- Keys: `N` next season, `D` day / night / auto, `H` cell size, `S` screenshot, `V` record, `Space` pause, `R` restart. Keys and the panel change the same state and `syncPanel` copies it back. A focused panel button or slider keeps Space, Enter and the arrows for itself.
- URL options: `t` (start time in seconds, wrapped into the loop) and `time` (`auto`, `day` or `night`).
- The hamburger button opens and closes the settings with correct `aria-expanded`. Keep `[hidden] { display: none !important; }`, because `.panel` and `.nogl` set `display: grid`.
- `prefers-reduced-motion` starts paused. Clicks, keys and the panel still work.
- When WebGL is unavailable, the page shows the `#nogl` message instead of a blank screen.
- Keep the `window.__waterfall` test hook (`state`, `seasonParams`, `sim`, `poke`, `grid`, `drawAt`). `drawAt(t)` builds the scene at t (wrapped into the loop, with its warm-up), pauses and draws that frame, because background tabs throttle `requestAnimationFrame`.
- The visit counter posts at most once per browser per day to `/api/visits` (site name `waterfall`) and stays hidden when it cannot be reached or while recording.
- Change the look only when the project owner asks, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/asciiwaterfall-check.mjs && node --check /tmp/asciiwaterfall-check.mjs
```

The Node checks live in `checks/`. Run everything below from `checks/`. First fetch the vendor file into `checks/vendor/` (ignored by Git):

```sh
curl --create-dirs -fsSLo vendor/three.module.js https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
```

Then run each check and its control:

```sh
node season-check.mjs      # exit 0: hand-worked timeline answers at t = 0, 10.25, 22, 30, 40, 46.25; names switch at 9, 21, 33, 45; N marks; negative times wrap; auto night at 0, 4.25, 6; particles by season; determinism; the gust
node control-season.mjs    # exit 1: same check with the negative-time wrap removed (plain t % CYCLE)
node api-check.mjs         # exit 0: import map pins three@0.170.0, vendor is r170, every THREE.* name the page uses exists in r170
node control-api.mjs       # exit 1: same check with a removed API (THREE.sRGBEncoding) added to the page
```

If the SIM block changes, make the same change in `waterfall.py` and compare the two: build `makeSim(aspect, t0, mode)` in both at a few aspects, times and modes, step 150 times at 1/30 s with pokes at steps 30, 60 and 90, and the season weights, layout, particles, flyers and emitted points must agree to about 1e-12.

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: without it `http.server` listens on every interface and serves the whole folder. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-05. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
