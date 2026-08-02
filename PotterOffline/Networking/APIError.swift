//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.
import Foundation

enum APIError: Error, LocalizedError, Equatable, Sendable {
    case invalidURL
    case invalidResponse
    case httpStatus(Int)
    case decodingFailed(String)
    case network(String)

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            "The books endpoint is invalid."
        case .invalidResponse:
            "The server returned an unexpected response."
        case .httpStatus(let code):
            "The server responded with status \(code)."
        case .decodingFailed:
            "The server data couldn't be read."
        case .network(let message):
            "Network error: \(message)"
        }
    }
}
