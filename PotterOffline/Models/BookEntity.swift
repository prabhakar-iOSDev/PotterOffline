//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import SwiftData


@Model
final class BookEntity {
    @Attribute(.unique) var number: Int
    var title: String
    var originalTitle: String
    var releaseDate: String
    var bookDescription: String
    var pages: Int
    var coverURLString: String
    var index: Int
    var cachedAt: Date

    init(
        number: Int,
        title: String,
        originalTitle: String,
        releaseDate: String,
        bookDescription: String,
        pages: Int,
        coverURLString: String,
        index: Int,
        cachedAt: Date = .now
    ) {
        self.number = number
        self.title = title
        self.originalTitle = originalTitle
        self.releaseDate = releaseDate
        self.bookDescription = bookDescription
        self.pages = pages
        self.coverURLString = coverURLString
        self.index = index
        self.cachedAt = cachedAt
    }
}

extension BookEntity {
    convenience init(book: Book) {
        self.init(
            number: book.number,
            title: book.title,
            originalTitle: book.originalTitle,
            releaseDate: book.releaseDate,
            bookDescription: book.description,
            pages: book.pages,
            coverURLString: book.coverURLString,
            index: book.index
        )
    }

    /// Applies fresh remote data to an existing row.
    func update(from book: Book) {
        title = book.title
        originalTitle = book.originalTitle
        releaseDate = book.releaseDate
        bookDescription = book.description
        pages = book.pages
        coverURLString = book.coverURLString
        index = book.index
        cachedAt = .now
    }

    /// Converts this `@Model` instance to the `Sendable` domain type.
    func toBook() -> Book {
        Book(
            number: number,
            title: title,
            originalTitle: originalTitle,
            releaseDate: releaseDate,
            description: bookDescription,
            pages: pages,
            coverURLString: coverURLString,
            index: index
        )
    }
}
