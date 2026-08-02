//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Observation

enum SortOrder: String, CaseIterable, Identifiable, Sendable {
    case chronological
    case releaseYear
    case rating

    var id: String { rawValue }

    var label: String {
        switch self {
        case .chronological: "Series order"
        case .releaseYear: "Release year"
        case .rating: "Rating"
        }
    }
}

@MainActor
@Observable
final class BookListViewModel {
    enum LoadingState: Equatable {
        case idle
        case loadingInitial
        case loaded
    }

    enum Banner: Equatable {
        case none
        case offline
        case syncFailed(String)
    }

    // MARK: - State

    private(set) var books: [Book] = []
    private(set) var state: LoadingState = .idle
    private(set) var banner: Banner = .none
    var searchText = ""
    var sortOrder: SortOrder = .chronological
    var isOnline: Bool { networkMonitor.isOnline }

    private let repository: any BookRepositoryProtocol
    private let networkMonitor: NetworkMonitoring

    init(repository: any BookRepositoryProtocol, networkMonitor: NetworkMonitoring) {
        self.repository = repository
        self.networkMonitor = networkMonitor
    }

    // MARK: - Derived data
    var filteredBooks: [Book] {
        let query = searchText.trimmingCharacters(in: .whitespacesAndNewlines)
        let filtered = query.isEmpty
            ? books
            : books.filter {
                $0.title.localizedCaseInsensitiveContains(query)
                    || $0.originalTitle.localizedCaseInsensitiveContains(query)
            }
        switch sortOrder {
        case .chronological:
            return filtered.sorted { $0.number < $1.number }
        case .releaseYear:
            return filtered.sorted { $0.releaseYear > $1.releaseYear }
        case .rating:
            return filtered.sorted { $0.rating > $1.rating }
        }
    }

    var isSearching: Bool {
        !searchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    // MARK: - Offline-first flow

    func loadInitial() async {
        guard state == .idle else { return }
        state = .loadingInitial
        defer { state = .loaded }

        do {
            books = try await repository.loadCachedBooks()
        } catch {
            books = []
            banner = .syncFailed("Couldn't load the cached library.")
        }

        if isOnline {
            await performSync()
        }
    }

    func refresh() async {
        await performSync()
    }

    func retrySync() async {
        await performSync()
    }

    private func performSync() async {
        let result = await repository.sync()
        switch result.outcome {
        case .syncedFromRemote:
            books = result.books
            banner = .none
        case .offline:
            banner = .offline
        case .failedWithFallback(let message):
            if !result.books.isEmpty {
                books = result.books
            }
            banner = .syncFailed(message)
        }
    }
}
