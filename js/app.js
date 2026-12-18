/* ──────────────────────────────────────────────────────────────
 * 매매주 홈페이지 — 화면 동작
 *  - 기존 매매주 앱과 같은 Firestore(ewj_* 컬렉션)를 "읽기 전용"으로 불러온다.
 *    → 관리자는 지금처럼 기존 앱(관리자 모드)에서 올리면 홈페이지에도 반영된다.
 *  - 불러오기 실패 시 기본(SEED) 콘텐츠를 보여준다.
 * ────────────────────────────────────────────────────────────── */
/* i18n.js 를 못 받았을 때도 화면이 멈추지 않도록 한국어 최소 대체본을 쓴다 */
const KO_FALLBACK = {
  'common.noNotice': '공지사항이 없습니다', 'common.empty': '등록된 항목이 없습니다', 'common.readMore': '자세히 보기',
  'common.watchYT': 'YouTube에서 보기', 'common.play': '재생', 'common.playlist': 'YouTube 재생목록',
  'common.copied': '링크가 복사되었습니다', 'branch.count': '{n}곳', 'branch.none': '검색 결과가 없습니다',
  'branch.call': '전화', 'branch.map': '지도', 'lang.auto': '자동 (컴퓨터 설정)',
  'meta.title': '매매주 · 매일 매일을 주님께', 'meta.desc': '매일 경건생활에 필요한 기도, 찬양, 성경, 설교를 한 곳에 모았습니다'
};
const I18N = window.EWJ_I18N || {
  LANGS: [{ code: 'ko', name: '한국어' }], lang: 'ko', isManual: false,
  t: (k, v) => { let s = KO_FALLBACK[k] || k; if (v) Object.keys(v).forEach(x => { s = s.replace('{' + x + '}', v[x]); }); return s; },
  apply() {}, setLang() {}, systemLang: () => 'ko', onChange() {}
};
const t = (k, v) => I18N.t(k, v);

/* 관리자가 입력한 한국어 제목·설명·공지를 content-i18n.js 번역표로 바꾼다.
   원문이 바뀌었거나 번역이 없으면 한국어 원문을 그대로 보여 준다. */
const norm = x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim();
const CONTENT = {};
Object.entries(window.EWJ_CONTENT_I18N || {}).forEach(([ko, tr]) => { CONTENT[norm(ko)] = tr; });
function tc(text) {
  if (text == null || text === '' || I18N.lang === 'ko') return text;
  const hit = CONTENT[norm(text)];
  return (hit && hit[I18N.lang]) || text;
}

/* 기존 매매주 앱 주소. 홈페이지를 루트(/)에 두고 앱을 /app/ 으로 옮기면 여기만 바꾸면 된다. */
const APP_URL = 'https://www.everydaywjesus.com/';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBwbzl-zkuv1cH5c3Lu6ucrnYQuoJ97c8Q',
  authDomain: 'church-biz.firebaseapp.com',
  projectId: 'church-biz',
  storageBucket: 'church-biz.firebasestorage.app',
  messagingSenderId: '913903248333',
  appId: '1:913903248333:web:92e694cbf45c5358221a84'
};
const COL = k => 'ewj_' + k;
/* 앱과 홈페이지는 분리 운영한다.
   - 공지만 앱 DB(ewj_notices)에서 읽어 공유
   - 저서별 설교·경건생활·바로가기는 js/web-content.js (웹 전용, 직접 편집)
   - 설교·치유·말씀 쇼츠는 js/youtube.js (tools/sync_youtube.py 자동 생성) */
const KEYS = ['notices'];
const SEED = { notices: [], ...(window.EWJ_WEB_CONTENT || {}) };
/* 섹션이 비어 있을 때 보여 줄 기본 채널 링크 */
const EMPTY_FALLBACK = {
  books: { title: '사랑하는교회 유튜브', icon: '📺', url: 'https://www.youtube.com/@belovedch', sub: '@belovedch' }
};

