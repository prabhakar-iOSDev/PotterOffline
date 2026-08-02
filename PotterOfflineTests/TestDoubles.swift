//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
@testable import PotterOffline


struct TestError: Error, LocalizedError, Equatable {
    let message: String
    var errorDescription: String? { message }
}

@MainActor
final class MockRemoteDataSource: RemoteDataSourcing {
    var result: Result<[Book], Error> = .success([])
    private(set) var fetchCount = 0

    func fetchBooks() async throws -> [Book] {
        fetchCount += 1
        return try result.get()
    }
}

@MainActor
final class MockLocalStore: LocalStoring {
    var books: [Book] = []
    var fetchError: String?
    private(set) var savedBooks: [Book] = []
    private(set) var upsertCount = 0

    func fetchAllBooks() async throws -> [Book] {
        if let fetchError { throw TestError(message: fetchError) }
        return books
    }

    func upsert(_ books: [Book]) async throws {
        upsertCount += 1
        self.books = books
        savedBooks = books
    }

    func bookCount() async throws -> Int { books.count }
}

@MainActor
final class MockNetworkMonitor: NetworkMonitoring {
    var isOnline: Bool

    init(isOnline: Bool = true) {
        self.isOnline = isOnline
    }
}

@MainActor
final class MockBookRepository: BookRepositoryProtocol {
    var cachedBooks: [Book] = []
    var loadError: String?
    var syncResult = SyncResult(books: [], outcome: .syncedFromRemote)
    private(set) var syncCount = 0

    func loadCachedBooks() async throws -> [Book] {
        if let loadError { throw TestError(message: loadError) }
        return cachedBooks
    }

    func sync() async -> SyncResult {
        syncCount += 1
        return syncResult
    }
}
