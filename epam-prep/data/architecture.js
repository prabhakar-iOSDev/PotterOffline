window.QB = window.QB || [];

// ───────────────────────── ARCHITECTURE & TESTING ─────────────────────────
window.QB.push(
{
  id: "arch-01", category: "architecture", type: "mcq", difficulty: 1,
  q: "EPAM asked: “Which architecture do you prefer — MVC, MVVM, VIPER?” — what's the strongest answer?",
  options: [
    "MVC, because Apple says so",
    "A comparison with a reasoned pick: MVC is Apple's default but concentrates logic in controllers ('Massive VC'); MVVM moves state/presentation logic into a testable view model bound to the view — my default for medium screens; VIPER splits further (View/Interactor/Presenter/Entity/Router) for large teams/features with heavy test coverage needs — at the cost of boilerplate",
    "VIPER everywhere, always",
    "Architectures don't matter; put everything in the controller"
  ],
  answer: 1,
  explanation: "<p><b>MVC</b>: Apple's baseline. Model (data), View (UI), Controller (mediator). Reality: controllers absorb everything — networking, formatting, navigation — hence “Massive View Controller”. Fine for small screens; scale poorly.</p><p><b>MVVM</b>: Model, View, ViewModel. VM exposes display-ready state and intents; the view binds (closures, Combine, SwiftUI). Unit-testable without UIKit; the industry default for iOS mid-to-large apps.</p><p><b>VIPER</b>: five strict roles — View (dumb UI), Interactor (business rules), Presenter (UI logic/formatting), Entity (models), Router (navigation). Maximum separation & testability, heavy ceremony; fits big teams where each layer is owned/tested independently (EPAM's own JDs mention VIPER — enterprise clients love it).</p><p>The senior answer = tradeoffs + context: screen complexity, team size, test strategy, client standards — not dogma.</p>",
  interview: "<p>EPAM reviews literally list “architecture preferences (MVC, VIPER, MVVM)” as an asked question. Use the structure: “MVVM is my default because it balances testability with velocity; I've shipped VIPER where the client's quality gates required per-layer testing; I still write MVC-shaped code inside SwiftUI with @Observable.” A concrete story of migrating a Massive VC → MVVM (and the test coverage that followed) seals it.</p>"
},
{
  id: "arch-02", category: "architecture", type: "mcq", difficulty: 2,
  q: "How would you implement SOLID in Swift? Give the iOS-flavored definitions.",
  options: [
    "SOLID is Java-only and doesn't apply to Swift",
    "S: one reason to change (split massive VCs). O: extend via protocols/extensions instead of editing classes. L: subclass must be substitutable for base. I: small client-specific protocols. D: depend on protocol abstractions, not concrete types — inject them",
    "SOLID means 'Strict, Ordered, Layered, Isolated, Declarative'",
    "Swift structs automatically enforce all five principles"
  ],
  answer: 1,
  explanation: "<p>Swift-flavored SOLID:</p><ul><li><b>Single Responsibility</b> — a type has one reason to change: a VC that fetches <i>and</i> formats <i>and</i> navigates violates it. Fix: extract services + view model.</li><li><b>Open/Closed</b> — open for extension, closed for modification: add new payment methods via new conforming types + protocol extensions, not by editing a giant switch.</li><li><b>Liskov Substitution</b> — subclasses/protocol conformers must honor the base contract (e.g. a <code>Square: Rectangle</code> whose setter breaks invariants is an LSP violation; same for a protocol conformance that crashes on some inputs).</li><li><b>Interface Segregation</b> — many small protocols (<code>Loadable</code>, <code>Refreshable</code>) instead of one god-protocol — conformers don't implement what they don't need.</li><li><b>Dependency Inversion</b> — depend on abstractions: <code>init(api: APIServing)</code> not <code>init(api: APIClient)</code> — the gateway to DI + mocking.</li></ul>",
  interview: "<p>EPAM (all levels, all stacks) asks SOLID constantly — reported for Lead SWE, Senior SWE, and iOS panels. Don't just recite; give the iOS example per letter, then name one real place in your app where you applied D or O. Interviewers often ask “which is your favorite?” — pick one and defend with a production story (D is the safest, most demonstrable choice).</p>"
},
{
  id: "arch-03", category: "architecture", type: "mcq", difficulty: 2,
  q: "What is Dependency Injection, and why does it matter for testing iOS code?",
  options: [
    "A way to make objects load faster",
    "Passing dependencies from outside (initializer/property/method) instead of constructing them inside. The object depends on a protocol, and tests substitute mocks/fakes — no global singletons or hidden state, so units become isolated and testable",
    "A framework you must install via CocoaPods",
    "Making all properties optional so they can be replaced"
  ],
  answer: 1,
  explanation: "<p>DI = dependencies arrive from the outside:</p><pre><code class=\"language-swift\"><span class=\"kw\">final class</span> FeedViewModel {\n    <span class=\"kw\">init</span>(api: APIServing, scheduler: Scheduling = .live) { ... }\n}</code></pre><p>Three flavors: <b>initializer</b> (preferred — impossible to construct invalid state), <b>property</b> (storyboard/legacy compromise), <b>method</b> (per-call dependencies).</p><p>Why it matters: without DI, a class constructs its own collaborators — tests must spin up real network/db, and behavior can't be isolated or controlled. With protocol-based DI, tests inject <b>mocks/stubs/fakes</b> (deterministic responses, recorded calls, forced errors) and verify the unit in milliseconds. Bonus: DI makes your code's dependencies <i>visible</i> — a constructor with 9 parameters is an honest warning sign.</p>",
  interview: "<p>Connect the three dots EPAM wants: protocols (seams) → DI (wiring) → unit tests (payoff). Give a mini-example: “<code>LoginViewModel(service: AuthServing)</code> — the real app injects the live client, the test injects a fake returning a forced failure, and I assert the error path without a network.” If they ask about containers (Swinject/Resolver), say you prefer manual wiring for type-safety and debuggability, containers only when the graph gets large.</p>"
},
{
  id: "arch-04", category: "architecture", type: "mcq", difficulty: 2,
  q: "Which design patterns do you actually use in iOS, and where?",
  options: [
    "Design patterns are theoretical; iOS doesn't use them",
    "Delegate (UITableView, communication back), Observer (NotificationCenter, Combine, KVO), Singleton (URLSession.shared, but injected), Factory (cell/VC creation, abstract factory for themes), Strategy (interchangeable algorithms), Adapter/Facade (wrapping SDKs), Coordinator (navigation), Memento (undo), Decorator (extensions/middleware chains)",
    "Only Singleton and Delegate exist in iOS",
    "MVVM replaces all design patterns"
  ],
  answer: 1,
  explanation: "<p>UIKit is <i>built</i> on patterns, so answer with framework examples + your own usage:</p><ul><li><b>Delegate</b>: UITableViewDataSource/Delegate; your own “event back to parent” protocol.</li><li><b>Observer</b>: NotificationCenter, Combine publishers, KVO, SwiftUI's state observation.</li><li><b>Singleton</b>: <code>URLSession.shared</code>, <code>UserDefaults.standard</code> — but wrap behind protocols and inject (global mutable state is a test nightmare).</li><li><b>Factory / Abstract Factory</b>: creating VCs/cells; swapping impls by environment (mock vs live, themes).</li><li><b>Strategy</b>: swappable sorting/search algorithms; payment providers behind one protocol.</li><li><b>Adapter / Facade</b>: isolating third-party SDKs (analytics, maps) behind your own interface — swap vendors without touching call sites.</li><li><b>Coordinator</b>: navigation flow objects — decouples “where next” from VCs.</li></ul>",
  interview: "<p>EPAM lists GoF patterns among assessed topics. Answer as “pattern → where UIKit already uses it → where I used it in production.” The killer example: “I wrapped our analytics SDK behind an <code>AnalyticsServing</code> facade — when the client swapped vendors, we changed one file, not forty.” Shows patterns as engineering judgment, not flashcards.</p>"
},
{
  id: "arch-05", category: "architecture", type: "mcq", difficulty: 2,
  q: "How do you build a testable networking layer?",
  options: [
    "Test the real server with production credentials",
    "Protocol-first design: APIClient conforms to an APIServing protocol; response parsing via Codable models; inject URLSession with URLProtocol-mocking (or a stub transport) so tests fake HTTP at the transport layer; endpoints as typed, immutable request descriptors",
    "Wrap everything in a singleton and use UI tests only",
    "Networking can't be unit tested"
  ],
  answer: 1,
  explanation: "<p>The standard, interview-proof design:</p><ul><li><b>Typed endpoints</b>: <code>struct FeedRequest: APIRequest</code> describing path/method/params + associated <code>Response: Decodable</code> — the client just executes.</li><li><b>Protocol seam</b>: <code>protocol APIServing { func send<T: Decodable>(_ req: T) async throws -> T.Response }</code> — view models depend on the protocol.</li><li><b>Transport mocking</b>: inject <code>URLSession</code> configured with <code>URLProtocol</code> stubs (classic <code>MockURLProtocol</code>: intercept, return canned JSON/errors, assert request shape) — tests the real client + parsing + error mapping with zero network. <code>URLProtocol</code> registration is per-session — no global state.</li><li><b>Error taxonomy</b>: map transport/HTTP/decoding into domain errors (<code>APIError.timeout/.unauthorized/.decoding</code>) so UI logic is testable against semantics, not status codes.</li><li>Async tests: <code>func test() async throws</code> in XCTest — no expectations gymnastics.</li></ul>",
  interview: "<p>EPAM's refactoring/design probes always include “how would you test this?” — this answer pre-empts it. Know <code>URLProtocol</code> mocking by name; it's the standard trick and signals hands-on testing experience. Optional depth: OHHTTPStubs/Mocker as third-party helpers, and contract/pact testing against a backend spec in enterprise clients.</p>"
},
{
  id: "arch-06", category: "architecture", type: "mcq", difficulty: 2,
  q: "What should good unit tests look like, and what do you actually cover?",
  options: [
    "Tests that hit the network and database to be 'real'",
    "FIRST: Fast, Independent, Repeatable, Self-validating, Timely. Isolated units with injected fakes; given/when/then structure; assert behavior, not implementation; cover business logic, parsing/error mapping, edge cases — not UIKit wiring (that's UI tests' job)",
    "One test per class, testing the happy path",
    "Tests are optional if QA exists"
  ],
  answer: 1,
  explanation: "<p><b>FIRST principles</b>: Fast (no network/db — inject fakes), Independent (no order dependence), Repeatable (deterministic — no wall-clock/random), Self-validating (assertions, no manual checking), Timely (written with the code — TDD where it pays).</p><p><b>Structure</b>: Given/When/Then naming (<code>testLoad_givenServerError_emitsFailedState</code>); one behavior per test.</p><p><b>What to cover</b>: view models (state transitions for all paths), Codable parsing (including malformed JSON), error mapping, business rules, date/currency formatting, algorithms. What not to unit-test: <code>viewDidLoad</code> mechanics, Auto Layout, animations — use snapshot tests or XCUITest for UI regressions instead.</p><p><b>Toolbox</b>: XCTest; <code>async</code> tests; fakes vs mocks (fakes = state, mocks = expectations); Quick/Nimble for BDD flavor; Swift Testing (modern, parameterized) if the codebase moved.</p>",
  interview: "<p>EPAM's technical rounds reportedly include “automated unit testing” topics, and their lead-level rounds ask “make this code testable.” Quote FIRST, then give your real coverage philosophy with an example test name. The credibility line: “I don't chase 100% coverage — I cover behavior that encodes decisions, and I measure coverage on <i>new</i> code in CI gates.”</p>"
},
{
  id: "arch-07", category: "architecture", type: "mcq", difficulty: 2,
  q: "What's the difference between a mock and a stub? Why do fakes win in Swift?",
  options: [
    "They are identical concepts",
    "Stub: returns canned responses. Mock: also records/verifies interactions (expectations). Fakes: working in-memory implementations (an in-memory DB/repo). Swift favors fakes + simple spies over heavy mocking frameworks — less brittle, protocol-friendly",
    "Mocks are only for UI tests",
    "Fakes require a mocking framework like Swinject"
  ],
  answer: 1,
  explanation: "<p>Test doubles, in order of capability:</p><ul><li><b>Stub</b> — hard-coded responses (“always return this user”).</li><li><b>Spy</b> — records what was called for assertions (“was save called once with X?”).</li><li><b>Mock</b> — pre-programmed expectations + verification (the full Mockito model).</li><li><b>Fake</b> — a real, simplified implementation: <code>InMemoryUserRepository</code> with a dictionary; behaves like the real thing, no per-test scripting.</li></ul><p>Swift's protocol-oriented style makes <b>fakes natural</b>: conform to the same protocol with a working in-memory version. Tests then assert <b>state</b> (“after load, users == …”) rather than <b>interactions</b> (“was fetch called exactly once?”). Interaction-based mocks couple tests to implementation and break on refactors; state-based fakes survive them. Use spies only where the observable effect <i>is</i> the call (analytics, logging).</p>",
  interview: "<p>Say it crisply: “I default to fakes — an in-memory repo behind the same protocol — and assert outcomes, not call counts; mocks only for side-effect-only collaborators like analytics.” This is the testing philosophy answer that impresses panels beyond vocabulary. Add the Swift-flavor note: no reflection-based mocking needed — protocols make hand-rolled doubles trivial.</p>"
},
{
  id: "arch-08", category: "architecture", type: "mcq", difficulty: 3,
  q: "What does Clean Architecture (Uncle Bob) look like in an iOS app?",
  options: [
    "A folder structure with names like 'Clean'",
    "Layers with dependencies pointing inward: Entities (business models) ← Use Cases/Interactors (rules) ← Interface Adapters (view models, presenters, repositories' protocols) ← Frameworks (UIKit, Core Data, network). Inner layers know nothing about outer layers; UI and DB are pluggable details",
    "Putting all code in extensions",
    "Using storyboards without segues"
  ],
  answer: 1,
  explanation: "<p>Clean Architecture = <b>dependency rule</b>: source code dependencies point only <b>inward</b>; outer layers are details.</p><ul><li><b>Entities</b>: pure business models — no UIKit, no Core Data imports.</li><li><b>Use Cases / Interactors</b>: application-specific rules (“place order validates inventory, then persists”). Depend on repository <b>protocols</b>, not concrete stores.</li><li><b>Interface Adapters</b>: view models formatting entities for UI; concrete repositories (Core Data/API) implementing protocols.</li><li><b>Frameworks & Drivers</b>: UIKit views, SwiftUI, Core Data stack, URLSession — the outermost shell.</li></ul><p>Practical iOS translation: View (SwiftUI/UIKit) → ViewModel → UseCase → Repository protocol → CoreData/API impls. Testability: use cases are pure Swift — test with fakes, zero UI. Costs: more files/ceremony; don't apply full Clean to a settings screen — scale layers to feature complexity (Clean-ish core + MVVM UI is a pragmatic middle).</p>",
  interview: "<p>Draw the onion: circles with arrows inward, then map iOS concrete classes onto each ring. The senior nuance to state: “I apply it proportionally — the domain core stays clean; simple screens don't earn five layers.” EPAM clients (banks, airlines) often mandate Clean/VIPER-style separation, so this answer also signals client-round readiness.</p>"
},
{
  id: "arch-09", category: "architecture", type: "open", difficulty: 3,
  q: "EPAM round staple: “Find the problems in this code and refactor it.” What do you look for, in order? (code-review checklist)",
  explanation: "<p>Narrate your scan order — interviewers score what you <i>notice</i>:</p><ol><li><b>Correctness</b>: force unwraps (<code>!</code>), <code>try!</code>/<code>as!</code>, index-out-of-bounds potential, off-by-ones, optional misuse, integer/float traps, inverted conditions. These are bugs — say them first.</li><li><b>Memory</b>: escaping closures capturing self strongly (missing <code>[weak self]</code>), strong delegates, timers/observers never invalidated, caches without eviction.</li><li><b>Concurrency</b>: UI touched off main, shared mutable state unsynchronized, <code>sync</code> on main, blocking calls on main thread.</li><li><b>Design</b>: SRP violations (god object), missing protocol seams (untestable), duplicated logic, magic numbers/strings, deep nesting, no error handling.</li><li><b>Style/maintainability</b>: naming, file organization, dead code, TODO sprawl, inconsistent patterns.</li><li><b>Then refactor</b>: smallest behavior-preserving steps first, tests before/after, one concern per commit. Propose the target shape (MVVM + service + DI) but don't rewrite everything at once.</li></ol>",
  interview: "<p>EPAM's technical round is described as “find problems in a presented code sample and try to refactor it.” Practice out loud on real code beforehand — a systematic, prioritized scan (bugs → memory → threading → design → style) sounds senior; random nitpicking doesn't. If they push “and now fix it,” fix the bug + add the test, and explain why you'd defer the big restructure.</p>"
},
{
  id: "arch-10", category: "architecture", type: "open", difficulty: 2,
  q: "How do you structure a large iOS app so 20+ developers can work without conflicts? (architecture at scale)",
  explanation: "<p>Cover three levels:</p><ul><li><b>Module boundaries</b>: split into framework targets/packages by feature (ProfileKit, PaymentsKit) and by layer (Networking, DesignSystem, Analytics). Explicit dependency graph — features depend on shared kits, never sideways between features. Build times drop, ownership is clear, and Swift access control (<code>public/internal</code>) enforces the API surface.</li><li><b>Patterns & conventions</b>: one architecture per layer, agreed in ADRs — MVVM(+Coordinator) for UI, Clean-ish core for domain, repository pattern for data. Code style + SwiftLint/SwiftFormat enforced in CI; feature flags for in-progress work; DI container/assembler wiring at composition roots.</li><li><b>Process</b>: trunk-based or short-lived branches + small PRs (reviewable in &lt;30 min), CODEOWNERS per module, required reviewers, CI gates (build, unit tests, snapshot/UI smoke, coverage on new code), semantic versioning for internal kits.</li></ul>",
  interview: "<p>This is the EPAM consulting-answer: they staff big distributed teams, and client rounds probe exactly this. Emphasize <b>interfaces and boundaries over heroics</b>: “conflicts vanish when teams own modules with explicit APIs, not shared files.” If you've done package decomposition (SPM) or feature-flag rollout, tell that story concretely with numbers (build time, conflict reduction).</p>"
}
);
