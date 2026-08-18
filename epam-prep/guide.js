// The EPAM Game Plan — research-based interview process guide.
window.GUIDE = [
  {
    id: "process",
    title: "The EPAM Interview Process",
    emoji: "🗺️",
    html: `
      <div class="card">
        <h2>What to expect (from real EPAM interview reports)</h2>
        <p class="subhead">EPAM's loop for senior iOS roles is typically <b>4–5 stages</b>. Reports consistently describe this shape — timing varies by region and client, but the sequence is stable.</p>
        <table class="tbl">
          <tr><th>Stage</th><th>Who</th><th>Length</th><th>What happens</th></tr>
          <tr><td><b>1. HR screen</b></td><td>Recruiter</td><td>30–45 min</td><td>Background, experience, salary expectations, availability/notice period, English level. Sometimes 4–5 short screening questions prepared by the iOS team.</td></tr>
          <tr><td><b>2. Technical interview</b></td><td>EPAM iOS engineer(s)</td><td>90–120 min</td><td>Swift language specifics, memory management, multithreading (GCD/Operations), UIKit (lifecycle, responder chain, Auto Layout), architecture (MVC/MVVM/VIPER), Core Data, unit testing — plus a <b>code sample to review/refactor</b> and often <b>2 live-coding problems</b> (easy-medium algorithms).</td></tr>
          <tr><td><b>3. Client interview</b></td><td>Client team (usually + an EPAM lead)</td><td>45–60 min</td><td>You're staffed onto a client project — this round is technical + behavioral, project discussion, "would we want this person on our team." Client-handling and communication are explicitly assessed.</td></tr>
          <tr><td><b>4. Manager / Resource-manager round</b></td><td>Delivery/Resource manager</td><td>30–60 min</td><td>Motivation, culture fit, agile experience, growth plans, situational questions. Sometimes merged with stage 3.</td></tr>
          <tr><td><b>5. Offer</b></td><td>HR</td><td>—</td><td>Package, onboarding, project allocation (bench is real — projects are allocated after you join).</td></tr>
        </table>
        <p style="margin-top:14px"><b>What EPAM explicitly assesses for iOS</b> (from their own interviewer guidance in reports): the programming language (Swift, ObjC &amp; their specifics) · multithreading (thread, GCD, operations) · UIKit (responder chain, lifecycle, autolayout) · memory management · architecture &amp; patterns · Core Data · unit testing · optional algorithmic problem solving · <b>English speaking</b>.</p>
      </div>
    `
  },
  {
    id: "reported",
    title: "Questions EPAM Actually Asked",
    emoji: "📋",
    html: `
      <div class="card">
        <h2>Verbatim questions reported by EPAM iOS candidates</h2>
        <p class="subhead">Compiled from Glassdoor and community reports of EPAM iOS / Senior iOS interviews. These are the real questions — expect them or close variants.</p>
        <h3>Swift &amp; language</h3>
        <ul>
          <li>Difference between value types and reference types</li>
          <li>Compare/contrast Swift structs and classes</li>
          <li>What are enums? OOP vs POP? GoF patterns you use?</li>
          <li>What is Generics in Swift — show an example</li>
          <li>Access controls in Swift</li>
          <li>Closure capture list — weak vs strong vs unowned</li>
          <li>What is a protocol and how do you use protocols?</li>
        </ul>
        <h3>Memory</h3>
        <ul>
          <li>How do you manage memory in Swift? What is ARC?</li>
          <li>Strong vs weak references; what is a strong reference cycle?</li>
          <li>Memory management: Swift vs Objective-C</li>
        </ul>
        <h3>Multithreading</h3>
        <ul>
          <li>Threads vs GCD vs Operations — when to use what</li>
          <li>Race conditions, deadlocks, priority inversion</li>
          <li>sync vs async; serial vs concurrent queues</li>
          <li>(Newer panels add: structured concurrency, async/await, actors)</li>
        </ul>
        <h3>UIKit &amp; architecture</h3>
        <ul>
          <li>Difference between UIView's frame and bounds</li>
          <li>ViewController lifecycle</li>
          <li>How does Auto Layout work at its core?</li>
          <li>Advantages of using a UIScrollView to build Instagram</li>
          <li>Architecture preferences: MVC / MVVM / VIPER</li>
          <li>Find problems in this code sample and refactor it</li>
          <li>SOLID principles; make this code more testable</li>
        </ul>
        <h3>Live coding (reported at EPAM)</h3>
        <ul>
          <li>Finding the missing number from an ordered collection</li>
          <li>Merge sorted arrays · longest consecutive sequence</li>
          <li>Two-sum style problems · anagram checks · simple algorithmic tasks (2 problems typical)</li>
        </ul>
        <h3>Process &amp; behavioral</h3>
        <ul>
          <li>What strategy do you follow to make a commit and send it to review?</li>
          <li>What do you consider during a code review?</li>
          <li>How do you handle estimation / agile situations?</li>
          <li>Tell me about a time you had a conflict · failed · handled ambiguity (STAR format)</li>
          <li>Mentoring, client handling, remote collaboration</li>
        </ul>
      </div>
    `
  },
  {
    id: "facts",
    title: "EPAM Company Facts",
    emoji: "🏢",
    html: `
      <div class="card">
        <h2>Know the company (HR &amp; manager rounds)</h2>
        <ul>
          <li><b>Founded 1993</b> in Princeton, New Jersey by Arkadiy Dobkin; engineering roots in Belarus — the name originally stood for "Effective Programming for America."</li>
          <li><b>Scale</b>: ~45,000+ engineers, 50+ countries, listed on NYSE (EPAM), revenue ~$4.6–4.9B.</li>
          <li><b>Business model</b>: digital engineering &amp; consulting for enterprise clients (Fortune 1000 / Global 2000) — finance, healthcare, retail, travel, energy, automotive. Long-term client engagements; engineers are typically staffed onto client projects (hence the client round).</li>
          <li><b>Culture signals</b>: engineering DNA first, distributed/remote teams, engineering communities/chapters, strong learning culture (EPAM University, certifications), "act as one team" mentality.</li>
          <li><b>Why this matters for you</b>: as a senior iOS engineer you'll be client-facing — interviews weigh communication, consulting mindset and delivery discipline as much as Swift depth.</li>
        </ul>
        <h3>Quick script</h3>
        <p>"EPAM started in 1993 as a small engineering shop and grew into one of the largest digital engineering firms — around 45,000 engineers serving Fortune 1000 clients. What attracts me is the combination of engineering depth and enterprise client work: I'd be doing senior iOS engineering with real business impact, and the consulting model means constant exposure to new domains."</p>
      </div>
    `
  },
  {
    id: "prep7",
    title: "7-Day Prep Plan",
    emoji: "📅",
    html: `
      <div class="card">
        <h2>One week to game day</h2>
        <div class="guide-step"><div class="step-num">1</div><div><b>Day 1 — Baseline</b><br>Take a 20-question quiz in every category here. Note your weak categories (the Dashboard tracks them automatically). Write your 90-second "tell me about yourself" (Present → Past → Future) and record it.</div></div>
        <div class="guide-step"><div class="step-num">2</div><div><b>Day 2 — Swift + Memory deep dive</b><br>Master Swift Language and Memory Management banks until you score 90%+. Practice explaining ARC, retain cycles and struct-vs-class out loud, not just in MCQs.</div></div>
        <div class="guide-step"><div class="step-num">3</div><div><b>Day 3 — Concurrency</b><br>EPAM's heaviest topic. GCD (queues, groups, barriers), races/deadlocks, then async/await, actors, Sendable. Use Mock Interview mode and say the answers aloud — concurrency vocabulary must roll off the tongue.</div></div>
        <div class="guide-step"><div class="step-num">4</div><div><b>Day 4 — UIKit + Architecture</b><br>frame vs bounds, lifecycle, Auto Layout core, scroll-view question, MVVM/VIPER tradeoffs, SOLID in Swift. Prepare your "refactor this code" checklist (arch-09) — it's EPAM's signature exercise.</div></div>
        <div class="guide-step"><div class="step-num">5</div><div><b>Day 5 — Live coding rehearsal</b><br>Solve the Algorithms bank in Xcode Playgrounds — typed, talking out loud. Two-sum, merge sorted arrays, missing number, anagram, linked list reverse, longest consecutive sequence. Time yourself: 20 min each.</div></div>
        <div class="guide-step"><div class="step-num">6</div><div><b>Day 6 — Behavioral story bank</b><br>Write 6 STAR stories: conflict, failure, tight deadline, ambiguity, mentoring, client pushback. Rehearse each to 90s. Prepare 3 questions per round (beh-11). Review the Game Plan process page.</div></div>
        <div class="guide-step"><div class="step-num">7</div><div><b>Day 7 — Light day + logistics</b><br>Review only your flagged/bookmarked questions. Test camera/mic/editor, prepare your workspace, sleep properly. One quick mock-interview session, then stop.</div></div>
      </div>
    `
  },
  {
    id: "dos",
    title: "Do's & Don'ts",
    emoji: "✅",
    html: `
      <div class="card">
        <h2>In the EPAM interview</h2>
        <h3 class="dos">Do</h3>
        <ul>
          <li>Think out loud — panels grade the reasoning path, especially in the 90–120 min technical.</li>
          <li>Connect answers to real production stories ("in our banking app, we…") — EPAM values consulting experience.</li>
          <li>Ask clarifying questions in live coding before writing code.</li>
          <li>Talk through your refactoring scan: bugs → memory → threading → design → style.</li>
          <li>Mention tools by name (Instruments, Memory Graph, URLProtocol mocks, fastlane match).</li>
          <li>Bring 2–3 smart questions per round (beh-11).</li>
          <li>Be honest about what you don't know — one "I'd look that up / here's how I'd learn it" beats a bluff.</li>
        </ul>
        <h3 class="donts">Don't</h3>
        <ul>
          <li>Don't recite definitions — always attach a "why it matters" or a real example.</li>
          <li>Don't call sync onto a serial queue from itself — literally and figuratively: avoid deadlocking the conversation with rambling answers.</li>
          <li>Don't rewrite the whole code sample in the refactor round — smallest safe steps with tests.</li>
          <li>Don't badmouth previous employers/clients — EPAM is a client-services company.</li>
          <li>Don't skip the English self-assessment — several reports say it's graded.</li>
          <li>Don't ask about salary in the technical round (save logistics for HR/offer).</li>
          <li>Don't end the interview without asking anything.</li>
        </ul>
      </div>
    `
  },
  {
    id: "sources",
    title: "Research Sources",
    emoji: "🔎",
    html: `
      <div class="card">
        <h2>Where this bank came from</h2>
        <p class="subhead">The questions and process details are compiled from public interview reports and EPAM materials (August 2026):</p>
        <ul>
          <li>Glassdoor — EPAM Systems Senior iOS Developer &amp; iOS Developer interview questions/reviews (process stages, verbatim questions: frame vs bounds, Auto Layout core, scroll view/Instagram, memory Swift vs ObjC, protocols, generics, access controls, refactoring round, commit-to-review strategy, estimation questions).</li>
          <li>Reddit r/developers &amp; r/iOSProgramming — EPAM senior interview structure and iOS concurrency/memory question patterns.</li>
          <li>InterviewBit &amp; Unstop — EPAM recruitment process and HR/managerial question lists (behavioral, company questions).</li>
          <li>GeeksforGeeks — EPAM on-campus interview experiences (algorithm rounds: sorts, stacks, binary search, complexity).</li>
          <li>EPAM careers pages — iOS/Swift job requirements (VIPER, GCD, Git, CI/CD, POP, functional programming).</li>
          <li>Interview Query — EPAM hiring process guide (rounds, mission/values questions, ambiguity/collaboration prompts).</li>
          <li>iOS community question banks (Medium compilations, wecreateproblems, startup.jobs senior iOS lists) for the Swift/UIKit/concurrency answer depth.</li>
        </ul>
        <p style="margin-top:10px">Answers were written to be technically precise, current through Swift 5.9/Swift 6-era APIs (async/await, actors, SwiftUI @Observable), and mapped to what EPAM panels have asked. Use them as study material, not verbatim scripts — adapt to your own experience.</p>
      </div>
    `
  }
];
