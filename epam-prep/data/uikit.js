window.QB = window.QB || [];

// ───────────────────────── UIKIT & UI ─────────────────────────
window.QB.push(
{
  id: "ui-01", category: "uikit", type: "mcq", difficulty: 1,
  q: "EPAM asked: “What is the difference between UIView's frame and bounds?”",
  options: [
    "frame is in the view's own coordinate system; bounds is in the superview's",
    "frame = position/size in the superview's coordinate system (where I am); bounds = the view's own internal coordinate system (what I show), whose origin can change with scrolling/transforms",
    "They are always identical",
    "frame is used only for animation; bounds only for layout"
  ],
  answer: 1,
  explanation: "<p><b>frame</b> (CGRect) — the view's rectangle in its <b>superview's coordinates</b>: <code>x/y</code> = where the view sits, <code>width/height</code> = its size. Changing frame moves/resizes the view.</p><p><b>bounds</b> (CGRect) — the view's rectangle in its <b>own coordinates</b>: its origin is normally (0,0), and its size usually equals frame's size. But scroll views (and transformed views) change <code>bounds.origin</code> to shift the <b>visible window</b> over content — that's precisely how UIScrollView scrolling works without moving the view itself.</p><p>Practical consequences: a subview positioned at (0,0) is at the <i>top-left of the bounds</i>, not necessarily of the frame; rotating a view changes frame but not bounds; hit-testing and drawing use bounds.</p>",
  interview: "<p>This is a verbatim EPAM question — answer it, then go one level deeper unprompted: “and <code>bounds.origin</code> is how scrolling works — the scroll view slides its bounds over its content view.” That's the insight that shows understanding vs memorization. Add the center/anchorPoint relationship if they keep probing: transforms happen around <code>anchorPoint</code>, and frame is computed from center+bounds+transform.</p>"
},
{
  id: "ui-02", category: "uikit", type: "mcq", difficulty: 1,
  q: "EPAM asked about the ViewController lifecycle. What is the correct order?",
  options: [
    "viewDidLoad → loadView → viewWillAppear → viewDidAppear → viewWillDisappear → viewDidDisappear",
    "loadView (if no storyboard view) → viewDidLoad → viewWillAppear → viewDidAppear → viewWillDisappear → viewDidDisappear → deinit",
    "viewWillAppear → viewDidLoad → viewDidAppear",
    "init → viewDidAppear → viewDidLoad"
  ],
  answer: 1,
  explanation: "<p>The canonical order:</p><ol><li><b>init / init(coder:)</b> — object creation; no outlets yet.</li><li><b>loadView()</b> — builds the view hierarchy <i>if</i> not loaded from a storyboard/xib. Don't call super if you build it manually.</li><li><b>viewDidLoad()</b> — view in memory; <b>one-time setup</b>: outlets connected, initial config, one-shot data load. (Can run again after a memory warning purges the view.)</li><li><b>viewWillAppear / viewDidAppear</b> — every time the view becomes visible: refresh data, start animations/timers (paired with teardown in disappear).</li><li><b>viewWillDisappear / viewDidDisappear</b> — every time it goes off-screen: stop timers, save state, end editing.</li><li><b>deinit</b> — controller is being freed (if not, you likely have a retain cycle!).</li></ol><p>Layout callbacks (<code>viewWillLayoutSubviews</code>/<code>viewDidLayoutSubviews</code>) interleave around appearance and rotation.</p>",
  interview: "<p>Beyond the order, show the <b>idempotency insight</b>: “viewDidLoad may run multiple times after memory pressure, so it only does one-time setup; viewWillAppear does the per-appearance refresh.” And the debugger's trick: “deinit not printing when a screen closes = retain cycle.” These two sentences are what EPAM interviewers remember.</p>"
},
{
  id: "ui-03", category: "uikit", type: "mcq", difficulty: 2,
  q: "EPAM named the responder chain as an assessment area. How does it work?",
  options: [
    "It's the chain of network responses from the server to the UI",
    "Events (touches) start at hit-testing; if a responder doesn't handle them, they bubble up: view → superview → view controller → window → UIApplication → app delegate. The first responder handles keyboard/actions; target-action and gesture recognizers integrate into the chain",
    "It's the order in which view controllers are presented",
    "It only exists in SwiftUI"
  ],
  answer: 1,
  explanation: "<p><b>Hit-testing</b> (top-down): <code>hitTest(_:with:)</code> walks the view tree back-to-front to find the deepest view containing the touch — that view becomes the target.</p><p><b>Responder chain</b> (bottom-up): if the target (or any responder) doesn't handle an event (<code>touchesBegan</code>, etc.), the event bubbles: hit view → its superviews → its <b>view controller</b> → parent VCs → <b>UIWindow</b> → <b>UIApplication</b> → <b>app delegate</b>. UIKit asks each responder to handle; first one that does wins.</p><p>Related pieces: the <b>first responder</b> (text field = keyboard target; <code>becomeFirstResponder</code>), <b>target-action</b> (control → target up the chain if target is nil), and <b>gesture recognizers</b> (which get first crack at touches via <code>cancelsTouchesInView</code>).</p>",
  interview: "<p>Draw it: hit-testing goes down, the chain goes up. Then the expert touch: “this is why a tap on a button inside a cell works even if I put the action on the view controller — target-action walks the chain.” Also relate to SwiftUI: gestures/env propagate through the hierarchy; there's no UIKit responder chain to lean on, which is a real gotcha when mixing UIKit into SwiftUI views.</p>"
},
{
  id: "ui-04", category: "uikit", type: "mcq", difficulty: 2,
  q: "EPAM asked: “How does Auto Layout work at its core?”",
  options: [
    "It positions views with fixed pixel coordinates computed at compile time",
    "It's a constraint-solving engine: constraints become linear equations/inequalities solved by the Cassowary algorithm; each constraint has a priority, and the engine finds the layout that best satisfies them, then computes frames",
    "It uses CSS Flexbox under the hood",
    "It lays out views in the order they were added to the hierarchy"
  ],
  answer: 1,
  explanation: "<p>Auto Layout turns layout into a <b>constraint satisfaction problem</b>: each constraint is a linear equation/inequality over view attributes (leading, width, centerX…), optionally with a constant, multiplier and <b>priority</b> (1–1000; 1000 = required).</p><p>The engine — an implementation of the <b>Cassowary</b> algorithm — solves the system and assigns concrete frames. Priorities let you express soft preferences: hugging (“don't stretch me”) vs compression resistance (“don't squeeze me”), and breakable constraints degrade gracefully instead of producing unsatisfiable layouts.</p><p>The engine runs during the layout pass (triggered by <code>setNeedsLayout</code>); results are cached per “constraint system” and rebuilt when constraints change (<code>NSLayoutConstraint.activate</code> is cheaper than add/remove).</p><p>Lower-level bits: <code>translatesAutoresizingMaskIntoConstraints</code> converts the legacy springs-and-struts autoresizing mask into constraints; <code>intrinsicContentSize</code> feeds the engine the view's natural size.</p>",
  interview: "<p>Name Cassowary — it's the marker of someone who actually read how it works, and this was literally asked at EPAM. Then ground it: priorities = why hugging/compression behave as they do; debugging = <code>unsatisfiable constraints</code> logs mean conflicting required constraints. Mention you'd rather build with anchors (<code>view.leadingAnchor…</code>) than visual format strings, and that stack views compose constraints for you.</p>"
},
{
  id: "ui-05", category: "uikit", type: "mcq", difficulty: 2,
  q: "What triggers layoutSubviews, and what's the difference between setNeedsLayout and layoutIfNeeded?",
  options: [
    "layoutSubviews is called once when the view is created",
    "layoutSubviews runs when the view needs layout: bounds change, subviews added, constraints change, scrolling. setNeedsLayout marks it dirty (layout happens on the next update cycle — coalesced, cheap); layoutIfNeeded forces layout immediately (synchronous, for animation correctness)",
    "setNeedsLayout and layoutIfNeeded are identical",
    "layoutSubviews only runs on the main window"
  ],
  answer: 1,
  explanation: "<p><b>layoutSubviews</b> is where a view positions its children (or where you customize layout without constraints). The system calls it whenever the view's layout becomes invalid: first display, bounds/size changes, subview changes, constraint updates, scrolling content, rotation.</p><p><b>setNeedsLayout()</b> = “I'm dirty; lay me out when convenient.” The next run-loop update cycle performs a single coalesced layout pass for all dirty views — many calls cost one pass.</p><p><b>layoutIfNeeded()</b> = “lay out <i>now</i>, synchronously,” for any dirty subviews. Use it when the next code line needs final frames — most famously inside <code>UIView.animate</code> blocks:</p><pre><code class=\"language-swift\"><span class=\"cm\">// animate a constraint change: make the change, then</span>\nview.layoutIfNeeded()               <span class=\"cm\">// old positions</span>\nconstraint.constant = 200\nUIView.animate(withDuration: 0.3) { view.layoutIfNeeded() }  <span class=\"cm\">// animates to new positions</span></code></pre>",
  interview: "<p>Pair the theory with the animation recipe above — it's the single most common reason engineers use layoutIfNeeded, and being able to write it instantly is a strong signal. Also mention viewWillLayoutSubviews/viewDidLayoutSubviews for VCs (place to react to final sizes), and that repeatedly calling layoutIfNeeded in a scroll delegate is a perf anti-pattern.</p>"
},
{
  id: "ui-06", category: "uikit", type: "mcq", difficulty: 2,
  q: "How does UITableView cell reuse work, and what must you do in prepareForReuse?",
  options: [
    "Each row creates a new cell; reuse is only for collection views",
    "Cells that scroll off-screen go to a reuse pool; dequeueReusableCell returns a recycled cell for a new row instead of allocating — so you must reset all dynamic state (text, images, selection, alpha, task cancellation) in prepareForReuse or cellForRowAt, else stale data leaks into other rows",
    "Reuse happens automatically with no developer responsibility",
    "prepareForReuse is called after cellForRowAt"
  ],
  answer: 1,
  explanation: "<p>Reuse is UIKit's virtualization: <code>dequeueReusableCell(withIdentifier:for:)</code> pulls a previously-created cell from the pool (or creates one) so a 10,000-row table only allocates ~a screenful of cells.</p><p>The contract: <code>cellForRowAt</code> must <b>fully configure</b> the cell every time, and <code>prepareForReuse</code> (called just before reuse) should <b>reset dynamic state</b>: clear text/images, reset alpha/transform, <code>isSelected</code>, remove targets, and crucially <b>cancel any async work</b> (e.g. <code>imageTask?.cancel()</code>) so a slow network response doesn't land on the wrong row.</p><p>Modern upgrade: <code>UITableViewDiffableDataSource</code> + cell registration (<code>UICollectionView.CellRegistration</code>) — snapshots drive updates, no more index-path bookkeeping bugs, automatic animations.</p>",
  interview: "<p>The phrase that wins: “configure everything in cellForRowAt; undo everything in prepareForReuse — including cancelling in-flight image loads, or a recycled cell shows the previous row's avatar.” Then mention diffable data sources and that you've migrated real screens — EPAM panels increasingly expect you to know the modern APIs, not just the 2014 ones.</p>"
},
{
  id: "ui-07", category: "uikit", type: "mcq", difficulty: 2,
  q: "EPAM asked: “What are the advantages of using a UIScrollView to build something like Instagram?”",
  options: [
    "Scroll views make the app load faster by downloading all content at once",
    "Virtualized content: only views on/near screen exist in memory (with reuse), smooth paging/infinite feed via contentSize + contentOffset, zooming, bounces and momentum for free, and decoupling content size from viewport size",
    "Scroll views automatically cache images to disk",
    "Instagram is built with one giant UIImageView inside a scroll view"
  ],
  answer: 1,
  explanation: "<p>The real answers EPAM's panel is fishing for:</p><ul><li><b>Memory</b>: a scroll view shows a <i>window</i> (its bounds) over a large content area — you only instantiate/keep views for what's visible (with reuse in a collection/table view), so a feed of thousands of posts doesn't allocate thousands of views. That's why Instagram scrolls through hours of content with bounded memory.</li><li><b>Content size vs viewport</b>: <code>contentSize</code> (the world) is independent of the scroll view's frame (the window); <code>contentOffset</code> (bounds.origin) picks the window position.</li><li><b>Built-ins</b>: momentum, bounce, deceleration, rubber-banding, zooming (<code>minimumZoomScale</code> + delegate), paging (<code>isPagingEnabled</code>), content insets (safe areas, keyboard).</li><li><b>Prefetching</b>: <code>prefetchDataSource</code> lets you warm the next screenful (decoded thumbs, network) before it scrolls into view — smooth infinite scrolling.</li></ul>",
  interview: "<p>Structure it: “the scroll view is a window over content — so memory stays proportional to the <i>screen</i>, not the <i>feed</i>; combined with cell reuse and prefetching you get Instagram's smoothness.” That single mental model answers why, not what. Then mention <code>UICollectionView</code> as the concrete Instagram architecture (cells, layouts, diffable snapshots) — you can even sketch a simplified feed architecture (paginated API → diffable data source → prefetch → image cache from conc-15).</p>"
},
{
  id: "ui-08", category: "uikit", type: "mcq", difficulty: 2,
  q: "A button stays 40pt from the leading edge, but your code doesn't call any layout API on scroll. What keeps it in place while the UIScrollView scrolls?",
  options: [
    "The scroll view moves the button's frame on every scroll tick",
    "The scroll view changes its own bounds.origin; the button's frame in content coordinates is unchanged, so it appears to move. The layout system keeps the frame correct — no per-tick layout needed",
    "iOS redraws the button at a new position each frame",
    "Auto Layout solves constraints 60 times per second"
  ],
  answer: 1,
  explanation: "<p>Scrolling does <b>not</b> move subviews or re-run constraints. <code>UIScrollView</code> shifts <b>its own bounds origin</b> (equivalently, applies a translation to the content view's coordinate space). Every subview's <b>frame in content coordinates is untouched</b> — the visible window just slides. The rendering path translates the layer tree, so it's GPU-cheap: no layout pass per frame.</p><p>That's why frame/bounds (ui-01) matters practically: same subview, same frame, different visible region because <code>bounds.origin</code> changed.</p><p>Caveat: because no layout runs during scrolling, if a subview <i>should</i> react to scroll position (parallax headers), you implement it in <code>scrollViewDidScroll</code> by adjusting transforms/frames yourself.</p>",
  interview: "<p>This is the follow-up EPAM interviewers use to check whether you <i>understood</i> the frame/bounds answer. Nail the causal chain: “scroll = bounds shift, not layout; that's why 120fps scrolling doesn't melt the CPU.” Add the parallax-header technique as a bonus — it proves you know where the seam is when you deliberately break the model.</p>"
},
{
  id: "ui-09", category: "uikit", type: "mcq", difficulty: 2,
  q: "What's the difference between drawing with draw(_ rect:) and layer compositing, and why does offscreen rendering hurt scroll performance?",
  options: [
    "draw() is always faster than any other rendering approach",
    "draw(_:) rasterizes custom content on the CPU (or via Core Graphics) into the view's backing store; normal views are GPU-composited layers. Offscreen rendering (masks, shadows, rounded corners with masksToBounds, blur, group opacity) makes the GPU render to a temporary buffer first — expensive, and it can stall scrolling at 60fps",
    "Offscreen rendering only affects iPad",
    "draw() runs on a background thread automatically"
  ],
  answer: 1,
  explanation: "<p><b>Normal path</b>: each view's layer content is a cached bitmap, composited by the GPU from cached textures. Fast — as long as content doesn't change, scrolling is pure compositing.</p><p><b>draw(_:)</b> is for custom painting: Core Graphics draws into the layer's backing store on the CPU. It runs on the main thread and re-rasterizes on changes (<code>setNeedsDisplay</code>) — fine for static custom shapes, bad for per-frame work.</p><p><b>Offscreen rendering</b>: certain layer effects (shadow + <code>masksToBounds</code>, <code>shouldRasterize</code> misuse, <code>cornerRadius</code> with clipping on many layers, blur, group opacity) force the GPU to render into an offscreen buffer, then composite — doubling passes and busting the 16.6ms frame budget when many cells do it. Detected in Instruments via “Color Offscreen-Rendered” (yellow) / Simulator's “Color Offscreen-Rendered Yellow”.</p><p>Fixes: use <code>shadowPath</code>, pre-render rounded images, use <code>cornerRadius</code> only with <code>masksToBounds=false</code> where possible, or rasterize intentionally (and rarely).</p>",
  interview: "<p>EPAM performance questions always circle back here. Give the mental model (cached bitmaps, GPU compositing, offscreen = extra pass) and the two concrete fixes: <code>shadowPath</code> for shadows, image pre-rounding for avatars. Mention the Instruments/Simulator debug toggles by name — “Color Offscreen-Rendered Yellow” — panels love hearing that you know the exact debug tool.</p>"
},
{
  id: "ui-10", category: "uikit", type: "mcq", difficulty: 2,
  q: "How does SwiftUI's data flow work, and when would you still use UIKit?",
  options: [
    "SwiftUI views are classes with stored state",
    "SwiftUI is declarative: views are value-type descriptions recomputed from state — @State (local), @Binding (shared with parent), @ObservableObject/@EnvironmentObject (model), @Environment (ambient). When state changes the body re-evaluates and diffs efficiently. UIKit still wins for deep customization, complex gestures, rich text editing, and legacy interop",
    "SwiftUI has no state management",
    "SwiftUI replaced UIKit completely; no reason to use UIKit"
  ],
  answer: 1,
  explanation: "<p>SwiftUI's core: <b>views are lightweight structs describing UI as a function of state</b>. The framework diffs the old and new descriptions and applies minimal changes. State triggers come from property wrappers:</p><ul><li><code>@State</code> — private local state (owned by the view).</li><li><code>@Binding</code> — read/write to a parent's state.</li><li><code>@StateObject/@ObservedObject/@ObservableObject</code> + Combine <code>@Published</code> — model objects; iOS 17's <code>@Observable</code> macro replaces the ObjC-runtime trio.</li><li><code>@Environment/@EnvironmentObject</code> — ambient values/dependency injection.</li></ul><p>UIKit interop: <code>UIViewRepresentable</code>/<code>UIViewControllerRepresentable</code> wrap UIKit in SwiftUI and vice versa (<code>UIHostingController</code>). Still-UIKit territory: complex text editing (UITextView quirks), intricate gesture trees, custom navigation/transition control, and any existing UIKit codebase.</p>",
  interview: "<p>EPAM's newer reviews note SwiftUI isn't always asked — but a senior who can compare declarative vs imperative and choose per feature stands out. State the mental model (state in, view out, diff), name the wrappers, then give a real judgment call (“I shipped SwiftUI for settings and onboarding; the video editor stays UIKit”). Also know @Observable vs ObservableObject — it signals you're current on iOS 17.</p>"
},
{
  id: "ui-11", category: "uikit", type: "open", difficulty: 2,
  q: "Walk me through the complete UIView rendering pipeline: from a dirty view to pixels on screen.",
  explanation: "<p>Four phases, all driven by the main run loop (with GPU help):</p><ol><li><b>Constraint pass / update constraints</b>: the Auto Layout engine (Cassowary) solves the constraint system → proposed sizes (<code>updateConstraints</code> hooks).</li><li><b>Layout pass</b>: <code>layoutSubviews</code> positions children with the solved frames.</li><li><b>Display pass</b>: views that need redrawing run <code>draw(_:)</code> into their layer's backing store (CPU/Core Graphics); layers otherwise reuse cached content bitmaps.</li><li><b>Composition & commit</b>: the render server (backboardd) composites the layer tree — mostly GPU work — and presents via Core Animation; the CATransaction commits at the end of the run-loop tick.</li></ol><p>Triggering: <code>setNeedsLayout</code>/<code>setNeedsDisplay</code> just <i>mark dirty</i>; actual passes run on the next update cycle (coalesced). <code>layoutIfNeeded</code>/<code>displayIfNeeded</code> force them synchronously.</p><p>Frame budget: one run-loop tick = 16.6ms @60Hz — layout + display + commit must fit, or you drop frames (debug with Time Profiler + Core Animation instrument's FPS).</p>",
  interview: "<p>This is the “draw me the pipeline” question that tests senior depth. The key insight to land: <b>constraints don't position views — the solved frames do</b>, and <b>display ≠ layout</b>. Finish with the perf tie-in (coalescing, cached bitmaps, GPU compositing) and you've covered half of EPAM's UIKit section in one answer.</p>"
},
{
  id: "ui-12", category: "uikit", type: "open", difficulty: 3,
  q: "You're given a UIViewController whose viewDidLoad is 600 lines (network calls, formatting, UI config). How do you refactor it? (EPAM's 'refactor this sample' round)",
  explanation: "<p>A structured playbook — don't just say “split it”:</p><ol><li><b>Characterize smells first</b> (say them out loud): Massive View Controller, mixed concerns (networking + parsing + formatting + UI), no DI, force unwraps, possible retain cycles in closures, stringly-typed UI, no state machine.</li><li><b>Mechanical extraction</b>: move network+parsing into an <code>APIClient</code>/service behind a protocol; move presentation mapping into a <b>view model</b> (MVVM) exposing plain value outputs; leave viewDidLoad as an orchestrator of ~10 lines.</li><li><b>Introduce DI</b>: constructor-inject the service (and any formatter/scheduler) — instantly unit-testable with mocks.</li><li><b>State handling</b>: model loading states as an enum (<code>idle/loading/loaded/failed</code>) driving UI — kills the scattered boolean flags.</li><li><b>Safety passes</b>: replace <code>try!</code>/<code>as!</code> with do/catch or <code>Result</code>; fix <code>[weak self]</code> in escaping closures; move heavy work off main.</li><li><b>Verify at each step</b>: add characterization tests <i>before</i> refactoring so behavior is pinned; commit each step separately (conc-15-style discipline — small PRs, green CI).</li></ol>",
  interview: "<p>EPAM's 90–120 min round reportedly includes “find problems in a presented code sample and try to refactor it” — treat it as a code review, not a rewrite. Narrate: “first I read it for bugs and smells, then I extract behind protocols with tests as a safety net, smallest steps first.” Name the smells as you spot them (<code>[weak self]</code> missing, main-thread I/O, force unwrap) — they're scored individually. Never rewrite everything in one pass; interviewers want the incremental, test-backed approach.</p>"
}
);
