import SwiftUI

struct PrepHomeView: View {
    @Bindable var store: PrepStore

    private var readiness: Int {
        guard !QuestionBank.all.isEmpty else { return 0 }
        return Int((Double(store.masteredCount) / Double(QuestionBank.all.count) * 100).rounded())
    }

    private var dailyQuestions: [InterviewQuestion] {
        let unmastered = QuestionBank.quizReady.filter { store.progress(for: $0.id).mastery < 2 }
        let pool = unmastered.isEmpty ? QuestionBank.quizReady : unmastered
        return Array(pool.sorted { $0.priority > $1.priority }.prefix(10))
    }

    private var featured: [InterviewQuestion] {
        ["arch-solid", "conc-actor", "project-walkthrough"]
            .compactMap { QuestionBank.question(id: $0) }
    }

    var body: some View {
        NavigationStack {
            ZStack {
                PrepBackground()
                ScrollView {
                    VStack(alignment: .leading, spacing: 22) {
                        hero
                        stats
                        quickPractice
                        edgeCard
                        topicGrid
                        priorityQuestions
                        researchNote
                    }
                    .padding(.horizontal)
                    .padding(.bottom, 32)
                }
            }
            .navigationTitle("Tavant // iOS")
            .navigationBarTitleDisplayMode(.inline)
            .navigationDestination(for: InterviewQuestion.self) { question in
                QuestionDetailView(question: question, store: store)
            }
            .prepNavigationStyle()
        }
    }

    private var hero: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 18) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 7) {
                        SectionEyebrow(text: "Your interview command center")
                        Text("Make every answer\nproduction-grade.")
                            .font(.system(size: 31, weight: .black, design: .rounded))
                            .foregroundStyle(.white)
                    }
                    Spacer()
                    ZStack {
                        Circle().stroke(.white.opacity(0.09), lineWidth: 8)
                        Circle()
                            .trim(from: 0, to: Double(readiness) / 100)
                            .stroke(PrepTheme.lime, style: StrokeStyle(lineWidth: 8, lineCap: .round))
                            .rotationEffect(.degrees(-90))
                        VStack(spacing: 0) {
                            Text("\(readiness)%").font(.headline.weight(.black))
                            Text("ready").font(.caption2).foregroundStyle(.secondary)
                        }
                    }
                    .frame(width: 78, height: 78)
                    .accessibilityLabel("Readiness \(readiness) percent")
                }

                Text("\(QuestionBank.all.count) researched prompts across Swift, iOS design, coding, your offline-first project, and Tavant-style project depth.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .lineSpacing(2)
            }
        }
    }

    private var stats: some View {
        HStack(spacing: 10) {
            StatTile(value: "\(store.masteredCount)", label: "mastered", symbol: "checkmark.seal.fill", tint: PrepTheme.lime)
            StatTile(value: "\(Int((store.overallAccuracy * 100).rounded()))%", label: "accuracy", symbol: "scope", tint: PrepTheme.teal)
            StatTile(value: "\(store.bookmarkedCount)", label: "saved", symbol: "bookmark.fill", tint: .yellow)
        }
    }

    private var quickPractice: some View {
        NavigationLink {
            QuizSessionView(questions: dailyQuestions, store: store, sessionTitle: "Priority sprint")
        } label: {
            HStack(spacing: 14) {
                ZStack {
                    Circle().fill(PrepTheme.ink.opacity(0.35))
                    Image(systemName: "bolt.fill")
                        .font(.title2)
                        .foregroundStyle(PrepTheme.ink)
                }
                .frame(width: 48, height: 48)
                VStack(alignment: .leading, spacing: 4) {
                    Text("Start a 10-question sprint")
                        .font(.headline)
                    Text("Prioritizes must-know topics you have not mastered")
                        .font(.caption)
                        .foregroundStyle(PrepTheme.ink.opacity(0.7))
                }
                Spacer()
                Image(systemName: "arrow.right")
                    .font(.headline.weight(.bold))
            }
            .foregroundStyle(PrepTheme.ink)
            .padding(16)
            .background(
                LinearGradient(colors: [PrepTheme.teal, PrepTheme.lime], startPoint: .leading, endPoint: .trailing),
                in: RoundedRectangle(cornerRadius: 22, style: .continuous)
            )
        }
        .buttonStyle(.plain)
    }

    private var edgeCard: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 12) {
                SectionEyebrow(text: "Your proof, not just theory", color: .mint)
                HStack(alignment: .top, spacing: 12) {
                    Image(systemName: "shippingbox.fill")
                        .font(.title2)
                        .foregroundStyle(.mint)
                        .frame(width: 42, height: 42)
                        .background(.mint.opacity(0.12), in: RoundedRectangle(cornerRadius: 12))
                    VStack(alignment: .leading, spacing: 5) {
                        Text("Defend Potter Offline")
                            .font(.headline)
                        Text("Use its MVVM + Repository flow, actor-isolated SwiftData store, typed errors, cache fallback and test seams as concrete evidence.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .lineSpacing(2)
                    }
                }
                NavigationLink {
                    QuestionCollectionView(
                        title: "Project deep dive",
                        questions: QuestionBank.questions(in: .project),
                        store: store
                    )
                } label: {
                    Label("Open project defense kit", systemImage: "arrow.up.right")
                        .font(.subheadline.weight(.bold))
                }
            }
        }
    }

    private var topicGrid: some View {
        VStack(alignment: .leading, spacing: 12) {
            heading("Coverage map", trailing: "9 topics")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 11) {
                    ForEach(QuestionCategory.allCases) { category in
                        let questions = QuestionBank.questions(in: category)
                        let mastered = questions.filter { store.progress(for: $0.id).mastery >= 2 }.count
                        NavigationLink {
                            QuestionCollectionView(title: category.rawValue, questions: questions, store: store)
                        } label: {
                            VStack(alignment: .leading, spacing: 14) {
                                Image(systemName: category.symbol)
                                    .font(.title3.weight(.bold))
                                    .foregroundStyle(category.tint)
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(category.shortName)
                                        .font(.subheadline.weight(.bold))
                                        .foregroundStyle(.white)
                                    Text("\(mastered)/\(questions.count) ready")
                                        .font(.caption2)
                                        .foregroundStyle(.secondary)
                                }
                                ProgressView(value: Double(mastered), total: Double(max(1, questions.count)))
                                    .tint(category.tint)
                            }
                            .frame(width: 120, alignment: .leading)
                            .padding(14)
                            .background(PrepTheme.panel, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 18).stroke(category.tint.opacity(0.15)))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
    }

    private var priorityQuestions: some View {
        VStack(alignment: .leading, spacing: 12) {
            heading("Start here", trailing: "High signal")
            ForEach(featured) { question in
                NavigationLink(value: question) {
                    QuestionRow(question: question, progress: store.progress(for: question.id))
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var researchNote: some View {
        PrepCard {
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: "checkmark.shield.fill")
                    .foregroundStyle(PrepTheme.teal)
                VStack(alignment: .leading, spacing: 4) {
                    Text("Evidence-aware prep")
                        .font(.subheadline.weight(.bold))
                    Text("Tavant reports are labeled separately from role-aligned predictions. No source can guarantee your exact questions. Research reviewed \(PrepResearch.lastReviewed).")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private func heading(_ title: String, trailing: String) -> some View {
        HStack {
            Text(title).font(.title3.weight(.bold))
            Spacer()
            Text(trailing).font(.caption.weight(.semibold)).foregroundStyle(.secondary)
        }
    }
}
