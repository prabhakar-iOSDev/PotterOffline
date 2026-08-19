import Foundation

extension QuestionBank {
    static let data: [InterviewQuestion] = [
        .verbal(
            "data-network-layer", category: .data, format: .systemDesign, evidence: .roleAligned, priority: 3,
            prompt: "Design a lightweight, testable networking layer with URLSession.",
            answer: "Define typed endpoints or requests, inject a URLSession/transport, validate HTTP response and status, decode DTOs with Codable, map errors, and expose async throws. Keep authentication, retry and logging as composable policies.",
            explanation: "Separate transport errors, invalid responses, HTTP status, decoding and domain validation. Retry only transient failures and safe/idempotent operations with bounded exponential backoff and jitter. Redact secrets from logs and support cancellation through URLSession's async APIs.",
            interviewScript: "The feature depends on an API protocol. The concrete client builds URLRequest, awaits session.data(for:), checks HTTPURLResponse and a success range, decodes a DTO, then maps to a domain model. Tests inject URLProtocol or a transport closure for deterministic status and payload cases.",
            pitfalls: ["Decoding before checking the HTTP status", "Automatically retrying POST payments"],
            followUps: ["How do you coordinate token refresh?", "How do you stub URLSession?"]
        ),
        .mcq(
            "data-http", category: .data, priority: 3,
            prompt: "A URLSession request returns no transport error and HTTP 401. What does this mean?",
            options: ["The request succeeded because no Error was thrown", "The server responded but authorization is required or invalid", "JSON decoding should always be attempted first", "The device is offline"], correct: 1,
            answer: "401 is an HTTP response indicating missing or invalid authentication; transport completion alone does not mean application success.",
            explanation: "Validate status codes explicitly. A coordinated refresh mechanism should allow one refresh in flight, replay eligible requests once, and force re-authentication if refresh fails. Avoid refresh loops and do not log tokens.",
            interviewScript: "I classify status before decode, let an auth actor coordinate a single refresh, retry the original request once, and transition to signed-out state on a terminal refresh failure.",
            pitfalls: ["Launching one token refresh per failing request"],
            followUps: ["401 versus 403?", "Where do you store refresh tokens?"]
        ),
        .verbal(
            "data-offline", category: .data, format: .systemDesign, evidence: .roleAligned, priority: 3,
            prompt: "Design offline support for a feed with local edits.",
            answer: "Use local storage as the UI source of truth, persist remote snapshots transactionally, queue local mutations with stable IDs and states, sync opportunistically, and define conflict resolution and deletion semantics.",
            explanation: "Cache-first reads improve startup. Track metadata such as version/ETag, last-sync time, pending operation and tombstones. Retry with backoff, make operations idempotent, and expose freshness/sync state. Last-write-wins is simple but may be wrong for valuable user data.",
            interviewScript: "The UI observes local data. Remote refresh merges into one transaction; offline edits are written locally plus an outbox entry. A sync engine replays the outbox and resolves conflicts using server versions and domain policy. Failed sync never silently discards user edits.",
            pitfalls: ["Calling a URLCache a complete offline strategy", "No policy for delete/update conflicts"],
            followUps: ["How would you sync across devices?"]
        ),
        .mcq(
            "data-cache", category: .data, priority: 2,
            prompt: "Where should an OAuth refresh token normally be persisted?",
            options: ["UserDefaults", "A plain JSON file", "Keychain with appropriate accessibility", "NSCache"], correct: 2,
            answer: "Secrets such as refresh tokens belong in Keychain, configured with an accessibility level matching the product's background-access and device-lock requirements.",
            explanation: "UserDefaults is for non-sensitive preferences, files/Core Data/SwiftData for structured durable app data, URLCache for HTTP caching, and NSCache for discardable memory cache. Data Protection and Keychain access groups matter for extensions and sharing.",
            interviewScript: "I classify data by sensitivity, size, structure, durability and access timing. Tokens go to Keychain; non-sensitive preferences to UserDefaults; queryable content to a database; ephemeral decoded images to a bounded memory/disk cache.",
            pitfalls: ["Saying Core Data encrypts sensitive fields by default"],
            followUps: ["Which Keychain accessibility would you choose and why?"]
        ),
        .verbal(
            "data-coredata", category: .data, evidence: .roleAligned, priority: 3,
            prompt: "Compare Core Data, SwiftData and raw SQLite.",
            answer: "Core Data is a mature object-graph and persistence framework with contexts, change tracking and migration tools; SwiftData offers a modern Swift-native model/API built on related persistence infrastructure; raw SQLite gives direct schema/query control with more manual work.",
            explanation: "Choice depends on deployment target, migration complexity, team experience, query/performance needs and legacy interoperability. Neither Core Data nor SwiftData should be described merely as a database. Context/model-container concurrency rules still matter.",
            interviewScript: "For an iOS 17+ greenfield app with straightforward models, SwiftData can reduce ceremony. For a mature product with complex migrations and existing Core Data tooling, I keep Core Data. I choose raw SQLite or a wrapper when explicit SQL control is a real requirement.",
            pitfalls: ["Claiming SwiftData eliminates migrations or concurrency concerns"],
            followUps: ["How do you perform a lightweight migration?"]
        ),
        .mcq(
            "data-codable", category: .data, priority: 2,
            prompt: "What is a robust response to an API field whose name differs from your Swift property?",
            options: ["Force-cast the JSON dictionary", "Use CodingKeys or a DTO mapping layer", "Rename every domain concept to match the wire format", "Ignore decoding errors"], correct: 1,
            answer: "Use CodingKeys and, when transport and domain semantics differ, decode into a DTO then validate/map into a domain model.",
            explanation: "DTO mapping keeps API optionality and naming from infecting domain/UI code. Configure date and key strategies only when contract-consistent; custom decoding handles polymorphism or lossy arrays. Preserve decoding context for diagnostics without logging private payloads.",
            interviewScript: "I model the wire contract explicitly, decode strictly where correctness matters, validate required combinations, then map to a domain type with stronger invariants.",
            pitfalls: ["Making every field optional just to make decoding pass"],
            followUps: ["How do you decode heterogeneous JSON?"]
        ),
        .verbal(
            "data-image-cache", category: .data, difficulty: .advanced, priority: 2,
            prompt: "Design an image pipeline for a scrolling feed.",
            answer: "Deduplicate in-flight requests, check a bounded memory cache then disk/HTTP cache, fetch with cancellation, validate and downsample near display size off-main, then publish on MainActor.",
            explanation: "Key by URL plus transformation/size. Avoid storing full-resolution decoded images when thumbnails suffice. NSCache can evict under pressure; disk needs size/age eviction. Reused rows must not display stale results, and prefetch should be lower priority.",
            interviewScript: "My actor owns cache and in-flight task maps. Multiple rows await one task. Cell/view disappearance cancels consumer work, decoded thumbnails are cost-limited, and Memory/Network instruments verify behavior.",
            pitfalls: ["Caching only compressed Data while repeatedly decoding on scroll", "No eviction policy"],
            followUps: ["How do you downsample with ImageIO?"]
        ),
        .mcq(
            "data-background", category: .data, priority: 2,
            prompt: "What is true about iOS background execution?",
            options: ["Apps can run arbitrary work indefinitely after entering background", "The system controls opportunities and apps must use the appropriate background API", "A Timer guarantees execution every minute", "Silent push always wakes a terminated app"], correct: 1,
            answer: "Background time is constrained and system-scheduled. Choose BackgroundTasks, background URLSession, location, audio or another declared mode only when the use case fits.",
            explanation: "BGAppRefreshTask and BGProcessingTask are opportunistic, not exact timers. Background URLSession lets the system transfer uploads/downloads. Silent notifications are throttled and not guaranteed. Save state promptly and make work resumable.",
            interviewScript: "I set product expectations around eventual, not exact, execution. I submit the right task request, keep operations idempotent/checkpointed, honor expiration handlers and update when the user next opens the app if background work did not run.",
            pitfalls: ["Promising exact schedules", "Abusing background modes"],
            followUps: ["When use background URLSession?"]
        ),
        .verbal(
            "data-push", category: .data, evidence: .coreIOS, priority: 2,
            prompt: "Explain the end-to-end push notification flow.",
            answer: "After contextual user permission, the app registers with APNs and sends its environment-specific device token to the provider. The provider authenticates to APNs and sends a payload; the app handles presentation, actions or routing according to state and payload.",
            explanation: "Tokens can change and must be updated. Notification service extensions can modify/download content under strict limits; content extensions customize UI. Silent pushes use content-available but are throttled and not guaranteed. Never put sensitive data directly in a payload; use an identifier and fetch authorized content.",
            interviewScript: "I separate permission from registration, explain value before prompting, register token changes idempotently, define categories/actions, validate deep-link data, and measure opt-in/delivery without treating push as guaranteed transport.",
            pitfalls: ["Using the simulator token in production", "Assuming silent push always wakes a force-quit app"],
            followUps: ["How do sandbox and production APNs differ?", "How do you route a tapped notification?"]
        ),
        .verbal(
            "data-security", category: .data, difficulty: .advanced, evidence: .roleAligned, priority: 3,
            prompt: "What are your iOS network and data security defaults?",
            answer: "Use TLS under App Transport Security, validate trust with system defaults, store secrets in Keychain, protect files with suitable Data Protection, minimize collected data, redact logs and enforce authorization on the server.",
            explanation: "Certificate pinning can reduce trust-store exposure but creates rotation and outage risk; use it only from a threat model with backup pins and an update plan. Never embed durable API secrets in the app binary. Biometric LocalAuthentication gates local access but does not replace server authentication. Validate untrusted deep links and payloads.",
            interviewScript: "I begin with a data-flow threat model and platform defaults, not custom crypto. I classify data, minimize it, protect it at rest/in transit, handle compromised/expired credentials, audit third-party SDK collection and test failure/rotation paths.",
            pitfalls: ["Inventing custom encryption", "Claiming HTTPS alone secures an authorized user flow"],
            followUps: ["When would certificate pinning be justified?", "How do Secure Enclave and Keychain differ?"]
        )
    ]
}
