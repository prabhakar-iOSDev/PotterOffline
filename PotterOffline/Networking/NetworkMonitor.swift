//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import Foundation
import Network
import Observation

@MainActor
protocol NetworkMonitoring: AnyObject {
    var isOnline: Bool { get }
}

@MainActor
@Observable
final class NetworkMonitor: NetworkMonitoring {
    private(set) var isOnline: Bool

    private let monitor: NWPathMonitor
    private let queue = DispatchQueue(label: "com.potteroffline.NetworkMonitor", qos: .utility)

    init(initialIsOnline: Bool = true) {
        self.isOnline = initialIsOnline
        self.monitor = NWPathMonitor()
    }

    func start() {
        monitor.pathUpdateHandler = { [weak self] path in
            let online = path.status == .satisfied
            Task { @MainActor [weak self] in
                self?.isOnline = online
            }
        }
        monitor.start(queue: queue)
    }

    func stop() {
        monitor.cancel()
    }

    deinit {
        monitor.cancel()
    }
}
