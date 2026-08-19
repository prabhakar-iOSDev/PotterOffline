import Foundation
import Testing
@testable import PotterOffline

@Suite("Interview prep content")
struct InterviewPrepContentTests {
    @Test("Question bank has 90 unique, complete prompts")
    func bankIntegrity() {
        let questions = QuestionBank.all
        #expect(questions.count == 90)
        #expect(Set(questions.map(\.id)).count == questions.count)
        #expect(questions.allSatisfy { !$0.prompt.isEmpty })
        #expect(questions.allSatisfy { !$0.answer.isEmpty })
        #expect(questions.allSatisfy { !$0.explanation.isEmpty })
        #expect(questions.allSatisfy { !$0.interviewScript.isEmpty })
    }

    @Test("Every topic is represented")
    func categoryCoverage() {
        for category in QuestionCategory.allCases {
            #expect(!QuestionBank.questions(in: category).isEmpty, "Missing \(category.rawValue)")
        }
    }

    @Test("Every MCQ has one addressable correct answer")
    func quizIntegrity() {
        #expect(QuestionBank.quizReady.count == 38)
        for question in QuestionBank.quizReady {
            #expect(question.options.count >= 2)
            #expect(question.options.contains { $0.id == question.correctOptionID })
            #expect(Set(question.options.map(\.id)).count == question.options.count)
        }
    }

    @Test("Question and study-plan source references resolve")
    func referencesResolve() {
        let sourceIDs = Set(PrepResearch.sources.map(\.id))
        let questionIDs = Set(QuestionBank.all.map(\.id))
        for question in QuestionBank.all {
            #expect(question.sourceIDs.allSatisfy(sourceIDs.contains))
        }
        for day in PrepResearch.studyPlan {
            #expect(day.questionIDs.allSatisfy(questionIDs.contains))
        }
    }
}

@MainActor
@Suite("PrepStore")
struct PrepStoreTests {
    @Test("Records attempts, mastery, bookmarks and quiz history")
    func recordsProgress() {
        let suite = "PrepStoreTests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = PrepStore(defaults: defaults)

        store.recordAnswer(questionID: "swift-arc", isCorrect: true)
        store.recordAnswer(questionID: "swift-arc", isCorrect: false)
        store.toggleBookmark(for: "swift-arc")
        store.recordQuiz(score: 70)

        let progress = store.progress(for: "swift-arc")
        #expect(progress.attempts == 2)
        #expect(progress.correctAttempts == 1)
        #expect(progress.mastery == 0)
        #expect(progress.isBookmarked)
        #expect(store.quizHistory == [70])
    }

    @Test("Persists progress across store instances")
    func persistence() {
        let suite = "PrepStorePersistence.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }

        let first = PrepStore(defaults: defaults)
        first.setMastery(3, for: "conc-actor")
        first.toggleStudyDay(2)

        let second = PrepStore(defaults: defaults)
        #expect(second.progress(for: "conc-actor").mastery == 3)
        #expect(second.completedStudyDays.contains(2))
    }
}
