import SwiftUI

@main
struct PotterOfflineApp: App {
    @State private var prepStore = PrepStore()

    var body: some Scene {
        WindowGroup {
            TavantPrepRootView(store: prepStore)
        }
    }
}