const cache = {};
Object.keys(SEED).forEach(k => { cache[k] = (SEED[k] || []).map((it, i) => ({ ...it, id: `seed-${k}-${i}` })); });

/* ── 유틸 ── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => (s == null ? '' : String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
function safeUrl(v, protocols = ['https:']) {
  try { const u = new URL(String(v || '').trim(), location.href); return protocols.includes(u.protocol) ? u.href : '#'; } catch { return '#'; }
}
function safeImg(v) {
  const raw = String(v || '');
  if (/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(raw)) return raw;
  return safeUrl(raw);
}
const getVid = u => (u && (u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{6,})/) || [])[1]) || null;
const getPid = u => (u && (u.match(/[?&]list=([\w-]{6,})/) || [])[1]) || null;
const isYT = u => !!u && /youtube\.com|youtu\.be/.test(u);
const isChannel = u => !!u && /\/@|\/channel\//.test(u);
/* 화면 언어로 YouTube 플레이어 언어·자막을 맞춘다 (자막이 있는 영상이면 그 언어 자막이 켜짐) */
const YT_HL = { zh: 'zh-CN' }, YT_CC = { zh: 'zh-Hans' };
function ytLangParams() {
  const l = I18N.lang || 'ko';
  return l === 'ko' ? '&hl=ko' : `&hl=${YT_HL[l] || l}&cc_load_policy=1&cc_lang_pref=${YT_CC[l] || l}`;
}
function embedUrl(u) {
  const v = getVid(u), p = getPid(u), q = ytLangParams();
  if (v && p) return `https://www.youtube.com/embed/${v}?list=${p}&autoplay=1${q}`;
  if (v) return `https://www.youtube.com/embed/${v}?autoplay=1${q}`;
  if (p) return `https://www.youtube.com/embed/videoseries?list=${p}&autoplay=1${q}`;
  return '';
}
/* 재생목록 주소만 있을 때: YouTube oEmbed 로 대표 영상 썸네일을 알아낸다 (브라우저에 7일 보관) */
const THUMB_TTL = 7 * 24 * 3600 * 1000;
const thumbMem = {};
async function playlistThumb(pid) {
  if (thumbMem[pid]) return thumbMem[pid];
  const key = 'ewj_thumb_' + pid;
  try {
    const c = JSON.parse(localStorage.getItem(key) || 'null');
    if (c && Date.now() - c.at < THUMB_TTL) return (thumbMem[pid] = c.url);
  } catch {}
  thumbMem[pid] = (async () => {
    try {
      const r = await withTimeout(fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/playlist?list=' + pid)}`), 8000);
      if (!r.ok) return null;
      const d = await r.json();
      const m = (d.thumbnail_url || '').match(/\/vi\/([\w-]+)\//);
      const url = m ? `https://img.youtube.com/vi/${m[1]}/mqdefault.jpg` : null;
      if (url) { try { localStorage.setItem(key, JSON.stringify({ url, at: Date.now() })); } catch {} }
      return url;
    } catch { return null; }
  })();
  return thumbMem[pid];
}
function hydrateThumbs(root) {
  root.querySelectorAll('.vthumb[data-pid]').forEach(async btn => {
    const url = await playlistThumb(btn.dataset.pid);
    if (!url || !btn.isConnected || btn.querySelector('img')) return;
    const img = new Image();
    img.alt = ''; img.loading = 'lazy'; img.src = url;
    img.onerror = () => img.remove();
    btn.prepend(img);
  });
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ── 렌더링 ── */
function renderNotices() {
  const el = $('#list-notices');
  const items = [...(cache.notices || [])].reverse().slice(0, 6);
  if (!items.length) { el.innerHTML = `<p class="muted">${esc(t('common.noNotice'))}</p>`; return; }
  el.innerHTML = items.map(it => {
    const imgs = it.images?.length ? it.images : (it.imageUrl ? [it.imageUrl] : []);
    return `
      <details class="notice">
        <summary>
          <span class="notice-title">${esc(tc(it.title))}</span>
          <span class="notice-date">${esc(tc(it.date || ''))}</span>
        </summary>
        <div class="notice-body">
          ${it.body ? `<p>${esc(tc(it.body))}</p>` : ''}
          ${imgs.map(src => `<img src="${esc(safeImg(src))}" alt="" loading="lazy">`).join('')}
          ${it.linkUrl ? `<a class="btn btn-line btn-sm" href="${esc(safeUrl(it.linkUrl))}" target="_blank" rel="noopener noreferrer">${esc(tc(it.linkText) || t('common.readMore'))} →</a>` : ''}
        </div>
      </details>`;
  }).join('');
}

function videoCard(it, key) {
  const v = getVid(it.url);
  const thumb = it.thumb ? safeImg(it.thumb) : (v ? `https://img.youtube.com/vi/${v}/mqdefault.jpg` : '');
  const emb = embedUrl(it.url);
  const pid = !thumb ? getPid(it.url) : null;
  const sub = it.subText || (it.sub && it.sub !== 'YouTube 재생목록' ? tc(it.sub) : t('common.playlist'));
  const title = it.titleText || tc(it.title);
  return `
    <article class="vcard">
      <button class="vthumb" type="button" data-embed="${esc(emb)}"${pid ? ` data-pid="${esc(pid)}"` : ''} aria-label="${esc(t('common.play'))}: ${esc(title)}">
        ${thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
        <span class="vthumb-ph">${key === 'praise' ? '🎵' : key === 'bible' ? '📖' : key === 'prayer' ? '🙏' : '✝'}</span>
        <span class="vplay">▶</span>
      </button>
      <div class="vinfo">
        <h3>${esc(title)}</h3>
        <p>${esc(sub)}</p>
      </div>
      <div class="vactions">
        <a href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener noreferrer" class="yt">${esc(t('common.watchYT'))}</a>
      </div>
    </article>`;
}

function linkCard(it) {
  return `
    <a class="lcard" href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener noreferrer">
      <span class="lcard-icon">${esc(it.icon || '🔗')}</span>
      <span class="lcard-text"><b>${esc(it.titleText || tc(it.title))}</b><small>${esc(tc(it.sub || ''))}</small></span>
      <span class="lcard-arrow">↗</span>
    </a>`;
}

function renderList(key) {
  const el = document.getElementById('list-' + key);
  if (!el) return;
  let items = cache[key] || [];
  if (!items.length && EMPTY_FALLBACK[key]) items = [EMPTY_FALLBACK[key]];
  if (!items.length) { el.innerHTML = `<p class="muted">${esc(t('common.empty'))}</p>`; return; }
  el.innerHTML = items.map(it => {
    const asLink = key === 'links' || isChannel(it.url) || !isYT(it.url);
    return asLink ? linkCard(it) : videoCard(it, key);
  }).join('');
  hydrateThumbs(el);
}

/* ── 다국어 유튜브 채널 (설교: @biblicalpreach / 치유: @healing.testimonieS) ──
   js/youtube.js 는 tools/sync_youtube.py 가 채널에서 언어별 제목을 모아 만든 파일.
   제목은 화면 언어 → 영어 → 한국어 순으로 고른다. 채널에 번역 제목이 없는 설교 재생목록은 i18n.js 의 yt.pl.* 를 쓴다. */
const YT = window.EWJ_YT || null;
const YT_CH = { sermon: 'https://www.youtube.com/@biblicalpreach', healing: 'https://www.youtube.com/@healing.testimonieS' };
function ytTitle(o) {
  const l = I18N.lang, tt = o.t || {};
  const own = tt[l];
  if (own && (l === 'en' || own !== tt.en)) return own;
  const k = 'yt.pl.' + o.id, d = t(k);
  if (d && d !== k) return d;
  return own || tt.en || tt.ko || '';
}
function ytPlaylistCard(p, key) {
  return videoCard({
    url: `https://www.youtube.com/playlist?list=${p.id}`,
    thumb: p.v ? `https://img.youtube.com/vi/${p.v}/mqdefault.jpg` : '',
    titleText: ytTitle(p),
    subText: `${t('yt.videos', { n: p.n })} · ${t('yt.subs')}`
  }, key);
}
function ytVideoCard(v) {
  return videoCard({
    url: `https://www.youtube.com/watch?v=${v.id}`,
    titleText: ytTitle(v),
    subText: t('yt.subs')
  }, 'sermon');
}
function channelCard(key) {
  return linkCard({ icon: key === 'sermon' ? '📺' : '🕊️', url: YT_CH[key], titleText: t('yt.channel.' + key), sub: YT_CH[key].replace('https://www.youtube.com/', '') });
}
/* 말씀 쇼츠: 세로 카드가 옆으로 넘어가는 줄. 누르면 그 자리에서 세로 영상으로 재생 */
function renderShorts() {
  const el = $('#list-shorts');
  if (!el) return;
  const list = (YT && YT.shorts) || [];
  $('#shorts').hidden = !list.length;
  el.innerHTML = list.map(v => {
    const title = ytTitle(v);
    const th = v.th ? safeImg(v.th) : `https://i.ytimg.com/vi/${v.id}/oar2.jpg`;
    return `
    <article class="scard">
      <button class="vthumb sthumb" type="button" data-embed="https://www.youtube.com/embed/${esc(v.id)}?autoplay=1&playsinline=1${esc(ytLangParams())}" aria-label="${esc(t('common.play'))}: ${esc(title)}">
        <img src="${esc(th)}" alt="" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${esc(v.id)}/oar2.jpg'}else{this.remove()}">
        <span class="vplay">▶</span>
      </button>
      <h3>${esc(title)}</h3>
    </article>`;
  }).join('');
}

function renderYT() {
  const latest = $('#list-sermon-latest'), sermon = $('#list-sermon'), healing = $('#list-healing');
  if (!YT) { // 데이터 파일을 못 읽었을 때: 채널 바로가기만
    if (latest) latest.closest('.yt-block').hidden = true;
    sermon.innerHTML = channelCard('sermon');
    healing.innerHTML = channelCard('healing');
    return;
  }
  if (latest) latest.innerHTML = (YT.latest || []).map(ytVideoCard).join('');
  sermon.innerHTML = (YT.sermon || []).map(p => ytPlaylistCard(p, 'sermon')).join('') + channelCard('sermon');
  healing.innerHTML = ((YT.healing && YT.healing.sermons) || []).map(p => ytPlaylistCard(p, 'healing')).join('') + channelCard('healing');
}

/* ── 지교회 목록: 앱(index.html)의 BRANCHES 를 원본으로 자동 동기화 ──
   챗봇 서버(mmj_branch_sync.py)와 같은 방식으로 읽는다.
   - 브라우저에 1시간 보관, 지교회 칸이 화면에 가까워질 때만 앱에서 새로 읽음
   - 읽기 실패·이상한 결과(10곳 미만)면 js/branches.js 의 기본 목록을 그대로 씀 */
const BRANCH_SRC = APP_URL.replace(/\/?$/, '/') + 'index.html';
const BRANCH_KEY = 'ewj_branches_v1';
const BRANCH_TTL = 60 * 60 * 1000;
const BR_FIELDS = ['name', 'addr', 'tel', 'note', 'map'];
const BR_ITEM = new RegExp('\\{\\s*' + BR_FIELDS.map(f => f + "\\s*:\\s*'((?:[^'\\\\]|\\\\.)*)'").join('\\s*,\\s*') + '\\s*\\}', 'g');
function parseBranches(html) {
  const m = html.match(/const\s+BRANCHES\s*=\s*\[([\s\S]*?)\n\s*\];/);
  if (!m) return null;
  const body = m[1].replace(/\/\*[\s\S]*?\*\//g, '');
  return [...body.matchAll(BR_ITEM)].map(g => Object.fromEntries(BR_FIELDS.map((f, i) => [f, g[i + 1].replace(/\\(.)/g, '$1')])));
}
function useBranches(list) {
  if (!Array.isArray(list) || list.length < 10) return false;
  window.EWJ_BRANCHES = list;
  renderBranches();
  return true;
}
let branchSyncing = false;
async function syncBranches() {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(BRANCH_KEY) || 'null'); } catch {}
  if (cached) useBranches(cached.list);
  if (branchSyncing || (cached && Date.now() - cached.at < BRANCH_TTL)) return;
  branchSyncing = true;
  try {
    const r = await withTimeout(fetch(BRANCH_SRC + '?t=' + Math.floor(Date.now() / 600000), { cache: 'no-cache' }), 10000);
    if (!r.ok) throw new Error(r.status);
    const list = parseBranches(await r.text());
    if (useBranches(list)) { try { localStorage.setItem(BRANCH_KEY, JSON.stringify({ at: Date.now(), list })); } catch {} }
  } catch (e) {
    console.warn('앱의 지교회 목록을 읽지 못해 저장된 목록을 표시합니다.', e);
  } finally { branchSyncing = false; }
}
function watchBranches() {
  const sec = document.getElementById('branch');
  if (!sec || !('IntersectionObserver' in window)) { syncBranches(); return; }
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); syncBranches(); } }, { rootMargin: '600px' });
  io.observe(sec);
}

