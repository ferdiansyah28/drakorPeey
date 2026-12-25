/* ============================================================
   Drakor List Ferdy — Local-First + AsianWiki Reference Engine
   ============================================================ */

const BASE_GENRES = [
  { id: 'romance', n: 'Romance / Melo', s: 'Romance', e: '💗', c: '#ff4d6d', rgb: '255,77,109', l: "Lovely Runner|Our Beloved Summer|Head Over Heels|Love Next Door|Melo Movie|Business Proposal|My Youth|Welcome to Samdalri|Queen of Tears|Mr. Plankton|What Comes After Love|Tastefully Yours|The Nice Guy|May I Help You|Spring of Youth|Love Your Enemy|Love All Play|Love Reset (Film)|Love Take Two|Hear Me: Our Summer|On Your Wedding Day (Film)|Be With You (Film)|Would You Marry Me (Film)|Twenty-Five Twenty-One|You Are the Apple of My Eye (Film)|A Time Called You|Summer Strike|20th Century Girl (Film)|Beautiful Summer|Where Stars Land|Our Written Seoul|Youth of May|Seasons of Blossom|Surely Tomorrow|Can This Love Be Translated|Brewing Love|Even If This Love Disappears from the World Tonight (Film)|Family by Choice|Our Universe|Once We Were Us (Film)|King the Land|In Your Radiant Season|Siren's Kiss|We Are All Trying Here|Perfect Crown|Number One (Film)|Sold Out on You|Filling for Love|Hometown Cha-Cha-Cha|My Royal Nemesis|Cheer Up|See You at Work Tomorrow|Our Sticky Love|A Love Other Than Yours" },
  { id: 'thriller', n: 'Thriller / Psychological', s: 'Thriller', e: '🔪', c: '#f43f5e', rgb: '244,63,94', l: "A Killer's Paradox|Beyond the Bar|He Is Psychometric|Big Mouth|Karma|Pyramid Game|Hyper Knife|The Manipulated|Midnight Runners (Film)|Hunter with a Scalpel|Alice: The Final Weapon|Collector (Film)|Revolver (Film)|Squid Game 2|Squid Game 3|The Frog|Night Has Come|Unlocked|Project Y|Family Matters|Kill Boksoon|The Glory|The Affair Was Just the Beginning|Little Women" },
  { id: 'action', n: 'Action / Crime', s: 'Action', e: '💥', c: '#f5b942', rgb: '245,185,66', l: "Vincenzo|Happiness|The Worst of Evil|Trigger|Mercy for None|Taxi Driver|Taxi Driver 2|Taxi Driver 3|The Player|The Player 2|The K2|Vagabond|My Name|Bloodhounds|Mad Dog|Vigilante|Brave Citizen|Time to Hunt (Film)|Escape|Chief Detective|Officer Black Belt|Extreme Job (Film)|Bad and Crazy|Money Heist: Korea|Money Heist: Korea 2|Gangnam B-Side|Ballerina (Film)|Emergency Declaration (Film)|Shark: The Storm|Shark: The Storm 2|A Shop for Killers|Good Boy|Butterfly|Yadang: The Snitch (Film)|Villains|Rugal|Bloodhounds 2|Humint (Film)|Gold Land|Fifties Professionals|Agent Kim Reactivated|Tempest|A Shop for Killers 2|A Bona Fide Killer|Flex X Cop" },
  { id: 'horror', n: 'Horror / Supernatural', s: 'Horror', e: '👻', c: '#a78bfa', rgb: '167,139,250', l: "All of Us Are Dead|The Uncanny Counter|Gyeongseong Creature|Gyeongseong Creature 2|Oh My Ghost Client|Goblin|Hi-Five|Moving|Alchemy of Souls|Alchemy of Souls 2|Cashero|Connect|Queen Woo|Death's Game|No Tail No Tell|The Wonder Fools|If Wishes Could Kill|Sweet Home|Sweet Home 2|Sweet Home 3|Island|Island 2|The Legend of Kitchen Soldier|The East Palace|Colony|Tomorrow|Francesca Next Door|Dead-End Job|The Remarried Empress" },
  { id: 'school', n: 'School / Youth', s: 'School', e: '🎒', c: '#38bdf8', rgb: '56,189,248', l: "Study Group|Weak Hero Class|Weak Hero Class 2|Undercover High School|High School Return of a Gangster|Revenge of Others|Friendly Rivalry|One High School Heroes|Spirit Fingers|The Winning Try|School 2021|Teach You a Lesson" },
  { id: 'medical', n: 'Investigation / Law / Medical', s: 'Law/Med', e: '⚖️', c: '#34d399', rgb: '52,211,153', l: "Dr. John|D.P.|D.P. 2|The First Responders|The First Responders 2|Resident Playbook|The Trauma Code|Daily Dose of Sunshine|Move to Heaven|S-Line|Connection|The Art of Sarah|Face Me|Bloody Flower|The Judge Returns|Partner for Justice|Partner for Justice 2|Climax|Phantom Lawyer|The Scarecrow|Husbands in Action|Doctor on the Edge|The Apartment Job|Ghost Doctor|Pro Bono|Doctor X|The Blue Road" }
];

const MOODS = ['', 'Meh…', 'Lumayan', 'Seru!', 'Nagih banget!', 'Masterpiece!'];
const STATUS_MAP = {
  completed: { label: 'Selesai', short: '✓ Selesai', cls: 'new' },
  watching: { label: 'Lagi Nonton', short: '▶ Nonton', cls: 'watch' },
  plan: { label: 'Watchlist', short: '◷ Watchlist', cls: 'plan' },
  dropped: { label: 'Drop', short: '✕ Drop', cls: 'drop' }
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// ===== Local-First Storage (no sync server required!) =====
const ls = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch { return d; }
  },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }
};

let customGenres = ls.get('dk_genres', []); // [{id, n, s, e, c, rgb}]
let extra = ls.get('dk_extra', []);         // [{t, g, addedAt}]
let meta = ls.get('dk_meta', {});           // {[title]: {r, fav, note, cp, th, thv, status, epCur, epTot, p, movedTo}}
let hidden = ls.get('dk_hidden', []);       // [title]
let activeFilter = 'all';
let sortMode = ls.get('dk_sort', 'default');
let viewMode = ls.get('dk_view', 'carousel');

const hexToRgb = h => {
  h = (h || '#f5b942').replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  const n = parseInt(h, 16) || 0xf5b942;
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

const allGenres = () => [
  ...BASE_GENRES,
  ...customGenres.map(g => ({ ...g, l: '', custom: true, rgb: g.rgb || hexToRgb(g.c) }))
];
const findGenre = id => allGenres().find(g => g.id === id) || BASE_GENRES[0];

const isFilm = t => /\(film\)/i.test(t);
const clean = t => String(t || '').replace(/\s*\(film\)/i, '').trim();
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9\u00c0-\uffff\uac00-\ud7af]/g, '');

// Convert window.PROFIL entry (array or rich object) to unified object
function getLocalProfile(t) {
  const raw = (window.PROFIL || {})[clean(t)];
  if (!raw) return null;
  if (Array.isArray(raw)) {
    const epNum = parseInt(String(raw[2] || '').match(/\d+/)?.[0] || 0, 10) || 0;
    return {
      v: 3, loc: 1,
      tahun: raw[0] || '',
      pemeran: raw[1] || '',
      episode: raw[2] || '',
      epTotal: epNum,
      platform: raw[3] || '',
      sinopsis: raw[4] || '',
      aw: ''
    };
  }
  return { v: 3, loc: 1, ...raw };
}

function getProfile(t) {
  const m = meta[t] || {};
  const lp = getLocalProfile(t);
  if (m.p && (m.p.custom || m.p.pick || m.p.v >= 3)) return { ...(lp || {}), ...m.p };
  return m.p || lp || {};
}

const posterUrl = t => {
  const m = meta[t] || {};
  const p = getProfile(t);
  return m.cp || p.i || (m.thv === 3 ? m.th : '') || '';
};

const getStatus = t => (meta[t] && meta[t].status) || 'completed';
const getEpTotal = t => {
  const m = meta[t] || {};
  const p = getProfile(t);
  if (m.epTot) return +m.epTot;
  if (p.epTotal) return +p.epTotal;
  const match = String(p.episode || '').match(/\d+/);
  return match ? +match[0] : 0;
};
const getYear = t => {
  const p = getProfile(t);
  const m = String(p.tahun || '').match(/\d{4}/);
  return m ? +m[0] : 0;
};

const awSearchUrl = t => 'https://asianwiki.com/index.php?title=Special:Search&search=' + encodeURIComponent(clean(t));
const getAwUrl = t => {
  const p = getProfile(t);
  return p.aw || p.u || awSearchUrl(t);
};

// Build list of dramas belonging to a genre (supports moving built-in dramas to another genre!)
function rawList(g) {
  const out = [];
  const seen = new Set();

  // Base items originally in this genre (unless hidden or moved)
  if (g.l) {
    for (const t of g.l.split('|')) {
      if (!t || hidden.includes(t)) continue;
      const movedTo = meta[t] && meta[t].movedTo;
      if (movedTo && movedTo !== g.id) continue;
      if (!seen.has(t.toLowerCase())) {
        seen.add(t.toLowerCase());
        out.push({ t, g: g.id, u: 0, addedAt: 0 });
      }
    }
  }

  // Built-in items moved INTO this genre from another genre
  for (const bg of BASE_GENRES) {
    if (bg.id === g.id || !bg.l) continue;
    for (const t of bg.l.split('|')) {
      if (!t || hidden.includes(t)) continue;
      if (meta[t] && meta[t].movedTo === g.id && !seen.has(t.toLowerCase())) {
        seen.add(t.toLowerCase());
        out.push({ t, g: g.id, u: 0, addedAt: meta[t].editedAt || 0 });
      }
    }
  }

  // User-added items
  for (const x of extra) {
    if (x.g === g.id && !hidden.includes(x.t) && !seen.has(x.t.toLowerCase())) {
      seen.add(x.t.toLowerCase());
      out.push({ t: x.t, g: g.id, u: 1, addedAt: x.addedAt || 1 });
    }
  }

  return out;
}

