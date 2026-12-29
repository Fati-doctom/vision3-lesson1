// ---- ابزارها ----
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ---- وضعیت ----
let state = {
  knownWords: JSON.parse(localStorage.getItem('v3_l1_known') || '[]'),
  visitedTabs: JSON.parse(localStorage.getItem('v3_l1_tabs') || '[]'),
  theme: localStorage.getItem('v3_l1_theme') || 'light'
};

function saveState() {
  localStorage.setItem('v3_l1_known', JSON.stringify(state.knownWords));
  localStorage.setItem('v3_l1_tabs', JSON.stringify(state.visitedTabs));
  localStorage.setItem('v3_l1_theme', state.theme);
}

// ---- تم ----
function applyTheme() {
  document.body.classList.toggle('dark', state.theme === 'dark');
  const btn = $('#themeToggle');
  if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
}
const themeToggle = $('#themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  });
}

// ---- چاپ ----
const printBtn = $('#printBtn');
if (printBtn) printBtn.addEventListener('click', () => window.print());

// ---- تب‌ها ----
$$('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.tab').forEach(b => b.classList.remove('active'));
    $$('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const id = btn.dataset.tab;
    const target = $('#' + id);
    if (target) target.classList.add('active');
    if (!state.visitedTabs.includes(id)) {
      state.visitedTabs.push(id);
      saveState();
      updateProgress();
    }
  });
});

// ---- نوار پیشرفت ----
function updateProgress() {
  const total = $$('.tab').length;
  const visited = state.visitedTabs.length;
  const pct = Math.min(100, Math.round((visited / total) * 100));
  const bar = $('#progressBar');
  if (bar) bar.style.width = pct + '%';
}

// ---- ریدینگ کامل ----
function renderFullReading() {
  const el = $('#fullReadingText');
  if (el && window.lessonData) el.textContent = window.lessonData.readingFull;
}

// ---- ریدینگ جمله به جمله ----
function renderSentences() {
  const container = $('#sentenceList');
  if (!container || !window.lessonData) return;
  container.innerHTML = '';
  window.lessonData.readingSentences.forEach((s, idx) => {
    const item = document.createElement('div');
    item.className = 'sentence-item';
    item.innerHTML = `
      <div class="sentence-en">${idx + 1}. ${s.en}</div>
      <div class="sentence-fa">${s.fa}</div>
      <div class="sentence-words">
        ${s.words.map(w => `<div class="word-row"><span class="w-en">${w.en}</span><span class="w-fa">${w.fa}</span></div>`).join('')}
      </div>
    `;
    item.addEventListener('click', () => item.classList.toggle('open'));
    container.appendChild(item);
  });
}

// ---- مکالمه کامل ----
function renderFullConversation() {
  const el = $('#fullConversationText');
  if (el && window.lessonData && window.lessonData.conversationFull) {
    el.textContent = window.lessonData.conversationFull;
  }
}

// ---- مکالمه جمله به جمله ----
function renderConversationSentences() {
  const container = $('#conversationSentenceList');
  if (!container || !window.lessonData || !window.lessonData.conversationSentences) return;
  container.innerHTML = '';
  window.lessonData.conversationSentences.forEach((s, idx) => {
    const item = document.createElement('div');
    item.className = 'sentence-item';
    item.innerHTML = `
      <div class="sentence-en">${idx + 1}. ${s.en}</div>
      <div class="sentence-fa">${s.fa}</div>
      <div class="sentence-words">
        ${s.words.map(w => `<div class="word-row"><span class="w-en">${w.en}</span><span class="w-fa">${w.fa}</span></div>`).join('')}
      </div>
    `;
    item.addEventListener('click', () => item.classList.toggle('open'));
    container.appendChild(item);
  });
}

