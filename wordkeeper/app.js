// WordKeeper. Notes stay in this phone's own storage; nothing is sent anywhere.
// Kept to plain JavaScript that iPhones from about iOS 11 can run.
(function () {
'use strict';
var KEY = 'wordkeeper.v1';
var LETTER = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
var DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
var COLOR = ['#ffe24d', '#ff9cc8', '#a5e06a', '#84cdff', '#ffb055', '#cdb2ff', '#ffffff'];
var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// each symbol: its name, why it fits the month, why it fits the Bible, and the verse (World English Bible, public domain)
var WHY = [
  ['Sunrise', 'January starts the year, the way sunrise starts the day.', 'God’s mercies start fresh with each new day.', 'His compassion doesn’t fail. They are new every morning. Great is your faithfulness.', 'Lamentations 3:22-23'],
  ['Heart', 'Valentine’s Day, the day of hearts, is February 14.', 'God loved us before we loved him.', 'We love him, because he first loved us.', '1 John 4:19'],
  ['Sprout', 'Spring begins in the US in March, and the rains have turned Zambia green.', 'God brings up new life in us.', 'Behold, I will do a new thing. It springs out now. Don’t you know it?', 'Isaiah 43:19'],
  ['Cross', 'Easter usually comes in April.', 'Jesus died for us and rose again.', 'Christ died for our sins according to the Scriptures, … he was buried, … he was raised on the third day.', '1 Corinthians 15:3-4'],
  ['Flower', 'Spring flowers bloom across the US in May.', 'Flowers are soon gone, but God’s word stays.', 'The grass withers, the flower fades; but the word of our God stands forever.', 'Isaiah 40:8'],
  ['Fish', 'June 29 is the feast day of Peter, the fisherman Jesus called.', 'Jesus asked fishermen to bring people to him.', 'Come after me, and I will make you fishers for men.', 'Matthew 4:19'],
  ['Flame', 'July is cold in Zambia, a time to sit by the fire. In the US, fireworks light up July 4.', 'The Holy Spirit came with tongues like fire.', 'Tongues like fire appeared and were distributed to them, … They were all filled with the Holy Spirit.', 'Acts 2:3-4'],
  ['Wheat', 'August 1 is Lammas, an old church day for blessing bread made from the first wheat.', 'People are ready to hear, and workers are needed.', 'The harvest indeed is plentiful, but the laborers are few.', 'Matthew 9:37'],
  ['Book', 'Schools in Zambia open a new term in September, and many in the US start their year.', 'God’s word is the light we learn by.', 'Your word is a lamp to my feet, and a light for my path.', 'Psalm 119:105'],
  ['Grapes', 'Grapes are still being picked in the US in October.', 'We bear fruit by staying with Jesus, the vine.', 'I am the vine. You are the branches. He who remains in me and I in him bears much fruit.', 'John 15:5'],
  ['Rain', 'The rains usually begin in Zambia in November.', 'God’s word does its work, like rain on the ground.', 'So is my word that goes out of my mouth: it will not return to me void.', 'Isaiah 55:10-11'],
  ['Star', 'Christmas, when we remember Jesus’ birth, is December 25.', 'A star led the wise men to Jesus.', 'When they saw the star, they rejoiced with exceedingly great joy.', 'Matthew 2:10']
];
var P = function (d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; };
var C = function (x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>'; };
var L = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
var SYMBOL = [
  P('M10 25a10 10 0 0 1 20 0z', '#ff8a1f') + L('M7 28h26M20 11V8M10.500 15l-2-2.500M29.500 15l2-2.500', '#e06a00', 2.600),
  P('M20 32C8 24 7 18 8.500 14.500 11 9 18 10 20 15c2-5 9-6 11.500-.5C33 18 32 24 20 32z', '#e0244f'),
  L('M20 32V19', '#2f8f2f', 3) + P('M20 21C10 21 8 15 8 10c8 0 12 4 12 11zM20 18c0-6 4-10 12-10 0 7-4 11-12 10z', '#46b63c'),
  P('M17.500 7h5v8H30v5h-7.500v13h-5V20H10v-5h7.500z', '#8a4b22'),
  C(20, 12, 5, '#f0509a') + C(27.600, 17.500, 5, '#f0509a') + C(24.700, 26.500, 5, '#f0509a') + C(15.300, 26.500, 5, '#f0509a') + C(12.400, 17.500, 5, '#f0509a') + C(20, 20, 4.500, '#ffd23e'),
  P('M7 20c4-8 14-9 20-2l6-5v14l-6-5c-6 7-16 6-20-2z', '#0f9c9c') + C(13, 18.500, 1.600, '#fff'),
  P('M20 6c2 6 10 9 10 17a10 10 0 0 1-20 0c0-5 3-7 4-11 2 1 3 3 3 5 3-3 4-7 3-11z', '#f0471c') + P('M20 20c1 4 5 5 5 8a5 5 0 0 1-10 0c0-3 4-4 5-8z', '#ffc52e'),
  L('M20 34V10', '#a87408', 2.500) + P('M20 5c3 3 3 6 0 9-3-3-3-6 0-9zM20 19c0-5 3-7 8-7 0 5-3 7-8 7zM20 19c0-5-3-7-8-7 0 5 3 7 8 7zM20 27c0-5 3-7 8-7 0 5-3 7-8 7zM20 27c0-5-3-7-8-7 0 5 3 7 8 7z', '#d99a12'),
  P('M20 12c-4-3-8-3-13-2v18c5-1 9-1 13 2 4-3 8-3 13-2V10c-5-1-9-1-13 2z', '#2f49c4') + L('M20 13v16', '#fff', 1.800),
  C(13, 17, 4.300, '#7a35b5') + C(20, 17, 4.300, '#8d46cb') + C(27, 17, 4.300, '#7a35b5') + C(16.500, 23.500, 4.300, '#8d46cb') + C(23.500, 23.500, 4.300, '#7a35b5') + C(20, 30, 4.300, '#8d46cb') + L('M20 13c0-3 1-5 4-6', '#3b8f35', 2.600),
  P('M20 6c6 9 10 13 10 18a10 10 0 0 1-20 0c0-5 4-9 10-18z', '#1f7fe0') + L('M15 24a5 5 0 0 0 4 5', '#fff', 2),
  P('M20 5l4.400 10 10.600 1-8 7.200L29.400 34 20 28.300 10.600 34 13 23.200 5 16l10.600-1z', '#f2b100')
].map(function (s) {
  // the same shapes in dark ink underneath make an outline, so each symbol shows on any note color
  var ink = s.replace(/fill="none" stroke="[^"]+" stroke-width="([\d.]+)"/g, function (m, w) { return 'fill="none" stroke="#1d1b2e" stroke-width="' + (+w + 3) + '"'; })
    .replace(/fill="#[^"]+"/g, 'fill="#1d1b2e" stroke="#1d1b2e" stroke-width="3" stroke-linejoin="round"');
  return '<svg viewBox="2 2 36 36" aria-hidden="true">' + ink + s + '</svg>';
});

// ---- days, as "2026-12-29" in the phone's own time zone
function two(n) { return (n < 10 ? '0' : '') + n; }
function ymd(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
function date(s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2], 12); }
function plus(s, n) { var d = date(s); d.setDate(d.getDate() + n); return ymd(d); }
function wd(s) { return (date(s).getDay() + 6) % 7; }
function today() { return ymd(new Date()); }
function short(s) { var d = date(s); return MONTH[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
function long(s) { return DAY[wd(s)] + ', ' + short(s); }

// ---- storage. made[day] is how many notes were ever made that day.
function blank() { return { notes: [], gone: [], made: {}, view: 'w' }; }
function goodDay(s) { return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && ymd(date(s)) === s; }
// What a word can be marked as, each part optional: tx '+' or '-' (money in or out), kind (an event, a to-do or a
// time log), on (its date) and time. Without tx and kind it is a regular word, and on and time are not kept.
var KINDS = { event: 'Event', todo: 'To-Do', log: 'Time Log' }, KEEP = 30 * 864e5;
function goodTime(t) { return typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t); }
function tidy(n) {
  if (!n || typeof n.text !== 'string' || !goodDay(n.day) || !goodDay(n.due) || !(n.n > 0)) return null;
  var w = { id: String(n.id), text: n.text, day: n.day, due: n.due, n: Math.floor(n.n) };
  if (n.tx === '+' || n.tx === '-') w.tx = n.tx;
  if (KINDS.hasOwnProperty(n.kind)) w.kind = n.kind;
  if (w.tx || w.kind) { w.on = goodDay(n.on) ? n.on : w.due; if (goodTime(n.time)) w.time = n.time; }
  return w;
}
function clean(o) {
  var r = blank(), seen = {};
  if (!o || !Array.isArray(o.notes)) return null;
  // gone holds three folders. Established words have done, transferred ones done and over; both stay until they are cleared.
  // wiped: an established word that was cleared. Its text is gone, and the rest stays so that the tally still counts it.
  // Unspoken (deleted) ones have neither and go after 30 days.
  // cut is when a word went there. An established word wins over the same word in an older save, which would bring it back.
  r.gone = [];
  function shelve(done) {
    (Array.isArray(o.gone) ? o.gone : []).forEach(function (n) {
      var w = tidy(n);
      if (!w || seen[w.id] || !!n.done !== done || !(n.cut > (done ? 0 : Date.now() - KEEP))) return;
      seen[w.id] = 1; w.cut = n.cut; if (done) { w.done = 1; if (n.over) w.over = 1; if (n.wiped) w.wiped = 1; }
      r.gone.push(w);
    });
  }
  shelve(true);
  o.notes.forEach(function (n) { var w = tidy(n); if (w && !seen[w.id]) { seen[w.id] = 1; r.notes.push(w); } });
  shelve(false);
  Object.keys(o.made || {}).forEach(function (k) { if (goodDay(k) && o.made[k] > 0) r.made[k] = Math.floor(o.made[k]); });
  r.notes.forEach(function (n) { r.made[n.day] = Math.max(r.made[n.day] || 0, n.n); });
  r.view = o.view === 'm' ? 'm' : 'w'; if (o.sorted) r.sorted = 1;
  return r;
}
// The save code every app of the ministry can share. Copy this block into an app (plain JavaScript, works from about iOS 11).
// A code is one line:  CIM1.<app>.<base64 of the app's JSON>.<8 check digits>
// The Carrier Inspiration Ministries app (/app/) keeps codes from any app that uses it. It was first named Storehouse, and is still called so below. SpelldaSpeech also has its own older code, SDS1...
var SaveCode = {
  sum: function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); },
  pack: function (app, data) { var b = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/=+$/, ''); return 'CIM1.' + app + '.' + b + '.' + SaveCode.sum(app + b); },
  // Finds this app's code in any text, also between other apps' codes or split over lines. Gives its data, or null.
  find: function (app, text) {
    var tries = [text, text.replace(/\s+/g, '')];
    for (var t = 0; t < 2; t++) {
      var re = new RegExp('CIM1\\.' + app + '\\.([A-Za-z0-9+/]+)\\.([0-9a-f]{8})', 'g'), m, got = null;
      while ((m = re.exec(tries[t]))) if (SaveCode.sum(app + m[1]) === m[2]) { try { got = JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) {} }
      if (got) return got;
    }
    return null;
  },
  // True when this app was opened from inside Storehouse on an iPhone, which then holds this app's storage too.
  housed: function () { try { return sessionStorage.getItem('cim.house') === '1'; } catch (e) { return false; } },
  // True when Storehouse can read this app's storage: opened inside it, or not on an Apple device that keeps installed apps apart.
  // False for an iPhone app with its own picture: a link to Storehouse would open another copy there, so copy the code instead.
  inside: function () {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var dock = /Mac/.test(navigator.platform) && !/Chrome|Firefox/.test(navigator.userAgent) && window.matchMedia && matchMedia('(display-mode: standalone)').matches; // Safari's apps in the Mac Dock
    return SaveCode.housed() || !(ios || dock);
  },
  // Files a save in Storehouse's own data H, newest first. A save made by itself takes the place of the same day's last one,
  // but the day's fullest save stays too. Kept: the last 14 days that have a save, up to 30 saves and about 400,000 letters an app.
  file: function (H, id, code, n, self) {
    var now = Date.now(), day = function (t) { return new Date(t).toDateString(); }, a = (H.apps[id] || []).slice(), days = {}, many = 0, size = 0, best = null;
    H.last = H.last || {}; H.last[id] = now;
    if (self && a[0] && a[0].code === code) return;
    a = a.filter(function (y) { return y.code !== code; });
    if (self) {
      a.forEach(function (y) { if (y.self && day(y.at) === day(now) && y.n > n && (!best || y.n > best.n)) best = y; });
      a = a.filter(function (y) { return y === best || !(y.self && day(y.at) === day(now)); });
    }
    var x = { code: code, at: now, n: n }; if (self) x.self = 1; a.unshift(x);
    H.apps[id] = a.filter(function (y, i) {
      if (!days[day(y.at)]) { days[day(y.at)] = 1; many++; }
      size += y.code.length;
      return i === 0 || (many <= 14 && i < 30 && size < 400000);
    });
  },
  // Auto-saving: call it when the app opens, a moment after each change, and when the page is hidden.
  // data: the same as in the app's code. n: how much is in it; 0 is never saved. Does nothing where Storehouse can't be reached.
  auto: function (app, data, n) {
    if (!(n > 0) || !SaveCode.inside()) return false;
    try {
      if (localStorage.getItem('cim.put.' + app) !== null) return false; // a code is waiting to be joined first
      var H = JSON.parse(localStorage.getItem('storehouse.v1') || '{}'); H.apps = H.apps || {};
      SaveCode.file(H, app, SaveCode.pack(app, data), n, true);
      localStorage.setItem('storehouse.v1', JSON.stringify(H)); return true;
    } catch (e) { return false; }
  },
  // Goes to Storehouse, which then stores this app by itself.
  go: function (app) { location.href = '../app/#saved=' + app; },
  // Call straight from a tap. yes() when copied, no() when the phone refused.
  copy: function (text, yes, no) {
    var a = document.createElement('textarea'), ok = false;
    a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(a); a.select(); a.setSelectionRange(0, text.length);
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(a);
    if (ok) return yes();
    if (!navigator.clipboard || !navigator.clipboard.writeText) return no();
    navigator.clipboard.writeText(text).then(yes, no);
  },
  // Call straight from a tap. An iPhone then shows a small "Paste" bubble. no() when it can't be read: show a box to paste into.
  paste: function (yes, no) {
    if (!navigator.clipboard || !navigator.clipboard.readText) return no();
    navigator.clipboard.readText().then(yes, no);
  }
};

