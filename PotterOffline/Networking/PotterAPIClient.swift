//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.
//
import Foundation

protocol RemoteDataSourcing: Sendable {
    func fetchBooks() async throws -> [Book]
}

struct PotterAPIClient: RemoteDataSourcing {
    static let booksEndpoint = URL(string: "https://potterapi-fedeperin.vercel.app/en/books")!

    typealias DataLoader = @Sendable (URLRequest) async throws -> (Data, URLResponse)

    private let endpoint: URL
    private let loadData: DataLoader

    init(session: URLSession = .shared, endpoint: URL = PotterAPIClient.booksEndpoint) {
        self.endpoint = endpoint
        self.loadData = { request in
            try await session.data(for: request)
        }
    }

    init(endpoint: URL = PotterAPIClient.booksEndpoint, loadData: @escaping DataLoader) {
        self.endpoint = endpoint
        self.loadData = loadData
    }

    func fetchBooks() async throws -> [Book] {
        var request = URLRequest(url: endpoint)
        request.timeoutInterval = 15
        request.cachePolicy = .reloadIgnoringLocalCacheData

        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await loadData(request)
        } catch {
            throw APIError.network(error.localizedDescription)
        }

        guard let http = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }
        guard (200..<300).contains(http.statusCode) else {
            throw APIError.httpStatus(http.statusCode)
        }

        do {
            return try JSONDecoder().decode([Book].self, from: data)
        } catch {
            throw APIError.decodingFailed(error.localizedDescription)
        }
    }
}
