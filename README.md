# Tavant iOS Interview Prep

A focused, offline iOS interview coach built for a **Tavant iOS Developer** interview. The app turns web research, role signals, core iOS material, and the existing Potter Offline codebase into an active-recall system rather than a static question dump.

## What is included

- **90 fully answered prompts** across 9 topic areas
- **38 MCQs** with immediate scoring, reasoning and an interview-ready response
- **52 verbal, behavioral, coding and system-design cards**
- Searchable question bank with topic and priority filters
- Bookmarks, confidence/mastery levels and attempt accuracy
- Custom quizzes that prioritize weak areas
- Tavant round map and company/value briefing
- A seven-day intensive study plan
- A dedicated **Potter Offline project-defense kit** based on the actual source code
- Evidence labels that distinguish reported Tavant questions from informed predictions
- Source links and research methodology inside the app
- Fully offline content and local progress persistence

## Evidence model

The app deliberately avoids presenting predictions as leaked questions:

| Label | Meaning |
|---|---|
| Reported at Tavant | Directly reported by a candidate or a recurring process signal from Tavant reports; anecdotal, never guaranteed |
| Role aligned | Predicted from the public Tavant iOS role signal: Swift, UIKit, SwiftUI, MVVM, Combine, Core Data, Instruments, tests, CI/CD and App Store delivery |
| Your project | Derived directly from the Potter Offline architecture and implementation |
| Core iOS | High-frequency iOS knowledge grounded in Apple documentation |

The research was last reviewed on **19 August 2026**. See [`RESEARCH.md`](RESEARCH.md) for findings, limitations and URLs.

## Likely interview shape

Cross-source patterns point to:

1. Recruiter/background screen
2. Technical fundamentals
3. Hands-on coding or practical exercise
4. Deeper scenario, design and project-ownership discussion
5. Managerial/HR conversation

The exact number and order vary by team, client, level and interviewer. The app therefore emphasizes answer quality, project depth and problem-solving process rather than memorizing a supposed fixed script.

## Tech

| | |
|---|---|
| Platform | iOS 17+ |
| Language | Swift 6 with strict concurrency |
| UI | SwiftUI |
| State | Observation (`@Observable`, `@Bindable`) |
| Progress persistence | Codable + UserDefaults |
| Tests | Swift Testing / XCTest runner |

The original Potter Offline implementation remains in the target and is used as the basis for project-specific interview answers: SwiftUI, MVVM + Repository, SwiftData, URLSession, actors, cache-first synchronization and tests.

## Run

1. Use macOS with Xcode 16 or newer.
2. Open `PotterOffline.xcodeproj`.
3. Select the `PotterOffline` scheme and an iOS 17+ simulator.
4. Run with **⌘R**.
5. Run tests with **⌘U**.

> The workspace environment used to author this change does not include Xcode, so a local Xcode build is still required.