var broken = false;
function load() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { broken = true; }
  if (!raw) return blank();
  var r = null;
  try { r = clean(JSON.parse(raw)); } catch (e) {}
  if (!r) { try { localStorage.setItem(KEY + '.unreadable', raw); } catch (e) {} }
  return r || blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); clearTimeout(soon); soon = setTimeout(autosave, 1000); return true; }
  catch (e) { toast('This phone did not save that. Turn off Private Browsing, or free some space.'); return false; }
}
// Files the notes in Storehouse by itself, where the two share this phone's storage. It reads what is
// stored, not S, so a note still being written is left out and the code matches Storehouse's own.
var soon;
function parts(o) { // what a save holds: the CIM App makes the same from this storage (wrap in app/app.js)
  var d = { wordkeeper: 1, notes: o.notes, made: o.made }, g = (o.gone || []).filter(function (n) { return n.done; });
  if (g.length) d.gone = g;
  return d;
}
function autosave() {
  clearTimeout(soon);
  try {
    var o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.notes) { var d = parts(o); SaveCode.auto('wordkeeper', d, o.notes.length + (d.gone || []).length); }
  } catch (e) {}
}
var S = load(), anchor = today(), lastDay = anchor;

// ---- small helpers
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function sym(m) { var s = el('span', 'sym'); s.innerHTML = SYMBOL[m]; s.setAttribute('role', 'img'); s.setAttribute('aria-label', MONTH[m]); return s; }
function order(a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : a.n - b.n; }
function open(d) { return S.notes.filter(function (n) { return n.due <= d; }).sort(order); }
function onDay(d) { return S.notes.filter(function (n) { return n.due === d; }).sort(order); }
function find(id, list) { return (list || S.notes).filter(function (n) { return n.id === id; })[0]; }
function ids(list) { return list.map(function (n) { return n.id; }); }
function many(c) { return c + (c === 1 ? ' word' : ' words'); }
function remove(which, done, over) { // to Unspoken words, with done to Established words, with over too to Transferred words
  which.forEach(function (id) {
    var n = find(id); if (!n) return;
    S.notes.splice(S.notes.indexOf(n), 1);
    var g = tidy(n); g.cut = Date.now(); if (done) g.done = 1; if (over) g.over = 1; S.gone.push(g);
  });
  save();
}
function restore(which) {
  which.forEach(function (id) {
    var g = find(id, S.gone); if (!g) return;
    S.gone.splice(S.gone.indexOf(g), 1); if (!find(id)) S.notes.push(tidy(g));
  });
  save();
}
// What is still ahead moves with its word; what already happened keeps its own date. Gives back a way to undo it.
function move(which, d) {
  var was = [];
  which.forEach(function (id) {
    var n = find(id); if (!n) return;
    was.push([id, n.due, n.on]);
    if (n.on && (n.kind === 'event' || n.kind === 'todo' || n.on > today())) n.on = d;
    n.due = d;
  });
  save();
  return function () { was.forEach(function (w) { var n = find(w[0]); if (!n) return; n.due = w[1]; if (w[2]) n.on = w[2]; }); save(); };
}
var timer;
function toast(text, undo) {
  var t = $('toast'); t.textContent = ''; t.appendChild(el('span', '', text));
  if (undo) t.appendChild(btn('', 'Undo', function () { hush(); undo(); }));
  t.className = 'on'; clearTimeout(timer); timer = setTimeout(hush, undo ? 7000 : Math.max(5000, text.length * 75));
}
function hush() { clearTimeout(timer); $('toast').className = ''; }