// ---- بازی تطبیقی ----
let selectedWordItem = null;

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initMatchingGame() {
  const wordsCol = $('#wordsColumn');
  const defsCol = $('#definitionsColumn');
  const status = $('#matchingStatus');
  if (!wordsCol || !defsCol || !window.lessonData || !window.lessonData.matchingGame) return;

  wordsCol.innerHTML = '';
  defsCol.innerHTML = '';
  if (status) status.textContent = '';
  selectedWordItem = null;

  const pairs = window.lessonData.matchingGame;
  const shuffledWords = shuffleArray(pairs);
  const shuffledDefs = shuffleArray(pairs);

  shuffledWords.forEach(pair => {
    const el = document.createElement('div');
    el.className = 'match-item';
    el.textContent = pair.word;
    el.dataset.word = pair.word;
    el.addEventListener('click', () => {
      if (el.classList.contains('correct')) return;
      $$('.match-item.selected').forEach(i => i.classList.remove('selected'));
      el.classList.add('selected');
      selectedWordItem = el;
    });
    wordsCol.appendChild(el);
  });

  shuffledDefs.forEach(pair => {
    const el = document.createElement('div');
    el.className = 'match-item';
    el.textContent = pair.definition;
    el.dataset.word = pair.word;
    el.addEventListener('click', () => {
      if (el.classList.contains('correct')) return;
      if (!selectedWordItem) {
        if (status) status.textContent = 'ابتدا یک کلمه را انتخاب کنید.';
        return;
      }
      if (selectedWordItem.dataset.word === el.dataset.word) {
        selectedWordItem.classList.remove('selected');
        selectedWordItem.classList.add('correct');
        el.classList.add('correct');
        selectedWordItem = null;
        if (status) status.textContent = '✅ آفرین! درست بود.';
        checkMatchingWin();
      } else {
        el.classList.add('wrong');
        if (status) status.textContent = '❌ اشتباه بود. دوباره تلاش کنید.';
        setTimeout(() => el.classList.remove('wrong'), 800);
      }
    });
    defsCol.appendChild(el);
  });
}

function checkMatchingWin() {
  const total = $$('#wordsColumn .match-item').length;
  const correct = $$('#wordsColumn .match-item.correct').length;
  const status = $('#matchingStatus');
  if (correct === total && status) {
    status.textContent = '🎉 تبریک! همه کلمه‌ها را درست تطبیق دادید!';
  }
}

const resetMatching = $('#resetMatching');
if (resetMatching) {
  resetMatching.addEventListener('click', initMatchingGame);
}

// ---- فلش‌کارت ----
let currentCard = 0;
const flashcards = window.lessonData ? window.lessonData.vocabulary : [];

function renderCard() {
  if (!flashcards.length) return;
  const card = $('#flashcard');
  if (card) card.classList.remove('flipped');
  const wordEl = $('#fcWord');
  const meaningEl = $('#fcMeaning');
  const counterEl = $('#fcCounter');
  if (wordEl) wordEl.textContent = flashcards[currentCard].en;
  if (meaningEl) meaningEl.textContent = flashcards[currentCard].fa;
  if (counterEl) counterEl.textContent = `${currentCard + 1} / ${flashcards.length}`;
}

const prevCard = $('#prevCard');
if (prevCard) {
  prevCard.addEventListener('click', () => {
    currentCard = (currentCard - 1 + flashcards.length) % flashcards.length;
    renderCard();
  });
}
const nextCard = $('#nextCard');
if (nextCard) {
  nextCard.addEventListener('click', () => {
    currentCard = (currentCard + 1) % flashcards.length;
    renderCard();
  });
}
const flipCard = $('#flipCard');
if (flipCard) {
  flipCard.addEventListener('click', () => {
    const card = $('#flashcard');
    if (card) card.classList.toggle('flipped');
  });
}
const flashcardEl = $('#flashcard');
if (flashcardEl) {
  flashcardEl.addEventListener('click', (e) => {
    if (e.target.id === 'speakWord') return;
    flashcardEl.classList.toggle('flipped');
  });
}
const speakWord = $('#speakWord');
if (speakWord) {
  speakWord.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!flashcards.length) return;
    const utter = new SpeechSynthesisUtterance(flashcards[currentCard].en);
    utter.lang = 'en-US';
    speechSynthesis.speak(utter);
  });
}
const knowBtn = $('#knowBtn');
if (knowBtn) {
  knowBtn.addEventListener('click', () => {
    const word = flashcards[currentCard].en;
    if (!state.knownWords.includes(word)) state.knownWords.push(word);
    saveState();
    currentCard = (currentCard + 1) % flashcards.length;
    renderCard();
  });
}
const dontKnowBtn = $('#dontKnowBtn');
if (dontKnowBtn) {
  dontKnowBtn.addEventListener('click', () => {
    currentCard = (currentCard + 1) % flashcards.length;
    renderCard();
  });
}

