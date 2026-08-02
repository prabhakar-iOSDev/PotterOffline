//  PotterOffline
//
//  Created by Prabhakar Tiwari on 02/08/26.

import CryptoKit
import Foundation


actor ImageCache {
    static let shared = ImageCache()

    private let memoryCache: NSCache<NSString, NSData>
    private let diskDirectory: URL

    private init() {
        let cache = NSCache<NSString, NSData>()
        cache.countLimit = 100
        cache.totalCostLimit = 25 * 1024 * 1024
        self.memoryCache = cache

        let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        self.diskDirectory = caches.appending(path: "PotterOfflineImageCache", directoryHint: .isDirectory)
        try? FileManager.default.createDirectory(at: diskDirectory, withIntermediateDirectories: true)
    }

    /// Returns cached image data for `url`, if present.
    func data(for url: URL) -> Data? {
        let key = Self.key(for: url)
        if let hit = memoryCache.object(forKey: key as NSString) {
            return hit as Data
        }
        let fileURL = diskDirectory.appending(path: key)
        guard let data = try? Data(contentsOf: fileURL) else { return nil }
        memoryCache.setObject(data as NSData, forKey: key as NSString)
        return data
    }

    /// Stores image data for `url` in memory and on disk.
    func store(_ data: Data, for url: URL) {
        let key = Self.key(for: url)
        memoryCache.setObject(data as NSData, forKey: key as NSString)
        let fileURL = diskDirectory.appending(path: key)
        try? data.write(to: fileURL, options: .atomic)
    }

    /// SHA-256 of the URL string → stable, filesystem-safe cache key.
    private static func key(for url: URL) -> String {
        let digest = SHA256.hash(data: Data(url.absoluteString.utf8))
        return digest.map { String(format: "%02x", $0) }.joined()
    }
}