// date top left, month symbol top right, day letter bottom left, number bottom right
function note(n, tag, big, words) {
  var c = el(tag, 'note' + (big ? ' big' : '')), a = el('div', 'row'), b = el('div', 'row');
  c.style.background = COLOR[wd(n.day)];
  var when = el('span', 'when', short(n.day)); when.appendChild(el('span', 'year', ', ' + n.day.slice(0, 4)));
  a.appendChild(when);
  var mo = date(n.day).getMonth(), k = btn('symbtn', null, function (e) { e.stopPropagation(); monthKey(mo); });
  k.setAttribute('aria-label', MONTH[mo] + '. What the symbols mean'); k.appendChild(sym(mo)); a.appendChild(k);
  b.appendChild(el('span', '', LETTER[wd(n.day)]));
  b.appendChild(el('span', 'num', n.n + ' of ' + Math.max(n.n, S.made[n.day] || 0)));
  if (!words) { words = el('div', 'words'); stamp(words, n); words.appendChild(document.createTextNode(n.text)); }
  c.appendChild(a); c.appendChild(words); c.appendChild(b);
  return c;
}
// How a marked word looks: money gets its sign, an event, a to-do and a time log each their own look.
var GLYPH = {
  event: '<svg viewBox="0 0 24 24"><path d="M3 6h18v15H3zM3 11h18M8 3v5M16 3v5"/></svg>',
  todo: '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>',
  log: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l4 2.5"/></svg>'
};
function glyph(kind) { var g = el('span', 'glyph'); g.innerHTML = GLYPH[kind]; g.setAttribute('role', 'img'); g.setAttribute('aria-label', KINDS[kind]); return g; }
function stamp(w, n) {
  if (n.kind) { w.className += ' is-' + n.kind; w.appendChild(glyph(n.kind)); }
  if (n.tx) w.appendChild(el('b', 'sign', n.tx === '+' ? '+ ' : '\u2212 '));
}
function slot(n, tap) {
  var s = el('div', 'slot'), q = el('div', 'sq'), c = note(n, 'div');
  // Not a <button>: older iPhones shrink the rows inside one, which pushed the number to the left.
  c.setAttribute('role', 'button'); c.tabIndex = 0; c.onclick = function () {
    if (held) { held = false; return; } // the finger lifting after a long hold
    if (picked) choose(n.id); else tap();
  };
  hold(c, function () { held = true; choose(n.id); }); s.setAttribute('data-id', n.id);
  c.onkeydown = function (e) { if (e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.onclick(); } };
  q.appendChild(c); s.appendChild(q); return s;
}

