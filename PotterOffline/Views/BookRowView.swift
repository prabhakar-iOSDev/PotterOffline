//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import SwiftUI

struct BookRowView: View {
    let book: Book

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            CachedAsyncImage(url: book.coverURL) {
                BookPosterPlaceholder()
            }
            .frame(width: 64, height: 96)
            .clipShape(RoundedRectangle(cornerRadius: 8))

            VStack(alignment: .leading, spacing: 5) {
                Text(book.title)
                    .font(.headline)
                    .lineLimit(2)

                Text("\(book.releaseYear) · \(book.pages) pages")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                HStack(spacing: 4) {
                    Image(systemName: "star.fill")
                        .font(.caption)
                        .foregroundStyle(.yellow)
                    Text(book.rating, format: .number.precision(.fractionLength(1)))
                        .font(.subheadline.weight(.semibold))
                }
            }
            .padding(.top, 2)
        }
        .padding(.vertical, 4)
    }
}

/// Uniform placeholder shown while a poster loads or fails.
struct BookPosterPlaceholder: View {
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 8)
                .fill(Color(.systemGray5))
            Image(systemName: "book.closed")
                .font(.title3)
                .foregroundStyle(.secondary)
        }
    }
}
