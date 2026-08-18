/* ─────────────────────────────────────────────────────────────
   EPAM iOS Interview Prep — app logic (vanilla JS, offline-first)
   ───────────────────────────────────────────────────────────── */
'use strict';

const QB = window.QB || [];
const CATEGORIES = window.CATEGORIES || [];
const GUIDE = window.GUIDE || [];

const store = {
  get(k, d) { try { const v = localStorage.getItem('epam.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('epam.' + k, JSON.stringify(v)); } catch {} }
};

const state = {
  view: 'dashboard',
  category: null,
  quiz: { questions: [], index: 0, answered: false, picked: null, score: 0, seen: [] },
  study: { category: 'all', filter: 'all', openId: null },
  mock: { queue: [], index: 0, revealed: false },
  guideIndex: 0,
  results: store.get('results', {}),       // { qid: {correct, total} }
  bookmarks: store.get('bookmarks', []),
  mockMarks: store.get('mockMarks', {}),   // { qid: 'got' | 'struggled' }
  quizHistory: store.get('history', [])    // recent quiz answers {qid, correct, ts}
};

/* ── helpers ── */
const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const catById = id => CATEGORIES.find(c => c.id === id) || { id, name: id, emoji: '❓', color: '#888' };
const qById = id => QB.find(q => q.id === id);

function renderCodeBlock(html) {
  // highlight `code` blocks written as <pre><code class="language-swift">…
  return html.replace(/<pre><code class="language-swift">([\s\S]*?)<\/code><\/pre>/g, (m, code) => {
    let out = esc(code)
      .replace(/(\/\/.*)/g, '<span class="cm">$1</span>')
      .replace(/("(?:[^"\\]|\\.)*")/g, '<span class="str">$1</span>')
      .replace(/\b(func|let|var|class|struct|enum|actor|if|else|guard|for|while|return|try|await|async|throws|in|switch|case|extension|protocol|private|init|deinit|where|some|final|import|weak|unowned|static|lazy|mutating|break|continue|default)\b/g, '<span class="kw">$1</span>');
    return '<pre><code>' + out + '</code></pre>';
  });
}

function renderRich(html) {
  return renderCodeBlock(String(html || ''));
}

function diffTag(id) {
  const d = QB.find(q => q.id === id)?.difficulty ?? 1;
  return d === 1 ? '<span class="tag tag-green">Easy</span>'
       : d === 2 ? '<span class="tag tag-blue">Medium</span>'
                 : '<span class="tag tag-purple">Hard</span>';
}

function questionHead(q) {
  const cat = catById(q.category);
  return `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
    <span class="tag" style="background:${cat.color}22;color:${cat.color}">${cat.emoji} ${cat.name}</span>
    ${diffTag(q.id)}
    <span class="tag tag-amber">${q.type === 'mcq' ? 'MCQ' : 'Open / Interview'}</span>
    ${state.bookmarks.includes(q.id) ? '<span class="tag tag-purple">🔖 Bookmarked</span>' : ''}
  </div>`;
}

function answerBlock(q, { showTip = true } = {}) {
  return `<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border)">
    <div style="font-weight:800;font-size:13px;color:var(--green);margin-bottom:8px">✅ MODEL ANSWER</div>
    <div class="explain">${renderRich(q.explanation)}</div>
    ${showTip ? `<div class="interview-tip"><div class="tip-title">🎙️ How to answer this in the live interview</div>${renderRich(q.interview)}</div>` : ''}
  </div>`;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ── stats ── */
function statsFor(qid) { return state.results[qid] || { correct: 0, total: 0 }; }

function categoryStats(catId) {
  const qs = QB.filter(q => q.category === catId);
  let correct = 0, total = 0;
  qs.forEach(q => { const s = statsFor(q.id); correct += s.correct; total += s.total; });
  return { total: qs.length, attempted: qs.filter(q => statsFor(q.id).total > 0).length, pct: total ? Math.round(correct / total * 100) : null, correct, answers: total };
}

function weakCategories() {
  return CATEGORIES
    .map(c => ({ c, s: categoryStats(c.id) }))
    .filter(x => x.s.attempted >= 3)
    .sort((a, b) => (a.s.pct ?? 101) - (b.s.pct ?? 101))
    .slice(0, 3)
    .filter(x => (x.s.pct ?? 100) < 80);
}

/* ── navigation ── */
function navigate(view, opts = {}) {
  state.view = view;
  if (opts.category !== undefined) state.category = opts.category;
  if (opts.studyCategory !== undefined) state.study.category = opts.studyCategory;
  render();
  window.scrollTo({ top: 0 });
}

function bindNav() {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.onclick = () => {
      const v = el.dataset.view;
      if (v) navigate(v);
      else navigate('category', { category: el.dataset.category });
    };
  });
}

/* ── dashboard ── */
function dashboardHTML() {
  const attempted = Object.values(state.results).filter(r => r.total > 0).length;
  const answered = Object.values(state.results).reduce((a, r) => a + r.total, 0);
  const correct = Object.values(state.results).reduce((a, r) => a + r.correct, 0);
  const pct = answered ? Math.round(correct / answered * 100) : null;
  const weak = weakCategories();
  const strong = CATEGORIES.map(c => ({ c, s: categoryStats(c.id) }))
    .filter(x => x.s.attempted >= 3 && (x.s.pct ?? 0) >= 80).sort((a, b) => b.s.pct - a.s.pct).slice(0, 3);

  const rows = CATEGORIES.map(cat => {
    const s = categoryStats(cat.id);
    return `<div class="cat-row">
      <div class="cat-name">${cat.emoji} ${cat.name}</div>
      <div class="bar-wrap"><div class="bar" style="width:${s.pct ?? 0}%"></div></div>
      <div class="cat-pct">${s.pct === null ? '—' : s.pct + '%'} · ${s.attempted}/${s.total}</div>
    </div>`;
  }).join('');

  return `
    <h1>📊 Dashboard</h1>
    <p class="subhead">Senior Software Engineer · iOS @ EPAM — ${QB.length} questions across 11 topics, built from EPAM interview reports.</p>
    <div class="card-grid">
      <div class="card stat-card"><div class="stat-num">${QB.length}</div><div class="stat-label">Questions in bank</div></div>
      <div class="card stat-card"><div class="stat-num">${attempted}</div><div class="stat-label">Questions attempted</div></div>
      <div class="card stat-card"><div class="stat-num">${pct === null ? '—' : pct + '%'}</div><div class="stat-label">Overall accuracy</div></div>
      <div class="card stat-card"><div class="stat-num">${state.bookmarks.length}</div><div class="stat-label">Bookmarked</div></div>
    </div>

    <div class="card">
      <h3>🎯 Smart practice</h3>
      <p class="subhead">${weak.length
        ? 'Your weakest areas: <b>' + weak.map(w => w.c.name).join('</b>, <b>') + '</b>'
        : 'No weak areas yet — keep going!'}</p>
      <div class="btn-row">
        <button class="btn" data-smart="weak">Practice weakest topics</button>
        <button class="btn secondary" data-smart="wrong">Re-try questions I got wrong</button>
        <button class="btn secondary" data-smart="all">Full random practice (20)</button>
        <button class="btn secondary" data-smart="mock">Start a mock interview</button>
      </div>
    </div>

    <div class="card">
      <h3>Progress by category</h3>
      ${rows}
    </div>
    ${strong.length ? `<div class="card"><h3>💪 Strong areas</h3><p class="subhead">${strong.map(x => x.c.name + ' (' + x.s.pct + '%)').join(' · ')}</p></div>` : ''}
  `;
}

/* ── practice quiz ── */
function buildQuiz(kind, category) {
  let pool;
  if (kind === 'wrong') {
    pool = QB.filter(q => { const s = statsFor(q.id); return s.total > 0 && s.correct < s.total; });
  } else if (kind === 'weak' && category) {
    pool = QB.filter(q => q.category === category);
  } else if (kind === 'weak') {
    const ids = new Set(weakCategories().flatMap(w => QB.filter(q => q.category === w.c.id).map(q => q.id)));
    pool = QB.filter(q => ids.has(q.id));
  } else {
    pool = QB.slice();
  }
  pool = pool.filter(q => q.type === 'mcq');
  // shuffle
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  state.quiz = { questions: pool.slice(0, kind === 'all' ? 20 : 12), index: 0, answered: false, picked: null, score: 0 };
  if (!state.quiz.questions.length) { toast('Nothing to practice here yet — try another option'); navigate('practice'); return; }
  state.view = 'practice';
  render();
}

function quizHTML() {
  const qz = state.quiz;
  if (!qz.questions.length) return practiceMenuHTML();
  const q = qz.questions[qz.index];
  const cat = catById(q.category);
  const answered = qz.answered;
  const letters = ['A', 'B', 'C', 'D'];

  const options = q.options.map((o, i) => {
    let cls = 'opt';
    if (answered) {
      if (i === q.answer) cls += ' correct';
      else if (i === qz.picked) cls += ' wrong';
    }
    return `<button class="${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}><span class="key">${letters[i]}</span>${esc(o)}</button>`;
  }).join('');

  const feedback = answered ? `
    <div class="feedback ${qz.picked === q.answer ? 'ok' : 'no'} show">
      <div class="feedback-title">${qz.picked === q.answer ? '✅ Correct!' : '❌ Not quite — correct answer: ' + letters[q.answer]}</div>
      <div class="explain">${renderRich(q.explanation)}</div>
      <div class="interview-tip"><div class="tip-title">🎙️ How to answer this in the live interview</div>${renderRich(q.interview)}</div>
      <div class="btn-row">
        ${state.bookmarks.includes(q.id)
          ? `<button class="btn secondary small" data-act="unbookmark">🔖 Bookmarked</button>`
          : `<button class="btn secondary small" data-act="bookmark">🔖 Bookmark</button>`}
        <button class="btn small" data-act="next">${qz.index + 1 >= qz.questions.length ? 'Finish quiz →' : 'Next question →'} <span style="opacity:.6">(Enter)</span></button>
      </div>
    </div>` : '';

  return `
    <div class="quiz-head">
      <h1>✅ Practice Quiz</h1>
      <div class="quiz-meta">Question ${qz.index + 1} / ${qz.questions.length} · Score ${qz.score}</div>
    </div>
    <div class="quiz-progress"><div class="bar" style="width:${(qz.index / qz.questions.length) * 100}%"></div></div>
    <div class="q-card">
      ${questionHead(q)}
      <div class="q-text">${esc(q.q)}</div>
      ${options}
      ${feedback}
    </div>
    <div class="btn-row">
      <button class="btn secondary small" data-act="quit">✕ Exit quiz</button>
    </div>
  `;
}

function practiceMenuHTML() {
  return `
    <h1>✅ Practice Quiz</h1>
    <p class="subhead">MCQ drills with instant feedback — the answer explanation plus exactly how to deliver it in the live interview.</p>
    <div class="card">
      <h3>Choose a topic</h3>
      <div class="filter-chips">
        ${CATEGORIES.map(c => `<button class="chip" data-pcat="${c.id}">${c.emoji} ${c.name}</button>`).join('')}
      </div>
      <h3 style="margin-top:18px">Or a smart session</h3>
      <div class="btn-row">
        <button class="btn" data-smart="all">🎲 Random 20 questions</button>
        <button class="btn secondary" data-smart="weak">🎯 Weakest topics</button>
        <button class="btn secondary" data-smart="wrong">🔁 Questions I got wrong</button>
      </div>
    </div>
  `;
}

function recordAnswer(q, picked) {
  const s = statsFor(q.id);
  const correct = picked === q.answer;
  s.total += 1; if (correct) s.correct += 1;
  state.results[q.id] = s;
  store.set('results', state.results);
  state.quizHistory.push({ qid: q.id, correct, ts: Date.now() });
  if (state.quizHistory.length > 500) state.quizHistory = state.quizHistory.slice(-500);
  store.set('history', state.quizHistory);
}

/* ── study bank ── */
function studyHTML() {
  const cat = state.study.category;
  const filter = state.study.filter;
  let pool = cat === 'all' ? QB : QB.filter(q => q.category === cat);
  if (filter === 'open') pool = pool.filter(q => q.type === 'open');
  if (filter === 'mcq') pool = pool.filter(q => q.type === 'mcq');
  if (filter === 'bookmarked') pool = pool.filter(q => state.bookmarks.includes(q.id));
  if (filter === 'wrong') pool = pool.filter(q => { const s = statsFor(q.id); return s.total > 0 && s.correct < s.total; });

  const chips = `
    <button class="chip ${cat === 'all' ? 'active' : ''}" data-scat="all">All categories</button>
    ${CATEGORIES.map(c => `<button class="chip ${cat === c.id ? 'active' : ''}" data-scat="${c.id}">${c.emoji} ${c.name}</button>`).join('')}
  `;
  const filters = `
    <button class="chip ${filter === 'all' ? 'active' : ''}" data-sfilter="all">All</button>
    <button class="chip ${filter === 'mcq' ? 'active' : ''}" data-sfilter="mcq">MCQ</button>
    <button class="chip ${filter === 'open' ? 'active' : ''}" data-sfilter="open">Open answers</button>
    <button class="chip ${filter === 'bookmarked' ? 'active' : ''}" data-sfilter="bookmarked">🔖 Bookmarked</button>
    <button class="chip ${filter === 'wrong' ? 'active' : ''}" data-sfilter="wrong">❌ Got wrong</button>
  `;

  const items = pool.map(q => {
    const open = state.study.openId === q.id;
    const cat2 = catById(q.category);
    return `<div class="card study-item ${open ? 'open' : ''}" data-qid="${q.id}">
      <div class="study-q">
        <div>
          <div style="margin-bottom:6px"><span class="tag" style="background:${cat2.color}22;color:${cat2.color}">${cat2.emoji} ${cat2.name}</span>${diffTag(q.id)}${state.bookmarks.includes(q.id) ? '<span class="tag tag-purple">🔖</span>' : ''}</div>
          <div style="font-weight:600">${esc(q.q)}</div>
        </div>
        <div class="chev">▶</div>
      </div>
      <div class="study-answer">${q.type === 'mcq'
        ? `<div style="font-weight:800;font-size:13px;color:var(--green);margin-bottom:6px">✅ Correct answer: ${['A','B','C','D'][q.answer]}) ${esc(q.options[q.answer])}</div>` + answerBlock(q)
        : answerBlock(q)}
        <div class="btn-row">
          ${state.bookmarks.includes(q.id) ? `<button class="btn secondary small" data-act="unbookmark">🔖 Bookmarked</button>` : `<button class="btn secondary small" data-act="bookmark">🔖 Bookmark</button>`}
        </div>
      </div>
    </div>`;
  }).join('');

  return `
    <h1>📖 Study Bank</h1>
    <p class="subhead">Every question with the model answer and the live-interview delivery tip. Tap to expand.</p>
    <div class="filter-chips">${chips}</div>
    <div class="filter-chips">${filters}</div>
    <div style="margin-top:12px">${pool.length} questions</div>
    ${items || '<div class="card">Nothing matches these filters.</div>'}
  `;
}

/* ── mock interview ── */
function startMock() {
  let pool = QB.filter(q => q.type === 'open');
  // shuffle
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  state.mock = { queue: pool, index: 0, revealed: false };
  state.view = 'mock';
  render();
}

function mockHTML() {
  if (!state.mock.queue.length) {
    let pool = QB.filter(q => q.type === 'open');
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    state.mock = { queue: pool, index: 0, revealed: false };
  }
  const mk = state.mock;
  const q = mk.queue[Math.min(mk.index, mk.queue.length - 1)];
  if (!q) return `<h1>🎤 Mock Interview</h1><div class="card">Add more open questions to the bank first.</div>`;
  const cat = catById(q.category);
  const mark = state.mockMarks[q.id];
  return `
    <h1>🎤 Mock Interview</h1>
    <p class="subhead">Open-ended questions an EPAM panel would ask. Say your answer <b>out loud first</b>, then reveal the model answer and grade yourself.</p>
    <div class="card mock-stage">
      <div class="quiz-meta" style="margin-bottom:10px">Question ${mk.index + 1} of ${mk.queue.length} · ${cat.emoji} ${cat.name} ${diffTag(q.id)}</div>
      <div class="q-text">${esc(q.q)}</div>
      ${!mk.revealed
        ? `<button class="btn reveal-btn" data-act="reveal">👀 Reveal model answer</button>`
        : `<div class="mock-answer">${answerBlock(q, { showTip: true })}</div>`}
      ${mk.revealed ? `<div class="mock-actions">
        <button class="btn small ok-btn" data-act="got">💪 I knew that</button>
        <button class="btn secondary small again-btn" data-act="struggled">🔁 I struggled</button>
        <button class="btn secondary small" data-act="skip">Skip →</button>
      </div>` : ''}
    </div>
    <div class="btn-row" style="justify-content:center">
      <button class="btn secondary small" data-act="quit">✕ End session</button>
    </div>
  `;
}

/* ── guide ── */
function guideHTML() {
  const g = GUIDE[state.guideIndex] || GUIDE[0];
  return `
    <h1>${g.emoji} ${g.title}</h1>
    <p class="subhead">The EPAM Game Plan — the process, the real reported questions, company facts and your prep schedule.</p>
    <div class="filter-chips">
      ${GUIDE.map((x, i) => `<button class="chip ${i === state.guideIndex ? 'active' : ''}" data-gidx="${i}">${x.emoji} ${x.title}</button>`).join('')}
    </div>
    ${g.html}
  `;
}

/* ── bookmarks ── */
function bookmarksHTML() {
  const qs = state.bookmarks.map(qById).filter(Boolean);
  return `
    <h1>🔖 Bookmarks</h1>
    <p class="subhead">Questions you saved for final review. ${qs.length} saved.</p>
    ${qs.length === 0 ? '<div class="card">No bookmarks yet — bookmark questions while practicing or studying.</div>' : qs.map(q => {
      const cat = catById(q.category);
      return `<div class="card study-item" data-qid="${q.id}">
        <div class="study-q">
          <div>
            <div style="margin-bottom:6px"><span class="tag" style="background:${cat.color}22;color:${cat.color}">${cat.emoji} ${cat.name}</span>${diffTag(q.id)}</div>
            <div style="font-weight:600">${esc(q.q)}</div>
          </div>
          <div class="chev">▶</div>
        </div>
        <div class="study-answer">${q.type === 'mcq' ? `<div style="font-weight:800;font-size:13px;color:var(--green);margin-bottom:6px">✅ Correct answer: ${['A','B','C','D'][q.answer]}) ${esc(q.options[q.answer])}</div>` : ''}${answerBlock(q)}
        <div class="btn-row"><button class="btn secondary small" data-act="unbookmark">Remove bookmark</button></div></div>
      </div>`;
    }).join('')}
  `;
}

/* ── category page ── */
function categoryHTML() {
  const cat = catById(state.category);
  const s = categoryStats(cat.id);
  const qs = QB.filter(q => q.category === cat.id);
  return `
    <h1>${cat.emoji} ${cat.name}</h1>
    <p class="subhead">${cat.desc}</p>
    <div class="card">
      <div class="cat-row">
        <div class="cat-name">Progress</div>
        <div class="bar-wrap"><div class="bar" style="width:${s.pct ?? 0}%"></div></div>
        <div class="cat-pct">${s.pct === null ? '—' : s.pct + '%'} · ${s.attempted}/${s.total}</div>
      </div>
      <div class="btn-row">
        <button class="btn" data-pcat-start="${cat.id}">▶ Practice this topic</button>
        <button class="btn secondary" data-scat-view="${cat.id}">📖 Study all</button>
      </div>
    </div>
    <div class="card"><h3>🎯 Why EPAM asks this</h3><div class="explain">${renderRich(cat.epamEvidence)}</div></div>
    <h2>Questions (${qs.length})</h2>
    ${qs.map(q => `<div class="card study-item" data-qid="${q.id}">
      <div class="study-q"><div style="font-weight:600">${esc(q.q)}</div><div class="chev">▶</div></div>
      <div class="study-answer">${q.type === 'mcq' ? `<div style="font-weight:800;font-size:13px;color:var(--green);margin-bottom:6px">✅ ${['A','B','C','D'][q.answer]}) ${esc(q.options[q.answer])}</div>` : ''}${answerBlock(q)}</div>
    </div>`).join('')}
  `;
}

/* ── render ── */
function render() {
  const content = $('#content');
  const nav = document.querySelectorAll('.nav-item');
  nav.forEach(n => {
    n.classList.remove('active');
    if (n.dataset.view && n.dataset.view === state.view && state.view !== 'category') n.classList.add('active');
    if (n.dataset.view === 'category' && state.view === 'category' && n.dataset.category === state.category) n.classList.add('active');
  });
  $('#categoryNav').innerHTML = CATEGORIES.map(c =>
    `<a class="nav-item" data-category="${c.id}"><span class="cat-dot" style="background:${c.color}"></span>${c.name}</a>`
  ).join('');

  let html = '';
  switch (state.view) {
    case 'dashboard': html = dashboardHTML(); break;
    case 'practice': html = quizHTML(); break;
    case 'study': html = studyHTML(); break;
    case 'mock': html = mockHTML(); break;
    case 'guide': html = guideHTML(); break;
    case 'bookmarks': html = bookmarksHTML(); break;
    case 'category': html = categoryHTML(); break;
  }
  content.innerHTML = html;
  bindNav();
  wireView();
}

function wireView() {
  const content = $('#content');

  content.querySelectorAll('[data-smart]').forEach(b => {
    b.onclick = () => {
      const kind = b.dataset.smart;
      if (kind === 'mock') { startMock(); return; }
      if (kind === 'wrong' || kind === 'weak' || kind === 'all') buildQuiz(kind);
    };
  });

  content.querySelectorAll('[data-pcat]').forEach(b => { b.onclick = () => buildQuiz('weak', b.dataset.pcat); });
  content.querySelectorAll('[data-pcat-start]').forEach(b => { b.onclick = () => buildQuiz('weak', b.dataset.pcatStart); });
  content.querySelectorAll('[data-scat-view]').forEach(b => {
    b.onclick = () => { state.study.category = b.dataset.scatView; state.view = 'study'; render(); };
  });

  content.querySelectorAll('[data-opt]').forEach(b => {
    b.onclick = () => {
      if (state.quiz.answered) return;
      const q = state.quiz.questions[state.quiz.index];
      state.quiz.answered = true;
      state.quiz.picked = +b.dataset.opt;
      if (+b.dataset.opt === q.answer) state.quiz.score++;
      recordAnswer(q, +b.dataset.opt);
      render();
    };
  });

  content.querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => {
      const act = b.dataset.act;
      const q = currentQuestion();
      if (act === 'bookmark' && q) { if (!state.bookmarks.includes(q.id)) { state.bookmarks.push(q.id); store.set('bookmarks', state.bookmarks); toast('Bookmarked 🔖'); } render(); }
      if (act === 'unbookmark' && q) { state.bookmarks = state.bookmarks.filter(x => x !== q.id); store.set('bookmarks', state.bookmarks); toast('Bookmark removed'); render(); }
      if (act === 'next') {
        const qz = state.quiz;
        if (qz.index + 1 >= qz.questions.length) {
          const pct = Math.round(qz.score / qz.questions.length * 100);
          content.innerHTML = `<h1>🏁 Quiz complete</h1>
            <div class="card mock-stage">
              <div class="mock-big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '📚'}</div>
              <div class="stat-num" style="font-size:36px;font-weight:800">${qz.score} / ${qz.questions.length}</div>
              <p class="subhead">${pct >= 80 ? 'Strong! EPAM-ready on this set.' : pct >= 50 ? 'Solid — review the explanations you missed.' : 'Good practice run — re-read the model answers and re-try.'}</p>
              <div class="btn-row" style="justify-content:center">
                <button class="btn" data-smart="wrong">🔁 Retry missed questions</button>
                <button class="btn secondary" id="toDash">Back to dashboard</button>
              </div>
            </div>`;
          $('#toDash').onclick = () => navigate('dashboard');
          wireView();
          return;
        }
        qz.index++; qz.answered = false; qz.picked = null;
        render();
      }
      if (act === 'quit') navigate(state.view === 'mock' ? 'dashboard' : 'practice');
      if (act === 'reveal') { state.mock.revealed = true; render(); }
      if (act === 'got' || act === 'struggled') {
        if (q) { state.mockMarks[q.id] = act === 'got' ? 'got' : 'struggled'; store.set('mockMarks', state.mockMarks); }
        const mk = state.mock;
        if (mk.index + 1 < mk.queue.length) { mk.index++; mk.revealed = false; render(); }
        else {
          const got = Object.values(state.mockMarks).filter(v => v === 'got').length;
          const struggled = Object.values(state.mockMarks).filter(v => v === 'struggled').length;
          content.innerHTML = `<h1>🎤 Session complete</h1>
            <div class="card mock-stage">
              <div class="mock-big">🎬</div>
              <div class="stat-num" style="font-size:30px;font-weight:800">💪 ${got} comfortable · 🔁 ${struggled} to review</div>
              <p class="subhead">Review the ones you struggled with in the Study Bank (filter: “Open answers”) and re-run a session tomorrow.</p>
              <div class="btn-row" style="justify-content:center">
                <button class="btn" id="toDash2">Back to dashboard</button>
                <button class="btn secondary" data-act="restart">New session</button>
              </div>
            </div>`;
          $('#toDash2').onclick = () => navigate('dashboard');
          content.querySelector('[data-act="restart"]').onclick = () => startMock();
        }
      }
      if (act === 'skip') { const mk = state.mock; if (mk.index + 1 < mk.queue.length) { mk.index++; mk.revealed = false; render(); } }
    };
  });

  content.querySelectorAll('.study-item').forEach(el => {
    el.onclick = e => {
      if (e.target.closest('[data-act]') || e.target.closest('button')) return;
      const qid = el.dataset.qid;
      state.study.openId = state.study.openId === qid ? null : qid;
      render();
    };
  });

  content.querySelectorAll('[data-scat]').forEach(b => {
    b.onclick = () => { state.study.category = b.dataset.scat; state.study.openId = null; render(); };
  });
  content.querySelectorAll('[data-sfilter]').forEach(b => {
    b.onclick = () => { state.study.filter = b.dataset.sfilter; state.study.openId = null; render(); };
  });
  content.querySelectorAll('[data-gidx]').forEach(b => {
    b.onclick = () => { state.guideIndex = +b.dataset.gidx; render(); };
  });
}