// ---- holding a word down picks it; then a tap picks more
var picked = null, held = false;
function hold(c, go) {
  var t, x, y, touch = 0;
  function off() { clearTimeout(t); }
  function on(a, b) { held = false; off(); x = a; y = b; t = setTimeout(go, 480); }
  function far(a, b) { if (Math.abs(a - x) + Math.abs(b - y) > 10) off(); }
  c.addEventListener('touchstart', function (e) { touch = Date.now(); if (e.touches.length === 1) on(e.touches[0].clientX, e.touches[0].clientY); else off(); }, { passive: true });
  c.addEventListener('touchmove', function (e) { far(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  c.addEventListener('touchend', function () { touch = Date.now(); off(); }); c.addEventListener('touchcancel', off);
  c.addEventListener('mousedown', function (e) { if (e.button === 0 && Date.now() - touch > 1000) on(e.clientX, e.clientY); });
  c.addEventListener('mousemove', function (e) { far(e.clientX, e.clientY); });
  c.addEventListener('mouseup', off); c.addEventListener('mouseleave', off);
  c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
function choose(id) {
  hush(); picked = picked || {};
  if (picked[id]) delete picked[id]; else picked[id] = 1;
  if (!Object.keys(picked).length) picked = null;
  marks();
}
function marks() {
  var b = $('sel'), list = picked ? Object.keys(picked) : [];
  [].forEach.call(document.querySelectorAll('.slot[data-id]'), function (x) { x.classList[picked && picked[x.getAttribute('data-id')] ? 'add' : 'remove']('picked'); });
  b.className = picked ? 'on' : '';
  b.textContent = ''; if (!picked) return;
  b.appendChild(el('b', '', list.length + ' chosen'));
  if (shelf) {
    b.appendChild(btn('btn', 'Restore', function () { bring(list, here); }));
    b.appendChild(btn('btn yellow', 'Move', function () { moveMenu(list, shelf, here); }));
    b.appendChild(btn('btn red', 'Delete', function () { discard(list, here); }));
    b.appendChild(btn('btn', 'Cancel', unpick)); return;
  }
  b.appendChild(btn('btn green', 'Establish', function () {
    var go = here; unpick(); remove(list, true); go();
    toast(many(list.length) + ' moved to Established words', function () { restore(list); go(); });
  }));
  b.appendChild(btn('btn blue', 'Move', function () {
    var go = here;
    pick(null, function (d) { var undo = move(list, d); go(); toast(many(list.length) + ' moved to ' + long(d), function () { undo(); go(); }); }, go);
  }));
  b.appendChild(btn('btn red', 'Delete', function () {
    var go = here; unpick(); remove(list); go();
    toast(many(list.length) + ' moved to Unspoken words', function () { restore(list); go(); });
  }));
  b.appendChild(btn('btn', 'Cancel', unpick));
}
function unpick() { picked = null; marks(); }
var shelf = ''; // the folder that is open: a name in FOLDERS, or none
var here = null; // shows again the view that the words were picked in

// "Are you sure?", on top of whatever is open
function sure(text, yes, go) {
  var s = $('pop'), box = el('div', 'box ask');
  function shut() { s.textContent = ''; s.className = ''; renew(); }
  s.setAttribute('aria-label', 'Are you sure?');
  box.appendChild(el('h2', '', 'Are you sure?')); box.appendChild(el('p', '', text));
  var no = btn('btn', 'No, go back', shut);
  box.appendChild(btn('btn red', yes, function () { shut(); go(); })); box.appendChild(no);
  s.textContent = ''; s.appendChild(box); s.className = 'on';
  s.onclick = function (e) { if (e.target === s) shut(); };
  s.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Escape') shut(); };
  no.focus();
}

// the month key, on top of whatever is open, so a note being written is not lost
function months(now) { // all twelve, each with both reasons
  var k = el('div', 'months');
  MONTH.forEach(function (m, i) {
    var x = el('div', 'month' + (i === now ? ' this' : '')), t = el('div', 'text');
    function line(a, b) { var p = el('p'); p.appendChild(el('strong', '', a + ' ')); p.appendChild(document.createTextNode(b)); t.appendChild(p); }
    t.appendChild(el('h3', '', m + ': ' + WHY[i][0].toLowerCase()));
    line('Why ' + m + '?', WHY[i][1]); line('In the Bible:', WHY[i][2]);
    t.appendChild(el('q', '', WHY[i][3])); t.appendChild(el('small', '', WHY[i][4]));
    x.appendChild(sym(i)); x.appendChild(t); k.appendChild(x);
  });
  return k;
}
function monthKey(m) {
  var s = $('pop'), box = el('div', 'box'), list = months(m), from = document.activeElement;
  function shut() { s.textContent = ''; s.className = ''; renew(); if (from && from.focus && document.contains(from) && from.tagName !== 'TEXTAREA') from.focus(); }
  s.setAttribute('aria-label', 'Month symbols');
  list.insertBefore(el('p', 'tip', 'The symbol on a word shows the month it was made.'), list.firstChild);
  box.appendChild(list);
  var ok = btn('btn yellow', 'Close', shut); box.appendChild(ok);
  s.textContent = ''; s.appendChild(box); s.className = 'on';
  s.onclick = function (e) { if (e.target === s) shut(); };
  s.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Escape') shut(); };
  ok.focus(); list.scrollTop = list.querySelector('.this').offsetTop - 8;
}

// ---- save code, kept in the CIM App (/app/), whose saving part is called Storehouse in this code
var PUT = 'cim.put.wordkeeper'; // on Android, Storehouse leaves a code here for WordKeeper to pick up
function readCode(text) { // a save code, or the plain copy that the first version made
  var r = clean(SaveCode.find('wordkeeper', text));
  if (!r) { try { r = clean(JSON.parse(text)); } catch (e) {} }
  return r;
}
function join(r) { // adds what is missing, and never changes or removes a note
  var before = JSON.stringify(S), have = {}, count = 0;
  S.notes.forEach(function (n) { have[n.id] = 1; });
  S.gone.forEach(function (n) { if (n.done) have[n.id] = 1; });
  r.notes.forEach(function (n) { if (!have[n.id]) { S.notes.push(n); count++; } });
  S.gone = S.gone.filter(function (n) { return !find(n.id); });
  r.gone.forEach(function (n) { if (n.done && !find(n.id) && !find(n.id, S.gone)) { S.gone.push(n); count++; } });
  Object.keys(r.made).forEach(function (d) { S.made[d] = Math.max(S.made[d] || 0, r.made[d]); });
  if (!save()) { S = JSON.parse(before); return false; }
  toast(count ? many(count) + (count === 1 ? ' is' : ' are') + ' back.' : 'Your words are already here.');
  return true;
}
function intake() {
  var text = null;
  try { text = localStorage.getItem(PUT); } catch (e) {}
  if (!text) return;
  var r = readCode(text);
  if (r && !join(r)) return; // not saved: leave the code for the next try
  if (!r) toast('The code from the CIM App could not be read.');
  try { localStorage.removeItem(PUT); } catch (e) {}
}
function keepCode() {
  if (!S.notes.length && !parts(S).gone) { toast('There are no words to save yet.'); return; }
  // where Storehouse shares this storage it reads the notes itself; anywhere else the code has to be copied
  if (SaveCode.inside('wordkeeper')) { if (save()) SaveCode.go('wordkeeper'); return; }
  var c = SaveCode.pack('wordkeeper', parts(S));
  SaveCode.copy(c, function () { toast('Copied. To finish saving, open the CIM App (the tree picture) and tap Restore progress.'); }, function () {
    help(); var b = $('paste'); b.value = c; b.scrollIntoView(); b.focus(); b.setSelectionRange(0, c.length);
    toast('Hold the text in the box and tap Copy.');
  });
}
function putBack() {
  var b = $('paste');
  function use(text) {
    var r = readCode(text);
    if (!r) { toast('No WordKeeper code found. Copy it in the CIM App first.'); return; }
    if (!join(r)) return;
    if (b) b.value = '';
    if (!$('layer').firstChild) draw();
  }
  if (b && b.value.trim()) { use(b.value); return; }
  SaveCode.paste(use, function () {
    if (!$('paste')) help();
    $('paste').scrollIntoView(); $('paste').focus(); toast('Paste your code in the box, then tap Restore my progress.');
  });
}

// ---- main screen
// Large for 1 to 3 notes, medium up to 6, small up to 12, and past 12 the board scrolls.
// Each is as big as the screen allows, so three across are smaller than two.
function fit(count) {
  var b = $('board'), hold = count <= 2 ? 2 : count === 3 ? 3 : count <= 6 ? 6 : 12, size = 0, cols = 1;
  b.style.paddingLeft = b.style.paddingRight = '';
  if (!count) return;
  var W = b.clientWidth - 12, H = b.clientHeight - 7;
  for (var c = 1; c <= hold; c++) {
    var z = Math.floor(Math.min(W / c, H / Math.ceil(hold / c)));
    if (z > size) { size = z; cols = c; }
  }
  if (count === 1) cols = 1;
  b.style.paddingLeft = b.style.paddingRight = Math.floor((b.clientWidth - cols * size) / 2) + 'px';
  b.className = (size < 80 ? 'little tiny' : size < 112 ? 'little' : '') + (count <= 3 ? ' few' : '');
  function px(part, low, high) { return Math.max(low, Math.min(high, size * part)).toFixed(1) + 'px'; }
  [].forEach.call(b.querySelectorAll('.slot'), function (x) {
    x.style.width = size + 'px'; x.style.padding = (size < 100 ? 2 : 5) + 'px';
    var n = x.querySelector('.note'), m = x.querySelector('.sym');
    n.style.padding = px(.04, 2, 8) + ' ' + px(.05, 3, 9);
    n.querySelector('.words').style.fontSize = px(.135, 10.5, 25);
    [].forEach.call(n.querySelectorAll('.row'), function (y) { y.style.fontSize = px(.088, 8, 14); });
    m.style.width = m.style.height = px(.17, 13, 30);
  });
  // whole lines only, so no half line sits on top of the day letters
  var w = b.querySelector('.words'), line = parseFloat(w.style.fontSize) * 1.1, room = Math.floor((w.clientHeight - 1) / line) * line;
  [].forEach.call(b.querySelectorAll('.words'), function (x) { x.style.lineHeight = line + 'px'; x.style.padding = '1px 0 0'; x.style.maxHeight = room + 1 + 'px'; });
}
function draw() {
  intake(); arrivals();
  var t = today(), list = open(t), board = $('board');
  $('today').textContent = long(t);
  board.textContent = '';
  if (!list.length) board.appendChild(el('div', 'empty', S.made[t] ? 'Every word is reviewed. Add another when something comes up.' : 'What did you say you would do today? Tap Add word and write it down.'));
  // only in an app that has never held a note, such as one just installed again
  if (!S.notes.length && !Object.keys(S.made).length) board.appendChild(btn('back', 'Had words before? Restore my progress', putBack));
  list.forEach(function (n) { board.appendChild(slot(n, function () { look(n); })); });
  fit(list.length);
  $('review').textContent = list.length ? 'Review (' + list.length + ')' : 'Review';
  $('help').textContent = 'Menu';
  calendar(); here = close; shelf = ''; marks();
}
function tiny() { return window.innerHeight <= 600; }
function minis(d, max, bare, skip) { // bare: past max, only the count fits. skip: a note to leave out
  var m = el('div', 'minis'), l = onDay(d).filter(function (n) { return n !== skip; }), show = l.length > max ? (bare ? 0 : max - 1) : l.length;
  l.slice(0, show).forEach(function (n) { var i = el('i', 'mini'); i.style.background = COLOR[wd(n.day)]; m.appendChild(i); });
  if (l.length > show) m.appendChild(el('span', '', (show ? '+' : '') + (l.length - show) + (typeof bare === 'string' ? bare : '')));
  return m;
}
function heads() {
  var h = el('div', 'heads');
  LETTER.forEach(function (x, i) { var s = el('span', '', x); s.style.background = COLOR[i]; h.appendChild(s); });
  return h;
}
function monthStart(d) { return d.slice(0, 8) + '01'; }
function shiftMonth(d, by) { var x = date(monthStart(d)); x.setMonth(x.getMonth() + by); return ymd(x); }
function grid(first, fill) {
  var rows = [], d = plus(first, -wd(first)), end = shiftMonth(first, 1);
  while (d < end) {
    var r = el('div', 'week');
    for (var i = 0; i < 7; i++) { r.appendChild(fill(d, d.slice(0, 7) === first.slice(0, 7))); d = plus(d, 1); }
    rows.push(r);
  }
  return rows;
}
function cell(d, inside, max) {
  var n = onDay(d).length, b = btn('day' + (inside ? '' : ' out') + (d === today() ? ' now' : ''), null, function () { dayScreen(d); });
  b.setAttribute('aria-label', long(d) + ', ' + n + (n === 1 ? ' word' : ' words'));
  b.appendChild(el('span', '', date(d).getDate())); b.appendChild(minis(d, max, tiny() && S.view === 'm'));
  return b;
}
function calendar() {
  var m = S.view === 'm', c = $('cal'), r = $('range'), t = today(), away, small = window.innerHeight < 720;
  c.textContent = ''; r.textContent = ''; c.className = m ? '' : 'w';
  $('toggle').className = 'toggle' + (m ? ' m' : '');
  $('toggle').setAttribute('aria-label', m ? 'Monthly view. Tap for weekly.' : 'Weekly view. Tap for monthly.');
  $('prev').setAttribute('aria-label', m ? 'Previous month' : 'Previous week');
  $('next').setAttribute('aria-label', m ? 'Next month' : 'Next week');
  c.appendChild(heads());
  if (m) {
    var first = monthStart(anchor), mo = date(first).getMonth();
    r.appendChild(sym(mo)); r.appendChild(el('span', '', MONTH[mo] + ' ' + first.slice(0, 4)));
    grid(first, function (d, inside) { return cell(d, inside, tiny() ? 4 : small ? 3 : 6); }).forEach(function (w) { c.appendChild(w); });
    away = first !== monthStart(t);
  } else {
    var a = plus(anchor, -wd(anchor)), w = el('div', 'week');
    r.appendChild(sym(date(anchor).getMonth()));
    r.appendChild(el('span', '', short(a) + ' to ' + short(plus(a, 6)) + ', ' + plus(a, 6).slice(0, 4)));
    for (var i = 0; i < 7; i++) w.appendChild(cell(plus(a, i), true, small ? 4 : 6));
    c.appendChild(w); away = a !== plus(t, -wd(t));
  }
  if (away) r.appendChild(el('u', '', 'Today'));
}
function step(by) { anchor = S.view === 'm' ? shiftMonth(anchor, by) : plus(anchor, 7 * by); calendar(); }

// ---- full screens
var stale = false;
function renew() { if (stale && !$('layer').firstChild && !$('pop').firstChild) { stale = false; location.reload(); } }
var back, keys = null;
function screen(cls) {
  var l = $('layer'), s = el('div', 'screen ' + (cls || ''));
  shelf = ''; if (picked) unpick();
  if (!l.firstChild) back = document.activeElement;
  l.textContent = ''; l.appendChild(s); keys = null; $('app').setAttribute('aria-hidden', 'true');
  s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
  return s;
}
function close() {
  $('layer').textContent = ''; keys = null; $('app').removeAttribute('aria-hidden'); window.scrollTo(0, 0); draw(); renew();
  if (back && back.id && $(back.id)) $(back.id).focus();
}
function bar(s, title, left, right) {
  var b = el('div', 'bar'); if (left) b.appendChild(left); b.appendChild(el('b', '', title)); b.appendChild(right || el('span')); s.appendChild(b);
}
function size(c, part) { var z = Math.floor(Math.min(window.innerWidth * .84, 350, window.innerHeight * part)); c.style.width = c.style.height = z + 'px'; }

// one word, close up: to read, edit, move or delete
function look(n, after) {
  var done = after || close, s = screen('look'), id = n.id;
  function edit() { write(n, function () { look(n, after); }, done); }
  hush();
  bar(s, '', btn('btn', 'Back', done), btn('btn yellow', 'Edit', edit));
  var c = note(n, 'div', true); size(c, .5); c.classList.add('grow'); s.appendChild(c);
  var w = el('div', 'ways');
  w.appendChild(btn('btn green', 'Establish', function () {
    remove([id], true); done(); toast('Moved to Established words', function () { restore([id]); done(); });
  }));
  s.appendChild(w); w = el('div', 'ways');
  w.appendChild(btn('btn blue', 'Move to another day', function () {
    pick(n, function (d) { var undo = move([id], d); done(); toast('Moved to ' + long(d), function () { undo(); done(); }); }, function () { look(n, after); });
  }));
  w.appendChild(btn('btn red', 'Delete', function () {
    remove([id]); done(); toast('Moved to Unspoken words', function () { restore([id]); done(); });
  }));
  s.appendChild(w);
  s.onclick = function (e) { if (e.target === s) done(); };
  keys = function (e) { if (e.key === 'Escape') done(); };
}

function clock(x) { return ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2); }
// The card on three rings under a word being written. k holds the marks until the word is saved.
function card(k, n, old, changed) {
  var t = today(), born = old ? new Date(parseInt(n.id.slice(0, -5), 36)) : new Date();
  if (old && !(born > 0 && ymd(born) === n.day)) born = null; // an id from elsewhere doesn't tell the time
  var m = el('div', 'meta'), left = el('div', 'side'), right = el('div', 'side'), when = el('div', 'when2'), all = [];
  function guess() { // a first date and time, until the person sets their own
    if (!k.tx && !k.kind && !k.touched) { k.on = n.due; return; }
    if (k.own) return;
    var past = k.kind === 'log' || (k.tx && !k.kind);
    k.on = past ? (n.due > t ? n.due : n.day) : n.due < t ? t : n.due;
    if (k.set) return;
    var hour = new Date(); hour.setHours(hour.getHours() + 1, 0, 0, 0);
    k.time = past ? (k.on === n.day && born ? clock(born) : '') : k.kind === 'event' && k.on === t && ymd(hour) === t ? clock(hour) : '';
  }
  function tog(side, name, on, tap) {
    var b = btn('tog', null, function () { tap(); guess(); show(); changed(); });
    b.appendChild(el('i')); b.appendChild(el('span', '', name)); side.appendChild(b); all.push([b, on]);
  }
  left.appendChild(el('small', '', 'Count the Cost')); right.appendChild(el('small', '', 'Number Your Days'));
  tog(left, 'Transaction', function () { return !!k.tx; }, function () { k.tx = k.tx ? '' : '-'; });
  ['event', 'todo', 'log'].forEach(function (x) { tog(right, KINDS[x], function () { return k.kind === x; }, function () { k.kind = k.kind === x ? '' : x; }); });
  var tip = el('p', 'tipline'); left.appendChild(tip);
  function field(type, name) { var l = el('label', '', name), i = el('input'); i.type = type; l.appendChild(i); when.appendChild(l); return i; }
  var d = field('date', 'Day'), h = field('time', 'Time');
  d.onchange = function () { if (goodDay(d.value)) { k.on = d.value; k.own = k.touched = true; } else d.value = k.on; };
  h.onchange = function () { k.time = goodTime(h.value.slice(0, 5)) ? h.value.slice(0, 5) : ''; k.set = true; };
  function show() {
    all.forEach(function (x) { var on = x[1](); x[0].className = 'tog' + (on ? ' on' : ''); x[0].setAttribute('aria-pressed', on ? 'true' : 'false'); });
    d.value = k.on; h.value = k.time || ''; h.parentNode.style.visibility = k.tx || k.kind ? '' : 'hidden';
    tip.textContent = k.tx ? (k.tx === '+' ? 'Paid to you' : 'Paid out') + '. Tap + or \u2212 on the word to change it.' : '';
  }
  var two = el('div', 'sides'); two.appendChild(left); two.appendChild(right); m.appendChild(two); m.appendChild(when);
  guess(); show(); m.show = show;
  return m;
}

// after: where Save and Cancel go. away: where a tap outside the word goes, which also saves. day: the day a new word is for.
function write(old, after, away, day) {
  var t = today(), done = after || close, s = screen('writing'), box = el('textarea');
  var n = old || { day: t, due: day || t, n: (S.made[t] || 0) + 1 };
  var k = { tx: n.tx || '', kind: n.kind || '', on: n.on || n.due, time: n.time || '', own: !!n.on, set: !!n.on };
  if (!old) S.made[t] = n.n; // so the word already reads "3 of 3" while it is written
  box.maxLength = 600; box.value = old ? old.text : ''; box.placeholder = 'Write it down…'; box.setAttribute('aria-label', 'Your word');
  function out() { if (!old) S.made[t]--; done(); }
  bar(s, old ? 'Your word' : 'New word', btn('btn', 'Cancel', out), btn('btn green', 'Save', function () {
    if (box.value.trim()) store(done); else box.focus();
  }));
  function put(w, text) { // the marks go onto the word, and a day set on the card moves the word there
    var was = w.due, marked = k.tx || k.kind;
    w.text = text;
    if (k.touched) w.due = k.on;
    ['tx', 'kind', 'on', 'time'].forEach(function (x) { if (marked && k[x]) w[x] = k[x]; else delete w[x]; });
    return w.due !== was && w.due > today() ? w.due : '';
  }
  function store(go) {
    var text = box.value.trim(), to, before;
    if (old) {
      before = tidy(old); to = put(old, text);
      if (!save()) { ['tx', 'kind', 'on', 'time', 'due', 'text'].forEach(function (x) { if (before[x]) old[x] = before[x]; else delete old[x]; }); return; }
      if (to) { done = away || done; (away || go)(); toast('Moved to ' + long(to)); } else go();
      return;
    }
    var now = today(); // the day may have turned while writing
    if (now !== t) { S.made[t]--; if (k.on === t && !k.own) k.on = now; n = { day: now, due: n.due === t ? now : n.due, n: (S.made[now] || 0) + 1 }; S.made[now] = n.n; }
    n.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); to = put(n, text);
    S.notes.push(n);
    if (!save()) { S.notes.pop(); S.made[n.day]--; t = n.day; S.made[t]++; return; }
    go(); $('board').scrollTop = 1e6; if (to) toast('Saved for ' + long(to));
  }
  function leave() { if (box.value.trim()) store(away || done); else if (old) (away || done)(); else out(); }
  var line = el('div', 'line'), lead = el('div', 'lead');
  line.appendChild(lead); line.appendChild(box);
  var c = note(n, 'div', true, line), fold = el('div', 'fold');
  function dress() {
    lead.textContent = ''; line.className = 'line' + (k.kind ? ' is-' + k.kind : ''); box.className = 'words';
    if (k.tx) ['+', '-'].forEach(function (x) {
      var b = btn('plus' + (k.tx === x ? ' on' : ''), x === '+' ? '+' : '\u2212', function () { k.tx = x; dress(); m.show(); });
      b.setAttribute('aria-label', x === '+' ? 'Paid to you' : 'Paid out'); b.setAttribute('aria-pressed', k.tx === x ? 'true' : 'false'); lead.appendChild(b);
    });
    if (k.kind) lead.appendChild(glyph(k.kind));
    lead.style.display = k.tx || k.kind ? '' : 'none';
  }
  var m = card(k, n, old, dress); dress();
  c.style.width = Math.floor(Math.min(window.innerWidth * .9, 350)) + 'px'; c.style.height = Math.round(Math.max(150, Math.min(260, window.innerHeight * .33))) + 'px'; fold.style.width = c.style.width;
  fold.appendChild(c); [0, 1, 2].forEach(function (i) { fold.appendChild(el('i', 'ring r' + i)); }); fold.appendChild(m);
  s.appendChild(fold); s.scrollTop = 0;
  var low = el('div', 'two'); low.appendChild(btn('btn green', 'Save', leave)); s.appendChild(low);
  s.appendChild(el('p', 'say', 'Or tap anywhere outside to save.'));
  s.onclick = function (e) {
    for (var x = e.target; x && x !== s; x = x.parentNode) if (x === fold || x.tagName === 'BUTTON') return;
    if (!document.contains(e.target)) return; // a + or - that was just drawn again
    leave();
  };
  keys = function (e) { if (e.key === 'Escape') out(); };
  box.focus();
}

function dayScreen(d, from) { // from: 1 when it comes in from the right, -1 from the left
  var s = screen('oneday' + (from ? from > 0 ? ' next' : ' prev' : '')), l = onDay(d), x0 = null, y0;
  function again() { dayScreen(d); }
  function turn(by) { if (picked) return; hush(); anchor = plus(d, by); dayScreen(anchor, by); }
  // pulling to the right shows the day before, to the left the day after
  s.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  s.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0], dx = x0 === null ? 0 : t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx > 0 ? -1 : 1);
  }, { passive: true });
  s.addEventListener('touchcancel', function () { x0 = null; }, { passive: true });
  bar(s, long(d), btn('btn', 'Back', close), d >= today() ? btn('btn yellow', 'Add word', function () { write(null, again, again, d); }) : null);
  if (!l.length) s.appendChild(el('div', 'empty', d < today() ? 'Nothing is left from this day.' : 'No words for this day yet.'));
  var w = el('div', 'list');
  l.forEach(function (n) { w.appendChild(slot(n, function () { look(n, again); })); });
  s.appendChild(w); s.appendChild(el('p', 'say', '← Swipe to change the day →'));
  here = again; keys = function (e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') turn(-1); else if (e.key === 'ArrowRight') turn(1); };
}

