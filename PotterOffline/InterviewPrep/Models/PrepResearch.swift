import Foundation

struct ResearchSource: Identifiable, Hashable, Sendable {
    let id: String
    let title: String
    let publisher: String
    let dateNote: String
    let url: URL
    let use: String
}

struct InterviewRound: Identifiable, Hashable, Sendable {
    let id: Int
    let title: String
    let duration: String
    let focus: String
    let prep: String
    let symbol: String
}

struct StudyDay: Identifiable, Hashable, Sendable {
    let id: Int
    let title: String
    let focus: String
    let task: String
    let questionIDs: [String]
}

enum PrepResearch {
    static let lastReviewed = "19 Aug 2026"

    static let sources: [ResearchSource] = [
        ResearchSource(
            id: "tavant-story",
            title: "Our Story: mission and values",
            publisher: "Tavant (official)",
            dateNote: "Accessed 19 Aug 2026",
            url: URL(string: "https://tavant.com/about/our-story/")!,
            use: "Company mission, digital-products positioning, and values: agility, customer focus, excellence, innovation, integrity, people focus, teamwork and transparency."
        ),
        ResearchSource(
            id: "tavant-products",
            title: "Products and digital engineering",
            publisher: "Tavant (official)",
            dateNote: "Accessed 19 Aug 2026",
            url: URL(string: "https://tavant.com/products/")!,
            use: "Current business context: AI-led financial and manufacturing products, custom app development and modernization."
        ),
        ResearchSource(
            id: "glassdoor-current",
            title: "Tavant interview questions",
            publisher: "Glassdoor — candidate reports",
            dateNote: "Updated 28 Jul 2026; accessed 19 Aug 2026",
            url: URL(string: "https://www.glassdoor.com/Interview/Tavant-Interview-Questions-E151574.htm")!,
            use: "Recurring process signals: assessment, technical rounds, coding, project discussion, scenario/design questions, managerial and HR conversations. Reports are anecdotal, not guarantees."
        ),
        ResearchSource(
            id: "glassdoor-bangalore",
            title: "Tavant interviews in Bengaluru",
            publisher: "Glassdoor — candidate reports",
            dateNote: "Accessed 19 Aug 2026",
            url: URL(string: "https://www.glassdoor.com/Interview/Tavant-Bangalore-Interview-Questions-EI_IE151574.0,6_IL.7,16_IM1091.htm")!,
            use: "Location-specific reports repeatedly emphasize two technical rounds, hands-on programs, resume depth, OOP, SOLID, design patterns and a managerial/HR round."
        ),
        ResearchSource(
            id: "gfg-process",
            title: "Tavant Technology Interview Process",
            publisher: "GeeksforGeeks — candidate report",
            dateNote: "Published Nov 2018",
            url: URL(string: "https://www.geeksforgeeks.org/interview-experiences/tavant-technology-interview-process/")!,
            use: "Historical report of two coding questions followed by a resume-based technical round. Kept as a pattern signal, not a current promise."
        ),
        ResearchSource(
            id: "gfg-2022",
            title: "Tavant Software Engineer Trainee experience",
            publisher: "GeeksforGeeks — candidate report",
            dateNote: "Published May 2022",
            url: URL(string: "https://www.geeksforgeeks.org/interview-experiences/tavant-interview-experience-for-software-engineer-trainee-march-2022/")!,
            use: "Reported questions on introductions, OOP, data structures, sorting, project ownership and why Tavant."
        ),
        ResearchSource(
            id: "indeed-process",
            title: "Tavant Technologies hiring process Q&A",
            publisher: "Indeed — employee/candidate responses",
            dateNote: "Accessed 19 Aug 2026",
            url: URL(string: "https://in.indeed.com/cmp/Tavant-Technologies")!,
            use: "Anecdotal signal for a basic technical round, deeper hands-on/scenario round and HR discussion."
        ),
        ResearchSource(
            id: "public-role",
            title: "Public Tavant iOS Developer listing snapshot",
            publisher: "Jooble search listing",
            dateNote: "Listing observed Aug 2026; page may expire",
            url: URL(string: "https://in.jooble.org/jdp/-1936655167797978002")!,
            use: "Role-alignment signal for Swift, UIKit, SwiftUI, MVVM, Combine, Core Data, Instruments, app lifecycle, modularity, tests, Git, CI/CD and App Store delivery."
        ),
        ResearchSource(
            id: "apple-docs",
            title: "Apple Developer Documentation",
            publisher: "Apple",
            dateNote: "Primary technical reference",
            url: URL(string: "https://developer.apple.com/documentation/")!,
            use: "Ground truth for Swift, SwiftUI, UIKit, structured concurrency, URLSession, persistence, testing and Instruments concepts."
        )
    ]

