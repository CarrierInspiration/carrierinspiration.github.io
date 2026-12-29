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
function blank() { return { notes: [], made: {}, view: 'w' }; }
function goodDay(s) { return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && ymd(date(s)) === s; }
function clean(o) {
  var r = blank(), seen = {};
  if (!o || !Array.isArray(o.notes)) return null;
  o.notes.forEach(function (n) {
    if (!n || typeof n.text !== 'string' || !goodDay(n.day) || !goodDay(n.due) || !(n.n > 0) || seen[n.id]) return;
    var id = String(n.id); seen[id] = 1;
    r.notes.push({ id: id, text: n.text, day: n.day, due: n.due, n: Math.floor(n.n) });
  });
  Object.keys(o.made || {}).forEach(function (k) { if (goodDay(k) && o.made[k] > 0) r.made[k] = Math.floor(o.made[k]); });
  r.notes.forEach(function (n) { r.made[n.day] = Math.max(r.made[n.day] || 0, n.n); });
  r.view = o.view === 'm' ? 'm' : 'w';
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
function autosave() {
  clearTimeout(soon);
  try {
    var o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.notes) SaveCode.auto('wordkeeper', { wordkeeper: 1, notes: o.notes, made: o.made }, o.notes.length);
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
  c.appendChild(a); c.appendChild(words || el('div', 'words', n.text)); c.appendChild(b);
  return c;
}
function slot(n) {
  var s = el('div', 'slot'), q = el('div', 'sq'), c = note(n, 'div');
  // Not a <button>: older iPhones shrink the rows inside one, which pushed the number to the left.
  c.setAttribute('role', 'button'); c.tabIndex = 0; c.onclick = function () { look(n); };
  c.onkeydown = function (e) { if (e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.onclick(); } };
  q.appendChild(c); s.appendChild(q); return s;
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
  list.insertBefore(el('p', 'tip', 'The symbol on a note shows the month it was made.'), list.firstChild);
  box.appendChild(list);
  var ok = btn('btn yellow', 'Close', shut); box.appendChild(ok);
  s.textContent = ''; s.appendChild(box); s.className = 'on';
  s.onclick = function (e) { if (e.target === s) shut(); };
  s.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Escape') shut(); };
  ok.focus(); list.scrollTop = list.querySelector('.this').offsetTop - 8;
}

// ---- save code, kept in the Carrier Inspiration app (/app/), whose saving part is called Storehouse in this code
var PUT = 'cim.put.wordkeeper'; // on Android, Storehouse leaves a code here for WordKeeper to pick up
function readCode(text) { // a save code, or the plain copy that the first version made
  var r = clean(SaveCode.find('wordkeeper', text));
  if (!r) { try { r = clean(JSON.parse(text)); } catch (e) {} }
  return r;
}
function join(r) { // adds what is missing, and never changes or removes a note
  var before = JSON.stringify(S), have = {}, count = 0;
  S.notes.forEach(function (n) { have[n.id] = 1; });
  r.notes.forEach(function (n) { if (!have[n.id]) { S.notes.push(n); count++; } });
  Object.keys(r.made).forEach(function (d) { S.made[d] = Math.max(S.made[d] || 0, r.made[d]); });
  if (!save()) { S = JSON.parse(before); return false; }
  toast(count ? count + (count === 1 ? ' note is' : ' notes are') + ' back.' : 'Your notes are already here.');
  return true;
}
function intake() {
  var text = null;
  try { text = localStorage.getItem(PUT); } catch (e) {}
  if (!text) return;
  var r = readCode(text);
  if (r && !join(r)) return; // not saved: leave the code for the next try
  if (!r) toast('The code from the Carrier Inspiration app could not be read.');
  try { localStorage.removeItem(PUT); } catch (e) {}
}
function keepCode() {
  if (!S.notes.length) { toast('There are no notes to save yet.'); return; }
  // where Storehouse shares this storage it reads the notes itself; anywhere else the code has to be copied
  if (SaveCode.inside('wordkeeper')) { if (save()) SaveCode.go('wordkeeper'); return; }
  var c = SaveCode.pack('wordkeeper', { wordkeeper: 1, notes: S.notes, made: S.made });
  SaveCode.copy(c, function () { toast('Copied. To finish saving, open the Carrier Inspiration app (the tree) and tap Store a code.'); }, function () {
    help(); var b = $('paste'); b.value = c; b.scrollIntoView(); b.focus(); b.setSelectionRange(0, c.length);
    toast('Hold the text in the box and tap Copy.');
  });
}
function putBack() {
  var b = $('paste');
  function use(text) {
    var r = readCode(text);
    if (!r) { toast('No WordKeeper code found. Copy it in the Carrier Inspiration app first.'); return; }
    if (!join(r)) return;
    if (b) b.value = '';
    if (!$('layer').firstChild) draw();
  }
  if (b && b.value.trim()) { use(b.value); return; }
  SaveCode.paste(use, function () {
    if (!$('paste')) help();
    $('paste').scrollIntoView(); $('paste').focus(); toast('Paste your code in the box, then tap Put my notes back.');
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
  intake();
  var t = today(), list = open(t), board = $('board');
  $('today').textContent = long(t);
  board.textContent = '';
  if (!list.length) board.appendChild(el('div', 'empty', S.made[t] ? 'Every note is reviewed. Add another when something comes up.' : 'What did you say you would do today? Tap Add note and write it down.'));
  // only in an app that has never held a note, such as one just installed again
  if (!S.notes.length && !Object.keys(S.made).length) board.appendChild(btn('back', 'Had notes before? Put my notes back', putBack));
  list.forEach(function (n) { board.appendChild(slot(n)); });
  fit(list.length);
  $('review').textContent = list.length ? 'Review (' + list.length + ')' : 'Review';
  $('help').textContent = needsHome() ? 'Get the app' : 'How it works';
  calendar();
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
  b.setAttribute('aria-label', long(d) + ', ' + n + (n === 1 ? ' note' : ' notes'));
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

// one note, close up: to read and to edit. Deleting and keeping belong to the review only.
function look(n, after) {
  var done = after || close, s = screen('look');
  function edit() { write(n, function () { look(n, after); }, done); }
  hush();
  bar(s, '', btn('btn', 'Back', done), btn('btn yellow', 'Edit', edit));
  var c = note(n, 'div', true); size(c, .62); c.classList.add('grow'); s.appendChild(c);
  s.onclick = function (e) { if (e.target === s) done(); };
  keys = function (e) { if (e.key === 'Escape') done(); };
}

// after: where Save and Cancel go. away: where a tap outside the note goes, which also saves.
function write(old, after, away) {
  var t = today(), done = after || close, s = screen('writing'), box = el('textarea', 'words');
  var n = old || { day: t, due: t, n: (S.made[t] || 0) + 1 };
  if (!old) S.made[t] = n.n; // so the note already reads "3 of 3" while it is written
  box.maxLength = 600; box.value = old ? old.text : ''; box.placeholder = 'Write it down…'; box.setAttribute('aria-label', 'Your note');
  function out() { if (!old) S.made[t]--; done(); }
  bar(s, old ? 'Your note' : 'New note', btn('btn', 'Cancel', out), btn('btn green', 'Save', function () {
    if (box.value.trim()) store(done); else box.focus();
  }));
  function store(go) {
    var text = box.value.trim();
    if (old) { old.text = text; save(); go(); return; }
    var now = today(); // the day may have turned while writing
    if (now !== t) { S.made[t]--; n = { day: now, due: now, n: (S.made[now] || 0) + 1 }; S.made[now] = n.n; }
    n.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); n.text = text;
    S.notes.push(n);
    if (!save()) { S.notes.pop(); S.made[n.day]--; t = n.day; S.made[t]++; return; }
    go(); $('board').scrollTop = 1e6;
  }
  var c = note(n, 'div', true, box); size(c, .46); s.appendChild(c); s.scrollTop = 0;
  s.appendChild(el('p', 'say', 'Tap anywhere outside the note to save it.'));
  s.onclick = function (e) {
    for (var x = e.target; x && x !== s; x = x.parentNode) if (x === c || x.tagName === 'BUTTON') return;
    if (box.value.trim()) store(away || done); else if (old) (away || done)(); else out();
  };
  keys = function (e) { if (e.key === 'Escape') out(); };
  box.focus();
}

function dayScreen(d) {
  var s = screen(), l = onDay(d);
  bar(s, long(d), btn('btn', 'Back', close));
  if (!l.length) s.appendChild(el('div', 'empty', d < today() ? 'Nothing is left from this day.' : 'No notes for this day yet.'));
  var w = el('div', 'list');
  l.forEach(function (n) { var x = slot(n); x.firstChild.firstChild.onclick = function () { look(n, function () { dayScreen(d); }); }; w.appendChild(x); });
  s.appendChild(w); keys = function (e) { if (e.key === 'Escape') close(); };
}

// ---- review, one note at a time
function review() {
  var ids = open(today()).map(function (n) { return n.id; }), at = 0;
  function get(id) { return S.notes.filter(function (n) { return n.id === id; })[0]; }
  function show() {
    var s = screen('reviewing'), n = get(ids[at]);
    if (at >= ids.length) {
      bar(s, '');
      var e = el('div', 'end');
      e.appendChild(el('p', '', ids.length ? 'All reviewed. Now go and keep your word.' : 'Nothing to review right now.'));
      e.appendChild(el('small', '', '“Let your ‘Yes’ be ‘Yes’ and your ‘No’ be ‘No.’” Matthew 5:37'));
      e.appendChild(btn('btn green', 'Finish', function () { hush(); close(); })); s.appendChild(e);
      keys = function (k) { if (k.key === 'Escape') close(); };
      return;
    }
    bar(s, 'Note ' + (at + 1) + ' of ' + ids.length, btn('btn', 'Stop', close));
    var c = note(n, 'div', true), stamp = el('div', 'stamp'); c.id = 'card'; c.appendChild(stamp); size(c, .5); s.appendChild(c);
    var w = el('div', 'ways');
    var l = btn('btn blue', '← Keep', function () { fly(-1); }), r = btn('btn green', 'Done →', function () { fly(1); });
    l.appendChild(el('small', '', 'for another day')); r.appendChild(el('small', '', 'action item made'));
    w.appendChild(l); w.appendChild(r); s.appendChild(w);
    s.appendChild(el('p', 'say', 'Put it in your schedule, then swipe right to delete it. Or swipe left to keep it for the day it matters.'));
    drag(c, stamp, fly);
    var gone = false;
    function fly(way) {
      if (gone) return; gone = true;
      c.style.transition = 'transform .2s'; c.style.transform = 'translateX(' + way * 130 + '%) rotate(' + way * 14 + 'deg)';
      setTimeout(function () { if (c.parentNode) (way > 0 ? drop : keep)(n); }, 190);
    }
    keys = function (k) { if (k.key === 'ArrowLeft') fly(-1); else if (k.key === 'ArrowRight') fly(1); else if (k.key === 'Escape') close(); };
  }
  function drop(n) {
    var i = S.notes.indexOf(n), was = at;
    S.notes.splice(i, 1); save(); at++; show();
    toast('Note deleted', function () { S.notes.push(n); save(); at = was; show(); });
  }
  function keep(n) {
    pick(n, function (d) {
      var old = n.due, was = at;
      n.due = d; save(); at++; show();
      toast('Kept for ' + long(d), function () { n.due = old; save(); at = was; show(); });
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
    stamp.textContent = dx > 0 ? 'Done, delete it' : 'Keep for another day'; stamp.style.opacity = Math.min(1, Math.abs(dx) / 70);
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
      c.appendChild(el('span', '', date(d).getDate())); c.appendChild(minis(d, tiny() ? 3 : 6, ' notes', n));
      c.setAttribute('aria-label', long(d) + (on ? ', ' + on + (on === 1 ? ' note' : ' notes') : '')); c.disabled = d < t; if (!inside && c.disabled) c.style.visibility = 'hidden';
      return c;
    }).forEach(function (w) { s.appendChild(w); });
    s.appendChild(el('p', 'say', 'Tap the day this note matters. The little squares are notes already on that day.'));
    keys = function (e) { if (e.key === 'Escape') cancel(); };
  })();
}

// ---- how it works, and a copy of the notes
function apple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function needsHome() { return !navigator.standalone && !(window.matchMedia && matchMedia('(display-mode: standalone)').matches) && (apple() || /Android/.test(navigator.userAgent)); }
function help() {
  var s = screen('how');
  bar(s, 'How it works', btn('btn', 'Back', close));
  function h(x) { s.appendChild(el('h2', '', x)); }
  function p(x) { s.appendChild(el('p', '', x)); }
  function ol(a) { var o = el('ol'); a.forEach(function (x) { o.appendChild(el('li', '', x)); }); s.appendChild(o); }
  if (needsHome()) {
    h('First, get the app');
    p('It is free, and WordKeeper is inside it. The next page shows you what to tap.');
    var get = el('a', 'btn', 'Get the app'); get.href = '../app/#get'; get.style.cssText = 'display:block;text-align:center;text-decoration:none;color:inherit;margin:14px 0'; s.appendChild(get);
    if (apple()) p('This matters because Safari can clear a website’s notes after about a week without a visit. The app keeps them, and works without internet. If you already wrote notes here, tap Save my progress first, then tap Store a code in the app.');
  }
  h('Each day');
  ol(['In the morning, open it and look at your day.', 'All day, tap Add note when something happens or you say you will do something.', 'In the evening, tap Review. Put each note in your schedule and swipe right to delete it, or swipe left and choose the day it matters.']);
  p('A note you haven’t reviewed stays on the board until you do. “2 of 5” means the second of five notes made that day.');
  h('Keep a copy');
  p(SaveCode.inside('wordkeeper') ? 'WordKeeper saves itself in the Carrier Inspiration app after every change. You don’t need to tap anything.' : 'Open WordKeeper in the Carrier Inspiration app and it saves itself after every change.');
  p(SaveCode.inside('wordkeeper') ? 'Your saves are in the app under My saves, on this phone only. In case you ever lose or change your phone, tap Keep a spare copy there. It holds your notes, so share it only with someone who may read them.' : 'To bring the notes from here into that app, tap Save my progress, then tap Store a code in the app. What you copy holds your notes, so share it only with someone who may read them.');
  var box = el('textarea'); box.id = 'paste'; box.placeholder = 'If the button can’t paste by itself, paste your code here'; box.setAttribute('aria-label', 'Save code');
  var w = el('div', 'two');
  w.appendChild(btn('btn yellow', 'Save my progress', keepCode));
  w.appendChild(btn('btn blue', 'Put my notes back', putBack));
  s.appendChild(box); s.appendChild(w);
  h('Colors show the day it was made');
  var k = el('div', 'key'); DAY.forEach(function (d, i) { var x = el('span'), c = el('i'); c.style.background = COLOR[i]; x.appendChild(c); x.appendChild(document.createTextNode(d)); k.appendChild(x); }); s.appendChild(k);
  h('Symbols show the month');
  s.appendChild(months());
  p('From Carrier Inspiration Ministries.');
  keys = function (e) { if (e.key === 'Escape') close(); };
}

$('add').onclick = function () { hush(); write(); };
$('review').onclick = review;
$('help').onclick = help;
$('code').onclick = keepCode;
if (SaveCode.housed()) { // opened inside the Carrier Inspiration app, where there is no back button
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
document.addEventListener('visibilitychange', function () { if (document.hidden) autosave(); else wake(); }); window.addEventListener('pagehide', autosave); window.addEventListener('focus', wake); setInterval(wake, 30000);
window.addEventListener('resize', function () { if (!$('layer').firstChild) draw(); });
window.addEventListener('storage', function (e) { if ($('layer').firstChild) return; if (e.key === KEY) S = load(); if (e.key === KEY || e.key === PUT) draw(); });
draw(); autosave();
if (broken) toast('This browser is not saving notes. Turn off Private Browsing.');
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