// ---- the folders: fulfilled words, words that arrived in the other apps, and deleted words, which did not get done
var FOLDERS = {
  done: { name: 'Established words', color: 'green', clear: 'Clear established words', none: 'No established words yet. Words that are fulfilled, or became an action item, come here.' },
  over: { name: 'Transferred words', color: 'yellow', clear: 'Clear transferred words', none: 'No transferred words yet. Words that arrive in Number Your Days or Count the Cost come here.' },
  gone: { name: 'Unspoken words', color: 'blue', clear: 'Delete all', none: 'There are no unspoken words. Words that did not get done and were deleted come here for 30 days.' }
};
function where(n) { return !n.done ? 'gone' : n.over ? 'over' : 'done'; }
function inFolder(key) { return S.gone.filter(function (n) { return where(n) === key && !n.wiped; }).sort(function (a, b) { return b.cut - a.cut; }); }
function refile(list, key, go) { // from one folder to another
  var was = [];
  function put(g, k) { delete g.done; delete g.over; if (k !== 'gone') g.done = 1; if (k === 'over') g.over = 1; }
  list.forEach(function (id) { var g = find(id, S.gone); if (!g) return; was.push([id, where(g), g.cut]); put(g, key); g.cut = Date.now(); });
  save(); go();
  toast(many(list.length) + ' moved to ' + FOLDERS[key].name, function () { was.forEach(function (x) { var g = find(x[0], S.gone); if (g) { put(g, x[1]); g.cut = x[2]; } }); save(); go(); });
}
function tally() { // every completed word, also the cleared ones: all, today, this week, this month
  var t = today(), from = ['', t, plus(t, -wd(t)), monthStart(t)], c = [0, 0, 0, 0];
  S.gone.forEach(function (n) { if (where(n) !== 'done') return; var d = ymd(new Date(n.cut)); from.forEach(function (f, i) { if (d >= f) c[i]++; }); });
  return c;
}
function score() {
  var c = tally(), b = el('div', 'score');
  b.appendChild(el('b', '', String(c[0]))); b.appendChild(el('span', '', c[0] === 1 ? 'established word, all time' : 'established words, all time'));
  b.appendChild(el('small', '', 'Today ' + c[1] + '  \u00b7  This week ' + c[2] + '  \u00b7  This month ' + c[3]));
  return b;
}
function others(key) { return ['done', 'over', 'gone'].filter(function (k) { return k !== key; }); }
function moveMenu(list, key, go) {
  var s = $('pop'), box = el('div', 'box ask');
  function shut() { s.textContent = ''; s.className = ''; renew(); }
  s.setAttribute('aria-label', 'Move to which folder?');
  box.appendChild(el('h2', '', 'Move ' + many(list.length) + ' to'));
  others(key).forEach(function (k) { box.appendChild(btn('btn ' + FOLDERS[k].color, FOLDERS[k].name, function () { shut(); refile(list, k, go); })); });
  box.appendChild(btn('btn', 'Cancel', shut));
  s.textContent = ''; s.appendChild(box); s.className = 'on';
  s.onclick = function (e) { if (e.target === s) shut(); };
  s.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Escape') shut(); };
}
function folder(key) {
  var F = FOLDERS[key], done = key !== 'gone', s = screen('bin'), l = inFolder(key);
  function again() { folder(key); }
  bar(s, F.name, btn('btn', 'Back', help));
  here = again; shelf = key; keys = function (e) { if (e.key === 'Escape') { if (picked) unpick(); else help(); } };
  if (key === 'done') s.appendChild(score());
  if (!l.length) { s.appendChild(el('div', 'empty', F.none)); return; }
  if (key === 'over') s.appendChild(el('p', 'tally', many(l.length) + ' in your schedule or budget. Once one is completed, move it to Established words.'));
  if (!done) s.appendChild(el('p', 'tally', many(l.length) + ', each emptied by itself after 30 days'));
  s.appendChild(el('p', 'say', 'Tap a word to open it. Hold one down to choose several.'));
  var row = el('div', 'two');
  row.appendChild(btn('btn red', F.clear, function () {
    sure('All ' + many(l.length) + ' in this folder will be gone for good.' + (key === 'done' ? ' Your tally stays.' : '') + (done ? waits(l) : ''), done ? 'Yes, clear them' : 'Yes, delete all', function () { wipe(ids(l), again); });
  }));
  s.appendChild(row);
  var w = el('div', 'list'), got = arrived();
  l.forEach(function (n) { var x = slot(n, function () { lookIn(n, key, again); }); x.appendChild(el('small', 'left', about(n, got))); w.appendChild(x); });
  s.appendChild(w); marks();
}
function about(n, got) {
  if (!n.done) { var d = Math.max(1, Math.ceil((n.cut + KEEP - Date.now()) / 864e5)); return d + (d === 1 ? ' day left' : ' days left'); }
  var p = pending(n, got), say = [short(ymd(new Date(n.cut)))];
  if (n.kind) say.push(p.indexOf(TYPE[n.kind]) < 0 ? 'in Number Your Days' : 'ready for Number Your Days');
  if (n.tx) say.push(p.indexOf('transaction') < 0 ? 'in Count the Cost' : 'ready for Count the Cost');
  return say.join(', ');
}
function waits(l) { // a warning when a word would leave before its app has it
  var got = arrived(), c = l.filter(function (n) { return n.done && pending(n, got).length; }).length;
  return c ? ' ' + many(c) + (c === 1 ? ' has' : ' have') + ' not reached ' + (c === 1 ? 'its' : 'their') + ' app yet and will leave the transfer code.' : '';
}
function lookIn(n, key, back) {
  var s = screen('look'), c = note(n, 'div', true), w = el('div', 'ways');
  bar(s, '', btn('btn', 'Back', back)); size(c, .46); c.classList.add('grow'); s.appendChild(c);
  others(key).forEach(function (k) {
    var b = btn('btn ' + FOLDERS[k].color, 'Move to', function () { refile([n.id], k, back); });
    b.appendChild(el('small', '', FOLDERS[k].name)); w.appendChild(b);
  });
  s.appendChild(w); w = el('div', 'ways');
  w.appendChild(btn('btn', 'Restore', function () { bring([n.id], back); }));
  w.appendChild(btn('btn red', 'Delete', function () { discard([n.id], back); })); s.appendChild(w);
  s.onclick = function (e) { if (e.target === s) back(); };
  keys = function (e) { if (e.key === 'Escape') back(); };
}
function bring(list, go) { // back to its day. A word that had arrived gets a new id, or it would be moved here again at once.
  var got = arrived();
  list.forEach(function (id) {
    var g = find(id, S.gone); if (!g) return;
    if (pending(g, got).length < (g.kind ? 1 : 0) + (g.tx ? 1 : 0)) g.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    restore([g.id]);
  });
  go(); toast(many(list.length) + (list.length === 1 ? ' is' : ' are') + ' back');
}
// Deleting in a folder is for good. A fulfilled word never goes to Unspoken words, since those did not get done.
function discard(list, go) {
  var l = S.gone.filter(function (n) { return list.indexOf(n.id) >= 0; });
  sure(many(l.length) + ' will be gone for good.' + (l.length && where(l[0]) === 'done' ? ' Your tally stays.' : '') + waits(l), 'Yes, delete', function () { wipe(list, go); });
}
function wipe(list, go) {
  var was = S.gone.filter(function (n) { return list.indexOf(n.id) >= 0; });
  S.gone = S.gone.filter(function (n) { return list.indexOf(n.id) < 0; });
  was.forEach(function (n) { if (where(n) === 'done') S.gone.push({ id: n.id, text: '', day: n.day, due: n.day, n: n.n, cut: n.cut, done: 1, wiped: 1 }); });
  save(); go();
  toast(many(list.length) + ' deleted for good', function () {
    S.gone = S.gone.filter(function (n) { return !(n.wiped && list.indexOf(n.id) >= 0); });
    was.forEach(function (n) { if (!find(n.id) && !find(n.id, S.gone)) S.gone.push(n); }); save(); go();
  });
}
function clearAll() {
  var l = ids(S.notes);
  if (!l.length) { toast('There are no words to clear.'); return; }
  sure('This clears ' + (l.length === 1 ? 'your 1 word' : 'all ' + l.length + ' words') + ', on every day, also the days ahead. You can bring them back from Unspoken words for 30 days.', 'Yes, clear all words', function () {
    remove(l); close(); toast('All words cleared', function () { restore(l); draw(); });
  });
}

