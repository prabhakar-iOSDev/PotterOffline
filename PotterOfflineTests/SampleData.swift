//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
@testable import PotterOffline

/// The exact JSON shape returned by https://potterapi-fedeperin.vercel.app/en/books
enum SampleData {
    static let booksJSON = """
    [{"number":1,"title":"Harry Potter and the Sorcerer's Stone","originalTitle":"Harry Potter and the Sorcerer's Stone","releaseDate":"Jun 26, 1997","description":"On his birthday, Harry Potter discovers that he is the son of two well-known wizards, from whom he has inherited magical powers.","pages":223,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/1.png","index":0},{"number":2,"title":"Harry Potter and the Chamber of Secrets","originalTitle":"Harry Potter and the Chamber of Secrets","releaseDate":"Jul 2, 1998","description":"Harry Potter and the sophomores investigate a malevolent threat to their Hogwarts classmates.","pages":251,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/2.png","index":1},{"number":3,"title":"Harry Potter and the Prisoner of Azkaban","originalTitle":"Harry Potter and the Prisoner of Azkaban","releaseDate":"Jul 8, 1999","description":"Harry's third year of studies at Hogwarts is threatened by Sirius Black's escape from Azkaban prison.","pages":317,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/3.png","index":2},{"number":4,"title":"Harry Potter and the Goblet of Fire","originalTitle":"Harry Potter and the Goblet of Fire","releaseDate":"Jul 8, 2000","description":"Hogwarts prepares for the Triwizard Tournament, in which three schools of wizarding will compete.","pages":636,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/4.png","index":3},{"number":5,"title":"Harry Potter and the Order of the Phoenix","originalTitle":"Harry Potter and the Order of the Phoenix","releaseDate":"Jun 21, 2003","description":"In his fifth year at Hogwarts, Harry discovers that many members of the wizarding community do not know the truth about his encounter with Lord Voldemort.","pages":766,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/5.png","index":4},{"number":6,"title":"Harry Potter and the Half-Blood Prince","originalTitle":"Harry Potter and the Half-Blood Prince","releaseDate":"Jul 16, 2005","description":"Harry discovers a powerful book and, while trying to discover its origins, collaborates with Dumbledore in the search for a series of magical objects.","pages":607,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/6.png","index":5},{"number":7,"title":"Harry Potter and the Deathly Hallows","originalTitle":"Harry Potter and the Deathly Hallows","releaseDate":"Jul 21, 2007","description":"Harry, Ron and Hermione go on a dangerous mission to locate and destroy the secret of Voldemort's immortality.","pages":607,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/7.png","index":6},{"number":8,"title":"Harry Potter and the Cursed Child","originalTitle":"Harry Potter and the Cursed Child","releaseDate":"Jul 30, 2016","description":"Harry's second son entered Hogwarts, but in Slytherin.","pages":336,"cover":"https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/8.png","index":7}]
    """

    /// Decodes the sample payload into `Book` values.
    static func books() throws -> [Book] {
        try JSONDecoder().decode([Book].self, from: Data(booksJSON.utf8))
    }
}
