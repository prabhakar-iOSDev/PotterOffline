//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import SwiftUI

struct PotterOfflineRootView: View {
    @Bindable var viewModel: BookListViewModel

    var body: some View {
        NavigationStack {
            content
                .navigationTitle("Book Feed")
                .navigationBarTitleDisplayMode(.inline)
                .toolbarBackground(Color.blue, for: .navigationBar)
                .toolbarBackground(.visible, for: .navigationBar)
                
                .navigationDestination(for: Book.self) { book in
                    BookDetailView(book: book)
                }
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) { connectivityPill }
                    ToolbarItem(placement: .topBarTrailing) { sortMenu }
                }
                .searchable(text: $viewModel.searchText, prompt: "Search books")
                .safeAreaInset(edge: .top, spacing: 0) {
                    banner
                        .animation(.default, value: viewModel.banner)
                }
                .task { await viewModel.loadInitial() }
        }
    }

    // MARK: - Content

    @ViewBuilder
    private var content: some View {
        switch viewModel.state {
        case .idle, .loadingInitial:
            ProgressView("Loading library…")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        case .loaded:
            if viewModel.filteredBooks.isEmpty {
                emptyState
            } else {
                bookList
            }
        }
    }

    private var bookList: some View {
        List(viewModel.filteredBooks) { book in
            NavigationLink(value: book) {
                BookRowView(book: book)
            }
        }
        .listStyle(.plain)
        .refreshable { await viewModel.refresh() }
        .animation(.default, value: viewModel.books)
    }

    @ViewBuilder
    private var emptyState: some View {
        if viewModel.isSearching {
            ContentUnavailableView.search(text: viewModel.searchText)
        } else {
            ContentUnavailableView {
                Label("No Books Yet", systemImage: "books.vertical")
            } description: {
                Text(
                    viewModel.isOnline
                        ? "Pull to refresh to fetch the library."
                        : "You're offline and nothing is cached yet. Connect to the internet and try again."
                )
            } actions: {
                Button("Retry") {
                    Task { await viewModel.refresh() }
                }
                .buttonStyle(.borderedProminent)
            }
        }
    }

    // MARK: - Status

    private var connectivityPill: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(viewModel.isOnline ? Color.green : Color.red)
                .frame(width: 8, height: 8)
            Text(viewModel.isOnline ? "Online" : "Offline")
                .font(.caption.weight(.medium))
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(Capsule().fill(.quaternary))
        .accessibilityLabel(viewModel.isOnline ? "Online" : "Offline")
    }

    private var sortMenu: some View {
        Menu {
            Picker("Sort by", selection: $viewModel.sortOrder) {
                ForEach(SortOrder.allCases) { order in
                    Text(order.label).tag(order)
                }
            }
        } label: {
            Label("Sort", systemImage: "arrow.up.arrow.down")
        }
        .accessibilityLabel("Sort books")
    }

    @ViewBuilder
    private var banner: some View {
        switch viewModel.banner {
        case .none:
            EmptyView()
        case .offline:
            StatusBanner(
                icon: "wifi.slash",
                tint: .orange,
                text: "No Internet Connection — showing cached data"
            )
            .transition(.move(edge: .top).combined(with: .opacity))
        case .syncFailed(let message):
            StatusBanner(
                icon: "exclamationmark.triangle.fill",
                tint: .red,
                text: message,
                retryTitle: "Retry",
                onRetry: { Task { await viewModel.retrySync() } }
            )
            .transition(.move(edge: .top).combined(with: .opacity))
        }
    }
}
