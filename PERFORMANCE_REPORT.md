# Portfolio performance report

**Status — original website restored.** This is a record of the production audit and a proposal for future work. The optimization experiment was rolled back. The higher scores below describe that experiment only. No recommendations in this report have been applied to the restored site.

[Priorities](#what-i-would-change-first) · [Production results](#results) · [Reproduction steps](#repeating-the-measurements)

## Where the restored site spends time

Source review dated 19 December 2026. The timings below come from the saved 18 December **original production** runs. This update did not change the website or rerun Lighthouse. The original mobile medians were **9.07 s LCP**, **16.93 s blocking time** and **0 layout shift**. The most useful first test is to keep the design identical and change only the heading's glyph preparation.

| Symptom | Start in this file | Evidence | First check |
|---|---|---|---|
| Copy and buttons appear late | [Hero](components/hero/hero.tsx#L16) and [FadeIn](components/ui/motion-primitives.tsx#L21) | All six baseline audits chose the workflow paragraph as LCP. Its wrapper starts transparent. | Compare first paint, first readable frame and LCP with the same entrance started earlier. |
| Page stalls during the letter animation | [TechText.tick](components/shaders/tech-text.jsx#L684) | The longest directly identified hero callback in both saved mobile traces. | Time layout, sprite generation, pixel reads and cell building separately. |
| Too much data loads before input | [Hand and portraits](components/hero/hero.tsx#L8) and [texture loading](components/hero/portrait-morph.tsx#L229) | The first mobile run transferred 563,158 bytes for the hand and 418,206 for the hover photo. | Preserve artwork and test smaller derivatives one at a time. |
| Unnecessary activity after the intro | [PortraitMorph.tick](components/hero/portrait-morph.tsx#L207) | It schedules another draw even after the blend settles. GPU cost is unmeasured. | Count draws during ten seconds with the pointer still, then with the hero offscreen. |
| Home downloads code for another page | [PageLink](components/layout/page-transition.tsx#L33) and [Projects](app/projects/page.tsx#L22) | Five of six home audits flagged 144,028 unused bytes in the Three.js chunk. | Compare Home bytes and first Projects navigation together. |
| Work may accumulate after remounts or resets | [SmoothScroll](components/layout/smooth-scroll.tsx#L52) and [Stack](components/about/stack.tsx#L125) | Specific cleanup issues in source. No long-term leak size was measured. | Count active frame loops and listeners before and after repeated resets. |

### What the traces actually identify

I matched the original production chunk `aea9c4408b9a5a1f.js` to the restored compiled code. The minified functions are `ta` at 104:7532 for the heading, `ti` at 380:8363 for the gradient and `S` at 104:1212 for the portrait. These identifiers apply only to this build. Each cell is the **longest single recorded FunctionCall in milliseconds** for that callback.

| Original recording | Heading | Gradient | Portrait |
|---|---:|---:|---:|
| Desktop 1 | 857.0 | 113.1 | 2.1 |
| Desktop 2 | 1,793.2 | 177.1 | 2.4 |
| Desktop 3 | Unavailable | 150.7 | 1.9 |
| Mobile 2 | 1,403.9 | 28.4 | 3.0 |
| Mobile 3 | 1,335.6 | 122.1 | 3.6 |

Mobile 1 has an audit JSON but no saved trace. Desktop 3 had no matching heading event at that location. Missing entries do not imply zero work. A callback duration can include time waiting for the browser. GPU work can also continue after JavaScript returns. These durations are distinct from Lighthouse's simulated task times and cannot be added to TBT.

In all six audits the largest listed long task was attributed to this shared chunk. In all three mobile audits that task **started after the reported LCP**. It matters for responsiveness, but removing that particular task alone cannot make the paragraph paint earlier. Investigate visibility and startup work before LCP separately.

### Home load, in execution order

1. [Root layout, lines 13–31 and 60–97](app/layout.tsx#L13) registers Geist, Geist Mono and Fraunces and mounts the global cursor. [Providers, lines 12–25](components/layout/providers.tsx#L12) wraps the server-rendered children with theme, motion preferences, scrolling, page transitions and contact effects. Passing server children through a provider does not automatically turn every page into client code. No full-page loading screen or scene promise gates the hero HTML.
2. [Home, lines 21–30](app/page.tsx#L21) mounts the horizon, hero, projects and contact together. [Hero, lines 16–50](components/hero/hero.tsx#L16) places the greeting, role, workflow copy and both actions inside one fade. [Motion primitives, lines 21 and 44](components/ui/motion-primitives.tsx#L21) start the text at zero opacity and the photo at zero opacity, 70% scale and 20 px blur. The paragraph is already present in the page source. The mobile element render delays in the LCP breakdown were 6.26, 5.63 and 4.39 seconds before simulation. The fade duration alone cannot explain all of that delay.
3. [Heading configuration, lines 32–46](components/shaders/theme-tech-text.tsx#L32) selects a 2.2 s assembly and continuous sweep. In [tech-text.jsx](components/shaders/tech-text.jsx#L168), `ensureLayout` measures text prefixes and constructs fill and dashed sprites for each non-space character. `ensureCells` reads each fill canvas and scans its alpha values. The result is cached per glyph. The expensive path can recur when the layout is invalidated. The font load promise around line 222 and the fonts-ready handler around line 974 both lead to invalidation. Count actual rebuilds before removing either path.
4. [The portrait, lines 135–168](components/hero/portrait-morph.tsx#L135) creates an OGL renderer and two textures. The promise at line 229 requests both photos. It controls the canvas handoff, not the paragraph. The initial image remains in the DOM until both textures load. The [fragment shader, lines 63–86](components/hero/portrait-morph.tsx#L63) evaluates two five-octave noise fields. The [loop, lines 207–237](components/hero/portrait-morph.tsx#L207) keeps drawing even at the endpoints. Preserve a final draw after resize and on tab return. Guard the asynchronous completion against unmount and keep the original image visible if renderer creation or context recovery fails.
5. [The project heading on Home](components/projects/projects.tsx#L134) uses [mount triggering](components/shaders/theme-particle-text.tsx#L39). [ParticleText, lines 602–698 and 845–867](components/shaders/particle-text.jsx#L602) rasterizes text, reads pixels and builds particles. The intersection observer pauses later frames, but the initial `sampleText()` still runs at mount. Gate both that call and resize-triggered sampling near the viewport. Keep the above-the-fold version on Projects eager. Check that the gather animation starts once and remains visible when scrolling quickly.

### Code patterns to inspect first

These are excerpts from the restored source. They are diagnostic pointers, not replacement code.

```jsx
// components/ui/motion-primitives.tsx, line 21
initial={{ opacity: 0, y: 12 }}

// components/shaders/tech-text.jsx, lines 549–560
if (glyph.cells) return glyph.cells;
// ...after preparing the sprite and checking dimensions...
const data = source.getImageData(0, 0, w, h).data;

// components/hero/portrait-morph.tsx, lines 225–226
renderer.render({ scene });
raf = requestAnimationFrame(tick);
```

For the heading, measure the first uncached call and the next 100 frames separately. Count calls to [sprite](components/shaders/tech-text.jsx#L168), [ensureLayout](components/shaders/tech-text.jsx#L201), [ensureCells](components/shaders/tech-text.jsx#L549) and [drawAssembling](components/shaders/tech-text.jsx#L602). Record cache misses as well as total calls. If pixel reads dominate, test the readback hint at the **first** context creation in `sprite` around line 178. If cell construction dominates instead, split preparation across frames. If repeated font callbacks dominate, reuse masks until the measured font changes. Preserve the [sweep, drag and settling conditions](components/shaders/tech-text.jsx#L713). A blanket stop after the intro would break the sweep.

### Effects and interactions to profile next

These are findings from source inspection. Only the gradient has a measured callback time in the recordings above. The other effects need their own recordings before spending time on changes.

| Where to look | What runs and why it matters | How to test a fix without losing the effect |
|---|---|---|
| [ASCII horizon](components/shaders/gradient-ascii.jsx#L668) and [theme settings](components/shaders/theme-aware-gradient.tsx#L22) | With glow enabled, the field, halo, two blur passes and composite take five draws. Resolution can reach 2× per axis. Lines 173–185 check up to 24 trail slots and four clicks, skipping inactive entries. Depth of field is already zero. | Isolate the halo passes in a profile. Try a smaller glow buffer first, keeping the lettering sharp. Retain the visibility and motion checks at lines 789–827. Compare gradient banding and pointer trails in both themes. |
| [Fluid cursor](components/shaders/glow-cursor.jsx#L850) | The pressure solve defaults to 20 iterations. The simulation already goes quiet at rest around lines 1015–1052. A load-only audit misses active pointer work. | Record a fast sweep over the portrait while the gradient is moving. Compare a smaller simulation buffer or fewer iterations one at a time. Check trail length, first movement and click bursts. Inspect bounds reads at cursor line 1076, gradient line 831 and portrait line 272 for forced layout before batching them. |
| [Projects lights](components/shaders/string-lights.tsx#L643) | The bulbs already use instancing. The renderer uses half-float targets, 4× multisampling and six bloom levels. [Rendering and resize](components/shaders/string-lights.tsx#L1056) include bloom passes and 360 physics steps on subsequent resizes. Twinkling requires ongoing frames. | Profile dragging separately from resizing. Coalesce repeated resize events and test cheaper bloom during sustained slow frames. Compare wire movement, glow and edge quality. Exercise the [existing visibility, recovery and disposal logic](components/shaders/string-lights.tsx#L1286) across route changes. |
| [Route transitions](components/layout/page-transition.tsx#L74) and [liquid wipe](components/shaders/liquid-wipe.ts#L83) | The first transition sets up WebGL and checks program linking. The cover animation precedes navigation and the reveal follows route commit. Each phase targets 480 ms. The three-second timeout is a fallback. | Measure click to first wipe frame, covered time waiting for the route, and reveal separately. If compilation stalls the first click, test warming on focus or pointer intent. Preserve animation timing and verify links still work when initialization fails. |
| [Contact confetti](components/contact/contact-confetti.tsx#L11) and [paper renderer](components/shaders/paper-confetti.tsx#L273) | The effect is imported eagerly but mounts on activation. WebGL2 runs two layers and stops when particles settle. The removal timer does not imply continuous drawing for 12 seconds. | Check bundle savings before splitting. Copy the email immediately, keep the first burst on a cold click and test repeated clicks, reduced motion and cleanup when leaving the page. |

[ShaderFlow](components/shaders/shader-flow.tsx#L243) has a frame loop, but no current route imports it. Do not count it as startup work. The expensive paths identified here involve generated text, full-screen effects and photos. Model compression would not address these costs.

### Scrolling, About and repeated use

- **A frame can survive cleanup.** [SmoothScroll, lines 52–78](components/layout/smooth-scroll.tsx#L52) saves the first frame ID. Each callback requests another frame without saving its ID. Once the first callback has fired, cleanup cancels an expired ID. Store each new ID and cancel the latest one on teardown. Test by remounting the provider, since ordinary route changes can retain it. The same file intercepts hash links. Verify that using the skip link moves keyboard focus into the main content.
- **Check the listener owner.** [Stack, lines 125–136](components/about/stack.tsx#L125) looks for a wheel handler on the element. The installed Matter.js implementation stores the callback on the mouse object. Remove listeners from the element with the exact callbacks Matter registered, including mouse and touch handlers, on reset and unmount. [Lines 155–194](components/about/stack.tsx#L155) run physics and a separate frame loop for DOM transforms. Pause both when out of view, preserving positions. Repeat 20 resets and compare listener counts, live runners and retained heap after garbage collection. Verify scrolling over the stack, dragging and reset.
- **Delay work only where visitors cannot see it.** [Stack initialization](components/about/stack.tsx#L54) imports Matter on mount. Check how early its [external icons](components/about/stack.tsx#L283) arrive. If the stack starts below the fold, test initializing it near view and reserve its dimensions. Check fast scrolling on a cold connection.
- **Distinguish occasional layout reads from loops.** [Navigation](components/layout/nav.tsx#L131) measures bounds from a resize observer and an initial frame. Check for duplicate state updates with unchanged values. [Polaroid hover](components/about/polaroid-strip.tsx#L51) reads bounds during pointer activity. Cache only if a trace shows repeated layout and invalidate on position changes. [Dialog measurements](components/ui/detail-dialog.tsx#L30) surround opening a modal and support its animation. They do not explain initial Home blocking.

### Suggested verification order

1. Capture a cold Home load with screenshots and timing marks around the heading functions. Change one thing per preview. Compare heading preparation against blocking time, and the entrance against paragraph paint time. A faster heading can still leave the copy invisible.
2. Compare image transfers and decoded dimensions, then test the first hover under network throttling. Count both network requests and texture uploads. A cached request can still incur decode or upload work.
3. Record ten seconds each at rest, scrolling, hovering and dragging. Compare median and 95th-percentile frame times, dropped frames and draw counts. At 60 Hz the entire frame has about 16.7 ms. Use sustained misses to lower quality one step and require sustained recovery before raising it. Avoid reallocating buffers every frame.
4. Repeat Home → Projects → About → Home ten times. Verify no growing set of contexts, listeners or detached canvases. Test keyboard navigation, reduced motion, WebGL unavailable and context loss. Capture a phone recording before approving a visual change. These are proposed checks for future patches.

## What I would change first

Keep the opening sequence, the original waving hand, typography, portrait transition, cursor, particle headings, page wipe, confetti and interactive string lights. These are part of the site's identity. My earlier pass changed too many of them together. It also made the measured portrait interaction slower. I would take one change at a time and compare screenshots and recordings at the same animation progress, in both themes.

### 1. Fix security separately before a public deployment

The restored lockfile brings back Next.js 16.1.1. At audit time npm flagged 21 issues across the tree, including two critical findings associated with Next.js and cross-spawn. That count includes build tools and does not mean every advisory is reachable on this site. Repeat `npm audit` and `npm audit --omit=dev` on the restored version. Review compatible security patches separately from visual work. Test the production build, image optimizer, external icons, generated metadata, route transitions and dialogs after each update.

For headers, start with CSP in report-only mode on a preview deployment. Check hydration, the theme bootstrap, SVGs, Simple Icons, shaders and any workers. Restrict framing with frame-ancestors, add nosniff and a referrer policy, and disable unused device permissions. Enable HSTS only on a host where HTTPS is dependable. Avoid blindly copying the experimental inline-script allowance.

### 2. Keep the animated heading and reduce its setup cost

The strongest code-level lead is `components/shaders/tech-text.jsx`. The heading's Canvas 2D frame callback reached 1,793 ms on desktop and 1,404 ms on mobile. The Projects lights were already in a separate route chunk. Reworking Three.js first would miss the measured callback.

- Try `willReadFrequently` only on the temporary glyph canvases read by `ensureCells`. Keep the displayed canvas accelerated. Compare CPU time and hover smoothness, since faster readback can trade against drawing speed.
- Check whether the font has actually changed before rebuilding glyphs. Invalidate only for font, text, color, size or resolution changes that affect the cached art. Prepare masks in small batches if the first frame remains expensive. Keep the original assembly timing, outlines, sweep, drag and click behavior.
- Inspect `Hero` and `FadeIn` independently. The workflow paragraph is in the HTML, but its parent begins at zero opacity. Test starting the **same** entrance with the first paint, independent of shader loading. Preserve easing and spacing. If the sequence changes visibly, keep the current entrance and ship only the verified canvas improvement.

### 3. Reduce transfer without changing the artwork

| Asset | What the audit found | What I would test |
|---|---|---|
| Waving hand | 563,158 transferred bytes for a roughly 30 px graphic | Confirm reuse rights, then resize the original animation to 60 or 90 px, preserving transparency, frame timing and skin tone. Compare animated WebP and APNG. Keep the original if it cannot be matched. A native emoji varies by OS. |
| My_Profile.webp | 183,700 bytes at 1080² | Keep the master. Generate separate responsive WebPs and check facial detail, texture and gradients at 1× and 2×. Load the selected image early and reuse that same URL in OGL. |
| My_Image.webp | 417,922 bytes at 4480², loaded even without hover | Keep the master. Compare 960 and 1280 px derivatives against the original. Warm the chosen texture when the portrait is visible and the browser has capacity. Avoid a first-hover network wait. |
| Fonts | Three font requests totaling 173,778 bytes in the first mobile run | Check computed font use in the HTML and glyph atlas. Preload only first-screen faces. Keep the original fonts, weights and axes until a side-by-side test proves a subset is equivalent. |

The two 960 px test portraits totaled 49,462 bytes. That shows the potential savings, not a reason to overwrite the originals. The 4480² image can occupy roughly 76.6 MiB as one RGBA8 texture, before other copies. A 960² texture needs roughly 3.52 MiB.

### 4. Stop work nobody can see

- In `portrait-morph.tsx`, stop scheduling frames once the portrait has settled. Restart on pointer input, resize or re-entry. Verify the first hover from every edge, quick reversals and touch behavior. Keep the original photo underneath on context failure.
- In `smooth-scroll.tsx`, retain the latest animation frame ID so cleanup cancels the active callback. In `stack.tsx`, pause both the Matter.js runner and DOM transforms offscreen, and remove mouse and touch listeners on reset. Check repeated resets and navigation for accumulating listeners.
- The gradient, lights and cursor already have some visibility and idle logic. Measure their overlap during a real hover. Reduce resolution, bloom or simulation work only after sustained slow frames, with a stable quality setting. Preserve full quality on capable devices. Never infer GPU performance from phone screen size alone.
- Use still equivalents for reduced motion and failed WebGL contexts. Test recovery after context loss and verify all meaningful text and links remain available.

### 5. Split optional downloads while protecting first interactions

The Projects Three.js chunk was about 144 KB gzip. Prefetch sometimes pulled it into the home audit. Test prefetch on navigation intent, including keyboard focus, against the current behavior. Measure both home transfer and time from clicking Projects to visible lights. Keep current prefetch if the transition feels worse.

Load the below-fold particle heading shortly before it enters view. For optional effects such as confetti and the cursor, retain the first input while a module loads. Keep the existing Motion controls unless profiling isolates a real problem. Replacing the spring navigation and email reveal changed their feel in the experiment.

### 6. Make small accessibility and metadata corrections

The [footer role caption](components/contact/contact-card.tsx#L49) measured 4.35:1 in dark mode. Increase only that caption's contrast until both themes pass 4.5:1. Keep “Contact” in the [button's accessible name](components/contact/contact-button.tsx#L50), include the visible email when expanded, and announce successful copying. Check Tab, focus visibility, skip navigation, dialog focus return and Escape.

Production SEO already scored 100. Remove the nonstandard Host line from [robots.txt](app/robots.ts#L14), preserve the existing sitemap and canonicals, and verify [Open Graph and Twitter images](lib/metadata.ts#L119) on every route. Confirm the intended LinkedIn and X destinations before changing the existing links.

## How I would decide what to keep

Use a separate branch or preview for each test. Compare three or more alternating baseline and candidate runs on an idle machine. Keep the same browser, viewport, throttling and theme. Check the host benchmark index, capture the opening and first hover, then test scroll, navigation and touch on a physical phone. Compare frame-time spikes as well as average FPS. Reject any change that makes a key interaction feel slower or visibly changes the design.

Aim for LCP ≤2.5 s, FCP ≤1.8 s, mobile TBT ≤200 ms, Speed Index ≤3.4 s, CLS 0, mobile/desktop scores of 90/95 and steady 60 FPS where hardware allows. Measure real-user INP separately at the 75th percentile. No field data was collected. Keep initial transfer under 1 MB and critical scripts near 200 KiB compressed. Track deferred scene downloads separately.

---

## Historical experiment and measurements

Everything below documents the previous test build and its comparison with the original portfolio. “Before” is the original production baseline. “Experiment” is the discarded version. The restored site has not been scored again.

## Baseline and scope

Measured the working tree as supplied, including uncommitted routes, transitions, dialogs, effects and assets. A clean checkout of HEAD would measure a different portfolio. The supplied development audit (35 performance, 12 s LCP, 8.224 s blocking) is context only. Production comparison uses npm, Node 26.13.1, next build/start on 127.0.0.1:3217, fresh extension-free headless Microsoft Edge, Lighthouse 13.9.0 default simulated mobile and desktop preset, alternating three cold home navigations per form factor. Local machine load varied, especially during the first baseline run. Medians are per metric. Simulated times are not wall-clock traces or field data.

## Results

All 12 comparison runs in the appendix include Lighthouse's host benchmark index. Intermediate tuning builds are excluded.

| Home median | Mobile before | Mobile experiment | Desktop before | Desktop experiment |
|---|---:|---:|---:|---:|
| Performance | 35 | 72 | 50 | 88 |
| Accessibility | 96 | 100 | 96 | 100 |
| Best Practices | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |
| FCP (s) | 1.317 | 0.966 | 0.368 | 0.319 |
| LCP (s) | 9.067 | 1.672 | 2.224 | 0.333 |
| TBT (ms) | 16928 | 1714 | 3099 | 282 |
| Speed Index (s) | 12.504 | 2.919 | 3.668 | 1.180 |
| CLS | 0 | 0 | 0 | 0 |
| Main thread (s) | 34.857 | 5.672 | 7.138 | 1.721 |
| JS bootup audit (s) | 28.896 | 2.311 | 5.886 | 0.737 |
| Long tasks listed | 20 | 13 | 10 | 4 |
| Transferred bytes | 1798204 | 282214 | 1798204 | 271085 |
| Script transfer bytes | 400331 | 186651 | 400331 | 193193 |
| Host benchmark index | 107 | 585 | 261 | 608 |

**Important comparison limit.** The same host and presets produced very different CPU calibration numbers. The initial dependency audit overlapped some baseline runs and the host was under memory pressure. Timings show what happened in these runs. The code changes alone cannot be credited with the full difference. The 84% mobile byte reduction is directly observable. The first baseline mobile run recorded zero transferred bytes for the prefetched Projects chunk and only 241217 script bytes. The other two included the prefetch. Every experiment run measured the profile photo as LCP.

The first mobile experiment waterfall had 21 requests, including 169130 bytes of initial JS, 17521 bytes of deferred tech and gradient scripts, one 30053-byte font and 33415 image bytes. The baseline first mobile run had 41 requests, 173778 font bytes and 1167416 image bytes. The final Projects Three.js chunk was 144493 gzip bytes, the morph module 16352 gzip bytes. The latter plus the larger hover WebP is ~35 KB. The Home route does not fetch either until needed.

The two performance score goals (90/95) and mobile blocking goal (200 ms) remain open. The first mobile experiment's largest simulated tasks were unattributed (656 ms), React runtime (555 ms) and document (444 ms). The remaining cost includes initial layout, React execution and browser work. The first experiment desktop trace showed a longest TechText callback of 25.7 ms and gradient callback of 21.0 ms. Aggregate GPU task time was 1020 ms across that capture. Trace lengths and host load differ. No GPU hardware counters or isolated hydration timing were available. A quieter fixed host and field interaction data should guide further changes before altering more animation behavior.

## Historical findings and changes in the reverted build

1. The App Router already prerendered Home, Projects and About. Layout passes server children through theme, motion, scroll, transition and confetti clients. The initial hero HTML had opacity 0 and a 12px translation. All six baseline LCP entries identified the workflow paragraph. First mobile run attributed 6256 ms to element render delay before simulation. Replaced client entry wrappers in components/ui/motion-primitives.tsx with CSS in app/globals.css, preserving rise, scale and blur with visible starting states. The heading reserves its original 2:1 canvas box and has readable text while its module loads.
2. The first desktop trace's three longest TechText.tick callbacks took 857, 646 and 285 ms. Matched FunctionCall locations to the minified aea9c4408b9a5a1f.js code. The same chunk includes portrait and gradient code, so assigning the whole chunk to WebGL would be misleading. The React scheduler also had an 819 ms callback (inclusive, not isolated hydration). Gradient frame reached 113 ms. GPUTask durations summed to 3889 ms and Decode Image to 666 ms across threads, not elapsed GPU utilization. In components/shaders/tech-text.jsx the assemble effect was reading glyph pixels back from potentially GPU-backed canvases and invalidating the layout again on font readiness. Use CPU-backed fill sprites, check font availability and avoid duplicate setup. Generate the outline on demand and yield between glyphs once mask preparation uses more than 5 ms of a frame. Show the same glyphs under the assembly so the heading stays readable. The trace identifies the callback, not independent costs for each operation.
3. The first mobile waterfall fetched the remote hand at ~600 ms, profile at ~678 ms and hover image at ~4812 ms without input. Route prefetch pulled in the Projects Three.js chunk (575001 raw bytes, 143939 gzip) on Home. Disabled automatic route prefetch in components/layout/page-transition.tsx. Keep normal links, keyboard activation and the liquid WebGL2 wipe. First navigation now pays for the destination.
4. Theme wrappers and components/shaders/deferred.tsx isolate lazy imports behind local Suspense and failure boundaries. Text and CSS placeholders render first. Intersection and idle scheduling load visible effects, then nearby particle headings. Pointer input loads the cursor and portrait, contact copy loads confetti. Device hints set initial resolution. lib/quality.ts samples 60 active frame intervals for the gradient and lights, promoting capable devices below 18 ms average or reducing work above 28 ms. One change per scene bounds reallocations. Low mode reduces glow, pixel count and particle work. Reduced motion swaps in still alternatives and disables smooth scrolling and animated navigation.
5. components/hero/portrait*.tsx uses a responsive image underneath the OGL triangle. The fragment shader samples two square textures with two five-octave noise fields during morph. Stop after convergence, when hidden and offscreen. Disconnect observers and release the geometry, textures, program and private context. Preserve the photo on failure. The original hover texture alone could occupy 76.6 MiB at RGBA8 before copies. 960² requires 3.52 MiB.
6. Projects uses Three.js directly, no React Three Fiber. string-lights.tsx already merged socket geometry and instanced sockets, glass and filaments. Retain rope physics, draggable bulbs, twinkle and bloom. Scale multisampling, bloom pyramid passes and DPR, use byte targets without floating point support, pause hidden and show a CSS strand if unavailable. The home ASCII WebGL2 field uses two color attachments, halo, blur and composite passes. Low mode skips halo passes and caps cadence. The WebGL2 glow cursor runs on demand. Two short-lived confetti layers preserve depth. Canvas 2D particle and tech text retain interactive animation. Removed unreferenced OGL ShaderFlow, empty PageBackdrop and unused motion helpers. No mesh downloads, HDR environment maps, videos, shadow maps or external 3D textures to justify Draco, Meshopt, KTX2 or model LOD. No worker added for DOM-dependent sprites or small physics systems.
7. components/about/stack.tsx imports Matter.js near view, pauses its runner and DOM updates outside view and removes input listeners on reset. Stationary chips and polaroid motion respect reduced motion. components/layout/smooth-scroll.tsx cancels the latest Lenis frame and leaves skip focus to the browser. lib/motion.tsx provides the live system preference. The About cards and lists still use Motion. components/layout/nav.tsx, components/hero/hero-ctas.tsx and components/contact now use CSS or the Web Animations API for the sliding active pill, expanding email, adjacent link and copy confirmation. This keeps Motion out of the home bundle. The contact transition uses a pair of layout measurements only when switching labels.

## Assets and budgets

| Resource | Before bytes | After bytes |
|---|---:|---:|
| Animated hand | 563158 transferred | 0 network, native medium-tone emoji with CSS wave |
| My_Profile.webp | 183700 (1080²) | 11498 (480²) or 30380 (960²) |
| My_Image.webp | 417922 (4480²) | 5846 (480²) or 19082 (960²), on intent |

Generated responsive variants from the originals with Sharp WebP quality 86, effort 5. Native hand varies by OS. app/layout.tsx keeps the Latin Geist sans preload, drops the unused mono download and defers Fraunces without the unused SOFT axis. About photos use responsive next/image. Small local social SVGs bypass optimization. Stack icons remain HTTPS Simple Icons requests with text labels. No new runtime libraries. Budget 1 MB total home transfer, 200 KiB scripts as a warning including lazy activity, separately allow 200 KiB gzip for Projects lights including Three.js and 100 KiB combined for the optional portrait code and hover texture. Deferred budgets are review thresholds, not subtracted from reported totals.

## Security, accessibility and discoverability in the reverted build

- package.json and package-lock.json move Next and its ESLint config from 16.1.1 to 16.5.3. Initial npm audit found 21 issues, including two critical (Next and cross-spawn). After the targeted update and compatible npm audit fixes the full and production audits reported 0 vulnerabilities. npm reported an unapproved unrs-resolver postinstall script. No script approval was granted. Lint worked. This is a snapshot of the registry scan, not a security guarantee.
- next.config.ts enables compression, removes SVG optimizer opt-in and the powered-by header, and sets production CSP, frame-ancestors none, nosniff, strict-origin-when-cross-origin, camera/microphone/geolocation restrictions and one-year HSTS. Local responses confirmed gzip and the headers, including public one-day caching plus a week of stale revalidation on portrait WebPs. Keep HTTPS and HTTP redirects at the hosting edge. No production domain changes or live TLS verification. Inline scripts/styles are still allowed for prerendered Next hydration, themes and runtime transforms. This limits XSS protection. A nonce requires request-specific rendering or a separate hash pipeline. No private credentials or sensitive logs found in inspected app sources. Only public URL and verification environment variables were referenced.
- components/contact/contact-card.tsx raises the role caption from 45% to 65% foreground. Lighthouse originally measured 4.35:1. The contact button now includes the visible Contact label and email in its name and announces successful copying. Decorative canvases are hidden from assistive technology, with a semantic photo, role heading, project text and accessible native dialogs. No binding of essential content to WebGL.
- app/robots.ts removes the nonstandard Host directive. The production baseline already scored 100 SEO. Verified robots and sitemap HTTP 200, all three sitemap entries, matching per-route canonicals, and 1200×630 Open Graph metadata. lib/metadata.ts explicitly supplies both preview images on nested routes after the first build showed missing image tags there. Both generated image URLs returned PNG. Default origin is https://abderrahmane-mansir.vercel.app, overridable at build with NEXT_PUBLIC_SITE_URL. Existing LinkedIn and X links target service homepages. No profile handles inferred.
- eslint.config.mjs excludes nested .kilo/worktrees copies that were duplicating diagnostics from unrelated checkouts. components/about/education.tsx uses primitive string for logo names. No application lint checks were disabled.

## Regression checks and limitations of the reverted build

- Production build, npm run typecheck, npm run lint and git diff --check passed. A rebuild after a lint-only cursor ref rename and formatting produced the same JS chunk hashes as the experiment audits. Two lint warnings remain for native img elements. The pre-encoded portrait shares currentSrc with OGL. External stack icons have fixed display sizes and lazy loading. No existing test script was present. scripts/benchmark.mjs passed syntax checking. Browser checks used temporary Puppeteer scripts, not a checked-in browser test suite.
- Compared 1366×768 screenshots at five seconds. Layout, frame, pill, CTAs and portrait placement matched closely. In the baseline capture the dynamic heading and horizon were still blank. Both were present in the optimized capture. Checked the grayscale to color hover morph, Projects bulb strand and particle heading, navigation through all routes, scrolling, theme toggle, email reveal and repeated chip resets. Sent pointer drag input over the lights, without a numerical physics assertion. The first pointer event is retained during cursor import. The CSS wave, lighter opening blur and native pill/contact timing differ slightly from the originals. No pixel-perfect diff or external destination validation.
- Under 4× CPU and network emulation the 390 px viewport had a 390 px document, high-resolution photo and active gradient. Verified theme change, contact interaction, project dialog opening and Escape closing. Confetti layers were observed during an earlier pass. The final sample did not independently verify the clipboard value or burst pixels. Tab reached the skip link first. Existing focus rings remain. JavaScript-disabled HTML included the greeting, role, workflow copy and CTAs. Dynamic controls still require JavaScript.
- Home and Projects loaded with WebGL context creation forced to return null. Forced context loss restored the photo and CSS horizon and exposed the light strand. Switching to reduced motion removed the active decorative canvases, leaving the hidden wipe element. No physical phone, Safari/Firefox, full screen reader pass, field INP or deployment tests were available.
- Edge ANGLE Intel UHD Graphics D3D11. Separate three-second requestAnimationFrame samples after settling measured 60.2 callbacks/s on Home and 60.2 on Projects. The two-second photo hover sample was 30.4 versus 56.4 before. This misses the interaction target. Baseline visual initialization was incomplete at screenshot time, making the workloads different. Callback rates are not presented GPU frames, especially when low mode caps an effect. Profile simultaneous cursor fluid passes, morph noise and horizon on target hardware. No thermal or VRAM measurement.
- Forced GC on fresh Home showed 5034 KiB JS heap before and 3438 KiB after, with six versus three canvas elements including the hidden wipe. After two route cycles the experiment Home heap was 8048 then 8399 KiB. Nodes went from 1644 to 1040 and listeners from 609 to 486 between returns. Lazy modules and router caches remain resident. Two cycles cannot prove leak freedom. A longer soak is still warranted.

## Repeating the measurements

1. From the portfolio root run `npm ci`, `npm run lint`, `npm run typecheck`, `npm audit`, `npm audit --omit=dev`, `npm run build`. Allow registry access and Google Fonts during build. Use Node 26.13.1/npm 11.20.0 for parity. Start `npm run start -- --hostname 127.0.0.1 --port 3217`. Keep dev tooling and other heavy processes closed. For a before run use the saved pre-edit working tree if available. It included uncommitted files, so the original commit alone cannot reproduce it.
2. Run the following PowerShell in a second terminal from the repository root. This keeps browser tooling and traces outside the application. Save the JavaScript from the appendix as benchmark.mjs in the temporary directory before running Node. Set CHROME_PATH to a local browser if installed elsewhere.

```powershell
$lab = Join-Path $env:TEMP "portfolio-audits"
New-Item -ItemType Directory -Force -Path $lab | Out-Null
# Save benchmark.mjs from the appendix in $lab here.
Push-Location $lab
npm install --no-audit --no-fund lighthouse@13.9.0 puppeteer-core@26.3.0
$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node benchmark.mjs
Pop-Location
```

3. Mobile simulation uses 412×823 at DPR 1.75, 150 ms RTT, 1638.4 Kbps and 4× CPU. Desktop uses 40 ms, 10240 Kbps and 1× CPU. Browser was Edge 159. Compare medians across three runs per preset. Read network-requests, long-tasks, bootup-time, resource-summary and lcp-breakdown-insight in JSON. Open the trace in DevTools Performance and inspect FunctionCall locations and GPUTask events. The first baseline JSON was saved but its trace export failed. Subsequent runs saved traces. For gzip comparisons run Node zlib.gzipSync on each .next/static/chunks JS file, matching unique shader strings and separating HTML script URLs from dynamic chunks. Do not count the nomodule fallback in modern browser transfer.
4. For future CI, use three runs and enforce budgets for transfer, CLS, accessibility and SEO. Start with warnings for performance scores and timings. The test CI config was removed with the experiment. The measured runs used the Lighthouse API.
5. To repeat the browser checks use a fresh Edge profile at 1366×768. Wait five seconds after DOMContentLoaded, screenshot, force GC with CDP HeapProfiler.collectGarbage and read Performance.getMetrics JSHeapUsedSize and Memory.getDOMCounters. Move to (1000,400), wait 700 ms, count animation callbacks over two seconds. Repeat Home → Projects → About → Home twice via nav with ~3.8 seconds per page, scroll down and back, check the stack, drag lights and compare GC snapshots. For loss use WEBGL_lose_context on active canvases. To emulate unavailability override HTMLCanvasElement.getContext before page scripts to return null for WebGL types only. Emulate prefers-reduced-motion, disable JS separately, then retest at 390×844 DPR 2 with 4× CPU, 150 ms latency and 200000/90000 bytes/s down/up. Check the theme, contact control, dialog and Escape. Use local GETs for the three routes, /robots.txt, /sitemap.xml, /opengraph-image, /twitter-image and /My_Profile.webp.

## Appendix — individual runs

```csv
build,device,run,performance,accessibility,best_practices,seo,fcp_ms,lcp_ms,tbt_ms,speed_index_ms,cls,transfer_bytes,script_bytes,main_thread_ms,bootup_ms,long_tasks,benchmark_index
before,mobile,1,35,96,100,100,1439.897,10029.612,21669.474,15674.944,0,1639550,241217,42260.728,33593.04,20,92.5
before,mobile,2,36,96,100,100,1144.29,8949.653,15455.927,10576.723,0,1798204,400331,33202.996,27370.212,20,283
before,mobile,3,35,96,100,100,1316.742,9066.957,16928.243,12504.126,0,1798222,400331,34857.288,28896.192,20,107
before,desktop,1,55,96,100,100,347.326,1814.966,2185.5,2987.093,0,1798284,400331,6099.943,4893.794,9,206.5
before,desktop,2,47,96,100,100,368.172,2507.702,3836.5,4389.595,0,1798204,400331,8474.828,7289.897,10,296
before,desktop,3,50,96,100,100,422.741,2224.15,3099,3667.718,0,1798203,400331,7138.404,5885.958,10,261
experiment,mobile,1,72,100,100,100,965.508,1715.508,1731,2918.849,0,282214,186651,5433.552,2310.636,13,585
experiment,mobile,2,72,100,100,100,1209.923,1671.846,1714.039,3538.663,0,282214,186651,5672.028,2562.32,14,516.5
experiment,mobile,3,73,100,100,100,918.909,1668.909,1521.045,2651.94,0,282214,186651,6854.932,2162.5,13,709.5
experiment,desktop,1,87,100,100,100,319.362,333.043,310.5,1030.108,0,271085,193193,1572.178,695.467,4,522
experiment,desktop,2,90,100,100,100,313.745,326.617,249,1179.937,0,271085,193193,1861.465,1038.824,4,608
experiment,desktop,3,88,100,100,100,327.307,333.96,282.153,1240.358,0,271085,193193,1721.383,736.718,4,624.5
```

## Appendix — optional benchmark script

```js
// Copy into a temporary npm directory with lighthouse and puppeteer-core.
// See PERFORMANCE_REPORT.md for versions and server setup.
import fs from "node:fs";
import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import puppeteer from "puppeteer-core";

const executablePath = process.env.CHROME_PATH;
if (!executablePath)
  throw new Error("Set CHROME_PATH to your Chromium executable.");
const url = "http://127.0.0.1:3217/";
const output = fs.mkdtempSync("portfolio-results-");
console.log("Reports and traces", output);

const metrics = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "speed-index",
  "cumulative-layout-shift",
  "total-byte-weight",
  "mainthread-work-breakdown",
  "bootup-time",
];
const samples = { mobile: [], desktop: [] };

for (let run = 1; run <= 3; run++) {
  for (const mode of Object.keys(samples)) {
    const browser = await puppeteer.launch({
      executablePath,
      args: ["--disable-extensions", "--no-first-run"],
    });
    try {
      const port = Number(new URL(browser.wsEndpoint()).port);
      const { lhr, artifacts } = await lighthouse(
        url,
        { port, output: "json" },
        mode === "desktop" ? desktop : undefined
      );
      const name = `${output}/${mode}-${run}`;
      fs.writeFileSync(name + ".json", JSON.stringify(lhr));
      if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
      if (artifacts.Trace)
        fs.writeFileSync(name + ".trace.json", JSON.stringify(artifacts.Trace));
      const values = {
        ...Object.fromEntries(
          Object.entries(lhr.categories).map(([key, item]) => [
            key,
            item.score * 100,
          ])
        ),
        ...Object.fromEntries(
          metrics.map((key) => [key, lhr.audits[key].numericValue])
        ),
        scripts: lhr.audits["resource-summary"].details.items.find(
          (x) => x.resourceType === "script"
        ).transferSize,
        longTasks: lhr.audits["long-tasks"].details.items.length,
      };
      samples[mode].push(values);
      console.log(mode, run, values);
    } finally {
      await browser.close();
    }
  }
}
for (const [mode, rows] of Object.entries(samples)) {
  const median = (key) => rows.map((row) => row[key]).sort((a, b) => a - b)[1];
  console.log(
    mode,
    "medians",
    Object.fromEntries(Object.keys(rows[0]).map((key) => [key, median(key)]))
  );
}
```
