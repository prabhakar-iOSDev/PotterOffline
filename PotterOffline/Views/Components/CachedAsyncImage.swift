//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import SwiftUI

struct CachedAsyncImage<Placeholder: View>: View {
    private let url: URL?
    private let placeholder: Placeholder

    init(url: URL?, @ViewBuilder placeholder: () -> Placeholder) {
        self.url = url
        self.placeholder = placeholder()
    }

    var body: some View {
        if let url {
            _CachedAsyncImage(url: url, placeholder: placeholder)
        } else {
            placeholder
        }
    }
}

private struct _CachedAsyncImage<Placeholder: View>: View {
    let url: URL
    let placeholder: Placeholder

    @State private var imageData: Data?
    @State private var failed = false

    var body: some View {
        Group {
            if let imageData, let image = UIImage(data: imageData) {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFill()
            } else if failed {
                placeholder
            } else {
                placeholder
                    .overlay {
                        ProgressView()
                            .controlSize(.small)
                    }
            }
        }
        .task(id: url) {
            await load()
        }
    }

    private func load() async {
        imageData = nil
        failed = false

        if let cached = await ImageCache.shared.data(for: url) {
            imageData = cached
            return
        }

        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            guard !data.isEmpty else {
                failed = true
                return
            }
            await ImageCache.shared.store(data, for: url)
            imageData = data
        } catch {
            failed = true
        }
    }
}
