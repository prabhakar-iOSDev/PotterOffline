import Foundation

extension QuestionBank {
    static let project: [InterviewQuestion] = [
        .verbal(
            "project-walkthrough", category: .project, format: .systemDesign, evidence: .projectSpecific, priority: 3,
            prompt: "Walk me through the Potter Offline project architecture.",
            answer: "It is an iOS 17+ SwiftUI app using MVVM plus Repository. PotterOfflineRootView renders a @MainActor @Observable BookListViewModel. The view model calls an OfflineFirstBookRepository, which coordinates PotterAPIClient and an actor-isolated SwiftData LocalStore. NetworkMonitor exposes reachability and an actor-backed ImageCache handles memory/disk cache.",
            explanation: "The boundaries separate UI state, synchronization policy, transport and persistence. Book is an immutable Sendable domain value; BookEntity is the SwiftData model and maps to/from Book. Constructor injection and protocols make API, store, repository and network behavior replaceable in tests.",
            interviewScript: "I would draw four boxes: View → ViewModel → Repository → local/remote. Then I explain the launch path: read cache, render, sync if online, upsert, update state; on failure keep cached content and surface a banner. I close with why: fast startup, offline resilience and testable policy.",
            pitfalls: ["Listing frameworks without explaining data flow", "Saying MVVM itself provides offline behavior"],
            followUps: ["Why is the repository MainActor-isolated?", "What would you change at production scale?"]
        ),
        .mcq(
            "project-offline", category: .project, evidence: .projectSpecific, priority: 3,
            prompt: "On initial load, what is the intended data order in Potter Offline?",
            options: ["Delete local data, then fetch", "Load cached books, render, then sync when online", "Block rendering until images download", "Always ignore local data"], correct: 1,
            answer: "The view model loads cached books first, then performs a remote sync when NetworkMonitor reports online.",
            explanation: "The flow improves perceived startup and works without connectivity. Sync upserts successful remote data. An offline result preserves cache and shows an offline state; a failed sync can return cached fallback plus an error message.",
            interviewScript: "The cache is not merely a fallback after a timeout; it is the first read path. Freshness is improved asynchronously. A production enhancement would persist last-sync metadata and show it rather than treating reachability as proof that the API is available.",
            pitfalls: ["Claiming NWPathMonitor guarantees server reachability"],
            followUps: ["How would stale-while-revalidate differ?"]
        ),
        .verbal(
            "project-actor", category: .project, difficulty: .advanced, evidence: .projectSpecific, priority: 3,
            prompt: "Why are LocalStore and ImageCache actors?",
            answer: "Both own mutable state that can be called from concurrent tasks. Actor isolation serializes access to the ModelContext/cache maps and file-cache operations without exposing locks.",
            explanation: "SwiftData ModelContext is not a value to use concurrently without isolation. LocalStore owns one context inside its actor and returns Sendable Book values across the boundary. ImageCache similarly owns NSCache and disk coordination. Actor isolation does not make synchronous file reads non-blocking for its caller's executor concerns or add eviction policy automatically.",
            interviewScript: "I made ownership explicit: the actor is the only mutator and domain values cross out. Under Swift 6 this also gives compiler-checked boundaries. At scale I would measure disk I/O and use a dedicated ModelActor or background strategy appropriate to SwiftData.",
            pitfalls: ["Saying actor means main thread", "Assuming NSCache needs no cost values"],
            followUps: ["Can an actor method be reentrant?", "Why is Book Sendable?"]
        ),
        .verbal(
            "project-api", category: .project, evidence: .projectSpecific, priority: 3,
            prompt: "How is the Potter API client testable?",
            answer: "PotterAPIClient accepts an @Sendable async DataLoader closure. Production delegates to URLSession.data(for:); tests inject a closure returning controlled Data and URLResponse or throwing an error.",
            explanation: "The client separately validates HTTP response, checks 2xx status and decodes [Book], mapping failures to APIError. This tiny transport seam avoids real-network tests and allows precise cases for 200, 500, malformed JSON, non-HTTP response and URL errors.",
            interviewScript: "I injected at the nondeterministic boundary rather than mocking URLSession everywhere. It keeps production code small and tests deterministic. In a larger app I would generalize request construction and auth only after multiple endpoints justify it.",
            pitfalls: ["Calling a closure stub a full end-to-end test"],
            followUps: ["Why use URLProtocol instead?", "How would cancellation propagate?"]
        ),
        .mcq(
            "project-upsert", category: .project, evidence: .projectSpecific, priority: 2,
            prompt: "What prevents duplicate BookEntity rows for the same book number?",
            options: ["A random rating", "@Attribute(.unique) plus fetch-and-update upsert logic", "The navigation title", "NSCache countLimit"], correct: 1,
            answer: "BookEntity marks number unique, and LocalStore fetches by number to update an existing entity or insert a new one.",
            explanation: "The store saves after processing the batch and tests verify idempotency and updates. For much larger batches, one fetch for all relevant IDs and dictionary matching would avoid N individual fetches, and explicit transaction/error policy would matter.",
            interviewScript: "The stable API number is the identity. The unique model constraint protects storage and the upsert path intentionally updates fresh fields. I would not use Swift's hashValue as persistent identity.",
            pitfalls: ["Ignoring server-side ID changes or deletions"],
            followUps: ["How would you remove records absent from the server?"]
        ),
        .verbal(
            "project-cache", category: .project, difficulty: .advanced, evidence: .projectSpecific, priority: 2,
            prompt: "Critique the current image cache honestly.",
            answer: "It has good foundations—actor isolation, bounded NSCache, atomic disk writes and SHA-256 file-safe URL keys—but production hardening is still needed.",
            explanation: "Current code stores compressed Data, does synchronous disk Data reads inside the actor, does not deduplicate in-flight downloads, validates neither HTTP response nor image payload, lacks disk age/size eviction and does not downsample. CachedAsyncImage uses URLSession.shared directly and multiple rows can duplicate requests.",
            interviewScript: "I would not oversell it. Next I would add an ImagePipeline abstraction with one in-flight task per key, HTTP validation, ImageIO downsampling, consumer cancellation, disk metadata/eviction and injected transport. Then I would measure memory and scroll performance.",
            pitfalls: ["Pretending countLimit guarantees exact eviction", "Not mentioning in-flight deduplication"],
            followUps: ["How would you test cache eviction?"]
        ),
        .verbal(
            "project-tests", category: .project, evidence: .projectSpecific, priority: 3,
            prompt: "What does the Potter Offline test suite cover, and what is missing?",
            answer: "It covers Book decoding/derived behavior, API status/decoding/transport mapping, in-memory SwiftData upsert/idempotency/update, repository offline/success/fallback behavior, and view-model load/search/sort/banner transitions.",
            explanation: "Useful missing coverage includes UI navigation/accessibility, image pipeline behavior, NetworkMonitor transitions, persistence migration, cancellation/race scenarios, performance/memory regression, disk failure and large datasets. Current tests use Swift Testing under the XCTest runner.",
            interviewScript: "I prioritize tests around policy and failure paths. The current suite gives fast confidence at data and state boundaries. Before shipping, I would add one launch/search/detail UI journey, migration tests, and image/cache integration tests rather than chasing a vanity coverage number.",
            pitfalls: ["Claiming unit tests prove the app works end to end"],
            followUps: ["How would you test NWPathMonitor behavior?"]
        ),
        .verbal(
            "project-improve", category: .project, format: .systemDesign, difficulty: .advanced, evidence: .projectSpecific, priority: 3,
            prompt: "What would you improve before calling Potter Offline production-ready?",
            answer: "Improve correctness first: independent reachability/server failures, cancellation, freshness metadata, full cache replacement/deletion policy, schema migration and validated image networking. Then add observability, accessibility, localization, pagination if needed, secure configuration and CI release checks.",
            explanation: "The repository currently runs on MainActor even though much work awaits actor/network calls; that is safe but should be justified. Remote refresh returns remote books immediately after save, while local is canonical only at launch. Error messages can expose technical detail. The random rating is demo-only and should be labeled or removed.",
            interviewScript: "I would rank work by user risk: data consistency and migration, then cancellation and resilience, then performance and release operations. I would preserve the clear boundaries and evolve implementations behind them, with metrics and tests for each risk.",
            pitfalls: ["Proposing a full rewrite", "Only naming cosmetic enhancements"],
            followUps: ["How would you roll out a schema migration safely?"]
        )
    ]
}
