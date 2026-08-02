//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation

enum SyncOutcome: Sendable, Equatable {
    case syncedFromRemote
    case offline
    case failedWithFallback(message: String)
}

struct SyncResult: Sendable, Equatable {
    let books: [Book]
    let outcome: SyncOutcome
}

@MainActor
protocol BookRepositoryProtocol: AnyObject {
    func loadCachedBooks() async throws -> [Book]
    func sync() async -> SyncResult
}

@MainActor
final class OfflineFirstBookRepository: BookRepositoryProtocol {
    private let remote: any RemoteDataSourcing
    private let local: any LocalStoring
    private let network: any NetworkMonitoring

    init(remote: any RemoteDataSourcing, local: any LocalStoring, network: any NetworkMonitoring) {
        self.remote = remote
        self.local = local
        self.network = network
    }

    func loadCachedBooks() async throws -> [Book] {
        try await local.fetchAllBooks()
    }

    func sync() async -> SyncResult {
        guard network.isOnline else {
            let cached = (try? await local.fetchAllBooks()) ?? []
            return SyncResult(books: cached, outcome: .offline)
        }

        do {
            let books = try await remote.fetchBooks()
            try await local.upsert(books)
            return SyncResult(books: books, outcome: .syncedFromRemote)
        } catch {
            let message = (error as? LocalizedError)?.errorDescription ?? error.localizedDescription
            let cached = (try? await local.fetchAllBooks()) ?? []
            return SyncResult(books: cached, outcome: .failedWithFallback(message: message))
        }
    }
}
