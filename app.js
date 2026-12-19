(() => {
  'use strict';

  const STORAGE_KEY = 'vocab_studio_state_v1';

  // Flatten all words with group & cluster references
  const ALL_WORDS = [];
  const CLUSTER_MAP = new Map();
  const GROUP_MAP = new Map();

  VOCAB_DATA.forEach((group) => {
    GROUP_MAP.set(group.id, group);
    group.clusters.forEach((cluster) => {
      const clusterObj = {
        ...cluster,
        groupId: group.id,
        groupNumber: group.number,
        groupTitleVi: group.titleVi,
        groupTitleEn: group.titleEn,
      };
      CLUSTER_MAP.set(cluster.id, clusterObj);
      cluster.words.forEach((w) => {
        ALL_WORDS.push({
          ...w,
          groupId: group.id,
          groupNumber: group.number,
          groupTitleVi: group.titleVi,
          clusterId: cluster.id,
          clusterCode: cluster.code,
          clusterTitle: cluster.title,
        });
      });
    });
  });

  // Persistent state
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          mastered: new Set(parsed.mastered || []),
          starred: new Set(parsed.starred || []),
          drafts: parsed.drafts || {},
          theme: parsed.theme || 'light',
          voice: parsed.voice || 'en-US',
        };
      }
    } catch (_) {
      // ignore storage errors
    }
    return {
      mastered: new Set(),
      starred: new Set(),
      drafts: {},
      theme: 'light',
      voice: 'en-US',
    };
  }

  const progress = loadProgress();

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mastered: Array.from(progress.mastered),
          starred: Array.from(progress.starred),
          drafts: progress.drafts,
          theme: progress.theme,
          voice: progress.voice,
        })
      );
    } catch (_) {
      // ignore
    }
  }

  // Runtime UI state
  const state = {
    scopeType: 'all', // 'all' | 'unmastered' | 'starred' | 'group' | 'cluster'
    scopeId: 'all',
    mode: 'list', // 'list' | 'flashcards' | 'quiz' | 'typing' | 'writing'
    searchQuery: '',
    collapsedGroups: new Set(),

    // List mode options
    listFilter: 'all', // 'all' | 'unmastered' | 'mastered' | 'starred'
    listPosFilter: 'all', // 'all' | 'n' | 'v' | 'adj' | 'adv' | 'phrase'
    listSort: 'default', // 'default' | 'az' | 'unmastered'
    hideMeaning: false,
    hideWord: false,
    showExamples: true,

    // Flashcard state
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    fcDirection: 'en-vi', // 'en-vi' | 'vi-en'
    fcFilter: 'all', // 'all' | 'unmastered' | 'starred'
    fcAutoSpeak: false,

    // Quiz state
    quizDirection: 'context-cloze', // 'context-cloze' | 'en-vi' | 'vi-en' | 'audio-vi'
    quizShowViHint: false,
    quizFilter: 'all',
    quizLimit: 20, // 10 | 20 | 0 (all)
    quizQuestions: [],
    quizIndex: 0,
    quizScore: 0,
    quizStreak: 0,
    quizAnswered: false,
    quizSelectedIdx: -1,
    quizWrongWords: [],
    quizFinished: false,

    // Cloze Passage state
    clozePassageId: 'p-1A-1',
    clozeSelections: [], // array of chosen word strings or null
    clozeActiveSlot: 0,
    clozeChecked: false,
    clozeShowHints: false,
    clozeAddDistractors: false,
    clozeBankWords: [],

    // Typing state
    typingFilter: 'all',
    typingAutoMaster: true,
    typingDeck: [],
    typingIndex: 0,
    typingSubmitted: false,
    typingIsCorrect: false,
    typingHintLevel: 0,
    typingCorrectCount: 0,
    typingWrongWords: [],
    typingFinished: false,

    // Writing state
    writingClusterId: 'cluster-1A',
    writingSelectedWordId: null,
  };

  // DOM refs
  const els = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    openSidebarBtn: document.getElementById('openSidebarBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    groupNavList: document.getElementById('groupNavList'),
    brandSubtitle: document.getElementById('brandSubtitle'),
    overallProgressText: document.getElementById('overallProgressText'),
    overallProgressBar: document.getElementById('overallProgressBar'),
    countAll: document.getElementById('countAll'),
    countUnmastered: document.getElementById('countUnmastered'),
    countStarred: document.getElementById('countStarred'),
    countPart1: document.getElementById('countPart1'),
    countPart2: document.getElementById('countPart2'),
    scopeBreadcrumb: document.getElementById('scopeBreadcrumb'),
    scopeTitle: document.getElementById('scopeTitle'),
    scopeProgressChip: document.getElementById('scopeProgressChip'),
    globalSearchInput: document.getElementById('globalSearchInput'),
    voiceToggleBtn: document.getElementById('voiceToggleBtn'),
    voiceLabel: document.getElementById('voiceLabel'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon'),
    workspaceContent: document.getElementById('workspaceContent'),
    exportDataBtn: document.getElementById('exportDataBtn'),
    resetProgressBtn: document.getElementById('resetProgressBtn'),
    toast: document.getElementById('toast'),
  };

  // Utilities
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPromptMarkdown(text) {
    return escapeHtml(text).replace(/\*([^*]+)\*/g, '<strong><em>$1</em></strong>');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getPosClass(pos) {
    const p = (pos || '').toLowerCase().trim();
    if (p.includes('phrase')) return 'pos-phrase';
    if (p === 'n' || p.startsWith('n')) return 'pos-n';
    if (p === 'v' || p.startsWith('v')) return 'pos-v';
    if (p.startsWith('adj')) return 'pos-adj';
    if (p.startsWith('adv')) return 'pos-adv';
    return 'pos-phrase';
  }

  function renderPosBadges(posListOrWord) {
    const list = Array.isArray(posListOrWord)
      ? posListOrWord
      : posListOrWord.posList && posListOrWord.posList.length
        ? posListOrWord.posList
        : String(posListOrWord.pos || 'phrase')
            .split('/')
            .map((x) => x.trim())
            .filter(Boolean);
    return `<span class="pos-badges">${list
      .map((p) => `<span class="pos-badge ${getPosClass(p)}">${escapeHtml(p)}</span>`)
      .join('')}</span>`;
  }

  function renderMeaningHtml(wordObj, inline = false) {
    const senses = wordObj.senses || [];
    if (senses.length > 1) {
      if (inline) {
        return senses
          .map(
            (s) =>
              `${renderPosBadges(s.posList)} <span>${escapeHtml(s.meaning)}</span>`
          )
          .join(' &nbsp;·&nbsp; ');
      }
      return `<div class="sense-list">${senses
        .map(
          (s) =>
            `<div class="sense-row">${renderPosBadges(s.posList)}<span>${escapeHtml(s.meaning)}</span></div>`
        )
        .join('')}</div>`;
    }
    return escapeHtml(wordObj.meaning);
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2200);
  }

  // Speech synthesis
  function speakWord(text) {
    if (!('speechSynthesis' in window)) {
      showToast('Trình duyệt không hỗ trợ phát âm.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = progress.voice;
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang === progress.voice) ||
      voices.find((v) => v.lang.startsWith(progress.voice.slice(0, 2)));
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  }

  // Theme & Voice
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', progress.theme);
    els.themeIcon.textContent = progress.theme === 'dark' ? '☀️' : '🌙';
  }

  function applyVoiceLabel() {
    els.voiceLabel.textContent = progress.voice === 'en-GB' ? 'UK' : 'US';
  }

  // Scope word retrieval
  function getScopeWords() {
    let words = ALL_WORDS;
    if (state.scopeType === 'unmastered') {
      words = ALL_WORDS.filter((w) => !progress.mastered.has(w.id));
    } else if (state.scopeType === 'starred') {
      words = ALL_WORDS.filter((w) => progress.starred.has(w.id));
    } else if (state.scopeType === 'part') {
      words = ALL_WORDS.filter((w) => (w.parts || []).includes(state.scopeId));
    } else if (state.scopeType === 'group') {
      words = ALL_WORDS.filter((w) => w.groupId === state.scopeId);
    } else if (state.scopeType === 'cluster') {
      words = ALL_WORDS.filter((w) => w.clusterId === state.scopeId);
    }

    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      words = words.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.pos.toLowerCase().includes(q) ||
          w.clusterCode.toLowerCase().includes(q)
      );
    }
    return words;
  }

  function applyFilter(words, filterKey) {
    if (filterKey === 'unmastered') return words.filter((w) => !progress.mastered.has(w.id));
    if (filterKey === 'mastered') return words.filter((w) => progress.mastered.has(w.id));
    if (filterKey === 'starred') return words.filter((w) => progress.starred.has(w.id));
    return words;
  }

  function toggleMastered(wordId) {
    if (progress.mastered.has(wordId)) {
      progress.mastered.delete(wordId);
    } else {
      progress.mastered.add(wordId);
    }
    saveProgress();
    updateProgressUI();
  }

  function toggleStarred(wordId) {
    if (progress.starred.has(wordId)) {
      progress.starred.delete(wordId);
    } else {
      progress.starred.add(wordId);
    }
    saveProgress();
    updateProgressUI();
  }

  // Sidebar & Header Rendering
  function renderSidebar() {
    const html = VOCAB_DATA.map((group) => {
      const groupWords = ALL_WORDS.filter((w) => w.groupId === group.id);
      const groupMastered = groupWords.filter((w) => progress.mastered.has(w.id)).length;
      const isCollapsed = state.collapsedGroups.has(group.id);
      const isGroupActive = state.scopeType === 'group' && state.scopeId === group.id;

      const clustersHtml = group.clusters
        .map((c) => {
          const cMastered = c.words.filter((w) => progress.mastered.has(w.id)).length;
          const isClusterActive = state.scopeType === 'cluster' && state.scopeId === c.id;
          return `
            <button class="nav-item cluster-nav-btn ${isClusterActive ? 'active' : ''}"
                    data-scope-type="cluster" data-scope-id="${c.id}" title="Cụm ${c.code}: ${escapeHtml(c.title)}">
              <span class="nav-item-label">
                <span class="cluster-code">${c.code}</span>
                <span>${escapeHtml(c.title)}</span>
              </span>
              <span class="nav-badge">${cMastered}/${c.words.length}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="group-block ${isCollapsed ? 'collapsed' : ''}" data-group-block="${group.id}">
          <div class="group-header-row">
            <button class="group-toggle-btn" data-toggle-group="${group.id}" aria-label="Thu gọn hoặc mở rộng Nhóm ${group.number}">▼</button>
            <button class="nav-item group-nav-btn ${isGroupActive ? 'active' : ''}"
                    data-scope-type="group" data-scope-id="${group.id}" title="Nhóm ${group.number}: ${escapeHtml(group.titleVi)}">
              <span class="nav-item-label">
                <span>Nhóm ${group.number}: ${escapeHtml(group.titleVi)}</span>
              </span>
              <span class="nav-badge">${groupMastered}/${groupWords.length}</span>
            </button>
          </div>
          <div class="cluster-list">${clustersHtml}</div>
        </div>
      `;
    }).join('');

    els.groupNavList.innerHTML = html;

    // Highlight top quick nav items (including Part 1 / Part 2)
    document.querySelectorAll('.nav-section .nav-item[data-scope-type]').forEach((btn) => {
      if (btn.closest('#groupNavList')) return;
      const match =
        btn.dataset.scopeType === state.scopeType && btn.dataset.scopeId === state.scopeId;
      btn.classList.toggle('active', match);
    });
  }

  function updateProgressUI() {
    const total = ALL_WORDS.length;
    const masteredCount = progress.mastered.size;
    const pct = total ? Math.round((masteredCount / total) * 100) : 0;

    if (els.brandSubtitle) {
      els.brandSubtitle.textContent = `${total} từ · ${VOCAB_DATA.length} nhóm · ${CLUSTER_MAP.size} cụm`;
    }
    els.overallProgressText.textContent = `${masteredCount} / ${total} (${pct}%)`;
    els.overallProgressBar.style.width = `${pct}%`;

    els.countAll.textContent = total;
    els.countUnmastered.textContent = total - masteredCount;
    els.countStarred.textContent = progress.starred.size;
    if (els.countPart1) {
      els.countPart1.textContent = ALL_WORDS.filter((w) => (w.parts || []).includes('Part 1')).length;
    }
    if (els.countPart2) {
      els.countPart2.textContent = ALL_WORDS.filter((w) => (w.parts || []).includes('Part 2')).length;
    }

    const scopeWords = getScopeWords();
    const scopeMastered = scopeWords.filter((w) => progress.mastered.has(w.id)).length;
    els.scopeProgressChip.textContent = `${scopeMastered} / ${scopeWords.length} đã thuộc`;

    renderSidebar();
  }

  function updateHeader() {
    if (state.scopeType === 'all') {
      els.scopeBreadcrumb.textContent = 'Toàn bộ kho từ vựng · TRS501';
      els.scopeTitle.textContent = `Tất cả từ vựng (${ALL_WORDS.length} từ)`;
    } else if (state.scopeType === 'unmastered') {
      els.scopeBreadcrumb.textContent = 'Bộ lọc nhanh';
      els.scopeTitle.textContent = 'Từ chưa thuộc';
    } else if (state.scopeType === 'starred') {
      els.scopeBreadcrumb.textContent = 'Bộ lọc nhanh';
      els.scopeTitle.textContent = 'Từ đánh dấu sao';
    } else if (state.scopeType === 'part') {
      els.scopeBreadcrumb.textContent = 'Theo phân phần TRS501 Wordlist';
      els.scopeTitle.textContent = `TRS5 - ${state.scopeId}`;
    } else if (state.scopeType === 'group') {
      const g = GROUP_MAP.get(state.scopeId);
      els.scopeBreadcrumb.textContent = `Nhóm ${g.number} · ${g.titleEn}`;
      els.scopeTitle.textContent = g.titleVi;
    } else if (state.scopeType === 'cluster') {
      const c = CLUSTER_MAP.get(state.scopeId);
      els.scopeBreadcrumb.textContent = `Nhóm ${c.groupNumber}: ${c.groupTitleVi}`;
      els.scopeTitle.textContent = `Cụm ${c.code}: ${c.title}`;
    }

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.dataset.mode === state.mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  }

  // Scope & Mode Switching
  function selectScope(scopeType, scopeId) {
    state.scopeType = scopeType;
    state.scopeId = scopeId;

    if (scopeType === 'cluster') {
      state.writingClusterId = scopeId;
      const firstP = (typeof CLOZE_PASSAGES !== 'undefined' ? CLOZE_PASSAGES : []).find(
        (p) => p.clusterId === scopeId
      );
      if (firstP) state.clozePassageId = firstP.id;
    } else if (scopeType === 'group') {
      const g = GROUP_MAP.get(scopeId);
      if (g && g.clusters.length) {
        state.writingClusterId = g.clusters[0].id;
        const firstP = (typeof CLOZE_PASSAGES !== 'undefined' ? CLOZE_PASSAGES : []).find(
          (p) => p.clusterId === g.clusters[0].id
        );
        if (firstP) state.clozePassageId = firstP.id;
      }
    }

    // Close mobile sidebar
    els.sidebar.classList.remove('open');
    els.sidebarBackdrop.classList.remove('open');

    resetActiveStudySession();
    renderAll();
  }

  function selectMode(mode) {
    state.mode = mode;
    if (mode === 'flashcards') initFlashcards();
    if (mode === 'quiz') initQuiz();
    if (mode === 'cloze') initClozePassage(state.clozePassageId);
    if (mode === 'typing') initTyping();
    renderAll();
  }

  function resetActiveStudySession() {
    if (state.mode === 'flashcards') initFlashcards();
    if (state.mode === 'quiz') initQuiz();
    if (state.mode === 'cloze') initClozePassage(state.clozePassageId);
    if (state.mode === 'typing') initTyping();
  }

  // =========================================================================
  // MODE 1: WORDLIST
  // =========================================================================
  function renderListMode() {
    const scopeWords = getScopeWords();
    let words = applyFilter(scopeWords, state.listFilter);

    if (state.listPosFilter !== 'all') {
      words = words.filter((w) => (w.posList || [w.pos]).includes(state.listPosFilter));
    }

    if (state.listSort === 'az') {
      words = words.slice().sort((a, b) => a.word.localeCompare(b.word));
    } else if (state.listSort === 'unmastered') {
      words = words.slice().sort((a, b) => {
        const am = progress.mastered.has(a.id) ? 1 : 0;
        const bm = progress.mastered.has(b.id) ? 1 : 0;
        return am - bm;
      });
    }

    let promptBannerHtml = '';
    if (state.scopeType === 'cluster') {
      const c = CLUSTER_MAP.get(state.scopeId);
      if (c && c.writingPrompt) {
        promptBannerHtml = `
          <div class="prompt-banner">
            <div class="prompt-banner-text">
              <div class="prompt-banner-label">✍️ Gợi ý Writing · Cụm ${c.code}</div>
              <div>${formatPromptMarkdown(c.writingPrompt)}</div>
            </div>
            <button class="btn btn-primary" id="goToWritingBtn">Luyện viết ngay →</button>
          </div>
        `;
      }
    }

    const controlsHtml = `
      <div class="controls-row">
        <div class="filter-pills">
          <button class="chip-btn ${state.listFilter === 'all' ? 'active' : ''}" data-list-filter="all">Tất cả (${scopeWords.length})</button>
          <button class="chip-btn ${state.listFilter === 'unmastered' ? 'active' : ''}" data-list-filter="unmastered">Chưa thuộc (${scopeWords.filter((w) => !progress.mastered.has(w.id)).length})</button>
          <button class="chip-btn ${state.listFilter === 'mastered' ? 'active' : ''}" data-list-filter="mastered">Đã thuộc (${scopeWords.filter((w) => progress.mastered.has(w.id)).length})</button>
          <button class="chip-btn ${state.listFilter === 'starred' ? 'active' : ''}" data-list-filter="starred">⭐ Sao (${scopeWords.filter((w) => progress.starred.has(w.id)).length})</button>
        </div>

        <div class="control-actions">
          <button class="chip-btn ${state.showExamples ? 'active' : ''}" id="toggleExamplesBtn">💬 Ví dụ</button>
          <button class="chip-btn ${state.hideMeaning ? 'active' : ''}" id="toggleHideMeaningBtn">🙈 Ẩn nghĩa Việt</button>
          <button class="chip-btn ${state.hideWord ? 'active' : ''}" id="toggleHideWordBtn">🙈 Ẩn từ Anh</button>
          <select id="listPosFilterSelect" class="select-input" aria-label="Lọc theo từ loại">
            <option value="all" ${state.listPosFilter === 'all' ? 'selected' : ''}>Tất cả từ loại</option>
            <option value="n" ${state.listPosFilter === 'n' ? 'selected' : ''}>Danh từ (n)</option>
            <option value="v" ${state.listPosFilter === 'v' ? 'selected' : ''}>Động từ (v)</option>
            <option value="adj" ${state.listPosFilter === 'adj' ? 'selected' : ''}>Tính từ (adj)</option>
            <option value="adv" ${state.listPosFilter === 'adv' ? 'selected' : ''}>Trạng từ (adv)</option>
            <option value="phrase" ${state.listPosFilter === 'phrase' ? 'selected' : ''}>Cụm từ (phrase)</option>
          </select>
          <select id="listSortSelect" class="select-input" aria-label="Sắp xếp từ vựng">
            <option value="default" ${state.listSort === 'default' ? 'selected' : ''}>Thứ tự gốc</option>
            <option value="az" ${state.listSort === 'az' ? 'selected' : ''}>A → Z</option>
            <option value="unmastered" ${state.listSort === 'unmastered' ? 'selected' : ''}>Chưa thuộc trước</option>
          </select>
        </div>
      </div>
    `;

    if (words.length === 0) {
      els.workspaceContent.innerHTML = `
        ${promptBannerHtml}
        ${controlsHtml}
        <div class="empty-state">
          <h3>Không tìm thấy từ vựng nào</h3>
          <p style="color: var(--text-muted)">Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm.</p>
        </div>
      `;
      bindListEvents();
      return;
    }

    const cardsHtml = words
      .map((w) => {
        const isMastered = progress.mastered.has(w.id);
        const isStarred = progress.starred.has(w.id);
        return `
          <article class="word-card ${isMastered ? 'mastered' : ''}">
            <div class="word-card-top">
              <div class="word-main">
                <div class="word-english-row">
                  <span class="word-english ${state.hideWord ? 'blurred-text' : ''}" data-reveal>${escapeHtml(w.word)}</span>
                  ${renderPosBadges(w)}
                </div>
              </div>
              <div class="word-card-actions">
                <button class="mini-icon-btn" data-speak="${escapeHtml(w.word)}" title="Nghe phát âm" aria-label="Nghe phát âm ${escapeHtml(w.word)}">🔊</button>
                <button class="mini-icon-btn ${isStarred ? 'starred' : ''}" data-star="${w.id}" title="Đánh dấu sao" aria-label="Đánh dấu sao">${isStarred ? '★' : '☆'}</button>
                <button class="mini-icon-btn ${isMastered ? 'mastered' : ''}" data-master="${w.id}" title="${isMastered ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'}" aria-label="Đánh dấu đã thuộc">${isMastered ? '✓' : '○'}</button>
              </div>
            </div>
            <div class="word-meaning ${state.hideMeaning ? 'blurred-text' : ''}" data-reveal>${renderMeaningHtml(w)}</div>
            ${
              state.showExamples && typeof WORD_EXAMPLES !== 'undefined' && WORD_EXAMPLES[w.word]
                ? `<div class="word-example">
                    <div>${escapeHtml(WORD_EXAMPLES[w.word].en).replace('___', `<strong>${escapeHtml(w.word)}</strong>`)}</div>
                    <div class="word-example-vi">${escapeHtml(WORD_EXAMPLES[w.word].vi)}</div>
                  </div>`
                : ''
            }
            ${w.note ? `<div class="word-note">ⓘ ${escapeHtml(w.note)}</div>` : ''}
            <div class="word-meta">
              <span>Cụm ${w.clusterCode} · ${escapeHtml(w.clusterTitle)}</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">
                ${(w.parts || []).map((p) => `<span class="part-tag">${escapeHtml(p)}</span>`).join('')}
              </span>
            </div>
          </article>
        `;
      })
      .join('');

    els.workspaceContent.innerHTML = `
      ${promptBannerHtml}
      ${controlsHtml}
      <div class="word-grid">${cardsHtml}</div>
    `;

    bindListEvents();
  }

  function bindListEvents() {
    const goBtn = document.getElementById('goToWritingBtn');
    if (goBtn) {
      goBtn.addEventListener('click', () => selectMode('writing'));
    }

    document.querySelectorAll('[data-list-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.listFilter = btn.dataset.listFilter;
        renderListMode();
      });
    });

    const exBtn = document.getElementById('toggleExamplesBtn');
    if (exBtn) {
      exBtn.addEventListener('click', () => {
        state.showExamples = !state.showExamples;
        renderListMode();
      });
    }

    const hideMeaningBtn = document.getElementById('toggleHideMeaningBtn');
    if (hideMeaningBtn) {
      hideMeaningBtn.addEventListener('click', () => {
        state.hideMeaning = !state.hideMeaning;
        renderListMode();
      });
    }

    const hideWordBtn = document.getElementById('toggleHideWordBtn');
    if (hideWordBtn) {
      hideWordBtn.addEventListener('click', () => {
        state.hideWord = !state.hideWord;
        renderListMode();
      });
    }

    const posSel = document.getElementById('listPosFilterSelect');
    if (posSel) {
      posSel.addEventListener('change', (e) => {
        state.listPosFilter = e.target.value;
        renderListMode();
      });
    }

    const sortSel = document.getElementById('listSortSelect');
    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        state.listSort = e.target.value;
        renderListMode();
      });
    }

    els.workspaceContent.querySelectorAll('[data-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakWord(btn.dataset.speak));
    });

    els.workspaceContent.querySelectorAll('[data-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleStarred(btn.dataset.star);
        renderListMode();
      });
    });

    els.workspaceContent.querySelectorAll('[data-master]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleMastered(btn.dataset.master);
        renderListMode();
      });
    });

    els.workspaceContent.querySelectorAll('[data-reveal]').forEach((el) => {
      el.addEventListener('click', () => el.classList.toggle('revealed'));
    });
  }

  // =========================================================================
  // MODE 2: FLASHCARDS
  // =========================================================================
  function initFlashcards(shouldShuffle = false) {
    const base = applyFilter(getScopeWords(), state.fcFilter);
    state.fcDeck = shouldShuffle ? shuffle(base) : base.slice();
    state.fcIndex = 0;
    state.fcFlipped = false;
  }

  function renderFlashcardsMode() {
    const controlsHtml = `
      <div class="controls-row">
        <div class="filter-pills">
          <button class="chip-btn ${state.fcFilter === 'all' ? 'active' : ''}" data-fc-filter="all">Tất cả</button>
          <button class="chip-btn ${state.fcFilter === 'unmastered' ? 'active' : ''}" data-fc-filter="unmastered">Chỉ chưa thuộc</button>
          <button class="chip-btn ${state.fcFilter === 'starred' ? 'active' : ''}" data-fc-filter="starred">⭐ Đánh dấu sao</button>
        </div>
        <div class="control-actions">
          <select id="fcDirectionSelect" class="select-input">
            <option value="en-vi" ${state.fcDirection === 'en-vi' ? 'selected' : ''}>Mặt trước: Tiếng Anh</option>
            <option value="vi-en" ${state.fcDirection === 'vi-en' ? 'selected' : ''}>Mặt trước: Nghĩa Việt</option>
          </select>
          <button class="btn" id="fcShuffleBtn">🔀 Trộn thẻ</button>
          <button class="chip-btn ${state.fcAutoSpeak ? 'active' : ''}" id="fcAutoSpeakBtn">🔊 Tự đọc</button>
        </div>
      </div>
    `;

    if (state.fcDeck.length === 0) {
      els.workspaceContent.innerHTML = `
        <div class="study-container">
          ${controlsHtml}
          <div class="empty-state">
            <h3>Không có thẻ nào trong bộ lọc này</h3>
            <p style="color: var(--text-muted)">Hãy chọn "Tất cả" hoặc chuyển sang nhóm từ khác.</p>
          </div>
        </div>
      `;
      bindFlashcardEvents();
      return;
    }

    if (state.fcIndex >= state.fcDeck.length) state.fcIndex = state.fcDeck.length - 1;
    const card = state.fcDeck[state.fcIndex];
    const isMastered = progress.mastered.has(card.id);
    const isStarred = progress.starred.has(card.id);
    const pct = Math.round(((state.fcIndex + 1) / state.fcDeck.length) * 100);

    const frontIsEn = state.fcDirection === 'en-vi';

    els.workspaceContent.innerHTML = `
      <div class="study-container">
        ${controlsHtml}

        <div class="study-progress-header">
          <span>Thẻ ${state.fcIndex + 1} / ${state.fcDeck.length}</span>
          <span>Cụm ${card.clusterCode}: ${escapeHtml(card.clusterTitle)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="flashcard-scene">
          <div id="flashcardEl" class="flashcard ${state.fcFlipped ? 'flipped' : ''}">
            <!-- Front -->
            <div class="flashcard-face flashcard-front">
              <div class="fc-top">
                ${renderPosBadges(card)}
                <div style="display:flex;gap:6px;">
                  <button class="mini-icon-btn" id="fcSpeakFrontBtn" title="Nghe phát âm (A)">🔊</button>
                  <button class="mini-icon-btn ${isStarred ? 'starred' : ''}" id="fcStarFrontBtn" title="Đánh dấu sao (S)">${isStarred ? '★' : '☆'}</button>
                </div>
              </div>
              <div class="fc-center">
                ${
                  frontIsEn
                    ? `<div class="fc-word">${escapeHtml(card.word)}</div>`
                    : `<div class="fc-meaning">${renderMeaningHtml(card, true)}</div>`
                }
                <div class="fc-sub">${isMastered ? '✅ Đã thuộc' : 'Chưa thuộc'}</div>
              </div>
              <div class="fc-hint">Nhấn vào thẻ hoặc phím <kbd>Space</kbd> để lật</div>
            </div>

            <!-- Back -->
            <div class="flashcard-face flashcard-back">
              <div class="fc-top">
                ${renderPosBadges(card)}
                <div style="display:flex;gap:6px;">
                  <button class="mini-icon-btn" id="fcSpeakBackBtn" title="Nghe phát âm (A)">🔊</button>
                  <button class="mini-icon-btn ${isStarred ? 'starred' : ''}" id="fcStarBackBtn" title="Đánh dấu sao (S)">${isStarred ? '★' : '☆'}</button>
                </div>
              </div>
              <div class="fc-center">
                ${
                  frontIsEn
                    ? `<div class="fc-meaning">${renderMeaningHtml(card, true)}</div>
                       <div class="fc-sub">${escapeHtml(card.word)}</div>`
                    : `<div class="fc-word">${escapeHtml(card.word)}</div>
                       <div class="fc-sub">${renderMeaningHtml(card, true)}</div>`
                }
                ${
                  typeof WORD_EXAMPLES !== 'undefined' && WORD_EXAMPLES[card.word]
                    ? `<div class="word-example" style="margin-top:12px;text-align:left;">
                        <div>${escapeHtml(WORD_EXAMPLES[card.word].en).replace('___', `<strong>${escapeHtml(card.word)}</strong>`)}</div>
                        <div class="word-example-vi">${escapeHtml(WORD_EXAMPLES[card.word].vi)}</div>
                      </div>`
                    : ''
                }
                ${card.note ? `<div class="word-note" style="margin-top:10px;">ⓘ ${escapeHtml(card.note)}</div>` : ''}
              </div>
              <div class="fc-hint">Cụm ${card.clusterCode} · Nhóm ${card.groupNumber}${(card.parts || []).length ? ` · ${(card.parts || []).join(' & ')}` : ''}</div>
            </div>
          </div>
        </div>

        <div class="fc-controls">
          <button class="btn" id="fcPrevBtn" ${state.fcIndex === 0 ? 'disabled' : ''}>← Trước</button>
          <button class="btn btn-soft-danger" id="fcMarkUnmasteredBtn">Chưa thuộc (1)</button>
          <button class="btn btn-primary" id="fcFlipBtn">Lật thẻ</button>
          <button class="btn btn-success" id="fcMarkMasteredBtn">Đã thuộc (2)</button>
          <button class="btn" id="fcNextBtn" ${state.fcIndex === state.fcDeck.length - 1 ? 'disabled' : ''}>Sau →</button>
        </div>

        <div class="kbd-hint">
          Phím tắt: <kbd>Space</kbd> Lật thẻ · <kbd>←</kbd> <kbd>→</kbd> Chuyển thẻ · <kbd>1</kbd> Chưa thuộc · <kbd>2</kbd> Đã thuộc · <kbd>A</kbd> Phát âm · <kbd>S</kbd> Gắn sao
        </div>
      </div>
    `;

    bindFlashcardEvents();
    if (state.fcAutoSpeak && !state.fcFlipped && frontIsEn) {
      speakWord(card.word);
    }
  }

  function fcGo(delta) {
    if (!state.fcDeck.length) return;
    const next = state.fcIndex + delta;
    if (next >= 0 && next < state.fcDeck.length) {
      state.fcIndex = next;
      state.fcFlipped = false;
      renderFlashcardsMode();
    }
  }

  function fcSetMastered(val) {
    const card = state.fcDeck[state.fcIndex];
    if (!card) return;
    if (val) progress.mastered.add(card.id);
    else progress.mastered.delete(card.id);
    saveProgress();
    updateProgressUI();

    if (state.fcIndex < state.fcDeck.length - 1) {
      state.fcIndex++;
      state.fcFlipped = false;
    } else {
      showToast('🎉 Bạn đã xem hết bộ thẻ này!');
    }
    renderFlashcardsMode();
  }

  function bindFlashcardEvents() {
    document.querySelectorAll('[data-fc-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fcFilter = btn.dataset.fcFilter;
        initFlashcards(false);
        renderFlashcardsMode();
      });
    });

    const dirSel = document.getElementById('fcDirectionSelect');
    if (dirSel) {
      dirSel.addEventListener('change', (e) => {
        state.fcDirection = e.target.value;
        state.fcFlipped = false;
        renderFlashcardsMode();
      });
    }

    const shuffleBtn = document.getElementById('fcShuffleBtn');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        initFlashcards(true);
        showToast('Đã trộn ngẫu nhiên bộ thẻ');
        renderFlashcardsMode();
      });
    }

    const autoBtn = document.getElementById('fcAutoSpeakBtn');
    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        state.fcAutoSpeak = !state.fcAutoSpeak;
        renderFlashcardsMode();
      });
    }

    const card = state.fcDeck[state.fcIndex];
    if (!card) return;

    const fcEl = document.getElementById('flashcardEl');
    if (fcEl) {
      fcEl.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        state.fcFlipped = !state.fcFlipped;
        fcEl.classList.toggle('flipped', state.fcFlipped);
      });
    }

    ['fcSpeakFrontBtn', 'fcSpeakBackBtn'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', (e) => { e.stopPropagation(); speakWord(card.word); });
    });

    ['fcStarFrontBtn', 'fcStarBackBtn'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleStarred(card.id);
          renderFlashcardsMode();
        });
      }
    });

    document.getElementById('fcPrevBtn')?.addEventListener('click', () => fcGo(-1));
    document.getElementById('fcNextBtn')?.addEventListener('click', () => fcGo(1));
    document.getElementById('fcFlipBtn')?.addEventListener('click', () => {
      state.fcFlipped = !state.fcFlipped;
      document.getElementById('flashcardEl')?.classList.toggle('flipped', state.fcFlipped);
    });
    document.getElementById('fcMarkUnmasteredBtn')?.addEventListener('click', () => fcSetMastered(false));
    document.getElementById('fcMarkMasteredBtn')?.addEventListener('click', () => fcSetMastered(true));
  }

  // =========================================================================
  // MODE 3: QUIZ (TRẮC NGHIỆM)
  // =========================================================================
  function initQuiz(customWordList = null) {
    const source = customWordList || applyFilter(getScopeWords(), state.quizFilter);
    const shuffled = shuffle(source);
    const chosen = state.quizLimit > 0 ? shuffled.slice(0, state.quizLimit) : shuffled;

    // Build distractor pool from scope first, fallback to ALL_WORDS
    const scopePool = getScopeWords();
    const distractorSource = scopePool.length >= 4 ? scopePool : ALL_WORDS;

    state.quizQuestions = chosen.map((target) => {
      // In context-cloze mode, prefer distractors sharing at least one POS tag for realistic choices
      let candidates = distractorSource.filter(
        (w) => w.id !== target.id && w.meaning !== target.meaning
      );
      let others = [];
      if (state.quizDirection === 'context-cloze') {
        const targetPos = new Set(target.posList || [target.pos]);
        const samePos = shuffle(
          candidates.filter((w) => (w.posList || [w.pos]).some((p) => targetPos.has(p)))
        );
        const diffPos = shuffle(
          candidates.filter((w) => !(w.posList || [w.pos]).some((p) => targetPos.has(p)))
        );
        others = [...samePos, ...diffPos].slice(0, 3);
      } else {
        others = shuffle(candidates).slice(0, 3);
      }
      const options = shuffle([target, ...others]);
      return {
        target,
        options,
        correctIdx: options.findIndex((o) => o.id === target.id),
      };
    });

    state.quizIndex = 0;
    state.quizScore = 0;
    state.quizStreak = 0;
    state.quizAnswered = false;
    state.quizSelectedIdx = -1;
    state.quizWrongWords = [];
    state.quizFinished = false;
  }

  function renderQuizMode() {
    const controlsHtml = `
      <div class="controls-row">
        <div class="filter-pills">
          <button class="chip-btn ${state.quizFilter === 'all' ? 'active' : ''}" data-quiz-filter="all">Tất cả</button>
          <button class="chip-btn ${state.quizFilter === 'unmastered' ? 'active' : ''}" data-quiz-filter="unmastered">Chưa thuộc</button>
          <button class="chip-btn ${state.quizFilter === 'starred' ? 'active' : ''}" data-quiz-filter="starred">⭐ Sao</button>
        </div>
        <div class="control-actions">
          <select id="quizDirSelect" class="select-input">
            <option value="context-cloze" ${state.quizDirection === 'context-cloze' ? 'selected' : ''}>📖 Điền vào câu ví dụ (Ngữ cảnh)</option>
            <option value="en-vi" ${state.quizDirection === 'en-vi' ? 'selected' : ''}>Anh → Nghĩa Việt</option>
            <option value="vi-en" ${state.quizDirection === 'vi-en' ? 'selected' : ''}>Nghĩa Việt → Từ Anh</option>
            <option value="audio-vi" ${state.quizDirection === 'audio-vi' ? 'selected' : ''}>Nghe âm → Nghĩa Việt</option>
          </select>
          ${
            state.quizDirection === 'context-cloze'
              ? `<button class="chip-btn ${state.quizShowViHint ? 'active' : ''}" id="quizViHintToggleBtn">💡 Dịch gợi ý</button>`
              : ''
          }
          <select id="quizLimitSelect" class="select-input">
            <option value="10" ${state.quizLimit === 10 ? 'selected' : ''}>10 câu</option>
            <option value="20" ${state.quizLimit === 20 ? 'selected' : ''}>20 câu</option>
            <option value="0" ${state.quizLimit === 0 ? 'selected' : ''}>Tất cả câu</option>
          </select>
          <button class="btn" id="quizRestartBtn">↻ Làm mới</button>
        </div>
      </div>
    `;

    if (state.quizQuestions.length === 0) {
      els.workspaceContent.innerHTML = `
        <div class="study-container">
          ${controlsHtml}
          <div class="empty-state">
            <h3>Không có từ vựng để tạo bài trắc nghiệm</h3>
            <p style="color: var(--text-muted)">Hãy đổi bộ lọc hoặc chọn nhóm khác.</p>
          </div>
        </div>
      `;
      bindQuizEvents();
      return;
    }

    if (state.quizFinished) {
      const total = state.quizQuestions.length;
      const pct = Math.round((state.quizScore / total) * 100);
      const wrongHtml = state.quizWrongWords.length
        ? `
          <div class="wrong-review-list">
            <div style="font-weight:700;font-size:14px;margin-bottom:4px;">Các từ cần ôn lại (${state.quizWrongWords.length}):</div>
            ${state.quizWrongWords
              .map(
                (w) => `
              <div class="wrong-review-item">
                <span><strong>${escapeHtml(w.word)}</strong> ${renderPosBadges(w)}</span>
                <span style="color:var(--text-secondary)">${escapeHtml(w.meaning)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `
        : '<p style="color:var(--success);font-weight:600;">Xuất sắc! Bạn trả lời đúng tất cả các câu 🎉</p>';

      els.workspaceContent.innerHTML = `
        <div class="study-container">
          ${controlsHtml}
          <div class="summary-card">
            <div style="font-size:14px;font-weight:600;color:var(--text-muted)">KẾT QUẢ TRẮC NGHIỆM</div>
            <div class="summary-score">${state.quizScore} / ${total} (${pct}%)</div>
            ${wrongHtml}
            <div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap;">
              ${
                state.quizWrongWords.length
                  ? `<button class="btn btn-primary" id="quizRetryWrongBtn">Ôn lại ${state.quizWrongWords.length} câu sai</button>`
                  : ''
              }
              <button class="btn" id="quizNewRoundBtn">Làm lượt mới</button>
            </div>
          </div>
        </div>
      `;
      bindQuizEvents();
      return;
    }

    const q = state.quizQuestions[state.quizIndex];
    const pct = Math.round(((state.quizIndex + 1) / state.quizQuestions.length) * 100);

    let promptHtml = '';
    const exObj = typeof WORD_EXAMPLES !== 'undefined' ? WORD_EXAMPLES[q.target.word] : null;
    if (state.quizDirection === 'context-cloze' && exObj) {
      const blankDisplay = state.quizAnswered
        ? `<span class="quiz-blank solved">${escapeHtml(q.target.word)}</span>`
        : `<span class="quiz-blank">________</span>`;
      const sentenceHtml = escapeHtml(exObj.en).replace('___', blankDisplay);
      promptHtml = `
        <div style="width:100%;">
          <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${renderPosBadges(q.target)}
            <button class="icon-btn" id="quizSpeakSentenceBtn" title="Nghe câu ví dụ">🔊</button>
          </div>
          <div class="quiz-sentence-box">${sentenceHtml}</div>
          ${
            state.quizShowViHint || state.quizAnswered
              ? `<div class="quiz-vi-hint">🇻🇳 ${escapeHtml(exObj.vi)}</div>`
              : ''
          }
        </div>
      `;
    } else if (state.quizDirection === 'en-vi') {
      promptHtml = `
        <span>${escapeHtml(q.target.word)}</span>
        ${renderPosBadges(q.target)}
        <button class="icon-btn" id="quizSpeakBtn" title="Nghe phát âm">🔊</button>
      `;
    } else if (state.quizDirection === 'vi-en') {
      promptHtml = `
        <span>${renderMeaningHtml(q.target, true)}</span>
        ${(q.target.senses || []).length > 1 ? '' : renderPosBadges(q.target)}
      `;
    } else {
      promptHtml = `
        <button class="btn btn-primary" id="quizSpeakBtn">🔊 Nghe từ vựng</button>
        ${renderPosBadges(q.target)}
      `;
    }

    const optionsHtml = q.options
      .map((opt, idx) => {
        let cls = '';
        if (state.quizAnswered) {
          if (idx === q.correctIdx) cls = 'correct';
          else if (idx === state.quizSelectedIdx) cls = 'wrong';
        }
        const showWord = state.quizDirection === 'vi-en' || state.quizDirection === 'context-cloze';
        const label = showWord ? opt.word : opt.meaning;
        return `
          <button class="quiz-option ${cls}" data-opt-idx="${idx}" ${state.quizAnswered ? 'disabled' : ''}>
            <span class="opt-key">${idx + 1}</span>
            <span>${escapeHtml(label)}${state.quizAnswered && showWord ? ` <span style="font-size:12.5px;opacity:0.78;">— ${escapeHtml(opt.meaning)}</span>` : ''}</span>
          </button>
        `;
      })
      .join('');

    let feedbackHtml = '';
    if (state.quizAnswered) {
      const isRight = state.quizSelectedIdx === q.correctIdx;
      feedbackHtml = `
        <div class="quiz-feedback ${isRight ? 'correct' : 'wrong'}">
          <span>${
            isRight
              ? `✅ Chính xác! ${escapeHtml(q.target.word)} = ${escapeHtml(q.target.meaning)}`
              : `❌ Chưa đúng. Đáp án: ${escapeHtml(q.target.word)} (${escapeHtml(q.target.pos)}) = ${escapeHtml(q.target.meaning)}`
          }</span>
          <button class="btn btn-primary" id="quizNextBtn">
            ${state.quizIndex === state.quizQuestions.length - 1 ? 'Xem kết quả →' : 'Câu tiếp (Enter) →'}
          </button>
        </div>
      `;
    }

    els.workspaceContent.innerHTML = `
      <div class="study-container">
        ${controlsHtml}

        <div class="study-progress-header">
          <span>Câu ${state.quizIndex + 1} / ${state.quizQuestions.length} · Điểm: ${state.quizScore}</span>
          <span>🔥 Chuỗi đúng: ${state.quizStreak}</span>
        </div>
        <div class="progress-track" style="margin-bottom:18px;">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="quiz-card">
          <div class="quiz-question-label">
            <span>Chọn đáp án đúng · Cụm ${q.target.clusterCode}</span>
            <span>Nhấn phím 1–4</span>
          </div>
          <div class="quiz-prompt">${promptHtml}</div>
          <div class="quiz-options">${optionsHtml}</div>
          ${feedbackHtml}
        </div>
      </div>
    `;

    bindQuizEvents();

    if (state.quizDirection === 'audio-vi' && !state.quizAnswered) {
      speakWord(q.target.word);
    }
  }

  function answerQuiz(idx) {
    if (state.quizAnswered || state.quizFinished) return;
    const q = state.quizQuestions[state.quizIndex];
    state.quizAnswered = true;
    state.quizSelectedIdx = idx;

    if (idx === q.correctIdx) {
      state.quizScore++;
      state.quizStreak++;
    } else {
      state.quizStreak = 0;
      state.quizWrongWords.push(q.target);
    }
    renderQuizMode();
  }

  function nextQuizQuestion() {
    if (!state.quizAnswered) return;
    if (state.quizIndex < state.quizQuestions.length - 1) {
      state.quizIndex++;
      state.quizAnswered = false;
      state.quizSelectedIdx = -1;
    } else {
      state.quizFinished = true;
    }
    renderQuizMode();
  }

  function bindQuizEvents() {
    document.querySelectorAll('[data-quiz-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizFilter = btn.dataset.quizFilter;
        initQuiz();
        renderQuizMode();
      });
    });

    document.getElementById('quizDirSelect')?.addEventListener('change', (e) => {
      state.quizDirection = e.target.value;
      initQuiz();
      renderQuizMode();
    });

    document.getElementById('quizViHintToggleBtn')?.addEventListener('click', () => {
      state.quizShowViHint = !state.quizShowViHint;
      renderQuizMode();
    });

    document.getElementById('quizLimitSelect')?.addEventListener('change', (e) => {
      state.quizLimit = Number(e.target.value);
      initQuiz();
      renderQuizMode();
    });

    document.getElementById('quizRestartBtn')?.addEventListener('click', () => {
      initQuiz();
      renderQuizMode();
    });

    document.getElementById('quizNewRoundBtn')?.addEventListener('click', () => {
      initQuiz();
      renderQuizMode();
    });

    document.getElementById('quizRetryWrongBtn')?.addEventListener('click', () => {
      const wrong = state.quizWrongWords.slice();
      initQuiz(wrong);
      renderQuizMode();
    });

    const q = state.quizQuestions[state.quizIndex];
    if (q) {
      document.getElementById('quizSpeakBtn')?.addEventListener('click', () => speakWord(q.target.word));
      document.getElementById('quizSpeakSentenceBtn')?.addEventListener('click', () => {
        const ex = typeof WORD_EXAMPLES !== 'undefined' ? WORD_EXAMPLES[q.target.word] : null;
        if (ex) {
          const spoken = state.quizAnswered
            ? ex.en.replace('___', q.target.word)
            : ex.en.replace('___', 'blank');
          speakWord(spoken);
        }
      });
    }

    document.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => answerQuiz(Number(btn.dataset.optIdx)));
    });

    document.getElementById('quizNextBtn')?.addEventListener('click', nextQuizQuestion);
  }

  // =========================================================================
  // MODE 4: TYPING (GÕ TỪ)
  // =========================================================================
  function initTyping(customWordList = null) {
    const source = customWordList || applyFilter(getScopeWords(), state.typingFilter);
    state.typingDeck = shuffle(source);
    state.typingIndex = 0;
    state.typingSubmitted = false;
    state.typingIsCorrect = false;
    state.typingHintLevel = 0;
    state.typingCorrectCount = 0;
    state.typingWrongWords = [];
    state.typingFinished = false;
  }

  function buildHintString(word, level) {
    if (level <= 0) return '';
    return word
      .split('')
      .map((ch, idx) => {
        if (ch === ' ' || ch === '-') return ch;
        if (idx < level) return ch;
        return '_';
      })
      .join('');
  }

  function renderTypingMode() {
    const controlsHtml = `
      <div class="controls-row">
        <div class="filter-pills">
          <button class="chip-btn ${state.typingFilter === 'all' ? 'active' : ''}" data-typing-filter="all">Tất cả</button>
          <button class="chip-btn ${state.typingFilter === 'unmastered' ? 'active' : ''}" data-typing-filter="unmastered">Chưa thuộc</button>
          <button class="chip-btn ${state.typingFilter === 'starred' ? 'active' : ''}" data-typing-filter="starred">⭐ Sao</button>
        </div>
        <div class="control-actions">
          <button class="chip-btn ${state.typingAutoMaster ? 'active' : ''}" id="typingAutoMasterBtn">✓ Tự đánh dấu thuộc khi gõ đúng</button>
          <button class="btn" id="typingRestartBtn">↻ Trộn lại</button>
        </div>
      </div>
    `;

    if (state.typingDeck.length === 0) {
      els.workspaceContent.innerHTML = `
        <div class="study-container">
          ${controlsHtml}
          <div class="empty-state">
            <h3>Không có từ nào để luyện gõ</h3>
            <p style="color: var(--text-muted)">Hãy đổi bộ lọc hoặc chọn nhóm từ khác.</p>
          </div>
        </div>
      `;
      bindTypingEvents();
      return;
    }

    if (state.typingFinished) {
      const total = state.typingDeck.length;
      const pct = Math.round((state.typingCorrectCount / total) * 100);
      els.workspaceContent.innerHTML = `
        <div class="study-container">
          ${controlsHtml}
          <div class="summary-card">
            <div style="font-size:14px;font-weight:600;color:var(--text-muted)">HOÀN THÀNH LUYỆN GÕ TỪ</div>
            <div class="summary-score">${state.typingCorrectCount} / ${total} (${pct}%)</div>
            ${
              state.typingWrongWords.length
                ? `
              <div class="wrong-review-list">
                <div style="font-weight:700;font-size:14px;">Từ gõ sai hoặc bỏ qua (${state.typingWrongWords.length}):</div>
                ${state.typingWrongWords
                  .map(
                    (w) => `
                  <div class="wrong-review-item">
                    <span><strong>${escapeHtml(w.word)}</strong></span>
                    <span style="color:var(--text-secondary)">${escapeHtml(w.meaning)}</span>
                  </div>
                `
                  )
                  .join('')}
              </div>`
                : '<p style="color:var(--success);font-weight:600;">Tuyệt vời! Bạn gõ đúng 100% từ vựng 🎉</p>'
            }
            <div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap;">
              ${
                state.typingWrongWords.length
                  ? `<button class="btn btn-primary" id="typingRetryWrongBtn">Luyện lại ${state.typingWrongWords.length} từ sai</button>`
                  : ''
              }
              <button class="btn" id="typingNewRoundBtn">Lượt mới</button>
            </div>
          </div>
        </div>
      `;
      bindTypingEvents();
      return;
    }

    const item = state.typingDeck[state.typingIndex];
    const pct = Math.round(((state.typingIndex + 1) / state.typingDeck.length) * 100);
    const hintStr = buildHintString(item.word, state.typingHintLevel);

    els.workspaceContent.innerHTML = `
      <div class="study-container">
        ${controlsHtml}

        <div class="study-progress-header">
          <span>Từ ${state.typingIndex + 1} / ${state.typingDeck.length} · Đúng: ${state.typingCorrectCount}</span>
          <span>Cụm ${item.clusterCode}: ${escapeHtml(item.clusterTitle)}</span>
        </div>
        <div class="progress-track" style="margin-bottom:18px;">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="quiz-card">
          <div class="quiz-question-label">
            <span>Gõ từ tiếng Anh tương ứng</span>
            ${renderPosBadges(item)}
          </div>

          <div class="quiz-prompt" style="margin-bottom:10px;">
            <span>${renderMeaningHtml(item, true)}</span>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <button class="btn" id="typingSpeakBtn">🔊 Nghe gợi ý âm thanh</button>
            <button class="btn" id="typingHintBtn" ${state.typingSubmitted ? 'disabled' : ''}>💡 Gợi ý chữ cái</button>
            ${
              !state.typingSubmitted
                ? `<button class="btn" id="typingSkipBtn">Xem đáp án</button>`
                : ''
            }
          </div>

          ${hintStr ? `<div class="hint-box">${escapeHtml(hintStr)}</div>` : ''}

          <form id="typingForm" class="typing-input-row" autocomplete="off">
            <input
              type="text"
              id="typingInput"
              class="typing-input ${state.typingSubmitted ? (state.typingIsCorrect ? 'correct' : 'wrong') : ''}"
              placeholder="Nhập từ tiếng Anh..."
              ${state.typingSubmitted ? 'readonly' : ''}
              spellcheck="false"
            />
            <button type="submit" class="btn btn-primary" style="min-width:110px;">
              ${state.typingSubmitted ? 'Tiếp →' : 'Kiểm tra'}
            </button>
          </form>

          ${
            state.typingSubmitted
              ? `
            <div class="quiz-feedback ${state.typingIsCorrect ? 'correct' : 'wrong'}">
              <span>${
                state.typingIsCorrect
                  ? `✅ Chính xác! "${escapeHtml(item.word)}"`
                  : `❌ Đáp án đúng: "${escapeHtml(item.word)}"${item.note ? ` (${escapeHtml(item.note)})` : ''}`
              }</span>
              <button class="btn" id="typingPlayAfterBtn">🔊 Nghe</button>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;

    bindTypingEvents();
    const input = document.getElementById('typingInput');
    if (input) {
      input.focus();
      if (state.typingSubmitted) {
        input.value = state.lastTypedValue || '';
      }
    }
  }

  function checkTypingAnswer(rawValue, forcedSkip = false) {
    const item = state.typingDeck[state.typingIndex];
    const cleaned = rawValue.trim().toLowerCase().replace(/\s+/g, ' ');
    const validAnswers = [item.word.toLowerCase(), ...(item.altForms || []).map((a) => a.toLowerCase())];

    state.lastTypedValue = rawValue;
    state.typingSubmitted = true;
    state.typingIsCorrect = !forcedSkip && validAnswers.includes(cleaned);

    if (state.typingIsCorrect) {
      state.typingCorrectCount++;
      if (state.typingAutoMaster && !progress.mastered.has(item.id)) {
        progress.mastered.add(item.id);
        saveProgress();
        updateProgressUI();
      }
      speakWord(item.word);
    } else {
      state.typingWrongWords.push(item);
    }
    renderTypingMode();
  }

  function nextTypingWord() {
    if (state.typingIndex < state.typingDeck.length - 1) {
      state.typingIndex++;
      state.typingSubmitted = false;
      state.typingIsCorrect = false;
      state.typingHintLevel = 0;
      state.lastTypedValue = '';
    } else {
      state.typingFinished = true;
    }
    renderTypingMode();
  }

  function bindTypingEvents() {
    document.querySelectorAll('[data-typing-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.typingFilter = btn.dataset.typingFilter;
        initTyping();
        renderTypingMode();
      });
    });

    document.getElementById('typingAutoMasterBtn')?.addEventListener('click', () => {
      state.typingAutoMaster = !state.typingAutoMaster;
      renderTypingMode();
    });

    document.getElementById('typingRestartBtn')?.addEventListener('click', () => {
      initTyping();
      renderTypingMode();
    });

    document.getElementById('typingNewRoundBtn')?.addEventListener('click', () => {
      initTyping();
      renderTypingMode();
    });

    document.getElementById('typingRetryWrongBtn')?.addEventListener('click', () => {
      const wrong = state.typingWrongWords.slice();
      initTyping(wrong);
      renderTypingMode();
    });

    const item = state.typingDeck[state.typingIndex];
    if (!item) return;

    document.getElementById('typingSpeakBtn')?.addEventListener('click', () => speakWord(item.word));
    document.getElementById('typingPlayAfterBtn')?.addEventListener('click', () => speakWord(item.word));

    document.getElementById('typingHintBtn')?.addEventListener('click', () => {
      state.typingHintLevel = Math.min(state.typingHintLevel + 2, item.word.length);
      renderTypingMode();
    });

    document.getElementById('typingSkipBtn')?.addEventListener('click', () => {
      const val = document.getElementById('typingInput')?.value || '';
      checkTypingAnswer(val, true);
    });

    document.getElementById('typingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.typingSubmitted) {
        nextTypingWord();
      } else {
        const val = document.getElementById('typingInput')?.value || '';
        if (!val.trim()) return;
        checkTypingAnswer(val, false);
      }
    });
  }

  // =========================================================================
  // MODE 5: WRITING PRACTICE (LUYỆN WRITING)
  // =========================================================================
  function isWordUsedInText(wordObj, textLower) {
    const candidates = [wordObj.word, ...(wordObj.altForms || [])];
    return candidates.some((term) => {
      const clean = term.toLowerCase().trim();
      const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Match whole phrase or common English inflection suffixes (-s, -es, -ed, -ing, -d, -ies)
      const stem = clean.endsWith('e') && clean.length > 3 ? clean.slice(0, -1) : clean;
      const escapedStem = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b(${escaped}(s|es|ed|d|ing)?|${escapedStem}(ed|ing|ies|ied))\\b`, 'i');
      return regex.test(textLower);
    });
  }

  function renderWritingMode() {
    const cluster = CLUSTER_MAP.get(state.writingClusterId) || CLUSTER_MAP.get('cluster-1A');
    const draft = progress.drafts[cluster.id] || '';
    const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

    const clusterOptions = VOCAB_DATA.map(
      (g) => `
      <optgroup label="Nhóm ${g.number}: ${escapeHtml(g.titleVi)}">
        ${g.clusters
          .map(
            (c) =>
              `<option value="${c.id}" ${c.id === cluster.id ? 'selected' : ''}>Cụm ${c.code}: ${escapeHtml(c.title)} (${c.words.length} từ)</option>`
          )
          .join('')}
      </optgroup>
    `
    ).join('');

    const usedIds = new Set(
      cluster.words.filter((w) => isWordUsedInText(w, draft)).map((w) => w.id)
    );

    const selectedWord =
      cluster.words.find((w) => w.id === state.writingSelectedWordId) || cluster.words[0];

    els.workspaceContent.innerHTML = `
      <div class="controls-row">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <label for="writingClusterSelect" style="font-size:13.5px;font-weight:600;color:var(--text-secondary)">Chọn chủ đề cụm từ:</label>
          <select id="writingClusterSelect" class="select-input">${clusterOptions}</select>
        </div>
        <div class="stat-chip" id="writingUsedStat">Đã dùng ${usedIds.size} / ${cluster.words.length} từ cụm ${cluster.code}</div>
      </div>

      <div class="writing-layout">
        <div class="writing-card">
          <div class="prompt-banner-label">✍️ Đề bài gợi ý · Cụm ${cluster.code}</div>
          <div style="font-size:15.5px;line-height:1.6;margin-top:4px;">${formatPromptMarkdown(cluster.writingPrompt)}</div>

          <textarea
            id="writingTextarea"
            class="writing-textarea"
            placeholder="Viết đoạn văn tiếng Anh của bạn tại đây... Các từ vựng thuộc cụm ${cluster.code} khi được dùng sẽ tự động sáng màu xanh lá!"
          >${escapeHtml(draft)}</textarea>

          <div class="writing-footer">
            <span id="writingWordCount">${wordCount} từ · Tự động lưu</span>
            <div style="display:flex;gap:8px;">
              <button class="btn" id="copyDraftBtn">📋 Sao chép</button>
              <button class="btn btn-soft-danger" id="clearDraftBtn">Xóa nháp</button>
            </div>
          </div>
        </div>

        <aside class="writing-card">
          <div style="font-weight:700;font-size:15px;">Từ vựng mục tiêu (${cluster.words.length})</div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">Nhấn vào từ để xem nghĩa & nghe phát âm</div>

          <div class="vocab-chips-list" id="writingChipsList">
            ${cluster.words
              .map(
                (w) => `
              <button class="vocab-chip ${usedIds.has(w.id) ? 'used' : ''}" data-wchip="${w.id}">
                ${usedIds.has(w.id) ? '✓ ' : ''}${escapeHtml(w.word)}
              </button>
            `
              )
              .join('')}
          </div>

          <div class="chip-meaning-preview" id="chipMeaningPreview">
            ${
              selectedWord
                ? `<strong>${escapeHtml(selectedWord.word)}</strong> ${renderPosBadges(selectedWord)}<br/>${renderMeaningHtml(selectedWord)}`
                : ''
            }
          </div>
        </aside>
      </div>
    `;

    bindWritingEvents(cluster);
  }

  function bindWritingEvents(cluster) {
    document.getElementById('writingClusterSelect')?.addEventListener('change', (e) => {
      state.writingClusterId = e.target.value;
      state.writingSelectedWordId = null;
      renderWritingMode();
    });

    const textarea = document.getElementById('writingTextarea');
    if (textarea) {
      textarea.addEventListener('input', () => {
        const val = textarea.value;
        progress.drafts[cluster.id] = val;
        saveProgress();

        // Update word count & used chips live without re-rendering textarea
        const wc = val.trim() ? val.trim().split(/\s+/).length : 0;
        const wcEl = document.getElementById('writingWordCount');
        if (wcEl) wcEl.textContent = `${wc} từ · Tự động lưu`;

        let usedCount = 0;
        cluster.words.forEach((w) => {
          const used = isWordUsedInText(w, val);
          if (used) usedCount++;
          const chip = document.querySelector(`[data-wchip="${w.id}"]`);
          if (chip) {
            chip.classList.toggle('used', used);
            chip.textContent = `${used ? '✓ ' : ''}${w.word}`;
          }
        });
        const statEl = document.getElementById('writingUsedStat');
        if (statEl) {
          statEl.textContent = `Đã dùng ${usedCount} / ${cluster.words.length} từ cụm ${cluster.code}`;
        }
      });
    }

    document.querySelectorAll('[data-wchip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = cluster.words.find((item) => item.id === btn.dataset.wchip);
        if (!w) return;
        state.writingSelectedWordId = w.id;
        speakWord(w.word);
        const preview = document.getElementById('chipMeaningPreview');
        if (preview) {
          preview.innerHTML = `<strong>${escapeHtml(w.word)}</strong> ${renderPosBadges(w)}<br/>${renderMeaningHtml(w)}`;
        }
      });
    });

    document.getElementById('copyDraftBtn')?.addEventListener('click', async () => {
      const val = document.getElementById('writingTextarea')?.value || '';
      if (!val.trim()) {
        showToast('Chưa có nội dung để sao chép.');
        return;
      }
      try {
        await navigator.clipboard.writeText(val);
        showToast('Đã sao chép đoạn văn vào clipboard!');
      } catch (_) {
        showToast('Không thể sao chép tự động.');
      }
    });

    document.getElementById('clearDraftBtn')?.addEventListener('click', () => {
      if (!confirm('Xóa bản nháp của cụm này?')) return;
      delete progress.drafts[cluster.id];
      saveProgress();
      renderWritingMode();
    });
  }

  // =========================================================================
  // MODE 6: CLOZE PASSAGE (ĐOẠN VĂN ĐIỀN TỪ NGỮ CẢNH)
  // =========================================================================
  function getAvailablePassages() {
    const all = typeof CLOZE_PASSAGES !== 'undefined' ? CLOZE_PASSAGES : [];
    if (state.scopeType === 'cluster') {
      return all.filter((p) => p.clusterId === state.scopeId);
    }
    if (state.scopeType === 'group') {
      const g = GROUP_MAP.get(state.scopeId);
      const cids = new Set((g?.clusters || []).map((c) => c.id));
      return all.filter((p) => cids.has(p.clusterId));
    }
    return all;
  }

  function initClozePassage(passageId) {
    const all = typeof CLOZE_PASSAGES !== 'undefined' ? CLOZE_PASSAGES : [];
    const scoped = getAvailablePassages();
    const list = scoped.length ? scoped : all;
    if (!list.length) return;

    let passage = list.find((p) => p.id === passageId) || list[0];
    state.clozePassageId = passage.id;
    state.clozeSelections = new Array(passage.answers.length).fill(null);
    state.clozeActiveSlot = 0;
    state.clozeChecked = false;

    const cluster = CLUSTER_MAP.get(passage.clusterId);
    const answerSet = new Set(passage.answers);
    let bank = passage.answers.slice();

    if (state.clozeAddDistractors && cluster) {
      const extras = shuffle(
        cluster.words.map((w) => w.word).filter((w) => !answerSet.has(w))
      ).slice(0, 3);
      bank = bank.concat(extras);
    }
    state.clozeBankWords = shuffle(bank);
  }

  function getWordMeta(wordStr, clusterId) {
    const cl = CLUSTER_MAP.get(clusterId);
    if (cl) {
      const found = cl.words.find((w) => w.word === wordStr);
      if (found) return found;
    }
    return ALL_WORDS.find((w) => w.word === wordStr) || { word: wordStr, pos: '', meaning: '' };
  }

  function renderClozeMode() {
    const all = typeof CLOZE_PASSAGES !== 'undefined' ? CLOZE_PASSAGES : [];
    const scoped = getAvailablePassages();
    const list = scoped.length ? scoped : all;

    if (!list.length) {
      els.workspaceContent.innerHTML = `
        <div class="empty-state">
          <h3>Chưa có đoạn văn điền từ nào</h3>
        </div>
      `;
      return;
    }

    let passage = list.find((p) => p.id === state.clozePassageId);
    if (!passage) {
      initClozePassage(list[0].id);
      passage = list[0];
    }
    if (state.clozeSelections.length !== passage.answers.length) {
      initClozePassage(passage.id);
    }

    const currentIdx = list.findIndex((p) => p.id === passage.id);
    const cluster = CLUSTER_MAP.get(passage.clusterId);
    const filledCount = state.clozeSelections.filter(Boolean).length;

    // Build selector options
    const selectorHtml = VOCAB_DATA.map((g) => {
      const gPassages = all.filter((p) => {
        const cl = CLUSTER_MAP.get(p.clusterId);
        return cl && cl.groupId === g.id && list.some((lp) => lp.id === p.id);
      });
      if (!gPassages.length) return '';
      return `
        <optgroup label="Nhóm ${g.number}: ${escapeHtml(g.titleVi)}">
          ${gPassages
            .map((p) => {
              const cl = CLUSTER_MAP.get(p.clusterId);
              return `<option value="${p.id}" ${p.id === passage.id ? 'selected' : ''}>Cụm ${cl.code} · ${escapeHtml(p.title)} (${p.answers.length} chỗ trống)</option>`;
            })
            .join('')}
        </optgroup>
      `;
    }).join('');

    // Build passage HTML with clickable slots
    let correctCount = 0;
    const passageHtml = escapeHtml(passage.text).replace(/\{\{(\d+)\}\}/g, (_, idxStr) => {
      const i = Number(idxStr);
      const chosen = state.clozeSelections[i];
      const expected = passage.answers[i];
      const isRight = state.clozeChecked && chosen === expected;
      if (isRight) correctCount++;

      let cls = 'cloze-slot';
      if (state.clozeChecked) {
        cls += isRight ? ' correct' : ' wrong';
      } else if (i === state.clozeActiveSlot) {
        cls += ' active';
      } else if (chosen) {
        cls += ' filled';
      }

      const label = chosen ? escapeHtml(chosen) : `___`;
      const correctionHtml =
        state.clozeChecked && !isRight
          ? `<span class="cloze-correction">✓ ${escapeHtml(expected)}</span>`
          : '';

      return `<button type="button" class="${cls}" data-cloze-slot="${i}" title="${
        chosen ? 'Nhấn để chọn hoặc xóa từ' : 'Nhấn để chọn chỗ trống này'
      }"><span class="cloze-slot-num">${i + 1}</span><span>${label}</span></button>${correctionHtml}`;
    });

    // Count how many times each word in bank is used
    const usedWordSet = new Set(state.clozeSelections.filter(Boolean));

    const bankHtml = state.clozeBankWords
      .map((wStr) => {
        const isUsed = usedWordSet.has(wStr);
        const meta = getWordMeta(wStr, passage.clusterId);
        return `
          <button type="button" class="word-bank-pill ${isUsed ? 'used' : ''}" data-bank-word="${escapeHtml(wStr)}" ${
            state.clozeChecked || isUsed ? 'disabled' : ''
          }>
            <span style="display:inline-flex;align-items:center;gap:6px;">
              <span>${escapeHtml(wStr)}</span>
              ${state.clozeShowHints ? renderPosBadges(meta) : ''}
            </span>
            ${
              state.clozeShowHints
                ? `<span class="word-bank-hint">${escapeHtml(meta.meaning)}</span>`
                : ''
            }
          </button>
        `;
      })
      .join('');

    els.workspaceContent.innerHTML = `
      <div class="controls-row">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <select id="clozePassageSelect" class="select-input" aria-label="Chọn đoạn văn">${selectorHtml}</select>
          <button class="btn" id="clozePrevBtn" ${currentIdx <= 0 ? 'disabled' : ''}>← Trước</button>
          <button class="btn" id="clozeNextBtn" ${currentIdx >= list.length - 1 ? 'disabled' : ''}>Đoạn tiếp →</button>
        </div>
        <div class="control-actions">
          <button class="chip-btn ${state.clozeShowHints ? 'active' : ''}" id="clozeHintToggleBtn">💡 Gợi ý nghĩa / từ loại</button>
          <button class="chip-btn ${state.clozeAddDistractors ? 'active' : ''}" id="clozeDistractorToggleBtn">🎯 +3 từ nhiễu</button>
        </div>
      </div>

      <div class="cloze-layout">
        <div class="cloze-card">
          <div class="cloze-header">
            <div>
              <div class="prompt-banner-label">📖 Cụm ${cluster ? cluster.code : ''} · ${cluster ? escapeHtml(cluster.title) : ''}</div>
              <h3 class="cloze-title">${escapeHtml(passage.title)}</h3>
            </div>
            <span class="stat-chip">${
              state.clozeChecked
                ? `Kết quả: ${correctCount} / ${passage.answers.length} đúng`
                : `Đã điền ${filledCount} / ${passage.answers.length}`
            }</span>
          </div>

          <div class="cloze-passage">${passageHtml}</div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            ${
              !state.clozeChecked
                ? `<button class="btn btn-primary" id="clozeCheckBtn" ${filledCount === 0 ? 'disabled' : ''}>✅ Kiểm tra đáp án</button>
                   <button class="btn" id="clozeResetBtn">↻ Xóa hết</button>`
                : `<button class="btn btn-primary" id="clozeRetryBtn">↻ Làm lại đoạn này</button>
                   <button class="btn" id="clozeSpeakAllBtn">🔊 Nghe cả đoạn văn</button>
                   ${
                     currentIdx < list.length - 1
                       ? `<button class="btn btn-success" id="clozeNextAfterCheckBtn">Đoạn tiếp theo →</button>`
                       : ''
                   }`
            }
          </div>

          ${
            state.clozeChecked
              ? `<div class="cloze-translation">
                  <div style="font-weight:700;color:var(--text);margin-bottom:4px;">🇻🇳 Dịch nghĩa đoạn văn:</div>
                  <div>${escapeHtml(passage.translation)}</div>
                </div>`
              : `<div style="margin-top:14px;font-size:12.5px;color:var(--text-muted);">
                  Mẹo: Chọn một chỗ trống (đang sáng viền xanh) rồi nhấn vào từ phù hợp trong danh sách Vocab bên cạnh. Nhấn vào ô đã điền để gỡ từ ra.
                </div>`
          }
        </div>

        <aside class="cloze-card">
          <div style="font-weight:700;font-size:15px;">Danh sách Vocab cần ghép (${state.clozeBankWords.length})</div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">
            ${state.clozeChecked ? 'Nhấn vào ô hoặc làm lại để luyện tiếp' : `Đang chọn chỗ trống #${state.clozeActiveSlot + 1}`}
          </div>
          <div class="word-bank-grid">${bankHtml}</div>
        </aside>
      </div>
    `;

    bindClozeEvents(list, passage, currentIdx);
  }

  function bindClozeEvents(list, passage, currentIdx) {
    document.getElementById('clozePassageSelect')?.addEventListener('change', (e) => {
      initClozePassage(e.target.value);
      renderClozeMode();
    });

    document.getElementById('clozePrevBtn')?.addEventListener('click', () => {
      if (currentIdx > 0) {
        initClozePassage(list[currentIdx - 1].id);
        renderClozeMode();
      }
    });

    const goNext = () => {
      if (currentIdx < list.length - 1) {
        initClozePassage(list[currentIdx + 1].id);
        renderClozeMode();
      }
    };

    document.getElementById('clozeNextBtn')?.addEventListener('click', goNext);
    document.getElementById('clozeNextAfterCheckBtn')?.addEventListener('click', goNext);

    document.getElementById('clozeHintToggleBtn')?.addEventListener('click', () => {
      state.clozeShowHints = !state.clozeShowHints;
      renderClozeMode();
    });

    document.getElementById('clozeDistractorToggleBtn')?.addEventListener('click', () => {
      state.clozeAddDistractors = !state.clozeAddDistractors;
      initClozePassage(passage.id);
      renderClozeMode();
    });

    // Click slot to focus or clear if already filled
    document.querySelectorAll('[data-cloze-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.clozeChecked) return;
        const idx = Number(btn.dataset.clozeSlot);
        if (state.clozeSelections[idx] !== null) {
          state.clozeSelections[idx] = null;
          state.clozeActiveSlot = idx;
        } else {
          state.clozeActiveSlot = idx;
        }
        renderClozeMode();
      });
    });

    // Click word in bank to place into active slot
    document.querySelectorAll('[data-bank-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.clozeChecked) return;
        const word = btn.dataset.bankWord;
        const slotIdx =
          state.clozeActiveSlot >= 0 && state.clozeActiveSlot < passage.answers.length
            ? state.clozeActiveSlot
            : state.clozeSelections.findIndex((x) => x === null);
        if (slotIdx === -1) return;

        state.clozeSelections[slotIdx] = word;
        // Move active slot to next empty slot
        const nextEmpty = state.clozeSelections.findIndex((x, i) => i > slotIdx && x === null);
        const anyEmpty = state.clozeSelections.findIndex((x) => x === null);
        state.clozeActiveSlot = nextEmpty !== -1 ? nextEmpty : anyEmpty !== -1 ? anyEmpty : slotIdx;
        renderClozeMode();
      });
    });

    document.getElementById('clozeCheckBtn')?.addEventListener('click', () => {
      state.clozeChecked = true;
      renderClozeMode();
    });

    document.getElementById('clozeResetBtn')?.addEventListener('click', () => {
      state.clozeSelections = new Array(passage.answers.length).fill(null);
      state.clozeActiveSlot = 0;
      renderClozeMode();
    });

    document.getElementById('clozeRetryBtn')?.addEventListener('click', () => {
      initClozePassage(passage.id);
      renderClozeMode();
    });

    document.getElementById('clozeSpeakAllBtn')?.addEventListener('click', () => {
      const fullText = passage.text.replace(/\{\{(\d+)\}\}/g, (_, i) => passage.answers[Number(i)]);
      speakWord(fullText);
    });
  }

  // =========================================================================
  // MAIN RENDER & GLOBAL EVENTS
  // =========================================================================
  function renderWorkspace() {
    if (state.mode === 'list') renderListMode();
    else if (state.mode === 'flashcards') renderFlashcardsMode();
    else if (state.mode === 'quiz') renderQuizMode();
    else if (state.mode === 'cloze') renderClozeMode();
    else if (state.mode === 'typing') renderTypingMode();
    else if (state.mode === 'writing') renderWritingMode();
  }

  function renderAll() {
    updateHeader();
    updateProgressUI();
    renderWorkspace();
  }

  // Sidebar event delegation
  document.querySelector('.sidebar').addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-toggle-group]');
    if (toggleBtn) {
      const gid = toggleBtn.dataset.toggleGroup;
      if (state.collapsedGroups.has(gid)) state.collapsedGroups.delete(gid);
      else state.collapsedGroups.add(gid);
      renderSidebar();
      return;
    }

    const navBtn = e.target.closest('[data-scope-type]');
    if (navBtn) {
      selectScope(navBtn.dataset.scopeType, navBtn.dataset.scopeId);
    }
  });

  // Mode tabs
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectMode(tab.dataset.mode));
  });

  // Search
  els.globalSearchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    resetActiveStudySession();
    renderAll();
  });

  // Theme toggle
  els.themeToggleBtn.addEventListener('click', () => {
    progress.theme = progress.theme === 'dark' ? 'light' : 'dark';
    saveProgress();
    applyTheme();
  });

  // Voice toggle
  els.voiceToggleBtn.addEventListener('click', () => {
    progress.voice = progress.voice === 'en-US' ? 'en-GB' : 'en-US';
    saveProgress();
    applyVoiceLabel();
    showToast(`Giọng đọc: ${progress.voice === 'en-GB' ? 'Anh - Anh (UK)' : 'Anh - Mỹ (US)'}`);
  });

  // Mobile sidebar
  els.openSidebarBtn.addEventListener('click', () => {
    els.sidebar.classList.add('open');
    els.sidebarBackdrop.classList.add('open');
  });

  function closeMobileSidebar() {
    els.sidebar.classList.remove('open');
    els.sidebarBackdrop.classList.remove('open');
  }

  els.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
  els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

  // Export & Reset
  els.exportDataBtn.addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      masteredCount: progress.mastered.size,
      totalWords: ALL_WORDS.length,
      mastered: Array.from(progress.mastered),
      starred: Array.from(progress.starred),
      drafts: progress.drafts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vocabstudio-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống tệp sao lưu tiến độ!');
  });

  els.resetProgressBtn.addEventListener('click', () => {
    if (!confirm('Bạn có chắc muốn đặt lại toàn bộ tiến độ đã thuộc, đánh dấu sao và bản nháp?')) return;
    progress.mastered.clear();
    progress.starred.clear();
    progress.drafts = {};
    saveProgress();
    resetActiveStudySession();
    renderAll();
    showToast('Đã đặt lại toàn bộ tiến độ.');
  });

  // Global keyboard shortcuts for Flashcards & Quiz
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (state.mode === 'flashcards' && state.fcDeck.length > 0) {
      const card = state.fcDeck[state.fcIndex];
      if (e.code === 'Space') {
        e.preventDefault();
        state.fcFlipped = !state.fcFlipped;
        document.getElementById('flashcardEl')?.classList.toggle('flipped', state.fcFlipped);
      } else if (e.key === 'ArrowRight') {
        fcGo(1);
      } else if (e.key === 'ArrowLeft') {
        fcGo(-1);
      } else if (e.key === '1') {
        fcSetMastered(false);
      } else if (e.key === '2') {
        fcSetMastered(true);
      } else if (e.key.toLowerCase() === 'a') {
        speakWord(card.word);
      } else if (e.key.toLowerCase() === 's') {
        toggleStarred(card.id);
        renderFlashcardsMode();
      }
    } else if (state.mode === 'quiz' && state.quizQuestions.length > 0 && !state.quizFinished) {
      if (!state.quizAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < state.quizQuestions[state.quizIndex].options.length) {
          answerQuiz(idx);
        }
      } else if (state.quizAnswered && e.key === 'Enter') {
        nextQuizQuestion();
      }
    }
  });

  // Init
  applyTheme();
  applyVoiceLabel();
  renderAll();
})();
