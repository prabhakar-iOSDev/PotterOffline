//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import SwiftUI

struct BookDetailView: View {
    let book: Book

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                HStack(alignment: .top, spacing: 16) {
                    CachedAsyncImage(url: book.coverURL) {
                        BookPosterPlaceholder()
                    }
                    .frame(width: 110, height: 165)
                    .clipShape(RoundedRectangle(cornerRadius: 10))

                    VStack(alignment: .leading, spacing: 8) {
                        Label("\(book.releaseYear)", systemImage: "calendar")
                        Label("\(book.pages) pages", systemImage: "book.pages")
                        HStack(spacing: 4) {
                            Image(systemName: "star.fill")
                                .foregroundStyle(.yellow)
                            Text(book.rating, format: .number.precision(.fractionLength(1)))
                        }
                    }
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                }

                Text(book.description)
                    .font(.body)
                    .lineSpacing(3)
            }
            .padding()
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .navigationTitle(book.title)
        .navigationBarTitleDisplayMode(.inline)
    }
}