function currentQuestion() {
  if (state.view === 'practice' && state.quiz.questions.length) return state.quiz.questions[state.quiz.index];
  if (state.view === 'mock' && state.mock.queue.length) return state.mock.queue[Math.min(state.mock.index, state.mock.queue.length - 1)];
  return null;
}

/* ── search ── */
function wireSearch() {
  const overlay = $('#searchOverlay');
  $('#searchBtn').onclick = () => { overlay.hidden = false; $('#searchInput').value = ''; $('#searchResults').innerHTML = ''; $('#searchInput').focus(); };
  $('#searchClose').onclick = () => overlay.hidden = true;
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.hidden = true; });
  $('#searchInput').addEventListener('input', e => {
    const term = e.target.value.trim().toLowerCase();
    const res = $('#searchResults');
    if (term.length < 2) { res.innerHTML = ''; return; }
    const hits = QB.filter(q => (q.q + ' ' + (q.options || []).join(' ') + ' ' + q.explanation).toLowerCase().includes(term)).slice(0, 25);
    res.innerHTML = hits.length === 0
      ? '<div class="card">No matches.</div>'
      : hits.map(q => {
          const cat = catById(q.category);
          return `<div class="card search-hit" data-qid="${q.id}">
            <div class="hit-cat">${cat.emoji} ${cat.name} ${q.type === 'mcq' ? '· MCQ' : '· Open'}</div>
            <div class="hit-q">${esc(q.q)}</div>
          </div>`;
        }).join('');
    res.querySelectorAll('.search-hit').forEach(el => {
      el.onclick = () => {
        const q = qById(el.dataset.qid);
        overlay.hidden = true;
        state.study.category = q.category; state.study.filter = 'all'; state.study.openId = q.id;
        state.view = 'study';
        render();
      };
    });
  });
}

