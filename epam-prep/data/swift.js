window.QB = window.QB || [];

// ───────────────────────── SWIFT LANGUAGE ─────────────────────────
window.QB.push(
{
  id: "swift-01", category: "swift", type: "mcq", difficulty: 1,
  q: "What is the fundamental difference between a value type (struct/enum) and a reference type (class) in Swift?",
  options: [
    "Value types are stored on the stack, reference types always on the heap",
    "Value types are copied on assignment, so each variable holds an independent copy; reference types share one underlying instance through references",
    "Reference types are faster than value types because they are never copied",
    "Value types can't have methods; only classes can have methods"
  ],
  answer: 1,
  explanation: "<p>In Swift, <b>value types</b> (struct, enum, tuple) use <b>copy semantics</b>: assigning a variable or passing it to a function copies the value, so mutations don't affect other copies. <b>Reference types</b> (class, closure, actor) use <b>shared semantics</b>: multiple references point to the same instance, and mutation through one is visible through all.</p><p>“Stored on the stack vs heap” is a common over-simplification and not the language-level guarantee — a struct that contains a reference type (or is boxed into an existential) touches the heap. The <i>semantics</i> are what matter: value = copy, reference = shared identity.</p>",
  interview: "<p><b>How to answer it live:</b> define the semantics first (copy vs shared), then give the practical consequences: structs avoid unintended shared mutation and are thread-safe to pass around; classes give identity and are needed for ARC-managed shared state (delegates, UIKit view hierarchies). Mention <code>===</code> identity check only exists for classes, and that arrays of structs vs arrays of classes behave very differently. If they probe deeper, add that heap/stack placement is an implementation detail, not the definition — and that Swift's optimizations (CoW) blur the performance story.</p>"
},
{
  id: "swift-02", category: "swift", type: "mcq", difficulty: 1,
  q: "EPAM favorite: which of these describes Swift's Copy-on-Write (CoW) behavior for Array, Dictionary and String?",
  options: [
    "Every mutation reallocates and copies the entire buffer immediately",
    "The compiler forbids mutating structs that contain reference types",
    "Collections share one underlying heap buffer between copies; a new buffer is allocated only when one copy mutates, so copies are cheap until a write happens",
    "CoW only applies to classes that conform to NSCopying"
  ],
  answer: 2,
  explanation: "<p><b>Copy-on-Write</b> is how Swift gets value semantics without copying gigabytes of data on every assignment. <code>Array</code>, <code>Dictionary</code>, <code>Set</code> and <code>String</code> wrap an internal, reference-counted buffer. On assignment the buffer is shared (cheap, O(1)); the moment one variable mutates, the runtime checks the buffer's reference count — if it's shared, it allocates a fresh buffer and copies first (the “write”).</p><p>Your own structs do <b>not</b> get CoW automatically — only via a pattern like <code>isKnownUniquelyReferenced(&storage)</code> on a private class storage box.</p>",
  interview: "<p>This is a great senior-level answer to “isn't passing big structs expensive?” — it shows you understand performance, not just syntax. Walk through: assign → share buffer → mutate → uniquify. Then note the gotcha: CoW breaks when the storage is bridged to ObjC (<code>NSMutableArray</code> backing) and that custom CoW requires <code>isKnownUniquelyReferenced</code>. That second point wins interviews.</p>"
},
{
  id: "swift-03", category: "swift", type: "mcq", difficulty: 2,
  q: "You are designing a model. When should you choose a class over a struct?",
  options: [
    "Whenever the model has more than three properties",
    "When you need identity, shared mutable state controlled by ARC, inheritance, or Objective-C interoperability (e.g. NSObject subclasses for KVO)",
    "Classes should always be preferred because they live on the heap and are faster",
    "Only when you need to store the model in an array"
  ],
  answer: 1,
  explanation: "<p>Default to <b>struct</b>; reach for <b>class</b> when you have a concrete reason:</p><ul><li><b>Identity</b> — two references to <i>the same</i> object (e.g. a shared <code>UserSession</code>, a file handle, an actor).</li><li><b>Shared mutable state</b> that multiple parts of the app must observe — with ARC managing lifetime.</li><li><b>Inheritance</b> or NSObject bridging (KVO, Core Data <code>NSManagedObject</code>).</li><li><b>Actors</b> — they are reference types by design (isolated shared state).</li></ul>",
  interview: "<p>EPAM interviewers love hearing a decision framework instead of a dogmatic “structs are better”. Say: “I start with structs because value semantics make data flow predictable and thread-safe; I switch to a class when identity or shared mutation is the actual requirement.” Then give a real example from your app — e.g. a view model owned by one view can be a struct, while a session object shared across the app must be a class.</p>"
},
{
  id: "swift-04", category: "swift", type: "mcq", difficulty: 2,
  q: "What is the output of this code?\n\nenum Barcode {\n    case upc(Int, Int, Int, Int)\n    case qrCode(String)\n}\nlet b = Barcode.qrCode(\"EPAM-2026\")\nswitch b {\ncase .qrCode(let s) where s.hasPrefix(\"EPAM\"):\n    print(\"client\")\ncase .qrCode(let s):\n    print(\"other\")\ncase .upc:\n    print(\"barcode\")\n}",
  options: ["other", "client", "barcode", "Compile error: switch must be exhaustive over all associated values"],
  answer: 1,
  explanation: "<p>This is <b>pattern matching with associated values and a <code>where</code> clause</b>. Swift tries cases top to bottom: the first <code>.qrCode</code> case matches and its guard <code>\"EPAM-2026\".hasPrefix(\"EPAM\")</code> is true, so it prints <code>client</code>. The <code>let s</code> binding extracts the associated <code>String</code>.</p><p>Key concepts: enums can carry typed payloads, <code>switch</code> is exhaustive (all cases covered → compiles), and <code>where</code> adds a condition to a pattern. <code>.upc</code> without a binding matches any upc value.</p>",
  interview: "<p>Enums with associated values are a flagship Swift feature — mention you'd use them for result-like states (<code>case loaded([Post])</code>, <code>case failed(Error)</code>) instead of parallel optional properties, which makes illegal states unrepresentable. If asked about ObjC: NS_ENUM only supports raw integer values — associated values have no ObjC equivalent, which is why enums with payloads can't bridge directly.</p>"
},
{
  id: "swift-05", category: "swift", type: "mcq", difficulty: 1,
  q: "When should you use `if let` vs `guard let` to unwrap an optional?",
  options: [
    "guard let can only be used in functions; if let only in closures",
    "They are identical; it's purely a style choice",
    "Use guard let to exit early when the value is required for the rest of the scope; use if let when the unwrapped value is only needed inside the branch",
    "guard let is deprecated in favor of if let in Swift 5.9+"
  ],
  answer: 2,
  explanation: "<p><code>guard let</code> expresses <b>early exit</b>: “I can't continue without this value.” The unwrapped value stays in scope for the rest of the function and the <code>else</code> block <b>must</b> leave scope (<code>return</code>, <code>throw</code>, <code>fatalError</code>). It flattens the “pyramid of doom”.</p><p><code>if let</code> scopes the value to the branch — use it when the value is optional for the logic, not a precondition.</p>",
  interview: "<p>Frame it as <i>intent</i>: <code>guard</code> = precondition (“no user ID, no point continuing — return early”), <code>if let</code> = optional enrichment. Add that <code>guard</code> also works for boolean conditions (<code>guard !items.isEmpty else</code>) and that overusing <code>guard</code> for everything is a code smell. Bonus points: mention <code>if let shorthand</code> (Swift 5.7, <code>if let value { }</code>) and optional binding of multiple values in one line.</p>"
},
{
  id: "swift-06", category: "swift", type: "mcq", difficulty: 1,
  q: "EPAM asked: “Explain access controls in Swift.” Which statement is correct?",
  options: [
    "Swift has public, private and protected — just like Java/C++",
    "The five levels from most to least restrictive are: private, fileprivate, internal, public, open — with internal as the default and `open` allowing subclassing/overriding across modules",
    "The default access level is public",
    "private and fileprivate behave identically"
  ],
  answer: 1,
  explanation: "<p>Swift's five access levels:</p><ul><li><b>private</b> — visible only inside the enclosing declaration (and extensions in the same file).</li><li><b>fileprivate</b> — visible within the file.</li><li><b>internal</b> — the <b>default</b>: visible within the module (app target or framework).</li><li><b>public</b> — visible across modules, but not subclassable/overridable outside.</li><li><b>open</b> — public + open for subclassing/overriding across modules (class members only).</li></ul><p>There is no <code>protected</code> — Swift deliberately dropped it; use <code>private</code> or <code>fileprivate</code>.</p>",
  interview: "<p>EPAM literally asked this in an iOS interview, so know it cold, including the <b>default = internal</b> bit and the <b>public vs open</b> distinction (the one most people miss). Add a practical note: <code>private</code> in a type's extension in the same file still sees the private members — which is why extensions don't need fileprivate for private access.</p>"
},
{
  id: "swift-07", category: "swift", type: "mcq", difficulty: 1,
  q: "EPAM asked: “What are generics in Swift? Show an example.” Which of these best demonstrates a generic?",
  options: [
    "func swap<T>(_ a: inout T, _ b: inout T) { let t = a; a = b; b = t }",
    "func swap(a: inout Any, b: inout Any) { }",
    "class Swapper: NSObject { }",
    "Generics are Swift's name for Objective-C's `id` type"
  ],
  answer: 0,
  explanation: "<p><b>Generics</b> let you write functions and types that work with <i>any</i> type while keeping compile-time type safety. <code>T</code> is a placeholder that the compiler substitutes at the call site — so <code>swap(&a, &b)</code> with two <code>Int</code>s is checked at compile time and needs no casts.</p><p>Why not <code>Any</code>? <code>Any</code> erases the type: you'd need unsafe downcasts at runtime and lose compiler guarantees. Generics give you <i>both</i> reuse and safety, plus the optimizer can specialize generic code per concrete type (removing abstraction overhead).</p>",
  interview: "<p>EPAM explicitly asked candidates to write a generic example — so actually write one on the whiteboard/editor. Extend it: generic constraints (<code>where T: Comparable</code>), generic types (<code>struct Stack<Element></code>), and associated types in protocols (Swift's version of generic protocols). Mention you use generics for networking layers (<code>func fetch<T: Decodable>(_ type: T.Type)</code>) — that's a directly relatable production example.</p>"
},
{
  id: "swift-08", category: "swift", type: "mcq", difficulty: 2,
  q: "What is Protocol-Oriented Programming (POP) in Swift, and what does a protocol extension provide?",
  options: [
    "A replacement for classes that cannot inherit",
    "Composing behavior through protocols; protocol extensions supply default implementations, allowing code reuse without inheritance or a shared superclass",
    "A way to declare stored properties in protocols",
    "Protocols with extensions are automatically ObjC-compatible"
  ],
  answer: 1,
  explanation: "<p><b>POP</b> (the “Crusty” WWDC 2015 talk) = define behavior as protocols + supply <b>default implementations in protocol extensions</b>. Types get shared behavior by conforming, without being forced into a class hierarchy. Swift stdlib is full of this: <code>Equatable</code>, <code>Hashable</code>, <code>Codable</code>, <code>Collection</code>.</p><p>Important nuances: protocols can't store properties (only require them), and protocol extension methods are <b>statically dispatched</b> — if both the concrete type and the extension define a method, the concrete one wins, but through a protocol-typed reference you may get the extension's version (a classic gotcha).</p>",
  interview: "<p>EPAM lists OOP <i>and</i> POP in its assessed topics. Great answer shape: “I use classes for identity/shared state, protocols for abstractions and mix-in behavior.” Give a real example — e.g. a <code>Loadable</code> protocol with a default <code>load()</code> implementation shared by several view models, or a <code>ReusableView</code> protocol for table cells. Mention the static-dispatch gotcha — it signals senior-level depth.</p>"
},
{
  id: "swift-09", category: "swift", type: "mcq", difficulty: 2,
  q: "What is the difference between a non-escaping and an escaping closure, and why does it matter for memory?",
  options: [
    "Non-escaping closures run on the main thread; escaping closures run on background threads",
    "An escaping closure can outlive the function call (stored, async), so it must capture self explicitly; a non-escaping closure runs synchronously within the call and captures implicitly without a retain cycle risk",
    "Escaping closures are deprecated since Swift 5.5 async/await",
    "There is no runtime difference; @escaping is only documentation"
  ],
  answer: 1,
  explanation: "<p>By default (Swift 3+), closure parameters are <b>non-escaping</b>: guaranteed to finish before the function returns. The compiler can optimize them (no heap box needed) and they can't create a retain cycle, so implicit <code>self.</code> is allowed.</p><p><b>@escaping</b> means the closure may be called <i>after</i> the function returns — stored in a property, handed to <code>DispatchQueue.async</code>, or kept by another object. Because it may outlive the scope, it's heap-allocated and any <code>self</code> capture is explicit — and if it forms a cycle (self → closure → self), you need <code>[weak self]</code>.</p>",
  interview: "<p>Connect the three dots EPAM interviewers want: escaping → lives longer → captures self strongly → potential retain cycle → <code>[weak self]</code> or <code>[unowned self]</code>. Common real examples: <code>UIView.animate</code> completion, network callbacks, stored handlers. Mention that completion-handler APIs are exactly what async/await replaces, but they still dominate existing codebases and third-party SDKs.</p>"
},
{
  id: "swift-10", category: "swift", type: "mcq", difficulty: 2,
  q: "In a closure capture list, what is the difference between `[weak self]` and `[unowned self]`?",
  options: [
    "weak creates an optional reference that becomes nil if the object deallocates; unowned keeps the object alive but zeroes memory",
    "weak makes an optional, zeroing reference (nil after deallocation); unowned makes a non-optional reference whose target must outlive the closure — accessing it after deallocation is a runtime crash",
    "unowned is only for value types; weak is only for classes",
    "They are equivalent; weak is just the newer spelling"
  ],
  answer: 1,
  explanation: "<p><b><code>weak</code></b>: non-owning, optional, zeroing. If the object deallocates, the reference becomes <code>nil</code> — you handle absence with <code>guard let self</code> (or optional chaining). Safe whenever the target might die first.</p><p><b><code>unowned</code></b>: non-owning, non-optional, non-zeroing. You promise the target lives at least as long as the closure. If that promise breaks, accessing it traps at runtime (Swift 5 made <code>unowned</code> safe by trapping instead of undefined behavior).</p><p>Rule of thumb: <code>weak</code> when lifetime is uncertain (network callbacks), <code>unowned</code> only when the capture provably outlives the closure (or the cycle is broken first).</p>",
  interview: "<p>EPAM's reported questions literally include “closure capture list, weak, strong etc.” — nail the semantics: both break retain cycles; weak is optional+zeroing (safe), unowned is non-optional (crashes if misused). Add the senior touch: since Swift 5.3 you can write <code>[weak self]</code> then <code>guard let self else { return }</code> to shadow self and avoid the “self?.self?” noise.</p>"
},
{
  id: "swift-11", category: "swift", type: "mcq", difficulty: 2,
  q: "What's the difference between a stored, computed and lazy property?",
  options: [
    "Stored properties must be constants; computed must be variables",
    "Stored properties hold a value in memory; computed properties calculate a value from other state (no backing storage); lazy properties delay initial value computation until first access",
    "Lazy properties can only be used in structs; computed only in classes",
    "Computed properties are initialized in the initializer; stored are not"
  ],
  answer: 1,
  explanation: "<p><b>Stored</b>: actual memory in the instance (<code>var name: String</code>); can have observers.</p><p><b>Computed</b>: a getter (and optional setter) calculated on demand — no storage (<code>var area: Double { width * height }</code>). Cannot have property observers (use the setter itself), but can be observed by KVO or <code>@Published</code> wrappers.</p><p><b>Lazy</b>: stored but initialized on <i>first access</i> (<code>lazy var parser = JSONDecoder()</code>). Must be <code>var</code>, is not thread-safe by default, and can reference <code>self</code> in its initializer (unlike normal stored property defaults).</p>",
  interview: "<p>Practical angle: use <code>lazy</code> for expensive setup (decoders, formatters, heavy views) so it only runs when needed — but note the thread-safety caveat if multiple threads may touch it. Mention <code>DateFormatter</code> as the classic expensive-to-create object, and that caching them in a computed static or a formatter pool is the standard optimization.</p>"
},
{
  id: "swift-12", category: "swift", type: "mcq", difficulty: 2,
  q: "Which statement about property observers (willSet / didSet) and initialization is true?",
  options: [
    "willSet and didSet fire when a property is set inside init()",
    "Observers do NOT fire during initialization — only when a property is set after the instance is initialized; willSet provides the new value, didSet provides the old value",
    "didSet runs before the value is actually changed",
    "Observers only work on computed properties"
  ],
  answer: 1,
  explanation: "<p>Property observers are called <b>after initialization</b> — assignments inside <code>init</code> (and during deferral in subclasses) don't trigger them. They only work on <b>stored</b> properties (computed properties get setters instead — though you can observe them via KVO/wrappers).</p><p><code>willSet</code> receives <code>newValue</code> (before the change), <code>didSet</code> receives <code>oldValue</code> (after). Mutating the property <i>inside</i> its own <code>didSet</code> re-triggers observers — a classic infinite-loop trap.</p>",
  interview: "<p>Use this as the hook to discuss the classic EPAM favorite: <b>KVO</b> — observers are Swift's lightweight cousin of ObjC KVO. Mention that <code>didSet</code> doesn't fire in init, which is why you use an explicit setup method or a computed wrapper if you need that. And for SwiftUI-era code, <code>@Published</code>/<code>@Observable</code> play the same role for view updates.</p>"
},
{
  id: "swift-13", category: "swift", type: "mcq", difficulty: 2,
  q: "What does `defer` do, and in what order do multiple defer blocks execute?",
  options: [
    "It delays a statement until the next run loop cycle",
    "It schedules code to run when the current scope exits — LIFO order (last declared runs first) — commonly used for cleanup like closing files or ending a transaction",
    "It retries the statement on failure",
    "It runs the code on a background queue"
  ],
  answer: 1,
  explanation: "<p><code>defer</code> registers a block to execute when the current <b>scope</b> exits — whether normally, by early <code>return</code>, or by thrown error. Multiple defers run in <b>reverse (LIFO)</b> order. It executes even when an error is thrown, making it ideal for symmetric cleanup: close a file handle, end a CATransaction, remove observers.</p><p>Gotcha: <code>defer</code> is bound to <i>scope</i>, not function — a defer inside an <code>if</code> runs when the <code>if</code> block ends. Also, capture semantics: the value captured is evaluated when defer executes, not when declared (for <code>inout</code>/mutated vars use care).</p>",
  interview: "<p>Keep the answer crisp: “defer runs on scope exit, LIFO, and it's how I guarantee symmetric cleanup next to setup code — e.g. <code>lock()</code> at the top, <code>defer { unlock() }</code> right below, so no early return can leak the lock.” Mentioning the lock pairing makes you sound like someone who's actually shipped concurrent code.</p>"
},
{
  id: "swift-14", category: "swift", type: "mcq", difficulty: 2,
  q: "What is the difference between a `static` method and a `class` method?",
  options: [
    "static methods can be overridden in subclasses; class methods cannot",
    "There is no difference",
    "static is final by default (no dynamic dispatch); class methods can be overridden by subclasses (dynamic dispatch). Static also works on structs/enums, class only on classes",
    "class methods exist only in Objective-C"
  ],
  answer: 2,
  explanation: "<p>Both are called on the <i>type</i> rather than an instance. The differences:</p><ul><li><code>static</code> is <b>statically dispatched</b> — a subclass cannot override it. Available on classes, structs, enums.</li><li><code>class</code> is <b>dynamically dispatched</b> — subclasses can override it (useful for factory methods, e.g. <code>class func cellIdentifier()</code>). Classes only.</li></ul><p>Computed type properties follow the same rule: <code>class var</code> can be overridden, <code>static var</code> can't.</p>",
  interview: "<p>Short answer, then the why: “I use <code>class</code> when I want subclasses to customize behavior — like a factory method returning a reusable cell identifier — and <code>static</code> everywhere else, because less dynamic dispatch is cheaper and clearer.” This also shows you think about dispatch cost, which pairs well with a discussion of final classes and whole-module optimization.</p>"
},
{
  id: "swift-15", category: "swift", type: "mcq", difficulty: 2,
  q: "Which statement about `Any`, `AnyObject` and generics is correct?",
  options: [
    "Any can hold only class instances; AnyObject can hold anything",
    "Any can hold any type (value or reference); AnyObject holds class instances; generics preserve the concrete type at compile time, so they're type-safe and avoid boxing/casts",
    "Any and AnyObject are interchangeable",
    "Generic types perform worse than Any because of compiler specialization"
  ],
  answer: 1,
  explanation: "<p><b><code>Any</code></b>: type-erased box for any value or reference type — the Swift equivalent of ObjC's <code>id</code>, and like <code>id</code> you pay for it: runtime type checks, casts, and existential boxing overhead.</p><p><b><code>AnyObject</code></b>: restricts to class instances — protocol with AnyObject constraint lets you define class-only protocols (e.g. <code>weak var delegate: SomeDelegate?</code> requires the protocol to be class-bound).</p><p><b>Generics</b>: keep the static type — compile-time checks, no casts, and the optimizer can specialize per type, so generic code is usually <i>faster</i>, not slower.</p>",
  interview: "<p>EPAM-style follow-up: “when would you use Any in production?” Honest answer: rarely — heterogeneous collections (JSON payloads before decoding) and legacy ObjC interop. Stress that code full of <code>Any</code> + <code>as!</code> casts is a code-review red flag, and generics/protocols/enums are the idiomatic replacements. This question tests whether you know the difference between “flexible” and “type-unsafe”.</p>"
},
{
  id: "swift-16", category: "swift", type: "mcq", difficulty: 2,
  q: "What does Swift's `Result` type add over throwing functions, and when would you use it?",
  options: [
    "Result is only for networking code and cannot be used elsewhere",
    "Result<T, Error> wraps a success value or failure as a value — letting you pass outcomes around and store them (e.g. async completion handlers), while `throws` propagates errors synchronously up the call stack",
    "Result replaces try/catch entirely in Swift 5+",
    "Result swallows errors so you don't need to handle them"
  ],
  answer: 1,
  explanation: "<p><code>throws</code> moves errors up the call stack <i>synchronously</i> — great for synchronous code: caller wraps in <code>do/catch</code> or uses <code>try?</code>/<code>try!</code>.</p><p><code>Result<Success, Failure></code> turns the outcome into a <b>value</b>: you can hand it to a completion handler, store it, map over it (<code>.map</code>, <code>.flatMap</code>, <code>.mapError</code>). It was designed for async callbacks where “throw” can't cross the thread boundary. It's also <code>Sendable</code> when its payloads are, and bridges neatly with <code>init(catching:)</code> and <code>try result.get()</code>.</p>",
  interview: "<p>Show the design tradeoff: <code>Result</code> for async/out-of-band outcomes, <code>throws</code> for sync code; and note that with async/await you mostly go back to plain <code>throws</code> because <code>try await</code> crosses async boundaries natively. Also mention <code>get()</code> converting a Result back into a throwing call — the bridge both ways. This is exactly the depth of answer that reads “senior”.</p>"
},
{
  id: "swift-17", category: "swift", type: "open", difficulty: 2,
  q: "OOP vs POP: how do you actually design iOS features in Swift? (EPAM assesses both OOP and POP)",
  explanation: "<p>A strong answer sounds like:</p><ul><li><b>OOP</b> is my default when I need <b>identity and shared mutable state</b>: UIKit view hierarchies are class hierarchies, and NSObject subclasses (KVO, Core Data) require it. Classes model “things that <i>are</i>”.</li><li><b>POP</b> is my default for <b>abstractions and reusable behavior</b>: protocols + extensions give mix-in behavior with no shared ancestor, work for structs and enums too, and keep my types decoupled and testable (protocol = seam for mocks).</li><li>Concrete example: my <code>ReusableCell</code> and <code>NibLoadable</code> protocols de-duplicate boilerplate across cells; my <code>APIProviding</code> protocol lets tests inject a mock client; a <code>Loadable</code> protocol gives several view models a shared default <code>load()</code> implementation via a protocol extension.</li><li>Honest tradeoff: protocol extensions are statically dispatched — you can't override them like class methods — and protocol conformance for many types can generate witness-table overhead; I don't let POP become a religion, I pick per problem.</li></ul>",
  interview: "<p>EPAM's interviewers were reported asking about OOP, POP and GoF patterns together. Structure your answer as <b>decision criteria + one real example each</b>. Never say “classes are old, protocols are the future” — show judgment. If they mention GoF patterns, bridge: delegate (Strategy-ish), Observer (NotificationCenter/Combine), Singleton, Factory — all implemented with protocols in modern Swift.</p>"
},
{
  id: "swift-18", category: "swift", type: "open", difficulty: 3,
  q: "Explain KVC and KVO. Does Swift support them, and what replaced KVO in modern code?",
  explanation: "<p><b>KVC (Key-Value Coding)</b>: access properties <i>by name at runtime</i> — <code>value(forKey:)</code> / <code>setValue(_:forKey:)</code>. Powering nib loading, Core Data, and ObjC dynamic bridging. Unsafe: stringly-typed, no compile-time checks, and can silently break on rename.</p><p><b>KVO (Key-Value Observing)</b>: observe changes to another object's property. Classic ObjC form uses <code>observeValue(forKeyPath:)</code> with selector strings and requires careful super/context handling. Swift-era KVO: <code>observe(\.keyPath)</code> with a closure + <code>NSKeyValueObservation</code> token — the token <b>must be retained</b> or observation silently stops (a notorious bug).</p><p><b>Requirements</b>: KVO only works on NSObject subclasses, properties marked <code>@objc dynamic</code>, and mutations that go through the ObjC runtime (direct <code>var</code> assignment of a non-dynamic Swift property won't notify).</p><p><b>Modern replacements</b>: property observers (<code>didSet</code>), closures/delegates, Combine (<code>@Published</code> + <code>sink</code>), SwiftUI's <code>@Observable</code>/<code>@State</code>. These are compile-time safe — no strings, no NSObject requirement.</p>",
  interview: "<p>Frame it as evolution, not dismissal: “KVO still matters where I inherit it — Core Data NSManagedObject observation, AVFoundation, WKWebView — but for new code I reach for Combine/@Observable because they're type-safe.” Then nail the two gotchas interviewers check: (1) keep the <code>NSKeyValueObservation</code> token alive; (2) property must be <code>@objc dynamic</code> and the class NSObject-derived. Mentioning token lifetime usually impresses.</p>"
},
{
  id: "swift-19", category: "swift", type: "open", difficulty: 3,
  q: "Walk me through Swift's type system: what makes it safe, and what features do you lean on most? (common EPAM 'Swift deep-dive' opener)",
  explanation: "<p>Pick 4–5 pillars and go deep rather than listing everything:</p><ul><li><b>Optionals</b> — the type system encodes “no value” so nil crashes become compile-time problems; <code>if let/guard let</code> force intentional handling.</li><li><b>Strong static typing + type inference</b> — safety without boilerplate; generics give reuse with type safety; type erasure vs specialization tradeoffs.</li><li><b>Value semantics by default</b> — structs/enums avoid accidental shared mutation; CoW keeps them cheap.</li><li><b>Exhaustiveness & pattern matching</b> — <code>switch</code> over enums forces handling every case; adding a case breaks the build where handling is missing (my favorite refactoring safety net).</li><li><b>Memory safety</b> — ARC + exclusivity checking (<code>exclusivity_access</code>) prevents overlapping inout access; with Swift 5.5+ the concurrency system extends that to data-race checking (Sendable, actors).</li><li>Weaknesses to admit: bridging to ObjC dynamic features (KVO, <code>performSelector</code>) re-opens stringly-typed holes, and <code>Any</code>/forced casts (<code>as!</code>) opt you out of safety.</li></ul>",
  interview: "<p>This is a “tell me what you know” question — pick the pillars you can defend with examples and connect them to real work (“we added a new enum case and the compiler pointed us to every switch we had to update”). Admitting a tradeoff (ObjC interop, existential boxing) reads as maturity, not weakness.</p>"
}
);
