import Foundation

enum QuestionBank {
    static let all: [InterviewQuestion] = swift + concurrency + ui + architecture + data + quality + coding + project + behavioral

    static var quizReady: [InterviewQuestion] { all.filter(\.isQuizReady) }

    static func questions(in category: QuestionCategory) -> [InterviewQuestion] {
        all.filter { $0.category == category }
    }

    static func question(id: String) -> InterviewQuestion? {
        all.first { $0.id == id }
    }
}
