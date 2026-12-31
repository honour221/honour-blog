/* ══════════════════════════════════════════════════════════
   HONOUR'S BLOG — front-end logic (no build step needed)
   Works on both index.html (feed) and post.html (article).
   ══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // ── CONFIG ──────────────────────────────────────────────
  var GUESTBOOK_KEY = 'honourBlogGuestbookV1';
  var VISITS_KEY = 'honourBlogVisitsV1';
  var SESSION_KEY = 'honourBlogSessionV1';
  var BASE_VISITS = 1347;

  var posts = (window.BLOG_POSTS || []).slice().sort(function (a, b) {
    return new Date(b.date + 'T00:00:00') - new Date(a.date + 'T00:00:00');
  });

  var categories = [];
  posts.forEach(function (p) {
    if (categories.indexOf(p.category) === -1) categories.push(p.category);
  });

  var page = document.body.getAttribute('data-page') || 'home';

  // ── HELPERS ─────────────────────────────────────────────
  function $(id) { return document.getElementById(id); }

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    var d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function stripHTML(html) {
    return String(html || '').replace(/<[^>]*>/g, ' ');
  }

  function postUrl(post) {
    return 'post.html?slug=' + encodeURIComponent(post.slug);
  }

  function readText(id) {
    var el = $(id);
    return el ? el.textContent.trim() : '';
  }

  // ── SHARED: header date + footer year ───────────────────
  function initCommon() {
    var d = new Date();
    var opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    var dateEl = $('dateDisplay');
    if (dateEl) dateEl.textContent = d.toLocaleDateString('en-US', opts).toUpperCase();
    var yearEl = $('year');
    if (yearEl) yearEl.textContent = String(d.getFullYear());
  }

  // ── SHARED: visitor counter ─────────────────────────────
  function initCounter() {
    var digitsEl = $('counterDigits');
    var labelEl = $('counterLabel');
    if (!digitsEl && !labelEl) return;

    var visits = BASE_VISITS + 1;
    try {
      var stored = parseInt(window.localStorage.getItem(VISITS_KEY), 10);
      if (!isFinite(stored) || stored < BASE_VISITS) stored = BASE_VISITS;
      if (!window.sessionStorage.getItem(SESSION_KEY)) {
        visits = stored + 1;
        window.localStorage.setItem(VISITS_KEY, String(visits));
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } else {
        visits = stored;
      }
    } catch (e) {
      // Storage blocked (private mode etc.) — show a sensible number.
      visits = BASE_VISITS + 1;
    }

    var padded = String(visits).padStart(6, '0');
    if (digitsEl) {
      digitsEl.innerHTML = padded.split('').map(function (ch) {
        return '<span class="digit">' + ch + '</span>';
      }).join('');
    }
    if (labelEl) labelEl.textContent = 'You are visitor #' + padded;
  }

  // ── SHARED: sidebar recent posts ────────────────────────
  function renderRecent() {
    var list = $('recentPosts');
    if (!list) return;
    list.innerHTML = posts.slice(0, 5).map(function (p) {
      return '<li><a href="' + postUrl(p) + '">' + escapeHTML(p.title) + '</a>' +
        '<span class="date">' + escapeHTML(formatDate(p.date)) + '</span></li>';
    }).join('');
  }

  // ── SHARED: sidebar categories ──────────────────────────
  function renderSidebarCategories(onHome) {
    var list = $('sidebarCategories');
    if (!list) return;
    list.innerHTML = categories.map(function (cat) {
      var count = posts.filter(function (p) { return p.category === cat; }).length;
      if (onHome) {
        return '<li><button type="button" class="linklike" data-cat="' + escapeHTML(cat) + '">' +
          escapeHTML(cat) + '</button><span class="cat-count">' + count + '</span></li>';
      }
      return '<li><a href="index.html?category=' + encodeURIComponent(cat) + '#posts">' +
        escapeHTML(cat) + '</a><span class="cat-count">' + count + '</span></li>';
    }).join('');

    if (onHome) {
      list.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-cat]');
        if (!btn) return;
        applyCategory(btn.getAttribute('data-cat'));
        var postsEl = $('posts');
        if (postsEl) postsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  // ── HOME: post cards ────────────────────────────────────
  function cardHTML(post, headingTag) {
    var h = headingTag || 'h3';
    var url = postUrl(post);
    return '' +
      '<article class="post-card">' +
        '<span class="post-stamp" aria-hidden="true">' + (post.cover || '★') + '</span>' +
        '<p class="post-category">' + escapeHTML(post.category) + '</p>' +
        '<' + h + ' class="post-title"><a href="' + url + '">' + escapeHTML(post.title) + '</a></' + h + '>' +
        '<p class="post-byline">' + escapeHTML(formatDate(post.date)) + ' &nbsp;|&nbsp; ' +
          escapeHTML(post.readTime) + ' min read</p>' +
        '<p class="post-excerpt">' + escapeHTML(post.excerpt) + '</p>' +
        '<a class="read-more" href="' + url + '">Read More »</a>' +
      '</article>';
  }

  function featuredHTML(post) {
    var url = postUrl(post);
    return '' +
      '<p class="post-category">' + escapeHTML(post.category) + '</p>' +
      '<h2 class="post-title"><a href="' + url + '">' + escapeHTML(post.title) + '</a></h2>' +
      '<p class="post-byline">By <strong>Honour</strong> &nbsp;|&nbsp; ' +
        escapeHTML(formatDate(post.date)) + ' &nbsp;|&nbsp; ' + escapeHTML(post.readTime) +
        ' min read</p>' +
      '<p class="post-excerpt">' + escapeHTML(post.excerpt) + '</p>' +
      '<a class="read-more" href="' + url + '">Continue Reading »</a>';
  }

  // ── HOME: feed state, search & filtering ────────────────
  var state = { query: '', category: 'All' };

  function applyCategory(cat) {
    if (cat === 'All' || categories.indexOf(cat) === -1) {
      state.category = 'All';
    } else {
      state.category = cat;
    }
    renderFeed();
    syncURL();
  }

  function syncURL() {
    if (!window.history || !window.history.replaceState) return;
    try {
      var url = new URL(window.location.href);
      if (state.category !== 'All') url.searchParams.set('category', state.category);
      else url.searchParams.delete('category');
      if (state.query) url.searchParams.set('q', state.query);
      else url.searchParams.delete('q');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) { /* ignore */ }
  }

  function filterPosts() {
    var q = state.query.trim().toLowerCase();
    return posts.filter(function (p) {
      if (state.category !== 'All' && p.category !== state.category) return false;
      if (!q) return true;
      var haystack = (p.title + ' ' + p.excerpt + ' ' + p.category + ' ' + stripHTML(p.body)).toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function renderChips() {
    var wrap = $('categoryChips');
    if (!wrap) return;
    var all = ['All'].concat(categories);
    wrap.innerHTML = all.map(function (cat) {
      var count = cat === 'All' ? posts.length : posts.filter(function (p) { return p.category === cat; }).length;
      return '<button type="button" class="chip" data-cat="' + escapeHTML(cat) + '" aria-pressed="' +
        (state.category === cat ? 'true' : 'false') + '">' +
        escapeHTML(cat) + ' (' + count + ')</button>';
    }).join('');
  }

  function renderFeed() {
    var filtered = filterPosts();
    var featured = $('featuredPost');
    var grid = $('postGrid');
    var divider = $('morePostsDivider');
    var empty = $('emptyState');
    var countEl = $('postsCount');
    var statusEl = $('toolbarStatus');

    var hasFilters = state.category !== 'All' || state.query.trim() !== '';

    // Chips pressed state
    var chips = document.querySelectorAll('#categoryChips .chip');
    Array.prototype.forEach.call(chips, function (chip) {
      chip.setAttribute('aria-pressed', chip.getAttribute('data-cat') === state.category ? 'true' : 'false');
    });

    if (countEl) {
      countEl.textContent = filtered.length + ' of ' + posts.length + (posts.length === 1 ? ' post' : ' posts');
    }

    if (statusEl) {
      if (hasFilters) {
        var bits = [];
        if (state.category !== 'All') bits.push('in <strong>' + escapeHTML(state.category) + '</strong>');
        if (state.query.trim()) bits.push('matching “<strong>' + escapeHTML(state.query.trim()) + '</strong>”');
        statusEl.innerHTML = 'Showing ' + filtered.length + ' ' +
          (filtered.length === 1 ? 'post' : 'posts') + ' ' + bits.join(' ');
      } else {
        statusEl.textContent = '';
      }
    }

    if (!filtered.length) {
      if (featured) { featured.hidden = true; featured.innerHTML = ''; }
      if (grid) grid.innerHTML = '';
      if (divider) divider.style.display = 'none';
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    if (hasFilters) {
      if (featured) { featured.hidden = true; featured.innerHTML = ''; }
      if (divider) divider.style.display = 'flex';
      if (divider) divider.textContent = '✦ RESULTS ✦';
      if (grid) grid.innerHTML = filtered.map(function (p) { return cardHTML(p); }).join('');
    } else {
      if (featured) {
        featured.hidden = false;
        featured.innerHTML = featuredHTML(filtered[0]);
      }
      if (divider) divider.textContent = '✦ MORE POSTS ✦';
      var rest = filtered.slice(1);
      if (rest.length) {
        if (divider) divider.style.display = 'flex';
        if (grid) grid.innerHTML = rest.map(function (p) { return cardHTML(p); }).join('');
      } else {
        if (divider) divider.style.display = 'none';
        if (grid) grid.innerHTML = '';
      }
    }
  }

  function initHome() {
    // Initial state from URL
    try {
      var params = new URLSearchParams(window.location.search);
      var cat = params.get('category');
      var q = params.get('q');
      if (cat && categories.indexOf(cat) !== -1) state.category = cat;
      if (q) state.query = q;
    } catch (e) { /* ignore */ }

    var searchInput = $('searchInput');
    var searchForm = $('searchForm');
    var chips = $('categoryChips');

    if (searchInput) {
      searchInput.value = state.query;
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        renderFeed();
        syncURL();
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && searchInput.value) {
          searchInput.value = '';
          state.query = '';
          renderFeed();
          syncURL();
        }
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.query = searchInput ? searchInput.value : '';
        renderFeed();
        syncURL();
      });
    }

    if (chips) {
      chips.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-cat]');
        if (!btn) return;
        applyCategory(btn.getAttribute('data-cat'));
      });
    }

    var resetBtn = $('resetFilters');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.query = '';
        state.category = 'All';
        if (searchInput) searchInput.value = '';
        renderFeed();
        syncURL();
        if (searchInput) searchInput.focus();
      });
    }

    // "/" focuses the search box
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (document.activeElement && document.activeElement.isContentEditable)) return;
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    });

    renderChips();
    renderFeed();
    renderSidebarCategories(true);
  }

  // ── HOME: guestbook (saved in this browser) ─────────────
  function loadGuestbook() {
    try {
      var raw = window.localStorage.getItem(GUESTBOOK_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveGuestbook(entries) {
    try {
      window.localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(entries.slice(0, 100)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function renderGuestbook() {
    var wrap = $('guestbookEntries');
    if (!wrap) return;
    var entries = loadGuestbook();

    if (!entries.length) {
      wrap.innerHTML = '<div class="guestbook-empty">No notes yet — be the first to sign the guestbook! ✍️</div>';
      return;
    }

    wrap.innerHTML = entries.map(function (entry) {
      var dateText = '';
      try {
        dateText = new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      } catch (e) { dateText = ''; }
      var place = entry.place ? ' <span class="guest-entry-place">· ' + escapeHTML(entry.place) + '</span>' : '';
      return '' +
        '<article class="guest-entry">' +
          '<div class="guest-entry-head">' +
            '<span><span class="guest-entry-name">' + escapeHTML(entry.name) + '</span>' + place + '</span>' +
            '<span class="guest-entry-date">' + escapeHTML(dateText) + '</span>' +
          '</div>' +
          '<p class="guest-entry-message">' + escapeHTML(entry.message) + '</p>' +
        '</article>';
    }).join('');
  }

  function initGuestbook() {
    var form = $('guestbookForm');
    if (!form) return;
    var nameEl = $('gbName');
    var placeEl = $('gbPlace');
    var messageEl = $('gbMessage');
    var errorEl = $('guestbookError');
    var entriesWrap = $('guestbookEntries');

    function setMessage(text, isError) {
      if (!errorEl) return;
      errorEl.textContent = text || '';
      errorEl.className = isError ? 'form-error' : 'form-success';
    }

    [nameEl, placeEl, messageEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        if (errorEl && errorEl.textContent) setMessage('', true);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (nameEl.value || '').trim();
      var place = (placeEl.value || '').trim();
      var message = (messageEl.value || '').trim();

      if (!name) {
        setMessage('Please tell me your name first.', true);
        nameEl.focus();
        return;
      }
      if (!message) {
        setMessage('Don’t forget to write a message!', true);
        messageEl.focus();
        return;
      }

      var entry = {
        name: name.slice(0, 40),
        place: place.slice(0, 40),
        message: message.slice(0, 400),
        date: new Date().toISOString()
      };

      var entries = loadGuestbook();
      entries.unshift(entry);
      var saved = saveGuestbook(entries);

      if (saved) {
        renderGuestbook();
        setMessage('Thanks, ' + name + '! Your note is on the board. 💛', false);
      } else {
        // Browser storage unavailable — still show the note for this visit.
        if (entriesWrap) {
          var old = entriesWrap.querySelector('.guestbook-empty');
          if (old) old.remove();
          entriesWrap.insertAdjacentHTML('afterbegin',
            '<article class="guest-entry">' +
              '<div class="guest-entry-head"><span><span class="guest-entry-name">' + escapeHTML(entry.name) +
              '</span></span></div>' +
              '<p class="guest-entry-message">' + escapeHTML(entry.message) + '</p>' +
            '</article>');
        }
        setMessage('Your note shows for now, but your browser blocked local saving.', true);
      }

      form.reset();
      if (entriesWrap) {
        // keep newest entry in view
        entriesWrap.scrollTop = 0;
      }
    });

    renderGuestbook();
  }

  // ── POST PAGE ───────────────────────────────────────────
  function initPostPage() {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get('slug');
    var post = null;
    for (var i = 0; i < posts.length; i++) {
      if (posts[i].slug === slug) { post = posts[i]; break; }
    }

    renderSidebarCategories(false);
    renderRecent();

    var article = $('article');
    var notFound = $('notFound');
    var relatedSection = $('relatedSection');

    if (!post) {
      if (article) article.hidden = true;
      if (relatedSection) relatedSection.hidden = true;
      if (notFound) notFound.hidden = false;
      document.title = 'Post not found — Honour\'s Blog';
      return;
    }

    document.title = post.title + " — Honour's Blog";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', post.excerpt);

    var catEl = $('articleCategory');
    if (catEl) {
      catEl.innerHTML = '<a href="index.html?category=' + encodeURIComponent(post.category) + '#posts">' +
        escapeHTML(post.category) + '</a>';
    }
    var titleEl = $('articleTitle');
    if (titleEl) titleEl.textContent = post.title;
    var bylineEl = $('articleByline');
    if (bylineEl) {
      bylineEl.innerHTML = 'By <strong>Honour</strong> &nbsp;|&nbsp; ' +
        escapeHTML(formatDate(post.date)) + ' &nbsp;|&nbsp; ' + escapeHTML(post.readTime) + ' min read';
    }
    var bodyEl = $('articleBody');
    if (bodyEl) bodyEl.innerHTML = post.body;

    // Prev / next
    var idx = posts.indexOf(post);
    var newer = idx > 0 ? posts[idx - 1] : null;
    var older = idx < posts.length - 1 ? posts[idx + 1] : null;
    var navEl = $('postNav');
    if (navEl) {
      var newerHTML = newer
        ? '<a href="' + postUrl(newer) + '"><span class="dir">← Newer post</span><span class="t">' + escapeHTML(newer.title) + '</span></a>'
        : '<span class="spacer" aria-hidden="true"></span>';
      var olderHTML = older
        ? '<a class="next" href="' + postUrl(older) + '"><span class="dir">Older post →</span><span class="t">' + escapeHTML(older.title) + '</span></a>'
        : '<span class="spacer" aria-hidden="true"></span>';
      navEl.innerHTML = newerHTML + olderHTML;
    }

    // Related posts: same category first, then most recent, excluding current
    var related = posts.filter(function (p) { return p.slug !== post.slug; }).sort(function (a, b) {
      var aSame = a.category === post.category ? 0 : 1;
      var bSame = b.category === post.category ? 0 : 1;
      if (aSame !== bSame) return aSame - bSame;
      return new Date(b.date + 'T00:00:00') - new Date(a.date + 'T00:00:00');
    }).slice(0, 2);
    var relWrap = $('relatedPosts');
    if (relWrap) {
      relWrap.innerHTML = related.map(function (p) { return cardHTML(p); }).join('');
    }
    if (relatedSection) relatedSection.hidden = related.length === 0;

    // Copy link button
    var copyBtn = $('copyLinkBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var url = window.location.href;
        function done(ok) {
          var original = '🔗 Copy link';
          copyBtn.textContent = ok ? '✓ Link copied!' : 'Press Ctrl+C to copy';
          if (!ok) {
            // Last-resort fallback: select the URL in a prompt
            window.prompt('Copy this link:', url);
          }
          setTimeout(function () { copyBtn.textContent = original; }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
        } else {
          try {
            var tmp = document.createElement('textarea');
            tmp.value = url;
            tmp.setAttribute('readonly', '');
            tmp.style.position = 'fixed';
            tmp.style.opacity = '0';
            document.body.appendChild(tmp);
            tmp.select();
            var ok = document.execCommand('copy');
            document.body.removeChild(tmp);
            done(ok);
          } catch (e) { done(false); }
        }
      });
    }

    // Reading progress bar
    var bar = $('readingProgress');
    if (bar) {
      var updateBar = function () {
        var doc = document.documentElement;
        var max = (doc.scrollHeight - window.innerHeight);
        var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 100;
        bar.style.width = pct + '%';
      };
      window.addEventListener('scroll', updateBar, { passive: true });
      window.addEventListener('resize', updateBar);
      updateBar();
    }
  }

  // ── BOOT ────────────────────────────────────────────────
  initCommon();
  initCounter();
  if (page === 'post') {
    initPostPage();
  } else {
    initHome();
    initGuestbook();
  }
  renderRecent();
})();
