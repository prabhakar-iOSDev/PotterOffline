window.QB = window.QB || [];

// ───────────────────────── PERFORMANCE & DEBUGGING ─────────────────────────
window.QB.push(
{
  id: "perf-01", category: "performance", type: "mcq", difficulty: 2,
  q: 'Your app takes 2.5s to launch. What are the phases of iOS app launch and how do you optimize each?',
  options: [
    'Launch is a single phase you optimize by removing images',
    'Pre-main (system): dyld loads dylibs, rebases/binds pointers, ObjC runtime setup (+load methods, static initializers) — optimize by using fewer dynamic frameworks, merging ObjC categories, avoiding +load, lazy static init. Post-main: your app delegate/root VC setup — optimize by deferring heavy work, lazy loading, and shrinking the first screen\'s work',
    'Only network calls affect launch time',
    'Launch time is fixed by the OS and cannot be improved'
  ],
  answer: 1,
  explanation: '<p>Launch splits into two halves:</p><ul><li><b>Pre-main (system)</b>: dyld loads dynamic libraries, performs <b>rebase/binding</b> (fixing pointers/symbols — cost ∝ number of dylibs/symbols), runs ObjC runtime setup: <code>+load</code> methods, C++ static initializers, <code>__attribute__((constructor))</code> functions. Optimize: fewer/merged dynamic frameworks (or static linking), no <code>+load</code> (use <code>+initialize</code>/lazy), trim static initializers, and enable dyld shared-cache benefits (system libs already cached).</li><li><b>Post-main (your code)</b>: <code>application(_:didFinishLaunching)</code> + first VC. Optimize: don\'t hit the network/DB synchronously, lazy-load SDK configs, build the first screen with minimal data, defer analytics/migrations off the critical path.</li></ul><p>Measure: Xcode\'s Launch screen (scheme → launch performance), Instruments App Launch template, and in production MetricKit (<code>MXAppLaunchMetric</code> / <code>MXCPUExceptionDiagnostic</code>), plus os_signpost regions. Targets: ~400ms ideal, sub-1s solid; iOS kills apps failing to launch within ~20s (watchdog).</p>',
  interview: '<p>Structure as pre-main vs post-main with the exact terms (<b>dyld</b>, <b>rebase/bind</b>, <b>+load</b>) — those names are the depth markers. Then post-main rules: “first frame with zero network.” If you have a war story (“we cut launch from 2.1s to 700ms by static-linking three small kits and deferring Crashlytics init”), tell it with numbers.</p>'
},
{
  id: "perf-02", category: "performance", type: "mcq", difficulty: 2,
  q: 'Scrolling your feed stutters. How do you diagnose it with Instruments?',
  options: [
    'Check the network tab in Safari',
    'Run the Time Profiler while scrolling, look for hot symbols on the main thread (layout, decoding, image work), then verify with the Core Animation instrument (FPS, "hitches") and the offscreen-rendering/blended-layer debug options to find expensive cells',
    'Instruments cannot profile scrolling',
    'Run the Leaks instrument — stutter always means a memory leak'
  ],
  answer: 1,
  explanation: '<p>Diagnosis workflow for jank:</p><ol><li><b>Core Animation instrument</b> (or the new “Animation Hitches” instrument) — records FPS and <b>hitches</b> (frames taking >2x the budget); confirms the problem and locates when.</li><li><b>Time Profiler</b> — sample the CPU while scrolling; the hot stack on the main thread tells you <i>what</i>: image decoding, <code>cellForRowAt</code> work, Auto Layout solving, JSON parsing, <code>draw(_:)</code>.</li><li><b>Debug toggles</b>: “Color Blended Layers” (red = expensive blending, e.g. opaque labels with transparency), “Color Offscreen-Rendered” (yellow = shadow/mask rendering passes), “Color Misaligned Images”.</li><li><b>Fix the usual suspects</b>: move decode/resize off main, downsampled thumbnails (ImageIO), estimated row heights, prepare data before cells are needed (prefetch), avoid constraint churn, pre-render avatars, set <code>isOpaque</code> where valid.</li></ol><p>Then verify: hitches gone, CPU time per frame under budget, 60fps sustained on a mid-tier device (test on the slowest supported hardware!).</p>',
  interview: '<p>Name the exact instruments in order and the debug toggles by their literal names — “Color Offscreen-Rendered Yellow” is the one panels remember. Close with the principle: “I profile on the oldest device we support; the simulator lies about performance.” If asked what a hitch is: any frame that misses its deadline (displayed for more than one vsync).</p>'
},
{
  id: "perf-03", category: "performance", type: "mcq", difficulty: 2,
  q: 'What is a "hitch" and why do dropped frames matter more than average FPS?',
  options: [
    'A hitch is a network retry delay',
    'A hitch is a frame that stays on screen longer than its vsync budget (e.g. >16.6ms at 60Hz) — visible stutter. Average FPS can hide spikes; hitch metrics (count, duration, hitch ratio) measure user-perceived smoothness directly',
    'A hitch happens when the app is backgrounded',
    'Hitches only occur on devices with ProMotion displays'
  ],
  answer: 1,
  explanation: '<p>WWDC 2021 introduced formal <b>hitch</b> metrics: a frame that misses its deadline and lingers on screen. At 60Hz the budget is ~16.67ms; at 120Hz (ProMotion) ~8.33ms. Metrics: <b>hitch time</b> (ms/sec of stutter), <b>hitch ratio</b> (hitch time ÷ total frame time — Apple suggests keeping it under ~5ms/s for “smooth”).</p><p>Why not average FPS: one 500ms hang + 59 perfect frames averages ~57fps — looks “fine” numerically, feels terrible. Hitch metrics capture <i>perceived</i> smoothness.</p><p>Tools: Instruments “Animation Hitches” instrument (records on-device, even Metal/CA), MetricKit <code>MXAnimationMetric</code> in production, and on-device settings (Settings → Developer → Animation Hitches).</p>',
  interview: '<p>Define a hitch (frame past its vsync budget), then make the point that you optimize <i>tail latency</i>, not averages: “I gate releases on hitch ratio, not FPS — and I read it in MetricKit across the fleet, not just on my desk.” This signals modern, data-driven performance work — strong for a Senior SWE panel.</p>'
},
{
  id: "perf-04", category: "performance", type: "mcq", difficulty: 3,
  q: 'A crash report shows a stack with only hexadecimal addresses and no symbols. What happened and how do you fix it?',
  options: [
    'The app was compiled without source code',
    'The symbols were stripped and the crash wasn\'t symbolicated. Fix: keep dSYM files (bitcode-era dSYM downloads), re-symbolicate with atos/symbolicatecrash using the exact dSYM + binary, or let Xcode Organizer/Firebase/Crashlytics do it automatically when dSYMs are uploaded',
    'You must decompile the app with Hopper',
    'Hexadecimal addresses are the only way to read iOS crashes'
  ],
  answer: 1,
  explanation: '<p>Crash reports contain <b>mach-o binary images + memory addresses</b>; mapping address → function name requires the <b>dSYM</b> (debug symbols file) that matches the exact build. Without it, stacks show hex only.</p><p>Workflow:</p><ul><li><b>Prevention</b>: archive builds with dSYMs (Build Settings → DWARF with dSYM), upload them in CI to your crash service (Crashlytics <code>upload-symbols</code>, Sentry, etc.). Store them forever — a crash from 6-month-old build is unsymbolicatable otherwise.</li><li><b>Fix after the fact</b>: get the dSYM for that build → <code>symbolicatecrash</code> (or <code>atos -o App.app.dSYM/Contents/Resources/DWARF/App -l &lt;loadAddress&gt; &lt;address&gt;</code>) → readable stack. Xcode Organizer does this automatically for TestFlight/App Store crashes.</li><li><b>Verify</b>: the dSYM\'s UUID must equal the crash report\'s binary image UUID (<code>dwarfdump --uuid</code>).</li></ul><p>System frameworks: even without your dSYM, system frames are usually symbolicated by the OS symbols.</p>',
  interview: '<p>The answer shape: “missing dSYMs — and that\'s a CI-process bug, not a debugging bug; I upload symbols on every build.” Show you know the tools (<code>atos</code>, <code>symbolicatecrash</code>, <code>dwarfdump --uuid</code>) and the UUID-matching gotcha. EPAM interviewers often follow with “how do you organize crash triage?” — answer: dedupe by fingerprint, prioritize by user impact, monitor regressions per release.</p>'
},
{
  id: "perf-05", category: "performance", type: "mcq", difficulty: 2,
  q: 'How do you reduce memory footprint of a screen showing many large photos?',
  options: [
    'Load all images at full resolution and let UIImageView scale them',
    'Downsample at decode time with ImageIO (CGImageSourceCreateThumbnailAtIndex) to the display size, decode off the main thread, reuse cells, cache downsampled thumbnails in NSCache, and release originals — a 12MP photo costs ~48MB raw; a 300px thumbnail costs ~0.4MB',
    'Store images in UserDefaults',
    'Use smaller file names'
  ],
  answer: 1,
  explanation: '<p>The headline number: a decoded image costs <code>width × height × 4 bytes</code> (RGBA8). A 12MP (4032×3024) photo ≈ <b>48 MB</b>; a feed of 30 such images ≈ 1.4 GB — instant Jetsam kill. The fix is <b>downsampling</b>:</p><pre><code class="language-swift">let src = CGImageSourceCreateWithURL(url, [kCGImageSourceShouldCache: false])\nlet opts = [kCGImageSourceCreateThumbnailFromImageAlways: true,\n            kCGImageSourceCreateThumbnailWithTransform: true,\n            kCGImageSourceThumbnailMaxPixelSize: 300] as CFDictionary\nlet thumb = CGImageSourceCreateThumbnailAtIndex(src, 0, opts)  // decode at ~300px</code></pre><p>Plus: decode off main (<code>UIGraphicsImageRenderer</code>/CG on a background queue), cache the <b>thumbnail</b> (not the original) in NSCache, cell reuse, prefetching, and <code>UIGraphicsImageRendererFormat.preferred()</code> for scale correctness.</p>',
  interview: '<p>Quote the math (48MB vs 0.4MB) — it makes the point instantly. Then the code shape above with the key options (<code>kCGImageSourceCreateThumbnailFromImageAlways</code>, <code>ThumbnailWithTransform</code>, <code>MaxPixelSize</code>). Mention UIImage(named:) caches aggressively (fine for UI assets, wrong for user content) — another depth signal. WWDC 2018 “Image and Graphics Best Practices” is the canonical source if they ask where this comes from.</p>'
},
{
  id: "perf-06", category: "performance", type: "mcq", difficulty: 2,
  q: 'What is the watchdog, and how do you debug an app killed by it?',
  options: [
    'A dog-themed crash reporter',
    'iOS kills apps that block the main thread too long (about 20s: 0x8badf00c "ate bad food"), fail to launch, or hang during background transitions. Diagnose from the crash report: main thread\'s stack shows the blocking call; use spindump/samples, MetricKit hang diagnostics, and fix by moving blocking work off main',
    'A memory leak detector built into Xcode',
    'The watchdog only affects apps in the background'
  ],
  answer: 1,
  explanation: '<p>The <b>watchdog</b> is the OS mechanism that terminates misbehaving apps. Notable flavors:</p><ul><li><b>0x8badf00c</b> (“ate bad food”): main thread unresponsive ~20s — synchronous network, huge loop, or a lock/deadlock on main.</li><li>Launch timeout: didn\'t finish launching in time.</li><li>Background transitions (suspend/resume) taking too long.</li><li>Memory: Jetsam (different mechanism) kills with <code>0x8badf00d</code>… no — Jetsam is a memory-pressure kill (<code>jettisoned</code> in the report).</li></ul><p>Debugging: the <b>crash report shows all threads</b> — the main thread\'s top frames reveal the blocking call (<code>semaphore_wait_trap</code>, <code>read</code>, <code>NSLock</code>…). In development, pause the app in Xcode while hung (Debug → Capture spindump) for the same view. In production, <b>MetricKit hang diagnostics</b> (<code>MXHangDiagnostic</code>) deliver the stack with <code>MXDiagnosticPayload</code>.</p>',
  interview: '<p>Name 0x8badf00c and translate it (“ate bad food” = main thread starved) — memorable and correct. Then the debugging chain: crash report → all-thread stack → find the blocking frame → reproduce → fix by moving work off main. Add that you\'d ship <code>os_signpost</code>/MetricKit to catch hangs fleet-wide. This is a compact, senior-grade answer.</p>'
},
{
  id: "perf-07", category: "performance", type: "open", difficulty: 3,
  q: 'Your app uses too much battery. How do you find and fix it?',
  explanation: '<p>Diagnose first, then fix by category:</p><ul><li><b>Measure</b>: Xcode\'s Energy Log / Instruments Energy template (CPU, network, location, GPU, display awake); MetricKit <code>MXBatteryMetric</code> + signposts in production; Settings → Battery for user-reported breakdown. Rule #1: <b>idle is the default state</b> — if the app does anything while idle, that\'s the bug.</li><li><b>CPU</b>: timers firing too often, busy-wait loops, background computation; fix: coalesce timers (tolerance), event-driven instead of polling, QoS=background for invisible work.</li><li><b>Networking</b>: frequent pings; fix: batch, back off, respect <code>waitsForConnectivity</code>, prefer URLSession background transfers for large payloads.</li><li><b>Location</b>: continuous high-accuracy GPS is the biggest drain; fix: <code>requestLocation()</code>, region monitoring, significant-change mode, stop updates when the feature is done.</li><li><b>Display/GPU</b>: keeping the screen bright, Metal overdraw; fix: dim where appropriate, reduce offscreen passes.</li><li><b>Background</b>: abuse of background modes (audio/voip/location entitlements) — every background wake costs; use BGTaskScheduler for deferred maintenance, let the OS batch.</li></ul>',
  interview: '<p>Lead with the principle (“an idle app should cost ~zero battery — I instrument idle first”), then walk the categories with one concrete fix each. Mention MetricKit for fleet data and <code>BGTaskScheduler</code> for background hygiene. If you have a real story (GPS drain from a forgotten tracking session, timer storm), this is where it lands.</p>'
},
{
  id: "perf-08", category: "performance", type: "open", difficulty: 2,
  q: 'How do you approach debugging a crash you can\'t reproduce locally?',
  explanation: '<p>A structured production-crash workflow:</p><ol><li><b>Symbolicate & read</b>: get the dSYM-matched stack (perf-04), read the exception type (<code>EXC_BAD_ACCESS</code>, <code>NSInvalidArgumentException</code>, <code>Fatal error</code>, watchdog…).</li><li><b>Cluster</b>: is it one device? one OS version? one locale/time? Check crash-service metadata: device model, iOS version, app version, free memory, foreground/background.</li><li><b>Hypothesize from the code</b>: BAD_ACCESS → over-release/zombie (enable Zombies), force-unwrap → nil path, out-of-bounds → index logic, “unrecognized selector” → deployment target / optional SDK feature, main-thread block → watchdog.</li><li><b>Add instrumentation, ship it</b>: extra logging around the suspect path, os_signpost, capture breadcrumbs; remote config to narrow the blast radius; feature-flag off if risky.</li><li><b>Reproduce</b>: UI tests replaying the path, simulator with the reported iOS version, Address Sanitizer/Zombies on a local repro attempt.</li><li><b>Fix + guard</b>: fix the root cause, add a regression test, monitor crash rate post-release (release-over-release comparison).</li></ol>',
  interview: '<p>Frame it as “treat it like an incident: symbolicate → cluster → hypothesize → instrument → reproduce → verify.” Name the classic exception signatures and what each usually means — that mapping (BAD_ACCESS → memory, unrecognized selector → availability, watchdog → main-thread block) is exactly what interviewers listen for.</p>'
}
);
