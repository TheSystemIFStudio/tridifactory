/* Tridifactory – contenuti dinamici e area gestore (Supabase, senza librerie esterne).
 * Comunica con Supabase tramite le API REST e Auth, usando fetch. */
(function () {
  'use strict';

  var cfg = window.TRIDI_CONFIG || {};
  var SESSION_KEY = 'tridi_session';
  var configured = !!cfg.SUPABASE_URL && !!cfg.SUPABASE_ANON_KEY &&
    cfg.SUPABASE_URL.indexOf('TUO-PROGETTO') === -1 &&
    cfg.SUPABASE_ANON_KEY.indexOf('INSERISCI') === -1;

  var CATEGORY_LABEL = { vr: 'Realtà virtuale', '3d': '3D e 4D/5D', tour: 'Tour virtuali', olo: 'Ologrammi' };

  /* ---------- utilità ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function youtubeSrc(id) {
    return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id);
  }
  function youtubeIdFrom(input) {
    var s = String(input || '').trim();
    var m = s.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : '';
  }

  /* ---------- sessione ---------- */
  function readSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }
  function writeSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
  function clearSession() { localStorage.removeItem(SESSION_KEY); }

  function userIdFromToken(token) {
    try {
      var payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).sub;
    } catch (e) { return null; }
  }

  function authRequest(path, body) {
    return fetch(cfg.SUPABASE_URL + '/auth/v1/' + path, {
      method: 'POST',
      headers: { apikey: cfg.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error_description || d.msg || d.message || 'Operazione non riuscita');
        return d;
      });
    });
  }

  function signIn(email, password) {
    return authRequest('token?grant_type=password', { email: email, password: password })
      .then(function (d) {
        writeSession({ access_token: d.access_token, refresh_token: d.refresh_token,
          expires_at: Date.now() + d.expires_in * 1000 });
      });
  }

  function refreshIfNeeded() {
    var s = readSession();
    if (!s) return Promise.resolve(null);
    if (Date.now() < s.expires_at - 60000) return Promise.resolve(s);
    return authRequest('token?grant_type=refresh_token', { refresh_token: s.refresh_token })
      .then(function (d) {
        var next = { access_token: d.access_token, refresh_token: d.refresh_token,
          expires_at: Date.now() + d.expires_in * 1000 };
        writeSession(next);
        return next;
      })
      .catch(function () { clearSession(); return null; });
  }

  function signOut() {
    var s = readSession();
    clearSession();
    if (s) {
      fetch(cfg.SUPABASE_URL + '/auth/v1/logout', {
        method: 'POST',
        headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + s.access_token }
      }).catch(function () {});
    }
  }

  /* ---------- REST (database) ---------- */
  function rest(method, table, query, body, session) {
    var token = session ? session.access_token : cfg.SUPABASE_ANON_KEY;
    var headers = { apikey: cfg.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      headers.Prefer = 'return=representation';
    }
    return fetch(cfg.SUPABASE_URL + '/rest/v1/' + table + (query || ''), {
      method: method,
      headers: headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var data = t ? JSON.parse(t) : null;
        if (!r.ok) throw new Error((data && (data.message || data.hint)) || 'Errore del database');
        return data;
      });
    });
  }

  /* ---------- render contenuti pubblici ---------- */
  var activeFilter = 'all';

  function applyVideoFilter() {
    document.querySelectorAll('.video-item').forEach(function (li) {
      li.hidden = !(activeFilter === 'all' || li.getAttribute('data-cat') === activeFilter);
    });
  }

  function renderVideos(rows) {
    var list = document.getElementById('video-list');
    if (!list || !rows || !rows.length) return;
    list.innerHTML = rows.map(function (v) {
      return '<li class="video-item" data-cat="' + esc(v.category) + '">' +
        '<div class="video-wrap"><iframe loading="lazy" src="' + esc(youtubeSrc(v.youtube_id)) + '" title="' +
        esc(v.title) + '" allowfullscreen></iframe></div>' +
        '<h3>' + esc(v.title) + '</h3><p>' + esc(v.description) + '</p></li>';
    }).join('');
    applyVideoFilter();
  }

  function renderImages(rows) {
    var box = document.getElementById('foto-grid');
    if (!box) return;
    if (!rows || !rows.length) {
      box.innerHTML = '<p class="muted">Nessuna immagine pubblicata.</p>';
      return;
    }
    box.innerHTML = rows.map(function (im) {
      return '<figure class="photo"><img loading="lazy" src="' + esc(im.url) + '" alt="' + esc(im.alt) + '">' +
        (im.caption ? '<figcaption>' + esc(im.caption) + '</figcaption>' : '') + '</figure>';
    }).join('');
  }

  function loadPublic() {
    if (!configured) return;
    rest('GET', 'videos', '?select=*&order=position.asc,created_at.asc')
      .then(renderVideos).catch(function () {});
    rest('GET', 'images', '?select=*&order=position.asc,created_at.asc')
      .then(renderImages).catch(function () {});
  }

  /* ---------- area gestore ---------- */
  var admin = {
    root: null, loginBox: null, panel: null, status: null,
    session: null
  };

  function setStatus(msg, ok) {
    if (!admin.status) return;
    admin.status.textContent = msg || '';
    admin.status.className = 'form-status ' + (ok ? 'ok' : 'err');
  }

  function showLogin() {
    admin.loginBox.hidden = false;
    admin.panel.hidden = true;
  }

  function showPanel() {
    admin.loginBox.hidden = true;
    admin.panel.hidden = false;
    loadAdminLists();
  }

  function loadAdminLists() {
    if (!admin.session) return;
    rest('GET', 'videos', '?select=*&order=position.asc,created_at.asc', undefined, admin.session)
      .then(function (rows) {
        var ul = document.getElementById('admin-video-list');
        ul.innerHTML = rows.map(function (v) {
          return '<li><span>' + esc(v.title) + ' <small>(' + esc(CATEGORY_LABEL[v.category] || v.category) +
            ')</small></span><button class="btn btn-small btn-danger" data-del-video="' + esc(v.id) +
            '">Rimuovi</button></li>';
        }).join('') || '<li class="muted">Nessun video.</li>';
      }).catch(function (e) { setStatus(e.message); });
    rest('GET', 'images', '?select=*&order=position.asc,created_at.asc', undefined, admin.session)
      .then(function (rows) {
        var ul = document.getElementById('admin-image-list');
        ul.innerHTML = rows.map(function (im) {
          return '<li><span>' + esc(im.alt) + '</span>' +
            '<button class="btn btn-small btn-danger" data-del-image="' + esc(im.id) + '">Rimuovi</button></li>';
        }).join('') || '<li class="muted">Nessuna immagine.</li>';
      }).catch(function (e) { setStatus(e.message); });
  }

  function refreshAfterChange() {
    loadPublic();
    loadAdminLists();
  }

  function checkManager(session) {
    var uid = userIdFromToken(session.access_token);
    return rest('GET', 'managers', '?select=user_id&user_id=eq.' + encodeURIComponent(uid), undefined, session)
      .then(function (rows) { return rows && rows.length > 0; });
  }

  function initAdmin() {
    admin.root = document.getElementById('gestore');
    if (!admin.root) return;
    admin.loginBox = document.getElementById('gestore-login');
    admin.panel = document.getElementById('gestore-panel');
    admin.status = document.getElementById('gestore-status');

    if (!configured) {
      admin.loginBox.innerHTML = '<p class="muted">Area gestore non ancora configurata: inserisci URL e chiave in <code>js/config.js</code>.</p>';
      admin.loginBox.hidden = false;
      admin.panel.hidden = true;
      return;
    }

    document.getElementById('gestore-login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = this.elements.email.value.trim();
      var password = this.elements.password.value;
      setStatus('Accesso in corso…', true);
      signIn(email, password).then(function () {
        return refreshIfNeeded();
      }).then(function (s) {
        admin.session = s;
        return checkManager(s);
      }).then(function (isManager) {
        if (!isManager) {
          signOut();
          admin.session = null;
          throw new Error('Questo account non è abilitato come gestore.');
        }
        setStatus('');
        document.getElementById('gestore-login-form').reset();
        showPanel();
      }).catch(function (err) { setStatus(err.message); });
    });

    document.getElementById('gestore-logout').addEventListener('click', function () {
      signOut();
      admin.session = null;
      setStatus('Sei uscito dall\'area gestore.', true);
      showLogin();
    });

    document.getElementById('video-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = this.elements;
      var id = youtubeIdFrom(f.youtube.value);
      if (!id) { setStatus('Link o ID YouTube non valido.'); return; }
      if (!f.title.value.trim()) { setStatus('Inserisci il titolo.'); return; }
      rest('POST', 'videos', '', {
        youtube_id: id,
        title: f.title.value.trim(),
        description: f.description.value.trim(),
        category: f.category.value,
        position: parseInt(f.position.value, 10) || 0
      }, admin.session).then(function () {
        setStatus('Video aggiunto.', true);
        f.youtube.value = ''; f.title.value = ''; f.description.value = '';
        refreshAfterChange();
      }).catch(function (err) { setStatus(err.message); });
    });

    document.getElementById('image-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = this.elements;
      if (!/^https:\/\//.test(f.url.value.trim())) { setStatus('L\'indirizzo immagine deve iniziare con https://'); return; }
      if (!f.alt.value.trim()) { setStatus('Inserisci la descrizione dell\'immagine.'); return; }
      rest('POST', 'images', '', {
        url: f.url.value.trim(),
        alt: f.alt.value.trim(),
        caption: f.caption.value.trim(),
        position: parseInt(f.position.value, 10) || 0
      }, admin.session).then(function () {
        setStatus('Immagine aggiunta.', true);
        f.url.value = ''; f.alt.value = ''; f.caption.value = '';
        refreshAfterChange();
      }).catch(function (err) { setStatus(err.message); });
    });

    admin.root.addEventListener('click', function (e) {
      var t = e.target;
      var table = t.getAttribute && (t.getAttribute('data-del-video') ? 'videos' :
        t.getAttribute('data-del-image') ? 'images' : null);
      if (!table) return;
      var id = t.getAttribute('data-del-video') || t.getAttribute('data-del-image');
      if (!window.confirm('Rimuovere questo elemento? L\'operazione non si può annullare.')) return;
      rest('DELETE', table, '?id=eq.' + encodeURIComponent(id), undefined, admin.session)
        .then(function () { setStatus('Elemento rimosso.', true); refreshAfterChange(); })
        .catch(function (err) { setStatus(err.message); });
    });

    // Ripristino sessione al ritorno sulla pagina
    refreshIfNeeded().then(function (s) {
      if (!s) { showLogin(); return; }
      admin.session = s;
      return checkManager(s).then(function (ok) {
        if (ok) showPanel(); else { signOut(); admin.session = null; showLogin(); }
      });
    }).catch(showLogin);
  }

  /* ---------- filtro video (anche per elementi caricati dal database) ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.vfilter');
    if (!btn) return;
    activeFilter = btn.getAttribute('data-vfilter');
    document.querySelectorAll('.vfilter').forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    applyVideoFilter();
  });

  document.addEventListener('DOMContentLoaded', function () {
    loadPublic();
    initAdmin();
  });
})();
