window.QB = window.QB || [];

// ───────────────────────── GIT, CI/CD & PROCESS ─────────────────────────
window.QB.push(
{
  id: "proc-01", category: "process", type: "mcq", difficulty: 1,
  q: 'EPAM asked: “What strategy do you follow to make a commit and send it to review?”',
  options: [
    'Push everything to master at the end of the day',
    'Small, atomic commits with conventional messages (type(scope): summary) on a short-lived branch; self-review the diff before pushing; open a PR with context (what/why/how-tested), green CI, then address review comments with follow-up commits and merge after approval',
    'Commit only when the feature is 100% done, in one giant commit',
    'Merge without review if tests pass'
  ],
  answer: 1,
  explanation: '<p>This was literally asked at EPAM. The professional loop:</p><ul><li><b>Commit hygiene</b>: one logical change per commit (fix, feat, refactor, test separately); message = type(scope): summary + body with <i>why</i>; never mix unrelated changes.</li><li><b>Branch</b>: short-lived feature branch off main (or trunk-based with small PRs); rebase/merge main in first to resolve conflicts early.</li><li><b>Before pushing</b>: self-review your own diff (<code>git diff main...</code>) — catching your own mistakes saves the team\'s time; run the local checks (format, lint, tests).</li><li><b>PR</b>: descriptive title, summary of approach, screenshots/video for UI, test plan, links to tickets; keep it small enough to review in &lt;30 min.</li><li><b>During review</b>: respond to every comment (fix or discuss), push follow-up commits, re-request review; after approval, merge (squash or rebase per team policy) and delete the branch.</li></ul>',
  interview: '<p>Answer chronologically: commit → self-review → PR → CI → address review → merge. The two details that win: <b>atomic commits</b> (bisect-friendly history) and <b>self-review before pushing</b> (respect for reviewers\' time). Mention your real conventions (squash merge? conventional commits?) — it shows you\'ve operated under an actual team policy.</p>'
},
{
  id: "proc-02", category: "process", type: "mcq", difficulty: 2,
  q: 'What\'s the difference between git merge and rebase, and when is rebasing wrong?',
  options: [
    'They are identical operations',
    'Merge joins histories with a merge commit (preserves true history); rebase replays your commits onto the target branch making history linear (cleaner log, no merge commits) — but it rewrites commit SHAs, so never rebase commits that have been pushed and shared with others',
    'Rebase deletes the target branch',
    'Merge is only for remote branches'
  ],
  answer: 1,
  explanation: '<p><b>Merge</b>: creates a merge commit joining two branches. History stays chronological and truthful; logs fill with merge commits on busy repos.</p><p><b>Rebase</b>: replays your commits on top of the target tip — history reads as one linear line. Conflicts resolve per replayed commit. The golden rule: <b>never rewrite published history</b> — rebasing commits others have based work on forces them into a mess (and force-push wars).</p><p>Team conventions: <b>rebase your feature branch onto main before PR</b> (linear, up-to-date), <b>squash-merge or rebase-merge on integration</b> (one clean commit per PR), <b>merge commits when preserving branch context matters</b> (release branches). <code>git pull --rebase</code> for a linear local history.</p>',
  interview: '<p>State the tradeoff: merge = true history; rebase = linear history; the rule = never rewrite shared commits. Then describe what your team actually uses (e.g. “squash-merge on PRs, feature branches rebased onto main daily”) — convention fluency reads better than textbook definitions. EPAM\'s code-review/commit questions are fishing for exactly this.</p>'
},
{
  id: "proc-03", category: "process", type: "mcq", difficulty: 2,
  q: 'Describe a CI/CD pipeline for an iOS app end to end.',
  options: [
    'Copy the .ipa to a shared drive',
    'Trigger on PR: checkout → SwiftLint/format check → build (xcodebuild) → unit tests → snapshot/UI smoke tests. On merge: build + test + archive → code signing (certificates/provisioning via fastlane match) → upload to TestFlight (beta) → staged App Store release; versioned dSYMs uploaded to the crash service at every step',
    'CI is only for Android; iOS builds happen locally',
    'Upload source code to the App Store directly'
  ],
  answer: 1,
  explanation: '<p>The pipeline shape:</p><ul><li><b>PR gate (fast, &lt;15min)</b>: lint/format (SwiftLint/SwiftFormat) → <code>xcodebuild build</code> → unit tests (parallel destinations) → coverage delta on new code → optional snapshot tests.</li><li><b>Merge → beta (automated)</b>: archive (Release config) → <b>code signing</b>: certificates + provisioning profiles via <b>fastlane match</b> (git-backed, encrypted) → upload to <b>TestFlight</b> → notify testers.</li><li><b>Release (gated)</b>: promote the TestFlight build, staged rollout (phased release), crash-free-rate monitoring before 100%.</li><li><b>Every step</b>: dSYMs → Crashlytics/Sentry (<code>upload-symbols</code>); build number from CI (bump_build_number); artifacts cached (derived data, SPM/CocoaPods).</li><li><b>Tooling</b>: GitHub Actions / GitLab CI / Jenkins / Bitrise; fastlane as the automation layer; match for signing; xcodebuild or xcbeautify for readable logs.</li></ul><p>Code-signing is the uniquely iOS pain point: identities, certificates, profiles, push entitlements — automate it or it eats your week.</p>',
  interview: '<p>Draw the two loops: PR gate (fast feedback) and release train (automated to TestFlight). Emphasize <b>code signing via match</b> and <b>dSYM upload automation</b> — the two places pipelines break in real life. EPAM JDs list Jenkins/CI-CD explicitly, so name your actual stack (GitHub Actions vs Jenkins) and why.</p>'
},
{
  id: "proc-04", category: "process", type: "mcq", difficulty: 2,
  q: 'How do you release an app to the App Store, and how do you handle a critical bug found right after release?',
  options: [
    'There is no way to roll back an App Store release',
    'Normal path: archive → App Store Connect → TestFlight beta → submit for review → phased release. For a critical bug: pause the phased rollout, ship a hotfix (expedited review request for critical fixes), or — if the bug is server/feature-flag controlled — kill the flag/roll back the backend change without a release',
    'Release by emailing the binary to users',
    'You must wait 90 days between releases'
  ],
  answer: 1,
  explanation: '<p><b>Release path</b>: build &amp; archive → upload via fastlane/Xcode → App Store Connect → TestFlight (internal/external beta) → App Review → release with <b>phased rollout</b> (1% → 100% over 7 days, pausable at any step).</p><p><b>Critical bug playbook</b> (in order of speed):</p><ol><li><b>Remote kill</b>: feature-flag off or backend rollback — minutes, no release needed (this is why flags exist — see des-05).</li><li><b>Stop the bleeding</b>: pause phased release so the broken version doesn\'t reach more users.</li><li><b>Hotfix</b>: fix on a hotfix branch → CI → TestFlight → <b>expedited review</b> request (available for critical bugs; App Review often accelerates) → release as the next version. Versioning: patch bump, full regression on the fix, post-incident review.</li></ol><p>Prevention: phased releases + release-over-release crash monitoring are the standard safety net.</p>',
  interview: '<p>The senior answer leads with the <b>non-release options</b> (flags, backend rollback, pause rollout) — juniors jump straight to “ship a hotfix.” Then the hotfix mechanics (expedited review, patch version). Mention you\'ve done a phased rollout — that\'s the industry-standard practice an EPAM interviewer will nod at.</p>'
},
{
  id: "proc-05", category: "process", type: "mcq", difficulty: 2,
  q: 'How do you estimate a feature (EPAM asked about estimation), and what do you do when you realize you\'ll miss the deadline?',
  options: [
    'Double every estimate and hope',
    'Estimate with the team via story points (relative sizing, planning poker) or T-shirt sizes — decompose the feature, compare against known references, include unknowns/buffer. On slippage: surface it immediately, re-scope (cut non-essentials), renegotiate with the PM/client, don\'t silently cut quality — communicate early and offer options',
    'Estimates are legally binding contracts',
    'Only the tech lead estimates'
  ],
  answer: 1,
  explanation: '<p><b>Estimating</b>: relative, not absolute — story points sized against reference stories (planning poker); T-shirt sizes for epics. Decompose to small tasks (&lt;1 day ideal), account for testing, review, unknown-risk spikes. Velocity (points/sprint) calibrates the team over time. Estimates are forecasts with assumptions — state the assumptions.</p><p><b>When at risk</b>: the professional move is <b>early, honest escalation</b>:</p><ul><li>Tell the PM/client at first warning sign (not after the deadline) with evidence.</li><li>Offer options: cut scope (drop nice-to-haves), split delivery (MVP first), add help if parallelizable, or slip the date with a credible new plan.</li><li>Never silently pad quality down (skip tests, skip review) — that debt lands later, usually at the worst time.</li><li>Post-mortem: what was mis-estimated? feed that back into future estimates.</li></ul>',
  interview: '<p>EPAM reviewers report being asked “how I\'d solve estimation problems in an agile environment” — so cover both halves: how you estimate (relative sizing, team-based) and how you handle slippage (early escalation with options). The sentence that lands: “a slipped date is a planning problem; a surprise is a trust problem — so I make sure the first never becomes the second.”</p>'
},
{
  id: "proc-06", category: "process", type: "mcq", difficulty: 2,
  q: 'What do you look at when reviewing someone\'s code? (EPAM asked: “what things need to be considered during code review?”)',
  options: [
    'Only whether the formatting is consistent',
    'Correctness & edge cases → security (injection, secrets, unsafe data handling) → performance (main-thread work, allocations, N+1) → design (SOLID, testability, naming) → tests (meaningful coverage of new behavior) → concurrency (races, retain cycles, thread hops) — with comments that are kind, specific, and actionable',
    'Whether the author is more senior than me',
    'Line count and code golf elegance'
  ],
  answer: 1,
  explanation: '<p>A prioritized review checklist:</p><ol><li><b>Correctness</b>: logic, edge cases, off-by-ones, nil paths, error handling — the bugs first.</li><li><b>Memory & concurrency</b>: retain cycles (<code>[weak self]</code>), shared mutable state, UI on main, blocking calls, races.</li><li><b>Security</b>: secrets in code, unvalidated input, insecure storage, logging sensitive data.</li><li><b>Performance</b>: main-thread work, repeated allocations, unbounded caches, missing reuse.</li><li><b>Design & maintainability</b>: SRP, protocol seams (testability), naming, duplication, dead code.</li><li><b>Tests</b>: do they cover the new behavior and the tricky branches? are they deterministic?</li></ol><p>Soft skills: reviews are for the code, not the person — ask questions (“what happens when X is nil?”) instead of commands, praise good work, and accept that reviewers miss things too. Speed matters: review within a day, keep PRs small so reviews stay small.</p>',
  interview: '<p>EPAM lead-level interviews ask this verbatim. Give the prioritized order (correctness → memory/threading → security → perf → design → tests) and the human bit (kind, specific, question-first). A personal touch — “I always run the branch and try to break it before commenting” — separates people who <i>do</i> reviews from people who recite them.</p>'
},
{
  id: "proc-07", category: "process", type: "open", difficulty: 2,
  q: 'Walk me through your agile workflow on a real team: ceremonies, roles, how work flows from idea to release.',
  explanation: '<p>A grounded, end-to-end description:</p><ul><li><b>Ideation & backlog</b>: product/PO collects requirements; refinement sessions split epics into stories with acceptance criteria; spikes for unknowns.</li><li><b>Sprint planning</b>: team picks from a prioritized backlog based on velocity (story points); each story gets a definition-of-ready (designs, API contract, ACs).</li><li><b>Execution</b>: daily standup (yesterday/today/blockers, 15 min); work in small vertical slices; pair/mob programming where it pays; PRs with review (proc-01/proc-06); CI gates.</li><li><b>Demo & retro</b>: sprint review (demo to stakeholders, collect feedback) → retrospective (what to keep/change, concrete action items, tracked to completion).</li><li><b>Release cadence</b>: CI/CD to TestFlight per merge; phased production rollout; monitor crash-free rate and funnels; hotfix path (proc-04).</li><li><b>My role as senior</b>: unblock the team, guard quality (reviews, test strategy), raise technical risks early to the PM, and keep ceremonies useful (kill meetings that aren\'t).</li></ul><p>Mention scaling flavors if relevant (SAFe for big clients, kanban for support-heavy teams) — EPAM serves both.</p>',
  interview: '<p>This often comes in round 1–3 as “how do you work day-to-day?” — describe YOUR real process, name the ceremonies, and add one honest improvement you drove (“we moved to vertical slices and cycle time dropped from 9 to 4 days”). The senior differentiator: you describe the <i>flow</i> and where quality gates live, not just the meeting names.</p>'
}
);
