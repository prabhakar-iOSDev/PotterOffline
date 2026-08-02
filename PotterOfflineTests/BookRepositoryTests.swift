//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Testing
@testable import PotterOffline

@MainActor
@Suite("OfflineFirstBookRepository")
struct BookRepositoryTests {
    private func makeRepository(
        remote: MockRemoteDataSource,
        local: MockLocalStore,
        network: MockNetworkMonitor
    ) -> OfflineFirstBookRepository {
        OfflineFirstBookRepository(remote: remote, local: local, network: network)
    }

    @Test("loadCachedBooks returns cached data without touching the network")
    func loadCachedBooks() async throws {
        let remote = MockRemoteDataSource()
        let local = MockLocalStore()
        local.books = try SampleData.books()
        let repository = makeRepository(remote: remote, local: local, network: MockNetworkMonitor())

        let books = try await repository.loadCachedBooks()

        #expect(books.count == 8)
        #expect(remote.fetchCount == 0)
    }

    @Test("Sync while offline returns .offline and never calls network or store")
    func syncWhileOffline() async throws {
        let remote = MockRemoteDataSource()
        let local = MockLocalStore()
        let network = MockNetworkMonitor(isOnline: false)
        let repository = makeRepository(remote: remote, local: local, network: network)

        let result = await repository.sync()

        #expect(result.outcome == .offline)
        #expect(remote.fetchCount == 0)
        #expect(local.upsertCount == 0)
        #expect(result.books.isEmpty)
    }

    @Test("Sync while online fetches remote data and saves it to the store")
    func syncWhileOnline() async throws {
        let remote = MockRemoteDataSource()
        remote.result = .success(try SampleData.books())
        let local = MockLocalStore()
        let repository = makeRepository(remote: remote, local: local, network: MockNetworkMonitor())

        let result = await repository.sync()

        #expect(result.outcome == .syncedFromRemote)
        #expect(remote.fetchCount == 1)
        #expect(local.upsertCount == 1)
        #expect(local.savedBooks.count == 8)
        #expect(result.books.count == 8)
    }

    @Test("Failed sync falls back to cached data with a user-friendly message")
    func failedSyncFallsBack() async throws {
        let remote = MockRemoteDataSource()
        remote.result = .failure(TestError(message: "server exploded"))
        let local = MockLocalStore()
        local.books = try SampleData.books()
        let repository = makeRepository(remote: remote, local: local, network: MockNetworkMonitor())

        let result = await repository.sync()

        guard case .failedWithFallback(let message) = result.outcome else {
            Issue.record("Expected failedWithFallback, got \(result.outcome)")
            return
        }
        #expect(message == "server exploded")
        #expect(result.books.count == 8, "Fallback must return cached books")
    }

    @Test("Failed sync with an empty cache still degrades gracefully")
    func failedSyncWithEmptyCache() async throws {
        let remote = MockRemoteDataSource()
        remote.result = .failure(TestError(message: "server exploded"))
        let local = MockLocalStore()
        let repository = makeRepository(remote: remote, local: local, network: MockNetworkMonitor())

        let result = await repository.sync()

        guard case .failedWithFallback = result.outcome else {
            Issue.record("Expected failedWithFallback, got \(result.outcome)")
            return
        }
        #expect(result.books.isEmpty)
    }
}
