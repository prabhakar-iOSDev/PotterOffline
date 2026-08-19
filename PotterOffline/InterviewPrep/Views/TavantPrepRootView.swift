import SwiftUI

struct TavantPrepRootView: View {
    @Bindable var store: PrepStore

    var body: some View {
        TabView {
            PrepHomeView(store: store)
                .tabItem { Label("Today", systemImage: "sparkles") }

            QuestionLibraryView(store: store)
                .tabItem { Label("Bank", systemImage: "rectangle.stack.fill") }

            QuizSetupView(store: store)
                .tabItem { Label("Practice", systemImage: "bolt.fill") }

            PrepPlanView(store: store)
                .tabItem { Label("Game plan", systemImage: "map.fill") }
        }
        .tint(PrepTheme.teal)
        .preferredColorScheme(.dark)
    }
}

#Preview {
    TavantPrepRootView(store: PrepStore(defaults: UserDefaults(suiteName: "preview")!))
}
