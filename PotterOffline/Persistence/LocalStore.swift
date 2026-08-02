//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.
//
import Foundation
import SwiftData


protocol LocalStoring: Sendable {
    func fetchAllBooks() async throws -> [Book]
    func upsert(_ books: [Book]) async throws
    func bookCount() async throws -> Int
}

actor LocalStore: LocalStoring {
    private let container: ModelContainer
    private let context: ModelContext

    init(container: ModelContainer) {
        self.container = container
        self.context = ModelContext(container)
    }


    static func make(inMemory: Bool = false) throws -> LocalStore {
        let schema = Schema([BookEntity.self])
        let configuration = ModelConfiguration("PotterOffline", schema: schema, isStoredInMemoryOnly: inMemory)
        let container = try ModelContainer(for: schema, configurations: [configuration])
        return LocalStore(container: container)
    }

    func fetchAllBooks() async throws -> [Book] {
        let descriptor = FetchDescriptor<BookEntity>(sortBy: [SortDescriptor(\BookEntity.index)])
        let entities = try context.fetch(descriptor)
        return entities.map { $0.toBook() }
    }

    func upsert(_ books: [Book]) async throws {
        for book in books {
            let number = book.number
            var descriptor = FetchDescriptor<BookEntity>(predicate: #Predicate<BookEntity> { $0.number == number })
            descriptor.fetchLimit = 1
            if let existing = try context.fetch(descriptor).first {
                existing.update(from: book)
            } else {
                context.insert(BookEntity(book: book))
            }
        }
        try context.save()
    }

    func bookCount() async throws -> Int {
        try context.fetchCount(FetchDescriptor<BookEntity>())
    }
}
