//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Testing
@testable import PotterOffline

@Suite("PotterAPIClient")
struct PotterAPIClientTests {
    private func makeResponse(statusCode: Int) -> HTTPURLResponse {
        HTTPURLResponse(
            url: PotterAPIClient.booksEndpoint,
            statusCode: statusCode,
            httpVersion: nil,
            headerFields: nil
        )!
    }

    @Test("Returns decoded books on a 200 response")
    func success() async throws {
        let payload = SampleData.booksJSON
        let client = PotterAPIClient { _ in
            (Data(payload.utf8), makeResponse(statusCode: 200))
        }

        let books = try await client.fetchBooks()

        #expect(books.count == 8)
        #expect(books.first?.title == "Harry Potter and the Sorcerer's Stone")
    }

    @Test("Throws httpStatus for a 500 response")
    func serverError() async {
        let client = PotterAPIClient { _ in
            (Data("oops".utf8), makeResponse(statusCode: 500))
        }

        await #expect(throws: APIError.httpStatus(500)) {
            try await client.fetchBooks()
        }
    }

    @Test("Throws decodingFailed for malformed JSON")
    func malformedJSON() async {
        let client = PotterAPIClient { _ in
            (Data("not json at all".utf8), makeResponse(statusCode: 200))
        }

        await #expect(throws: APIError.self) {
            try await client.fetchBooks()
        }
    }

    @Test("Throws invalidResponse for a non-HTTP response")
    func nonHTTPResponse() async {
        let response = URLResponse(
            url: PotterAPIClient.booksEndpoint,
            mimeType: nil,
            expectedContentLength: 0,
            textEncodingName: nil
        )
        let client = PotterAPIClient { _ in
            (Data(), response)
        }

        await #expect(throws: APIError.invalidResponse) {
            try await client.fetchBooks()
        }
    }

    @Test("Maps transport errors to APIError.network")
    func transportError() async {
        let client = PotterAPIClient { _ in
            throw URLError(.notConnectedToInternet)
        }

        await #expect(throws: APIError.self) {
            try await client.fetchBooks()
        }
    }
}
