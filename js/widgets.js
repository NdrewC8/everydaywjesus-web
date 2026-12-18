/* ──────────────────────────────────────────────────────────────
 * 매매주 챗봇 + 치유간증 찾기
 *  챗봇은 기존 매매주 앱(www.everydaywjesus.com)과 같은 서버(ssbi.kr/mmj)를 씁니다(답변은 한국어).
 *  치유간증 찾기는 다국어 채널 @healing.testimonieS 의 재생목록(js/youtube.js)을 씁니다.
 * ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var API = 'https://ssbi.kr/mmj/api';
  var APP_URL = 'https://www.everydaywjesus.com/';
  var I18N = window.EWJ_I18N || { t: function (k) { return k; }, lang: 'ko', onChange: function () {} };
  function t(k, v) {
    var s = I18N.t(k);
    if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); });
    return s;
  }
  /* 화면 언어로 YouTube 플레이어 언어·자막 맞추기 (app.js 와 같은 규칙) */
  function ytLangParams() {
    var l = I18N.lang || 'ko', hl = { zh: 'zh-CN' }[l] || l, cc = { zh: 'zh-Hans' }[l] || l;
    return l === 'ko' ? '&hl=ko' : '&hl=' + hl + '&cc_load_policy=1&cc_lang_pref=' + cc;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function getJSON(url, opt) {
    return fetch(url, opt).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  /* ═════════════ 챗봇 ═════════════ */
  function initChat() {
    var fab = el('button'); fab.id = 'chatFab'; fab.type = 'button';
    var panel = el('div'); panel.id = 'chatPanel'; panel.setAttribute('role', 'dialog');
    panel.innerHTML =
      '<div class="chat-head"><span id="chatTitle"></span><button type="button" id="chatClose">✕</button></div>' +
      '<div id="chatLog"></div><div class="chat-menu" id="chatMenu"></div>' +
      '<form class="chat-in" id="chatForm"><input id="chatInput" maxlength="200" autocomplete="off"><button type="submit" id="chatSend"></button></form>';
    document.body.appendChild(fab); document.body.appendChild(panel);
    var log = panel.querySelector('#chatLog'), form = panel.querySelector('#chatForm'),
        input = panel.querySelector('#chatInput'), menu = panel.querySelector('#chatMenu');

    // 버튼 글자는 번역하되, 서버에 보내는 질문은 서버가 알아듣는 한국어 그대로
    // 두 번째 값이 '#…' 이면 서버에 묻지 않고 홈페이지의 해당 섹션으로 이동한다
    var MENU = [['chat.menu.sasamo', '사사모 일정 알려주세요'], ['chat.menu.tuesday', '다음 화요치유사역 일정 알려주세요'], ['chat.menu.branch', '#branch']];
    function goSection(hash) {
      var sec = document.querySelector(hash);
      if (!sec) return;
      toggle(false);
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', hash);
      var box = sec.querySelector('input[type="search"]');
      // 휴대폰에서는 키보드가 화면을 가리므로 검색칸 자동 선택은 PC(마우스)에서만
      if (box && window.matchMedia && matchMedia('(hover: hover)').matches) setTimeout(function () { try { box.focus({ preventScroll: true }); } catch (e) { box.focus(); } }, 600);
    }
    var busy = false, greeted = false, fabAlert = false;

    function labels() {
      panel.setAttribute('aria-label', t('chat.title'));
      panel.querySelector('#chatTitle').textContent = t('chat.title');
      panel.querySelector('#chatClose').setAttribute('aria-label', t('nav.close'));
      input.placeholder = t('chat.placeholder');
      panel.querySelector('#chatSend').textContent = t('chat.send');
      menu.innerHTML = '';
      MENU.forEach(function (m) {
        var b = el('button', null, t(m[0])); b.type = 'button';
        b.onclick = function () { if (m[1].charAt(0) === '#') goSection(m[1]); else run(m[1], t(m[0])); };
        menu.appendChild(b);
      });
      setFab();
    }
    function linkLabel(u) {
      if (/[?&]query=/.test(u)) return t('chat.linkOpen');
      if (/youtube\.com\/playlist/.test(u)) return t('chat.linkPlaylist');
      return u.length > 40 ? u.slice(0, 38) + '…' : u;
    }
    function add(text, who) {
      var d = el('div', 'cm ' + who);
      String(text).split(/(https?:\/\/[^\s)]+)/).forEach(function (part) {
        if (/^https?:\/\//.test(part)) {
          var a = el('a', null, linkLabel(part)); a.href = part; a.target = '_blank'; a.rel = 'noopener';
          d.appendChild(a);
        } else d.appendChild(document.createTextNode(part));
      });
      log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
    }
    var TK = 'mmj_tickets';
    function tickets() { try { return (JSON.parse(localStorage.getItem(TK) || '[]') || []).filter(function (x) { return Date.now() - x.ts < 6048e5; }); } catch (e) { return []; } }
    function setTickets(a) { try { localStorage.setItem(TK, JSON.stringify(a)); } catch (e) {} }
    function greet() {
      if (greeted) return; greeted = true;
      var note = I18N.lang !== 'ko' ? '\n' + t('chat.koNote') : '';
      add(t('chat.greet') + note, 'bot');
    }
    function setFab() {
      var o = panel.classList.contains('open');
      fab.textContent = o ? t('chat.fabClose') : (fabAlert ? t('chat.fabAlert') : t('chat.fab'));
      fab.setAttribute('aria-label', t('chat.title'));
      fab.classList.toggle('is-open', o); fab.classList.toggle('is-alert', !o && !!fabAlert); // 모바일 아이콘 모양용
    }
    function offerFollow(q) {
      var row = el('div', 'cm-act');
      [[t('chat.followYes'), function () { row.remove(); follow(q); }], [t('chat.followNo'), function () { row.remove(); }]].forEach(function (x) {
        var b = el('button', null, x[0]); b.type = 'button'; b.onclick = x[1]; row.appendChild(b);
      });
      log.appendChild(row); log.scrollTop = log.scrollHeight;
    }
    function follow(q) {
      add(t('chat.followYes'), 'me'); var w = add(t('chat.sending'), 'bot');
      getJSON(API + '/later', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: q }) })
        .then(function (j) {
          w.remove();
          if (j.status === 'answered') { add(t('chat.already') + '\n' + j.answer, 'bot'); return; }
          if (j.status === 'closed') { add(t('chat.closed'), 'bot'); return; }
          if (j.status !== 'pending') { add(j.message || t('chat.notAccepted'), 'bot'); return; }
          var a = tickets().filter(function (x) { return x.id !== j.id; }); a.push({ id: j.id, q: q, ts: Date.now() }); setTickets(a);
          add(t('chat.queued'), 'bot');
        }).catch(function () { w.textContent = t('chat.offline'); });
    }
    function checkTickets() {
      tickets().forEach(function (tk) {
        getJSON(API + '/answer?id=' + encodeURIComponent(tk.id)).then(function (j) {
          if (j.status !== 'answered' && j.status !== 'closed') return;
          setTickets(tickets().filter(function (x) { return x.id !== tk.id; }));
          greet();
          add(j.status === 'answered' ? t('chat.answerFor', { q: tk.q }) + '\n' + j.answer : t('chat.closedFor', { q: tk.q }), 'bot');
          if (!panel.classList.contains('open')) { fabAlert = true; setFab(); }
        }).catch(function () {});
      });
    }
    function run(q, label) {
      if (busy) return;
      add(label || q, 'me'); busy = true; var w = add(t('chat.thinking'), 'bot');
      getJSON(API + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: q }) })
        .then(function (j) { w.remove(); add(j.answer || t('chat.noAnswer'), 'bot'); if (j.followup) offerFollow(q); })
        .catch(function () { w.textContent = t('chat.offline'); })
        .then(function () { busy = false; });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value.trim(); if (q.length < 2) return; input.value = ''; run(q); });
    function toggle(open) {
      panel.classList.toggle('open', open);
      if (open) { fabAlert = false; greet(); checkTickets(); setTimeout(function () { input.focus(); }, 50); }
      setFab();
    }
    fab.onclick = function () { toggle(!panel.classList.contains('open')); };
    panel.querySelector('#chatClose').onclick = function () { toggle(false); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) toggle(false); });
    labels();
    I18N.onChange(labels);
    if (tickets().length) { setTimeout(checkTickets, 2500); setInterval(checkTickets, 60000); }
  }

  /* ═════════════ 치유간증 찾기 ═════════════ */
  function initHealfind() {
    var sec = document.getElementById('healfind');
    if (!sec) return;
    var segBtns = sec.querySelectorAll('.hf-seg button'), path = sec.querySelector('#hfPath'),
        body = sec.querySelector('#hfBody'), player = sec.querySelector('#hfPlayer');
    var data = null, mode = null, cho = null, query = '', loading = false, failed = false, playingId = null;
    var LABEL = { disability: 'healfind.disability', condition: 'healfind.condition', disease: 'healfind.disease' };

    function chip(label, count, onClick, cls) {
      var b = el('button', 'hf-chip' + (cls ? ' ' + cls : ''), label); b.type = 'button';
      if (onClick && onClick.itemId) { b.setAttribute('data-id', onClick.itemId); if (onClick.itemId === playingId) b.classList.add('on'); }
      if (count != null) b.appendChild(el('small', null, t('hf.count', { n: count })));
      b.onclick = onClick; return b;
    }
    function grid(items, big) { var g = el('div', big ? 'hf-cho' : 'hf-list'); items.forEach(function (x) { g.appendChild(x); }); return g; }
    function allDisease() { return data.disease || []; }

    function playFn(item) { var f = function () { play(item); }; f.itemId = item.id; return f; }
    function play(item) {
      playingId = item.id;
      body.querySelectorAll('.hf-chip.on').forEach(function (c) { c.classList.remove('on'); });
      body.querySelectorAll('.hf-chip').forEach(function (c) { if (c.getAttribute('data-id') === item.id) c.classList.add('on'); });
      player.hidden = false; player.innerHTML = '';
      player.appendChild(el('div', 'hf-ptitle', t('hf.playTitle', { t: item.t, n: item.n })));
      var f = el('div', 'hf-frame'), ifr = document.createElement('iframe');
      ifr.src = 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(item.id) + '&autoplay=1' + ytLangParams();
      ifr.allow = 'autoplay; encrypted-media; picture-in-picture'; ifr.allowFullscreen = true; ifr.title = item.t;
      f.appendChild(ifr); player.appendChild(f);
      var a = el('a', 'hf-yt', t('common.watchYT')); a.href = 'https://www.youtube.com/playlist?list=' + encodeURIComponent(item.id);
      a.target = '_blank'; a.rel = 'noopener noreferrer'; player.appendChild(a);
      player.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function renderPath() {
      path.innerHTML = '';
      if (!mode) return;
      var top = el('button', null, t(LABEL[mode])); top.type = 'button';
      top.onclick = function () { cho = null; query = ''; render(); };
      path.appendChild(top);
      if (mode === 'disease' && (cho || query)) {
        path.appendChild(el('span', null, '›'));
        path.appendChild(el('span', null, query ? t('hf.searchCrumb', { q: query }) : cho));
      }
    }
    function render() {
      if (!mode) closePlayer();
      segBtns.forEach(function (b) { var on = b.getAttribute('data-mode') === mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      renderPath();
      body.innerHTML = '';
      if (!mode) { body.appendChild(el('p', 'hf-msg', t('hf.pick'))); return; }
      if (!data) {
        if (loading) { body.appendChild(el('p', 'hf-msg', t('common.loading'))); return; }
        var m = el('p', 'hf-msg');
        var a = el('a', null, t('yt.channel.healing') + ' ↗'); a.href = 'https://www.youtube.com/@healing.testimonieS'; a.target = '_blank'; a.rel = 'noopener';
        m.appendChild(a); body.appendChild(m); return;
      }
      if (mode !== 'disease') {
        var list = data[mode] || [];
        if (!list.length) { body.appendChild(el('p', 'hf-msg', t('hf.empty'))); return; }
        body.appendChild(grid(list.map(function (x) { return chip(x.t, x.n, playFn(x)); })));
        return;
      }
      var inp = el('input', 'hf-search'); inp.type = 'search'; inp.placeholder = t('hf.search'); inp.value = query;
      inp.oninput = function () { query = inp.value.trim(); renderDiseaseList(); renderPath(); };
      body.appendChild(inp);
      var box = el('div'); box.id = 'hfList'; body.appendChild(box);
      renderDiseaseList();
      if (query) inp.focus();
    }
    function renderDiseaseList() {
      var box = document.getElementById('hfList'); if (!box) return; box.innerHTML = '';
      if (query) {
        var q = query.replace(/\s/g, '').toLowerCase();
        var hits = allDisease().concat(data.condition || [], data.disability || []).filter(function (x) { return x.all.indexOf(q) >= 0; });
        if (!hits.length) { box.appendChild(el('p', 'hf-msg', t('hf.noHit', { q: query }))); return; }
        box.appendChild(grid(hits.map(function (x) { return chip(x.t, x.n, playFn(x)); })));
        return;
      }
      var items = data.disease || [];
      if (!items.length) { box.appendChild(el('p', 'hf-msg', t('hf.empty'))); return; }
      box.appendChild(grid(items.map(function (x) { return chip(x.t, x.n, playFn(x)); })));
    }
    /* 다국어 채널 @healing.testimonieS 의 재생목록 (js/youtube.js, tools/sync_youtube.py 로 갱신).
       칩 이름은 화면 언어의 재생목록 제목에서 'Healing Testimonies · ' 같은 앞부분을 뗀 것.
       검색은 모든 언어 제목에서 찾는다. */
    function label(p) {
      var tt = p.t || {}, s = tt[I18N.lang] || tt.en || tt.ko || '';
      return s.split(' · ').pop();
    }
    function build() {
      var H = (window.EWJ_YT && window.EWJ_YT.healing) || null;
      if (!H) { data = null; return; }
      function map(list) {
        return (list || []).map(function (p) {
          var all = Object.keys(p.t || {}).map(function (k) { return p.t[k]; }).join('|').replace(/\s/g, '').toLowerCase();
          return { id: p.id, t: label(p), n: p.n, all: all };
        });
      }
      data = { disability: map(H.disability), condition: map(H.condition), disease: map(H.disease) };
    }
    function load() { if (!data) build(); }
    function closePlayer() { player.hidden = true; player.innerHTML = ''; playingId = null; }
    segBtns.forEach(function (b) {
      b.onclick = function () { if (b.getAttribute('data-mode') !== mode) closePlayer(); mode = b.getAttribute('data-mode'); cho = null; query = ''; load(); render(); };
    });
    // 화면에 가까워지면 미리 불러오기
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { load(); io.disconnect(); } }, { rootMargin: '400px' });
      io.observe(sec);
    }
    build();
    render();
    I18N.onChange(function () { build(); closePlayer(); render(); });
  }

  function start() { initChat(); initHealfind(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
