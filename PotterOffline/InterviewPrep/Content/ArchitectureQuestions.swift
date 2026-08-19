import Foundation

extension QuestionBank {
    static let architecture: [InterviewQuestion] = [
        .verbal(
            "arch-mvvm", category: .architecture, evidence: .roleAligned, priority: 3,
            prompt: "Explain MVVM in iOS and its trade-offs.",
            answer: "The View renders state and forwards user intents; the ViewModel transforms domain/data operations into UI-ready state; Models and services represent data and behavior. Dependencies point through abstractions where substitution adds value.",
            explanation: "MVVM can improve testability and remove business logic from views, but it is not automatically clean. A giant view model, two-way binding everywhere or leaking UIKit types recreates coupling. Navigation and use cases may deserve separate collaborators as a feature grows.",
            interviewScript: "In my feed, the view owns presentation, the @MainActor view model owns loading/search/sort state, and a repository owns cache-versus-remote policy. That lets tests drive the view model with a mock repository. I would split by feature before adding layers by ceremony.",
            pitfalls: ["Defining MVVM only as three folders", "Claiming ViewModels must never import Foundation"],
            followUps: ["Where should navigation live?", "When is MVC sufficient?"],
            sources: ["public-role", "glassdoor-bangalore", "apple-docs"]
        ),
        .mcq(
            "arch-solid", category: .architecture, evidence: .reportedAtTavant, priority: 3,
            prompt: "Which change best illustrates dependency inversion?",
            options: ["A view model constructs URLSession.shared internally", "A high-level policy depends on a small repository protocol supplied from outside", "Every type becomes a singleton", "All code is put in one framework"], correct: 1,
            answer: "Dependency inversion makes high-level policy depend on an abstraction rather than a concrete low-level detail; the implementation is injected.",
            explanation: "SOLID is repeatedly reported in Tavant senior-engineering interviews. Apply it pragmatically: SRP is one reason to change, OCP enables extensions without risky edits, LSP preserves contracts, ISP keeps interfaces focused, and DIP reverses concrete dependencies.",
            interviewScript: "I use a small BookRepositoryProtocol because the view model needs load and sync behavior, not URLSession or SwiftData. Production injects the offline repository and tests inject a deterministic fake. I avoid creating a protocol for pure value types with no substitution need.",
            pitfalls: ["Reciting acronyms without a code example", "One protocol per concrete class by default"],
            followUps: ["How can LSP be violated in a network cache?"],
            sources: ["glassdoor-bangalore", "glassdoor-current"]
        ),
        .mcq(
            "arch-di", category: .architecture, evidence: .roleAligned, priority: 3,
            prompt: "What is the strongest reason to prefer initializer injection?",
            options: ["Dependencies and validity are explicit at construction", "It makes all dependencies global", "It removes the need for tests", "It guarantees no retain cycles"], correct: 0,
            answer: "Initializer injection makes required collaborators explicit and ensures an instance cannot exist without them.",
            explanation: "Property injection can support framework-managed lifecycle or break cycles but allows temporarily invalid objects. Service locators hide dependencies and couple code to global lookup. Factories or an app composition root can assemble concrete graphs without a heavy DI framework.",
            interviewScript: "I compose concrete services once at the app boundary and inject the narrow capabilities each feature needs. This improves tests and makes ownership visible. Defaults are fine only when they do not hide production coupling.",
            pitfalls: ["Passing a giant dependency container into every view"],
            followUps: ["How do you inject dependencies into SwiftUI environment?"]
        ),
        .verbal(
            "arch-clean", category: .architecture, format: .systemDesign, difficulty: .advanced, evidence: .roleAligned, priority: 2,
            prompt: "When would you add Clean Architecture or use-case layers beyond MVVM?",
            answer: "Add boundaries when business rules are complex, reused, independently testable, or must survive UI/data-framework changes. Keep simple CRUD features simpler.",
            explanation: "A common dependency direction is presentation → domain protocols/use cases ← data implementations. Mapping at boundaries prevents Core Data, transport DTOs or UIKit types from becoming the domain model. The cost is more types, transformations and navigation overhead.",
            interviewScript: "I choose the minimum architecture that protects the likely axes of change. A regulated lending workflow with validation and audit rules merits explicit domain use cases; a read-only settings screen probably does not.",
            pitfalls: ["Treating layer count as code quality", "Creating pass-through use cases with no policy"],
            followUps: ["Where do DTO-to-domain mappings live?"]
        ),
        .mcq(
            "arch-repository", category: .architecture, evidence: .projectSpecific, priority: 3,
            prompt: "What policy belongs naturally in an offline-first repository?",
            options: ["Font and row spacing", "Choosing and reconciling local and remote data sources", "Navigation-bar color", "VoiceOver focus order"], correct: 1,
            answer: "A repository abstracts data access and can own policy for cache-first reads, remote refresh, persistence and fallback outcomes.",
            explanation: "The repository should not absorb every concern. The store owns persistence mechanics, the API client owns transport/decoding, and the view model owns UI state. Explicit sync outcomes communicate fresh, offline or failed-with-fallback behavior without leaking infrastructure exceptions.",
            interviewScript: "My repository returns cached data immediately, then syncs when online and persists successful remote data. A sync failure does not destroy valid cached content; it returns a typed fallback outcome so the UI can remain useful and explain staleness.",
            pitfalls: ["Replacing the cache before validating the remote response"],
            followUps: ["How do you resolve local edits versus server updates?"]
        ),
        .verbal(
            "arch-coordinator", category: .architecture, priority: 2,
            prompt: "What problem does a coordinator or router solve?",
            answer: "It separates flow construction and navigation decisions from screen rendering/business state, making multi-screen workflows and deep links easier to reason about and test.",
            explanation: "A coordinator can become a god object if it owns feature state, analytics and business logic. With SwiftUI, a typed route model plus a small router often captures the same benefit. Child coordinators should have explicit ownership and completion.",
            interviewScript: "I introduce routing abstraction when flows are shared or conditional. For a simple stack I keep NavigationStack local; for onboarding/authenticated deep links I use a typed router with testable transition rules.",
            pitfalls: ["Adding a coordinator to every one-screen feature"],
            followUps: ["How do child coordinator retain cycles happen?"]
        ),
        .mcq(
            "arch-patterns", category: .architecture, evidence: .reportedAtTavant, priority: 2,
            prompt: "Which pattern lets an object notify one designated collaborator without owning it?",
            options: ["Delegate", "Singleton", "Builder", "Flyweight"], correct: 0,
            answer: "Delegation defines a focused protocol through which one object hands events or decisions to another; the delegate is commonly weak when ownership flows the other way.",
            explanation: "Tavant reports frequently mention design patterns. Be ready with iOS examples: delegate in UIKit, observer with NotificationCenter/Combine, strategy for interchangeable algorithms, factory for construction, adapter for framework bridges, decorator for behavior composition and repository for data access.",
            interviewScript: "I name the problem before the pattern. Delegate is one-to-one and often request/response; notifications are one-to-many but less explicit; closures are concise for localized callbacks. I choose based on ownership and event topology.",
            pitfalls: ["Pattern name-dropping without trade-offs"],
            followUps: ["Delegate versus NotificationCenter versus closure?"],
            sources: ["glassdoor-current", "glassdoor-bangalore", "apple-docs"]
        ),
        .verbal(
            "arch-modular", category: .architecture, difficulty: .advanced, evidence: .roleAligned, priority: 2,
            prompt: "How would you modularize a growing iOS application?",
            answer: "Create modules around cohesive features or stable platform capabilities, expose small interfaces, keep dependencies acyclic, and measure build/runtime costs before and after.",
            explanation: "Feature modules improve ownership and incremental builds; core modules can become dumping grounds. Swift Package Manager supports local packages, but module boundaries affect access control, resources, previews and test strategy. Interface modules can prevent implementation coupling.",
            interviewScript: "I start from change patterns: independently owned features become modules; shared networking and design systems have explicit clients. A dependency graph check prevents feature-to-feature tangles. I avoid premature micro-packages.",
            pitfalls: ["Equating folders with modules", "Creating a massive Core module"],
            followUps: ["Static versus dynamic frameworks?"]
        ),
        .verbal(
            "arch-dependencies", category: .architecture, evidence: .roleAligned, priority: 2,
            prompt: "Compare Swift Package Manager, CocoaPods and Carthage, and explain dependency risk.",
            answer: "Swift Package Manager is Apple's integrated manifest-based choice for most modern Swift projects; CocoaPods modifies/integrates through a workspace and has a broad legacy ecosystem; Carthage builds frameworks with relatively manual integration.",
            explanation: "Tool choice is only part of dependency management. Pin/resolve versions intentionally, audit licenses, privacy manifests, binary provenance, security advisories, transitive size and maintenance health. Hide third-party APIs behind owned boundaries when replacement cost is meaningful and commit the resolved file according to team policy.",
            interviewScript: "I default to SPM for new compatible dependencies, but I do not add a library for a trivial function. I evaluate product risk, binary/app-launch cost and update cadence, then isolate the integration and automate build verification.",
            pitfalls: ["Choosing solely by popularity", "Allowing unconstrained production updates"],
            followUps: ["When would you use a binaryTarget?", "Should Package.resolved be committed?"]
        )
    ]
}
