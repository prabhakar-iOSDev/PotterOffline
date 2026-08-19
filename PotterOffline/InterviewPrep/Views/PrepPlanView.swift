import SwiftUI

struct PrepPlanView: View {
    @Bindable var store: PrepStore
    @State private var selection = 0
    @State private var showResetAlert = false

    var body: some View {
        NavigationStack {
            ZStack {
                PrepBackground()
                ScrollView {
                    VStack(alignment: .leading, spacing: 18) {
                        Picker("Game plan section", selection: $selection) {
                            Text("Rounds").tag(0)
                            Text("7-day plan").tag(1)
                            Text("Tavant").tag(2)
                            Text("Sources").tag(3)
                        }
                        .pickerStyle(.segmented)

                        switch selection {
                        case 0: roundsContent
                        case 1: studyContent
                        case 2: companyContent
                        default: sourcesContent
                        }
                    }
                    .padding()
                    .padding(.bottom, 32)
                }
            }
            .navigationTitle("Game plan")
            .navigationBarTitleDisplayMode(.large)
            .prepNavigationStyle()
            .alert("Reset all prep progress?", isPresented: $showResetAlert) {
                Button("Reset", role: .destructive) { store.reset() }
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("Attempts, mastery, bookmarks, study days and quiz history will be removed.")
            }
        }
    }

    private var roundsContent: some View {
        VStack(alignment: .leading, spacing: 16) {
            PrepCard {
                VStack(alignment: .leading, spacing: 10) {
                    SectionEyebrow(text: "Most likely loop")
                    Text("Prepare for depth, not a script.")
                        .font(.title2.weight(.black))
                    Text("Across current and historical candidate reports, the repeatable pattern is technical fundamentals → hands-on/scenario depth → managerial/project ownership → HR. Exact sequence varies by team and seniority.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .lineSpacing(2)
                }
            }

            ForEach(Array(PrepResearch.likelyRounds.enumerated()), id: \.element.id) { index, round in
                HStack(alignment: .top, spacing: 13) {
                    VStack(spacing: 0) {
                        ZStack {
                            Circle().fill(PrepTheme.teal.opacity(0.13))
                            Image(systemName: round.symbol)
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(PrepTheme.teal)
                        }
                        .frame(width: 42, height: 42)
                        if index < PrepResearch.likelyRounds.count - 1 {
                            Rectangle().fill(.white.opacity(0.1)).frame(width: 2, height: 96)
                        }
                    }
                    PrepCard {
                        VStack(alignment: .leading, spacing: 8) {
                            HStack {
                                Text(round.title).font(.headline)
                                Spacer()
                                Text(round.duration).font(.caption.weight(.bold)).foregroundStyle(PrepTheme.lime)
                            }
                            Text(round.focus).font(.subheadline).foregroundStyle(.white.opacity(0.88))
                            Label(round.prep, systemImage: "target")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                    }
                }
            }

            PrepCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionEyebrow(text: "Universal answer stack", color: .yellow)
                    answerRule("1", "Answer", "Give the direct definition or decision first.")
                    answerRule("2", "Trade-off", "Show where it works, where it fails and why.")
                    answerRule("3", "Proof", "Tie it to code you owned, a metric or a real incident.")
                    answerRule("4", "Verify", "Name the test, trace or signal that proves it.")
                }
            }
        }
    }

