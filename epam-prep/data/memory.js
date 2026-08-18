window.QB = window.QB || [];

// ───────────────────────── MEMORY MANAGEMENT ─────────────────────────
window.QB.push(
{
  id: "mem-01", category: "memory", type: "mcq", difficulty: 1,
  q: "EPAM asked: “What is Automatic Reference Counting (ARC)?” — which answer is most precise?",
  options: [
    "A garbage collector that periodically scans and frees unreachable objects",
    "A compile-time memory management system: the compiler inserts retain/release calls, and an object is deallocated when its strong reference count drops to zero",
    "A runtime system that requires developers to call retain() and release() manually",
    "ARC only manages Objective-C objects, not Swift objects"
  ],
  answer: 1,
  explanation: "<p>ARC is a <b>compile-time</b> mechanism (not a garbage collector). The Swift compiler analyzes each reference and inserts <code>retain</code>/<code>release</code> operations at the right points. When an object's strong-reference count reaches <b>zero</b>, it is deallocated <b>immediately and deterministically</b> — unlike a GC, there's no scanning pass or nondeterministic finalization.</p><p>ARC manages both Swift objects and Objective-C objects (the ObjC runtime provides the actual refcount storage). Optimizations exist: the optimizer can elide some retain/release pairs, and weak references use a side table that is cleaned up on dealloc.</p>",
  interview: "<p>Key contrast to state: ARC ≠ GC — deterministic deallocation, no pauses, but it only solves <i>reachability</i>, not <i>cycles</i>: cycles keep counts ≥ 1 forever (a leak). That naturally leads into strong reference cycles, which is the guaranteed follow-up question. Mentioning that the count lives in the object's isa-side data in ObjC is bonus depth.</p>"
},
{
  id: "mem-02", category: "memory", type: "mcq", difficulty: 1,
  q: "EPAM asked: “What's the difference between strong and weak references?”",
  options: [
    "Strong references keep an object alive and increment the refcount; weak references do not increment it, and automatically become nil when the object deallocates",
    "Weak references keep the object alive but prevent it from being modified",
    "Strong references are for value types; weak for reference types",
    "weak is a synonym for unowned"
  ],
  answer: 0,
  explanation: "<p><b>Strong</b> = ownership. Each strong reference increments the retain count; the object lives while at least one exists. This is the default for properties and locals.</p><p><b>Weak</b> = non-owning, <b>zeroing</b>. It doesn't increment the count. When the last strong reference goes away, the runtime deallocates the object and atomically sets all weak references to <code>nil</code>. Hence weak variables are always optional (<code>weak var delegate: SomeDelegate?</code>).</p><p>Canonical uses: delegates (the delegate doesn't own its boss), parent→child relationships that point back (parent owns child strongly, child references parent weakly), and breaking closure cycles with <code>[weak self]</code>.</p>",
  interview: "<p>EPAM's iOS panel asks this verbatim, often followed by “give me a real example.” Have one ready: “In my chat app, <code>ChatViewController</code> owns its <code>DataSource</code> strongly, and the DataSource's <code>delegate</code> back to the VC is weak — otherwise they'd never deallocate.” Also state why weak must be optional — because it can become nil at any time.</p>"
},
{
  id: "mem-03", category: "memory", type: "mcq", difficulty: 2,
  q: "What is a strong reference cycle (retain cycle) and where do they commonly occur in iOS apps?",
  options: [
    "A stack overflow caused by deep recursion",
    "Two or more objects referencing each other strongly (directly or through closures), so their retain counts never reach zero — common with delegates declared strong, and closures capturing self",
    "A crash that occurs when an object is deallocated twice",
    "A cycle created only by weak references"
  ],
  answer: 1,
  explanation: "<p>A retain cycle = a closed loop of strong references. ARC removes objects when counts hit zero, but a cycle keeps every participant's count ≥ 1 forever — the objects leak (memory grows, deinit never runs).</p><p><b>Classic iOS hotspots:</b></p><ul><li>Closures stored on self that capture self (<code>self.onTap = { self.animate() }</code> — fix with <code>[weak self]</code>).</li><li>Delegates declared <code>strong</code> (fix: <code>weak var delegate</code>, class-bound protocol).</li><li>Parent/child objects with symmetric strong refs (fix: child holds parent weakly).</li><li>Timers / DispatchQueue blocks / NotificationCenter block-based observers capturing self (iOS 9+ block observers are auto-removed on dealloc — but only if the cycle is broken elsewhere).</li><li>Nested closures in escaping chains, e.g. network callback → stored continuation.</li></ul>",
  interview: "<p>After defining it, immediately self-volunteer the two fixes: <code>weak</code> where possible and <code>unowned</code> where lifetime is guaranteed. Then show you catch them: “I verify with Xcode's Memory Graph Debugger and the Leaks instrument — I look at deinit logs; if deinit doesn't print, I follow the retain path.” Being able to <i>demonstrate</i> the leak tooling is what EPAM panels remember.</p>"
},
{
  id: "mem-04", category: "memory", type: "mcq", difficulty: 2,
  q: "How does a closure create a retain cycle with `self`, and what are the fixes?",
  options: [
    "Closures never cause cycles because they are value types",
    "An escaping closure stored on self (or on something self owns) captures self strongly; since self also retains the closure, neither can deallocate. Fix: capture self weakly/unowned in the capture list, then safely unwrap",
    "The fix is to mark the closure with @escaping",
    "The fix is to call the closure synchronously"
  ],
  answer: 1,
  explanation: "<p>Mechanism: <code>self.onCompletion = { self.refresh() }</code> — self strongly owns the stored closure, the closure strongly captures self. Cycle. Neither side ever deallocates.</p><p>Fixes:</p><pre><code class=\"language-swift\">button.onTap = { <span class=\"kw\">[weak self]</span> in\n    <span class=\"kw\">guard let</span> self <span class=\"kw\">else</span> { <span class=\"kw\">return</span> }\n    self.refresh()\n}\n\n<span class=\"cm\">// only if the capture is guaranteed to outlive... risky:</span>\nnetwork.load { <span class=\"kw\">[unowned self]</span> in self.render() }</code></pre><p>Also: <code>UIView.animate</code> completions are non-stored (transient) — usually no cycle. Blocks stored in <code>Timer</code>, long-lived caches, or singletons are the dangerous ones.</p>",
  interview: "<p>Diagram it on the whiteboard: two boxes with arrows both ways, then one arrow becoming dashed (weak). Mention the modern idiom <code>guard let self else { return }</code> (Swift 5.8+ shorthand) and the tradeoff between weak (safe) and unowned (cleaner but traps if you're wrong). If asked “what about non-escaping closures?” — say the compiler allows implicit self there because the closure can't outlive the call, so no cycle is possible.</p>"
},
{
  id: "mem-05", category: "memory", type: "mcq", difficulty: 2,
  q: "EPAM asked: “How does memory management in Swift differ from Objective-C?”",
  options: [
    "Objective-C uses garbage collection; Swift uses ARC",
    "Both use ARC, but Swift also gives value semantics (structs/enums copied, no refcounting), requires explicit captures in escaping closures, and manages more of it at compile time — ObjC is fully dynamic: all objects are heap refcounted, MRC (manual retain/release) is still legal and used by legacy code",
    "Swift objects are never reference counted",
    "Objective-C has no concept of weak references"
  ],
  answer: 1,
  explanation: "<p><b>What's shared</b>: both languages use ARC for objects; Swift's ARC interops directly with ObjC's runtime refcounting (<code>NSObject</code> subclasses use the same machinery). ObjC ARC was introduced in 2011 (iOS 5 era), and legacy codebases may still contain MRC files with manual <code>retain</code>/<code>release</code>/<code>autorelease</code> and <code>@autoreleasepool</code>.</p><p><b>What differs</b>:</p><ul><li><b>Value types</b>: Swift structs/enums are copied, not refcounted (their internal CoW buffers are, under the hood). ObjC has no value semantics for objects.</li><li><b>Explicitness</b>: ObjC blocks capture strongly by default with <code>__weak</code> needed for the exception; Swift makes escaping captures explicit (<code>self.</code> requirement) — fewer accidental cycles.</li><li><b>Ownership vocabulary</b>: ObjC has <code>strong/weak/assign/unsafe_unretained/copy</code> and <code>autoreleasing</code>; Swift adds <code>unowned</code> and thread-safe exclusivity checks.</li><li><b>Determinism</b>: both deallocate at count zero; Swift adds compile-time guarantees ObjC lacks.</li></ul>",
  interview: "<p>EPAM has literally asked “memory management: Swift vs Objective-C” — answer in three beats: (1) same ARC engine, (2) Swift adds value types + compile-time safety, (3) ObjC retains MRC legacy + autoreleasepool patterns. Finish with: “modern Swift code rarely thinks about retain/release; modern ObjC code still benefits from <code>@autoreleasepool</code> in tight loops, e.g. image processing” — practical and specific.</p>"
},
{
  id: "mem-06", category: "memory", type: "mcq", difficulty: 2,
  q: "What is the autorelease pool, and where does it still matter today?",
  options: [
    "A thread-safe cache for UIImage objects",
    "A mechanism that delays release of objects to the end of the current pool scope — historically for returning objects from methods under MRC; today it matters in loops that create many temporary autoreleased ObjC objects (UIKit/Foundation bridged code) to cap peak memory",
    "A Swift-only feature for deferring deinitialization",
    "A pool that stores weak references for later cleanup"
  ],
  answer: 1,
  explanation: "<p>The autorelease pool is an ObjC-runtime construct: calling <code>autorelease</code> adds an object to the current pool, which sends <code>release</code> when the pool drains — letting methods hand back objects without the caller managing them (MRC era) and bounding lifetime of temporaries.</p><p>Under ARC you rarely write it, but <b>it still matters</b>: many Foundation/UIKit APIs internally produce autoreleased temporaries. In a tight loop over images, files or strings, you can add <code>autoreleasepool { }</code> to drain each iteration and stop memory spiking:</p><pre><code class=\"language-swift\"><span class=\"kw\">for</span> url <span class=\"kw\">in</span> urls {\n    autoreleasepool {\n        <span class=\"kw\">let</span> data = <span class=\"kw\">try</span> Data(contentsOf: url)  <span class=\"cm\">// temporaries drained per iteration</span>\n        process(data)\n    }\n}</code></pre>",
  interview: "<p>Say: “Swift frees most locals eagerly, but bridged Foundation objects can still sit in the pool until the run loop tick — in batch-processing loops I wrap iterations in <code>autoreleasepool</code> to keep peak memory flat.” Follow with a war story if you have one (image batch exports, CSV parsing). If you mention <code>NSAutoreleasePool</code> on background threads for old GCD code, even better.</p>"
},
{
  id: "mem-07", category: "memory", type: "mcq", difficulty: 2,
  q: "What happens in `didReceiveMemoryWarning`, and what should a good citizen do?",
  options: [
    "The OS force-quits the app immediately",
    "The app is told memory is scarce and should release anything reconstructable — purge caches (NSCache/URLCache), drop large images, clear unused view controllers; ignoring it risks being killed by Jetsam. This warning can be delivered to view controllers and via UIApplication.didReceiveMemoryWarningNotification",
    "The app must save all data to disk synchronously",
    "It only fires on devices with less than 1 GB RAM"
  ],
  answer: 1,
  explanation: "<p>iOS memory is physical RAM with no swap — when the system is under pressure, it warns apps before its <b>Jetsam</b> mechanism kills the biggest consumers. <code>didReceiveMemoryWarning</code> flows through <code>UIViewController</code> (via the app) and <code>UIApplication.didReceiveMemoryWarningNotification</code>.</p><p>Good behavior: free anything <b>re-derivable</b>: <code>NSCache</code> (which actually auto-evicts on pressure — that's its design), <code>URLCache.shared.removeAllCachedResponses()</code>, downsampled image caches, off-screen data. Don't drop user data that isn't persisted. UIKit may also purge offscreen view controllers' views and call <code>viewDidLoad</code> again when needed — so <code>viewDidLoad</code> must be safe to run more than once.</p>",
  interview: "<p>Two senior-level add-ons: (1) “viewDidLoad can run multiple times after a memory warning unloads views — so I keep view setup idempotent”; (2) “I profile real pressure with the simulator's ‘Simulate Memory Warning’ and Instruments' Allocations, and rely on NSCache because it's pressure-aware by design.” Also know the background variant: <code>applicationDidReceiveMemoryWarning</code>, and that you can measure with <code>task_vm_info</code>/Xcode's memory gauge.</p>"
},
{
  id: "mem-08", category: "memory", type: "mcq", difficulty: 3,
  q: "You suspect a leak. What's your workflow to find and fix it?",
  options: [
    "Add random print statements and restart the app until memory stops growing",
    "Reproduce while watching the memory gauge → use Instruments' Leaks to find leaked objects → Memory Graph Debugger (or Allocations' generations) to trace the retain path → fix the cycle/ownership and verify with deinit",
    "Run unit tests with sanitizers disabled",
    "Reinstall the app to clear memory"
  ],
  answer: 1,
  explanation: "<p>A disciplined leak hunt:</p><ol><li><b>Reproduce</b>: navigate the suspect flow repeatedly; watch Xcode's memory gauge (or use <code>os_signpost</code>/metrics) — if it stair-steps, something's retained.</li><li><b>Leaks instrument</b>: records allocations and flags unreachable-but-alive objects, showing the creation stack.</li><li><b>Allocations instrument with generations</b>: mark generation, repeat the flow, mark again — objects surviving both marks that shouldn't are suspects.</li><li><b>Memory Graph Debugger</b> (runtime button): shows object graph with bold arrows = strong references; instantly reveals <code>self ↔ closure</code> cycles.</li><li><b>Fix & verify</b>: add <code>deinit { print(...) }</code> and confirm it fires after the fix.</li></ol><p>Complementary: the Address Sanitizer catches use-after-free, and the Malloc Stack logging (<code>MallocStackLogging</code>) traces allocation sites.</p>",
  interview: "<p>This is EPAM's practical-catch: name the <b>tools</b> in order (gauge → Leaks → generations → Memory Graph → deinit verification). Be ready for the follow-up “what have you actually caught with this?” — prepare one real leak story (closure cycle in a coordinator, timer not invalidated, observer token not removed) and how you fixed it.</p>"
},
{
  id: "mem-09", category: "memory", type: "open", difficulty: 3,
  q: "Explain how ARC works under the hood: where does the retain count live, and what do strong/weak/unowned cost?",
  explanation: "<p><b>Where the count lives</b> (ObjC runtime): the refcount is stored in the object's <b>isa pointer's spare bits</b> (non-pointer isa). When the count overflows those bits (or the object needs weak support), the runtime allocates a <b>side table</b> entry holding the real count and the weak-reference list.</p><p><b>Strong</b>: a plain increment/decrement of that counter — extremely cheap. The compiler also applies <b>return-value optimization</b> and can elide paired retain/release in optimized builds.</p><p><b>Weak</b>: needs atomic, thread-safe registration in the <b>weak side table</b> so the runtime can zero all weak refs at dealloc — noticeably more expensive than strong (registration + locking). That's why you don't sprinkle weak everywhere “just in case”.</p><p><b>Unowned</b>: cheapest of all — no refcount change, no side table; it's a raw pointer the compiler trusts (and traps on if misused, in Swift 5+ safe unowned).</p><p>On the Swift side: structs with only value members need no refcounting at all; <code>class</code> members each get their own retain/release; <code>Array</code>/<code>String</code> pay one retain per CoW buffer, not per element.</p>",
  interview: "<p>Only go this deep if asked — it's a level-3 signal. Keep it structured: (1) isa + side table, (2) cost ranking unowned &lt; strong &lt; weak, (3) rule of thumb “use weak where ownership is optional, unowned where lifetime is provable, strong everywhere else”. If they bring up thread safety, add: refcount updates are atomic; the danger is <i>data</i> races on object state, not the count itself.</p>"
},
{
  id: "mem-10", category: "memory", type: "open", difficulty: 2,
  q: "What is NSZombie and how does it help debug crashes? When do you use it vs Address Sanitizer?",
  explanation: "<p><b>Zombies</b> (enable via Edit Scheme → Diagnostics → Zombie Objects, or <code>NSZombieEnabled=YES</code>): instead of freeing deallocated objects, the runtime turns them into “zombies” that <b>record their type and deallocation time</b>. Any later message to a zombie logs “message sent to deallocated instance 0x… of class X” instead of crashing obscurely. It turns the #1 ObjC memory bug class — <b>over-released/use-after-free</b> — into a readable diagnosis.</p><p><b>Cost</b>: everything you touch leaks (zombies are never freed) — memory balloons, so use it only for short debug sessions, often on a simulator or with a focused repro.</p><p><b>Address Sanitizer (ASan)</b>: a compiler-instrumented checker that validates every memory access — catches use-after-free, heap/stack overflow, at a ~2–3x slowdown, and reports exact allocation/free stacks. More powerful for <i>finding</i> the bug; Zombies give a friendlier first signal for ObjC messaging.</p><p>Typical workflow: crash suspected from bad release → Zombies confirms “message sent to deallocated instance” → ASan (or Malloc Stack logging) pinpoints the free site.</p>",
  interview: "<p>Mention both tools and when each wins: “Zombies when an ObjC object is getting messages after death; ASan for general memory corruption; both only in debug — never ship with them on.” A war story (“a delegate was deallocated while a UITableViewDataSource kept sending it messages — Zombies named the class in five minutes”) sells it.</p>"
}
);
