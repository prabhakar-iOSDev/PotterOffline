//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Testing
@testable import PotterOffline

@Suite("Book model")
struct BookTests {
    @Test("Decodes the real API payload")
    func decodesAPIPayload() throws {
        let books = try SampleData.books()
        #expect(books.count == 8)
        #expect(books[0].number == 1)
        #expect(books[0].title == "Harry Potter and the Sorcerer's Stone")
        #expect(books[0].coverURL?.scheme == "https")
        #expect(books[0].index == 0)
    }

    @Test("Parses the release year from the API date string")
    func releaseYear() throws {
        let books = try SampleData.books()
        #expect(books[0].releaseYear == 1997)
        #expect(books[4].releaseYear == 2003)
        #expect(books[7].releaseYear == 2016)
    }

    @Test("Rating is deterministic and within 4.0–5.0")
    func ratingIsDeterministic() throws {
        let books = try SampleData.books()
        for book in books {
            #expect(book.rating == book.rating, "Rating must be stable across reads")
            #expect((4.0...5.0).contains(book.rating))
        }
    }

    @Test("Codable round-trip preserves all fields")
    func codableRoundTrip() throws {
        let books = try SampleData.books()
        let data = try JSONEncoder().encode(books)
        let decoded = try JSONDecoder().decode([Book].self, from: data)
        #expect(decoded == books)
    }
}
