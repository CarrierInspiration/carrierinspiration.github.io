// The Carrier Inspiration Ministries app: opens the ministry's apps and keeps their saves in this phone's own storage; nothing is sent anywhere.
// Its saving part was first an app named Storehouse, so its storage key and the shared code keep that name.
// Kept to plain JavaScript that iPhones from about iOS 11 can run. How a code is built: ../savecode.js in the project folder.
(function () {
'use strict';
var KEY = 'storehouse.v1';
var many = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };
// key: where the app keeps its progress, read directly on phones where the apps share storage. shown: listed before anything is stored.
// wrap: from that storage to a code's data. count: how much is in a save, 0 for nothing.
// join: adds what data d has to storage o and takes nothing away; the same rules as the app's own Restore my progress.
function union(a, b, key) { var have = {}; a = (a || []).slice(); a.forEach(function (x) { have[key(x)] = 1; }); (b || []).forEach(function (x) { if (!have[key(x)]) { have[key(x)] = 1; a.push(x); } }); return a; }
// Number Your Days' blocks, the same rule as joinBlocks in its app.js: a starter block nobody changed (sample) stays only if both sides have it.
function blocks(here, there) {
  there = there || []; if (!here) return there;
  var mine = function (b) { return !b.sample; }, id = function (b) { return String(b.id); }, have = {}, both = {};
  var real = union(here.filter(mine), there.filter(mine), id);
  real.forEach(function (b) { have[b.id] = 1; }); there.forEach(function (b) { if (b.sample) both[b.id] = 1; });
  return real.concat(here.filter(function (b) { return b.sample && both[b.id] && !have[b.id]; }));
}
var APPS = {
  spelldaspeech: { name: 'SpelldaSpeech', url: '../spelldaspeech/', key: 'spelldaspeech.progress.v1', shown: true, line: 'It all starts with one word, the Word of God', unit: 'word',
    wrap: function (o) { return { known: o.known || [], own: o.own || [] }; },
    join: function (o, d) { var low = function (w) { return String(w).toLowerCase(); }; o.known = union(o.known, d.known, String); o.own = union(o.own, d.own, low); },
    count: function (d) { var s = {}; (d.known || []).concat(d.own || []).forEach(function (w) { s[String(w).toLowerCase()] = 1; }); return Object.keys(s).length; } },
  wordkeeper: { name: 'WordKeeper', url: '../wordkeeper/', key: 'wordkeeper.v1', shown: true, line: 'Let your yes be yes', unit: 'word',
    // gone: only its Established words (done) go into a save; the deleted ones do not. WordKeeper's parts() makes the same.
    wrap: function (o) { var d = { wordkeeper: 1, notes: o.notes || [], made: o.made || {} }, g = (o.gone || []).filter(function (n) { return n && n.done; }); if (g.length) d.gone = g; return d; },
    join: function (o, d) {
      var id = function (n) { return String(n && n.id); }, done = (o.gone || []).filter(function (n) { return n && n.done; }).map(id);
      d.notes = d.notes.filter(function (n) { return done.indexOf(id(n)) < 0; }); // established here since that save
      o.notes = union(o.notes, d.notes, id); o.made = o.made || {};
      var day = o.notes.map(id), more = (d.gone || []).filter(function (n) { return day.indexOf(id(n)) < 0; });
      if (more.length) o.gone = union(o.gone, more, id);
      Object.keys(d.made || {}).forEach(function (k) { o.made[k] = Math.max(o.made[k] || 0, d.made[k]); });
    },
    count: function (d) { return (d.notes || []).length + (d.gone || []).length; } },
  'number-your-days': { name: 'Number Your Days', url: '../number-your-days/', key: 'number_your_days_v4', shown: true, line: 'Make every day count', unit: 'block',
    wrap: function (o) { return { days: 1, logBlocks: o.logBlocks || [], planBlocks: o.planBlocks || [], todos: o.todos || [], taken: o.taken || [], planView: o.planView, splitRatio: o.splitRatio }; },
    join: function (o, d) {
      o.logBlocks = blocks(o.logBlocks, d.logBlocks); o.planBlocks = blocks(o.planBlocks, d.planBlocks);
      // a to-do that got its time is a block with the same id
      var has = {}; o.planBlocks.forEach(function (b) { has[b.id] = 1; });
      o.todos = blocks(o.todos, d.todos).filter(function (t) { return !has[t.id]; }); o.taken = union(o.taken, d.taken, String);
      o.planView = o.planView || d.planView; o.splitRatio = o.splitRatio || d.splitRatio;
    },
    count: function (d) { return (d.logBlocks || []).concat(d.planBlocks || [], d.todos || []).filter(function (b) { return !b.sample; }).length; } },
  // the same as wrap, join and count in count-the-cost/core.js, so change both together
  'count-the-cost': { name: 'Count the Cost', url: '../count-the-cost/', key: 'count_the_cost_v1', shown: true, line: 'Plan before you build', unit: 'line',
    wrap: function (o) { if (o.ui && o.ui.demo) return { cost: 1 }; return { cost: 1, currency: o.currency, split: o.split, cats: o.cats, items: o.items, months: o.months, tx: o.tx, taken: o.taken, worth: o.worth }; },
    join: function (o, d) {
      var me = this, id = function (x) { return String(x.id); }, sum = function (a) { return (a || []).reduce(function (x, y) { return x + y; }, 0); };
      function spread(a, n) { var out = [], i, j, k; if (a.length >= n) { k = a.length / n; for (i = 0; i < n; i++) out.push(sum(a.slice(i * k, (i + 1) * k))); return out; } k = n / a.length; a.forEach(function (v) { var part = Math.floor(v / k); for (j = 0; j < k; j++) out.push(j < k - 1 ? part : v - part * (k - 1)); }); return out; }
      if (o.ui && o.ui.demo) Object.keys(o).forEach(function (k) { delete o[k]; }); // real progress takes the place of the example numbers
      o.cost = 1; if (!me.count(o)) { o.currency = d.currency; o.split = d.split; }
      ['cats', 'items'].forEach(function (k) { var there = {}; (d[k] || []).forEach(function (x) { there[x.id] = x; }); o[k] = union((o[k] || []).map(function (x) { var t = there[x.id]; return x.sample && t && !t.sample ? t : x; }), d[k], id); });
      o.months = o.months || {}; Object.keys(d.months || {}).forEach(function (m) {
        var h = o.months[m], t = d.months[m];
        if (!h || !Object.keys(h.plan).some(function (i) { return sum(h.plan[i]); })) { o.months[m] = t; return; }
        Object.keys(t.plan).forEach(function (i) { if (!sum(h.plan[i])) h.plan[i] = spread(t.plan[i], h.split); });
      });
      o.tx = union(o.tx, d.tx, id); var live = {}; o.tx.forEach(function (x) { live[x.id] = 1; }); o.gone = (o.gone || []).filter(function (x) { return !live[x.id]; });
      o.taken = union(o.taken, d.taken, String); o.worth = o.worth || {}; Object.keys(d.worth || {}).forEach(function (m) { if (!o.worth[m]) o.worth[m] = d.worth[m]; });
    },
    count: function (d) { var n = (d.tx || []).length + Object.keys(d.worth || {}).length; Object.keys(d.months || {}).forEach(function (m) { var p = d.months[m].plan; Object.keys(p).forEach(function (i) { if (p[i].some(function (v) { return v; })) n++; }); }); return n; } },
  quest: { name: 'Website Quest', url: '../quest/', key: 'website-quest-v1', shown: false, line: 'Build the ministry website', unit: 'answer',
    wrap: function (o) { return o; },
    join: function (o, d) {
      function add(a, b, k) { a[k] = a[k] || {}; Object.keys(b[k] || {}).forEach(function (x) { if (!(x in a[k])) a[k][x] = b[k][x]; }); }
      ['ticks', 'told', 'asked', 'pass'].forEach(function (k) { add(o, d, k); });
      var c = o.conn = o.conn || {}, e = d.conn || {}; ['del', 'edit', 'ok'].forEach(function (k) { add(c, e, k); });
      if (e.add && (c.add || '').indexOf(e.add) < 0) c.add = (c.add ? c.add + '\n' : '') + e.add;
      if (!c.sent && e.sent) c.sent = e.sent;
      if (!o.lit && d.lit) o.lit = d.lit;
    },
    count: function (d) { var c = d.conn || {}, n = c.add ? 1 : 0; [d.ticks, d.asked, d.pass, c.del, c.edit, c.ok].forEach(function (x) { n += Object.keys(x || {}).length; }); return n; } }
};
// The first screen, by topic: name, what is in it, where its heading goes, what that says, and a line for a topic without apps.
// In a topic, a text is an app in APPS; a pair is one that isn't open yet: add it to APPS and put its id here when it opens. A third text is a page to open.
var TOPICS = [
  ['Education', ['spelldaspeech', ['Living Words', 'Write the Word on your heart']], '../education/#map', 'See the map'],
  ['Zambian Disciple Movement', ['wordkeeper', 'number-your-days', 'count-the-cost'], '../disciple-movement/', 'See the map'],
  ['Project PNEUMA', [['Vessel', 'Ready for the Master’s use']], '../project-pneuma/', 'See the page', 'A plan to stand behind those who serve'],
  ['Clayworks', [['Clay course', 'Shape clay that sings for joy to the Lord', '../clayworks/learn/']], '../clayworks/', 'See the page'],
  ['Digital Business Setup', [], '../business/', 'See the page', 'Put a small business online'],
  ['Website', ['quest']] // see SHOW
];
function app(id) { return APPS[id] || { name: id.charAt(0).toUpperCase() + id.slice(1), unit: 'item', count: function () { return -1; } }; }

var SaveCode = {
  sum: function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); },
  pack: function (id, data) { var b = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/=+$/, ''); return 'CIM1.' + id + '.' + b + '.' + SaveCode.sum(id + b); },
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
  }
};
// SpelldaSpeech's own code: how many words are in it, or -1 when it isn't whole. See src/lib/progress.ts there.
function sds(body) {
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', by = [], buf = 0, c = 0, i, a = 1, b = 0;
  for (i = 0; i < body.length; i++) { buf = (buf << 5) | A.indexOf(body[i]); c += 5; if (c >= 8) { c -= 8; by.push((buf >> c) & 255); } buf &= (1 << c) - 1; }
  for (i = 2; i < by.length; i++) { a = (a + by[i]) % 251; b = (b + a) % 251; }
  if (by.length < 3 || by[0] !== a || by[1] !== b) return -1;
  var n = 0, used = by[2], own = '';
  for (i = 3; i < 3 + used; i++) for (var x = by[i]; x; x >>= 1) n += x & 1;
  for (; i < by.length; i++) own += String.fromCharCode(by[i]);
  return n + own.split(' ').filter(Boolean).length;
}
// Every whole code in a text: [{id, code, n, data}]. n is how much is saved, or -1 when that isn't known. No data in SpelldaSpeech's own kind.
function find(text) {
  function scan(t) {
    var out = [], m, re = /CIM1\.([a-z0-9-]+)\.([A-Za-z0-9+\/]+)\.([0-9a-f]{8})/g, rest = t;
    while ((m = re.exec(t))) {
      rest = rest.replace(m[0], ' ');
      if (SaveCode.sum(m[1] + m[2]) !== m[3]) continue;
      try { var o = JSON.parse(decodeURIComponent(escape(atob(m[2])))); out.push({ id: m[1], code: m[0], n: app(m[1]).count(o), data: o }); } catch (e) {}
    }
    re = /SDS1([A-Z2-7]+)/g; rest = rest.toUpperCase();
    while ((m = re.exec(rest))) { var n = sds(m[1]); if (n >= 0) out.push({ id: 'spelldaspeech', code: m[0], n: n }); }
    return out;
  }
  var got = scan(text);
  if (!got.length) got = scan(text.replace(/\s+/g, ''));
  if (!got.length) try { // WordKeeper's first kind of copy
    var o = JSON.parse(text); if (o && o.wordkeeper && Array.isArray(o.notes)) got = [{ id: 'wordkeeper', code: SaveCode.pack('wordkeeper', APPS.wordkeeper.wrap(o)), n: o.notes.length, data: o }];
  } catch (e) {}
  return got;
}

