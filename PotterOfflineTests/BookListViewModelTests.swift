//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Testing
@testable import PotterOffline

@MainActor
@Suite("BookListViewModel")
struct BookListViewModelTests {
    private func makeViewModel(
        repository: MockBookRepository,
        network: MockNetworkMonitor = MockNetworkMonitor()
    ) -> BookListViewModel {
        BookListViewModel(repository: repository, networkMonitor: network)
    }

    @Test("Loads cached books first (offline-first launch)")
    func loadInitialUsesCacheFirst() async throws {
        let repository = MockBookRepository()
        let samplebooks = try SampleData.books()
        repository.syncResult = SyncResult(books: samplebooks, outcome: .syncedFromRemote)
        repository.cachedBooks = samplebooks
        let viewModel = makeViewModel(repository: repository)

        await viewModel.loadInitial()

        #expect(viewModel.state == .loaded)
        #expect(viewModel.books.count == 8)
        #expect(viewModel.banner == .none)
    }

    @Test("Kicks off a background sync when online after loading the cache")
    func loadInitialSyncsWhenOnline() async throws {
        let repository = MockBookRepository()
        repository.cachedBooks = []
        let fresh = try SampleData.books()
        repository.syncResult = SyncResult(books: fresh, outcome: .syncedFromRemote)
        let viewModel = makeViewModel(repository: repository)

        await viewModel.loadInitial()

        #expect(repository.syncCount == 1)
        #expect(viewModel.books.count == 8)
        #expect(viewModel.banner == .none)
    }

    @Test("Does not sync on launch when offline — cache is shown as-is")
    func loadInitialOfflineSkipsSync() async throws {
        let repository = MockBookRepository()
        repository.cachedBooks = try SampleData.books()
        let network = MockNetworkMonitor(isOnline: false)
        let viewModel = makeViewModel(repository: repository, network: network)

        await viewModel.loadInitial()

        #expect(repository.syncCount == 0)
        #expect(viewModel.books.count == 8)
        #expect(viewModel.banner == .none)
    }

    @Test("Pull-to-refresh while offline shows the offline banner, keeps cached data")
    func refreshOfflineShowsBanner() async throws {
        let repository = MockBookRepository()
        repository.cachedBooks = try SampleData.books()
        repository.syncResult = SyncResult(books: try SampleData.books(), outcome: .offline)
        let network = MockNetworkMonitor(isOnline: false)
        let viewModel = makeViewModel(repository: repository, network: network)

        await viewModel.loadInitial()
        await viewModel.refresh()

        #expect(viewModel.banner == .offline)
        #expect(viewModel.books.count == 8)
    }

    @Test("Failed sync falls back to cache and surfaces the error banner")
    func failedSyncFallsBackAndReports() async throws {
        let repository = MockBookRepository()
        repository.cachedBooks = try SampleData.books()
        repository.syncResult = SyncResult(
            books: try SampleData.books(),
            outcome: .failedWithFallback(message: "boom")
        )
        let viewModel = makeViewModel(repository: repository)

        await viewModel.loadInitial()
        await viewModel.refresh()

        #expect(viewModel.banner == .syncFailed("boom"))
        #expect(viewModel.books.count == 8)
    }

    @Test("Retry re-attempts the sync and clears the banner on success")
    func retrySync() async throws {
        let repository = MockBookRepository()
        repository.cachedBooks = try SampleData.books()
        repository.syncResult = SyncResult(books: [], outcome: .failedWithFallback(message: "boom"))
        let viewModel = makeViewModel(repository: repository)

        await viewModel.loadInitial()
        #expect(viewModel.banner == .syncFailed("boom"))

        repository.syncResult = SyncResult(books: try SampleData.books(), outcome: .syncedFromRemote)
        await viewModel.retrySync()

        #expect(viewModel.banner == .none)
        #expect(viewModel.books.count == 8)
        #expect(repository.syncCount == 2)
    }

    @Test("Search filters by title, case-insensitively and trimming whitespace")
    func searchFilters() async throws {
        let repository = MockBookRepository()
        let samplebooks = try SampleData.books()
        repository.syncResult = SyncResult(books: samplebooks, outcome: .syncedFromRemote)
        repository.cachedBooks = samplebooks
        let viewModel = makeViewModel(repository: repository)
        await viewModel.loadInitial()

        viewModel.searchText = "  SORCERER'S  "
        #expect(viewModel.filteredBooks.count == 1)
        #expect(viewModel.filteredBooks.first?.number == 1)
        #expect(viewModel.isSearching)

        viewModel.searchText = "phoenix"
        #expect(viewModel.filteredBooks.count == 1)
        #expect(viewModel.filteredBooks.first?.number == 5)

        viewModel.searchText = "zzz"
        #expect(viewModel.filteredBooks.isEmpty)
    }

    @Test("Sorting by rating orders books by rating descending")
    func sortByRating() async throws {
        let repository = MockBookRepository()
        repository.cachedBooks = try SampleData.books()
        let viewModel = makeViewModel(repository: repository)
        await viewModel.loadInitial()

        viewModel.sortOrder = .rating

        let sorted = viewModel.filteredBooks
        #expect(sorted.map(\.rating) == sorted.map(\.rating).sorted(by: >))
    }

    @Test("Sorting by release year orders books newest first")
    func sortByReleaseYear() async throws {
        let repository = MockBookRepository()
        let samplebooks = try SampleData.books()
        repository.syncResult = SyncResult(books: samplebooks, outcome: .syncedFromRemote)
        repository.cachedBooks = samplebooks
        let viewModel = makeViewModel(repository: repository)
        await viewModel.loadInitial()

        viewModel.sortOrder = .releaseYear

        let sorted = viewModel.filteredBooks
        #expect(sorted.first?.number == 8, "Cursed Child (2016) should be first")
        #expect(sorted.last?.number == 1, "Sorcerer's Stone (1997) should be last")
    }
}