    private func answerRule(_ number: String, _ title: String, _ detail: String) -> some View {
        HStack(alignment: .top, spacing: 11) {
            Text(number)
                .font(.caption.weight(.black))
                .foregroundStyle(PrepTheme.ink)
                .frame(width: 25, height: 25)
                .background(PrepTheme.lime, in: Circle())
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.subheadline.weight(.bold))
                Text(detail).font(.caption).foregroundStyle(.secondary)
            }
        }
    }

    private var studyContent: some View {
        VStack(alignment: .leading, spacing: 14) {
            PrepCard {
                HStack {
                    VStack(alignment: .leading, spacing: 5) {
                        SectionEyebrow(text: "7-day intensive")
                        Text("\(store.completedStudyDays.count) of 7 complete")
                            .font(.title3.weight(.bold))
                    }
                    Spacer()
                    ProgressView(value: Double(store.completedStudyDays.count), total: 7)
                        .progressViewStyle(.circular)
                        .tint(PrepTheme.lime)
                }
            }

            ForEach(PrepResearch.studyPlan) { day in
                PrepCard {
                    VStack(alignment: .leading, spacing: 11) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 4) {
                                SectionEyebrow(text: "Day \(day.id)", color: store.completedStudyDays.contains(day.id) ? PrepTheme.lime : PrepTheme.teal)
                                Text(day.title).font(.headline)
                            }
                            Spacer()
                            Button {
                                store.toggleStudyDay(day.id)
                            } label: {
                                Image(systemName: store.completedStudyDays.contains(day.id) ? "checkmark.circle.fill" : "circle")
                                    .font(.title2)
                                    .foregroundStyle(store.completedStudyDays.contains(day.id) ? PrepTheme.lime : .secondary)
                            }
                            .accessibilityLabel(store.completedStudyDays.contains(day.id) ? "Mark incomplete" : "Mark complete")
                        }
                        Text(day.focus)
                            .font(.subheadline.weight(.medium))
                        Label(day.task, systemImage: "timer")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        NavigationLink {
                            QuestionCollectionView(
                                title: "Day \(day.id) drill",
                                questions: day.questionIDs.compactMap { QuestionBank.question(id: $0) },
                                store: store
                            )
                        } label: {
                            Text("Open focused set →")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(PrepTheme.teal)
                        }
                    }
                }
            }
        }
    }

    private var companyContent: some View {
        VStack(alignment: .leading, spacing: 16) {
            PrepCard {
                VStack(alignment: .leading, spacing: 11) {
                    SectionEyebrow(text: "Company brief")
                    Text("Tavant is a digital products and services company founded in 2000, headquartered in Santa Clara, with enterprise work across financial services, manufacturing, media & entertainment, real estate, digital businesses and agriculture.")
                        .font(.subheadline)
                        .foregroundStyle(.white.opacity(0.9))
                        .lineSpacing(3)
                    Text("Its stated mission: drive customer success through impactful solutions, expertise, passion and commitment to people and customers.")
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(PrepTheme.lime)
                }
            }

            PrepCard {
                VStack(alignment: .leading, spacing: 12) {
                    SectionEyebrow(text: "Values to prove — not recite", color: .yellow)
                    valueRow("Agility", "A story where requirements changed and you preserved the outcome.")
                    valueRow("Customer focus", "A trade-off explained in user or client impact, not framework preference.")
                    valueRow("Excellence", "Tests, observability and a measured quality improvement.")
                    valueRow("Innovation", "A new approach adopted after a small, evidence-based experiment.")
                    valueRow("Integrity & transparency", "Early risk communication or an honest production postmortem.")
                    valueRow("People & teamwork", "A disagreement resolved through shared criteria and listening.")
                }
            }

            PrepCard {
                VStack(alignment: .leading, spacing: 11) {
                    SectionEyebrow(text: "What the public iOS role signals")
                    skillRow("Core", "Swift, UIKit, SwiftUI, app lifecycle, ARC")
                    skillRow("Architecture", "MVVM, modular/testable code, Combine")
                    skillRow("Data", "Core Data, API integration, offline behavior")
                    skillRow("Quality", "Unit tests, Instruments, debugging and performance")
                    skillRow("Delivery", "Git, CI/CD, certificates and App Store submission")
                    Text("Role listings can change. Match this against your recruiter-provided description before the interview.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            PrepCard {
                VStack(alignment: .leading, spacing: 10) {
                    SectionEyebrow(text: "Evidence legend")
                    legend(.reportedAtTavant, "Directly reported at Tavant or a recurring Tavant process signal; still anecdotal.")
                    legend(.roleAligned, "Predicted from the public iOS role skills and responsibilities.")
                    legend(.projectSpecific, "Derived from the Potter Offline codebase for resume/project defense.")
                    legend(.coreIOS, "High-frequency iOS knowledge, grounded in Apple documentation.")
                }
            }
        }
    }

    private func valueRow(_ value: String, _ proof: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(value).font(.subheadline.weight(.bold))
            Text(proof).font(.caption).foregroundStyle(.secondary)
        }
    }

    private func skillRow(_ label: String, _ detail: String) -> some View {
        HStack(alignment: .top) {
            Text(label)
                .font(.caption.weight(.black))
                .foregroundStyle(PrepTheme.teal)
                .frame(width: 76, alignment: .leading)
            Text(detail).font(.subheadline).foregroundStyle(.white.opacity(0.9))
        }
    }

    private func legend(_ evidence: EvidenceLevel, _ detail: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            EvidenceChip(evidence: evidence)
            Text(detail).font(.caption).foregroundStyle(.secondary)
        }
    }

    private var sourcesContent: some View {
        VStack(alignment: .leading, spacing: 14) {
            PrepCard {
                VStack(alignment: .leading, spacing: 9) {
                    SectionEyebrow(text: "Research method")
                    Text("Source-backed, not prediction theater.")
                        .font(.title3.weight(.black))
                    Text("The bank combines official company facts, current and historical candidate reports, a public iOS listing, Apple primary documentation and direct inspection of this project. Candidate reports are anecdotal and vary by interviewer. No question is guaranteed.")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .lineSpacing(3)
                    Text("Reviewed \(PrepResearch.lastReviewed)")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(PrepTheme.lime)
                }
            }

            ForEach(PrepResearch.sources) { source in
                PrepCard {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(source.title).font(.headline)
                                Text("\(source.publisher) · \(source.dateNote)")
                                    .font(.caption)
                                    .foregroundStyle(PrepTheme.teal)
                            }
                            Spacer()
                            Link(destination: source.url) {
                                Image(systemName: "arrow.up.right.square")
                            }
                        }
                        Text(source.use)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .lineSpacing(2)
                    }
                }
            }

            Button(role: .destructive) { showResetAlert = true } label: {
                Label("Reset all progress", systemImage: "arrow.counterclockwise")
                    .font(.subheadline.weight(.bold))
                    .frame(maxWidth: .infinity)
                    .padding(15)
                    .background(.red.opacity(0.1), in: RoundedRectangle(cornerRadius: 16))
            }
        }
    }
}
