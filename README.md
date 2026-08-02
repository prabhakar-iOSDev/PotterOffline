# Potter Offline — Book Feed

An **offline-first** Harry Potter book feed for iOS, built with **Swift 6**, **SwiftUI** and **SwiftData**, using an **MVVM + Repository** architecture.

| | |
|---|---|
| Language | Swift 6 (strict concurrency) |
| UI | SwiftUI (iOS 17+) |
| Persistence | SwiftData |
| Networking | URLSession (async/await) |
| Tests | Swift Testing (`XCTest` runner, Cmd+U) |
| API | https://potterapi-fedeperin.vercel.app/en/books |

---


## Architecture (MVVM + Repository)

```
SwiftUI View  (PotterOfflineRootView)
      │  observes
      ▼
ViewModel      (BookListViewModel — @MainActor @Observable)
      │  orchestrates offline-first flow
      ▼
Repository     (OfflineFirstBookRepository)
      │                          │
      ▼                          ▼
LocalStore (SwiftData)    RemoteDataSource (PotterAPIClient)
   └ actor, off-main-thread       └ URLSession async/await
```

##  Setup

1. **Requirements:** macOS with **Xcode 16+** (required for Swift 6 language mode), iOS 17+ simulator or device.
2. Open the project:
   open PotterOffline.xcodeproj

3. Select the **PotterOffline** scheme and an iPhone simulator, then **Run** (⌘R).
4. Run the tests: **Product ▸ Test** (⌘U).


