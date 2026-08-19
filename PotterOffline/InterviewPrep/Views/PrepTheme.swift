import SwiftUI

enum PrepTheme {
    static let ink = Color(red: 0.035, green: 0.055, blue: 0.10)
    static let navy = Color(red: 0.055, green: 0.09, blue: 0.16)
    static let panel = Color(red: 0.09, green: 0.13, blue: 0.21)
    static let teal = Color(red: 0.20, green: 0.88, blue: 0.78)
    static let lime = Color(red: 0.76, green: 0.94, blue: 0.36)
    static let coral = Color(red: 1.0, green: 0.45, blue: 0.38)
}

struct PrepBackground: View {
    var body: some View {
        ZStack {
            PrepTheme.ink
            LinearGradient(
                colors: [PrepTheme.navy.opacity(0.95), PrepTheme.ink, Color.black.opacity(0.94)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            Circle()
                .fill(PrepTheme.teal.opacity(0.09))
                .frame(width: 340, height: 340)
                .blur(radius: 10)
                .offset(x: 190, y: -300)
        }
        .ignoresSafeArea()
    }
}

struct PrepCard<Content: View>: View {
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        content
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 22, style: .continuous)
                    .fill(PrepTheme.panel.opacity(0.94))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 22, style: .continuous)
                    .stroke(.white.opacity(0.07), lineWidth: 1)
            )
    }
}

struct SectionEyebrow: View {
    let text: String
    var color: Color = PrepTheme.teal

    var body: some View {
        Text(text.uppercased())
            .font(.caption2.weight(.black))
            .tracking(1.5)
            .foregroundStyle(color)
    }
}

struct EvidenceChip: View {
    let evidence: EvidenceLevel

    var body: some View {
        Label(evidence.rawValue, systemImage: evidence.symbol)
            .font(.caption2.weight(.bold))
            .foregroundStyle(evidence.tint)
            .padding(.horizontal, 9)
            .padding(.vertical, 6)
            .background(evidence.tint.opacity(0.12), in: Capsule())
            .accessibilityElement(children: .combine)
    }
}

struct CategoryChip: View {
    let category: QuestionCategory

    var body: some View {
        Label(category.shortName, systemImage: category.symbol)
            .font(.caption.weight(.semibold))
            .foregroundStyle(category.tint)
            .padding(.horizontal, 9)
            .padding(.vertical, 6)
            .background(category.tint.opacity(0.12), in: Capsule())
    }
}

struct MasteryDots: View {
    let level: Int

    var body: some View {
        HStack(spacing: 4) {
            ForEach(1...3, id: \.self) { index in
                Capsule()
                    .fill(index <= level ? PrepTheme.lime : .white.opacity(0.14))
                    .frame(width: 12, height: 4)
            }
        }
        .accessibilityLabel("Mastery level \(level) of 3")
    }
}

struct StatTile: View {
    let value: String
    let label: String
    let symbol: String
    let tint: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: symbol)
                .font(.callout.weight(.bold))
                .foregroundStyle(tint)
            Text(value)
                .font(.title2.weight(.black))
                .foregroundStyle(.white)
            Text(label)
                .font(.caption)
                .foregroundStyle(.secondary)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(.white.opacity(0.055), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}

extension View {
    func prepNavigationStyle() -> some View {
        self
            .preferredColorScheme(.dark)
            .tint(PrepTheme.teal)
            .toolbarBackground(PrepTheme.ink.opacity(0.94), for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
    }
}
