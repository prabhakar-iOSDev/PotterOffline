window.QB = window.QB || [];

// ───────────────────────── CONCURRENCY & MULTITHREADING ─────────────────────────
window.QB.push(
{
  id: "conc-01", category: "concurrency", type: "mcq", difficulty: 1,
  q: "What is the difference between a serial and a concurrent queue, and between sync and async dispatch?",
  options: [
    "Serial = one task at a time in FIFO order; concurrent = many tasks at once. sync blocks the calling thread until the task finishes; async returns immediately and the task runs later",
    "Serial queues run only on the main thread; concurrent queues run only in the background",
    "sync is only for concurrent queues; async is only for serial queues",
    "There is no functional difference; they are legacy names for the same thing"
  ],
  answer: 0,
  explanation: "<p>Two orthogonal axes:</p><ul><li><b>Serial vs concurrent</b> (queue shape): a serial queue runs one block at a time, in FIFO order; a concurrent queue can run multiple blocks simultaneously (using a thread pool).</li><li><b>sync vs async</b> (dispatch style): <code>sync</code> blocks the calling thread until the block completes (used to protect shared state via a queue, or to force an ordering); <code>async</code> enqueues and returns immediately (used for background work).</li></ul><p>Classic pitfall: calling <code>sync</code> on the queue you're already running on = <b>deadlock</b> (the queue waits for the block, the block waits for the queue). The main queue is always serial, and all UI work belongs on it.</p>",
  interview: "<p>EPAM's concurrency questions start here — nail the 2×2 matrix and <b>volunteer the deadlock case</b> before they ask (“never sync onto a serial queue from within itself”). Concretize: “network → parse → <code>DispatchQueue.main.async { update UI }</code>” is the standard pattern; state why UI must be main-thread (UIKit's non-thread-safety by design + run loop integration).</p>"
},
{
  id: "conc-02", category: "concurrency", type: "mcq", difficulty: 2,
  q: "Compare the three threading APIs: NSThread, GCD, NSOperationQueue. When would you use each?",
  options: [
    "NSThread for everything because it gives the most control",
    "GCD for lightweight fire-and-forget work; NSOperation(Queue) when you need dependencies, cancellation, priorities, or max concurrency; NSThread only for rare cases needing direct thread management (e.g. long-lived threads, real-time audio)",
    "NSOperationQueue is deprecated; use only GCD",
    "GCD and NSOperation cannot be used together"
  ],
  answer: 1,
  explanation: "<p><b>NSThread</b>: manual thread object — you own lifecycle, run loop, autorelease pools. Rarely used in app code today; shows up in specialized domains (audio units, long-lived worker threads, some C library bridges).</p><p><b>GCD</b>: the workhorse. Lightweight C API over a thread pool; queues + QoS; no per-operation overhead worth mentioning. Use for the 95%: background fetches, image decoding, debouncing.</p><p><b>NSOperation(Queue)</b>: higher-level, built (now) on GCD. Adds <b>dependencies</b> (task B waits for task A), <b>cancellation</b> (cooperative via <code>isCancelled</code>), <code>maxConcurrentOperationCount</code>, priority, KVO on state, and easy subclassing (<code>Operation</code> is a class — good for reusing complex tasks like export pipelines).</p><p>Decision rule: need cancel/depend/monitor → Operation; simple async work → GCD; direct thread control → NSThread.</p>",
  interview: "<p>EPAM reports explicitly list “thread, GCD, operations” as an assessment section. Show the <b>decision rule</b> above and one real example per API: “image cache flush = GCD; upload queue with retry + cancel = Operations; <code>AVAudioEngine</code> real-time callbacks = its own thread.” Bonus: know that Operation supports async work via <code>isFinished/isExecuting</code> KVO or the newer <code>isAsynchronous</code> handling — and that cancellation is cooperative, you still must check it.</p>"
},
{
  id: "conc-03", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What are GCD Quality-of-Service (QoS) classes and why do they matter?",
  options: [
    "They're visual quality settings for image rendering",
    "Priorities attached to work: userInteractive > userInitiated > utility > background (plus default) — they set thread priority, affect CPU scheduling/energy, and are how GCD resolves priority inversion",
    "They control the number of threads a queue can spawn",
    "They're only available in Swift 6"
  ],
  answer: 1,
  explanation: "<p>QoS classes declare <b>how urgent/important</b> work is:</p><ul><li><b>userInteractive</b> — UI updates, animations, event handling (main thread).</li><li><b>userInitiated</b> — user-triggered work needing a quick answer (tapping “send”).</li><li><b>utility</b> — long work with progress (downloads, imports).</li><li><b>background</b> — invisible, energy-cheap (prefetch, cleanup).</li><li><b>default</b> — between userInitiated and utility; what <code>DispatchQueue.global()</code> gives you (prefer specifying).</li></ul><p>They influence thread priority, I/O priority, timer coalescing and CPU scheduling — directly affecting <b>battery</b>. Crucially, GCD <b>escalates</b> a lower-QoS task that's blocking higher-QoS work — this is Apple's <b>priority-inversion</b> mitigation on its platforms.</p>",
  interview: "<p>Link two concepts interviewers love: QoS and priority inversion (ask conc-04 right after). Say: “I tag work by user impact, not by guess — the OS then schedules and boosts correctly.” Mention you've used <code>DispatchWorkItem(qos:)</code> and <code>Task(priority:)</code> equivalents in Swift concurrency. If they ask what happens on the main thread — it runs at userInteractive, never block it.</p>"
},
{
  id: "conc-04", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What is priority inversion, and how does iOS solve it?",
  options: [
    "When a queue runs tasks in the wrong order because of a bug",
    "When a low-priority task holds a resource (e.g. a lock) that a high-priority task needs, so medium-priority tasks starve the high one — effectively inverting priorities. GCD/QoS escalation temporarily raises the low task's priority (priority inheritance) so it finishes and releases",
    "When the main thread is blocked by a synchronous network call",
    "When an app exceeds its memory limit and gets throttled"
  ],
  answer: 1,
  explanation: "<p>Classic scenario: H (high) waits for a lock held by L (low), while M (medium) tasks keep the CPU busy. L can't run → H starves behind work less important than itself. Priorities are effectively inverted.</p><p><b>Apple's fix</b>: QoS <b>escalation</b> — when H blocks on L's resource, GCD boosts L (and its queue) to H's QoS until it releases; H proceeds. This is priority inheritance implemented in the dispatch layer. (The same idea applies to pthread mutexes with priority inheritance protocol.)</p><p>Why it matters in practice: a “background” queue holding <code>NSLock</code> while the UI waits = jank. Correct QoS labels let the system self-heal.</p>",
  interview: "<p>Tell it as the three-actor story (H, M, L) — interviewers who ask this want the story, not a one-liner. Then connect to iOS: “I avoid hand-rolled locks across QoS levels; when I do lock, the platform escalates so the main thread isn't starved — and I choose <code>os_unfair_lock</code>/dispatch queues over naive spinlocks.” Senior bonus: mention that this is a real Mars Pathfinder-class bug, and Apple fixed it at the scheduler level.</p>"
},
{
  id: "conc-05", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What is a race condition, and what's the difference from a deadlock?",
  options: [
    "They are the same problem with different names",
    "Race condition: outcome depends on timing/interleaving of concurrent access to shared state — nondeterministic bugs, often crashes. Deadlock: two+ tasks each wait for a resource the other holds — permanent stall, deterministic once triggered",
    "A deadlock happens only in Objective-C; races only in Swift",
    "Races are caught by the compiler; deadlocks are not"
  ],
  answer: 1,
  explanation: "<p><b>Race condition</b>: two threads read/write shared state without synchronization; the result depends on interleaving. Symptoms: data corruption, <code>EXC_BAD_ACCESS</code>, “rare” crashes that vanish under the debugger. Example: two threads appending to the same <code>NSMutableArray</code> (or Swift array through an unsafe wrapper), or check-then-act on a dictionary.</p><p><b>Deadlock</b>: circular wait — A holds X and wants Y, B holds Y and wants X; both stall forever. On iOS the classics: <code>DispatchQueue.main.sync { }</code> from the main thread, or two <code>NSLock</code>s acquired in opposite order. Deterministic: once conditions align, it always hangs.</p><p>Related: <b>livelock</b> (tasks keep yielding to each other, no progress) and <b>starvation</b> (a task never gets scheduled).</p>",
  interview: "<p>Define both crisply, give one concrete iOS example of each (mutable array writes / main.sync on main), then say how you prevent them: “immutable value types + a serial queue or actor for mutable state; never hold two locks; always acquire in fixed order; never call sync onto your own serial queue.” EPAM interviewers score this answer on examples, not definitions.</p>"
},
{
  id: "conc-06", category: "concurrency", type: "mcq", difficulty: 2,
  q: "When should you use DispatchGroup vs DispatchSemaphore vs a barrier on a concurrent queue?",
  options: [
    "DispatchGroup: wait for a set of async tasks to finish then continue. DispatchSemaphore: limit concurrent access to a resource (e.g. max 3 parallel downloads). Barrier: on a concurrent queue, run a block exclusively — classic reader-writer lock",
    "All three are interchangeable",
    "Semaphores are for waiting on the main queue; groups only for background",
    "Barriers only work on serial queues"
  ],
  answer: 0,
  explanation: "<p><b>DispatchGroup</b> — aggregate: <code>group.enter()/leave()</code> around async work (or <code>queue.async(group:)</code>), then <code>group.notify(queue:)</code> to continue when all finished; <code>group.wait()</code> blocks synchronously (avoid on main). Classic: fire 3 parallel requests, combine results after all complete.</p><p><b>DispatchSemaphore</b> — throttle: <code>wait()/signal()</code> with a count; cap concurrent access (e.g. allow max 3 simultaneous network ops). Careful: <code>wait()</code> blocks the calling thread — never on main; prefer an OperationQueue's <code>maxConcurrentOperationCount</code> where possible.</p><p><b>Barrier</b> — exclusivity: on a <b>concurrent</b> custom queue, <code>async(flags: .barrier)</code> waits for all in-flight blocks, runs alone, then resumes concurrency — the textbook <b>reader-writer lock</b>: reads concurrently via normal async, writes via barrier. (Note: barriers don't work on global concurrent queues.)</p>",
  interview: "<p>Answer as “three tools, three problems”: coordination, throttling, exclusivity. Then land the reader-writer example with actual code shape:</p><pre><code class=\"language-swift\"><span class=\"kw\">private let</span> q = DispatchQueue(label: <span class=\"str\">\"cache\"</span>, attributes: .concurrent)\n<span class=\"kw\">func</span> get() -> Value? { q.sync { cache[key] } }      <span class=\"cm\">// many readers in parallel</span>\n<span class=\"kw\">func</span> set(_ v: Value) { q.async(flags: .barrier) { cache[key] = v } } <span class=\"cm\">// one writer at a time</span></code></pre><p>Being able to write this on the spot is a strong EPAM signal.</p>"
},
{
  id: "conc-07", category: "concurrency", type: "mcq", difficulty: 2,
  q: "Why must UI updates happen on the main thread? What happens if you update UIKit from a background thread?",
  options: [
    "Nothing — UIKit is fully thread-safe",
    "UIKit is not thread-safe and is tied to the main run loop; background mutations cause undefined behavior: race conditions, visual glitches, or crashes — often non-deterministically (sometimes it 'works', which is worse)",
    "Background updates are automatically queued to the main thread by iOS",
    "It only matters on devices older than iPhone X"
  ],
  answer: 1,
  explanation: "<p>UIKit is <b>not thread-safe by design</b> — thread-safety checks would make every UI call slower; instead Apple made the contract “touch UIKit only on the main thread,” which also matches the main run loop (touch events, drawing, animations).</p><p>Violating it gives <b>nondeterministic</b> results: sometimes fine, sometimes corrupted frames, sometimes crashes (<code>EXC_BAD_ACCESS</code>, “This application is modifying the autolayout engine from a background thread”). The nondeterminism is what makes these bugs horrible — they ship.</p><p>Tooling: Main Thread Checker (Xcode scheme option, enabled by default) flags violations at runtime; Swift 6/Strict Concurrency turns many into compile-time <code>@MainActor</code> errors.</p>",
  interview: "<p>State the contract, name the failure mode (“flaky — that's the worst part”), then show modern discipline: “all my view models are <code>@MainActor</code>-isolated so the compiler enforces it; legacy code gets <code>DispatchQueue.main.async</code> at the boundary.” Mention Main Thread Checker as the safety net in debug. This connects the old world (GCD) to the new (actors), which EPAM panels love.</p>"
},
{
  id: "conc-08", category: "concurrency", type: "mcq", difficulty: 2,
  q: "Which mechanism makes a mutable property safe for concurrent reads and writes on Apple platforms?",
  options: [
    "Marking it as `var` and hoping for the best",
    "Synchronization: a serial queue (or barrier pattern), a lock (os_unfair_lock/NSLock), an actor (isolation enforced at compile time), or atomic operations — never plain unsynchronized mutation",
    "Weak references make properties thread-safe automatically",
    "Static properties are always thread-safe"
  ],
  answer: 1,
  explanation: "<p>Thread-safety comes from <b>synchronizing access</b>, not from property keywords. Options ranked roughly by modern preference:</p><ul><li><b>Value semantics</b>: structs/enums passed by value need no locking — prefer when possible.</li><li><b>Actor</b>: compile-time isolation — safest, and Swift 6 flags violations; cross-actor calls are <code>await</code>ed.</li><li><b>Serial dispatch queue or barrier</b>: battle-tested, still dominant in legacy codebases.</li><li><b><code>os_unfair_lock</code></b> (successor to OSSpinLock): fast, for tiny critical sections — don't use recursive/priority-unsafe patterns with it.</li><li><b><code>NSLock</code>/<code>NSRecursiveLock</code></b>: pthread_mutex wrappers; recursive variant for re-entrant code.</li><li><b>Atomics</b>: <code>ManagedAtomic</code> (swift-atomics) for lock-free counters/flags; ObjC's <code>atomic</code> properties only guarantee get/set atomicity, <b>not</b> logical thread-safety (two atomic increments can still lose one).</li></ul>",
  interview: "<p>Land the key insight: “ObjC <code>atomic</code> ≠ safe — it only makes each get/set indivisible; compound operations like increment still race. For that you need real synchronization.” Then show your hierarchy (structs → actor → queue/lock) and one production example. This question separates seniors from everyone else.</p>"
},
{
  id: "conc-09", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What problem do async/await and structured concurrency solve that GCD doesn't?",
  options: [
    "They make code run faster on the CPU",
    "They eliminate callback pyramids: linear readable code, automatic error propagation with throws, compiler-checked data-race safety (Sendable/actors), scoped task lifetimes with cancellation, and no more 'forgot to hop back to main' bugs via @MainActor",
    "They replace all threads with a single background process",
    "They're only syntax sugar for DispatchQueue.async with no new guarantees"
  ],
  answer: 1,
  explanation: "<p>GCD is a <b>dispatch API</b> — it executes blocks; <i>you</i> are responsible for correctness: completion handlers nest (“pyramid of doom”), errors need manual propagation, cancellation is ad-hoc, data races compile fine, and forgetting <code>main.async</code> is a runtime bug.</p><p>Swift concurrency (5.5+) is a <b>language-level model</b>:</p><ul><li><code>await</code> reads top-to-bottom; <code>throws</code> works across suspensions.</li><li><b>Structured concurrency</b>: child tasks are scoped to parents — parent can't finish before children; cancellation propagates automatically.</li><li><b>Actors</b> isolate mutable state; <b>Sendable</b> makes crossing tasks compiler-checked (Swift 6 = errors).</li><li><code>@MainActor</code> moves “update UI on main” into the type system.</li></ul><p>Under the hood it's still a cooperative thread pool (the global concurrent executor), not magic — but the compiler now verifies the things GCD left to discipline.</p>",
  interview: "<p>EPAM candidates report being asked about “structured concurrency and actors” — and one review even criticized EPAM for <i>not</i> asking enough of it. Be the candidate who knows both: “GCD is my execution layer; async/await is my correctness layer. I migrate at the boundary — wrapping callback APIs with <code>withCheckedThrowingContinuation</code> — not by rewriting everything.”</p>"
},
{
  id: "conc-10", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What is an actor? How does it differ from a class?",
  options: [
    "An actor is a struct that runs on the main thread",
    "A reference type like a class, but its mutable state is isolated — external access must be awaited; it serializes access to its state, preventing data races. Classes have no such protection",
    "An actor is a GCD queue with different syntax",
    "Actors can't have methods"
  ],
  answer: 1,
  explanation: "<p><b>Actor</b> = reference type + <b>isolation</b>: only the actor itself (or code it delegates to) can touch its stored state. From outside, every cross-actor call is <code>async</code> — you must <code>await</code> it, and the runtime serializes access (conceptually a serial queue per actor, executed on the cooperative pool, not a dedicated thread).</p><p>Consequences vs classes:</p><ul><li>No data races on actor state — compiler-enforced (Swift 6 makes violations errors).</li><li><code>await</code> boundaries mean <b>actor reentrancy</b>: while an actor method is suspended at an <code>await</code>, other tasks may interleave — your state may have changed when execution resumes (design for it; don't assume atomic multi-step sequences).</li><li>Actors are implicitly <code>Sendable</code>; classes are not.</li><li>Properties are not directly observable from outside (can't bind to them like class properties; access via async getters).</li></ul>",
  interview: "<p>EPAM-review gold: one candidate complained EPAM's questions were dated because they didn't cover actors — so if you explain actors + reentrancy you instantly differentiate. Give the canonical example: <code>actor ImageCache { private var store…; func image(for:) async }</code>, and name the reentrancy caveat (“between my two awaits, another task may have mutated the cache”).</p>"
},
{
  id: "conc-11", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What is the Sendable protocol, and what happens to a non-Sendable type passed across a concurrency boundary?",
  options: [
    "Sendable is a marker for types that can be safely transferred between concurrency domains (tasks/actors) without data races — value types of Sendable members are automatically Sendable; classes are not unless final+immutable or explicitly marked @unchecked. Swift 5 emits warnings, Swift 6 makes it a hard error",
    "Sendable is required for all Swift types since Swift 5.5",
    "Sendable is only for Objective-C interop",
    "Non-Sendable types are automatically copied when crossing threads"
  ],
  answer: 0,
  explanation: "<p><b>Sendable</b> = “safe to pass across task/actor boundaries.” The compiler checks it:</p><ul><li>Structs/enums of Sendable members are <b>automatically</b> Sendable; most stdlib value types are.</li><li>Classes: only <code>final</code> with immutable (<code>let</code>) Sendable properties — or internal locking with <code>@unchecked Sendable</code> (you promise safety manually; e.g. a thread-safe cache class).</li><li>Actors are automatically Sendable; closures/functions can be <code>@Sendable</code> (with capture restrictions).</li></ul><p>In Swift 5 mode the compiler <b>warns</b> (minimal concurrency checking); Swift 6 language mode (or strict checking) makes it an <b>error</b>. This is the “data-race safety by default” migration Apple is pushing.</p>",
  interview: "<p>Tie it to migration reality: “most of our codebase is Swift 5 — I enable strict concurrency per-module, fix the warnings bottom-up, and only use <code>@unchecked Sendable</code> when I can prove the lock discipline.” Explain why mutable classes fail Sendable (shared reference = shared mutation = race). This shows you've actually done a Swift 6 prep migration, which is exactly what modern EPAM clients ask about.</p>"
},
{
  id: "conc-12", category: "concurrency", type: "mcq", difficulty: 2,
  q: "What does @MainActor guarantee, and what are its costs/mistakes to avoid?",
  options: [
    "It makes the app run faster by using all cores",
    "It isolates code to the main thread/actor — UI updates become compiler-enforced; mistakes: over-isolating whole types onto MainActor (serializing work that could be concurrent), blocking main with await of slow work, and needing MainActor.assumeIsolated / hopping carefully in Swift 6",
    "It deprecates DispatchQueue.main",
    "It runs code on a background thread named 'main'"
  ],
  answer: 1,
  explanation: "<p><code>@MainActor</code> is a <b>global actor</b> for the main thread. Annotating a type/function/property means all access happens on main — the compiler checks calls from non-isolated code require <code>await MainActor.run { }</code> or an async context. UI types (view models, UIKit delegates) get this by default in Swift 6 SDK overlays.</p><p><b>Common mistakes:</b></p><ul><li>Marking an entire networking model <code>@MainActor</code> — then even parsing runs on main and <code>await</code> calls hop needlessly; isolate <i>boundaries</i> (the view model), not the data layer.</li><li>“Async doesn't mean background” — <code>await</code> on a <code>@MainActor</code> function may still run on main; if the work is heavy it janks the UI.</li><li>Blocking main inside MainActor with <code>sync</code>/semaphores — deadlocks/hangs.</li><li>In Swift 6, callback-based APIs (delegates from background SDKs) need <code>MainActor.assumeIsolated</code> or a hop — a real migration gotcha.</li></ul>",
  interview: "<p>Show the nuance: “MainActor moves a <i>runtime convention</i> into the <i>type system</i> — my UIView/ViewModel code now fails to compile if a background task touches it. But isolation is a budget: I annotate the UI layer, not my parser, and I never assume await = off-main.” This is exactly the depth a Senior+ panel at EPAM checks for.</p>"
},
{
  id: "conc-13", category: "concurrency", type: "mcq", difficulty: 2,
  q: "How do you bridge a completion-handler API into async/await, and when do you use the checked vs unsafe continuation?",
  options: [
    "You can't — callback APIs are incompatible with async/await",
    "Wrap it in withCheckedThrowingContinuation and resume once (resume(returning:)/resume(throwing:)). Checked = runtime validation that you resume exactly once and on the right path; unsafe = skips validation for performance-sensitive hot paths where you've proven correctness",
    "Use DispatchQueue.main.async inside the callback",
    "Convert callbacks with @escaping alone"
  ],
  answer: 1,
  explanation: "<p>Every callback API can become an async function via a <b>continuation</b>:</p><pre><code class=\"language-swift\"><span class=\"kw\">func</span> fetchUser(id: Int) <span class=\"kw\">async throws</span> -> User {\n    <span class=\"kw\">try await</span> <span class=\"kw\">withCheckedThrowingContinuation</span> { cont <span class=\"kw\">in</span>\n        legacyAPI.fetch(id) { user, error <span class=\"kw\">in</span>\n            <span class=\"kw\">if let</span> user { cont.resume(returning: user) }\n            <span class=\"kw\">else</span> { cont.resume(throwing: error ?? APIError.unknown) }\n        }\n    }\n}</code></pre><p>Rules: resume <b>exactly once</b>, on <b>every</b> path (including error/timeout). <b>Checked</b> continuations add runtime checks (they trap in debug if you mis-resume or leak); <b>unsafe</b> variants (<code>withUnsafeContinuation</code>) skip the bookkeeping for hot paths — use only when profiling proves the need and correctness is proven.</p>",
  interview: "<p>Walk through the pattern and stress the “exactly once, on all paths” rule — leaking a continuation hangs the caller forever, double-resuming crashes. Mention real cases: wrapping <code>CNContactStore</code>, old <code>Alamofire</code> calls, C callbacks. Bonus: for delegate-based APIs, Apple's <code>AsyncStream</code> is the modern bridge — offer that if they ask “what about a stream of events?”</p>"
},
{
  id: "conc-14", category: "concurrency", type: "open", difficulty: 3,
  q: "Open question (EPAM-style): “Explain how multithreading really works — from the OS up to iOS APIs.”",
  explanation: "<p>Structure it in layers:</p><ul><li><b>OS level</b>: processes vs threads; threads share the process address space but have their own stacks. The kernel schedules threads on CPU cores — time-slicing gives the illusion of parallelism on few cores (concurrency ≠ parallelism). Context switches cost: register saves, cache/TLB misses.</li><li><b>Darwin/iOS level</b>: everything sits on POSIX <b>pthreads</b> over Mach threads. iOS adds <b>run loops</b>: each thread can run a loop that services timers, sources, and UI events — the main thread's run loop is what makes UIKit tick.</li><li><b>API level</b>: NSThread (raw wrapper) → <b>GCD</b> (queues + QoS + thread pool managed by libdispatch; work items, groups, barriers) → <b>NSOperationQueue</b> (dependencies/cancellation) → <b>Swift concurrency</b> (tasks on a cooperative pool, actors for isolation, async/await for suspension points — threads block, tasks suspend).</li><li><b>The dangers</b>: races, deadlocks, priority inversion, non-reentrant APIs (UIKit), and <b>energy cost</b> — unmanaged threading is a battery killer; that's why the OS wants to schedule, not you.</li></ul>",
  interview: "<p>Interviewers ask this to see whether you know <i>why</i> APIs exist, not just syntax. Keep each layer to 2–3 sentences and end with the practical takeaway: “iOS pushes me toward managed concurrency — queues, then tasks — because the OS can optimize energy and scheduling better than hand-rolled threads.” If asked to explain it “to a junior,” use the kitchen/chef analogy: more cooks (threads) don't help if they fight over one stove (shared state).</p>"
},
{
  id: "conc-15", category: "concurrency", type: "open", difficulty: 3,
  q: "Walk me through designing a thread-safe, cache-friendly image downloader/cache for a feed (classic senior design question).",
  explanation: "<p>A strong design beats these beats in order:</p><ul><li><b>Isolation</b>: a single <code>actor ImageCache</code> (or serial queue + NSCache) owning a <code>[URL: Entry]</code> store; all mutations flow through it — no locks scattered around. Memory: <code>NSCache</code> (auto-evicts under pressure, thread-safe) keyed by URL; disk: files in Caches dir with a size cap (e.g. LRU by file attributes), names hashed (SHA256 of URL).</li><li><b>Deduplication & in-flight tracking</b>: one download per URL — a dictionary of <code>[URL: Task<UIImage, Error>]</code> (or AsyncStream) so 50 cells scrolling past the same avatar start one request, all others await the same task.</li><li><b>Backpressure & priority</b>: cap concurrent downloads (OperationQueue maxConcurrent or a semaphore, or URLSession's HTTPMaximumConnectionsPerHost); cancel/prefetch sensibly — <code>UICollectionViewDataSourcePrefetching</code> for lookahead, cancel tasks for cells scrolled away (<code>prefetch</code> cancellation).</li><li><b>Threading</b>: decode/resize images <b>off main</b> (downsampling with ImageIO to thumbnail size — the classic memory win: decoding a 12MP photo at full size is ~48 MB), hop to <code>@MainActor</code> only to set the cell's image; re-check the cell still wants this URL (reuse races).</li><li><b>Failure & policy</b>: retry with backoff for transient errors, ETag/304 revalidation, and a staleness policy for offline.</li></ul>",
  interview: "<p>EPAM senior rounds (and client rounds) love this because it touches concurrency, memory, networking and UIKit at once. Talk through it as “requirements → isolation → dedup → backpressure → decode costs.” Mention real tools: NSCache, URLSession, prefetching API, ImageIO downsampling. If you've used Kingfisher/SDWebImage/Nuke, say what you'd still hand-roll and why.</p>"
},
{
  id: "conc-16", category: "concurrency", type: "open", difficulty: 2,
  q: "What is a deadlock in GCD, and how do you debug a hang in production?",
  explanation: "<p><b>Cause</b>: calling <code>DispatchQueue.sync</code> on the queue you're currently executing (most famously <code>DispatchQueue.main.sync { }</code> on the main thread — main waits for the block, the block waits for main). Also: two queues doing <code>sync</code> into each other, or a semaphore/group wait on main with no signal coming. Threads <b>block</b> — unlike task suspension, which yields cooperatively.</p><p><b>Debugging a production hang</b>:</p><ul><li>Repro first: device log + user steps; check if it's tied to a specific screen/action.</li><li><b>Main Thread Watchdog</b>: iOS kills apps whose main thread is unresponsive (>~20s); the crash report will show a stack with all threads — find the main thread's top frame and the mutex/semaphore it's blocked on.</li><li><b>Sample/spindump</b>: Xcode's “Pause/CPU profiler” on a hung app shows where every thread is stuck; look for <code>_dispatch_sync_f_slow</code>, <code>semaphore_wait_trap</code>, <code>os_unfair_lock</code> frames.</li><li>Audit the obvious: <code>.sync</code> calls, semaphore/group waits on main, nested locks acquired in different orders.</li><li>Prevention: never <code>sync</code> to a serial queue from itself; replace waits with async continuations; keep lock order consistent; watchdog via <code>os_signpost</code> + MetricKit hangs diagnostics (<code>MXHangDiagnostic</code>).</li></ul>",
  interview: "<p>Name the exact frame patterns you'd look for (<code>_dispatch_sync_f_slow</code>, <code>semaphore_wait_trap</code>) — that's the level of detail that convinces a panel you've debugged real hangs. End with prevention rules, and mention MetricKit/MXHangDiagnostic for production telemetry. EPAM interviewers often follow with “have you fixed one?” — have a story ready.</p>"
}
);
