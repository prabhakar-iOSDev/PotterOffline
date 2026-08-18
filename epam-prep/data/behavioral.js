window.QB = window.QB || [];

// ───────────────────────── EPAM & BEHAVIORAL ─────────────────────────
window.QB.push(
{
  id: "beh-01", category: "behavioral", type: "mcq", difficulty: 1,
  q: 'What do you know about EPAM? (HR and manager rounds ask this — be ready with facts)',
  options: [
    'EPAM is a small startup from Silicon Valley',
    'EPAM Systems is a global digital engineering and consulting company founded in 1993 (Princeton, NJ; engineering roots in Belarus/Central-Eastern Europe). ~45,000+ engineers across 50+ countries; serves Fortune 1000/Global 2000 clients across finance, healthcare, retail, travel; known for engineering DNA, long-term client partnerships, and distributed delivery teams',
    'EPAM only builds mobile apps',
    'EPAM is a hardware manufacturer'
  ],
  answer: 1,
  explanation: '<p>Company facts that matter for your interview:</p><ul><li><b>Founded 1993</b> by Arkadiy Dobkin (originally “Effective Programming for America” — the name\'s backstory). HQ: Newtown, PA (US); delivery centers across Central/Eastern Europe, India, LATAM, APAC.</li><li><b>Scale</b>: roughly 45–55k employees (recent reports ~45k+), 50+ countries; revenue in the $4.6–4.9B range; public on NYSE (EPAM).</li><li><b>Model</b>: digital platform engineering + consulting for enterprise clients (Fortune 1000/Global 2000) — banking, insurance, healthcare, retail, travel, energy.</li><li><b>Culture</b>: engineering-first DNA, distributed/remote teams, long client engagements; you\'re typically staffed onto a client project after internal interviews (that\'s the “client round”).</li><li>Relevant: strong presence in CEE + India delivery centers; acquisitions in design (Think Company) and consulting.</li></ul>',
  interview: '<p>Don\'t recite a Wikipedia page — pick 3 facts and connect them to you: “I know EPAM was founded in 1993 and has grown into ~45k engineers serving Fortune 1000 clients; the consulting + distributed-team model matches how I like to work.” Also know the client-round reality: after EPAM\'s internal interviews, most roles staff you onto a client engagement — asking about it shows you understand the business model.</p>'
},
{
  id: "beh-02", category: "behavioral", type: "mcq", difficulty: 1,
  q: '“Why EPAM?” — which answer structure works best?',
  options: [
    '“I need a job and you pay well.”',
    'Three beats: (1) what attracts you — engineering culture, global scale, work with enterprise clients on meaningful products; (2) what you bring — your specific iOS experience mapped to their needs (Swift, enterprise apps, distributed teams); (3) what you want next — growth as a senior engineer (mentoring, client-facing work) that EPAM\'s consulting model provides',
    'Praise a random EPAM product by name',
    'Compare EPAM negatively to FAANG'
  ],
  answer: 1,
  explanation: '<p>The “why us” question tests whether you did homework and know your own narrative. The winning shape: <b>attraction → fit → growth</b>.</p><ul><li><b>Attraction</b>: be specific — “EPAM\'s engineering DNA and the way it staffs senior people onto long-term enterprise client work, rather than short gigs, is exactly the environment I thrive in.”</li><li><b>Fit</b>: map your skills to their needs — senior iOS, Swift/UIKit/SwiftUI, architecture patterns, client-facing communication. EPAM sells <i>engineering services</i>, so say you enjoy being the engineer the client trusts.</li><li><b>Growth</b>: what EPAM gives you — breadth across industries, distributed-team leadership, mentoring. Frame it as mutual benefit, not “what I\'ll take.”</li></ul>',
  interview: '<p>Practice this in 60–90 seconds out loud. EPAM HR/manager rounds are warm but structured — they\'re checking cultural fit and motivation. Avoid generic flattery; one specific, researched detail (“I saw your healthcare practice does X” or “your client round model”) beats ten buzzwords.</p>'
},
{
  id: "beh-03", category: "behavioral", type: "mcq", difficulty: 1,
  q: '“Tell me about yourself” — what\'s the right structure for a senior iOS engineer?',
  options: [
    'Your life story from childhood to now',
    'Present → past → future in ~90 seconds: (1) Present: who you are now — senior iOS engineer, X years, what you build/own today; (2) Past: the 2–3 career highlights that got you here, with one metric; (3) Future: why this role/EPAM is the next step. Tech-flavored but human',
    'Read your resume aloud line by line',
    'Only your hobbies and personal life'
  ],
  answer: 1,
  explanation: '<p>Formula: <b>Present → Past → Future</b>, ~90 seconds, one concrete metric minimum.</p><p>Example shape: “I\'m a senior iOS engineer with 7 years building consumer and enterprise apps — currently I lead the iOS side of a banking app used by 2M monthly users, where I own architecture (MVVM + modular kits), CI/CD, and mentoring two juniors. Before that I shipped a travel app from zero to App Store, and earlier I was full-stack, which taught me how mobile fits the wider system. I\'m looking for a role where I can do senior-level iOS work at enterprise scale with client impact — which is what drew me to EPAM.”</p><p>Rules: no resume recital, no childhood, tailor the “future” beat to the role, keep it under 2 minutes, end with a hook (“happy to go deeper on any of these”).</p>',
  interview: '<p>This opens nearly every EPAM round — HR, technical, client, manager. Write your version, record yourself, trim filler. The metric matters: one number (“2M MAU”, “cut crash rate 60%”) anchors everything else. Your intro also seeds the follow-up questions — plant stories you <i>want</i> to tell.</p>'
},
{
  id: "beh-04", category: "behavioral", type: "mcq", difficulty: 2,
  q: 'What is the STAR method, and why does it matter for EPAM\'s behavioral questions?',
  options: [
    'A programming design pattern',
    'Situation → Task → Action → Result: structure stories as (context) → (your responsibility) → (what YOU did, with "I" not "we") → (measurable outcome). It keeps answers specific, evidence-based and time-boxed — exactly what EPAM\'s “tell me about a time…” questions grade',
    'A way to estimate story points',
    'A code review checklist'
  ],
  answer: 1,
  explanation: '<p><b>STAR</b>: <b>S</b>ituation (2 sentences of context — the stage), <b>T</b>ask (what was <i>your</i> responsibility/constraint), <b>A</b>ction (the meat — what you did, why, step by step; use “I”), <b>R</b>esult (outcome with a number when possible: “crash-free rate 99.2% → 99.7%”, “cut build time 40%”).</p><p>Why it works: it forces <b>specifics over generalities</b>, shows ownership (“I” actions), and has a built-in ending so you don\'t ramble. Interviewers score behavioral answers on situation complexity, action quality, and result impact.</p><p>Prep: write 5–7 STAR stories covering EPAM\'s likely prompts — conflict, tight deadline, failure, ambiguity, mentoring, client pushback, technical disagreement, missed estimate. Rehearse each to ~90 seconds; trim, don\'t script.</p>',
  interview: '<p>Prepare one story per theme (the app\'s “Story Bank” — build yours from your real career). Common trap: too much Situation, no measurable Result. A result can be qualitative if honest (“the client renewed the engagement”) — but a number is better. If the interviewer interrupts, that\'s engagement, not rejection — let them steer.</p>'
},
{
  id: "beh-05", category: "behavioral", type: "open", difficulty: 2,
  q: '“Tell me about a time you had a conflict with a teammate/client about a technical decision. How did you handle it?” (EPAM stresses client-handling)',
  explanation: '<p>Structure (STAR) + the four moves interviewers want to see:</p><ol><li><b>Depersonalize</b>: “We disagreed on whether to rewrite the legacy checkout flow vs incremental refactoring.” Frame it as a problem, not a person.</li><li><b>Understand first</b>: “I asked why — his concern was release risk on a revenue-critical screen; mine was maintenance cost. Both were legitimate.” Show you listened and restated their position.</li><li><b>Evidence over authority</b>: “I prototyped the strangler approach on one screen in a day, with tests green, and showed the risk profile — we agreed to migrate screen-by-screen with a rollback flag.” Data/demo beats rank.</li><li><b>Escalate gracefully if needed</b>: “For client disagreements I bring options with tradeoffs, let the client decide with full information, and commit 100% to the decision.” Disagree-and-commit is the senior behavior.</li></ol><p>Result: “we shipped the migration with zero revenue impact and the rewrite was scrapped — trust went up, not down.”</p>',
  interview: '<p>EPAM reviews repeatedly mention “client handling skills” as a screening criterion — they staff you in front of clients. Pick a real story (or a realistic one) and hit the four beats: depersonalize → listen → evidence → commit. Never tell a story where you “won the argument” — the winning story is about the <i>process</i>, not victory.</p>'
},
{
  id: "beh-06", category: "behavioral", type: "open", difficulty: 2,
  q: '“Tell me about a project that failed or went badly. What did you learn?”',
  explanation: '<p>What they\'re testing: honesty, self-awareness, learning loop. Structure:</p><ul><li><b>Pick something real but bounded</b> — a missed deadline, a feature nobody used, a bad technical bet. Not a catastrophic career failure; not a fake humble-brag.</li><li><b>Own your part</b>: “I over-promised the migration timeline because I estimated the happy path and didn\'t account for legacy data edge cases.” Never blame only others.</li><li><b>Show the correction</b>: “Since then I estimate in ranges with explicit assumptions, spike unknown parts first, and report at the first warning sign.” Concrete process change &gt; generic “I learned to communicate.”</li><li><b>Result</b>: “the next migration shipped on time — and the post-mortem became our estimation template.”</li></ul><p>If they ask “what would you do differently?” — mirror the correction, not the regret.</p>',
  interview: '<p>Every EPAM behavioral panel will ask a failure variant — have yours polished. The scoring rubric: did you take ownership? did the lesson change your behavior? is it credible (specifics, numbers)? Avoid “my team failed me” stories entirely; one authentic “here\'s where I was wrong” answer builds more trust than five victories.</p>'
},
{
  id: "beh-07", category: "behavioral", type: "open", difficulty: 2,
  q: '“How do you handle ambiguity or changing requirements mid-project?” (EPAM consulting reality)',
  explanation: '<p>Consulting-grade answer — ambiguity is the default at EPAM:</p><ul><li><b>Stabilize what you can</b>: “I turn ambiguity into questions — I write down what\'s known, what\'s assumed, what\'s unknown, and get the assumptions confirmed in writing or a quick call. Assumptions list becomes the contract.”</li><li><b>Architect for change</b>: isolate volatile parts behind protocols/feature flags; design data models with optionality for evolution (Codable tolerant decoding); avoid speculative over-building — YAGNI is a strategy under uncertainty.</li><li><b>Communicate impact early</b>: when a requirement change arrives, quantify impact (effort, risk, timeline) and present options — absorb, trade, or re-plan — rather than silently absorbing scope creep.</li><li><b>Keep delivering</b>: slice work so each sprint produces value even if direction shifts; never let the team block on a decision that can be deferred.</li></ul>',
  interview: '<p>Example to use: “when our client changed the sync model mid-build, I kept the repository protocol stable so the UI layer was untouched — the change cost 3 days instead of 3 weeks.” That\'s the exact instinct EPAM screens for: engineering for change + calm communication under shifting requirements.</p>'
},
{
  id: "beh-08", category: "behavioral", type: "open", difficulty: 2,
  q: '“Tell me about a time you mentored a junior engineer.” (Senior-level differentiator)',
  explanation: '<p>They\'re testing whether “senior” means scope, not just years. Structure:</p><ul><li><b>Setup</b>: who, what they struggled with, your approach — not just “I answered questions.”</li><li><b>Method</b> (pick real examples): pair programming on their first feature; code reviews with explanations instead of commands; breaking tasks into ramp-up stairs (fix a bug → small feature → own a screen); teaching them to debug (Instruments/LLDB) rather than giving answers; regular 1:1s and honest, kind feedback.</li><li><b>Escalation of ownership</b>: how you handed them ownership gradually and stayed available as a safety net.</li><li><b>Result</b>: “she went from zero iOS to shipping a feature independently in 4 months, and was promoted to mid-level” — growth is the metric.</li></ul><p>Also show you learn from juniors: fresh questions expose stale assumptions — good mentors say this.</p>',
  interview: '<p>EPAM\'s client rounds ask this to see if you\'ll raise the team\'s bar (seniors at EPAM are expected to mentor and lead without formal authority). One vivid story with a growth arc beats a list of nice intentions. If you haven\'t formally mentored, use a real coaching moment — an intern, a teammate learning Swift, a code review that taught someone a pattern.</p>'
},
{
  id: "beh-09", category: "behavioral", type: "open", difficulty: 2,
  q: '“How do you communicate with remote/distributed teams?” (EPAM is globally distributed by default)',
  explanation: '<ul><li><b>Async-first</b>: write things down — ADRs for decisions, RFC-style docs for designs, PR descriptions with context; a decision not written is a decision that will be re-litigated. Use the 24h rule: default to async, escalate to a call only when needed.</li><li><b>Timezone mechanics</b>: overlapping windows with the client/team; handover notes at end of your day; record demos (Loom-style) instead of forcing everyone live; schedule meetings in the overlap window and keep them decision-focused.</li><li><b>Clarity over brevity</b>: explicit asks, deadlines with timezones (“5pm CET”), “what I need from you” at the top of messages; confirm understanding (“so we agree X ships Tuesday?”).</li><li><b>Relationship glue</b>: regular 1:1s, camera-on where culture allows, occasional in-person/social time — trust precedes difficult conversations.</li><li><b>Tools</b>: Slack/Teams for chat, Jira/Linear for work, Confluence/Notion for docs, CI dashboards as shared truth.</li></ul>',
  interview: '<p>EPAM is literally a distributed company (clients in US/Europe, delivery across the globe) — this answer gets graded everywhere in the loop. The one-liner to anchor: “I treat writing as my primary communication channel; meetings are for decisions, not status.” Add a real ritual you ran (daily async standup, handover notes) to make it yours.</p>'
},
{
  id: "beh-10", category: "behavioral", type: "open", difficulty: 1,
  q: '“What are your strengths and weaknesses?”',
  explanation: '<p><b>Strengths</b> — pick 2, make them role-relevant and evidence-backed (one line each): “Architecture judgment — I\'ve led two MVVM-to-modular migrations that cut build times 40%; calm ownership under pressure — I run production incidents end-to-end and document them so they don\'t repeat.”</p><p><b>Weaknesses</b> — one real, work-relevant one + your active mitigation. Good candidates:</p><ul><li>“I can over-engineer for hypothetical scale — I now timebox designs and apply YAGNI until there\'s evidence.”</li><li>“I used to under-document decisions — I introduced ADRs and write decision logs now.”</li><li>“I\'m more comfortable in code than in meetings — I\'ve deliberately taken on client-facing demos to build that muscle.”</li></ul><p>Rules: never “I\'m a perfectionist” (eye-roll bait), never a disqualifying weakness (“I hate working with others”), always pair weakness with a concrete, working mitigation.</p>',
  interview: '<p>This shows up in HR and manager rounds. The mitigation is the answer — the weakness itself barely matters. Practice out loud; it should sound like self-awareness, not confession. If they push (“give me another weakness”), have a second one ready — being asked twice and stalling is a worse look than the weakness.</p>'
},
{
  id: "beh-11", category: "behavioral", type: "open", difficulty: 1,
  q: '“What questions do you have for us?” — what do you ask in each EPAM round?',
  explanation: '<p>Always have 2–3 per round; tailor by audience:</p><ul><li><b>HR/recruiter</b>: “How does staffing work after the internal interviews — when would I meet a client team?”, “What\'s the typical ramp for a new senior hire?”, “Which accounts/clients is the iOS practice strongest in right now?”</li><li><b>Technical (EPAM iOS panel)</b>: “What does the iOS chapter/community look like — how do engineers share knowledge across projects?”, “What would a typical first project involve technically — SwiftUI or UIKit, what architecture?”, “What separates good seniors from great ones here?”</li><li><b>Client round</b>: “What\'s the team makeup — how many iOS engineers, how do mobile and backend split work?”, “What\'s the biggest technical challenge the app faces this year?”, “How does the team decide architecture changes?”</li><li><b>Manager round</b>: “How is performance and growth evaluated for seniors?”, “What does success look like in the first 6 months?”</li></ul><p>Avoid at this stage: salary/vacation logistics (HR round OK), questions answerable by the website, or nothing at all.</p>',
  interview: '<p>Questions are a scored round — they signal engagement and seniority. The iOS-community question is a nice touch at EPAM (they run engineering chapters/communities). Never ask “how did I do?” — it puts interviewers in an awkward spot. Write your questions down; it\'s fine to consult notes.</p>'
},
{
  id: "beh-12", category: "behavioral", type: "open", difficulty: 2,
  q: '“Describe a time you worked under a tight deadline. How did you handle pressure?”',
  explanation: '<p>They\'re testing prioritization + communication under stress (interviewbit/unstop lists EPAM variants of this). Structure:</p><ul><li><b>Situation</b>: real deadline with real stakes (“App Store seasonal freeze: the holiday release had to be submitted by Friday or miss the window”).</li><li><b>Task/constraint</b>: fixed date, fixed quality bar — what was <i>actually</i> fixed vs negotiable.</li><li><b>Actions</b>: triage scope into must/could/cut with the PM; cut the coulds early; parallelize (design/API/UI tracks); front-load the riskiest work; protect the team (no scope creep, clear daily checkpoints); keep stakeholders updated daily so there were no surprises.</li><li><b>Result</b>: shipped on time with the must-haves, phased the rest into the next release; team morale intact because the plan was transparent.</li></ul><p>Bonus if you note what you refused to sacrifice (review, tests, crash-free bar) — “fast and broken” is not the senior answer.</p>',
  interview: '<p>Pick a story where <i>you</i> drove the triage. The graded behaviors: explicit prioritization, early stakeholder communication, and protecting quality — in that order. One strong sentence: “I treat a deadline like a constraint to design around, not an excuse to skip review and tests.”</p>'
},
{
  id: "beh-13", category: "behavioral", type: "open", difficulty: 2,
  q: '“What are your salary expectations / current CTC / notice period?” — how do you handle the HR round numbers?',
  explanation: '<ul><li><b>Research first</b>: EPAM senior iOS rates vary by region (US/Europe/India/LATAM are different bands) — check Glassdoor/Levels/community threads for the location and client domain. Aim to know a market range before the call.</li><li><b>Salary expectation</b>: give a researched <b>range</b> anchored to value, not your current pay: “Based on the role scope and market data for senior iOS in &lt;location&gt;, I\'m targeting X–Y.” If they push for current salary (common in some regions), state total compensation and note it\'s one input, not the anchor.</li><li><b>Notice period</b>: answer factually and briefly; if long (60–90 days in India), volunteer that you\'re flexible (buyout/negotiation) — recruiters screen for this early.</li><li><b>Don\'t negotiate yet</b>: round 1 is screening; hold the detailed negotiation for the offer stage, but never lowball yourself either — the range you give now anchors everything later.</li><li><b>Total picture</b>: ask about the full package — bonus, benefits, bench policy — at the offer stage, not the screen.</li></ul>',
  interview: '<p>This comes in the very first HR call at EPAM (reports mention salary/availability screening). Be warm, precise, and unapologetic: a range is expected. If unsure of numbers, say you\'re “open to a competitive offer in line with the role and market” — but having a researched number is stronger. Keep answers short; this is logistics, not the interview.</p>'
},
{
  id: "beh-14", category: "behavioral", type: "open", difficulty: 2,
  q: 'How good does your English need to be, and how do you handle the English check? (EPAM assesses English in interviews)',
  explanation: '<p>EPAM interviews are conducted in English (international panels/clients), and several Glassdoor reports note English speaking is explicitly assessed. It\'s a <b>communication</b> bar, not a poetry bar:</p><ul><li><b>What they grade</b>: can you explain technical concepts clearly, handle clarifying questions, disagree politely, and be understood without strain? Accuracy &gt; accent; clarity &gt; vocabulary size.</li><li><b>Practice</b>: explain 10 technical topics out loud (ARC, GCD, MVVM…) and record yourself; do a mock with a friend; narrate your coding while solving practice problems (alg-08) — that\'s the hardest skill under pressure.</li><li><b>In the interview</b>: slow down 10%, short sentences, one idea per sentence; if you don\'t understand a question, ask them to repeat/reframe — that\'s normal and shows confidence; use the whiteboard/editor to anchor complex points.</li><li><b>Useful bridges</b>: “Let me make sure I understood — you\'re asking X?”, “I\'d frame it in three parts…”, “A concrete example would be…”.</li></ul>',
  interview: '<p>Even for fluent speakers, technical English under interview pressure degrades — rehearse the bridges and your 90-second intro. If you\'re interviewing in a second language, prep a cheat sheet of 20 technical terms you\'ll definitely use (retain cycle, actor isolation, deadlock, downsampling) so they roll off the tongue.</p>'
}
);
