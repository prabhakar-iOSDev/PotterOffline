//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import SwiftUI

@main
struct PotterOfflineApp: App {
    @State private var networkMonitor = NetworkMonitor()
    @State private var viewModel: BookListViewModel

    init() {
        let localStore: LocalStore
        do {
            localStore = try LocalStore.make()
        } catch {
            assertionFailure("Local store creation failed: \(error)")
            localStore = try! LocalStore.make(inMemory: true)
        }

        let network = NetworkMonitor()
        let repository = OfflineFirstBookRepository(
            remote: PotterAPIClient(),
            local: localStore,
            network: network
        )

        _networkMonitor = State(initialValue: network)
        _viewModel = State(initialValue: BookListViewModel(repository: repository, networkMonitor: network))
    }

    var body: some Scene {
        WindowGroup {
            PotterOfflineRootView(viewModel: viewModel)
                .task { networkMonitor.start() }
        }
    }
}
