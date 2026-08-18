window.QB = window.QB || [];

// ───────────────────────── NETWORKING & DATA ─────────────────────────
window.QB.push(
{
  id: "net-01", category: "networking", type: "mcq", difficulty: 1,
  q: 'How does Codable work, and what do you do when JSON keys don\'t match your Swift property names?',
  options: [
    'Codable only works with JSON that exactly matches property names',
    'Codable = Encodable + Decodable; the compiler synthesizes encode/decode from property names. Mismatches are handled with CodingKeys (custom key strings), custom init(from:)/encode(to:), or keyDecodingStrategy (.convertFromSnakeCase)',
    'You must write manual JSONSerialization code',
    'Codable requires properties to be optional'
  ],
  answer: 1,
  explanation: '<p><b>Codable</b> is a typealias for <code>Encodable &amp; Decodable</code>. For simple types the compiler <b>synthesizes</b> the conformance: it maps JSON keys to property names (JSONDecoder) and back (JSONEncoder).</p><p>When keys differ:</p><ul><li><b>CodingKeys</b> enum — explicit key strings per property, or <code>case name = "full_name"</code>.</li><li><b><code>keyDecodingStrategy = .convertFromSnakeCase</code></b> — snake_case APIs map to camelCase automatically (plus <code>.custom</code> for anything weirder).</li><li><b>Custom <code>init(from:)</code></b> — full control: nested containers (<code>nestedContainer</code>, <code>nestedUnkeyedContainer</code>), type coercion (string→int), defaults for missing keys (<code>decodeIfPresent</code>).</li></ul><p>Gotchas: decoding failures throw <code>DecodingError</code> with context — always catch and log the coding path; dates need a strategy (<code>.iso8601</code> or custom formatter) since there is no standard JSON date.</p>',
  interview: '<p>Show the three escalating levels: synthesized → CodingKeys/strategy → custom init(from:). Then name a real messy case you handled (nested payloads, null vs missing, number-as-string). Mention <code>decodeIfPresent</code> for backward compatibility and that you treat decoding errors as first-class API errors in your error taxonomy. If they ask about performance — JSONDecoder is fine; JSONSerialization is only for exotic streaming cases.</p>'
},
{
  id: "net-02", category: "networking", type: "mcq", difficulty: 2,
  q: 'When a GET request returns a cached response, how do you make sure the UI shows fresh data without re-downloading everything?',
  options: [
    'You cannot — clients must always download everything again',
    'Conditional requests: send If-Modified-Since / If-None-Match with the cached ETag/date; the server answers 304 Not Modified and you reuse the cached body, updating only metadata. URLCache does this via URLSession\'s default cache policy',
    'Add a random query parameter so the cache never matches',
    'Disable caching entirely'
  ],
  answer: 1,
  explanation: '<p><b>HTTP conditional requests</b> solve exactly this: the client caches a response along with its validator (<code>ETag</code> or <code>Last-Modified</code>). On the next GET it sends <code>If-None-Match: &lt;etag&gt;</code> (or <code>If-Modified-Since</code>). If unchanged, the server replies <b>304 Not Modified</b> with no body — the client reuses the cached body and refreshes TTL. Cheap, correct, and standard.</p><p>On iOS this is built into <b>URLCache</b> + URLSession: <code>.useProtocolCachePolicy</code> (default) handles ETags transparently; <code>.reloadIgnoringLocalCacheData</code> forces refetch; <code>.returnCacheDataElseLoad</code> serves offline-first.</p><p>For API-driven UIs, combine with a <b>stale-while-revalidate</b> pattern: show cached data instantly, refresh in the background, update the UI when the new payload arrives (perfect for feeds).</p>',
  interview: '<p>Explain ETag/304 in two sentences, then connect to iOS reality: “URLCache does this for me with the default policy; for feeds I layer stale-while-revalidate on top so users never see a spinner.” Mention you can observe cache behavior with <code>URLSessionDelegate</code>/metrics (didFinishCollecting metrics shows <code>isReusedConnection</code>, cache hits via <code>URLSessionTaskMetrics</code>). This answer covers both protocol knowledge and app UX — exactly what a client round wants.</p>'
},
{
  id: "net-03", category: "networking", type: "mcq", difficulty: 2,
  q: 'How do you architect an offline-first feature?',
  options: [
    'Block the UI with an error whenever the network is unavailable',
    'Local store is the source of truth for reads: UI always renders from local data; writes go to a local queue, then sync to the server with retry/backoff; conflicts resolved by policy (last-write-wins, server timestamps, or explicit merge). Network is an enhancement, not a requirement',
    'Cache everything in UserDefaults as JSON strings',
    'Offline-first means downloading the whole database at launch'
  ],
  answer: 1,
  explanation: '<p>Offline-first = the app <b>works fully without a network</b>, and syncs when possible:</p><ul><li><b>Reads</b>: UI binds to the local store (Core Data/SwiftData/Realm/SQLite) — always instant, always available.</li><li><b>Writes</b>: mutate locally immediately (optimistic UI), enqueue an outbound operation with a stable id; a sync engine drains the queue (ordered, idempotent) when connectivity returns (NWPathMonitor / waitsForConnectivity).</li><li><b>Conflict resolution</b>: pick a policy — last-write-wins with server timestamps, version vectors for offline edits, or per-field merge for forms. Server may also return updates the client must apply (bidirectional sync, e.g. notes apps).</li><li><b>Backpressure</b>: cap the queue, batch, deduplicate identical operations, and never block UI on sync.</li></ul><p>Storage choice: Core Data (proven, ecosystem), SwiftData (modern), Realm (sync-friendly), GRDB (SQL power).</p>',
  interview: '<p>This is a <i>design</i> question — structure it: reads → writes → sync → conflicts. Name the tools: NWPathMonitor/Network framework, background URLSession (which survives app suspension), Core Data private contexts. If EPAM\'s client is enterprise (banks/airlines), mention idempotency keys so retries can\'t double-charge. Be ready for “what about conflicts between two devices editing the same note?” — answer: per-field merge or LWW with user-visible resolution.</p>'
},
{
  id: "net-04", category: "networking", type: "mcq", difficulty: 2,
  q: 'EPAM asked about Core Data. Describe its stack and how you keep the UI thread responsive.',
  options: [
    'Core Data is an in-memory dictionary with no concurrency concerns',
    'Stack: NSManagedObjectContext → NSPersistentStoreCoordinator → NSPersistentStore (SQLite/XML). Concurrency: use the viewContext only on the main queue; do heavy work on background contexts (container.newBackgroundContext() or performBackgroundTask), always using perform/performAndWait; save the background context and merge changes into the view context',
    'You should pass NSManagedObject instances between threads freely',
    'Core Data requires manual SQL for every query'
  ],
  answer: 1,
  explanation: '<p>The stack, top to bottom:</p><ul><li><b>NSManagedObjectContext</b> — your working area: fetch, modify, save. Not thread-safe: each context belongs to one queue.</li><li><b>NSPersistentStoreCoordinator</b> — mediates between contexts and stores; serializes store access (historically a concurrency bottleneck; <code>NSPersistentContainer</code> since iOS 10 hides coordinator+setup boilerplate).</li><li><b>NSPersistentStore</b> — the SQLite file (or in-memory for tests!).</li></ul><p><b>Concurrency rules</b>: main-thread UI uses <code>container.viewContext</code> (main-queue confined); heavy imports/queries use <code>container.newBackgroundContext()</code> (private queue); every access inside <code>context.perform { }</code>/<code>performAndWait</code>; <b>never pass NSManagedObject across queues</b> — pass <code>NSManagedObjectID</code> or the object\'s stable identifier instead. Merge via <code>mergeChanges(fromContextDidSave:)</code> or the newer <code>NSManagedObjectContext.didSave</code> notification.</p><p>Modern: SwiftData wraps this stack; you still follow the same actor-isolation discipline.</p>',
  interview: '<p>Draw the stack and then hammer the concurrency contract — passing objects across contexts/queues is the #1 Core Data crash EPAM interviewers have seen in the wild. Add practical points: batch imports with <code>NSBatchInsertRequest</code>, fetchedResultsController (or @FetchRequest) for UI-driven updates, and lightweight migration (<code>NSMigratePersistentStoresAutomaticallyOption</code>) vs heavy migrations with mapping models.</p>'
},
{
  id: "net-05", category: "networking", type: "mcq", difficulty: 2,
  q: 'What\'s the difference between NSCache and UserDefaults, and where should API responses be cached?',
  options: [
    'They are interchangeable',
    'NSCache is an in-memory, thread-safe, auto-evicting cache (evicts under memory pressure) for derived/expensive data — good for images and parsed responses. UserDefaults is a persistent key-value store for small user preferences/settings — never for large or sensitive data. API responses: memory (NSCache) + disk (URLCache or files in Caches)',
    'UserDefaults is encrypted; NSCache is not',
    'NSCache persists across app launches'
  ],
  answer: 1,
  explanation: '<p><b>NSCache</b>: mutable dictionary-like <i>in-memory</i> cache. Thread-safe, and — crucially — it <b>auto-evicts under memory pressure</b> (and on count/cost limits), so it can\'t get your app Jetsam-killed. Store expensive, re-derivable data: decoded images, parsed model objects, rendered text. Not persistent; not guaranteed to keep anything.</p><p><b>UserDefaults</b>: plist-backed <b>persistent</b> storage for small user preferences — flags, settings, last-used values. Misuses to avoid: large blobs (it loads as a whole plist), API response caching (wrong semantics + size), secrets (plaintext!).</p><p><b>Layering for API responses</b>: memory layer (NSCache keyed by URL/request hash) → disk layer (URLCache with capacity set, or files in Caches/ — evicted by the OS, not backed up) → network. URLCache alone often suffices for GETs with proper cache headers.</p>',
  interview: '<p>Name the three-layer answer and each layer\'s failure mode (memory gone on relaunch, Caches evicted by OS, network gone offline). Then the security beat EPAM enterprise clients care about: “tokens and credentials go in the <b>Keychain</b>, never UserDefaults — UserDefaults is plaintext and readable on a jailbroken/backup-exposed device.” This pairing (caching + security) is a frequent EPAM follow-up chain.</p>'
},
{
  id: "net-06", category: "networking", type: "mcq", difficulty: 3,
  q: 'What is SSL pinning, why would you use it, and what are its risks?',
  options: [
    'Pinning makes the app work with self-signed certificates only',
    'The app hardcodes (or embeds) the expected server certificate/public key and rejects any TLS connection whose chain doesn\'t match — defeating MITM attacks even with a rogue CA in the trust store. Risks: pin rotation must ship in app updates (expired pin = outage), and poor implementations break on certificate renewal',
    'Pinning replaces HTTPS entirely',
    'Pinning is automatically handled by ATS'
  ],
  answer: 1,
  explanation: '<p><b>How</b>: during the TLS handshake, your app compares the presented certificate (or its public key, or its hash) against a pinned value shipped in the app. Mismatch → connection refused. Implement via <code>URLSessionDelegate</code> (<code>urlSession(_:didReceive:completionHandler:)</code> — evaluate <code>SecTrust</code> against the pinned cert) or libraries (TrustKit, Alamofire\'s pinning).</p><p><b>Why</b>: corporate proxies, state-level CAs, or a compromised intermediate CA could otherwise mint a valid cert for your domain and MITM traffic — pinning is defense-in-depth beyond the OS trust store.</p><p><b>Risks</b>: pins expire → app-wide outage until a release ships (mitigate: pin the <b>public key</b> not the leaf cert, or pin a backup; provide a pin-update endpoint; allow emergency remote pin updates). Debug builds should disable/loosen pinning or proxies break.</p><p>Note: ATS (App Transport Security) is separate — it enforces HTTPS/strong TLS, not identity pinning.</p>',
  interview: '<p>Cover: what → why (MITM through rogue CA) → the operational trap (pinned cert rotates yearly; ship a backup pin or remote update or you\'ll brick your own app). Mention pinning the public key rather than the leaf certificate, and that you\'d exempt debug builds. If they ask “when is it overkill?” — consumer apps with no sensitive data + standard CAs may not need it; banking/health apps do.</p>'
},
{
  id: "net-07", category: "networking", type: "mcq", difficulty: 2,
  q: 'How do you securely store sensitive data (tokens, passwords) on iOS?',
  options: [
    'In UserDefaults, since the app sandbox protects it',
    'In the Keychain — an encrypted SQLite-backed store managed by the OS (securityd), with per-item access control, the option of biometric-gated access (kSecAccessControl), and persistence across app reinstall. Never plaintext in UserDefaults/files/UserDefaults-synced cloud',
    'Hardcoded in the app binary',
    'In a file under Documents with a .secret extension'
  ],
  answer: 1,
  explanation: '<p><b>Keychain</b> is the answer: items are encrypted with keys held in the Secure Enclave/OS, isolated per app group, and can demand biometrics (<code>kSecAccessControl</code> + <code>kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly</code>). Use high-level wrappers (KeychainSwift, Valet) or the Security framework API directly (SecItemAdd/Copy/Update/Delete).</p><p><b>Rules of thumb</b>:</p><ul><li>Tokens/passwords → Keychain, accessibility <code>...ThisDeviceOnly</code> so backups don\'t carry them.</li><li>Never UserDefaults — plaintext plist, trivial to extract from backups or a jailbroken device.</li><li>Don\'t embed secrets in the app binary — they\'re extractable with strings/hopper; server-side proxy (your backend holds the real secret) is the only real fix.</li><li>App-layer extras: encrypt caches with CryptoKit keys stored in the Keychain, enable <code>NSFileProtectionComplete</code> for on-disk data.</li></ul>',
  interview: '<p>Answer: Keychain + biometric access control, then immediately add “and I know what it doesn\'t protect: the app binary itself — never ship secrets client-side; route through a backend.” Mentioning <code>ThisDeviceOnly</code> accessibility and CryptoKit for data-at-rest shows hands-on security work, which EPAM enterprise clients ask about directly.</p>'
},
{
  id: "net-08", category: "networking", type: "open", difficulty: 2,
  q: 'How do you design a REST client for a real app? (endpoints, errors, retries, auth, observability)',
  explanation: '<p>A production-grade design:</p><ul><li><b>Typed endpoints</b>: <code>protocol APIRequest { associatedtype Response: Decodable; var path: String; var method: HTTPMethod; var query/body… }</code> — one request type per endpoint, so call sites are compile-checked and self-documenting.</li><li><b>One transport</b>: a single URLSession (shared, with a delegate queue), JSONDecoder with snake_case strategy and ISO8601 dates, request/response logging in debug.</li><li><b>Error taxonomy</b>: map to domain errors — <code>.network(URLError)</code>, <code>.server(status, payload)</code>, <code>.decoding(DecodingError)</code>, <code>.unauthorized</code>, <code>.canceled</code>. The UI logic only ever sees semantic errors.</li><li><b>Auth</b>: token header interceptor; on 401 → single-flight refresh (one refresh task, all waiting requests resume on success — avoid refresh storms), retry original request once, else force logout.</li><li><b>Retries</b>: only for idempotent requests (GET), exponential backoff + jitter, respect <code>Retry-After</code>; never auto-retry POST/PUT without idempotency keys.</li><li><b>Observability</b>: URLSessionTaskMetrics (durations per phase), structured logs per request-id, monitor failure rates. (Optional: OpenTelemetry hooks in enterprise setups.)</li></ul>',
  interview: '<p>This is the classic “draw your networking layer” question — whiteboard it: request types → client → session → decode → error mapping, with auth as a side-channel. The differentiators EPAM panels listen for: <b>single-flight token refresh</b>, <b>idempotency for retries</b>, and <b>typed endpoints</b>. Keep it one coherent story, not a feature list.</p>'
},
{
  id: "net-09", category: "networking", type: "open", difficulty: 3,
  q: 'How does a push notification get from your server to a user\'s device, and what do you handle in the app?',
  explanation: '<p>End-to-end flow:</p><ol><li>App registers with APNs and receives a <b>device token</b>; send it to your backend (token rotation! tokens change — handle 410/Unregistered responses).</li><li>Backend POSTs the payload to <b>APNs</b> over HTTP/2 (provider API, auth via token/JWT), targeting device token or topic.</li><li>APNs routes to the device; the OS displays it (if permitted) or wakes the app (with <code>content-available = 1</code> background push, budgeted by the OS).</li><li>App-side: foreground → <code>willPresent</code> to show/modify; background tap → <code>didReceive response</code> to deep-link; silent pushes → <code>didReceiveRemoteNotification(fetchCompletionHandler:)</code> for refresh (rate-limited, not guaranteed).</li><li>Modern: <b>Notification Service Extension</b> (attach images, decrypt/mutate payload before display) + <b>Content Extension</b> (custom UI on long-press).</li></ol><p>Permissions UX: ask contextually (not at launch), explain value, handle denied state gracefully. Also: local notifications (UNUserNotificationCenter) for scheduled/alarm features; Live Activities for ongoing states.</p>',
  interview: '<p>Walk the chain: token → provider API → APNs → device → app hooks, and name the callbacks precisely (willPresent/didReceive). Two senior details: token <b>rotation</b> handling on the backend (stale-token cleanup) and <b>silent pushes are not a sync mechanism</b> — the OS throttles them. If relevant, mention you can measure delivery with MetricKit or your analytics on open events.</p>'
}
);
