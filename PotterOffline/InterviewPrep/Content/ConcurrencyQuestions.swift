import Foundation

extension QuestionBank {
    static let concurrency: [InterviewQuestion] = [
        .mcq(
            "conc-actor", category: .concurrency, difficulty: .advanced, priority: 3,
            prompt: "What guarantee does a Swift actor primarily provide?",
            options: ["Every method runs on the main thread", "Actor-isolated mutable state is accessed serially through its isolation domain", "All work executes in creation order", "Its properties are automatically persisted"], correct: 1,
            answer: "Actors protect isolated mutable state from concurrent data races by requiring cross-actor access to respect isolation, usually with await.",
            explanation: "An actor is not necessarily tied to one thread and does not promise FIFO completion. Reentrancy means an actor method can suspend at await and other work can run before it resumes; assumptions must be revalidated after suspension.",
            interviewScript: "I use an actor to own shared mutable state such as an image cache. I keep critical mutation synchronous when possible and treat every await as a potential reentrancy boundary rather than assuming the state is unchanged.",
            pitfalls: ["Calling an actor a private serial DispatchQueue", "Holding an invalid state across await"],
            followUps: ["Explain actor reentrancy", "What is nonisolated?"]
        ),
        .mcq(
            "conc-mainactor", category: .concurrency, priority: 3,
            prompt: "What does @MainActor mean?",
            options: ["The method always creates a new OS thread", "The declaration is isolated to the main global actor", "The method cannot suspend", "All child tasks are detached"], correct: 1,
            answer: "@MainActor isolates the declaration to the main global actor, which is appropriate for UI-observable state and UI work.",
            explanation: "It provides an isolation guarantee, not a reason to run expensive work there. An @MainActor async function can suspend without blocking the thread, but CPU-heavy synchronous work still blocks the UI. Marking an entire view model often gives a clear boundary.",
            interviewScript: "I keep UI state on MainActor and do networking or persistence behind async APIs or their own actors. After suspension, the continuation returns to MainActor before mutating observed state.",
            pitfalls: ["Wrapping every UI update in DispatchQueue.main.async from MainActor code", "Doing image decoding or large sorting synchronously on MainActor"],
            followUps: ["Is MainActor exactly the main thread?", "When would you use MainActor.run?"]
        ),
        .mcq(
            "conc-structured", category: .concurrency, priority: 3,
            prompt: "Why prefer structured child tasks over Task.detached for most feature work?",
            options: ["Child tasks inherit priority, task-local values and cancellation structure", "Detached tasks always run faster", "Child tasks cannot throw", "Detached tasks are automatically MainActor isolated"], correct: 0,
            answer: "Structured child tasks have an explicit lifetime nested in their parent and participate in priority, cancellation and error propagation.",
            explanation: "Task.detached leaves actor context and task structure; use it only when genuinely independent. An unstructured Task inherits actor context at creation but still requires lifecycle management when held by a screen or model.",
            interviewScript: "I tie work to a scope whenever possible. A view task is cancelled when its identity disappears; a view model stores and cancels longer-lived tasks. Detached work is a deliberate exception, not a default background switch.",
            pitfalls: ["Using Task.detached merely to leave the main thread", "Ignoring the returned task handle"],
            followUps: ["How does SwiftUI .task cancellation work?"]
        ),
        .mcq(
            "conc-taskgroup", category: .concurrency, difficulty: .advanced, priority: 3,
            prompt: "You need profile and dashboard requests in parallel, then one UI update. What is the clearest modern approach?",
            options: ["Call each with await sequentially", "Use async let for a fixed number of independent operations", "Use DispatchQueue.main.sync", "Start detached tasks and sleep"], correct: 1,
            answer: "Use async let for a small fixed set of independent child operations, then await both results; use a task group for a dynamic collection.",
            explanation: "Parallelism begins when child tasks are declared, and the scope cannot exit before they complete or are cancelled. A throwing child cancels remaining siblings when the error is propagated. Decide whether partial success is allowed before selecting error behavior.",
            interviewScript: "I first verify independence. For two fixed calls I use async let, await the tuple, map errors at the boundary, and update UI once on MainActor. For N IDs I use withThrowingTaskGroup and preserve result ordering explicitly if required.",
            code: "async let profile = api.profile()\nasync let dashboard = api.dashboard()\nlet snapshot = try await (profile, dashboard)\nself.state = .loaded(profile: snapshot.0, dashboard: snapshot.1)",
            followUps: ["How do you limit concurrency in a task group?"]
        ),
        .mcq(
            "conc-cancel", category: .concurrency, priority: 3,
            prompt: "How does Swift task cancellation work?",
            options: ["It forcibly terminates code at any instruction", "It is cooperative and code must reach cancellation-aware suspension points or check explicitly", "Only detached tasks can be cancelled", "Cancellation is always an application error"], correct: 1,
            answer: "Cancellation is cooperative. Call Task.checkCancellation(), inspect Task.isCancelled in loops, and use APIs such as URLSession that respond to cancellation.",
            explanation: "CancellationError usually represents an expected lifecycle outcome and should not become a red error banner. Cleanup may use defer. If bridging callback APIs, the continuation alone does not automatically cancel the underlying operation.",
            interviewScript: "For search-as-you-type I retain the current Task, cancel it when the query changes, debounce with Task.sleep, check cancellation before publishing, and suppress CancellationError from user-facing error handling.",
            pitfalls: ["Catching cancellation and publishing stale results", "Assuming cancel() interrupts CPU work instantly"],
            followUps: ["How do you make a continuation-backed API cancellable?"]
        ),
        .mcq(
            "conc-sendable", category: .concurrency, difficulty: .advanced, priority: 3,
            prompt: "What does Sendable communicate?",
            options: ["The value can safely cross concurrency domains", "The value can be encoded to JSON", "The type always runs on MainActor", "The type must be a class"], correct: 0,
            answer: "Sendable marks values that can be transferred across isolation domains without introducing unsafe shared mutable state.",
            explanation: "Immutable value types often gain conformance naturally. Mutable reference types need synchronization or actor isolation. @unchecked Sendable disables compiler verification and creates a manual safety obligation; it should be rare and documented.",
            interviewScript: "Under Swift 6 strict concurrency, I make transfer models immutable Sendable values, isolate mutable services in actors, and avoid @unchecked Sendable unless an internally synchronized legacy type has a proven invariant.",
            pitfalls: ["Adding @unchecked Sendable solely to silence warnings"],
            followUps: ["What is a sending parameter?", "Why can a closure need @Sendable?"]
        ),
        .verbal(
            "conc-gcd", category: .concurrency, priority: 2,
            prompt: "When would you use async/await, GCD or Combine?",
            answer: "Use async/await for one-shot asynchronous operations and structured workflows; actors for state isolation; Combine for multi-value reactive pipelines or existing publisher APIs; GCD for lower-level queue/interoperability needs.",
            explanation: "The tools can coexist. Avoid converting everything to Combine when a single async value is clearer, and avoid wrapping modern async APIs in dispatch queues. UI frameworks still expose callbacks and publishers, so bridging at boundaries is practical.",
            interviewScript: "My default for new request/response work is async/await because control flow, errors and cancellation are explicit. I keep Combine where event composition is central, and use GCD only for APIs or scheduling needs that structured concurrency does not express cleanly.",
            pitfalls: ["Saying one tool universally replaces all others"],
            followUps: ["How do you bridge a callback with a continuation?"]
        ),
        .mcq(
            "conc-continuation", category: .concurrency, difficulty: .advanced, priority: 2,
            prompt: "What is the critical rule for a checked continuation?",
            options: ["Resume it exactly once on every path", "Resume only on the main thread", "Store it forever", "Call await while creating it"], correct: 0,
            answer: "A continuation must be resumed exactly once on every completion path; checked variants help diagnose zero or multiple resumes.",
            explanation: "Continuations bridge callback APIs but do not by themselves provide cancellation, thread safety or actor isolation. Validate that callbacks cannot fire twice and coordinate cancellation of the underlying operation.",
            interviewScript: "I isolate continuation bridging in a small adapter, use withCheckedThrowingContinuation during development, guarantee one resume, and add cancellation handling if the legacy operation supports cancellation.",
            pitfalls: ["Resuming once for success and again from a timeout race"],
            followUps: ["When is unsafe continuation acceptable?"]
        ),
        .verbal(
            "conc-race-deadlock", category: .concurrency, difficulty: .advanced, priority: 2,
            prompt: "Differentiate a data race, race condition and deadlock.",
            answer: "A data race is unsynchronized concurrent memory access with at least one write; a race condition is broader timing-dependent incorrect behavior; a deadlock is circular or otherwise permanent waiting that prevents progress.",
            explanation: "Actor isolation and Swift 6 checking target data races but cannot prove every higher-level ordering invariant. Deadlocks commonly come from synchronous dispatch onto the same serial queue or inconsistent lock order. Test under stress and use Thread Sanitizer for data races.",
            interviewScript: "I first name the failure precisely, then inspect ownership and ordering. I remove shared mutable state where possible, use one isolation owner, avoid sync re-entry, and verify with Thread Sanitizer rather than adding arbitrary locks.",
            pitfalls: ["Assuming data-race freedom guarantees logical correctness"],
            followUps: ["Can actor code still have a race condition?"]
        ),
        .verbal(
            "conc-priority", category: .concurrency, difficulty: .advanced, priority: 1,
            prompt: "Explain priority inversion and how structured concurrency helps.",
            answer: "Priority inversion occurs when high-priority work waits on lower-priority work. Swift tasks can propagate or escalate priority through structured dependencies, but blocking locks and detached work can still create problems.",
            explanation: "Priority is a scheduling hint, not a quality-of-service guarantee. Keep critical sections short, avoid blocking cooperative executors, and do not create huge numbers of CPU-bound tasks. Measure rather than forcing userInitiated everywhere.",
            interviewScript: "I preserve task structure so the runtime can understand dependencies, avoid semaphores in async code, and choose priority from user impact. Background prefetch should never contend aggressively with an interaction the user is waiting for.",
            followUps: ["Why should async code avoid blocking semaphores?"]
        ),
        .mcq(
            "conc-combine", category: .concurrency, evidence: .roleAligned, priority: 3,
            prompt: "In Combine, what is the difference between subscribe(on:) and receive(on:)?",
            options: ["They are identical aliases", "subscribe(on:) affects upstream subscription work; receive(on:) changes the scheduler for downstream delivery", "receive(on:) stores values in Core Data", "subscribe(on:) guarantees MainActor isolation"], correct: 1,
            answer: "subscribe(on:) influences where subscription, request and cancellation work begin upstream; receive(on:) schedules downstream operator/subscriber delivery.",
            explanation: "A Publisher emits zero or more values followed by one completion; a Subscriber receives demand, values and completion through a Subscription. Store AnyCancellable values for the required lifetime and avoid owner → cancellables → closure → owner cycles. Scheduler choice is not the same as Swift actor isolation.",
            interviewScript: "I use Combine when the feature is genuinely a stream—search text, notifications or composed state. I place receive(on: DispatchQueue.main) only at the UI delivery boundary in legacy Combine code, manage cancellation with lifecycle, and prefer async/await for simple one-shot requests.",
            pitfalls: ["Putting receive(on:) after a UI side effect", "Assuming sink captures self weakly"],
            followUps: ["map versus flatMap?", "How do you bridge Publisher to AsyncSequence?"]
        )
    ]
}
