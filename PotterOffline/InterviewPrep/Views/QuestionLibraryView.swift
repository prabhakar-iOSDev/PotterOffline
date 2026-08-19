import SwiftUI

enum LibraryFilter: String, CaseIterable, Identifiable {
    case all = "All"
    case mustKnow = "Must know"
    case unmastered = "To learn"
    case bookmarked = "Saved"

    var id: String { rawValue }
}

struct QuestionLibraryView: View {
    @Bindable var store: PrepStore
    @State private var searchText = ""
    @State private var category: QuestionCategory?
    @State private var filter: LibraryFilter = .all

    private var filteredQuestions: [InterviewQuestion] {
        QuestionBank.all.filter { question in
            let matchesSearch = searchText.isEmpty
                || question.prompt.localizedCaseInsensitiveContains(searchText)
                || question.answer.localizedCaseInsensitiveContains(searchText)
            let matchesCategory = category == nil || question.category == category
            let progress = store.progress(for: question.id)
            let matchesFilter: Bool = switch filter {
            case .all: true
            case .mustKnow: question.priority == 3
            case .unmastered: progress.mastery < 2
            case .bookmarked: progress.isBookmarked
            }
            return matchesSearch && matchesCategory && matchesFilter
        }
    }

    var body: some View {
        NavigationStack {
            ZStack {
                PrepBackground()
                ScrollView {
                    LazyVStack(spacing: 12) {
                        filterBar
                        resultHeader
                        ForEach(filteredQuestions) { question in
                            NavigationLink(value: question) {
                                QuestionRow(question: question, progress: store.progress(for: question.id))
                            }
                            .buttonStyle(.plain)
                        }
                        if filteredQuestions.isEmpty { emptyState }
                    }
                    .padding(.horizontal)
                    .padding(.bottom, 28)
                }
            }
            .navigationTitle("Question bank")
            .navigationBarTitleDisplayMode(.large)
            .searchable(text: $searchText, prompt: Text("Search \(QuestionBank.all.count) answers"))
            .navigationDestination(for: InterviewQuestion.self) { question in
                QuestionDetailView(question: question, store: store)
            }
            .prepNavigationStyle()
        }
    }

    private var filterBar: some View {
        VStack(spacing: 12) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(LibraryFilter.allCases) { item in
                        Button {
                            filter = item
                        } label: {
                            Text(item.rawValue)
                                .font(.subheadline.weight(.semibold))
                                .padding(.horizontal, 13)
                                .padding(.vertical, 9)
                                .background(filter == item ? PrepTheme.teal : .white.opacity(0.07), in: Capsule())
                                .foregroundStyle(filter == item ? PrepTheme.ink : .white)
                        }
                    }
                }
            }

            Menu {
                Button("All topics") { category = nil }
                Divider()
                ForEach(QuestionCategory.allCases) { item in
                    Button {
                        category = item
                    } label: {
                        Label(item.rawValue, systemImage: item.symbol)
                    }
                }
            } label: {
                HStack {
                    Label(category?.rawValue ?? "All topics", systemImage: category?.symbol ?? "line.3.horizontal.decrease.circle")
                    Spacer()
                    Image(systemName: "chevron.up.chevron.down")
                        .font(.caption)
                }
                .font(.subheadline.weight(.semibold))
                .padding(12)
                .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 14))
            }
        }
        .padding(.top, 6)
    }

    private var resultHeader: some View {
        HStack {
            Text("\(filteredQuestions.count) questions")
                .font(.caption.weight(.bold))
                .foregroundStyle(.secondary)
            Spacer()
            if category != nil || filter != .all {
                Button("Clear") {
                    category = nil
                    filter = .all
                }
                .font(.caption.weight(.bold))
            }
        }
        .padding(.horizontal, 2)
    }

    private var emptyState: some View {
        ContentUnavailableView {
            Label("No questions found", systemImage: "magnifyingglass")
        } description: {
            Text("Try another topic or clear your filters.")
        }
        .foregroundStyle(.secondary)
        .padding(.top, 60)
    }
}