// ---- جای خالی ----
function renderFillBlanks() {
  const container = $('#fillBlanksContainer');
  if (!container || !window.lessonData) return;
  container.innerHTML = '';
  window.lessonData.fillBlanks.forEach((fb, idx) => {
    const item = document.createElement('div');
    item.className = 'fill-item';
    const parts = fb.sentence.split('______');
    item.innerHTML = `
      <div class="ltr">${idx + 1}. ${parts[0]} <input type="text" id="fb-${idx}" placeholder="..."> ${parts[1] || ''}</div>
      <div class="hint-word">راهنما: ${fb.hint}</div>
      <button class="btn small primary check-fb" data-idx="${idx}">بررسی</button>
      <div class="feedback" id="fb-feedback-${idx}"></div>
    `;
    container.appendChild(item);
  });

  $$('.check-fb').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const input = $('#fb-' + idx);
      const fb = window.lessonData.fillBlanks[idx];
      const feedback = $('#fb-feedback-' + idx);
      const val = input.value.trim().toLowerCase();
      if (val === fb.answer.toLowerCase()) {
        feedback.textContent = '✅ آفرین! درست است.';
        feedback.className = 'feedback ok';
      } else {
        feedback.textContent = '❌ نادرست. پاسخ صحیح: ' + fb.answer;
        feedback.className = 'feedback no';
      }
    });
  });
}

// ---- آزمون ----
function renderQuiz() {
  const container = $('#quizContainer');
  if (!container || !window.lessonData) return;
  container.innerHTML = '';
  window.lessonData.quiz.forEach((q, idx) => {
    const item = document.createElement('div');
    item.className = 'quiz-item';
    item.innerHTML = `
      <div class="q">${idx + 1}. ${q.question}</div>
      ${q.options.map((opt, i) => `
        <label>
          <input type="radio" name="q${idx}" value="${i}">
          ${opt}
        </label>
      `).join('')}
    `;
    container.appendChild(item);
  });
}

const checkQuiz = $('#checkQuiz');
if (checkQuiz) {
  checkQuiz.addEventListener('click', () => {
    if (!window.lessonData) return;
    let correct = 0;
    window.lessonData.quiz.forEach((q, idx) => {
      const selected = document.querySelector(`input[name="q${idx}"]:checked`);
      if (selected && Number(selected.value) === q.answer) correct++;
    });
    const result = $('#quizResult');
    if (result) {
      result.textContent = `نمره شما: ${correct} از ${window.lessonData.quiz.length}`;
    }
  });
}

// ---- گرامر ----
function renderGrammar() {
  const container = $('#grammarContainer');
  if (!container || !window.lessonData) return;
  container.innerHTML = '';
  window.lessonData.grammar.forEach(g => {
    const block = document.createElement('div');
    block.className = 'grammar-block';
    block.innerHTML = `
      <h3>${g.title}</h3>
      <p>${g.explanation}</p>
      <ul>
        ${g.examples.map(ex => `<li>${ex}</li>`).join('')}
      </ul>
    `;
    container.appendChild(block);
  });
}

// ---- راه‌اندازی اولیه ----
window.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  updateProgress();
  renderFullReading();
  renderSentences();
  renderFullConversation();
  renderConversationSentences();
  initMatchingGame();
  renderCard();
  renderFillBlanks();
  renderQuiz();
  renderGrammar();
});