function renderBranches() {
  const all = window.EWJ_BRANCHES || [];
  const q = ($('#branchSearch').value || '').trim();
  const list = q ? all.filter(b => [b.name, b.addr, b.note].some(s => (s || '').includes(q))) : all;
  $('#branchCount').textContent = t('branch.count', { n: list.length });
  const el = $('#list-branch');
  if (!list.length) { el.innerHTML = `<p class="muted">${esc(t('branch.none'))}</p>`; return; }
  el.innerHTML = list.map(b => `
    <div class="bcard">
      <h3>⛪ ${esc(b.name)}</h3>
      <p class="baddr">${esc(b.addr)}</p>
      ${b.note ? `<p class="bnote">${esc(b.note)}</p>` : ''}
      <div class="bactions">
        ${b.tel ? `<a href="tel:${esc(b.tel.replace(/[^\d+]/g, ''))}">📞 ${esc(t('branch.call'))}</a>` : ''}
        ${b.map ? `<a href="${esc(safeUrl(b.map))}" target="_blank" rel="noopener noreferrer">🗺️ ${esc(t('branch.map'))}</a>` : ''}
      </div>
    </div>`).join('');
}

function renderAll() {
  renderNotices();
  renderYT();
  renderShorts();
  ['books', 'prayer', 'praise', 'bible', 'links'].forEach(renderList);
  renderBranches();
}

