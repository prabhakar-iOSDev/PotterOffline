//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation


struct Book: Identifiable, Codable, Hashable, Sendable {
    let number: Int
    let title: String
    let originalTitle: String
    let releaseDate: String
    let description: String
    let pages: Int
    let coverURLString: String
    let index: Int

    var id: Int { number }

    var coverURL: URL? { URL(string: coverURLString) }

    // MARK: - Coding

    enum CodingKeys: String, CodingKey {
        case number, title, originalTitle, releaseDate, description, pages, cover, index
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        number = try container.decode(Int.self, forKey: .number)
        title = try container.decode(String.self, forKey: .title)
        originalTitle = try container.decode(String.self, forKey: .originalTitle)
        releaseDate = try container.decode(String.self, forKey: .releaseDate)
        description = try container.decode(String.self, forKey: .description)
        pages = try container.decode(Int.self, forKey: .pages)
        coverURLString = try container.decode(String.self, forKey: .cover)
        index = try container.decode(Int.self, forKey: .index)
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(number, forKey: .number)
        try container.encode(title, forKey: .title)
        try container.encode(originalTitle, forKey: .originalTitle)
        try container.encode(releaseDate, forKey: .releaseDate)
        try container.encode(description, forKey: .description)
        try container.encode(pages, forKey: .pages)
        try container.encode(coverURLString, forKey: .cover)
        try container.encode(index, forKey: .index)
    }

    init(
        number: Int,
        title: String,
        originalTitle: String,
        releaseDate: String,
        description: String,
        pages: Int,
        coverURLString: String,
        index: Int
    ) {
        self.number = number
        self.title = title
        self.originalTitle = originalTitle
        self.releaseDate = releaseDate
        self.description = description
        self.pages = pages
        self.coverURLString = coverURLString
        self.index = index
    }

    // MARK: - Derived display properties

    var releaseYear: Int {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "MMM d, yyyy"
        if let date = formatter.date(from: releaseDate) {
            return Calendar(identifier: .gregorian).component(.year, from: date)
        }
        return Int(releaseDate.suffix(4)) ?? 0
    }


    var rating: Double {
        var seed = UInt64(bitPattern: Int64(number)) &+ 0x9E37_79B9_7F4A_7C15
        let raw = Self.splitMix64(&seed)
        let fraction = Double(raw) / Double(UInt64.max)
        let value = 4.0 + fraction
        return (value * 10).rounded() / 10
    }

    private static func splitMix64(_ state: inout UInt64) -> UInt64 {
        state &+= 0x9E37_79B9_7F4A_7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
}
