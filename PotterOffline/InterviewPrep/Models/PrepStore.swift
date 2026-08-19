import Foundation
import Observation

struct QuestionProgress: Codable, Equatable {
    var attempts = 0
    var correctAttempts = 0
    var mastery = 0
    var isBookmarked = false
    var lastPracticed: Date?

    var accuracy: Double {
        guard attempts > 0 else { return 0 }
        return Double(correctAttempts) / Double(attempts)
    }
}

@MainActor
@Observable
final class PrepStore {
    private(set) var progress: [String: QuestionProgress]
    private(set) var completedStudyDays: Set<Int>
    private(set) var quizHistory: [Int]
    var selectedQuestionCount = 10

    @ObservationIgnored private let defaults: UserDefaults
    @ObservationIgnored private let progressKey = "tavant-prep.progress.v1"
    @ObservationIgnored private let daysKey = "tavant-prep.days.v1"
    @ObservationIgnored private let historyKey = "tavant-prep.history.v1"

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        progress = Self.decode([String: QuestionProgress].self, from: defaults.data(forKey: progressKey)) ?? [:]
        completedStudyDays = Set(Self.decode([Int].self, from: defaults.data(forKey: daysKey)) ?? [])
        quizHistory = Self.decode([Int].self, from: defaults.data(forKey: historyKey)) ?? []
    }

    var attemptedCount: Int { progress.values.filter { $0.attempts > 0 }.count }
    var masteredCount: Int { progress.values.filter { $0.mastery >= 2 }.count }
    var bookmarkedCount: Int { progress.values.filter(\.isBookmarked).count }
    var overallAccuracy: Double {
        let attempts = progress.values.reduce(0) { $0 + $1.attempts }
        guard attempts > 0 else { return 0 }
        let correct = progress.values.reduce(0) { $0 + $1.correctAttempts }
        return Double(correct) / Double(attempts)
    }

    func progress(for questionID: String) -> QuestionProgress {
        progress[questionID] ?? QuestionProgress()
    }

    func recordAnswer(questionID: String, isCorrect: Bool) {
        var value = progress(for: questionID)
        value.attempts += 1
        if isCorrect { value.correctAttempts += 1 }
        value.mastery = isCorrect ? min(3, value.mastery + 1) : max(0, value.mastery - 1)
        value.lastPracticed = .now
        progress[questionID] = value
        saveProgress()
    }

    func setMastery(_ level: Int, for questionID: String) {
        var value = progress(for: questionID)
        value.mastery = min(3, max(0, level))
        value.lastPracticed = .now
        progress[questionID] = value
        saveProgress()
    }

    func toggleBookmark(for questionID: String) {
        var value = progress(for: questionID)
        value.isBookmarked.toggle()
        progress[questionID] = value
        saveProgress()
    }

    func toggleStudyDay(_ day: Int) {
        if completedStudyDays.contains(day) {
            completedStudyDays.remove(day)
        } else {
            completedStudyDays.insert(day)
        }
        defaults.set(try? JSONEncoder().encode(completedStudyDays.sorted()), forKey: daysKey)
    }

    func recordQuiz(score: Int) {
        quizHistory.insert(score, at: 0)
        quizHistory = Array(quizHistory.prefix(10))
        defaults.set(try? JSONEncoder().encode(quizHistory), forKey: historyKey)
    }

    func reset() {
        progress = [:]
        completedStudyDays = []
        quizHistory = []
        defaults.removeObject(forKey: progressKey)
        defaults.removeObject(forKey: daysKey)
        defaults.removeObject(forKey: historyKey)
    }

    private func saveProgress() {
        defaults.set(try? JSONEncoder().encode(progress), forKey: progressKey)
    }

    private static func decode<T: Decodable>(_ type: T.Type, from data: Data?) -> T? {
        guard let data else { return nil }
        return try? JSONDecoder().decode(type, from: data)
    }
}
