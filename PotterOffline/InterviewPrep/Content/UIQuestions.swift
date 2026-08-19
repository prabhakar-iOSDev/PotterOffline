import Foundation

extension QuestionBank {
    static let ui: [InterviewQuestion] = [
        .mcq(
            "ui-state", category: .swiftUI, priority: 3,
            prompt: "Which SwiftUI wrapper is appropriate for value-type state owned by a view?",
            options: ["@Binding", "@State", "@Environment", "A global singleton"], correct: 1,
            answer: "@State stores transient source-of-truth state owned by the view's identity; pass writable access to children with @Binding.",
            explanation: "With Observation, an @Observable reference model owned by a view can be stored in @State and exposed to bindable controls using @Bindable. @Environment is for dependencies supplied by ancestors. Older ObservableObject code commonly uses @StateObject for ownership and @ObservedObject for borrowing.",
            interviewScript: "I decide wrappers from ownership: the owner creates and retains the source of truth, children receive values or bindings, and shared dependencies enter through environment or explicit injection. This prevents duplicated state.",
            pitfalls: ["Choosing wrappers by habit without describing ownership", "Initializing an owned reference repeatedly in body"],
            followUps: ["Compare @StateObject and @ObservedObject", "What does @Bindable do?"]
        ),
        .mcq(
            "ui-identity", category: .swiftUI, difficulty: .advanced, priority: 3,
            prompt: "Why can changing a view's identity reset @State?",
            options: ["State is stored by the view struct instance", "SwiftUI associates state storage with identity in the view hierarchy", "@State is saved only in iCloud", "body may execute only once"], correct: 1,
            answer: "SwiftUI view values are ephemeral descriptions; persistent state is associated with structural or explicit identity in the rendered hierarchy.",
            explanation: "body can be recomputed frequently. Conditional branches, changing .id, or unstable ForEach IDs can replace identity and reset state or cause incorrect animations. Stable domain identifiers are essential.",
            interviewScript: "I treat body as a pure description. I use stable IDs from the model, never random UUIDs created during rendering, and investigate unexpected state resets by checking structural identity and ownership.",
            pitfalls: ["Saying view structs persist on screen", "Using array index as ID for reorderable data"],
            followUps: ["What work should not happen in body?"]
        ),
        .mcq(
            "ui-main-thread", category: .swiftUI, priority: 3,
            prompt: "Where should observable UI state normally be mutated?",
            options: ["From any detached task", "Within MainActor isolation", "Only inside a DispatchSemaphore", "From URLSession's internal queue without isolation"], correct: 1,
            answer: "UI-facing observable state should normally be isolated to MainActor so updates are serialized with the UI domain.",
            explanation: "Keep expensive decoding, persistence and image processing outside synchronous main-actor work. Modern async URLSession does not block the main thread while awaiting, but any CPU work you do synchronously on MainActor still can.",
            interviewScript: "I mark the view model @MainActor, expose async intents, and put shared caches or stores behind actors. This gives a compile-time boundary instead of scattered main-queue hops.",
            pitfalls: ["Equating awaiting a network request with blocking the main thread"],
            followUps: ["How do Observation updates trigger rendering?"]
        ),
        .verbal(
            "ui-lifecycle", category: .swiftUI, priority: 3,
            prompt: "Compare the UIKit view-controller lifecycle with SwiftUI lifecycle tools.",
            answer: "UIKit provides imperative callbacks such as loadView, viewDidLoad, viewWillAppear, viewDidAppear, viewWillDisappear and viewDidDisappear. SwiftUI uses declarative identity plus onAppear, onDisappear, task, scenePhase and state changes.",
            explanation: "UIKit viewDidLoad is generally once per loaded view, while appearance callbacks can repeat. SwiftUI onAppear can occur more than expected as identity and containers change, so it should not be assumed to be a one-time initializer. .task connects async work and cancellation to view identity.",
            interviewScript: "For initial async loading in SwiftUI I use .task(id:) and make the model operation idempotent. In UIKit I separate one-time view setup from repeatable appearance refresh. In both, I avoid business logic directly in lifecycle callbacks.",
            pitfalls: ["Assuming onAppear runs exactly once", "Starting duplicate uncancelled network work"],
            followUps: ["How does scenePhase differ from view appearance?"]
        ),
        .mcq(
            "ui-layout", category: .swiftUI, priority: 2,
            prompt: "In UIKit Auto Layout, what happens when required constraints are mutually unsatisfiable?",
            options: ["UIKit silently ignores all constraints", "The engine logs a conflict and breaks a constraint to produce a layout", "The app always fails to compile", "The view becomes a SwiftUI view"], correct: 1,
            answer: "The layout engine reports unsatisfiable constraints and breaks one at runtime to recover a layout.",
            explanation: "Content hugging resists growing; compression resistance resists shrinking. Priorities express optional preferences. Give constraints identifiers, inspect the console and use Xcode's View Debugger rather than patching with arbitrary lower priorities.",
            interviewScript: "I reproduce at the failing size and content category, inspect the exact conflict, identify the intended flexible dimension, then fix the model of constraints. I test Dynamic Type, localization and rotation.",
            pitfalls: ["Setting every constraint to 999 to suppress logs"],
            followUps: ["Explain intrinsicContentSize", "frame versus bounds?"]
        ),
        .verbal(
            "ui-uikit-swiftui", category: .swiftUI, priority: 3,
            prompt: "How do you mix SwiftUI and UIKit in a production app?",
            answer: "Embed SwiftUI inside UIKit with UIHostingController; expose UIKit views/controllers to SwiftUI using UIViewRepresentable or UIViewControllerRepresentable with a Coordinator for delegate-style communication.",
            explanation: "Keep the bridge thin and define one source of truth. Manage lifecycle and sizing carefully, update only changed properties in updateUIView, and avoid recreating expensive UIKit objects. This enables incremental migration rather than a risky rewrite.",
            interviewScript: "I choose per feature, not by ideology. New isolated screens can be SwiftUI while proven UIKit flows remain. A narrow adapter translates state and events; business logic stays framework-agnostic and testable.",
            pitfalls: ["Putting networking in the representable", "Creating feedback loops between bindings and delegates"],
            followUps: ["How would you size a hosting controller in a cell?"]
        ),
        .mcq(
            "ui-list", category: .swiftUI, priority: 2,
            prompt: "What is the most important requirement for correct, efficient dynamic lists?",
            options: ["Every row gets a new random ID on render", "Items have stable, unique identity", "All rows load full-size images synchronously", "The entire list is wrapped in AnyView"], correct: 1,
            answer: "Stable unique identity lets SwiftUI or diffable data sources compute inserts, removals and moves correctly.",
            explanation: "Performance also depends on lightweight rows, image downsampling/caching, avoiding repeated expensive computations, pagination, and measuring body invalidations. In UIKit, diffable data sources provide snapshot-based updates but identifiers must still be stable.",
            interviewScript: "I first validate IDs and update frequency, then profile. I move filtering out of row rendering, cache/downsample images, cancel off-screen requests, and inspect hangs rather than guessing.",
            pitfalls: ["Using UUID() as a computed id", "Optimizing without Instruments"],
            followUps: ["How does cell reuse differ from SwiftUI lazy containers?"]
        ),
        .verbal(
            "ui-navigation", category: .swiftUI, priority: 2,
            prompt: "How would you design testable SwiftUI navigation and deep links?",
            answer: "Represent routes as typed data, keep a NavigationPath or typed path in a routing state owner, parse incoming URLs into validated routes, and let views render destinations from those values.",
            explanation: "A deep link may arrive before authentication or data is available. Separate URL parsing, access checks and route execution. Support restoration only for routes that can be reconstructed safely; avoid passing entire mutable view models as route identity.",
            interviewScript: "I define a Route enum, unit-test URL-to-route parsing, gate protected routes through authentication, and queue or redirect intentionally. Universal-link entitlement and apple-app-site-association setup are verified end to end.",
            pitfalls: ["Treating arbitrary URL components as trusted IDs"],
            followUps: ["Universal links versus custom URL schemes?"]
        ),
        .mcq(
            "ui-accessibility", category: .swiftUI, priority: 2,
            prompt: "Which is the strongest accessibility practice for a custom icon-only button?",
            options: ["Rely on the SF Symbol filename", "Provide a meaningful label, adequate hit target and test with VoiceOver", "Hide every control from accessibility", "Use only color to indicate state"], correct: 1,
            answer: "Give the control a purpose-based accessibility label, suitable traits/value, a usable target and verify reading and focus order with assistive technology.",
            explanation: "Accessibility also includes Dynamic Type, contrast, Reduce Motion, Voice Control, localization and not encoding meaning by color alone. Prefer semantic native controls because behavior comes built in.",
            interviewScript: "I include accessibility in definition of done, not as polish. I use semantic controls, test at large content sizes and with VoiceOver, and add accessibility identifiers for UI automation separately from spoken labels.",
            pitfalls: ["Confusing test identifiers with VoiceOver labels"],
            followUps: ["How do you make a combined row accessible?"]
        ),
        .verbal(
            "ui-rendering", category: .swiftUI, difficulty: .advanced, priority: 2,
            prompt: "A complex scrolling screen is janky. How do you investigate it?",
            answer: "Reproduce on a representative device, capture a release-like trace with Time Profiler and Hangs/Core Animation, then correlate main-thread stalls, excessive rendering, layout, image decode and state invalidations.",
            explanation: "Fix measured hot paths: downsample off-main, remove synchronous I/O, narrow observation, precompute expensive transforms, use lazy containers, reduce overdraw and ensure row identity. Compare the same scenario before and after.",
            interviewScript: "I start with a metric and trace, not a rewrite. I name the bottleneck, make one controlled change, and verify frame time, hangs and memory. That makes the optimization defensible.",
            pitfalls: ["Assuming LazyVStack solves all performance issues", "Profiling only in Debug on a simulator"],
            followUps: ["What does the Core Animation instrument show?"]
        ),
        .mcq(
            "ui-frame-bounds", category: .swiftUI, evidence: .roleAligned, priority: 2,
            prompt: "Which UIKit geometry statement is correct?",
            options: ["frame is always expressed in the view's own coordinates", "bounds describes the view's internal coordinate space; frame locates its bounding box in the superview's coordinates", "center is measured in screen coordinates only", "Changing bounds can never affect drawing"], correct: 1,
            answer: "bounds is the view's internal coordinate rectangle; center is in the superview's coordinates; frame is the view's axis-aligned bounding rectangle in the superview's coordinates.",
            explanation: "With transforms, frame is derived and should not be treated as a stable source for edits. Changing bounds.origin changes which part of content is visible—UIScrollView uses this concept. Auto Layout normally drives frame after constraints are solved.",
            interviewScript: "I explain geometry with two coordinate systems and mention transforms. For conversions across hierarchies I use convert(_:to:) or convert(_:from:) rather than manually adding origins.",
            pitfalls: ["Saying frame and bounds are interchangeable"],
            followUps: ["How does UIScrollView scrolling relate to bounds?"]
        ),
        .mcq(
            "ui-responder", category: .swiftUI, evidence: .roleAligned, priority: 2,
            prompt: "What is UIKit's responder chain used for?",
            options: ["Only JSON decoding", "Routing events/actions through eligible UIResponder objects when no direct target handles them", "Persisting Core Data contexts", "Scheduling background URLSession transfers"], correct: 1,
            answer: "The responder chain lets touches, presses, motion events and targetless actions travel through responders such as views, view controllers, windows and the application until handled.",
            explanation: "First responder is the current primary event recipient, commonly a text field. The chain enables commands without hard-wiring every sender to a concrete receiver. Hit testing decides the initial view for touch delivery; responder-chain propagation is a related but distinct process.",
            interviewScript: "I would distinguish hit-testing from event propagation, then give a text-input or target-action example. For debugging, I inspect first responder and the next-responder path.",
            pitfalls: ["Saying the responder chain is the same as the view hierarchy in every case"],
            followUps: ["Explain hitTest(_:with:) and point(inside:with:)"]
        ),
        .verbal(
            "ui-diffable", category: .swiftUI, evidence: .roleAligned, priority: 2,
            prompt: "What problem does a UIKit diffable data source solve?",
            answer: "It applies snapshots of stable section/item identifiers and computes safe collection/table updates, reducing manual batch-update inconsistency and enabling clear insert, delete and move animations.",
            explanation: "Identifiers must be unique and stable. A snapshot describes identity/order, not necessarily all mutable display content; reloadItems or reconfigureItems updates content when identity remains. Apply snapshots on the expected queue and avoid racing multiple sources of truth.",
            interviewScript: "I make the model/store the source of truth, derive one snapshot, apply it consistently, and use reconfigure for content-only changes. For large updates I measure diff cost and choose animation behavior intentionally.",
            pitfalls: ["Using mutable fields as identifiers", "Creating a new UUID for each snapshot"],
            followUps: ["Diffable data source versus NSFetchedResultsController?"]
        ),
        .verbal(
            "ui-app-lifecycle", category: .swiftUI, evidence: .roleAligned, priority: 3,
            prompt: "Explain the modern iOS app and scene lifecycle.",
            answer: "The process lifecycle is represented by UIApplication/AppDelegate concerns, while each UIScene/WindowGroup has independent connection and active/inactive/background transitions. SwiftUI observes scenePhase for scene-level behavior.",
            explanation: "An app can own multiple scenes on supported platforms. Inactive is a transient interruption; background means the UI is not active and execution is limited; termination is not guaranteed to deliver a final callback. Persist important state incrementally and schedule approved background work rather than relying on termination.",
            interviewScript: "I separate app-wide services such as push registration from scene/window state. On background I save resumable state quickly, protect sensitive UI, cancel unnecessary work and request only legitimate background execution.",
            pitfalls: ["Assuming applicationWillTerminate always runs", "Treating view disappearance as app backgrounding"],
            followUps: ["Where do universal links enter a scene-based app?"]
        )
    ]
}
