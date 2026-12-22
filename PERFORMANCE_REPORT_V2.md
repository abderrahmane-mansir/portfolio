# Portfolio performance V2

> **Current homepage update**
>
> The tables below document an earlier build. The homepage now uses one native `thinking-orbs` canvas at 64 px during the AI introduction and 32 px beside Hey. The library draws the sphere using `searching`, `solving` or `listening`. The choice survives client navigation. A new document rerolls it and avoids an immediate repeat when session storage works. There is no waving-hand request or SVG orb. First display requires React hydration. The five-second ceiling, readiness checks and Skip or Escape determine when the intro finishes.
>
> The PFE band between Hero and Projects uses the [original GlassCard registry source](https://liquidglass.onemorethink.dev/r/card.json) and the installed glass engine. It imports the card within 80 px of the section. The only additional card option passes the existing backdrop selector to the engine to limit live snapshots to the PFE area. The snapshot text painter now copies CSS text strokes for the outlined row. The glass host has its own intersection observer and the CSS tracks pause outside the section. With reduced motion, the orb and typography stay still and glass uses a static snapshot. The email CTA uses the contact address in `siteConfig`.

### Focused production checks for the orb and PFE card

One before and one after run in fresh headless Edge at 1366 × 768 and DPR 1, with extensions disabled and no added throttling. Initial transfer sums navigation and resource timing entries 1.2 s after intro dismissal. The reference here was the immediately preceding local build with an intro-only orb. Script figures are encoded body bytes.

| Observation | Previous | Current |
| --- | ---: | ---: |
| Initial scripts | 239,365 B | 240,463 B |
| Initial total transfer | 514,861 B | 517,617 B |
| Additional scripts after scrolling to PFE | — | 43,815 B |
| Greeting orb draws in 2 s | 0 | 122 |
| Glass draws in 2 s with only the hero visible | — | 0 |

The visible 32 px `solving` orb averaged 1.04 ms per animation callback. With the card centered for two seconds there were 122 glass draws averaging 2.48 ms per callback and zero orb draws. Returning to the top produced 120 orb draws and zero glass draws in two seconds. The measurement wrapped requestAnimationFrame and identified callbacks by canvas clear and glass copy calls. These timings include browser scheduling effects and exclude GPU presentation. They are single local samples, not field estimates. The added ongoing cost is the permanent greeting animation.

Browser checks covered normal completion, Skip, Escape, internal return via Projects, reload, both themes and reduced motion. The 64 px and 32 px presets shared the same canvas during the handoff. The measured maximum was one orb. The glass canvas showed changing red pixels in both halves with the two CSS tracks moving in opposite directions. Pausing froze both rows and the canvas. Checked emulated mobile layouts at 320, 390 and 412 px. No horizontal overflow was observed. The email link destination was inspected without sending mail. No new Lighthouse scores were collected.

## Scope

Tested the working directory on 21 December 2026, including the pending About, contact, gallery, project and shader changes. The local checkpoint is `%TEMP%\portfolio-lab\local-v2-20261221-170110.tar` (20,220,416 bytes). It contains source and untracked assets, excluding Git metadata, installed packages and build caches. The starting HEAD was `9e5c4a51066d3ce6094328d7d7c62eb946f5c2d5`. Checking out that commit alone would omit the local edits. No branch was merged. The older [performance report](PERFORMANCE_REPORT.md) informed the investigation. All numbers below come from fresh production builds of the local tree.

## Production home page

Each value is the median of three independent runs of the same profile. Lighthouse simulated throttling and the browser probes below have different clocks. Compare within a row. Transfer is Lighthouse total byte weight over the navigation collection window, including any speculative requests it observed. Script bytes are the sum of transferred bytes for Script requests in those same runs.

| Metric | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | ---: | ---: | ---: | ---: |
| Performance /100 | 38 | **60** | 53 | **82** |
| FCP | 1.36 s | 1.28 s | 0.39 s | 0.32 s |
| LCP | 6.72 s | **3.99 s** | 2.02 s | **0.96 s** |
| TBT | 13,861 ms | **1,463 ms** | 2,390 ms | **372 ms** |
| CLS | 0 | 0 | 0 | 0 |
| Speed Index | 10.19 s | 3.61 s | 3.03 s | 1.08 s |
| Main thread work | 74.44 s | 6.95 s | 7.26 s | 2.07 s |
| Total transfer in bytes | 1,317,394 | 867,060 | 1,881,506 | 867,060 |
| Script transfer in bytes | 475,780 | 233,876 | 475,780 | 233,876 |

All six updated runs scored 100 for accessibility, best practices and SEO. Automated scores do not cover every interaction. The external waving hand transferred zero bytes in the first two mobile baseline runs. In the successful third run the page transferred 1,881,649 bytes. One desktop baseline run fetched fewer speculative scripts. The new local hand loaded in all six runs. Transfer dropped by 34% against the mobile median and 54% against the desktop median.

| Profile | Scores in order | LCP in ms | TBT in ms |
| --- | --- | --- | --- |
| Mobile before | 38, 38, 37 | 6717, 6592, 6787 | 12200, 13861, 27366 |
| Mobile after | 50, 70, 60 | 4164, 3675, 3994 | 5670, 807, 1463 |
| Desktop before | 58, 53, 53 | 1634, 2018, 2018 | 1944, 2390, 2454 |
| Desktop after | 73, 82, 86 | 1047, 958, 759 | 584, 372, 317 |

## Browser timings and draw counts

One fresh dark-theme session per viewport and build. These are diagnostic samples. Machine load varied appreciably, including a Lighthouse benchmark index range of 286.5 to 935.5 across the updated runs. The tests used identical configurations, with no guarantee of identical host CPU availability.

| Observed event | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | ---: | ---: | ---: | ---: |
| First usable hero link | 13,791 ms | **2,275 ms** | 7,159 ms | **867 ms** |
| Projects click to first real composite | 8,203 ms | **3,144 ms** | 2,670 ms | **1,137 ms** |
| Projects click to following animation frame | 8,445 ms | 3,259 ms | 2,740 ms | 1,149 ms |
| Idle portrait draw calls in 1.3 s | 11 | 0 | 79 | 0 |
| Small detached canvas readbacks | 30 | 8 | 30 | 8 |

- First usable means the first animation frame when the **View My Work** anchor is hit-testable and its combined ancestor opacity reaches 60%. The anchor has a real destination before hydration. This is a visibility and hit-test proxy. It does not measure field INP or full hydration.
- Desktop used 1366 × 768 at DPR 1 with 40 ms latency and 1,280,000 bytes/s down. Mobile emulated touch at 412 × 823, DPR 1.75, 4× CPU slowdown, 150 ms latency and 204,800 bytes/s down. The desktop pointer hovered the Projects navigation link for 200 ms before clicking. Mobile tapped directly.
- The probe intercepts the first successful lights draw to the default framebuffer in a live WebGL context, excluding intermediate bloom passes. This measures command submission. The following animation frame is a second observation. Neither provides the physical GPU presentation timestamp or guarantees that the wipe has fully cleared. The new lights performance mark agreed with the hook within 1 ms on both devices.
- The updated gradient submitted its first frame at 1.62 s desktop and 5.07 s mobile. On mobile the timeout let the intro end before the shader was ready. Small disconnected canvas readbacks are a proxy for glyph mask work, counted with the same width filter on both builds.

## What changed and why

### Start the hero at first paint

- `components/hero/hero.tsx` and `hero.css` put the hero copy, links and first portrait in the static HTML. CSS starts the existing 800 ms copy and 1 s photo entrances at style availability. Waiting for client-side animation setup had delayed the workflow paragraph, the LCP element in all six baseline runs. The animated title still uses its own Canvas 2D sequence.
- `app/layout.tsx`, `components/hero/intro-bootstrap.ts` and `portfolio-intro.tsx` add a simulated assistant exchange in the existing space above the hero. It inherits the page type and theme. No API, extra animation package, modal, scroll lock or artificial minimum. Status lines are presentation copy. The readiness events are separate. The client checks a hero frame, the hero typeface, the first image decode and the gradient's first composite or fallback. Completion accelerates the word reveal and fades it out. No dependency on the hover portrait, footer or Projects.
- The first document uses a sessionStorage flag. A deep link, reduced motion or blocked storage bypasses the intro. A native Skip button, Escape, link activation and page exit can dismiss it before hydration. CSS hides the exchange by 2.6 s and an independent timer removes its state. Busy main threads can deliver a timer late. Content never waits for the timer. With scripting disabled the intro is hidden and the title has a noscript fallback.
- The critical typeface still preloads. Fraunces remains available without its 120,782-byte speculative preload. The waving hand now loads locally at low priority. `public/waving-hand.webp` is a 96 px lossless WebP encoding of the resized 256 px animation, displayed at 30 CSS px. It retains 49 frames, 42 ms per frame, transparency and looping. File size fell from 562,090 to 356,826 bytes. Source artwork by Microsoft, [Animated Fluent Emojis archive](https://github.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis), [license](https://github.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/blob/master/LICENSE). This assumes personal portfolio use. Check usage rights before commercial reuse.

### Schedule canvas and shader work

- The baseline trace for run one showed a single `tech-text.jsx` tick of 888 ms on mobile and 703 ms on desktop. The gradient callback reached 301 ms and 117 ms respectively. These are individual observed trace events in chunk `e7d190390cfa0161.js`, separate from simulated Lighthouse blocking time.
- `components/shaders/tech-text.jsx` shares repeated glyph sprites and caches pixel masks by sprite lifetime. The readback surfaces request frequent reads. Each glyph retains its own assembly offsets and interaction state. Only the requested font can invalidate this layout. During the existing lead-in the component prepares up to three letters or about 3 ms of work at a time and finishes outstanding work when required for the original animation. A single canvas read can exceed that budget. Hidden tabs and offscreen content release their frame request.
- Worker decision. Text metrics depend on the active DOM font, and a worker would need separate font synchronization or pixel transfers. The small set of unique masks and the cost of creating a worker for one title favor reuse on the main thread. No worker was shipped or benchmarked. If traces still show sustained CPU work in particle sampling, benchmark transferring the sampled bitmap for that independent stage first.
- `components/hero/portrait-morph.tsx` uses the original 1080 px, 183,700-byte portrait as the visible image and first texture. Pointer proximity or interaction requests OGL and the original 4480 px, 417,922-byte hover image. The latter is sampled once at up to 1440 px for the renderer's existing 2× cap. A single RGBA8 base level then needs about 7.9 MiB versus 76.6 MiB at 4480 px. This is arithmetic, not a GPU memory measurement. The source files and shader remain intact. First interaction may still pay for a full source decode.
- The portrait stops at either endpoint of the original exponential interpolation. Pointer interaction, visibility and resize wake it. A rapid pointer exit is clamped to the image bounds and the original DOM photo is visible at rest. The static image also covers context loss and image or renderer failure. Unmount cancels frames, disconnects observers, aborts listeners and releases owned GPU resources.
- `components/shaders/gradient-ascii.jsx` signals its first frame, avoids same-size allocations and skips an unnecessary atlas rebuild for ready fonts. `glow-cursor.jsx` initializes on the first eligible pointer input and forwards that input. `particle-text.jsx` defers sampling until visible. `components/about/stack.tsx` suspends both the Matter runner and visual updates when hidden, with mouse listener cleanup. `components/layout/smooth-scroll.tsx` cancels the latest queued frame.

### Keep the real Projects scene

- `components/layout/page-transition.tsx` and `components/contact/see-projects.tsx` warm the route on pointer entry, focus or pointer down. Projects also starts fetching and evaluating the actual string-lights module. Click covers keyboard or programmatic navigation and the requests can overlap the existing wipe. The destination mounts the real renderer during the reveal. Touch has less lead time than hover.
- `components/shaders/string-lights.tsx` keeps the normal background until the real final composite reaches the default framebuffer. There is no other strand, still image or CSS preview. The rendering changes avoid duplicate buffer resizing, repeated mip selection and unchanged theme uniforms. Suspended or lost contexts pause and a restored canvas waits for a fresh draw. The wire, bulbs, materials, brightness, bloom, simulation, pointer picking and entrance code retain their original design.
- `components/shaders/liquid-wipe.ts` avoids same-size canvas resets and cancels pending animation work on disposal.

## Verification

| Check | Result |
| --- | --- |
| Production build and types | The baseline and updated `npm run build` succeeded. `npm run typecheck` passed. |
| Lint | `npm run lint -- --ignore-pattern ".kilo/**"` passed with three Next.js native image warnings in Stack, Hero and PortraitMorph. The ignored directory contains unrelated local worktrees. No test script is declared. |
| First session | A fresh desktop check entered at 81 ms, began leaving at 1,001 ms and cleared at 1,430 ms. Reload, return from Projects and a separate direct About visit followed by Home produced no replay. |
| Blocked app scripts | At 390 px width, Skip dismissed the presentation before timeout. With no action the flag cleared after 2,609 ms. The photo loaded, copy opacity reached 1 and the page fit the viewport. The animated title needs its app chunk when scripting is enabled. |
| Disabled scripting and reduced motion | The intro stayed hidden and hero content rendered in both tests. Reduced-motion touch navigation opened Projects and drew the real canvas. |
| No WebGL | Forcing WebGL context creation to return null left the hero image, headings and Projects navigation usable. Three.js logged its context-creation error. The page showed the normal background with no lights canvas. |
| Portrait and particles | In separate 1.2 s windows after hover and after rapid pointer exit there were zero further portrait draws. The canvas hid on return to the still photo. A window resize triggered one draw. The particle canvas went from the browser default width to 832 × 198 pixels after scrolling to it. |
| Lights | Keyboard focus and Enter opened Projects. A real drag acquired pointer capture and the grabbing cursor, then released. There were zero draw calls during a 900 ms offscreen interval. Rendering resumed on return. Forced WebGL context loss hid the canvas, and restoring the context drew the genuine strand again. |
| Route changes | Rapid Home and About activations during a wipe completed the first navigation. Home had no remaining lights canvas and the wipe was hidden. A subsequent About navigation showed the studio portrait first. |
| About physics | Chips stayed parked before entry, moved in view and stopped updating offscreen. Three resets left exactly one set of six mouse and touch listeners on the interaction element. |

Compared the dark desktop and mobile home and Projects captures against the checkpoint build. The content layout, portrait crop and strand arrangement matched visually. The moving glyphs, glow and wire were captured at different animation phases. In particular, the slower mobile baseline captured the bulbs before full illumination. The light-theme check included the recovered strand after context loss. The source comparison against the checkpoint confirmed unchanged geometry construction, lighting formulas, shaders, intro and simulation constants. These are visual and source checks, without a pixel identity claim.

In an eight-cycle Home → Projects → Home test, forced garbage collection on Home consistently left six canvases, 701 DOM nodes and 420 event listeners. Used JS heap increased from 7.35 MB to 8.59 MB. This short run shows stable DOM and listener counts. It cannot rule out retained JavaScript objects or distinguish them from browser and route cache growth. A longer heap snapshot comparison would be needed to establish a leak.

## Targets and remaining costs

- Mobile improved by 22 points and desktop by 29. Neither reached the requested 90 and 95. CLS stayed at zero, the desktop LCP target passed, and mobile LCP and both TBT medians missed their targets. Mobile median LCP fell by about 41% and TBT by about 89%.
- The portrait became LCP in all six updated runs. The first updated mobile trace attributed 1,985 ms of observed delay to rendering after the resource loaded. This raw breakdown is separate from simulated LCP. Investigate image decode, the original blur and scale entrance and concurrent React work on hardware before changing those effects. A smaller image variant would need comparison at the actual portrait size and DPR.
- The first updated mobile trace still had a 438 ms React scheduler callback and a 157 ms tech-text tick. The corresponding desktop tech-text tick reached 70 ms. Script transfer was 228 KiB. Next, profile the shared client providers and Motion layout work during hydration. The full animated hand still accounts for about 41% of transferred bytes. Retaining every frame and the original entrances took priority over further reductions.
- The lights still need Three.js evaluation, shader compilation and a real multi-pass draw. Touch has a shorter prefetch window. The instrumented first frame is a useful regression check before any future render-path changes.
- No physical phone, deployed CDN, field INP, sustained GPU frame rate or GPU memory counters were measured. The desktop and mobile results are local lab observations. Browser automation cannot establish fidelity on every device.

## Reproducing the measurements

Node 26.13.1, npm 11.20, Next 16.1.1, headless Edge 159, Lighthouse 13.9.0 and Puppeteer Core 26.3.0 on Windows. The automation uses a new browser with extensions disabled per audit. It alternates the default simulated mobile and desktop configurations three times each. No WebGL emulation switches or user-agent-specific site behavior. The browser, production server and ordinary local workloads shared the machine.

1. Keep the two source trees separate. For the original, extract the checkpoint into an empty directory. Use the existing lock file with `npm ci` when dependencies are absent. The production build needs access to the configured Google fonts.
2. Run `npm run build` and then `npm run start -- --hostname 127.0.0.1 --port 3217` in the tree being measured. Stop this server before testing the other tree.
3. Copy [bench.mjs](scripts/performance/bench.mjs) and [probe.mjs](scripts/performance/probe.mjs) into an isolated lab directory. The scripts use the Windows Edge path by default. Set `CHROME_PATH` for another executable. In that lab directory run the following commands. The lab dependencies already existed on this workstation and were kept out of the application.

```sh
npm install --no-save lighthouse@13.9.0 puppeteer-core@26.3.0
node bench.mjs localv2before 3
node probe.mjs localv2before
# Switch to the rebuilt, updated production server.
node bench.mjs localv2after 3
node probe.mjs localv2after
```

4. Each prefix produces per-run Lighthouse JSON and traces plus home and Projects screenshots and probe JSON per viewport. Use a fresh prefix for each subsequent experiment. The runner skips completed audits. The lab artifacts from this comparison are in `%TEMP%\portfolio-lab`, outside the repository. The checked-in probe also saves the idle draw count printed by the original lab harness.
5. For interaction checks, use a clean tab, reload, then navigate between Home, Projects and About. Try keyboard focus and Enter on Projects, drag the live wire and release, scroll away and back, resize and toggle themes. Compare the resting portrait after a fast exit. Repeat with reduced motion, blocked app scripts, scripting disabled and WebGL unavailable. To simulate GPU loss on Projects use the canvas's `WEBGL_lose_context` extension, lose the context and restore it after the loss event.