// ---- transfer: the marked words as one code for Count the Cost and Number Your Days.
// The format is described in the project's save-codes/transfer-code.md. Give an app its address here once it can
// read the code; it is opened with #establish, and until then its link says that it is coming.
var TO = { cost: { name: 'Count the Cost', url: '../count-the-cost/' }, days: { name: 'Number Your Days', url: '../number-your-days/' } };
function amount(text) { // only when the word holds one plain number, such as 500, K500 or 1,250.50
  var m = text.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:[.:\/-]\d+)*(?:[a-z]+)?/gi) || [];
  return m.length === 1 && /^\d+(\.\d+)?$/.test(m[0]) ? parseFloat(m[0]) : null;
}
// Number Your Days and Count the Cost share this storage and list what they established as "event:<word id>" or
// "transaction:<word id>". That is the only proof that a word arrived: a copied code may never be pasted, so copying alone
// moves nothing. A word with two marks has arrived when both apps have it.
var TYPE = { event: 'event', todo: 'todo', log: 'timelog' }, DAYS = 'number_your_days_v4', COST = 'count_the_cost_v1';
function arrived() {
  return [DAYS, COST].reduce(function (all, k) { try { var t = JSON.parse(localStorage.getItem(k)).taken; return Array.isArray(t) ? all.concat(t) : all; } catch (e) { return all; } }, []);
}
function pending(n, got) { // what of a word has not reached its app
  var p = [];
  if (n.tx && got.indexOf('transaction:' + n.id) < 0) p.push('transaction');
  if (n.kind && got.indexOf(TYPE[n.kind] + ':' + n.id) < 0) p.push(TYPE[n.kind]);
  return p;
}
function marked() { // also established words, until their app has them
  var got = arrived();
  return S.notes.concat(S.gone.filter(function (n) { return n.done; })).filter(function (n) { return pending(n, got).length; }).sort(order);
}
function arrivals() { // words that reached their app leave their day for Transferred words
  var got = arrived(), w = S.notes.filter(function (n) { return (n.kind || n.tx) && !pending(n, got).length; }), l = ids(w);
  if (!l.length) return false;
  var to = [['kind', 'Number Your Days'], ['tx', 'Count the Cost']].filter(function (x) { return w.some(function (n) { return n[x[0]]; }); }).map(function (x) { return x[1]; }).join(' and ');
  remove(l, true, true);
  toast(many(l.length) + ' arrived in ' + to + '. Find ' + (l.length === 1 ? 'it' : 'them') + ' in the Menu, under Transferred words.');
  return true;
}
if (!S.sorted) { // for a short time arrived words went to Established words: sort those once
  S.gone.forEach(function (n) { if (n.done && n.kind && pending(n, arrived()).indexOf(TYPE[n.kind]) < 0) n.over = 1; });
  S.sorted = 1; if (S.gone.length) save();
}
function landed() { // coming back from the other apps, also onto a review that is still open
  var l = $('layer');
  if ((!l.firstChild || l.querySelector('.reviewing')) && arrivals()) close();
}
function parcel(list) {
  var items = [], got = arrived();
  list.forEach(function (n) {
    var p = pending(n, got);
    function add(type, more) { var x = { id: n.id, type: type, text: n.text, date: n.on, time: n.time || null }; Object.keys(more || {}).forEach(function (k) { x[k] = more[k]; }); items.push(x); }
    if (p.indexOf('transaction') >= 0) add('transaction', { sign: n.tx, amount: amount(n.text) });
    if (n.kind && p.indexOf(TYPE[n.kind]) >= 0) add(TYPE[n.kind]);
  });
  return { transfer: 1, from: 'wordkeeper', at: new Date().toISOString(), items: items };
}
function transfer(s) { // the button, and under it the two links once the code is copied
  var w = el('div', 'transfer'), c = marked().length;
  var b = btn('btn yellow', 'Transfer' + (c ? ' (' + c + ')' : ''), function () {
    var l = marked(), p = parcel(l), code = SaveCode.pack('transfer', p), out = el('div', 'out');
    if (!l.length) { toast('No word is marked yet. Tap Edit on a word and mark it as a transaction, event, to-do or time log.'); return; }
    if (w.lastChild !== b) w.removeChild(w.lastChild);
    function links(text) {
      out.appendChild(el('p', '', text));
      var two = el('div', 'ways');
      ['cost', 'days'].forEach(function (k) {
        var a = TO[k], x = btn('btn link' + (a.url ? '' : ' soon'), a.name, function () {
          if (a.url) { location.href = a.url + '#establish'; return; }
          toast(a.name + ' can’t take the code yet. Your marked words stay ready, so tap Transfer again when it opens.');
        });
        x.appendChild(el('small', '', a.url ? 'Paste it there' : 'Pasting comes soon')); two.appendChild(x);
      });
      out.appendChild(two); w.appendChild(out); out.scrollIntoView(false);
    }
    SaveCode.copy(code, function () {
      var by = {}, say = [];
      p.items.forEach(function (x) { by[x.type] = (by[x.type] || 0) + 1; });
      [['transaction', 'transaction'], ['event', 'event'], ['todo', 'to-do'], ['timelog', 'time log']].forEach(function (x) { if (by[x[0]]) say.push(by[x[0]] + ' ' + x[1] + (by[x[0]] > 1 ? 's' : '')); });
      links('Code copied: ' + say.join(', ') + '.' + ' Words that arrive there move to Transferred words.');
    }, function () {
      var t = el('textarea'); t.value = code; t.readOnly = true; t.setAttribute('aria-label', 'Transfer code'); out.appendChild(t);
      links('Hold the text in the box and tap Copy.'); t.focus(); t.setSelectionRange(0, code.length);
    });
  });
  w.appendChild(b); s.appendChild(w);
}

