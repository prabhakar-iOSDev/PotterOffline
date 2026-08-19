import Foundation

extension QuestionBank {
    static let coding: [InterviewQuestion] = [
        .mcq(
            "code-complexity", category: .coding, difficulty: .foundation, evidence: .reportedAtTavant, priority: 3,
            prompt: "What is the average time complexity of lookup by key in Swift Dictionary?",
            options: ["O(1) average", "O(log n) guaranteed", "O(n log n)", "O(2ⁿ)"], correct: 0,
            answer: "Dictionary lookup is O(1) on average with a good hash distribution; pathological collision behavior can degrade.",
            explanation: "Space is O(n). State assumptions clearly. Tavant software-engineering reports repeatedly include collections, optimization and time-complexity discussion, so narrate both runtime and auxiliary space after coding.",
            interviewScript: "I would say average O(1), not an unconditional guarantee. The Hashable contract and stable keys matter. For n lookups over n values the combined expected time can remain O(n).",
            followUps: ["Array versus Set membership?"],
            sources: ["glassdoor-current", "gfg-2022", "apple-docs"]
        ),
        .verbal(
            "code-two-sum", category: .coding, format: .coding, difficulty: .foundation, evidence: .reportedAtTavant, priority: 3,
            prompt: "Given integers and a target, return indices of two values whose sum is the target.",
            answer: "Scan once while storing value → index. For each value x, check whether target - x has already been seen, then return the stored index and current index.",
            explanation: "Brute force checks all pairs in O(n²) time and O(1) space. The hash-map solution is O(n) expected time and O(n) space. Clarify whether exactly one answer exists, whether the same index may be reused, and expected behavior when none exists.",
            interviewScript: "I will clarify uniqueness and no-solution behavior. The complement only needs prior elements, so one pass avoids using the same index. I will test duplicates like [3,3], negatives and an empty array.",
            code: "func twoSum(_ values: [Int], target: Int) -> (Int, Int)? {\n    var seen: [Int: Int] = [:]\n    for (index, value) in values.enumerated() {\n        if let match = seen[target - value] { return (match, index) }\n        seen[value] = index\n    }\n    return nil\n}",
            sources: ["glassdoor-current", "gfg-process"]
        ),
        .verbal(
            "code-brackets", category: .coding, format: .coding, evidence: .reportedAtTavant, priority: 3,
            prompt: "Validate whether (), [] and {} are balanced and correctly nested.",
            answer: "Push opening brackets on a stack. For each closing bracket, pop and compare its matching opener. The string is valid only if every close matches and the stack ends empty.",
            explanation: "Time is O(n), auxiliary space O(n). A counter cannot handle mixed nesting because it loses opener order. Clarify behavior for non-bracket characters and early-return on mismatch.",
            interviewScript: "The invariant is that the stack contains unmatched openers in encounter order. I test empty input, one unmatched opener, a leading closer, crossing pairs such as ([)] and valid nested input.",
            code: "func isBalanced(_ text: String) -> Bool {\n    let pairs: [Character: Character] = [\")\": \"(\", \"]\": \"[\", \"}\": \"{\"]\n    var stack: [Character] = []\n    for character in text {\n        if \"([{\".contains(character) { stack.append(character) }\n        else if let expected = pairs[character], stack.popLast() != expected { return false }\n    }\n    return stack.isEmpty\n}",
            sources: ["glassdoor-current"]
        ),
        .verbal(
            "code-merge-intervals", category: .coding, format: .coding, difficulty: .intermediate, evidence: .reportedAtTavant, priority: 3,
            prompt: "Merge all overlapping intervals.",
            answer: "Sort by start, seed an output, then merge into the last interval when current.start ≤ last.end; otherwise append a new interval.",
            explanation: "Sorting dominates at O(n log n); the scan is O(n), and output/sort storage depends on implementation. Clarify whether touching intervals merge and validate start ≤ end. A 2026 Tavant candidate report for another engineering role explicitly mentions a Merge Intervals variant, so this is useful company-level coding practice—not evidence of an iOS-specific question.",
            interviewScript: "I will state the overlap rule before coding. Sorting makes all intervals that can overlap the current merged range contiguous. I test empty, one interval, contained ranges, touching bounds and disjoint ranges.",
            code: "func merge(_ input: [(Int, Int)]) -> [(Int, Int)] {\n    let sorted = input.sorted { $0.0 < $1.0 }\n    var result: [(Int, Int)] = []\n    for interval in sorted {\n        guard let last = result.last, interval.0 <= last.1 else {\n            result.append(interval); continue\n        }\n        result[result.count - 1].1 = max(last.1, interval.1)\n    }\n    return result\n}",
            sources: ["glassdoor-current"]
        ),
        .verbal(
            "code-strings", category: .coding, format: .coding, difficulty: .foundation, evidence: .reportedAtTavant, priority: 2,
            prompt: "Count character frequency in a string and return characters sorted by frequency.",
            answer: "Build a [Character: Int] frequency map in one pass, then sort key-value pairs by descending count with a deterministic character tie-breaker.",
            explanation: "Counting is O(n); sorting k unique characters is O(k log k); storage O(k). Swift String indices are not integer offsets because Characters are extended grapheme clusters. Clarify case, whitespace, normalization and whether frequency means Character or Unicode scalar.",
            interviewScript: "I will use Character iteration for user-perceived characters, normalize case only if required, and define tie behavior so tests are stable.",
            code: "func frequencies(_ text: String) -> [(Character, Int)] {\n    var counts: [Character: Int] = [:]\n    for character in text { counts[character, default: 0] += 1 }\n    return counts.sorted { lhs, rhs in\n        lhs.value == rhs.value ? String(lhs.key) < String(rhs.key) : lhs.value > rhs.value\n    }.map { ($0.key, $0.value) }\n}",
            sources: ["glassdoor-current", "gfg-process"]
        ),
        .mcq(
            "code-sorting", category: .coding, evidence: .reportedAtTavant, priority: 2,
            prompt: "Which comparison of merge sort and quicksort is accurate?",
            options: ["Both are always O(n²)", "Merge sort is O(n log n) worst-case; typical quicksort averages O(n log n) but can degrade to O(n²)", "Quicksort requires O(n) output in every implementation and is stable", "Merge sort cannot sort arrays"], correct: 1,
            answer: "Merge sort guarantees O(n log n) time and is naturally stable with O(n) array auxiliary storage; quicksort is average O(n log n), worst O(n²), often in-place and cache-friendly.",
            explanation: "Actual standard-library sort implementation details should not be guessed as a fixed algorithm. Choose by requirements such as stability, memory, data distribution and environment. Tavant reports specifically mention comparing quick and merge sort.",
            interviewScript: "There is no universal winner. I state worst/average complexity, space and stability, then choose against the problem constraints.",
            pitfalls: ["Saying quicksort is always faster"],
            followUps: ["What makes a sort stable?"],
            sources: ["gfg-2022"]
        ),
        .verbal(
            "code-tree", category: .coding, format: .coding, evidence: .reportedAtTavant, priority: 2,
            prompt: "Explain breadth-first and depth-first tree traversal and give an iOS use case.",
            answer: "BFS uses a queue and visits level by level; DFS uses recursion or a stack and explores a branch before backtracking. Both are O(V + E), with different frontier space.",
            explanation: "BFS finds minimum edge-count paths in unweighted graphs and fits level-order org charts. DFS fits recursive view/configuration trees, dependency traversal and cycle detection. Protect against cycles when the structure is a graph rather than a true tree.",
            interviewScript: "I clarify tree versus graph, ordering and depth limits. In Swift I avoid removeFirst on Array for a large BFS queue because shifting is O(n); I use a head index or deque.",
            pitfalls: ["Using recursion without considering deep-stack overflow"],
            followUps: ["How do you detect a graph cycle?"],
            sources: ["glassdoor-current", "gfg-2022"]
        ),
        .verbal(
            "code-lru", category: .coding, format: .systemDesign, difficulty: .advanced, priority: 2,
            prompt: "Design an O(1) LRU cache.",
            answer: "Combine a dictionary from key to node with a doubly linked list ordered by recency. Get/mutation moves a node to the front; capacity overflow removes the tail and dictionary entry.",
            explanation: "Both get and put are O(1), space O(capacity). A production cache also needs thread safety/isolation, total-cost limits, memory-pressure handling and perhaps TTL. NSCache already provides useful eviction semantics but not a strict public LRU contract.",
            interviewScript: "I first define required semantics—strict LRU, capacity, update behavior and concurrency. I keep list and map mutations under one owner, ideally an actor, and test capacity zero, update, promotion and eviction.",
            pitfalls: ["Using only a Dictionary and claiming LRU", "Forgetting to remove both map and list entries"],
            followUps: ["How would an actor affect API design?"]
        ),
        .verbal(
            "code-live", category: .coding, format: .coding, evidence: .reportedAtTavant, priority: 3,
            prompt: "How should you communicate during a live coding round?",
            answer: "Restate the problem, clarify input/edge constraints, propose a correct baseline, identify the bottleneck, choose a data structure, code in small valid steps, test examples and state time/space complexity.",
            explanation: "Candidate reports at Tavant emphasize hands-on code, arrays/collections and optimization. Interviewers often evaluate reasoning and communication as much as final syntax. If blocked, expose what you know and ask a focused question rather than going silent.",
            interviewScript: "Before typing: ‘I see an O(n²) pair scan. If O(n) extra space is allowed, a hash map removes the repeated search. I’ll handle duplicates and return nil when no pair exists.’ After coding, trace one normal and two edge cases aloud.",
            pitfalls: ["Starting code before clarifying", "Claiming complexity without accounting for sort or String indexing"],
            sources: ["glassdoor-current", "gfg-process", "indeed-process"]
        )
    ]
}
