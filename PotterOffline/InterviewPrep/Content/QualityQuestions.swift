import Foundation

extension QuestionBank {
    static let quality: [InterviewQuestion] = [
        .verbal(
            "quality-test-pyramid", category: .quality, evidence: .roleAligned, priority: 3,
            prompt: "What is your iOS testing strategy?",
            answer: "Use many fast unit tests for deterministic business logic, focused integration tests at persistence/network boundaries, fewer UI tests for critical journeys, and targeted snapshot/performance tests where visual or performance regressions matter.",
            explanation: "Test behavior and contracts rather than private implementation. Inject clocks, UUIDs, transport and stores to remove nondeterminism. Cover happy paths, errors, cancellation, offline fallback and state transitions. UI tests are valuable but slower and more brittle.",
            interviewScript: "For a view model I inject a repository fake and assert loading-to-loaded/error transitions. The API client gets status/decoding tests through a stub transport. SwiftData uses an in-memory container. One UI smoke test covers launch, search and detail navigation.",
            pitfalls: ["Using coverage percentage as the only quality metric", "Adding sleep to async tests"],
            followUps: ["Mock versus fake versus stub?", "How do you test MainActor code?"]
        ),
        .mcq(
            "quality-unit", category: .quality, priority: 3,
            prompt: "Which design most improves deterministic unit testing?",
            options: ["Hard-code Date.now and URLSession.shared everywhere", "Inject small dependency interfaces and controllable values", "Make every method private", "Run tests only against production servers"], correct: 1,
            answer: "Dependency injection lets tests supply deterministic collaborators, clocks and responses without network, disk or global state.",
            explanation: "Use protocols where substitution is meaningful, closures for tiny seams, in-memory stores for integration, and URLProtocol/transport adapters for HTTP. Over-mocking implementation details makes refactors painful, so assert externally visible state and outputs.",
            interviewScript: "I design the seam at the nondeterministic boundary, not around every class. That gives fast tests while preserving meaningful integration coverage.",
            pitfalls: ["A mock that exactly mirrors internal call order with no behavior assertion"],
            followUps: ["How do you test retry backoff without waiting?"]
        ),
        .verbal(
            "quality-instruments", category: .quality, evidence: .roleAligned, priority: 3,
            prompt: "Which Instruments would you use for memory and performance problems?",
            answer: "Time Profiler/Hangs for CPU and main-thread stalls, Allocations and Leaks for memory growth/leaks, Memory Graph for ownership cycles, Network for requests, Core Animation for frame issues, and Energy Log for battery impact.",
            explanation: "Start with a reproducible scenario and baseline on a physical device using a release-like build. A leak is unreachable memory that remains allocated; unbounded retained-but-reachable growth is different but still a problem. Compare traces after the fix.",
            interviewScript: "I translate the symptom into a hypothesis and metric, profile the exact flow, inspect call trees/retention, fix the root ownership or hot path, then rerun the same trace and add a regression test or metric where possible.",
            pitfalls: ["Naming tools without an investigation sequence", "Testing only simulator Debug builds"],
            followUps: ["How do you detect a retain cycle in Memory Graph?"]
        ),
        .mcq(
            "quality-retain", category: .quality, priority: 3,
            prompt: "A view controller owns a closure property that captures the controller strongly. What is the likely result?",
            options: ["A retain cycle if the closure remains stored", "Automatic weak capture", "A compile-time concurrency error in all cases", "The controller deallocates immediately"], correct: 0,
            answer: "controller → closure → controller forms a strong cycle while the closure is retained. Capture self weakly/unowned according to lifetime or redesign ownership.",
            explanation: "A one-shot API that releases its completion may be only a temporary retain, not a permanent cycle. Diagnose by checking deinit, Xcode Memory Graph and who retains the closure/task/subscription. Cancel subscriptions and timers where lifecycle requires it.",
            interviewScript: "I do not apply weak self mechanically. I draw the ownership graph, decide whether the operation should retain the owner, break the actual back-edge, and verify deallocation.",
            pitfalls: ["Calling every strong closure capture a leak"],
            followUps: ["How can Combine subscriptions create a cycle?"]
        ),
        .verbal(
            "quality-crash", category: .quality, priority: 2,
            prompt: "A crash appears after release. Walk through your response.",
            answer: "Assess impact and affected versions, pause phased rollout if warranted, symbolicate and group reports, reproduce with matching environment, identify the failing invariant, ship the smallest safe fix, and monitor recovery.",
            explanation: "Use organizer/crash reporting, logs/breadcrumbs with privacy controls, MetricKit and backend correlation. Decide feature flag, server mitigation or expedited release by severity. Add a regression test and document root cause rather than patching only the symptom.",
            interviewScript: "I communicate scope and mitigation early, assign one incident owner, preserve evidence, and avoid speculative changes. After the fix I compare crash-free sessions and complete a blameless postmortem with a prevention action.",
            pitfalls: ["Waiting for a perfect reproduction before mitigating a severe crash"],
            followUps: ["What information is required to symbolicate?"]
        ),
        .mcq(
            "quality-cicd", category: .quality, evidence: .roleAligned, priority: 2,
            prompt: "What should a practical iOS pull-request CI pipeline run first?",
            options: ["A manual App Store release", "Fast static checks/build plus unit tests, then costlier suites as needed", "Delete signing certificates", "Only screenshot generation"], correct: 1,
            answer: "Fail fast with formatting/lint and compile, then unit tests; run selected integration/UI tests, archive/sign and distribute on appropriate branches.",
            explanation: "Cache dependencies carefully, pin tool versions, separate code signing secrets, generate artifacts and make failures actionable. Fastlane, Xcode Cloud, GitHub Actions or another service can implement the policy. Release workflows should support TestFlight, phased release and rollback/feature flags.",
            interviewScript: "On every PR I require build and unit tests. Main adds integration and an archive validation. Release tags create a signed artifact and TestFlight build with generated notes. Secrets live in the CI secret store, never the repo.",
            pitfalls: ["Making a 60-minute flaky UI suite the first gate"],
            followUps: ["How do you manage signing in CI?"]
        ),
        .verbal(
            "quality-appstore", category: .quality, evidence: .roleAligned, priority: 2,
            prompt: "Describe a safe App Store release process.",
            answer: "Confirm version/build numbers, signing and capabilities; run release tests; archive and validate; complete privacy, export, metadata and review notes; distribute through TestFlight; submit; then use phased rollout while monitoring crashes and product metrics.",
            explanation: "Certificates establish signing identities, provisioning profiles connect app ID, entitlements and allowed signing context. App Store Connect manages builds and submission. Privacy manifests, required-reason APIs, account-deletion rules and accurate data disclosures must match behavior.",
            interviewScript: "I automate repeatable steps, keep a release checklist for policy-sensitive items, test migration from the previous production version, provide reviewer credentials/notes, and define stop/rollback thresholds before rollout.",
            pitfalls: ["Testing only clean installs", "Changing privacy answers without verifying SDK behavior"],
            followUps: ["Development versus distribution certificate?", "How do phased releases work?"]
        ),
        .verbal(
            "quality-launch", category: .quality, difficulty: .advanced, evidence: .roleAligned, priority: 2,
            prompt: "How do you diagnose and improve app launch time?",
            answer: "Measure cold and warm launch on representative devices, inspect Xcode Organizer/MetricKit and Instruments, then reduce pre-main dynamic loading/static initialization and defer nonessential post-main work until after first useful frame.",
            explanation: "Typical issues include too many dynamic frameworks, Objective-C class/category loading, synchronous disk/database migrations, eager dependency graphs, large asset work and blocking network/config calls. Optimize against a launch metric and preserve required initialization correctness.",
            interviewScript: "I define launch completion from the user's perspective, capture a release trace, separate pre-main from post-main cost, defer analytics/prefetch safely, lazy-load expensive services and compare p50/p95 launch metrics after the change.",
            pitfalls: ["Moving required work to an arbitrary async block and creating races", "Measuring only one warm simulator run"],
            followUps: ["What contributes to pre-main time?", "How does framework linking affect launch?"]
        )
    ]
}
