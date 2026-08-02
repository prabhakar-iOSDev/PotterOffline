//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

#if DEBUG
import SwiftUI

enum PreviewSupport {
    static let books: [Book] = [
        Book(
            number: 1,
            title: "Harry Potter and the Sorcerer's Stone",
            originalTitle: "Harry Potter and the Sorcerer's Stone",
            releaseDate: "Jun 26, 1997",
            description: "On his birthday, Harry Potter discovers that he is the son of two well-known wizards, from whom he has inherited magical powers.",
            pages: 223,
            coverURLString: "https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/1.png",
            index: 0
        ),
        Book(
            number: 2,
            title: "Harry Potter and the Chamber of Secrets",
            originalTitle: "Harry Potter and the Chamber of Secrets",
            releaseDate: "Jul 2, 1998",
            description: "Harry Potter and the sophomores investigate a malevolent threat to their Hogwarts classmates.",
            pages: 251,
            coverURLString: "https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/2.png",
            index: 1
        ),
        Book(
            number: 3,
            title: "Harry Potter and the Prisoner of Azkaban",
            originalTitle: "Harry Potter and the Prisoner of Azkaban",
            releaseDate: "Jul 8, 1999",
            description: "Harry's third year of studies at Hogwarts is threatened by Sirius Black's escape from Azkaban prison.",
            pages: 317,
            coverURLString: "https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/3.png",
            index: 2
        ),
    ]

    @MainActor
    static func viewModel() -> BookListViewModel {
        BookListViewModel(
            repository: PreviewBookRepository(),
            networkMonitor: NetworkMonitor(initialIsOnline: true)
        )
    }
}

@MainActor
private final class PreviewBookRepository: BookRepositoryProtocol {
    func loadCachedBooks() async throws -> [Book] { PreviewSupport.books }
    func sync() async -> SyncResult {
        SyncResult(books: PreviewSupport.books, outcome: .syncedFromRemote)
    }
}

#Preview("Home Feed") {
    PotterOfflineRootView(viewModel: PreviewSupport.viewModel())
}

#Preview("Row") {
    List {
        BookRowView(book: PreviewSupport.books[0])
        BookRowView(book: PreviewSupport.books[1])
    }
    .listStyle(.plain)
}
#endif