struct QuestionCollectionView: View {
    let title: String
    let questions: [InterviewQuestion]
    @Bindable var store: PrepStore

    var body: some View {
        ZStack {
            PrepBackground()
            ScrollView {
                LazyVStack(spacing: 12) {
                    ForEach(questions) { question in
                        NavigationLink(value: question) {
                            QuestionRow(question: question, progress: store.progress(for: question.id))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding()
            }
        }
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .navigationDestination(for: InterviewQuestion.self) { question in
            QuestionDetailView(question: question, store: store)
        }
        .prepNavigationStyle()
    }
}

struct QuestionRow: View {
    let question: InterviewQuestion
    let progress: QuestionProgress

    var body: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    CategoryChip(category: question.category)
                    EvidenceChip(evidence: question.evidence)
                    Spacer(minLength: 4)
                    if progress.isBookmarked {
                        Image(systemName: "bookmark.fill")
                            .font(.caption)
                            .foregroundStyle(PrepTheme.lime)
                    }
                }

                Text(question.prompt)
                    .font(.headline)
                    .foregroundStyle(.white)
                    .multilineTextAlignment(.leading)

                HStack(spacing: 9) {
                    Text(question.format.rawValue)
                    Text("•")
                    Text(question.difficulty.rawValue)
                    Spacer()
                    MasteryDots(level: progress.mastery)
                    Image(systemName: "chevron.right")
                        .font(.caption.weight(.bold))
                }
                .font(.caption)
                .foregroundStyle(.secondary)
            }
        }
    }
}

struct QuestionDetailView: View {
    let question: InterviewQuestion
    @Bindable var store: PrepStore
    @State private var selectedOptionID: String?
    @State private var answerRevealed = false

    private var progress: QuestionProgress { store.progress(for: question.id) }
    private var relatedSources: [ResearchSource] {
        PrepResearch.sources.filter { question.sourceIDs.contains($0.id) }
    }

