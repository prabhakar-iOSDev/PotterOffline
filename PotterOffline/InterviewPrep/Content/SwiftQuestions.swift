import Foundation

extension QuestionBank {
    static let swift: [InterviewQuestion] = [
        .mcq(
            "swift-value-reference", category: .swift, priority: 3,
            prompt: "Which statement best describes assignment of a Swift struct?",
            options: ["Both variables always point to one heap object", "The value has independent value semantics, although storage may be optimized with copy-on-write", "Structs cannot contain mutable properties", "A struct is copied only when declared with let"], correct: 1,
            answer: "Structs have value semantics: logically, each variable owns an independent value. Standard-library collections optimize physical copying with copy-on-write.",
            explanation: "Value semantics is the contract; copy-on-write is an implementation strategy. A class has reference identity, supports inheritance and shared mutation. Prefer structs for data values and classes when identity, shared lifecycle, Objective-C interoperability or inheritance is required.",
            interviewScript: "I choose a struct by default for models because independent values reduce accidental shared state. I use a class only when identity or shared mutable ownership is part of the domain. I would not claim every assignment immediately copies all bytes because Swift can use copy-on-write.",
            pitfalls: ["Saying structs are always on the stack and classes always on the heap", "Confusing let on a reference with immutability of the referenced object"],
            followUps: ["How does Array copy-on-write work?", "When would a model need identity?"]
        ),
        .mcq(
            "swift-arc", category: .swift, priority: 3,
            prompt: "What does ARC count in Swift?",
            options: ["References to class instances", "Every struct copy", "CPU instructions in a closure", "Only weak references"], correct: 0,
            answer: "ARC tracks strong references to class instances and deallocates an instance when its strong-reference count reaches zero.",
            explanation: "ARC inserts retain/release operations at compile time; it is not a tracing garbage collector. Strong references keep an object alive. Weak and unowned references do not. Cycles can occur between objects or through escaping closures, so ownership must be designed explicitly.",
            interviewScript: "ARC automates reference counting, not ownership design. I identify the owner, make back-references weak where absence is valid, use unowned only when the lifetime invariant is guaranteed, and verify deallocation with deinit plus Memory Graph or Instruments.",
            pitfalls: ["Calling ARC a garbage collector", "Adding weak everywhere instead of modeling ownership"],
            followUps: ["Give a closure retain-cycle example", "Can value types participate in ARC?"]
        ),
        .mcq(
            "swift-weak-unowned", category: .swift, priority: 3,
            prompt: "When is weak preferable to unowned?",
            options: ["When the reference must never become nil", "When the referenced object may be deallocated first", "For every delegate regardless of ownership", "Only inside actors"], correct: 1,
            answer: "Use weak when the referenced object can validly disappear first; weak is optional and automatically becomes nil.",
            explanation: "An unowned reference is non-owning but assumes the object is alive whenever accessed. Violating that invariant traps at runtime. Weak is usually right for delegates and parent references whose owner can disappear. Unowned fits tightly coupled lifetimes, such as a child that cannot outlive an owner.",
            interviewScript: "My decision is based on lifetime, not syntax. If absence is possible, weak plus optional handling is safe. I reserve unowned for a provable lifetime invariant and document that invariant.",
            pitfalls: ["Using unowned only to avoid optional syntax", "Assuming weak references retain until a callback completes"],
            followUps: ["Why are delegates often weak?", "What is an unowned optional?"]
        ),
        .mcq(
            "swift-escaping", category: .swift, priority: 3,
            prompt: "Why must a stored completion closure usually be marked @escaping?",
            options: ["It executes before the function returns", "It may outlive the function call", "It forces main-thread execution", "It makes the closure Sendable"], correct: 1,
            answer: "@escaping means the closure may be invoked after the receiving function returns, for example because it is stored or used by an asynchronous API.",
            explanation: "Non-escaping is the default and enables compiler optimizations and simpler capture rules. Escaping says nothing about thread, actor or sendability. An escaping closure that strongly captures self can form a cycle when self retains the closure or the operation retaining it.",
            interviewScript: "I mark a closure escaping only when its lifetime requires it. Then I inspect ownership and isolation separately: capture self weakly when the callback should not own it, and use @Sendable or actor isolation when crossing concurrency boundaries.",
            pitfalls: ["Equating @escaping with background execution", "Blindly using weak self when the task should intentionally keep an operation alive"],
            followUps: ["What is @autoclosure?", "How do capture lists work?"]
        ),
        .verbal(
            "swift-protocol-dispatch", category: .swift, difficulty: .advanced, priority: 3,
            prompt: "Explain protocol extension dispatch and a common surprise.",
            answer: "A protocol requirement implemented by a conforming type participates in dynamic witness-table dispatch. A method that exists only in an extension is statically dispatched when the value is viewed as the protocol type.",
            explanation: "If behavior should be polymorphically overridden, declare it as a protocol requirement and optionally provide a default implementation. Otherwise a same-named concrete method can appear to override extension behavior but will not be selected through an existential typed as the protocol.",
            interviewScript: "I avoid accidental dispatch differences by putting customizable behavior in the protocol contract. Extension-only helpers are for shared implementation details. I can demonstrate the result for both a concrete value and an any Protocol existential.",
            pitfalls: ["Saying every protocol extension method is dynamically dispatched", "Ignoring the difference between generic constraints and existentials"],
            followUps: ["What does any mean in Swift?", "How is some Protocol different?"]
        ),
        .mcq(
            "swift-generics", category: .swift, priority: 2,
            prompt: "What is the main benefit of a generic function over accepting Any?",
            options: ["It disables compile-time checking", "It preserves type relationships and enables specialization", "It always uses dynamic dispatch", "It can only accept classes"], correct: 1,
            answer: "Generics preserve type information and constraints at compile time, enabling reusable, safe code and potential specialization.",
            explanation: "Any erases relationships and usually requires casts. Generics can express constraints such as T: Comparable or same-type requirements. Opaque some values hide a concrete return type while preserving it; any existentials store a runtime value conforming to a protocol.",
            interviewScript: "I use generics when the algorithm depends on a type relationship. I use an existential when I need heterogeneous runtime storage behind a common interface, accepting the boxing and capability trade-offs.",
            followUps: ["Compare some View and any View", "What is type erasure?"]
        ),
        .mcq(
            "swift-copy-on-write", category: .swift, difficulty: .advanced, priority: 2,
            prompt: "How would a custom value type implement copy-on-write storage?",
            options: ["Always deep-copy in init", "Use class-backed storage and copy before mutation when it is not uniquely referenced", "Make every property weak", "Use an unowned actor"], correct: 1,
            answer: "Wrap storage in a private reference type and call isKnownUniquelyReferenced before mutation; clone storage when it is shared.",
            explanation: "This retains value semantics while avoiding eager large copies. The uniqueness check must be applied carefully to the actual storage reference, and thread safety is a separate concern. Swift Array, Dictionary and Set use copy-on-write behavior.",
            interviewScript: "The externally observable contract remains value semantics. Shared storage is only an optimization, and the mutating path performs the uniqueness check before writing.",
            pitfalls: ["Claiming copy-on-write automatically makes a type thread-safe"],
            followUps: ["When can isKnownUniquelyReferenced be misleading?"]
        ),
        .verbal(
            "swift-optionals", category: .swift, difficulty: .foundation, priority: 2,
            prompt: "Compare if let, guard let, optional chaining and nil coalescing.",
            answer: "if let unwraps for a conditional branch; guard let validates a requirement and exits early; optional chaining propagates nil across member access; ?? supplies a fallback.",
            explanation: "Optionals make absence explicit in the type system. Choose the construct that communicates control flow. A guard is effective for preconditions and keeps the success path unindented. Force unwrap should be limited to invariants that are genuinely guaranteed, preferably enforced by construction.",
            interviewScript: "I do not treat nil by scattering defaults everywhere. I distinguish missing, malformed and unavailable states, validate at boundaries, and keep domain models as non-optional as the requirements allow.",
            pitfalls: ["Force-unwrapping API data", "Using a default that hides a data-quality bug"],
            followUps: ["What is a double optional?", "How does try? interact with optionals?"]
        ),
        .mcq(
            "swift-hashable", category: .swift, priority: 2,
            prompt: "What invariant must Hashable preserve?",
            options: ["Unequal values must have unequal hashes", "Equal values must produce equal hashes during one execution", "Hashes must persist across launches", "Hashing must sort values"], correct: 1,
            answer: "Values considered equal must feed equivalent components into the hasher and produce equal hashes within the process.",
            explanation: "Hash collisions for unequal values are allowed and resolved by the collection. Swift intentionally randomizes hashing, so hash values are not stable persistence IDs. Mutating fields involved in hashing while an item is in a Set or used as a Dictionary key breaks collection assumptions.",
            interviewScript: "I keep equality and hash inputs aligned and use immutable stable identifiers for models in sets or diffable UI. I never persist hashValue.",
            pitfalls: ["Using hashValue as a database key", "Hashing fields not used by =="],
            followUps: ["Why must Dictionary lookup be considered average O(1)?"]
        ),
        .verbal(
            "swift-error-handling", category: .swift, priority: 2,
            prompt: "How do you design error handling in a production Swift feature?",
            answer: "Model expected failure categories with typed Error values, preserve the underlying cause for diagnostics, translate infrastructure errors at layer boundaries, and expose actionable UI states.",
            explanation: "throws supports structured propagation; Result is useful when a result must be stored or delivered through a callback. Cancellation should not be shown as a failure. Avoid giant catch-all enums that erase context, but do not leak URLSession or database details into the view.",
            interviewScript: "My network layer maps transport, HTTP status, decoding and domain validation separately. The repository decides fallback behavior. The view model converts outcomes into retryable, offline, empty or terminal UI states, while telemetry retains the root cause.",
            pitfalls: ["Displaying localizedDescription directly to users", "Retrying non-idempotent operations without safeguards"],
            followUps: ["When would you use Result instead of async throws?"]
        ),
        .verbal(
            "swift-objc", category: .swift, difficulty: .advanced, evidence: .roleAligned, priority: 2,
            prompt: "How does Swift interoperate with Objective-C in a mixed codebase?",
            answer: "Objective-C APIs enter Swift through generated module interfaces and nullability annotations; Swift APIs exposed to Objective-C must use Objective-C-compatible types and dispatch, often through NSObject, @objc or @objcMembers.",
            explanation: "dynamic requests Objective-C message dispatch and is needed for some runtime/KVO behavior; @objc only exposes the declaration. A bridging header imports Objective-C into an app target, while the generated ProductModuleName-Swift.h exposes compatible Swift declarations to Objective-C. Not every Swift feature—generics, structs, associated-value enums or actors—bridges directly.",
            interviewScript: "I keep the interoperability boundary narrow, add accurate nullability/generics to Objective-C headers, expose only the Swift surface legacy callers need, and migrate feature by feature behind tests rather than attempting a rewrite.",
            pitfalls: ["Adding @objcMembers to every class", "Assuming Swift value types automatically appear in Objective-C"],
            followUps: ["What is dynamic dispatch?", "How do NS_SWIFT_NAME and nullability improve imports?"]
        )
    ]
}