// ---- review, one note at a time
function review() {
  var all = ids(open(today())), at = 0;
  function show() {
    while (at < all.length && !find(all[at])) at++;
    var s = screen('reviewing'), n = find(all[at]);
    if (!n) {
      bar(s, '');
      var e = el('div', 'end');
      e.appendChild(el('p', '', all.length ? 'All reviewed. Now go and keep your word.' : 'Nothing to review right now.'));
      e.appendChild(el('small', '', '“Let your ‘Yes’ be ‘Yes’ and your ‘No’ be ‘No.’” Matthew 5:37'));
      if (tally()[0]) e.appendChild(score());
      e.appendChild(btn('btn green', 'Finish', function () { hush(); close(); })); transfer(e); s.appendChild(e);
      keys = function (k) { if (k.key === 'Escape') close(); };
      return;
    }
    bar(s, 'Word ' + (at + 1) + ' of ' + all.length, btn('btn', 'Stop', close), btn('btn yellow', 'Edit', function () {
      hush(); write(n, function () { if (n.due > today()) at++; show(); });
    }));
    var c = note(n, 'div', true), mark = el('div', 'stamp'); c.id = 'card'; c.appendChild(mark); size(c, .44); s.appendChild(c);
    var w = el('div', 'ways');
    var l = btn('btn blue', '← Keep', function () { fly(-1); }), r = btn('btn green', 'Done →', function () { fly(1); });
    l.appendChild(el('small', '', 'for another day')); r.appendChild(el('small', '', 'action item made'));
    w.appendChild(l); w.appendChild(r); s.appendChild(w);
    s.appendChild(el('p', 'say', 'Put it in your schedule, then swipe right. Or swipe left to keep it for the day it matters.'));
    drag(c, mark, fly); transfer(s);
    var gone = false;
    function fly(way) {
      if (gone) return; gone = true;
      c.style.transition = 'transform .2s'; c.style.transform = 'translateX(' + way * 130 + '%) rotate(' + way * 14 + 'deg)';
      setTimeout(function () { if (c.parentNode) (way > 0 ? drop : keep)(n); }, 190);
    }
    keys = function (k) { if (k.key === 'ArrowLeft') fly(-1); else if (k.key === 'ArrowRight') fly(1); else if (k.key === 'Escape') close(); };
  }
  function drop(n) {
    var was = at, id = n.id;
    remove([id], true); at++; show();
    toast('Moved to Established words', function () { restore([id]); at = was; show(); });
  }
  function keep(n) {
    pick(n, function (d) {
      var was = at, undo = move([n.id], d);
      at++; show();
      toast('Kept for ' + long(d), function () { undo(); at = was; show(); });
    }, show);
  }
  hush(); show();
}
function drag(c, stamp, fly) {
  var x0 = null, y0, dx = 0, side, t0;
  function start(x, y) { x0 = x; y0 = y; dx = 0; side = null; t0 = Date.now(); c.style.transition = 'none'; }
  function move(x, y, e) {
    if (x0 === null) return;
    if (side === null && Math.abs(x - x0) + Math.abs(y - y0) > 8) side = Math.abs(x - x0) > Math.abs(y - y0);
    if (!side) return;
    if (e.cancelable) e.preventDefault();
    dx = x - x0; c.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 18 + 'deg)';
    stamp.textContent = dx > 0 ? 'Done' : 'Keep for another day'; stamp.style.opacity = Math.min(1, Math.abs(dx) / 70);
  }
  function end(cancel) {
    if (x0 === null) return; x0 = null;
    var quick = Math.abs(dx) > 45 && Date.now() - t0 < 250;
    if (!cancel && (Math.abs(dx) > c.offsetWidth * .3 || quick)) { fly(dx > 0 ? 1 : -1); return; }
    c.style.transition = 'transform .2s'; c.style.transform = ''; stamp.style.opacity = 0;
  }
  c.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); });
  c.addEventListener('touchmove', function (e) { move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
  c.addEventListener('touchend', function (e) { if (side && e.cancelable) e.preventDefault(); end(); });
  c.addEventListener('touchcancel', function () { end(true); });
  c.addEventListener('mousedown', function (e) {
    start(e.clientX, e.clientY);
    function mm(v) { move(v.clientX, v.clientY, v); }
    function mu() { document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', mu); end(); }
    document.addEventListener('mousemove', mm); document.addEventListener('mouseup', mu);
  });
}
function pick(n, chosen, cancel) {
  var t = today(), first = monthStart(plus(t, 1));
  hush();
  (function show() {
    var s = screen('pick'), nav = el('div', 'nav'), mo = date(first).getMonth();
    bar(s, 'Which day?', btn('btn', 'Back', cancel));
    var a = btn('arrow', '', function () { first = shiftMonth(first, -1); show(); }), b = btn('arrow', '', function () { first = shiftMonth(first, 1); show(); });
    a.innerHTML = $('prev').innerHTML; b.innerHTML = $('next').innerHTML;
    a.setAttribute('aria-label', 'Previous month'); b.setAttribute('aria-label', 'Next month');
    if (first <= monthStart(t)) a.style.visibility = 'hidden';
    nav.appendChild(a); nav.appendChild(el('b', '', MONTH[mo] + ' ' + first.slice(0, 4))); nav.appendChild(b); s.appendChild(nav);
    s.appendChild(heads());
    grid(first, function (d, inside) {
      var c = btn('day' + (d === t ? ' now' : ''), null, function () { chosen(d); });
      var on = onDay(d).filter(function (x) { return x !== n; }).length;
      c.appendChild(el('span', '', date(d).getDate())); c.appendChild(minis(d, tiny() ? 3 : 6, ' words', n));
      c.setAttribute('aria-label', long(d) + (on ? ', ' + on + (on === 1 ? ' word' : ' words') : '')); c.disabled = d < t; if (!inside && c.disabled) c.style.visibility = 'hidden';
      return c;
    }).forEach(function (w) { s.appendChild(w); });
    s.appendChild(el('p', 'say', 'Tap the day ' + (n ? 'this word matters' : 'these words matter') + '. The little squares are words already on that day.'));
    keys = function (e) { if (e.key === 'Escape') cancel(); };
  })();
}

// ---- how it works, and a copy of the notes
function apple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function help() {
  var s = screen('how');
  bar(s, 'Menu', btn('btn', 'Back', close));
  function h(x) { s.appendChild(el('h2', '', x)); }
  function p(x) { s.appendChild(el('p', '', x)); }
  function ol(a) { var o = el('ol'); a.forEach(function (x) { o.appendChild(el('li', '', x)); }); s.appendChild(o); }
  if (tally()[0]) s.appendChild(score());
  var mine = el('div', 'two');
  ['done', 'over', 'gone'].forEach(function (k, i) {
    var c = inFolder(k).length, f = FOLDERS[k];
    if (i === 2) { s.appendChild(mine); mine = el('div', 'two'); }
    mine.appendChild(btn('btn ' + f.color, f.name + (c ? ' (' + c + ')' : ''), function () { folder(k); }));
  });
  mine.appendChild(btn('btn red', 'Clear all words', clearAll)); s.appendChild(mine);
  h('How it works');
  ol(['In the morning, open it and look at your day.', 'All day, tap Add word when something happens or you say you will do something.', 'In the evening, tap Review. Put each word in your schedule and swipe right when it is done, or swipe left and choose the day it matters.']);
  p('A word you haven’t reviewed stays on the board until you do. “2 of 5” means the second of five words made that day.');
  h('Mark a word');
  p('While you write, the card on the rings says what the word is. On the left, Transaction puts a + or − on the word: + was paid to you, − you paid out. On the right, choose Event, To-Do or Time Log. Set the day and time below. Tap a mark again to take it off.');
  p('In the review, tap Transfer to copy all your marked words as one code for Count the Cost and Number Your Days.');
  h('Move and delete');
  p('Tap a word to establish, move or delete it. Hold a word down to choose several at once. To write a word for another day, tap that day in the calendar, then Add word. There, swipe left for the next day, or right for the day before.');
  h('Three folders');
  p('Established words are fulfilled: they happened, or became an action item. They are words you swiped right in Review and words where you tapped Establish. The tally counts every one, also after you clear the folder.');
  p('Transferred words are in Number Your Days or Count the Cost, and not completed yet. Once one is, move it to Established words.');
  p('Unspoken words did not get done and were deleted. They stay for 30 days. In each folder, tap a word to open it, or hold one down to choose several. Then move them to another folder, restore them to their day, or delete them.');
  h('Keep a copy');
  p(SaveCode.inside('wordkeeper') ? 'WordKeeper saves itself in the CIM App after every change. You don’t need to tap anything.' : 'Open WordKeeper in the CIM App and it saves itself after every change.');
  p(SaveCode.inside('wordkeeper') ? 'Your words are in the app, on this phone only. In case you ever lose or change your phone, tap Save progress there and keep the code it copies. It holds your words, so share it only with someone who may read them.' : 'To bring the words from here into that app, tap Save my progress, then tap Restore progress in the app. What you copy holds your words, so share it only with someone who may read them.');
  if (apple() && !navigator.standalone) p('Safari can clear a website’s words after about a week without a visit, so tap Save my progress often and keep what it copies.');
  var box = el('textarea'); box.id = 'paste'; box.placeholder = 'If the button can’t paste by itself, paste your code here'; box.setAttribute('aria-label', 'Save code');
  var w = el('div', 'two');
  w.appendChild(btn('btn yellow', 'Save my progress', keepCode));
  w.appendChild(btn('btn blue', 'Restore my progress', putBack));
  s.appendChild(box); s.appendChild(w);
  h('Colors show the day it was made');
  var k = el('div', 'key'); DAY.forEach(function (d, i) { var x = el('span'), c = el('i'); c.style.background = COLOR[i]; x.appendChild(c); x.appendChild(document.createTextNode(d)); k.appendChild(x); }); s.appendChild(k);
  h('Symbols show the month');
  s.appendChild(months());
  var by = el('footer', 'by'), logo = el('img'), say = el('p', '', 'Brought to you by ');
  logo.src = '../app/ministry-logo.png'; logo.width = 240; logo.height = 320; logo.alt = 'Carrier Inspiration Ministries logo';
  say.appendChild(el('b', '', 'Carrier Inspiration Ministries')); by.appendChild(logo); by.appendChild(say); s.appendChild(by);
  keys = function (e) { if (e.key === 'Escape') close(); };
}

$('add').onclick = function () { hush(); write(); };
$('review').onclick = review;
$('help').onclick = help;
$('code').onclick = keepCode;
if (SaveCode.housed()) { // opened inside the CIM App, where there is no back button
  var home = el('a', '', 'All apps'); home.href = '../app/'; $('foot').insertBefore(home, $('foot').firstChild);
}
$('toast').onclick = hush; // it sits over the bottom buttons, so a tap clears it
$('prev').onclick = function () { step(-1); };
$('next').onclick = function () { step(1); };
$('toggle').onclick = function () { S.view = S.view === 'm' ? 'w' : 'm'; save(); calendar(); };
$('range').onclick = function () { anchor = today(); calendar(); };
document.addEventListener('keydown', function (e) { if (keys) keys(e); });
function wake() { // a new day may have started while the app was in the background
  var t = today();
  if (t !== lastDay) { lastDay = t; anchor = t; if (!$('layer').firstChild) draw(); }
}
document.addEventListener('visibilitychange', function () { if (document.hidden) autosave(); else { wake(); landed(); } }); window.addEventListener('pageshow', function (e) { if (e.persisted) landed(); }); window.addEventListener('pagehide', autosave); window.addEventListener('focus', wake); setInterval(wake, 30000);
window.addEventListener('resize', function () { if (!$('layer').firstChild) draw(); });
window.addEventListener('storage', function (e) { if (e.key === DAYS || e.key === COST) landed(); if ($('layer').firstChild) return; if (e.key === KEY) S = load(); if (e.key === KEY || e.key === PUT) draw(); });
draw(); autosave();
if (broken) toast('This browser is not saving words. Turn off Private Browsing.');
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
if ('serviceWorker' in navigator) {
  // a newer version just arrived: show it, or wait until the open note or menu is closed
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', function () { stale = true; renew(); });
  navigator.serviceWorker.register('sw.js').then(function (reg) {
    // an app on the Home Screen can stay open for days, so look again each time it comes back
    document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
  }).catch(function () {});
}
})();
