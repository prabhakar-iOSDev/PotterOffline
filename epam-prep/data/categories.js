// Category metadata for the EPAM iOS Senior Software Engineer prep bank.
// "epamEvidence" captures what EPAM interview reports (Glassdoor, etc.) say gets asked.
window.CATEGORIES = [
  {
    id: "swift",
    name: "Swift Language",
    emoji: "🦅",
    color: "#ff9f43",
    desc: "Value vs reference types, protocols, generics, closures, enums, access control — the bread and butter of every EPAM iOS technical round.",
    epamEvidence: "EPAM interviewers explicitly assess “the programming language (Swift, ObjC & their specifics)”. Reported questions: struct vs class, enums, OOP, POP, GoF patterns, generics (“What is Generics in Swift and show an example”), access controls, closure capture lists, protocol usage."
  },
  {
    id: "memory",
    name: "Memory Management",
    emoji: "🧠",
    color: "#34d399",
    desc: "ARC, strong/weak/unowned, retain cycles, Swift vs Objective-C memory — one of EPAM's two heaviest-weighted areas.",
    epamEvidence: "EPAM reports: “Cómo manejar la memoria en Swift, strong reference”, “Memory management is Swift vs Objective-C”, “ARC, difference between strong and weak references, strong reference cycle”, “closure capture list, weak, strong etc.” Memory management appears in nearly every EPAM iOS review."
  },
  {
    id: "concurrency",
    name: "Concurrency & Multithreading",
    emoji: "⚡",
    color: "#4da3ff",
    desc: "Threads, GCD, Operations, race conditions — plus modern Swift concurrency: async/await, actors, Sendable.",
    epamEvidence: "EPAM reports: “Multithreading, value type vs reference type, closure capture list, weak, strong”, “multithreading (thread, GCD, operations)” is a named assessment section. A recent review even complained EPAM should ask more about “structured concurrency and actors” — so expect both old and new worlds."
  },
  {
    id: "uikit",
    name: "UIKit & UI",
    emoji: "📱",
    color: "#f87171",
    desc: "View lifecycle, responder chain, Auto Layout internals, frame vs bounds, table/collection views, scroll views, SwiftUI basics.",
    epamEvidence: "EPAM names “UIKit (responder chain, lifecycle, autolayout)” as a dedicated assessment section. Reported questions: “Difference between UIView's frame and bounds”, “How does Autolayout work at its core?”, “Advantages of using a scroll view to build Instagram”, ViewController lifecycle."
  },
  {
    id: "architecture",
    name: "Architecture & Testing",
    emoji: "🏛️",
    color: "#b3a8ff",
    desc: "MVC / MVVM / VIPER / Clean, SOLID, DI, design patterns, unit testing — plus the famous EPAM “refactor this code” round.",
    epamEvidence: "EPAM reports: “architecture preferences (MVC, VIPER, MVVM)”, “find problems in a presented code sample and try to refactor it”, “SOLID principles”, “automated unit testing”, “make changes to sample code to improve testability”. VIPER appears in EPAM's own iOS job descriptions."
  },
  {
    id: "networking",
    name: "Networking & Data",
    emoji: "🌐",
    color: "#2dd4bf",
    desc: "URLSession, REST, Codable, caching, Core Data / SwiftData / Realm, Keychain and app security.",
    epamEvidence: "EPAM reviews mention Core Data explicitly and EPAM's Swift job pages list networking, storage and security expectations. Senior iOS JDs at EPAM-adjacent roles consistently list REST/JSON, CoreData/SQLite, Keychain, SSL pinning, biometric auth."
  },
  {
    id: "performance",
    name: "Performance & Debugging",
    emoji: "🚀",
    color: "#fbbf24",
    desc: "Instruments, launch time, scrolling performance, crash analysis, memory leak hunting.",
    epamEvidence: "EPAM senior interviews include “diagnosing and fixing bugs and performance bottlenecks” per their own job descriptions, and interviewer guidance in the wild stresses analyzing crashes (Crashlytics), memory warnings, and Instruments."
  },
  {
    id: "algorithms",
    name: "Algorithms & Live Coding",
    emoji: "🧮",
    color: "#fb7185",
    desc: "The live-coding problems EPAM actually gives: two-sum, merged arrays, missing number, anagrams, longest consecutive sequence — with Swift solutions.",
    epamEvidence: "EPAM reports: “life coding with simple algorithmic problem”, “live coding session with two algorithmic problems”. Reported problems at EPAM generally: missing number from an ordered list, merge sorted array, longest consecutive sequence, anagram, two sum."
  },
  {
    id: "design",
    name: "Mobile System Design",
    emoji: "🧩",
    color: "#a3e635",
    desc: "Design an Instagram-style feed, offline-first apps, chat, caching & sync — the questions that separate Senior from mid-level.",
    epamEvidence: "EPAM asked “Advantages of using a scroll view to make Instagram” and client rounds frequently cover architecture of real apps; consulting-style “how would you build X” questions are standard for EPAM senior/client rounds."
  },
  {
    id: "process",
    name: "Git, CI/CD & Process",
    emoji: "🔧",
    color: "#94a3b8",
    desc: "Commit/PR strategy, branching, fastlane, code signing, App Store delivery, scrum & estimation.",
    epamEvidence: "EPAM reports: “What strategy would you follow to make a commit and send it to review?”, code review questions (“During code review what things need to be considered?”), agile/estimation scenarios (“how would you solve particular situations in an agile environment, estimation problems”), CI/CD tooling in JDs."
  },
  {
    id: "behavioral",
    name: "EPAM & Behavioral",
    emoji: "🤝",
    color: "#f472b6",
    desc: "Why EPAM, tell-me-about-yourself, STAR stories, client handling, mentoring, English communication — rounds 1, 3 and 4.",
    epamEvidence: "EPAM's process: HR screen → EPAM technical (90–120 min) → client interview (technical + behavioural) → manager round. Reviews stress soft skills and client handling: “They stress on your soft skills and client handling skills”, plus classic HR/managerial questions from InterviewBit/Unstop lists."
  }
];

// Index questions when data files load; see app.js for buildQuestionIndex()
