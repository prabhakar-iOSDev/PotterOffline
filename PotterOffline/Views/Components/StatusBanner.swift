//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import SwiftUI

struct StatusBanner: View {
    let icon: String
    let tint: Color
    let text: String
    var retryTitle: String?
    var onRetry: (() -> Void)?

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: icon)
                .foregroundStyle(tint)
            Text(text)
                .font(.footnote.weight(.medium))
                .frame(maxWidth: .infinity, alignment: .leading)
            if let retryTitle, let onRetry {
                Button(retryTitle, action: onRetry)
                    .font(.footnote.weight(.semibold))
                    .buttonStyle(.bordered)
                    .controlSize(.small)
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 12))
        .overlay(
            RoundedRectangle(cornerRadius: 12)
                .strokeBorder(tint.opacity(0.4))
        )
        .padding(.horizontal)
        .padding(.bottom, 6)
    }
}