/* ── 언어 선택 ── */
function buildLangSelect() {
  const sel = $('#langSelect');
  const sys = I18N.systemLang();
  const sysName = (I18N.LANGS.find(l => l.code === sys) || {}).name || sys;
  sel.innerHTML =
    `<option value="auto">${esc(t('lang.auto'))} · ${esc(sysName)}</option>` +
    I18N.LANGS.map(l => `<option value="${l.code}">${esc(l.name)}</option>`).join('');
  sel.value = (I18N.isManual || I18N.lang !== sys) ? I18N.lang : 'auto';
}

function updateContentNote() {
  $('#contentNote').hidden = I18N.lang === 'ko';
}

/* ── Firestore (읽기 전용) ── */
async function loadRemote() {
  try {
    const [{ initializeApp }, { getFirestore, collection, getDocs }] = await withTimeout(Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js')
    ]), 8000);
    const db = getFirestore(initializeApp(FIREBASE_CONFIG));
    await Promise.allSettled(KEYS.map(async key => {
      const snap = await withTimeout(getDocs(collection(db, COL(key))), 8000);
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (items.length) cache[key] = items;
    }));
  } catch (e) {
    console.warn('원격 콘텐츠를 불러오지 못해 기본 콘텐츠를 표시합니다.', e);
  }
  renderAll();
}

