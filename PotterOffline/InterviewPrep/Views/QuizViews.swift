import SwiftUI

private struct QuizPack: Identifiable {
    let id = UUID()
    let questions: [InterviewQuestion]
}

struct QuizSetupView: View {
    @Bindable var store: PrepStore
    @State private var selectedCategories = Set(QuestionCategory.allCases)
    @State private var prioritizeWeakAreas = true
    @State private var pack: QuizPack?

    private var availableCount: Int {
        QuestionBank.quizReady.filter { selectedCategories.contains($0.category) }.count
    }

    var body: some View {
        NavigationStack {
            ZStack {
                PrepBackground()
                ScrollView {
                    VStack(alignment: .leading, spacing: 18) {
                        practiceHero
                        countCard
                        topicsCard
                        modeCard
                        startButton
                        quizHistory
                    }
                    .padding()
                    .padding(.bottom, 28)
                }
            }
            .navigationTitle("Practice lab")
            .navigationBarTitleDisplayMode(.large)
            .prepNavigationStyle()
            .fullScreenCover(item: $pack) { pack in
                NavigationStack {
                    QuizSessionView(questions: pack.questions, store: store, sessionTitle: "Custom drill")
                }
                .preferredColorScheme(.dark)
            }
        }
    }

    private var practiceHero: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionEyebrow(text: "Active recall beats rereading")
                Text("Choose. Commit. Explain.")
                    .font(.system(size: 29, weight: .black, design: .rounded))
                Text("Every answer unlocks the reasoning, an interview-ready script, traps and follow-up questions.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var countCard: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 13) {
                HStack {
                    SectionEyebrow(text: "Session length")
                    Spacer()
                    Text("\(min(store.selectedQuestionCount, availableCount)) questions")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(PrepTheme.lime)
                }
                Slider(
                    value: Binding(
                        get: { Double(store.selectedQuestionCount) },
                        set: { store.selectedQuestionCount = Int($0.rounded()) }
                    ),
                    in: 5...25,
                    step: 5
                )
                .tint(PrepTheme.lime)
                HStack {
                    Text("5 · quick check")
                    Spacer()
                    Text("25 · deep drill")
                }
                .font(.caption2)
                .foregroundStyle(.secondary)
            }
        }
    }

    private var topicsCard: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 13) {
                HStack {
                    SectionEyebrow(text: "Topics")
                    Spacer()
                    Button(selectedCategories.count == QuestionCategory.allCases.count ? "Clear" : "Select all") {
                        if selectedCategories.count == QuestionCategory.allCases.count {
                            selectedCategories.removeAll()
                        } else {
                            selectedCategories = Set(QuestionCategory.allCases)
                        }
                    }
                    .font(.caption.weight(.bold))
                }
                FlowLayout(spacing: 8) {
                    ForEach(QuestionCategory.allCases) { category in
                        let selected = selectedCategories.contains(category)
                        Button {
                            if selected { selectedCategories.remove(category) }
                            else { selectedCategories.insert(category) }
                        } label: {
                            Label(category.shortName, systemImage: selected ? "checkmark.circle.fill" : category.symbol)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(selected ? PrepTheme.ink : category.tint)
                                .padding(.horizontal, 11)
                                .padding(.vertical, 8)
                                .background(selected ? category.tint : category.tint.opacity(0.1), in: Capsule())
                        }
                    }
                }
                Text("\(availableCount) MCQs available in selected topics")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var modeCard: some View {
        PrepCard {
            Toggle(isOn: $prioritizeWeakAreas) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Prioritize weak areas")
                        .font(.subheadline.weight(.bold))
                    Text("Shows low-mastery questions first")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            .tint(PrepTheme.teal)
        }
    }

    private var startButton: some View {
        Button(action: buildQuiz) {
            HStack {
                Label("Start practice", systemImage: "play.fill")
                Spacer()
                Text("~\(max(2, min(store.selectedQuestionCount, availableCount) / 2)) min")
                    .font(.caption.weight(.semibold))
            }
            .font(.headline)
            .foregroundStyle(PrepTheme.ink)
            .padding(17)
            .background(PrepTheme.lime, in: RoundedRectangle(cornerRadius: 18))
        }
        .disabled(availableCount == 0)
        .opacity(availableCount == 0 ? 0.4 : 1)
    }

    private var quizHistory: some View {
        PrepCard {
            VStack(alignment: .leading, spacing: 11) {
                SectionEyebrow(text: "Recent scores")
                if store.quizHistory.isEmpty {
                    Text("Complete your first drill to build a score trend.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                } else {
                    HStack(spacing: 8) {
                        ForEach(Array(store.quizHistory.prefix(6).enumerated()), id: \.offset) { _, score in
                            Text("\(score)%")
                                .font(.caption.weight(.bold))
                                .padding(.horizontal, 9)
                                .padding(.vertical, 7)
                                .background(.white.opacity(0.07), in: Capsule())
                        }
                    }
                }
            }
        }
    }

    private func buildQuiz() {
        var candidates = QuestionBank.quizReady
            .filter { selectedCategories.contains($0.category) }
            .shuffled()
        if prioritizeWeakAreas {
            candidates.sort {
                store.progress(for: $0.id).mastery < store.progress(for: $1.id).mastery
            }
        }
        pack = QuizPack(questions: Array(candidates.prefix(store.selectedQuestionCount)))
    }
}

struct QuizSessionView: View {
    let questions: [InterviewQuestion]
    @Bindable var store: PrepStore
    let sessionTitle: String

    @Environment(\.dismiss) private var dismiss
    @State private var index = 0
    @State private var selectedID: String?
    @State private var score = 0
    @State private var isComplete = false
    @State private var historyRecorded = false

    private var question: InterviewQuestion { questions[index] }
    private var percentScore: Int {
        guard !questions.isEmpty else { return 0 }
        return Int((Double(score) / Double(questions.count) * 100).rounded())
    }

    var body: some View {
        ZStack {
            PrepBackground()
            if isComplete {
                completion
            } else {
                questionContent
            }
        }
        .navigationTitle(sessionTitle)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button("Close") { dismiss() }
            }
        }
        .prepNavigationStyle()
    }

    private var questionContent: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                progressHeader
                PrepCard {
                    VStack(alignment: .leading, spacing: 14) {
                        HStack {
                            CategoryChip(category: question.category)
                            Spacer()
                            EvidenceChip(evidence: question.evidence)
                        }
                        Text(question.prompt)
                            .font(.title3.weight(.bold))
                            .foregroundStyle(.white)
                    }
                }
                options
                if selectedID != nil { feedback }
            }
            .padding()
            .padding(.bottom, 30)
        }
    }

    private var progressHeader: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Question \(index + 1) of \(questions.count)")
                Spacer()
                Text("\(score) correct")
            }
            .font(.caption.weight(.bold))
            .foregroundStyle(.secondary)
            ProgressView(value: Double(index + (selectedID == nil ? 0 : 1)), total: Double(questions.count))
                .tint(PrepTheme.teal)
        }
    }

    private var options: some View {
        VStack(spacing: 10) {
            ForEach(question.options) { option in
                Button {
                    submit(option.id)
                } label: {
                    HStack(alignment: .top, spacing: 12) {
                        Text(option.id.quizLetter)
                            .font(.caption.weight(.black))
                            .frame(width: 28, height: 28)
                            .background(optionTint(option.id).opacity(0.18), in: Circle())
                        Text(option.text)
                            .font(.subheadline.weight(.medium))
                            .multilineTextAlignment(.leading)
                        Spacer()
                        if selectedID != nil && option.id == question.correctOptionID {
                            Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                        } else if selectedID == option.id {
                            Image(systemName: "xmark.circle.fill").foregroundStyle(PrepTheme.coral)
                        }
                    }
                    .foregroundStyle(.white)
                    .padding(14)
                    .background(optionTint(option.id).opacity(selectedID == nil ? 0.07 : 0.11), in: RoundedRectangle(cornerRadius: 17))
                    .overlay(RoundedRectangle(cornerRadius: 17).stroke(optionTint(option.id).opacity(selectedID == nil ? 0.08 : 0.28)))
                }
                .buttonStyle(.plain)
                .disabled(selectedID != nil)
            }
        }
    }

    private var feedback: some View {
        VStack(spacing: 12) {
            PrepCard {
                VStack(alignment: .leading, spacing: 8) {
                    SectionEyebrow(
                        text: selectedID == question.correctOptionID ? "Correct — lock it in" : "Not quite — fix the model",
                        color: selectedID == question.correctOptionID ? .green : PrepTheme.coral
                    )
                    Text(question.explanation)
                        .font(.subheadline)
                        .foregroundStyle(.white.opacity(0.9))
                        .lineSpacing(3)
                }
            }
            PrepCard {
                VStack(alignment: .leading, spacing: 8) {
                    SectionEyebrow(text: "Interview move", color: .yellow)
                    Text(question.interviewScript)
                        .font(.subheadline)
                        .foregroundStyle(.white)
                        .italic()
                        .lineSpacing(3)
                }
            }
            Button(action: advance) {
                HStack {
                    Text(index == questions.count - 1 ? "See results" : "Next question")
                    Spacer()
                    Image(systemName: "arrow.right")
                }
                .font(.headline)
                .foregroundStyle(PrepTheme.ink)
                .padding(16)
                .background(PrepTheme.teal, in: RoundedRectangle(cornerRadius: 17))
            }
        }
    }

    private var completion: some View {
        ScrollView {
            VStack(spacing: 20) {
                Spacer(minLength: 35)
                ZStack {
                    Circle().fill(scoreColor.opacity(0.12))
                    Circle().stroke(scoreColor.opacity(0.2), lineWidth: 2)
                    VStack(spacing: 2) {
                        Text("\(percentScore)%")
                            .font(.system(size: 43, weight: .black, design: .rounded))
                        Text("\(score) / \(questions.count)")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(.secondary)
                    }
                }
                .frame(width: 156, height: 156)
                .foregroundStyle(scoreColor)

                VStack(spacing: 6) {
                    Text(resultTitle).font(.title2.weight(.black))
                    Text(resultMessage)
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.secondary)
                }
                .padding(.horizontal)

                PrepCard {
                    HStack {
                        StatTile(value: "\(percentScore)%", label: "accuracy", symbol: "scope", tint: scoreColor)
                        StatTile(value: "\(store.masteredCount)", label: "mastered", symbol: "checkmark.seal", tint: PrepTheme.lime)
                    }
                }

                Button {
                    dismiss()
                } label: {
                    Text("Finish session")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding(16)
                        .foregroundStyle(PrepTheme.ink)
                        .background(PrepTheme.lime, in: RoundedRectangle(cornerRadius: 17))
                }
                Button {
                    restart()
                } label: {
                    Text("Run it again")
                        .font(.subheadline.weight(.bold))
                }
            }
            .padding()
        }
        .onAppear {
            if !historyRecorded {
                store.recordQuiz(score: percentScore)
                historyRecorded = true
            }
        }
    }

    private var scoreColor: Color {
        if percentScore >= 80 { return PrepTheme.lime }
        if percentScore >= 60 { return .yellow }
        return PrepTheme.coral
    }

    private var resultTitle: String {
        if percentScore >= 80 { return "Interview ready signal" }
        if percentScore >= 60 { return "Good base. Tighten it." }
        return "Useful miss. Review now."
    }

    private var resultMessage: String {
        "Mastery updates automatically. Revisit low-confidence answers in the question bank and explain them aloud."
    }

    private func optionTint(_ id: String) -> Color {
        guard let selectedID else { return .white }
        if id == question.correctOptionID { return .green }
        if id == selectedID { return PrepTheme.coral }
        return .white
    }

    private func submit(_ optionID: String) {
        guard selectedID == nil else { return }
        selectedID = optionID
        let correct = optionID == question.correctOptionID
        if correct { score += 1 }
        store.recordAnswer(questionID: question.id, isCorrect: correct)
    }

    private func advance() {
        if index == questions.count - 1 {
            isComplete = true
        } else {
            index += 1
            selectedID = nil
        }
    }

    private func restart() {
        index = 0
        selectedID = nil
        score = 0
        isComplete = false
        historyRecorded = false
    }
}

