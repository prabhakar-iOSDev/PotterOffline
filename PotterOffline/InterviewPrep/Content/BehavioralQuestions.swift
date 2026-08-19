import Foundation

extension QuestionBank {
    static let behavioral: [InterviewQuestion] = [
        .verbal(
            "beh-intro", category: .behavioral, format: .behavioral, evidence: .reportedAtTavant, priority: 3,
            prompt: "Tell me about yourself.",
            answer: "Use Present → Proof → Fit in 60–90 seconds: current iOS scope and years, two role-relevant strengths, one quantified project outcome, and why this Tavant role is the logical next step.",
            explanation: "Candidate reports repeatedly list introduction and resume/project depth. Do not narrate your entire education and employment history. Every claim becomes a follow-up, so mention only technologies you can defend and replace placeholders with facts from your actual resume.",
            interviewScript: "‘I’m an iOS developer with [X years] building [product/domain] apps in Swift. My strongest areas are [Swift/UI architecture] and [networking/concurrency], and recently I [owned action] that improved [measured result]. I also built an offline-first SwiftUI app with MVVM, SwiftData and structured concurrency, which sharpened how I design resilient, testable features. I’m now looking to own broader mobile outcomes in Tavant’s client-focused digital product work.’",
            pitfalls: ["Inventing a metric", "Listing ten frameworks with no outcome", "Starting with personal biography"],
            followUps: ["What exactly did you own?", "Which project best represents your level?"],
            sources: ["gfg-2022", "glassdoor-current"]
        ),
        .verbal(
            "beh-why-tavant", category: .behavioral, format: .behavioral, evidence: .reportedAtTavant, priority: 3,
            prompt: "Why do you want to join Tavant?",
            answer: "Connect specific company facts to your evidence and future contribution: digital products/services, customer success, complex enterprise domains, and values such as agility, customer focus, innovation and teamwork.",
            explanation: "Tavant's official mission is driving customer success through impactful solutions; it works across financial services, manufacturing, media/entertainment, real estate, digital businesses and agriculture. Avoid claiming details about the exact client or project unless the interviewer confirms them.",
            interviewScript: "‘Tavant stands out because it combines digital product engineering with deep industry problems rather than treating mobile as an isolated screen layer. Your mission around customer success and values of agility, innovation and teamwork match how I work: I build resilient features, make trade-offs visible and collaborate across product, API and QA. This iOS role’s focus on modern Swift, architecture, quality and end-to-end delivery is where I can contribute immediately while growing in enterprise-scale product work.’",
            pitfalls: ["Saying only brand, salary or location", "Reciting every value", "Pretending to know the assigned client"],
            followUps: ["Which Tavant industry interests you?", "Why leave your current role?"],
            sources: ["tavant-story", "tavant-products", "gfg-2022"]
        ),
        .verbal(
            "beh-project-role", category: .behavioral, format: .behavioral, evidence: .reportedAtTavant, priority: 3,
            prompt: "What was your role and contribution in your current project?",
            answer: "Separate team outcome from personal ownership. State scope, a difficult constraint, your decision, collaborators, measurable result and what you learned.",
            explanation: "Tavant reports consistently emphasize current-project architecture and individual responsibilities. Interviewers probe vague ‘we’ answers. Be honest about what you led, implemented, reviewed or supported and prepare a diagram plus one trade-off.",
            interviewScript: "‘The team’s goal was [outcome]. I personally owned [feature/layer] from design through release. The main constraint was [fact], so I evaluated [options] and chose [decision] because [trade-off]. I aligned with [partners], added [tests/monitoring], and the result was [real metric]. If repeating it, I would [specific improvement].’",
            pitfalls: ["Taking credit for the whole team", "No measurable or observable result"],
            followUps: ["What code did you personally write?", "What disagreement occurred?"],
            sources: ["glassdoor-current", "gfg-process", "gfg-2022"]
        ),
        .verbal(
            "beh-conflict", category: .behavioral, format: .behavioral, priority: 3,
            prompt: "Tell me about a technical disagreement.",
            answer: "Use STAR-L: explain context and shared goal, your responsibility, how you surfaced options/data and listened, the decision/result, and the learning.",
            explanation: "A strong answer demonstrates low ego and technical judgment. Disagree with an approach, not a person. Show that you can commit after a decision and revisit based on evidence. Tavant's official values of teamwork, transparency and customer focus provide a useful fit link.",
            interviewScript: "‘We disagreed on [architecture]. I first restated our shared constraints, then wrote a short comparison covering delivery time, testability and migration risk. We ran a small spike and reviewed it with [roles]. The data supported [choice/compromise]. I documented the decision and helped implement it; [result]. I learned to surface decision criteria before advocating a tool.’",
            pitfalls: ["Portraying the other person as incompetent", "A story where you simply escalated until you won"],
            followUps: ["What if the final choice was not yours?"],
            sources: ["tavant-story"]
        ),
        .verbal(
            "beh-production", category: .behavioral, format: .behavioral, priority: 3,
            prompt: "Tell me about a production issue you resolved.",
            answer: "Show calm ownership: detect/triage, assess user impact, mitigate, investigate with evidence, fix and verify, communicate, then prevent recurrence.",
            explanation: "Choose a real issue you understand technically. Quantify scope and recovery if possible. Distinguish immediate mitigation from root-cause correction. Never reveal confidential customer data; anonymize the domain while preserving technical detail.",
            interviewScript: "‘After release, [signal] showed [impact]. I paused rollout/disabled the feature, used [crash trace/log/metric] to isolate [root cause], and shipped [minimal fix]. We verified [metric] recovered, kept stakeholders updated at [cadence], and added [test/monitor/guardrail]. The lesson was [specific process change].’",
            pitfalls: ["Saying you have never caused or handled an issue", "No prevention step"],
            followUps: ["How did you prioritize mitigation versus diagnosis?"]
        ),
        .verbal(
            "beh-deadline", category: .behavioral, format: .behavioral, priority: 2,
            prompt: "How do you handle an aggressive deadline without sacrificing quality?",
            answer: "Clarify the outcome, split must-have from optional scope, identify non-negotiable quality/security checks, expose risks early, deliver vertically, use flags/phased rollout and schedule explicit debt follow-up.",
            explanation: "The best answer is not ‘work longer.’ Show prioritization and stakeholder communication. Quality is risk-based: payment correctness, data integrity and privacy cannot be traded like polish. Measure rollout and retain a rollback path.",
            interviewScript: "‘I make the trade-off visible with scope, risk and date options. I protect tests around critical logic and observability, cut low-value scope, ship behind a flag to a small cohort, and log any temporary compromise with an owner and due date. I escalate before the deadline is missed, not after.’",
            pitfalls: ["Promising all scope at full quality on an impossible date"],
            followUps: ["Give a real example where you cut scope"]
        ),
        .verbal(
            "beh-weakness", category: .behavioral, format: .behavioral, priority: 2,
            prompt: "What is a genuine weakness you are working on?",
            answer: "Choose a real, non-fatal pattern; show self-awareness, a concrete system you use to improve it and evidence of progress. Do not disguise a strength as a weakness.",
            explanation: "A good topic might be over-investing in implementation before aligning, presenting too much technical detail to non-engineers, or hesitating to delegate. Avoid a core-role disqualifier such as being careless with testing.",
            interviewScript: "‘I used to go too deep on implementation before confirming decision criteria. I now start larger changes with a one-page problem/options note and a 15-minute alignment review. On my last two features that caught an API assumption before coding and reduced rework. I still watch for it when a problem is technically interesting.’",
            pitfalls: ["‘I am a perfectionist’ with no evidence", "A weakness unrelated to any workplace behavior"],
            followUps: ["What feedback led you to recognize this?"]
        ),
        .verbal(
            "beh-client", category: .behavioral, format: .behavioral, evidence: .roleAligned, priority: 2,
            prompt: "A client asks for a technically risky feature. What do you do?",
            answer: "Understand the business outcome, explain risk in impact terms, propose safer options with effort/trade-offs, document the decision, and escalate only when security, compliance or integrity requires it.",
            explanation: "Tavant is a digital products and services company with customer success at its mission, so client communication matters. Customer focus is not blind agreement; it is helping the customer succeed with transparent engineering judgment.",
            interviewScript: "‘I first ask what outcome and date drive the request. I translate the risk into user, cost and operational impact, then offer a safe minimum, a robust option and a time-boxed spike. We agree acceptance/rollback criteria in writing. I never bypass privacy or security controls to satisfy a date.’",
            pitfalls: ["Saying no without understanding the outcome", "Agreeing and hiding the risk"],
            followUps: ["What if the client still chooses the risky option?"],
            sources: ["tavant-story", "tavant-products"]
        ),
        .verbal(
            "beh-logistics", category: .behavioral, format: .behavioral, evidence: .reportedAtTavant, priority: 2,
            prompt: "How should you answer notice period, compensation and commitment questions?",
            answer: "Be exact, calm and consistent. Give contractual notice, realistic earliest start, current/expected compensation in the requested structure, and explain interest in role scope—not desperation or unverifiable competing offers.",
            explanation: "Candidate reports show HR discussions about background, previous company, notice and expected compensation. An older trainee report mentions a two-year bond, but that does not establish a current policy for this role. Ask for any commitment terms in writing and evaluate them carefully.",
            interviewScript: "‘My contractual notice is [X], and based on [approved leave/buyout only if real], my realistic start is [date]. My expectation is [range], based on role scope and total compensation, and I’m open to understanding the complete structure. Before deciding, I’d like written clarity on fixed/variable pay, employment entity, location, notice, probation and any service agreement.’",
            pitfalls: ["Giving different numbers to recruiter and HR", "Agreeing verbally to terms you have not reviewed"],
            followUps: ["What would make you accept our offer?"],
            sources: ["indeed-process", "gfg-2022", "glassdoor-current"]
        ),
        .verbal(
            "beh-questions", category: .behavioral, format: .behavioral, priority: 3,
            prompt: "What should you ask the interviewer?",
            answer: "Ask questions that reveal success criteria, actual work, engineering quality, client/team interface and process. Pick three based on who is interviewing you.",
            explanation: "Strong options: ‘What would excellent performance look like in 90 days?’ ‘Is this a product or client-specific team, and what is the current iOS stack?’ ‘What technical problem will this person own first?’ ‘How are architecture decisions, tests and releases handled?’ ‘What has caused recent production pain?’ ‘What are the remaining rounds and timeline?’",
            interviewScript: "For an engineering panel: ‘What trade-off is the iOS team debating now?’ For a manager: ‘How do you balance client commitments with engineering quality?’ For HR: ‘Can you clarify employment type, team/location, remaining stages and feedback timeline?’ Close by asking whether any concern about your fit needs clarification.",
            pitfalls: ["Asking only about perks in the technical round", "Asking facts clearly answered in the job description"],
            followUps: ["Which answer would be a warning sign?"]
        )
    ]
}