function passFilter(x) {
  const m = meta[x.t] || {};
  const st = m.status || 'completed';
  if (activeFilter === 'film') return isFilm(x.t);
  if (activeFilter === 'serial') return !isFilm(x.t);
  if (activeFilter === 'rated') return !!m.r;
  if (activeFilter === 'fav') return !!(m.fav || m.r === 5);
  if (activeFilter === 'watching') return st === 'watching';
  if (activeFilter === 'completed') return st === 'completed';
  if (activeFilter === 'plan') return st === 'plan';
  return true;
}

function sortItems(items) {
  const arr = [...items];
  if (sortMode === 'az') arr.sort((a, b) => clean(a.t).localeCompare(clean(b.t)));
  else if (sortMode === 'za') arr.sort((a, b) => clean(b.t).localeCompare(clean(a.t)));
  else if (sortMode === 'rating') arr.sort((a, b) => ((meta[b.t]?.r || 0) - (meta[a.t]?.r || 0)) || clean(a.t).localeCompare(clean(b.t)));
  else if (sortMode === 'year') arr.sort((a, b) => (getYear(b.t) - getYear(a.t)) || clean(a.t).localeCompare(clean(b.t)));
  else if (sortMode === 'newest') arr.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  return arr;
}

const list = g => sortItems(rawList(g).filter(passFilter));
const allItems = () => {
  const out = [];
  allGenres().forEach(g => rawList(g).forEach(x => out.push({ ...x, gn: g.n, gs: g.s, ge: g.e, gc: g.c })));
  return out;
};

// ===== Confetti & Web Audio =====
const fxC = $('#fx'), fx = fxC.getContext('2d');
let parts = [];
function sizeFx() {
  const d = Math.min(devicePixelRatio || 1, 2);
  fxC.width = innerWidth * d; fxC.height = innerHeight * d;
  fx.setTransform(d, 0, 0, d, 0, 0);
}
sizeFx(); addEventListener('resize', sizeFx);

function burst(x, y, colors, n = 26) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 2.4 + Math.random() * 6.5;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.4, s: 4 + Math.random() * 4.5, c: colors[i % colors.length], life: 1, r: Math.random() * 6, vr: (Math.random() - .5) * .25 });
  }
  if (!burst.on) { burst.on = 1; requestAnimationFrame(tickFx); }
}
function tickFx() {
  fx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += .18; p.vx *= .985; p.r += p.vr; p.life -= .02;
    fx.save(); fx.globalAlpha = Math.max(0, p.life); fx.translate(p.x, p.y); fx.rotate(p.r);
    fx.fillStyle = p.c; fx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .65); fx.restore();
  }
  if (parts.length) requestAnimationFrame(tickFx); else burst.on = 0;
}

let actx;
function playTick(freq = 540, dur = .03, vol = .035) {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(actx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + dur); o.stop(actx.currentTime + dur);
  } catch {}
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove('on'), 2600);
}

// ===== Theme Accent Sync =====
function setAccent(gid) {
  const g = allGenres().find(x => x.id === gid);
  const c = g ? g.c : '#f5b942';
  const rgb = g ? (g.rgb || hexToRgb(g.c)) : '245,185,66';
  document.documentElement.style.setProperty('--accent', c);
  document.documentElement.style.setProperty('--accent-rgb', rgb);
  if (window.__topo && window.__topo.setColor) window.__topo.setColor(c);
}