// ---- storage: apps[id] is a list of {code, at, n, self}, newest first; self is 1 when it was saved without a tap. last[id]: when it was last found up to date.
// The apps write here too (SaveCode.auto), so it is read again before every change.
var S = { apps: {} };
function load() { try { var was = JSON.parse(localStorage.getItem(KEY) || '{}'); if (was.apps) S = was; return true; } catch (e) { return false; } }
if (!load()) { try { localStorage.setItem(KEY + '.unreadable', localStorage.getItem(KEY)); } catch (x) {} }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
function stored() { return Object.keys(S.apps).filter(function (id) { return S.apps[id].length; }); }
// Everything saved, as codes. An app with a restored code it hasn't picked up yet gives both that and what it holds itself.
function bundle() {
  var c = stored().map(function (id) { return S.apps[id][0].code; });
  collect().forEach(function (x) { if (waiting(x.id) && c.indexOf(x.code) < 0) c.push(x.code); });
  c.sort(function (a, b) { return a.slice(0, 4) < b.slice(0, 4) ? 1 : -1; }); // SDS1 first
  return c.join('\n');
}
// SHARED: the apps opened from here keep their progress in this storage for good. Not in an iPhone's browser. This app's Home Screen copy covers the
// whole site. Its first address ends in ?home=2 (?home=1: a Storehouse that was added on December 29, with the old picture).
function installed() { return navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
function apple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || (/Mac/.test(navigator.platform) && !/Chrome|Firefox/.test(navigator.userAgent) && installed()); }
var IOS = apple(), LOOSE = IOS && !installed(), HOUSE = false, OLD = false; // LOOSE: open in the browser, not from the Home Screen
if (installed()) try {
  var from = /[?&]home=([12])/.exec(location.search); if (from) sessionStorage.setItem('cim.house', '1');
  if (from && from[1] === '1') sessionStorage.setItem('cim.old', '1');
  HOUSE = sessionStorage.getItem('cim.house') === '1'; OLD = sessionStorage.getItem('cim.old') === '1';
} catch (e) {}
var SHARED = !LOOSE;
// The quest page isn't public, so the app shows it only to whoever added it from there (?with=quest, see quest.webmanifest) or has a save of it.
var SHOW = {}; try { if (/[?&]with=quest/.test(location.search)) localStorage.setItem('cim.show.quest', '1'); SHOW.quest = localStorage.getItem('cim.show.quest'); } catch (e) {}
function waiting(id) { try { return localStorage.getItem('cim.put.' + id) !== null; } catch (e) { return false; } }
// Stores each app that changed, without being asked.
function gather() {
  if (!SHARED) return;
  var before = JSON.stringify(S), got = false;
  collect().forEach(function (x) {
    if (waiting(x.id)) return;
    SaveCode.file(S, x.id, x.code, x.n, true); got = true;
  });
  if (got && !save()) S = JSON.parse(before);
}
function and(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
// Puts each code straight into its app: adds what is missing there, and changes or removes nothing. Returns what to tell the person.
// SpelldaSpeech's own kind of code can only be read there, so it is left where SpelldaSpeech looks when it opens.
function restore(list) {
  load(); gather();
  var done = [], empty = [], undo = [];
  function set(k, v) { undo.push([k, localStorage.getItem(k)]); localStorage.setItem(k, v); }
  function tell(a, id) { var n = app(id).name; if (a.indexOf(n) < 0) a.push(n); }
  try {
    list.forEach(function (x) {
      if (x.n === 0) return tell(empty, x.id);
      var a = APPS[x.id], o = null, was, bad = false;
      if (a && x.data) {
        was = localStorage.getItem(a.key);
        if (was) try { o = JSON.parse(was); } catch (e) { bad = true; }
        if (!bad) { o = o || (x.id === 'wordkeeper' ? { wordkeeper: 1 } : {}); a.join(o, a.wrap(x.data)); set(a.key, JSON.stringify(o)); return tell(done, x.id); }
      }
      if (a) set('cim.put.' + x.id, x.code);
      SaveCode.file(S, x.id, x.code, x.n, false); set(KEY, JSON.stringify(S)); tell(done, x.id);
    });
  } catch (e) {
    undo.reverse().forEach(function (u) { try { if (u[1] === null) localStorage.removeItem(u[0]); else localStorage.setItem(u[0], u[1]); } catch (x) {} });
    load(); draw(); return 'This phone did not save that. Turn off Private Browsing, or free some space.';
  }
  draw();
  return done.length ? 'Your progress is back in ' + and(done) + '.' : 'There is no progress in that code for ' + and(empty) + ', so nothing was changed.';
}

// ---- small helpers
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function pic(id) { var i = el('img'); i.src = APPS[id] ? id + '.png' : 'icon-192.png'; i.alt = ''; return i; }
var timer; function toast(t) { var x = $('toast'); x.textContent = t; x.className = 'on'; clearTimeout(timer); timer = setTimeout(function () { x.className = ''; renew(); }, 6000); }
function when(t) {
  var d = new Date(t), n = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
  var h = d.getHours() % 12 || 12, m = d.getMinutes(), time = h + ':' + (m < 10 ? '0' : '') + m + (d.getHours() < 12 ? ' AM' : ' PM');
  if (d.toDateString() === n.toDateString()) return 'today, ' + time;
  if (d.toDateString() === y.toDateString()) return 'yesterday, ' + time;
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '') + ', ' + time;
}
function size(id, s) { return s.n >= 0 ? many(s.n, app(id).unit) + ', ' : ''; }
function copy(text, yes) {
  var a = document.createElement('textarea'), ok = false;
  a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(a); a.select(); a.setSelectionRange(0, text.length);
  try { ok = document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(a);
  if (ok) return yes();
  function no() { byHand(text); }
  if (!navigator.clipboard || !navigator.clipboard.writeText) return no();
  navigator.clipboard.writeText(text).then(yes, no);
}

// ---- screens over the main one
var back;
function screen(title) {
  var l = $('layer'), s = el('div', 'screen'), d = el('div');
  if (!l.firstChild) back = document.activeElement;
  $('toast').className = ''; l.textContent = ''; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', title);
  d.appendChild(el('h2', '', title)); s.appendChild(d); l.appendChild(s);
  document.body.style.overflow = 'hidden';
  return d;
}
function close() { $('layer').textContent = ''; document.body.style.overflow = ''; renew(); if (back && document.contains(back)) back.focus(); }
function end(d, text) { d.appendChild(btn('btn two wide', text || 'Back', close)); }
function p(d, t) { d.appendChild(el('p', '', t)); }
function ol(d, a) { var o = el('ol'); a.forEach(function (x) { o.appendChild(el('li', '', x)); }); d.appendChild(o); }
function byHand(text) {
  var d = screen('Copy this'), b = el('textarea'); p(d, 'Hold the text, tap Select All, then Copy.');
  b.readOnly = true; b.value = text; d.appendChild(b); end(d); b.focus(); b.setSelectionRange(0, text.length);
}
// Restore progress: takes the text that Save progress copied, or a code from one app.
function restoring() {
  var d = screen('Restore progress'), b = el('textarea'), bad = el('p');
  function use(t) { var got = find(t); if (got.length) { close(); toast(restore(got)); } return got.length; }
  p(d, 'Copy the code you kept, then paste it here. It adds your progress to your apps and deletes nothing.');
  if (navigator.clipboard && navigator.clipboard.readText) d.appendChild(btn('btn wide', 'Paste my code', function () {
    asking = true; bad.textContent = '';
    navigator.clipboard.readText().then(function (t) { asking = false; if (!use(t)) bad.textContent = 'What you last copied isn’t a save code. Copy your code again, then tap Paste my code.'; },
      function () { asking = false; bad.textContent = 'Hold your finger in the box, then tap Paste.'; b.focus(); });
  }));
  b.setAttribute('aria-label', 'Your code'); b.placeholder = 'Or hold here and tap Paste'; b.setAttribute('autocapitalize', 'none'); b.spellcheck = false;
  b.oninput = function () { bad.textContent = ''; if (b.value.trim() && !use(b.value)) bad.textContent = 'That code isn’t whole. Copy all of it, then paste it again.'; };
  bad.setAttribute('role', 'alert'); d.appendChild(bad); d.appendChild(b);
  if (stored().length) d.appendChild(btn('small', 'Go back to an earlier day', earlier));
  end(d);
}
// A newer version is on the phone: show it, but never while a screen, a message or the phone's Paste question is open.
var newer = false, asking = false;
function renew() { if (newer) setTimeout(function () { if (!asking && !$('layer').firstChild && $('toast').className !== 'on') { newer = false; location.reload(); } }, 400); }
// Where the storage is shared: read each app's progress without any copying.
function collect() {
  return Object.keys(APPS).map(function (id) {
    try { var o = JSON.parse(localStorage.getItem(APPS[id].key)); if (!o) return null; var d = APPS[id].wrap(o); return { id: id, code: SaveCode.pack(id, d), n: APPS[id].count(d) }; } catch (e) { return null; }
  }).filter(function (x) { return x && x.n; });
}
function earlier() {
  var d = screen('Earlier days');
  p(d, 'Your apps keep your last 14 days. Bring back adds what you had that day, and deletes nothing.');
  stored().forEach(function (id) {
    d.appendChild(el('h2', '', app(id).name));
    S.apps[id].forEach(function (s) {
      var r = el('div', 'row'); r.appendChild(el('span', '', size(id, s) + when(s.at)));
      r.appendChild(btn('btn two', 'Bring back', function () { var got = find(s.code); close(); toast(restore(got)); })); d.appendChild(r);
    });
  });
  end(d);
}
// Save progress: one code for all the apps, to keep outside this app. The apps save themselves inside it.
function saving() {
  load(); gather();
  var t = bundle(), text = 'My CIM App progress, ' + new Date().toDateString() + '. To get it back, copy all of this, open the CIM App and tap Restore progress.\n' + t;
  if (!t) return toast('Nothing to save yet. Use one of the apps first.');
  copy(text, function () {
    var d = screen('Your code is copied');
    p(d, 'It holds your progress from ' + and(stored().map(function (id) { return app(id).name; })) + '.');
    ol(d, ['Open Notes, or a message to yourself.', 'Hold your finger on the page and tap Paste.']);
    p(d, 'If you ever lose this app or change your phone, copy it from there and tap Restore progress.');
    p(d, 'On this phone, your apps save themselves after every change.');
    var own = [['wordkeeper', 'your WordKeeper words'], ['number-your-days', 'your days'], ['count-the-cost', 'your budget']].filter(function (x) { return (S.apps[x[0]] || []).length; }).map(function (x) { return x[1]; });
    if (own.length) p(d, 'The code holds ' + and(own) + ', so share it only with people who may read them.');
    end(d, 'Done');
    if (navigator.share) d.insertBefore(btn('btn wide', 'Send it to Notes or a message', function () { navigator.share({ text: text }).catch(function () {}); }), d.lastChild);
  });
}

// An app opened inside this one for the first time is empty, even when the person already uses it from its own picture.
function isNew(id) { try { return IOS && HOUSE && !waiting(id) && !localStorage.getItem('cim.new.' + id) && localStorage.getItem(APPS[id].key) === null; } catch (e) { return false; } }
function firstTime(id) {
  var n = app(id).name, d = screen('Do you already use ' + n + '?');
  p(d, 'If you used ' + n + ' before you added this app, bring your ' + (id === 'wordkeeper' ? 'words' : 'progress') + ' in first.');
  d.appendChild(el('h2', '', 'Yes, bring it in'));
  ol(d, ['Open ' + n + ' where you used it before: its own picture on your Home Screen, or Safari.', (id === 'spelldaspeech' ? 'Tap My words, then ' : id === 'quest' ? 'Under How to play, tap ' : 'Tap ') + 'Save my progress.', 'Come back here and tap Restore progress.']);
  d.appendChild(btn('btn wide', 'Restore progress', restoring));
  d.appendChild(el('h2', '', 'No, it is new'));
  var o = el('a', 'btn two wide', 'Open ' + n); o.href = app(id).url; o.onclick = function () { try { localStorage.setItem('cim.new.' + id, '1'); } catch (e) {} }; d.appendChild(o);
  end(d);
}

function fresh(id) { return when(Math.max(S.apps[id][0].at, (S.last || {})[id] || 0)); }
var ask = null; // Android's own install question, once Chrome offers it
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; draw(); });
window.addEventListener('appinstalled', function () { ask = null; draw(); });
// How to get this app on the phone in hand. Every "Get the app" callout on the site leads here (/app/#get).
var DRAW = {
  share: '<path d="M12 15V3M8 6.500l4-3.500 4 3.500M7 10H5v11h14V10h-2"/>', add: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>',
  dots: '<path d="M12 5v.01M12 12v.01M12 19v.01"/>', tree: ''
};
function guide(n, list) {
  var o = el('ol', 'guide');
  list.forEach(function (x) {
    var li = el('li'), i;
    if (x[0] === 'tree') { i = el('img'); i.src = 'icon-192.png'; i.alt = ''; li.appendChild(i); }
    else li.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true">' + DRAW[x[0]] + '</svg>');
    li.appendChild(el('span', '', x[1])); o.appendChild(li);
  });
  n.appendChild(o);
}
function getApp() {
  var n = el('div', 'card note'), u = navigator.userAgent, droid = /Android/.test(u), here = 'carrierinspiration.github.io/app/';
  // opened inside Facebook, WhatsApp and the like, which can't add an app to the phone
  var caged = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|TikTok|musical_ly|BytedanceWebview|Snapchat|LinkedInApp|Twitter|; wv\)/.test(u) || (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u));
  n.id = 'get'; n.appendChild(el('b', '', 'Get the CIM App Library'));
  if (caged && (IOS || droid)) {
    var to = IOS ? 'Safari' : 'Chrome';
    p(n, 'First, open this page in ' + to + '. Then it shows you what to tap.');
    if (droid) { var o = el('a', 'btn wide', 'Open in Chrome'); o.href = 'intent://' + here + '#Intent;scheme=https;package=com.android.chrome;end'; n.appendChild(o); }
    n.appendChild(btn(droid ? 'btn two wide' : 'btn wide', 'Copy the link', function () { copy('https://' + here, function () { toast('Copied. Open ' + to + ' and paste it at the top or bottom, where the address goes.'); }); }));
    return n;
  }
  p(n, 'Carry your inspiration with you. It’s free, and all our apps are inside it.');
  if (ask) n.appendChild(btn('btn wide', 'Add to my phone', function () { var q = ask; ask = null; q.prompt(); draw(); }));
  else if (IOS) guide(n, [['share', 'Tap the Share button, the square with an arrow. If you don’t see it, tap the three dots first.'], ['add', 'Scroll down and tap Add to Home Screen. Then tap Add.'], ['tree', 'Open the CIM App Library, the tree on your Home Screen.']]);
  else if (droid) guide(n, [['dots', 'Tap the three dots at the top of the screen.'], ['add', 'Tap Add to Home screen or Install app. Then tap Install.'], ['tree', 'Open the CIM App Library, the tree on your Home screen.']]);
  else p(n, 'On your phone, open ' + here + ' and it shows you what to tap.');
  if (IOS || droid) p(n, 'Already have it? Look for the tree on your Home Screen.');
  return n;
}
function draw() {
  load(); gather();
  var L = $('list'), f = $('first'), has = stored().length, n;
  f.textContent = L.textContent = '';
  $('how').hidden = installed(); // the film stays in the page, so drawing again doesn't stop it
  if (!installed()) { f.appendChild(getApp());
  } else if (IOS && OLD) {
    n = el('div', 'card note'); n.appendChild(el('b', '', 'This is now the CIM App, with the tree as its picture'));
    p(n, 'Everything works here already. If you’d like the tree on your Home Screen:');
    ol(n, (has ? ['Tap Save progress below.'] : []).concat(['In Safari, open carrierinspiration.github.io, tap Share, then Add to Home Screen.'], has ? ['Open the CIM App (the tree) and tap Restore progress. Check that everything is there.'] : [], ['Remove the old Storehouse picture.']));
    f.appendChild(n);
  }
  function one(id) {
    var a = S.apps[id] || [], c = el('a', 'app'), w = el('div');
    c.id = 'app-' + id; c.appendChild(pic(id));
    w.appendChild(el('b', '', app(id).name)); w.appendChild(el('span', '', app(id).line));
    if (a.length) w.appendChild(el('span', 'ok', 'Saved ' + fresh(id)));
    c.appendChild(w);
    c.href = app(id).url; c.onclick = function (e) { if (isNew(id)) { e.preventDefault(); firstTime(id); } };
    c.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>');
    return c;
  }
  function soon(x) {
    var c = el(x[2] ? 'a' : 'div', x[2] ? 'app' : 'app soon'), w = el('div'), i = el('img'); i.src = x[0].toLowerCase().replace(/ /g, '-') + '.png'; i.alt = ''; // drawn by ../icons/make.py
    c.appendChild(i); w.appendChild(el('b', '', x[0])); w.appendChild(el('span', '', x[1])); if (!x[2]) w.appendChild(el('span', 'later', 'Coming soon')); c.appendChild(w);
    if (x[2]) { c.href = x[2]; c.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>'); }
    return c;
  }
  TOPICS.forEach(function (t) {
    var here = t[1].filter(function (x) { return typeof x !== 'string' || APPS[x].shown || SHOW[x] || (S.apps[x] || []).length; });
    if (!here.length && !t[4]) return;
    var s = el('section'), h = el('h2'), k; s.appendChild(h);
    if (t[2]) {
      k = el('a', 'topic', t[0]); k.href = t[2]; k.insertAdjacentHTML('beforeend', '<span>' + t[3] + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></span>'); h.appendChild(k);
    } else h.textContent = t[0];
    if (t[4]) s.appendChild(el('p', 'about', t[4]));
    here.forEach(function (x) { s.appendChild(typeof x === 'string' ? one(x) : soon(x)); }); L.appendChild(s);
  });
  $('bar').hidden = LOOSE && !has;
  if (!LOOSE) { // the two buttons in plain words
    n = el('section', 'card how'); n.appendChild(el('h2', '', 'How to keep your progress safe'));
    p(n, 'Your apps save by themselves on this phone. You only need these two buttons in case you lose this app or change your phone.');
    n.appendChild(el('b', '', 'Save progress')); ol(n, ['Tap Save progress. It copies a code, which is a long line of letters and numbers.', 'Open Notes on your phone.', 'Hold your finger on the page, then tap Paste.']);
    p(n, 'Do this again now and then, so the code has your newest progress.');
    n.appendChild(el('b', '', 'Restore progress')); ol(n, ['Open Notes and copy the whole code.', 'Open this app and tap Restore progress.', 'Tap Paste my code. Everything in the code comes back.']);
    L.appendChild(n);
  }
  $('restore').disabled = LOOSE; // progress put into the browser would not be in the Home Screen app
}
$('save').onclick = saving;
$('restore').onclick = restoring;
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
window.addEventListener('storage', function (e) { if (e.key === KEY) draw(); });
window.addEventListener('pageshow', function (e) { if (e.persisted) arrive(); });
// An app's Save my progress comes here with #saved=<app>.
function arrive() {
  draw();
  if (location.hash === '#get') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} window.scrollTo(0, 0); return; }
  var m = /#saved=([a-z0-9-]+)/.exec(location.hash); if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (!SHARED) return;
  toast((S.apps[m[1]] || []).length ? app(m[1]).name + ' saved in the CIM App.' : app(m[1]).name + ' has nothing saved yet.');
}
window.addEventListener('hashchange', arrive);
arrive();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
if ('serviceWorker' in navigator) {
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', function () { newer = true; renew(); });
  navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).then(function (r) {
    // a Home Screen app can stay open for days, so look again each time it comes back
    document.addEventListener('visibilitychange', function () { if (!document.hidden) r.update().catch(function () {}); });
  }).catch(function () {});
}
})();
