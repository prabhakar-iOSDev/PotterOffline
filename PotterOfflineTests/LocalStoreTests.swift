//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Testing
@testable import PotterOffline

/// Integration tests for the SwiftData-backed store (in-memory container).
@Suite("LocalStore (SwiftData)")
struct LocalStoreTests {
    @Test("Upsert stores books and fetch returns them in API order")
    func upsertAndFetch() async throws {
        let store = try LocalStore.make(inMemory: true)
        let books = try SampleData.books()

        try await store.upsert(books)
        let fetched = try await store.fetchAllBooks()

        #expect(try await store.bookCount() == 8)
        #expect(fetched.count == 8)
        #expect(fetched[0].number == 1)
        #expect(fetched[0].title == books[0].title)
    }

    @Test("Upsert is idempotent — syncing twice doesn't duplicate rows")
    func upsertIsIdempotent() async throws {
        let store = try LocalStore.make(inMemory: true)
        let books = try SampleData.books()

        try await store.upsert(books)
        try await store.upsert(books)

        #expect(try await store.bookCount() == 8)
    }

    @Test("Upsert updates an existing book in place")
    func upsertUpdatesExisting() async throws {
        let store = try LocalStore.make(inMemory: true)
        let books = try SampleData.books()
        try await store.upsert(books)

        let updated = Book(
            number: 1,
            title: "Updated Title",
            originalTitle: books[0].originalTitle,
            releaseDate: books[0].releaseDate,
            description: books[0].description,
            pages: books[0].pages,
            coverURLString: books[0].coverURLString,
            index: books[0].index
        )
        try await store.upsert([updated])

        let fetched = try await store.fetchAllBooks()
        #expect(try await store.bookCount() == 8)
        #expect(fetched[0].title == "Updated Title")
    }

    @Test("An empty store fetches an empty list")
    func emptyStore() async throws {
        let store = try LocalStore.make(inMemory: true)
        let fetched = try await store.fetchAllBooks()
        #expect(fetched.isEmpty)
    }
}