/* ── 상호작용 ── */
function openTab(name) {
  $$('#devotion .tab').forEach(b => b.classList.toggle('active', b.dataset.pane === name));
  $$('#devotion .pane').forEach(p => p.classList.toggle('active', p.dataset.pane === name));
}

function bindEvents() {
  // 영상 썸네일 → 그 자리에서 재생
  document.addEventListener('click', e => {
    const th = e.target.closest('.vthumb');
    if (th && th.dataset.embed) {
      const f = document.createElement('iframe');
      f.src = th.dataset.embed;
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      f.title = th.getAttribute('aria-label') || 'video';
      // 썸네일 자리를 영상 칸으로 바꾼다 (바꾸기 전에 칸을 만들어 영상부터 넣어 둔다)
      const frame = document.createElement('div');
      frame.className = 'vframe';
      frame.appendChild(f);
      th.replaceWith(frame);
      return;
    }
    // data-tab 링크 → 경건생활 탭 전환
    const tl = e.target.closest('[data-tab]');
    if (tl) openTab(tl.dataset.tab);
    // 모바일 메뉴: 링크를 누르면 닫기
    const navA = e.target.closest('.gnb a');
    const isParent = navA && navA.classList.contains('gnb-link') && navA.nextElementSibling;
    if (navA && !isParent && document.body.classList.contains('menu-open')) toggleMenu(false);
  });

  $$('#devotion .tab').forEach(b => b.addEventListener('click', () => openTab(b.dataset.pane)));

  $('#branchSearch').addEventListener('input', renderBranches);

  $('#langSelect').addEventListener('change', e => {
    I18N.setLang(e.target.value === 'auto' ? null : e.target.value);
  });

  // 모바일 햄버거
  const burger = $('#burger');
  function toggleMenu(force) {
    const open = force ?? !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  burger.addEventListener('click', () => toggleMenu());

  // 모바일 하단 메뉴바: '메뉴'는 전체메뉴 열기, 보고 있는 칸의 탭을 밝게
  const mtabMenu = $('#mtabMenu');
  if (mtabMenu) mtabMenu.addEventListener('click', () => toggleMenu());
  const TAB_OF = { sermon: 'sermon', shorts: 'sermon', books: 'sermon', healing: 'healing', devotion: 'devotion', branch: 'branch', links: 'branch' };
  if ('IntersectionObserver' in window && $('#mtab')) {
    const vis = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      let best = null, r = 0;
      vis.forEach((v, id) => { if (v > r) { r = v; best = id; } });
      const tab = best && TAB_OF[best];
      $$('#mtab a').forEach(a => a.classList.toggle('on', a.dataset.sec === tab));
    }, { threshold: [0, .15, .3, .5, .7] });
    Object.keys(TAB_OF).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
  // 모바일에서 대메뉴를 누르면 하위메뉴 펼치기
  $$('.gnb-item').forEach(li => {
    const link = li.querySelector('.gnb-link');
    if (!li.querySelector('.sub')) return;
    link.addEventListener('click', e => {
      if (window.matchMedia('(max-width: 900px)').matches) { e.preventDefault(); li.classList.toggle('open'); }
    });
  });

  // 스크롤 시 헤더 그림자
  const header = $('#header');
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });

  // 공유
  $('#shareBtn').addEventListener('click', async () => {
    const data = { title: t('meta.title'), text: t('meta.desc'), url: location.origin + location.pathname };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast(t('common.copied')); }
    } catch { /* 사용자가 취소 */ }
  });

  // PWA 설치 버튼(지원 브라우저에서만 노출)
  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#installBtn').hidden = false; });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice.catch(() => {});
    deferred = null; $('#installBtn').hidden = true;
  });

  // 기존 앱 주소 일괄 적용
  $$('.js-app-link').forEach(a => { a.href = APP_URL; });
}

/* ── 시작 ── */
window.__EWJ_APP_READY = true;
I18N.apply();
buildLangSelect();
updateContentNote();
bindEvents();
renderAll();
I18N.onChange(() => { buildLangSelect(); updateContentNote(); renderAll(); });
loadRemote();
watchBranches();