    var body: some View {
        ZStack {
            PrepBackground()
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    heading
                    if question.isQuizReady { miniQuiz }
                    if answerRevealed || !question.isQuizReady { answerSections }
                    masteryCard
                    if !relatedSources.isEmpty { sourcesCard }
                }
                .padding()
                .padding(.bottom, 28)
            }
        }
        .navigationTitle("Answer coach")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    store.toggleBookmark(for: question.id)
                } label: {
                    Image(systemName: progress.isBookmarked ? "bookmark.fill" : "bookmark")
                }
                .accessibilityLabel(progress.isBookmarked ? "Remove bookmark" : "Bookmark question")
            }
        }
        .prepNavigationStyle()
    }

    private var heading: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    CategoryChip(category: question.category)
                    EvidenceChip(evidence: question.evidence)
                }
                Text(question.prompt)
                    .font(.title2.weight(.bold))
                    .foregroundStyle(.white)
                HStack {
                    Label(question.difficulty.rawValue, systemImage: "dial.low")
                    Spacer()
                    Text(question.priorityLabel)
                        .foregroundStyle(question.priority == 3 ? PrepTheme.lime : .secondary)
                }
                .font(.caption.weight(.semibold))
                .foregroundStyle(.secondary)
            }
        }
    }

    private var miniQuiz: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionEyebrow(text: "Test yourself")
                ForEach(question.options) { option in
                    Button {
                        guard selectedOptionID == nil else { return }
                        selectedOptionID = option.id
                        answerRevealed = true
                        store.recordAnswer(questionID: question.id, isCorrect: option.id == question.correctOptionID)
                    } label: {
                        HStack(alignment: .top, spacing: 10) {
                            Text(option.id.answerLetter)
                                .font(.caption.weight(.black))
                                .frame(width: 25, height: 25)
                                .background(optionColor(option.id).opacity(0.18), in: Circle())
                            Text(option.text)
                                .multilineTextAlignment(.leading)
                            Spacer()
                            if let selectedOptionID, option.id == question.correctOptionID {
                                Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                            } else if selectedOptionID == option.id {
                                Image(systemName: "xmark.circle.fill").foregroundStyle(PrepTheme.coral)
                            }
                        }
                        .font(.subheadline)
                        .foregroundStyle(.white)
                        .padding(12)
                        .background(optionColor(option.id).opacity(0.08), in: RoundedRectangle(cornerRadius: 14))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private func optionColor(_ id: String) -> Color {
        guard let selectedOptionID else { return .white }
        if id == question.correctOptionID { return .green }
        if id == selectedOptionID { return PrepTheme.coral }
        return .white
    }

    @ViewBuilder
    private var answerSections: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 8) {
                SectionEyebrow(text: "Strong answer", color: PrepTheme.lime)
                Text(question.answer)
                    .font(.body.weight(.medium))
                    .foregroundStyle(.white)
            }
        }

        PrepCard {
            VStack(alignment: .leading, spacing: 8) {
                SectionEyebrow(text: "Why this is right")
                Text(question.explanation)
                    .foregroundStyle(.white.opacity(0.88))
                    .lineSpacing(3)
            }
        }

        PrepCard {
            VStack(alignment: .leading, spacing: 8) {
                SectionEyebrow(text: "Say it in the room", color: .yellow)
                Text(question.interviewScript)
                    .foregroundStyle(.white)
                    .italic()
                    .lineSpacing(3)
            }
        }

        if let code = question.code {
            PrepCard {
                VStack(alignment: .leading, spacing: 10) {
                    SectionEyebrow(text: "Swift sketch", color: .orange)
                    ScrollView(.horizontal, showsIndicators: false) {
                        Text(code)
                            .font(.system(.caption, design: .monospaced))
                            .foregroundStyle(PrepTheme.lime)
                            .textSelection(.enabled)
                    }
                }
            }
        }

        if !question.pitfalls.isEmpty || !question.followUps.isEmpty {
            PrepCard {
                VStack(alignment: .leading, spacing: 14) {
                    if !question.pitfalls.isEmpty {
                        SectionEyebrow(text: "Avoid")
                        ForEach(question.pitfalls, id: \.self) { item in
                            Label(item, systemImage: "xmark.circle")
                                .foregroundStyle(.white.opacity(0.86))
                        }
                    }
                    if !question.followUps.isEmpty {
                        SectionEyebrow(text: "Likely follow-ups", color: .cyan)
                        ForEach(question.followUps, id: \.self) { item in
                            Label(item, systemImage: "arrow.turn.down.right")
                                .foregroundStyle(.white.opacity(0.86))
                        }
                    }
                }
                .font(.subheadline)
            }
        }
    }

    private var masteryCard: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 12) {
                SectionEyebrow(text: "Confidence check")
                HStack(spacing: 8) {
                    masteryButton(1, title: "Learning")
                    masteryButton(2, title: "Can explain")
                    masteryButton(3, title: "Interview ready")
                }
            }
        }
    }

    private func masteryButton(_ level: Int, title: String) -> some View {
        Button {
            store.setMastery(level, for: question.id)
        } label: {
            VStack(spacing: 5) {
                Image(systemName: progress.mastery >= level ? "checkmark.circle.fill" : "circle")
                Text(title)
                    .font(.caption2)
                    .multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 9)
            .foregroundStyle(progress.mastery >= level ? PrepTheme.lime : .secondary)
            .background(.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(.plain)
    }

    private var sourcesCard: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionEyebrow(text: "Evidence & references")
                ForEach(relatedSources) { source in
                    Link(destination: source.url) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(source.title).font(.subheadline.weight(.semibold))
                                Text(source.publisher).font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Image(systemName: "arrow.up.right.square")
                        }
                    }
                }
            }
        }
    }
}

private extension String {
    var answerLetter: String {
        guard let value = Int(self), value >= 0, value < 26 else { return "•" }
        return String(UnicodeScalar(65 + value)!)
    }
}
