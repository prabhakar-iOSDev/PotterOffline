import Foundation
import SwiftUI

enum QuestionCategory: String, CaseIterable, Codable, Identifiable, Hashable, Sendable {
    case swift = "Swift"
    case concurrency = "Concurrency"
    case swiftUI = "SwiftUI & UIKit"
    case architecture = "Architecture"
    case data = "Networking & Data"
    case quality = "Testing & Performance"
    case coding = "Coding & CS"
    case project = "Project Deep Dive"
    case behavioral = "Tavant & Behavioral"

    var id: String { rawValue }

    var symbol: String {
        switch self {
        case .swift: "swift"
        case .concurrency: "arrow.triangle.2.circlepath"
        case .swiftUI: "rectangle.3.group"
        case .architecture: "square.3.layers.3d"
        case .data: "network"
        case .quality: "gauge.with.dots.needle.50percent"
        case .coding: "chevron.left.forwardslash.chevron.right"
        case .project: "shippingbox"
        case .behavioral: "person.2.wave.2"
        }
    }

    var tint: Color {
        switch self {
        case .swift: .orange
        case .concurrency: .cyan
        case .swiftUI: .indigo
        case .architecture: .purple
        case .data: .blue
        case .quality: .green
        case .coding: .pink
        case .project: .mint
        case .behavioral: .yellow
        }
    }

    var shortName: String {
        switch self {
        case .swiftUI: "UI"
        case .architecture: "Design"
        case .data: "Data"
        case .quality: "Quality"
        case .coding: "Coding"
        case .project: "Project"
        case .behavioral: "Tavant"
        default: rawValue
        }
    }
}

enum QuestionFormat: String, Codable, Hashable, Sendable {
    case multipleChoice = "MCQ"
    case verbal = "Verbal"
    case coding = "Coding"
    case systemDesign = "Design"
    case behavioral = "Behavioral"
}

enum QuestionDifficulty: String, CaseIterable, Codable, Hashable, Sendable {
    case foundation = "Foundation"
    case intermediate = "Intermediate"
    case advanced = "Advanced"
}

enum EvidenceLevel: String, Codable, Hashable, Sendable {
    case reportedAtTavant = "Reported at Tavant"
    case roleAligned = "Role aligned"
    case projectSpecific = "Your project"
    case coreIOS = "Core iOS"

    var symbol: String {
        switch self {
        case .reportedAtTavant: "building.2.crop.circle"
        case .roleAligned: "scope"
        case .projectSpecific: "person.crop.circle.badge.checkmark"
        case .coreIOS: "apple.logo"
        }
    }

    var tint: Color {
        switch self {
        case .reportedAtTavant: .yellow
        case .roleAligned: .cyan
        case .projectSpecific: .mint
        case .coreIOS: .secondary
        }
    }
}

struct AnswerOption: Identifiable, Codable, Hashable, Sendable {
    let id: String
    let text: String
}

struct InterviewQuestion: Identifiable, Codable, Hashable, Sendable {
    let id: String
    let category: QuestionCategory
    let format: QuestionFormat
    let difficulty: QuestionDifficulty
    let evidence: EvidenceLevel
    let priority: Int
    let prompt: String
    let options: [AnswerOption]
    let correctOptionID: String?
    let answer: String
    let explanation: String
    let interviewScript: String
    let pitfalls: [String]
    let followUps: [String]
    let code: String?
    let sourceIDs: [String]

    var isQuizReady: Bool { !options.isEmpty && correctOptionID != nil }
    var priorityLabel: String {
        switch priority {
        case 3: "Must know"
        case 2: "High value"
        default: "Good to know"
        }
    }
}

extension InterviewQuestion {
    static func mcq(
        _ id: String,
        category: QuestionCategory,
        difficulty: QuestionDifficulty = .intermediate,
        evidence: EvidenceLevel = .coreIOS,
        priority: Int = 2,
        prompt: String,
        options: [String],
        correct: Int,
        answer: String,
        explanation: String,
        interviewScript: String,
        pitfalls: [String] = [],
        followUps: [String] = [],
        code: String? = nil,
        sources: [String] = ["apple-docs"]
    ) -> InterviewQuestion {
        let answerOptions = options.enumerated().map { AnswerOption(id: String($0.offset), text: $0.element) }
        return InterviewQuestion(
            id: id,
            category: category,
            format: .multipleChoice,
            difficulty: difficulty,
            evidence: evidence,
            priority: priority,
            prompt: prompt,
            options: answerOptions,
            correctOptionID: String(correct),
            answer: answer,
            explanation: explanation,
            interviewScript: interviewScript,
            pitfalls: pitfalls,
            followUps: followUps,
            code: code,
            sourceIDs: sources
        )
    }

    static func verbal(
        _ id: String,
        category: QuestionCategory,
        format: QuestionFormat = .verbal,
        difficulty: QuestionDifficulty = .intermediate,
        evidence: EvidenceLevel = .coreIOS,
        priority: Int = 2,
        prompt: String,
        answer: String,
        explanation: String,
        interviewScript: String,
        pitfalls: [String] = [],
        followUps: [String] = [],
        code: String? = nil,
        sources: [String] = ["apple-docs"]
    ) -> InterviewQuestion {
        InterviewQuestion(
            id: id,
            category: category,
            format: format,
            difficulty: difficulty,
            evidence: evidence,
            priority: priority,
            prompt: prompt,
            options: [],
            correctOptionID: nil,
            answer: answer,
            explanation: explanation,
            interviewScript: interviewScript,
            pitfalls: pitfalls,
            followUps: followUps,
            code: code,
            sourceIDs: sources
        )
    }
}