// ===== Count-up & Stats =====
function countTo(el, val) {
  if (!el) return;
  const from = parseInt(el.textContent, 10) || 0;
  if (from === val) { el.textContent = val; return; }
  const start = performance.now(), dur = 400;
  const step = now => {
    const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (val - from) * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function updateStats() {
  const all = allItems();
  const flm = all.filter(x => isFilm(x.t)).length;
  const fav = all.filter(x => meta[x.t] && (meta[x.t].fav || meta[x.t].r === 5)).length;
  countTo($('#total'), all.length);
  countTo($('#genreCount'), allGenres().length);
  countTo($('#st-tot'), all.length);
  countTo($('#st-ser'), all.length - flm);
  countTo($('#st-flm'), flm);
  countTo($('#st-fav'), fav);
  $('#take').textContent = all.length + 1;
}

// ===== Featured Spotlight (Vincenzo) =====
function renderFeatured() {
  const box = $('#featured');
  const title = 'Vincenzo';
  if (hidden.includes(title)) { box.innerHTML = ''; return; }
  const p = getProfile(title);
  const g = findGenre((meta[title] && meta[title].movedTo) || 'action');
  const u = posterUrl(title);
  box.innerHTML = `
    <div class="feat-card">
      <div class="feat-poster${u ? ' has' : ''}"${u ? ` style="background-image:url('${esc(u)}')"` : ''}>
        <span>VINCENZO</span>
      </div>
      <div class="feat-body">
        <div class="feat-label">★ Sorotan Terbaru · Referensi AsianWiki</div>
        <div class="feat-title-row">
          <h2>${esc(title)}</h2>
          <span class="hangul">${esc(p.hangul || '빈센조')}</span>
        </div>
        <div class="feat-meta">
          <span>${esc(p.tahun || '2021')}</span>
          <span>· ${esc(p.episode || '20 episode')}</span>
          <span>· ${esc(p.platform || 'tvN / Netflix')}</span>
          <span>· ${g.e} ${esc(g.s)}</span>
        </div>
        <p class="feat-desc">${esc(p.sinopsis || '')}</p>
        <div class="feat-actions">
          <button type="button" class="btn p sm" id="featOpen">Lihat Profil Lengkap</button>
          <a class="btn g sm" href="${esc(getAwUrl(title))}" target="_blank" rel="noopener">↗ AsianWiki</a>
        </div>
      </div>
    </div>`;
  $('#featOpen').onclick = () => openProfile(title, g.id);
}

// ===== Card & Table Row Builders =====
function cardHtml(g, x, i) {
  const m = meta[x.t] || {};
  const fav = !!m.fav;
  const u = posterUrl(x.t);
  const st = m.status || 'completed';
  const epTot = getEpTotal(x.t);
  const epCur = m.epCur || 0;
  const showProg = st === 'watching' && epTot > 0;
  const pct = showProg ? Math.min(100, Math.round((epCur / epTot) * 100)) : 0;

  return `<div class="card${u ? ' has' : ''}" role="button" tabindex="0" data-g="${esc(g.id)}" data-t="${esc(x.t)}" style="--gc:${g.c};--gcrgb:${g.rgb || hexToRgb(g.c)}${u ? `;--bg:url('${esc(u)}')` : ''}">
    <span class="wm" aria-hidden="true">${g.e}</span>
    <div class="card-top">
      <b>${esc(clean(x.t))}</b>
      <button type="button" class="fav-btn${fav ? ' on' : ''}" data-fav="${esc(x.t)}" aria-label="${fav ? 'Hapus dari favorit' : 'Tandai favorit'}">${fav ? '♥' : '♡'}</button>
    </div>
    <div class="card-bot">
      ${showProg ? `<div class="ep-bar" title="Episode ${epCur}/${epTot}"><span style="width:${pct}%"></span></div>` : ''}
      <i>
        ${isFilm(x.t) ? '<span class="tag gold">Film</span>' : ''}
        ${st !== 'completed' ? `<span class="tag ${STATUS_MAP[st].cls}">${STATUS_MAP[st].short}</span>` : ''}
        ${x.u ? '<span class="tag new">Baru</span>' : ''}
        ${m.r ? `<span class="st-txt">${'★'.repeat(m.r)}</span>` : `<span>${getYear(x.t) || '#' + (i + 1)}</span>`}
      </i>
    </div>
  </div>`;
}

function tableHtml(g, items) {
  return `<div class="aw-table-wrap"><table class="aw-table">
    <thead><tr>
      <th>Judul / Hangul</th><th>Tahun</th><th>Episode</th><th>Jaringan</th><th>Status</th><th>Rating</th>
    </tr></thead>
    <tbody>
      ${items.map(x => {
        const m = meta[x.t] || {};
        const p = getProfile(x.t);
        const u = posterUrl(x.t);
        const st = m.status || 'completed';
        const epTot = getEpTotal(x.t);
        const epTxt = isFilm(x.t) ? 'Film' : (epTot && m.epCur ? `${m.epCur}/${epTot} ep` : (p.episode || '—'));
        return `<tr data-g="${esc(g.id)}" data-t="${esc(x.t)}">
          <td><div class="aw-td-title">
            <div class="aw-thumb"${u ? ` style="background-image:url('${esc(u)}')"` : ''}>${u ? '' : g.e}</div>
            <div><b>${esc(clean(x.t))}</b><small>${esc(p.hangul || (isFilm(x.t) ? 'Film Korea' : 'Drama Korea'))}</small></div>
          </div></td>
          <td>${esc(getYear(x.t) || '—')}</td>
          <td>${esc(epTxt)}</td>
          <td>${esc(p.platform || '—')}</td>
          <td><span class="tag ${STATUS_MAP[st].cls}">${STATUS_MAP[st].short}</span></td>
          <td class="aw-stars">${m.r ? '★'.repeat(m.r) : '<span style="color:var(--dim)">—</span>'}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table></div>`;
}

// ===== Build Nav & Genre Chips =====
function buildNavAndChips() {
  const gs = allGenres();
  $('#nav').innerHTML = gs.map(g => `<a href="#${esc(g.id)}"><span>${g.e}</span>${esc(g.s)}</a>`).join('') + '<a href="#tambah"><span>＋</span>Tambah</a>';
  const curFg = $('#fg').value || gs[0].id;
  $('#fg').innerHTML = gs.map(g => `<option value="${esc(g.id)}">${esc(g.n)}</option>`).join('');
  $('#fg').value = gs.some(g => g.id === curFg) ? curFg : gs[0].id;
  $('#chips').innerHTML = gs.map(g => `<button type="button" class="chip" data-g="${esc(g.id)}">${g.e} ${esc(g.s)}</button>`).join('');
  syncChips();
}

function syncChips() {
  $$('#chips .chip').forEach(c => c.classList.toggle('on', c.dataset.g === $('#fg').value));
  const fl = $('#ff').checked;
  $('#seg').classList.toggle('film', fl);
  $$('#seg button').forEach(b => b.classList.toggle('on', (b.dataset.f === '1') === fl));
}

// ===== Render Catalog =====
function render() {
  buildNavAndChips();
  const mount = $('#catalogMount');
  mount.innerHTML = '';
  document.body.classList.toggle('mode-grid', viewMode === 'grid');
  document.body.classList.toggle('mode-table', viewMode === 'table');
  $$('.vtoggle button').forEach(b => b.classList.toggle('on', b.dataset.mode === viewMode));
  $('#sortSel').value = sortMode;

  const frag = document.createDocumentFragment();
  allGenres().forEach(g => {
    const items = list(g);
    const tot = rawList(g).length;
    const s = document.createElement('section');
    s.className = 'genre';
    s.id = g.id;
    s.style.setProperty('--gc', g.c);
    s.style.setProperty('--gcrgb', g.rgb || hexToRgb(g.c));

    let bodyHtml = '';
    if (!items.length) {
      bodyHtml = `<p class="empty-genre">Belum ada judul yang cocok di genre ${esc(g.s)}.</p>`;
    } else if (viewMode === 'table') {
      bodyHtml = tableHtml(g, items);
    } else {
      bodyHtml = `<div class="row">${items.map((x, i) => cardHtml(g, x, i)).join('')}</div>`;
    }

    s.innerHTML = `<div class="gh">
      <div class="gh-l">
        <h2><span class="gdot"></span>${g.e} ${esc(g.n)}</h2>
        <small>${items.length}${items.length !== tot ? ' / ' + tot : ''} judul</small>
      </div>
      <div class="gh-r">
        <button type="button" class="add-mini" data-add-g="${esc(g.id)}">＋ Tambah</button>
        <button type="button" class="arr" data-dir="-1" aria-label="Geser kiri ${esc(g.s)}">‹</button>
        <button type="button" class="arr" data-dir="1" aria-label="Geser kanan ${esc(g.s)}">›</button>
      </div>
    </div>${bodyHtml}`;
    frag.appendChild(s);
  });

  mount.appendChild(frag);
  updateStats();
  renderFeatured();

  const pb = $('#pulih');
  pb.hidden = !hidden.length;
  pb.textContent = `Pulihkan ${hidden.length} drakor terhapus`;

  $$('.card:not(.has)').forEach(c => cio.observe(c));
  init3d();
  bindDrag();
  doSearch();
  spy();
}

// ===== Scroll-Spy & Progress Rail =====
function spy() {
  const secs = [...$$('.genre'), $('#tambah')];
  const dh = document.documentElement.scrollHeight - innerHeight;
  const bar = dh > 0 ? Math.min(100, Math.max(0, (scrollY / dh) * 100)) : 0;
  $('#prog').style.width = bar.toFixed(1) + '%';

  const mid = innerHeight * 0.36;
  let active = allGenres()[0]?.id || 'romance';
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 80) active = 'tambah';
  else for (const s of secs) if (s.getBoundingClientRect().top <= mid) active = s.id;
  $$('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + active));
  setAccent(active === 'tambah' ? null : active);
}
let spyTick = 0;
addEventListener('scroll', () => { if (!spyTick) { spyTick = 1; requestAnimationFrame(() => { spyTick = 0; spy(); }); } }, { passive: true });

// ===== Pointer Tilt & Glow =====
document.addEventListener('pointermove', e => {
  const c = e.target.closest && e.target.closest('.card');
  if (!c) return;
  const r = c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  c.style.setProperty('--x', px + 'px');
  c.style.setProperty('--y', py + 'px');
  if (viewMode === 'grid') {
    const dx = (px / r.width - .5) * 2, dy = (py / r.height - .5) * 2;
    c.style.setProperty('--rx', (-dy * 7).toFixed(2) + 'deg');
    c.style.setProperty('--ry2', (dx * 8).toFixed(2) + 'deg');
    c.style.setProperty('--sc2', '1.025');
  }
});
document.addEventListener('pointerout', e => {
  const c = e.target.closest && e.target.closest('.card');
  if (c && !c.contains(e.relatedTarget)) {
    c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry2', '0deg'); c.style.setProperty('--sc2', '1');
  }
});

// ===== 3D Carousel =====
const R3 = !matchMedia('(prefers-reduced-motion: reduce)').matches;
function tilt(row) {
  if (viewMode !== 'carousel') return;
  const half = row.clientWidth / 2, mid = row.scrollLeft + half;
  [...row.children].forEach((c, i) => {
    if (!row._c || row._c[i] == null) return;
    const t = Math.max(-1.6, Math.min(1.6, (row._c[i] - mid) / half)), a = Math.abs(t);
    c.style.setProperty('--ry', (-t * 28).toFixed(1) + 'deg');
    c.style.setProperty('--tz', (-a * 130).toFixed(0) + 'px');
    c.style.setProperty('--sc', (1 - a * .065).toFixed(3));
    c.style.setProperty('--f', Math.max(0, 1 - a * 1.4).toFixed(3));
  });
}
function init3d() {
  if (!R3 || viewMode !== 'carousel') return;
  $$('.row').forEach(row => {
    row._c = [...row.children].map(c => c.offsetLeft + c.offsetWidth / 2);
    if (!row._b) {
      row._b = 1;
      row.addEventListener('scroll', () => { if (!row._p) { row._p = 1; requestAnimationFrame(() => { row._p = 0; tilt(row); }); } }, { passive: true });
    }
    tilt(row);
  });
}
function bindDrag() {
  $$('.row').forEach(row => {
    if (row._dg || viewMode !== 'carousel') return;
    row._dg = 1;
    let down = false, sx = 0, sl = 0, moved = false;
    row.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = row.scrollLeft;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { moved = true; row.classList.add('dragging'); row.scrollLeft = sl - dx * 1.25; }
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (moved) setTimeout(() => row.classList.remove('dragging'), 40);
    });
  });
}
addEventListener('resize', init3d);

$('#main').addEventListener('wheel', e => {
  if (viewMode !== 'carousel') return;
  const row = e.target.closest('.row');
  if (!row || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  const d = e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 1.7, max = row.scrollWidth - row.clientWidth;
  if ((d > 0 && row.scrollLeft < max - 1) || (d < 0 && row.scrollLeft > 1)) { e.preventDefault(); row.scrollLeft += d; }
}, { passive: false });

// ===== Filter, Sort & View Controls =====
$('#fchips').onclick = e => {
  const b = e.target.closest('.fchip'); if (!b) return;
  activeFilter = b.dataset.fl;
  $$('.fchip').forEach(x => x.classList.toggle('on', x === b));
  render();
};
$('#sortSel').onchange = e => {
  sortMode = e.target.value; ls.set('dk_sort', sortMode); render();
};
$$('.vtoggle button').forEach(b => b.onclick = () => {
  viewMode = b.dataset.mode; ls.set('dk_view', viewMode); render();
});

// ===== Delegated Clicks inside #main =====
$('#main').addEventListener('click', e => {
  const addMini = e.target.closest('.add-mini');
  if (addMini) {
    $('#fg').value = addMini.dataset.addG; syncChips();
    document.getElementById('tambah').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('#ft').focus(), 380);
    return;
  }
  const arr = e.target.closest('.arr');
  if (arr) {
    const row = arr.closest('.genre').querySelector('.row');
    if (row) row.scrollBy({ left: +arr.dataset.dir * Math.max(400, row.clientWidth * .68), behavior: 'smooth' });
    return;
  }
  const favB = e.target.closest('.fav-btn');
  if (favB) {
    e.stopPropagation();
    const t = favB.dataset.fav, m = meta[t] || (meta[t] = {});
    m.fav = !m.fav; ls.set('dk_meta', meta);
    if (m.fav) {
      const r = favB.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, ['#ff4d6d', '#f5b942', '#fff'], 14);
      playTick(880, .05, .04);
      toast('Favorit: ' + clean(t));
    }
    $$(`.fav-btn[data-fav="${CSS.escape(t)}"]`).forEach(b => { b.classList.toggle('on', m.fav); b.textContent = m.fav ? '♥' : '♡'; });
    updateStats();
    return;
  }
  const tr = e.target.closest('.aw-table tbody tr');
  if (tr) { openProfile(tr.dataset.t, tr.dataset.g); return; }
  const c = e.target.closest('.card');
  if (c && !e.target.closest('.row.dragging')) openProfile(c.dataset.t, c.dataset.g);
});
$('#main').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('card')) {
    e.preventDefault(); openProfile(e.target.dataset.t, e.target.dataset.g);
  }
});

// ===== Live Search (searches title, Hangul, cast, director, year!) =====
function matchItem(x, q) {
  const p = getProfile(x.t);
  const hay = [clean(x.t), p.hangul, p.pemeran, p.sutradara, p.penulis, p.platform, p.tahun].filter(Boolean).join(' ');
  return norm(hay).includes(q);
}
function doSearch() {
  const rawQ = $('#q').value.trim();
  const q = norm(rawQ);
  const box = $('#hasil');
  if (!q) { box.innerHTML = ''; return; }
  const hits = [];
  allGenres().forEach(g => rawList(g).forEach(x => { if (matchItem(x, q)) hits.push([g, x]); }));
  if (!hits.length) {
    box.innerHTML = `<div class="nf">
      <b>"${esc(rawQ)}" belum ada di koleksimu</b>
      <span>Tambahkan langsung ke daftar atau cari dulu referensinya di AsianWiki.</span>
      <div class="nf-btns">
        <button type="button" class="btn p sm" id="nfAdd">＋ Tambah "${esc(rawQ)}"</button>
        <a class="btn g sm" href="${esc(awSearchUrl(rawQ))}" target="_blank" rel="noopener">↗ Cari di AsianWiki</a>
      </div>
    </div>`;
    $('#nfAdd').onclick = () => {
      $('#ft').value = rawQ;
      $('#quickAwSearch').href = awSearchUrl(rawQ);
      document.getElementById('tambah').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#ft').focus(), 380);
    };
    return;
  }
  box.innerHTML = `<p class="cnt">${hits.length} judul ketemu</p><div class="res">${hits.map(([g, x], i) => cardHtml(g, x, i)).join('')}</div>`;
  box.querySelectorAll('.card:not(.has)').forEach(c => cio.observe(c));
}
$('#q').addEventListener('input', doSearch);

// ===== Add Drama Form (Quick + Full AsianWiki + Auto-fill!) =====
$('#chips').onclick = e => { const c = e.target.closest('.chip'); if (c) { $('#fg').value = c.dataset.g; syncChips(); } };
$('#seg').onclick = e => { const b = e.target.closest('button'); if (b) { $('#ff').checked = b.dataset.f === '1'; syncChips(); } };
$('#ft').addEventListener('input', () => {
  const v = $('#ft').value.trim();
  $('#quickAwSearch').href = v ? awSearchUrl(v) : 'https://asianwiki.com/';
});

$('#autoFillBtn').onclick = async () => {
  const raw = $('#ft').value.trim();
  if (!raw) { toast('Isi judul drakor dulu ya'); $('#ft').focus(); return; }
  const status = $('#fetchStatus');
  status.textContent = 'Mencari info di AsianWiki & TMDB...';
  $('#autoFillBtn').disabled = true;
  try {
    const t = $('#ff').checked && !isFilm(raw) ? raw + ' (Film)' : raw;
    const p = await fetchAsianWikiFirst(t);
    if (!p) {
      status.textContent = 'Tidak ketemu otomatis. Kamu tetap bisa isi manual dengan bebas!';
      return;
    }
    $('#awExtra').open = true;
    if (p.hangul && !$('#fHangul').value) $('#fHangul').value = p.hangul;
    if (p.tahun && !$('#fTahun').value) $('#fTahun').value = p.tahun;
    if (p.episode && !$('#fEp').value) $('#fEp').value = p.episode;
    if (p.platform && !$('#fPlatform').value) $('#fPlatform').value = p.platform;
    if (p.sutradara && !$('#fDirector').value) $('#fDirector').value = p.sutradara;
    if (p.penulis && !$('#fWriter').value) $('#fWriter').value = p.penulis;
    if (p.pemeran && !$('#fCast').value) $('#fCast').value = Array.isArray(p.pemeran) ? p.pemeran.join(', ') : p.pemeran;
    if (p.rilis && !$('#fRilis').value) $('#fRilis').value = p.rilis;
    if (p.tayang && !$('#fTayang').value) $('#fTayang').value = p.tayang;
    if (p.i && !$('#fPoster').value) $('#fPoster').value = p.i;
    if ((p.aw || p.u) && !$('#fAwUrl').value) $('#fAwUrl').value = p.aw || p.u;
    if (p.sinopsis && !$('#fSinopsis').value) $('#fSinopsis').value = p.sinopsis;
    status.textContent = `✓ Berhasil diambil (${p.src || 'AsianWiki / TMDB'}). Silakan cek atau edit sebelum simpan!`;
  } catch {
    status.textContent = 'Koneksi ke AsianWiki/TMDB gagal. Kamu tetap bisa isi manual!';
  } finally {
    $('#autoFillBtn').disabled = false;
  }
};

$('#f').addEventListener('submit', e => {
  e.preventDefault();
  let t = $('#ft').value.trim();
  if (!t) return;
  if ($('#ff').checked && !isFilm(t)) t += ' (Film)';
  const g = $('#fg').value;

  // Un-hide if previously hidden
  hidden = hidden.filter(h => h.toLowerCase() !== t.toLowerCase());
  ls.set('dk_hidden', hidden);

  if (rawList(findGenre(g)).some(x => x.t.toLowerCase() === t.toLowerCase())) {
    toast('Judul itu sudah ada di genre ini'); return;
  }

  extra.push({ t, g, addedAt: Date.now() });
  ls.set('dk_extra', extra);

  // Save optional AsianWiki fields if provided
  const m = meta[t] || (meta[t] = {});
  m.status = $('#fStatus').value || 'completed';
  const rVal = +($('#fRating').value || 0);
  if (rVal) m.r = rVal;
  const note = $('#fNote').value.trim();
  if (note) m.note = note;
  const cp = $('#fPoster').value.trim();
  if (cp && /^https?:\/\//i.test(cp)) m.cp = cp;

  const epTxt = $('#fEp').value.trim();
  const epNum = parseInt(epTxt.match(/\d+/)?.[0] || 0, 10) || 0;
  if (epNum) m.epTot = epNum;

  const pData = {
    v: 3, custom: 1,
    hangul: $('#fHangul').value.trim(),
    tahun: $('#fTahun').value.trim(),
    episode: epTxt,
    epTotal: epNum,
    platform: $('#fPlatform').value.trim(),
    sutradara: $('#fDirector').value.trim(),
    penulis: $('#fWriter').value.trim(),
    pemeran: $('#fCast').value.trim(),
    rilis: $('#fRilis').value.trim(),
    tayang: $('#fTayang').value.trim(),
    aw: $('#fAwUrl').value.trim(),
    sinopsis: $('#fSinopsis').value.trim(),
    i: cp || ''
  };
  if (Object.values(pData).some(v => v && v !== 3 && v !== 1)) {
    m.p = pData;
  }
  ls.set('dk_meta', meta);

  render();
  const br = $('#f button[type="submit"]').getBoundingClientRect();
  burst(br.left + br.width / 2, br.top, ['#f5b942', '#ff4d6d', '#38bdf8', '#34d399'], 30);
  playTick(720, .07, .05);

  $('#f').reset();
  $('#fetchStatus').textContent = '';
  $('#awExtra').open = false;
  $('#fg').value = g;
  syncChips();
  document.getElementById(g)?.scrollIntoView({ behavior: 'smooth' });
  toast('Ditambahkan: ' + clean(t));
});

// ===== External Data Sources (AsianWiki-First + TMDB Poster/Fallback) =====
const AW = 'https://asianwiki.com/api.php';
const TMDB_KEY = '10bad66d54b7b94e5b97a08d07e5abe0';
const hk = () => TMDB_KEY && !TMDB_KEY.startsWith('ISI');
const tj = async u => (await fetch('https://api.themoviedb.org/3/' + u + (u.includes('?') ? '&' : '?') + 'api_key=' + TMDB_KEY)).json();
const IMG = 'https://image.tmdb.org/t/p/w342';

async function translateId(txt) {
  try {
    const r = await (await fetch('https://api.mymemory.translated.net/get?langpair=en|id&q=' + encodeURIComponent(txt))).json();
    const o = r.responseData && r.responseData.translatedText;
    return o && !/MYMEMORY WARNING|QUERY LENGTH/i.test(o) ? o : null;
  } catch { return null; }
}

async function fetchAsianWiki(t) {
  const sr = await (await fetch(AW + '?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=' + encodeURIComponent(clean(t) + (isFilm(t) ? ' Korean Movie' : ' Korean Drama')))).json();
  let h = sr.query?.search?.[0];
  if (!h) {
    const sr2 = await (await fetch(AW + '?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=' + encodeURIComponent(clean(t)))).json();
    h = sr2.query?.search?.[0];
  }
  if (!h) return null;
  const r = await (await fetch(AW + '?action=parse&redirects=1&prop=text&format=json&origin=*&page=' + encodeURIComponent(h.title))).json();
  const html = r.parse?.text?.['*'];
  if (!html) return null;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const txt = doc.body.textContent || '';

  const pick = re => (txt.match(re)?.[1] || '').replace(/\s+/g, ' ').trim();
  const hangul = pick(/Hangul:\s*([^\n\r]+)/i);
  const sutradara = pick(/Director:\s*([^\n\r]+)/i);
  const penulis = pick(/Writer:\s*([^\n\r]+)/i);
  const platform = pick(/Network:\s*([^\n\r]+)/i);
  const episode = pick(/Episodes:\s*([^\n\r]+)/i);
  const rilis = pick(/Release Date:\s*([^\n\r]+)/i);
  const tayang = pick(/Runtime:\s*([^\n\r]+)/i);
  const bahasa = pick(/Language:\s*([^\n\r]+)/i);
  const negara = pick(/Country:\s*([^\n\r]+)/i);
  const year = (rilis.match(/\d{4}/) || [])[0] || '';
  const epNum = parseInt(episode.match(/\d+/)?.[0] || 0, 10) || 0;

  let sinopsis = '';
  const sm = txt.match(/Plot Synopsis[^\n]*\n+\s*([\s\S]{35,1600}?)(?:\n\s*\n|Source:|External Links|Notes?:|Cast)/i);
  if (sm) {
    let e = sm[1].replace(/\s+/g, ' ').trim();
    if (e.length > 480) { const c = e.slice(0, 480), i = c.lastIndexOf('. '); e = i > 100 ? c.slice(0, i + 1) : c; }
    sinopsis = e;
  }

  let en = false;
  if (sinopsis) {
    const idTxt = await translateId(sinopsis);
    if (idTxt) sinopsis = idTxt; else en = true;
  }

  // Try to grab cast links from AsianWiki page
  const cast = [];
  doc.querySelectorAll('h2, h3').forEach(hd => {
    if (/^Cast/i.test(hd.textContent.trim())) {
      let el = hd.nextElementSibling;
      for (let i = 0; i < 4 && el; i++, el = el.nextElementSibling) {
        if (/^H[23]$/.test(el.tagName)) break;
        el.querySelectorAll('a').forEach(a => {
          const n = a.textContent.trim();
          if (n && n.length > 2 && n.length < 36 && !cast.includes(n) && cast.length < 6) cast.push(n);
        });
      }
    }
  });

  return {
    v: 3, src: 'AsianWiki',
    aw: 'https://asianwiki.com/' + encodeURIComponent(r.parse.title.replace(/ /g, '_')),
    hangul, sutradara, penulis, platform,
    episode: episode ? (isFilm(t) ? episode : episode + ' episode') : '',
    epTotal: epNum,
    rilis, tayang, bahasa, negara, tahun: year,
    pemeran: cast.join(', '),
    sinopsis, en
  };
}

async function tmdbFind(t) {
  const f = isFilm(t), n = clean(t), sm = !f && n.match(/^(.*\S)\s+([2-9])$/), tries = [];
  if (sm) tries.push([sm[1], +sm[2]]);
  tries.push([n, 0]);
  const sub = n.split(/\s*[:\-\u2013]\s*/)[0];
  if (sub && sub !== n && sub.length > 3) tries.push([sub, 0]);
  for (const [q, sn] of tries) {
    const r = ((await tj('search/multi?language=id-ID&query=' + encodeURIComponent(q))).results || []).filter(x => (x.media_type === 'tv' || x.media_type === 'movie') && x.original_language === 'ko');
    const h = sn ? r.find(x => x.media_type === 'tv') : (r.find(x => x.media_type === (f ? 'movie' : 'tv')) || r[0]);
    if (h) return { k: h.media_type, id: h.id, s: h.media_type === 'tv' ? sn : 0, p: h.poster_path || '' };
  }
  return null;
}

async function tmdbThumb(t) {
  const h = await tmdbFind(t); if (!h) return '';
  let p = h.p;
  if (h.s) { try { const sd = await tj('tv/' + h.id + '/season/' + h.s); if (sd.poster_path) p = sd.poster_path; } catch {} }
  return p ? IMG + p : '';
}

async function tmdb(t) {
  if (!hk()) return null;
  const h = await tmdbFind(t); if (!h) return null;
  const mv = h.k === 'movie';
  const d = await tj(h.k + '/' + h.id + '?language=id-ID&append_to_response=credits');
  let ov = d.overview || '', pp = d.poster_path, yr = (d.first_air_date || d.release_date || '').slice(0, 4);
  let ep = mv ? (d.runtime ? d.runtime + ' menit' : '') : (d.number_of_episodes ? d.number_of_episodes + ' episode' : '');
  let epTot = mv ? 0 : (d.number_of_episodes || 0);
  if (h.s) {
    try {
      const sd = await tj('tv/' + h.id + '/season/' + h.s + '?language=id-ID');
      if (sd.overview) ov = sd.overview;
      if (sd.poster_path) pp = sd.poster_path;
      if (sd.air_date) yr = sd.air_date.slice(0, 4);
      if (sd.episodes?.length) { ep = sd.episodes.length + ' episode'; epTot = sd.episodes.length; }
    } catch {}
  }
  return {
    v: 3, src: 'TMDB',
    i: pp ? IMG + pp : '',
    tahun: yr,
    pemeran: (d.credits?.cast || []).slice(0, 5).map(c => c.name).join(', '),
    episode: ep, epTotal: epTot,
    platform: mv ? '' : (d.networks?.[0]?.name || ''),
    sinopsis: ov
  };
}

async function tvmThumb(t) {
  const r = await (await fetch('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(clean(t)))).json();
  const h = r.find(x => x.show.language === 'Korean' && x.show.image);
  return h ? h.show.image.medium.replace('http://', 'https://') : '';
}

async function fetchAsianWikiFirst(t) {
  const lp = getLocalProfile(t);
  if (lp) {
    let img = '';
    try { img = await tmdbThumb(t); } catch {}
    if (!img && !isFilm(t)) { try { img = await tvmThumb(t); } catch {} }
    return { ...lp, i: lp.i || img, src: 'AsianWiki (Lokal)' };
  }
  const [awRes, tmRes] = await Promise.allSettled([fetchAsianWiki(t), tmdb(t)]);
  const aw = awRes.status === 'fulfilled' ? awRes.value : null;
  const tm = tmRes.status === 'fulfilled' ? tmRes.value : null;
  if (!aw && !tm) return null;
  const merged = {
    v: 3,
    src: aw ? 'AsianWiki' : 'TMDB',
    i: tm?.i || '',
    aw: aw?.aw || awSearchUrl(t),
    hangul: aw?.hangul || '',
    tahun: aw?.tahun || tm?.tahun || '',
    rilis: aw?.rilis || '',
    tayang: aw?.tayang || '',
    sutradara: aw?.sutradara || '',
    penulis: aw?.penulis || '',
    platform: aw?.platform || tm?.platform || '',
    episode: aw?.episode || tm?.episode || '',
    epTotal: aw?.epTotal || tm?.epTotal || 0,
    bahasa: aw?.bahasa || 'Korea',
    negara: aw?.negara || 'Korea Selatan',
    pemeran: aw?.pemeran || tm?.pemeran || '',
    sinopsis: (tm?.sinopsis && (!aw?.sinopsis || aw?.en)) ? tm.sinopsis : (aw?.sinopsis || tm?.sinopsis || ''),
    en: !!(aw?.en && !tm?.sinopsis)
  };
  return merged;
}

// Lazy poster loading
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { cio.unobserve(e.target); cardPoster(e.target); }
}), { rootMargin: '260px' });

const busySet = new Set();
async function cardPoster(c) {
  const t = c.dataset.t, m = meta[t] || (meta[t] = {});
  let u = posterUrl(t);
  if (!u && m.thv !== 3 && !busySet.has(t)) {
    busySet.add(t);
    try {
      let ok = true;
      if (hk()) { try { u = await tmdbThumb(t); } catch { ok = false; } }
      if (!u && !isFilm(t)) { try { u = await tvmThumb(t); } catch {} }
      if (ok && (u || hk())) { m.th = u || ''; m.thv = 3; ls.set('dk_meta', meta); }
    } finally { busySet.delete(t); }
  }
  if (u) {
    c.style.setProperty('--bg', `url("${u}")`);
    c.classList.add('has');
    if (t === 'Vincenzo') renderFeatured();
  }
}

async function prefetchAll() {
  const cs = $$('.card:not(.has)'); let i = 0;
  const w = async () => { while (i < cs.length) { const c = cs[i++]; if (c.isConnected) await cardPoster(c); } };
  await Promise.all([w(), w(), w()]);
}

function shrink(file) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const w = Math.min(360, im.width), h = Math.round(im.height * w / im.width);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(im, 0, 0, w, h);
        ok(c.toDataURL('image/jpeg', .82));
      };
      im.onerror = no; im.src = r.result;
    };
    r.onerror = no; r.readAsDataURL(file);
  });
}

// ===== Profile Modal (AsianWiki Layout) =====
const dlg = $('#dlg');
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

async function openProfile(t, gid) {
  const g = findGenre(gid);
  const m = meta[t] || (meta[t] = {});
  const isU = extra.some(x => x.t === t && x.g === g.id);
  const gList = rawList(g), pos = Math.max(0, gList.findIndex(x => x.t === t));
  const flip = dir => { if (gList.length > 1) openProfile(gList[(pos + dir + gList.length) % gList.length].t, g.id); };

  dlg.style.setProperty('--gc', g.c);
  dlg.style.setProperty('--gcrgb', g.rgb || hexToRgb(g.c));

  const existing = getProfile(t);
  let busy = !existing.sinopsis && !existing.custom;
  let fail = false;

  const draw = () => {
    const d = getProfile(t);
    const st = m.status || 'completed';
    const epTot = getEpTotal(t);
    const epCur = m.epCur || (st === 'completed' ? epTot : 0);
    const u = posterUrl(t);
    const awUrl = getAwUrl(t);
    const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : String(v))}</dd>` : '';

    dlg.innerHTML = `
      <div class="pf-nav">
        <span>${g.e} ${esc(g.s)} · #${pos + 1} dari ${gList.length}</span>
        <div class="pf-nav-btns">
          <button type="button" class="icon-btn" id="pv" title="Sebelumnya (←)">‹</button>
          <button type="button" class="icon-btn" id="nx" title="Berikutnya (→)">›</button>
          <button type="button" class="icon-btn${m.fav ? ' fav-on' : ''}" id="favM" title="Favorit">${m.fav ? '♥' : '♡'}</button>
          <button type="button" class="icon-btn" id="clTop" title="Tutup">✕</button>
        </div>
      </div>
      <div class="dlg-body">
        <div class="pf">
          ${u ? `<img src="${esc(u)}" alt="Poster ${esc(clean(t))}">` : `<div class="ph"><b>${esc(clean(t))}</b></div>`}
          <div>
            <h3>${esc(clean(t))}</h3>
            ${d.hangul ? `<div class="pf-hangul">${esc(d.hangul)}</div>` : ''}
            <div class="pf-tags">
              <span class="tag">${g.e} ${esc(g.s)}</span>
              ${isFilm(t) ? '<span class="tag gold">Film</span>' : '<span class="tag">Serial</span>'}
              <span class="tag ${STATUS_MAP[st].cls}">${STATUS_MAP[st].short}</span>
            </div>
            <dl class="aw-dl">
              ${row('Tahun', d.tahun)}
              ${row('Rilis', d.rilis)}
              ${row('Tayang', d.tayang)}
              ${row('Episode', d.episode)}
              ${row('Jaringan', d.platform)}
              ${row('Sutradara', d.sutradara)}
              ${row('Penulis', d.penulis)}
              ${row('Pemeran', d.pemeran)}
              ${row('Bahasa', d.bahasa)}
              ${row('Negara', d.negara)}
            </dl>
          </div>
        </div>

        <div class="me">
          <div class="sn-box">
            <div class="sn-label">
              <span>Sinopsis ${d.src ? '· ' + esc(d.src) : ''}</span>
              <a href="${esc(awUrl)}" target="_blank" rel="noopener">↗ Buka AsianWiki</a>
            </div>
            <p class="sn">${busy ? 'Memuat info dari AsianWiki &amp; TMDB...' : (d.sinopsis ? esc(d.sinopsis) + (d.en ? ' <em>(Teks asli bahasa Inggris)</em>' : '') : 'Sinopsis belum tersedia. Klik <b>Edit Lengkap</b> untuk menulis sendiri atau cari di AsianWiki.')}${fail ? ' <button type="button" id="rt" class="btn g sm">Coba lagi</button>' : ''}</p>
          </div>

          ${!isFilm(t) && epTot > 0 ? `
          <div class="ep-tracker">
            <div class="ep-info">Progress Episode: <b>${epCur} / ${epTot}</b></div>
            <div class="ep-ctrl">
              <button type="button" id="epDec" aria-label="Kurangi episode">−</button>
              <button type="button" id="epInc" aria-label="Tambah episode">+</button>
              <button type="button" id="epDone" class="ep-done">Tamat</button>
            </div>
          </div>` : ''}

          <div class="status-pills" aria-label="Status tonton">
            ${Object.entries(STATUS_MAP).map(([k, v]) => `<button type="button" class="status-pill${st === k ? ' on' : ''}" data-st="${k}">${v.short}</button>`).join('')}
          </div>

          <div class="rate-row">
            <div class="stars" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-r="${n}" class="${(m.r || 0) >= n ? 'on' : ''}">${'★'}</button>`).join('')}</div>
            <span class="mood">${MOODS[m.r || 0] || 'Kasih rating'}</span>
          </div>

          <textarea id="nt" rows="2" placeholder="Catatan pribadimu tentang drakor ini...">${esc(m.note || '')}</textarea>

          <div class="pp">
            <button type="button" class="btn g sm" id="gp">Upload Poster</button>
            <input type="file" id="pf_f" accept="image/*" hidden>
            <input id="pl" placeholder="atau tempel link poster (https://...)">
            <button type="button" class="btn g sm" id="pu">Pakai</button>
            ${m.cp ? '<button type="button" class="btn g sm" id="rp">Reset</button>' : ''}
          </div>

          <div class="acts">
            <div class="acts-l">
              <button type="button" class="btn p sm" id="editBtn">✎ Edit Lengkap</button>
              <button type="button" class="btn g sm" id="sh">Salin</button>
              ${hk() ? '<button type="button" class="btn g sm" id="wr">Pilih TMDB</button>' : ''}
            </div>
            <button type="button" class="btn g sm" id="dl">Hapus</button>
          </div>
        </div>
      </div>`;

    $('#pv').onclick = () => flip(-1);
    $('#nx').onclick = () => flip(1);
    $('#clTop').onclick = () => dlg.close();
    $('#favM').onclick = () => { m.fav = !m.fav; ls.set('dk_meta', meta); draw(); render(); if (m.fav) toast('Favorit: ' + clean(t)); };
    $('#editBtn').onclick = () => { dlg.close(); openEditModal(t, g.id); };

    dlg.querySelectorAll('.status-pill').forEach(b => b.onclick = () => {
      m.status = b.dataset.st;
      if (m.status === 'completed' && epTot > 0) m.epCur = epTot;
      if (m.status === 'plan') m.epCur = 0;
      ls.set('dk_meta', meta); draw(); render();
    });

    const epDec = $('#epDec'), epInc = $('#epInc'), epDone = $('#epDone');
    if (epDec) epDec.onclick = () => { m.epCur = Math.max(0, (m.epCur ?? epCur) - 1); if (m.epCur < epTot) m.status = m.epCur === 0 ? 'plan' : 'watching'; ls.set('dk_meta', meta); draw(); render(); };
    if (epInc) epInc.onclick = () => { m.epCur = Math.min(epTot, (m.epCur ?? epCur) + 1); m.status = m.epCur >= epTot ? 'completed' : 'watching'; ls.set('dk_meta', meta); draw(); render(); };
    if (epDone) epDone.onclick = () => { m.epCur = epTot; m.status = 'completed'; ls.set('dk_meta', meta); draw(); render(); toast('Selesai ditonton!'); };

    dlg.querySelectorAll('.stars button').forEach(b => b.onclick = () => {
      const nr = +b.dataset.r; m.r = m.r === nr ? 0 : nr; ls.set('dk_meta', meta);
      if (m.r === 5) { const rr = b.getBoundingClientRect(); burst(rr.left + rr.width / 2, rr.top, ['#f5b942', '#ff4d6d', '#fff'], 22); playTick(880, .07, .05); }
      draw(); render();
    });

    $('#nt').oninput = e => { m.note = e.target.value; ls.set('dk_meta', meta); };
    $('#sh').onclick = async () => {
      const txt = `🎬 ${clean(t)}${d.hangul ? ' (' + d.hangul + ')' : ''} · ${g.s}${m.r ? ' · ' + '★'.repeat(m.r) : ''}${m.note ? '\n"' + m.note + '"' : ''}\nRef: ${awUrl}`;
      try { await navigator.clipboard.writeText(txt); toast('Rekomendasi disalin!'); } catch { toast('Gagal menyalin'); }
    };

    const rt = $('#rt'); if (rt) rt.onclick = () => { busy = true; fail = false; draw(); load(); };
    const wr = $('#wr'); if (wr) wr.onclick = () => pickTmdb(t, m, draw);

    const pf = $('#pf_f'); $('#gp').onclick = () => pf.click();
    pf.onchange = async () => {
      const f = pf.files[0]; if (!f) return;
      try { m.cp = await shrink(f); ls.set('dk_meta', meta); draw(); render(); toast('Poster diganti'); }
      catch { toast('Gambar tidak bisa dibaca'); }
    };
    $('#pu').onclick = () => {
      const v = $('#pl').value.trim();
      if (!/^https?:\/\//i.test(v)) { toast('Link harus diawali https://'); return; }
      m.cp = v; ls.set('dk_meta', meta); draw(); render(); toast('Poster diperbarui');
    };
    const rp = $('#rp'); if (rp) rp.onclick = () => { delete m.cp; ls.set('dk_meta', meta); draw(); render(); toast('Poster kustom dihapus'); };

    const d2 = $('#dl');
    d2.onclick = () => {
      if (!d2.dataset.s) { d2.dataset.s = 1; d2.textContent = 'Yakin hapus?'; d2.classList.add('danger'); setTimeout(() => { d2.dataset.s = ''; d2.textContent = 'Hapus'; d2.classList.remove('danger'); }, 3000); return; }
      if (isU) { extra = extra.filter(x => !(x.t === t && x.g === g.id)); ls.set('dk_extra', extra); }
      else { if (!hidden.includes(t)) hidden.push(t); ls.set('dk_hidden', hidden); }
      dlg.close(); render(); toast('Dihapus: ' + clean(t));
    };
  };

  const load = async () => {
    try {
      const p = await fetchAsianWikiFirst(t);
      if (p) { m.p = { ...p, ...(m.p?.custom ? m.p : {}) }; ls.set('dk_meta', meta); }
      else fail = true;
    } catch { fail = true; }
    busy = false;
    if (dlg.open && dlg.dataset.t === t) draw();
  };

  dlg.dataset.t = t;
  draw();
  if (!dlg.open) dlg.showModal();
  if (busy) load();
}

function pickTmdb(t, m, back) {
  dlg.innerHTML = `<div class="pf-nav"><span>Pilih dari TMDB</span><button type="button" class="icon-btn" id="pb">✕</button></div>
    <div class="me" style="padding-top:16px">
      <div class="pp"><input id="pq" value="${esc(clean(t))}" placeholder="Cari judul Korea/Inggris"><button type="button" class="btn g sm" id="ps">Cari</button></div>
      <div class="pr" id="pr">Mencari...</div>
      <div class="acts"><button type="button" class="btn g sm" id="pb2">Kembali</button></div>
    </div>`;
  $('#pb').onclick = back; $('#pb2').onclick = back;
  const go = async () => {
    const box = $('#pr'); box.textContent = 'Mencari...';
    let r = [];
    try {
      r = ((await tj('search/multi?language=id-ID&query=' + encodeURIComponent($('#pq').value.trim()))).results || []).filter(x => (x.media_type === 'tv' || x.media_type === 'movie') && x.poster_path).slice(0, 8);
    } catch { box.textContent = 'Gagal mencari.'; return; }
    if (!r.length) { box.textContent = 'Tidak ada hasil.'; return; }
    box.innerHTML = r.map((x, i) => `<button type="button" class="opt" data-i="${i}"><img src="https://image.tmdb.org/t/p/w92${x.poster_path}" alt=""><span><b>${esc(x.name || x.title || '')}</b><small>${(x.first_air_date || x.release_date || '').slice(0, 4)} · ${x.media_type === 'tv' ? 'Serial' : 'Film'}</small><small>${esc(x.overview || '')}</small></span></button>`).join('');
    box.onclick = async e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const x = r[+b.dataset.i], mv = x.media_type === 'movie';
      box.textContent = 'Memuat...';
      try {
        const d = await tj(x.media_type + '/' + x.id + '?language=id-ID&append_to_response=credits');
        const old = getProfile(t);
        m.p = {
          ...old, v: 3, pick: 1, src: 'TMDB',
          i: d.poster_path ? IMG + d.poster_path : '',
          tahun: (d.first_air_date || d.release_date || '').slice(0, 4),
          pemeran: (d.credits?.cast || []).slice(0, 5).map(c => c.name).join(', '),
          episode: mv ? (d.runtime ? d.runtime + ' menit' : '') : (d.number_of_episodes ? d.number_of_episodes + ' episode' : ''),
          epTotal: mv ? 0 : (d.number_of_episodes || 0),
          platform: mv ? '' : (d.networks?.[0]?.name || ''),
          sinopsis: d.overview || old.sinopsis || ''
        };
        delete m.cp; m.th = m.p.i; m.thv = 3;
        ls.set('dk_meta', meta); render(); toast('Profil diperbarui'); back();
      } catch { box.textContent = 'Gagal memuat.'; }
    };
  };
  $('#ps').onclick = go;
  $('#pq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  go();
}

// ===== Full Edit Modal (Edit ANY drama freely!) =====
const edlg = $('#edlg');
edlg.addEventListener('click', e => { if (e.target === edlg) edlg.close(); });

function openEditModal(t, gid) {
  const m = meta[t] || (meta[t] = {});
  const d = getProfile(t);
  const gs = allGenres();
  const isCustomItem = extra.some(x => x.t === t);

  edlg.innerHTML = `
    <div class="pf-nav">
      <span>✎ Edit Lengkap · ${esc(clean(t))}</span>
      <button type="button" class="icon-btn" id="eClose">✕</button>
    </div>
    <form id="eForm" class="dlg-body me" style="padding-top:18px">
      <div class="add-grid">
        <div class="field full">
          <label for="eTitle">Judul ${isCustomItem ? '' : '(item bawaan: ubah genre/detail bebas)'}</label>
          <input id="eTitle" value="${esc(clean(t))}" ${isCustomItem ? 'required' : 'readonly style="opacity:.7"'}>
        </div>
        <div class="field">
          <label for="eGenre">Genre</label>
          <select id="eGenre">${gs.map(g => `<option value="${esc(g.id)}"${g.id === gid ? ' selected' : ''}>${g.e} ${esc(g.n)}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label for="eStatus">Status Tonton</label>
          <select id="eStatus">${Object.entries(STATUS_MAP).map(([k, v]) => `<option value="${k}"${(m.status || 'completed') === k ? ' selected' : ''}>${v.short}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label for="eHangul">Hangul</label>
          <input id="eHangul" value="${esc(d.hangul || '')}">
        </div>
        <div class="field">
          <label for="eTahun">Tahun</label>
          <input id="eTahun" value="${esc(d.tahun || '')}">
        </div>
        <div class="field">
          <label for="eEp">Episode / Durasi</label>
          <input id="eEp" value="${esc(d.episode || '')}" placeholder="mis. 20 episode">
        </div>
        <div class="field">
          <label for="eEpCur">Episode Ditonton</label>
          <input id="eEpCur" type="number" min="0" value="${m.epCur || 0}">
        </div>
        <div class="field">
          <label for="ePlatform">Jaringan / Platform</label>
          <input id="ePlatform" value="${esc(d.platform || '')}">
        </div>
        <div class="field">
          <label for="eRilis">Tanggal Rilis</label>
          <input id="eRilis" value="${esc(d.rilis || '')}">
        </div>
        <div class="field">
          <label for="eDirector">Sutradara</label>
          <input id="eDirector" value="${esc(d.sutradara || '')}">
        </div>
        <div class="field">
          <label for="eWriter">Penulis</label>
          <input id="eWriter" value="${esc(d.penulis || '')}">
        </div>
        <div class="field full">
          <label for="eCast">Pemeran Utama</label>
          <input id="eCast" value="${esc(Array.isArray(d.pemeran) ? d.pemeran.join(', ') : (d.pemeran || ''))}">
        </div>
        <div class="field full">
          <label for="eAw">Link AsianWiki</label>
          <input id="eAw" value="${esc(d.aw || d.u || '')}" placeholder="https://asianwiki.com/...">
        </div>
        <div class="field full">
          <label for="ePoster">Link Poster Kustom</label>
          <input id="ePoster" value="${esc(m.cp || '')}" placeholder="https://...">
        </div>
        <div class="field full">
          <label for="eSin">Sinopsis</label>
          <textarea id="eSin" rows="3">${esc(d.sinopsis || '')}</textarea>
        </div>
      </div>
      <div class="acts">
        <button type="button" class="btn g sm" id="eCancel">Batal</button>
        <button type="submit" class="btn p sm">Simpan Perubahan</button>
      </div>
    </form>`;

  $('#eClose').onclick = () => edlg.close();
  $('#eCancel').onclick = () => edlg.close();
  $('#eForm').onsubmit = ev => {
    ev.preventDefault();
    let newKey = t;
    const newG = $('#eGenre').value;

    if (isCustomItem) {
      const nt = $('#eTitle').value.trim();
      const keptFilm = isFilm(t) && !isFilm(nt) ? nt + ' (Film)' : nt;
      const idx = extra.findIndex(x => x.t === t);
      if (idx > -1) {
        extra[idx].t = keptFilm;
        extra[idx].g = newG;
        ls.set('dk_extra', extra);
      }
      if (keptFilm !== t) {
        meta[keptFilm] = { ...m };
        delete meta[t];
        newKey = keptFilm;
      }
    } else {
      meta[t].movedTo = newG;
      meta[t].editedAt = Date.now();
    }

    const target = meta[newKey] || (meta[newKey] = {});
    target.status = $('#eStatus').value;
    const epTxt = $('#eEp').value.trim();
    const epNum = parseInt(epTxt.match(/\d+/)?.[0] || 0, 10) || 0;
    if (epNum) target.epTot = epNum;
    target.epCur = Math.max(0, +($('#eEpCur').value || 0));
    const cp = $('#ePoster').value.trim();
    if (cp && /^https?:\/\//i.test(cp)) target.cp = cp;
    else if (!cp) delete target.cp;

    target.p = {
      ...getProfile(newKey),
      v: 3, custom: 1,
      hangul: $('#eHangul').value.trim(),
      tahun: $('#eTahun').value.trim(),
      episode: epTxt,
      epTotal: epNum,
      platform: $('#ePlatform').value.trim(),
      rilis: $('#eRilis').value.trim(),
      sutradara: $('#eDirector').value.trim(),
      penulis: $('#eWriter').value.trim(),
      pemeran: $('#eCast').value.trim(),
      aw: $('#eAw').value.trim(),
      sinopsis: $('#eSin').value.trim()
    };

    ls.set('dk_meta', meta);
    edlg.close();
    render();
    toast('Perubahan disimpan!');
    openProfile(newKey, newG);
  };

  edlg.showModal();
}

// ===== Genre Manager Modal (Create / Delete Custom Genres!) =====
const gdlg = $('#gdlg');
gdlg.addEventListener('click', e => { if (e.target === gdlg) gdlg.close(); });

function openGenreMgr() {
  const draw = () => {
    const gs = allGenres();
    gdlg.innerHTML = `
      <div class="pf-nav">
        <span>🗂️ Kelola Genre</span>
        <button type="button" class="icon-btn" id="gClose">✕</button>
      </div>
      <div class="dlg-body me" style="padding-top:16px">
        <form id="gAddForm" class="add-grid">
          <div class="field">
            <label for="gName">Nama Genre Baru</label>
            <input id="gName" placeholder="mis. Historical / Sageuk" required maxlength="36">
          </div>
          <div class="field">
            <label for="gShort">Label Pendek (Nav)</label>
            <input id="gShort" placeholder="mis. Sageuk" required maxlength="14">
          </div>
          <div class="field">
            <label for="gEmoji">Emoji</label>
            <input id="gEmoji" value="🎭" maxlength="4">
          </div>
          <div class="field">
            <label for="gColor">Warna Aksen</label>
            <input id="gColor" type="color" value="#f5b942" style="padding:4px;height:42px">
          </div>
          <div class="field full">
            <button type="submit" class="btn p sm">＋ Tambah Genre Baru</button>
          </div>
        </form>
        <div class="gm-list">
          ${gs.map(g => `<div class="gm-row">
            <div class="gm-row-l">
              <span class="gm-dot" style="background:${g.c}"></span>
              <div><b>${g.e} ${esc(g.n)}</b><br><small>${rawList(g).length} judul ${g.custom ? '· Kustom' : '· Bawaan'}</small></div>
            </div>
            ${g.custom ? `<button type="button" class="btn g sm" data-del-g="${esc(g.id)}">Hapus</button>` : ''}
          </div>`).join('')}
        </div>
      </div>`;

    $('#gClose').onclick = () => gdlg.close();
    $('#gAddForm').onsubmit = e => {
      e.preventDefault();
      const n = $('#gName').value.trim();
      const s = $('#gShort').value.trim();
      const em = $('#gEmoji').value.trim() || '🎬';
      const c = $('#gColor').value || '#f5b942';
      const id = 'g_' + norm(s || n).slice(0, 14) + '_' + Date.now().toString(36).slice(-3);
      customGenres.push({ id, n, s, e: em, c, rgb: hexToRgb(c) });
      ls.set('dk_genres', customGenres);
      render(); draw(); toast('Genre baru ditambahkan: ' + s);
    };
    gdlg.querySelectorAll('[data-del-g]').forEach(b => b.onclick = () => {
      const id = b.dataset.delG;
      if (!confirm('Hapus genre kustom ini? Drakor di dalamnya tetap aman dan bisa dipulihkan/dipindah.')) return;
      customGenres = customGenres.filter(g => g.id !== id);
      ls.set('dk_genres', customGenres);
      render(); draw(); toast('Genre dihapus');
    });
  };
  draw();
  gdlg.showModal();
}
$('#openGenreMgr').onclick = openGenreMgr;

// ===== Roulette =====
const rdlg = $('#rdlg');
let rlFilter = 'all', rlWinner = null, rlSpinning = false;
function openRoulette() {
  const renderRl = () => {
    const pool = allItems().filter(x =>
      rlFilter === 'all' ? true :
      rlFilter === 'film' ? isFilm(x.t) :
      rlFilter === 'fav' ? (meta[x.t] && (meta[x.t].fav || meta[x.t].r === 5)) :
      x.g === rlFilter
    );
    const items = pool.length ? pool : allItems();
    const preview = [...items].sort(() => Math.random() - .5).slice(0, 26);
    rdlg.innerHTML = `<div class="rl-wrap">
      <h3>🎲 Acak Drakor</h3>
      <p class="rl-sub">Bingung mau nonton apa? Putar reel-nya!</p>
      <div class="rl-filters">
        <button type="button" class="fchip${rlFilter === 'all' ? ' on' : ''}" data-rf="all">Semua</button>
        <button type="button" class="fchip${rlFilter === 'fav' ? ' on' : ''}" data-rf="fav">♥ Favorit</button>
        <button type="button" class="fchip${rlFilter === 'film' ? ' on' : ''}" data-rf="film">🎬 Film</button>
        ${allGenres().map(g => `<button type="button" class="fchip${rlFilter === g.id ? ' on' : ''}" data-rf="${esc(g.id)}">${g.e} ${esc(g.s)}</button>`).join('')}
      </div>
      <div class="rl-stage"><div class="rl-pointer"></div>
        <div class="rl-track" id="rlTrack">${preview.map(x => { const u = posterUrl(x.t); return `<div class="rl-item${u ? ' has' : ''}"${u ? ` style="--bg:url('${esc(u)}')"` : ''}><b>${esc(clean(x.t))}</b></div>`; }).join('')}</div>
      </div>
      <div class="rl-result" id="rlRes"><span>${items.length} judul siap diputar</span></div>
      <div class="rl-actions">
        <button type="button" class="btn p" id="rlGo">PUTAR!</button>
        <button type="button" class="btn c" id="rlOpen" hidden>Lihat Profil</button>
        <button type="button" class="btn g" id="rlClose">Tutup</button>
      </div>
    </div>`;
    rdlg.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { if (!rlSpinning) { rlFilter = b.dataset.rf; renderRl(); } });
    $('#rlClose').onclick = () => { if (!rlSpinning) rdlg.close(); };
    $('#rlOpen').onclick = () => { if (rlWinner) { rdlg.close(); openProfile(rlWinner.t, rlWinner.g); } };
    $('#rlGo').onclick = () => {
      if (rlSpinning || !items.length) return;
      rlSpinning = true; rlWinner = null; $('#rlOpen').hidden = true; $('#rlGo').disabled = true;
      $('#rlRes').innerHTML = '<span>Memutar pilihan...</span>';
      const winIdx = 26, reel = [];
      for (let i = 0; i < 34; i++) reel.push(items[Math.floor(Math.random() * items.length)]);
      const winner = reel[winIdx];
      const track = $('#rlTrack');
      track.style.transform = 'translateX(0px)';
      track.innerHTML = reel.map(x => { const u = posterUrl(x.t); return `<div class="rl-item${u ? ' has' : ''}"${u ? ` style="--bg:url('${esc(u)}')"` : ''}><b>${esc(clean(x.t))}</b></div>`; }).join('');
      const stageW = track.parentElement.clientWidth, cardW = 130;
      const endX = -(winIdx * cardW + 59 + 24 - stageW / 2);
      const t0 = performance.now(), dur = 2800; let lastTick = -1;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - p, 4);
        const curX = endX * ease;
        track.style.transform = `translateX(${curX.toFixed(1)}px)`;
        const idx = Math.floor((-curX + stageW / 2) / cardW);
        if (idx !== lastTick) { lastTick = idx; playTick(450 + p * 260, .03, .03); }
        if (p < 1) requestAnimationFrame(step);
        else {
          rlSpinning = false; rlWinner = winner; $('#rlGo').disabled = false; $('#rlOpen').hidden = false;
          $('#rlRes').innerHTML = `<b>${esc(clean(winner.t))}</b><span>${winner.ge} ${esc(winner.gn)}${isFilm(winner.t) ? ' · Film' : ''}</span>`;
          const rr = $('#rlRes').getBoundingClientRect();
          burst(rr.left + rr.width / 2, rr.top, ['#f5b942', '#ff4d6d', '#38bdf8', '#34d399'], 34);
          playTick(920, .12, .05);
        }
      };
      requestAnimationFrame(step);
    };
  };
  renderRl(); rdlg.showModal();
}
rdlg.addEventListener('click', e => { if (e.target === rdlg && !rlSpinning) rdlg.close(); });
$('#heroSpin').onclick = openRoulette;
$('#fabSpin').onclick = openRoulette;
$('#fabAdd').onclick = () => { document.getElementById('tambah').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#ft').focus(), 380); };

// ===== Command Palette (Ctrl+K) =====
const cdlg = $('#cdlg'); let cmdIdx = 0, cmdItems = [];
function openCmd() {
  cdlg.innerHTML = `<div class="cmd-top"><span>🔎</span><input id="cq" placeholder="Cari judul, pemeran, Hangul, atau aksi..." autocomplete="off"><button type="button" class="icon-btn" id="cClose">✕</button></div>
    <div class="cmd-list" id="clist"></div>
    <div class="cmd-foot"><span>↑↓ Pilih · Enter Buka</span><span>Esc Tutup</span></div>`;
  const drawCmd = () => {
    const q = norm($('#cq').value);
    const actions = [
      { icon: '＋', title: 'Tambah Drakor Baru', sub: 'Loncat ke form tambah lengkap ala AsianWiki', run: () => { cdlg.close(); document.getElementById('tambah').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#ft').focus(), 340); } },
      { icon: '🎲', title: 'Acak Drakor (Roulette)', sub: 'Biarkan reel memilihkan tontonanmu', run: () => { cdlg.close(); openRoulette(); } },
      { icon: '🗂️', title: 'Kelola Genre', sub: 'Tambah atau hapus genre kustom', run: () => { cdlg.close(); openGenreMgr(); } },
      { icon: '📋', title: 'Ganti Mode Tampilan', sub: `Saat ini: ${viewMode} (Lorong / Grid / Tabel)`, run: () => { viewMode = viewMode === 'carousel' ? 'grid' : viewMode === 'grid' ? 'table' : 'carousel'; ls.set('dk_view', viewMode); render(); cdlg.close(); } }
    ];
    const matches = allItems().filter(x => !q || matchItem(x, q)).slice(0, q ? 20 : 8).map(x => ({
      title: clean(x.t),
      sub: `${x.ge} ${x.gs}${getYear(x.t) ? ' · ' + getYear(x.t) : ''}${meta[x.t]?.r ? ' · ' + '★'.repeat(meta[x.t].r) : ''}`,
      img: posterUrl(x.t), icon: x.ge,
      run: () => { cdlg.close(); openProfile(x.t, x.g); }
    }));
    cmdItems = q ? matches : [...actions, ...matches];
    cmdIdx = 0;
    $('#clist').innerHTML = cmdItems.length ? cmdItems.map((it, i) => `<button type="button" class="cmd-it${i === 0 ? ' sel' : ''}" data-i="${i}">
      <div class="cmd-th"${it.img ? ` style="background-image:url('${esc(it.img)}')"` : ''}>${it.img ? '' : it.icon}</div>
      <span><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></span>
    </button>`).join('') : `<div style="padding:20px;text-align:center;color:var(--mist)">Tidak ketemu. Coba kata kunci lain!</div>`;
  };
  const updSel = () => $$('#clist .cmd-it').forEach((el, i) => { el.classList.toggle('sel', i === cmdIdx); if (i === cmdIdx) el.scrollIntoView({ block: 'nearest' }); });
  $('#cq').oninput = drawCmd;
  $('#cq').onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdIdx = (cmdIdx + 1) % Math.max(1, cmdItems.length); updSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIdx = (cmdIdx - 1 + cmdItems.length) % Math.max(1, cmdItems.length); updSel(); }
    else if (e.key === 'Enter' && cmdItems[cmdIdx]) { e.preventDefault(); cmdItems[cmdIdx].run(); }
  };
  $('#clist').onclick = e => { const b = e.target.closest('.cmd-it'); if (b && cmdItems[+b.dataset.i]) cmdItems[+b.dataset.i].run(); };
  $('#cClose').onclick = () => cdlg.close();
  cdlg.showModal(); drawCmd(); $('#cq').focus();
}
cdlg.addEventListener('click', e => { if (e.target === cdlg) cdlg.close(); });
$('#openCmd').onclick = openCmd;
$('#fabSearch').onclick = openCmd;

// Global keyboard shortcuts
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!cdlg.open) openCmd(); else cdlg.close(); }
  if (!dlg.open || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (e.key === 'ArrowLeft') $('#pv')?.click();
  else if (e.key === 'ArrowRight') $('#nx')?.click();
});

// ===== Local-First Backup (Export / Copy / Import / Restore / Reset) =====
const buildBackup = () => JSON.stringify({ v: 2, exportedAt: new Date().toISOString(), extra, hidden, meta, customGenres }, null, 2);

$('#exp').onclick = () => {
  const b = new Blob([buildBackup()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b);
  a.download = 'drakor-ferdy-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Backup JSON berhasil diunduh!');
};
$('#copyJson').onclick = async () => {
  try { await navigator.clipboard.writeText(buildBackup()); toast('JSON disalin ke clipboard!'); }
  catch { toast('Gagal menyalin JSON'); }
};
$('#imp').onclick = () => $('#impf').click();
$('#impf').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || !Array.isArray(d.extra) || !Array.isArray(d.hidden) || typeof d.meta !== 'object') throw 0;
    if (!confirm('Data di perangkat ini akan diganti dengan isi file backup. Lanjut?')) return;
    if (Array.isArray(d.customGenres)) customGenres = d.customGenres;
    const validIds = new Set(allGenres().map(g => g.id));
    extra = d.extra.filter(x => x && typeof x.t === 'string' && validIds.has(x.g));
    hidden = d.hidden.filter(x => typeof x === 'string');
    meta = d.meta;
    ls.set('dk_genres', customGenres);
    ls.set('dk_extra', extra);
    ls.set('dk_hidden', hidden);
    ls.set('dk_meta', meta);
    render(); toast('Data berhasil diimpor!');
  } catch { toast('File backup tidak valid'); }
};
$('#pulih').onclick = () => {
  hidden = []; ls.set('dk_hidden', hidden);
  render(); toast('Semua drakor terhapus sudah dipulihkan!');
};
$('#resetAll').onclick = () => {
  if (!confirm('Reset semua perubahan lokal kembali ke daftar bawaan (termasuk Vincenzo)?')) return;
  localStorage.removeItem('dk_extra');
  localStorage.removeItem('dk_hidden');
  localStorage.removeItem('dk_meta');
  localStorage.removeItem('dk_genres');
  extra = []; hidden = []; meta = {}; customGenres = [];
  render(); toast('Direset ke daftar bawaan!');
};

// ===== Init =====
render();
setTimeout(prefetchAll, 900);