/* ── keyboard ── */
document.addEventListener('keydown', e => {
  if ($('#searchOverlay') && !$('#searchOverlay').hidden) {
    if (e.key === 'Escape') $('#searchOverlay').hidden = true;
    return;
  }
  if (state.view === 'practice' && state.quiz.questions.length) {
    const qz = state.quiz;
    if (!qz.answered && ['1', '2', '3', '4'].includes(e.key)) {
      const btn = document.querySelector(`[data-opt="${+e.key - 1}"]`);
      if (btn) btn.click();
    } else if (qz.answered && e.key === 'Enter') {
      const btn = document.querySelector('[data-act="next"]');
      if (btn) btn.click();
    }
  }
  if (state.view === 'mock' && e.key === 'Enter' && !state.mock.revealed) {
    const btn = document.querySelector('[data-act="reveal"]');
    if (btn) btn.click();
  }
});

/* ── reset ── */
$('#resetBtn').onclick = () => {
  if (!confirm('Reset all progress, bookmarks and mock-interview marks?')) return;
  ['results', 'bookmarks', 'mockMarks', 'history'].forEach(k => { try { localStorage.removeItem('epam.' + k); } catch {} });
  state.results = {}; state.bookmarks = []; state.mockMarks = {}; state.quizHistory = [];
  toast('Progress reset');
  render();
};

/* ── boot ── */
wireSearch();
render();

// Service worker for true offline use
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