private extension String {
    var quizLetter: String {
        guard let value = Int(self), let scalar = UnicodeScalar(65 + value) else { return "•" }
        return String(scalar)
    }
}

private struct FlowLayout: Layout {
    var spacing: CGFloat = 8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let result = layout(proposal: proposal, subviews: subviews)
        return result.size
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let result = layout(proposal: proposal, subviews: subviews)
        for (index, point) in result.points.enumerated() {
            subviews[index].place(at: CGPoint(x: bounds.minX + point.x, y: bounds.minY + point.y), proposal: .unspecified)
        }
    }

    private func layout(proposal: ProposedViewSize, subviews: Subviews) -> (size: CGSize, points: [CGPoint]) {
        let maxWidth = proposal.width ?? 320
        var points: [CGPoint] = []
        var x: CGFloat = 0
        var y: CGFloat = 0
        var lineHeight: CGFloat = 0

        for subview in subviews {
            let size = subview.sizeThatFits(.unspecified)
            if x + size.width > maxWidth && x > 0 {
                x = 0
                y += lineHeight + spacing
                lineHeight = 0
            }
            points.append(CGPoint(x: x, y: y))
            x += size.width + spacing
            lineHeight = max(lineHeight, size.height)
        }
        return (CGSize(width: maxWidth, height: y + lineHeight), points)
    }
}