    static let likelyRounds: [InterviewRound] = [
        InterviewRound(id: 1, title: "Recruiter screen", duration: "15–30 min", focus: "Background, role fit, location, notice period and compensation alignment.", prep: "Deliver a 60-second introduction and keep dates, notice period and expectations exact.", symbol: "phone.fill"),
        InterviewRound(id: 2, title: "Technical fundamentals", duration: "45–60 min", focus: "Swift, iOS lifecycle, memory, UI, networking, persistence and questions from every resume keyword.", prep: "Answer in three layers: definition, trade-off, production example.", symbol: "swift"),
        InterviewRound(id: 3, title: "Coding / practical", duration: "45–90 min", focus: "Arrays, strings, collections or a small iOS design/refactor. Interview reports consistently reward working code and optimization.", prep: "Clarify, state brute force, improve it, code aloud, test edges, then state complexity.", symbol: "chevron.left.forwardslash.chevron.right"),
        InterviewRound(id: 4, title: "L2 / techno-managerial", duration: "45–60 min", focus: "Architecture, SOLID, scenario decisions, current-project ownership, debugging and stakeholder judgment.", prep: "Use concrete trade-offs and say what you personally decided, measured and changed.", symbol: "square.3.layers.3d"),
        InterviewRound(id: 5, title: "HR / offer", duration: "20–30 min", focus: "Why Tavant, stability, collaboration, client readiness, strengths, growth and logistics.", prep: "Connect your motivation to customer impact, digital products, learning and dependable delivery—never generic praise.", symbol: "person.crop.circle.badge.checkmark")
    ]

    static let studyPlan: [StudyDay] = [
        StudyDay(id: 1, title: "Swift foundations", focus: "Value/reference semantics, ARC, protocols, closures and generics", task: "Take a 15-question quiz, then explain five answers aloud without looking.", questionIDs: ["swift-value-reference", "swift-arc", "swift-weak-unowned", "swift-escaping", "swift-protocol-dispatch"]),
        StudyDay(id: 2, title: "Concurrency", focus: "async/await, actors, MainActor, cancellation, task groups and Sendable", task: "Draw isolation boundaries for a network → persistence → UI flow.", questionIDs: ["conc-actor", "conc-mainactor", "conc-taskgroup", "conc-cancel", "conc-sendable"]),
        StudyDay(id: 3, title: "UI & architecture", focus: "SwiftUI state, UIKit lifecycle, MVVM, SOLID and dependency injection", task: "Defend one architecture choice and one UIKit/SwiftUI interoperability choice.", questionIDs: ["ui-state", "ui-identity", "arch-mvvm", "arch-solid", "arch-di"]),
        StudyDay(id: 4, title: "Data & quality", focus: "URLSession, caching, offline sync, security, tests and Instruments", task: "Design an offline article feed and list failure modes before implementation.", questionIDs: ["data-network-layer", "data-offline", "data-cache", "quality-test-pyramid", "quality-instruments"]),
        StudyDay(id: 5, title: "Coding", focus: "Hash maps, two pointers, stacks, sorting and complexity", task: "Solve three prompts in Swift on a blank editor; narrate and test every one.", questionIDs: ["code-two-sum", "code-brackets", "code-merge-intervals", "code-lru", "code-sorting"]),
        StudyDay(id: 6, title: "Project defense", focus: "Potter Offline architecture, trade-offs, tests and production hardening", task: "Give a two-minute walkthrough, then answer every follow-up with evidence from the code.", questionIDs: ["project-walkthrough", "project-offline", "project-actor", "project-cache", "project-improve"]),
        StudyDay(id: 7, title: "Full mock", focus: "Tavant fit, technical breadth, one coding task and questions for the panel", task: "Run a 45-minute mock. Review only misses and low-confidence cards afterward.", questionIDs: ["beh-intro", "beh-why-tavant", "beh-conflict", "beh-production", "beh-questions"])
    ]
}
