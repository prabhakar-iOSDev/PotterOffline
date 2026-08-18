# 🎯 EPAM iOS Interview Prep

An offline-capable interview prep app for the **Senior Software Engineer — iOS** role at **EPAM Systems**, built from deep research of EPAM interview reports (Glassdoor, Reddit, InterviewBit/Unstop, GeeksforGeeks, EPAM careers pages, iOS community question banks).

## What's inside

- **119 questions** across 11 categories — Swift Language, Memory Management, Concurrency, UIKit, Architecture & Testing, Networking & Data, Performance, Algorithms & Live Coding, Mobile System Design, Git/CI/CD & Process, EPAM & Behavioral.
- **79 MCQs** with instant feedback + **model answer explanations** + a **"how to answer this in the live interview"** tip on every single question.
- **40 open-ended questions** (the exact kind a panel asks out loud) with structured model answers.
- **Practice Quiz** — by category, weakest topics, wrong answers, or random 20. Keyboard shortcuts (1–4 to answer, Enter to continue).
- **Study Bank** — browse/filter every question and reveal answers.
- **Mock Interview** — open questions with reveal-and-self-grade flow.
- **The Game Plan** — EPAM's real interview process (HR → 90–120min technical → client → manager), verbatim questions reported by candidates, EPAM company facts, a 7-day prep plan, do's & don'ts, and research sources.
- **Progress tracking** — per-category accuracy, weak-area detection, bookmarks (localStorage).
- **Works offline** — no external dependencies, service worker caches everything; installable as a PWA on your iPhone (Safari → Share → Add to Home Screen).

## Run it

```bash
cd epam-prep
node server.js            # → http://localhost:8080
# or any static server: python3 -m http.server 8080
```

Or open `index.html` directly in a browser (service worker features need http/https).

## Structure

```
epam-prep/
  index.html      app shell
  styles.css      dark, mobile-first UI
  app.js          quiz/study/mock logic, progress tracking
  guide.js        the EPAM game plan content
  server.js       zero-dependency static server
  sw.js           offline service worker
  manifest.json   PWA manifest
  data/           question banks (11 categories)
```

> Research snapshot: August 2026. Answers are study material — adapt them to your own experience when answering live.
