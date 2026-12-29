// The Carrier Inspiration Ministries app: opens the ministry's apps and keeps their saves in this phone's own storage; nothing is sent anywhere.
// Its saving part was first an app named Storehouse, so its storage key and the shared code keep that name.
// Kept to plain JavaScript that iPhones from about iOS 11 can run. How a code is built: ../savecode.js in the project folder.
(function () {
'use strict';
var KEY = 'storehouse.v1';
var many = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };
// key: where the app keeps its progress, read directly on phones where the apps share storage. shown: listed before anything is stored.
// wrap: from that storage to a code's data. count: how much is in a save, 0 for nothing. where: the button in the app.
var APPS = {
  spelldaspeech: { name: 'SpelldaSpeech', url: '../spelldaspeech/', key: 'spelldaspeech.progress.v1', shown: true, line: 'It all starts with one word, the Word of God', unit: 'word', where: 'Tap My words, then ',
    wrap: function (o) { return { known: o.known || [], own: o.own || [] }; },
    count: function (d) { var s = {}; (d.known || []).concat(d.own || []).forEach(function (w) { s[String(w).toLowerCase()] = 1; }); return Object.keys(s).length; } },
  wordkeeper: { name: 'WordKeeper', url: '../wordkeeper/', key: 'wordkeeper.v1', shown: true, line: 'Keep your word', unit: 'note', where: 'On the first screen, or in How it works, tap ',
    wrap: function (o) { return { wordkeeper: 1, notes: o.notes || [], made: o.made || {} }; },
    count: function (d) { return (d.notes || []).length; } },
  quest: { name: 'Website Quest', url: '../quest/', key: 'website-quest-v1', shown: false, line: 'Build the ministry website', unit: 'answer', where: 'At the top, or under How to play, tap ',
    wrap: function (o) { return o; },
    count: function (d) { var c = d.conn || {}, n = c.add ? 1 : 0; [d.ticks, d.asked, d.pass, c.del, c.edit, c.ok].forEach(function (x) { n += Object.keys(x || {}).length; }); return n; } }
};
// The first screen, by topic: name, what is in it, where its heading goes, what that says, and a line for a topic without apps.
// In a topic, a text is an app in APPS; a pair is one that isn't open yet: add it to APPS and put its id here when it opens. A third text is a page to open.
var TOPICS = [
  ['Education', ['spelldaspeech', ['Living Words', 'Learn to write by hand']], '../education/#map', 'See the map'],
  ['Zambian Disciple Movement', ['wordkeeper', ['Number Your Days', 'Plan your day'], ['Count the Cost', 'Plan your money']], '../disciple-movement/', 'See the map'],
  ['Project PNEUMA', [['Vessel', 'Where donors and ministry workers meet']], '../pneuma/', 'See the page', 'The coin earned by serving'],
  ['Clayworks', [['Clay course', 'Learn to work with clay', '../clayworks/learn/']], '../clayworks/', 'See the page'],
  ['Digital Business Setup', [], '../#business', 'See the page', 'Put a small business online'],
  ['Website', ['quest']] // see SHOW
];
function app(id) { return APPS[id] || { name: id.charAt(0).toUpperCase() + id.slice(1), unit: 'item', where: 'Tap ', count: function () { return -1; } }; }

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
// Every whole code in a text: [{id, code, n}]. n is how much is saved, or -1 when that isn't known.
function find(text) {
  function scan(t) {
    var out = [], m, re = /CIM1\.([a-z0-9-]+)\.([A-Za-z0-9+\/]+)\.([0-9a-f]{8})/g, rest = t;
    while ((m = re.exec(t))) {
      rest = rest.replace(m[0], ' ');
      if (SaveCode.sum(m[1] + m[2]) !== m[3]) continue;
      try { out.push({ id: m[1], code: m[0], n: app(m[1]).count(JSON.parse(decodeURIComponent(escape(atob(m[2]))))) }); } catch (e) {}
    }
    re = /SDS1([A-Z2-7]+)/g; rest = rest.toUpperCase();
    while ((m = re.exec(rest))) { var n = sds(m[1]); if (n >= 0) out.push({ id: 'spelldaspeech', code: m[0], n: n }); }
    return out;
  }
  var got = scan(text);
  if (!got.length) got = scan(text.replace(/\s+/g, ''));
  if (!got.length) try { // WordKeeper's first kind of copy
    var o = JSON.parse(text); if (o && o.wordkeeper && Array.isArray(o.notes)) got = [{ id: 'wordkeeper', code: SaveCode.pack('wordkeeper', APPS.wordkeeper.wrap(o)), n: o.notes.length }];
  } catch (e) {}
  return got;
}

// ---- storage: apps[id] is a list of {code, at, n, self}, newest first; self is 1 when it was saved without a tap. last[id]: when it was last found up to date.
// spare: the codes in the last spare copy. The apps write here too (SaveCode.auto), so it is read again before every change.
var S = { apps: {}, spare: '' };
function load() { try { var was = JSON.parse(localStorage.getItem(KEY) || '{}'); if (was.apps) S = was; return true; } catch (e) { return false; } }
if (!load()) { try { localStorage.setItem(KEY + '.unreadable', localStorage.getItem(KEY)); } catch (x) {} }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
function stored() { return Object.keys(S.apps).filter(function (id) { return S.apps[id].length; }); }
function bundle() {
  var c = stored().map(function (id) { return S.apps[id][0].code; });
  c.sort(function (a, b) { return a.slice(0, 4) < b.slice(0, 4) ? 1 : -1; }); // SDS1 first
  return c.join('\n');
}
// SHARED: the apps' storage can be read here. True on Android and computers, and on an iPhone inside this app's Home Screen copy, which covers the
// whole site. Its first address ends in ?home=2 (?home=1: a Storehouse that was added on December 29, with the old picture).
function installed() { return navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
function apple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || (/Mac/.test(navigator.platform) && !/Chrome|Firefox/.test(navigator.userAgent) && installed()); }
var IOS = apple(), LOOSE = IOS && !installed(), HOUSE = false, OLD = false; // LOOSE: open in the browser, not from the Home Screen
if (installed()) try {
  var from = /[?&]home=([12])/.exec(location.search); if (from) sessionStorage.setItem('cim.house', '1');
  if (from && from[1] === '1') sessionStorage.setItem('cim.old', '1');
  HOUSE = sessionStorage.getItem('cim.house') === '1'; OLD = sessionStorage.getItem('cim.old') === '1';
} catch (e) {}
var SHARED = !IOS || HOUSE;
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
// Leaves each code where its app looks when it opens.
function leave(ids, codes) { try { ids.forEach(function (id, i) { localStorage.setItem('cim.put.' + id, codes[i]); }); return true; } catch (e) { return false; } }
// Files each code under its app. Returns what to tell the person.
function keep(list) {
  load();
  var before = JSON.stringify(S), done = [], empty = [];
  list.forEach(function (x) {
    if (x.n === 0) { empty.push(app(x.id).name); return; }
    SaveCode.file(S, x.id, x.code, x.n, false); done.push(app(x.id).name);
  });
  if (!save()) { S = JSON.parse(before); return 'This phone did not save that. Turn off Private Browsing, or free some space.'; }
  var into = SHARED ? list.filter(function (x) { return x.n !== 0 && APPS[x.id]; }) : [];
  var there = into.length && leave(into.map(function (x) { return x.id; }), into.map(function (x) { return x.code; }));
  draw();
  function and(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
  return done.length ? and(done) + ' stored' + (there ? '. Open it and it is all there.' : '') : and(empty) + (empty.length > 1 ? ' have' : ' has') + ' nothing saved yet, so nothing was changed here.';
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
// A box to paste into, for phones that don't let a button read what was copied. It stores by itself once a whole code is in.
function pasteBox(why) {
  var d = screen('Paste your code'), b = el('textarea'), bad = el('p');
  p(d, why || 'Hold your finger in the box, then tap Paste. It is stored right away.');
  b.setAttribute('aria-label', 'Your code'); b.placeholder = 'Paste here'; b.setAttribute('autocapitalize', 'none'); b.spellcheck = false;
  b.oninput = function () { var got = find(b.value); if (got.length) { close(); toast(keep(got)); } else bad.textContent = b.value.trim() ? 'That code isn’t whole yet. Copy it again in the app, then paste all of it.' : ''; };
  d.appendChild(b); bad.setAttribute('role', 'alert'); d.appendChild(bad); end(d);
}
// A newer version is on the phone: show it, but never while a screen, a message or the phone's Paste question is open.
var newer = false, asking = false;
function renew() { if (newer) setTimeout(function () { if (!asking && !$('layer').firstChild && $('toast').className !== 'on') { newer = false; location.reload(); } }, 400); }
function store() {
  if (!navigator.clipboard || !navigator.clipboard.readText) return pasteBox();
  asking = true;
  navigator.clipboard.readText().then(function (t) {
    asking = false;
    var got = find(t); if (got.length) toast(keep(got)); else pasteBox('What you last copied isn’t a save code. Open your app, tap Save my progress, and come back. Or paste a code here.');
  }, function () { asking = false; pasteBox(); });
}
// Where the storage is shared: read each app's progress without any copying.
function collect() {
  return Object.keys(APPS).map(function (id) {
    try { var o = JSON.parse(localStorage.getItem(APPS[id].key)); if (!o) return null; var d = APPS[id].wrap(o); return { id: id, code: SaveCode.pack(id, d), n: APPS[id].count(d) }; } catch (e) { return null; }
  }).filter(function (x) { return x && x.n; });
}
function hand(ids, codes) {
  if (!leave(ids, codes)) { return toast('This phone did not save that. Free some space, then try again.'); }
  var d = screen(ids.length > 1 ? 'Every app is ready' : app(ids[0]).name + ' is ready');
  p(d, 'Open ' + (ids.length > 1 ? 'each app' : 'it') + ' and your progress is there again.');
  ids.forEach(function (id) { var r = el('div', 'row'); r.appendChild(pic(id)); r.appendChild(el('span', '', app(id).name)); if (app(id).url) { var a = el('a', 'btn', 'Open'); a.href = app(id).url; r.appendChild(a); } d.appendChild(r); });
  end(d, 'Done');
}
function steps(ids) {
  var d = screen('Copied');
  p(d, ids.length > 1 ? 'All your codes are copied together. Each app picks out its own.' : 'The code for ' + app(ids[0]).name + ' is copied.');
  ids.forEach(function (id) {
    var c = el('div', 'row'), s = el('span'); c.appendChild(pic(id));
    s.appendChild(el('b', '', app(id).name)); s.appendChild(el('br')); s.appendChild(document.createTextNode(app(id).where + 'Put my ' + (id === 'wordkeeper' ? 'notes' : 'progress') + ' back.'));
    c.appendChild(s); d.appendChild(c);
  });
  p(d, 'Your phone may show a small Paste button. Tap it to agree.');
  end(d, 'Done');
}
function put(ids) {
  var codes = ids.map(function (id) { return S.apps[id][0].code; });
  if (SHARED) return hand(ids, codes);
  copy(ids.length === 1 ? codes[0] : bundle(), function () { steps(ids); });
}
function older(id) {
  var d = screen(app(id).name + ' saves');
  p(d, SHARED ? 'Tap Put back on any save. It adds what is in it to the app, and deletes nothing.' : 'The newest one is used first. To go back to an older one, tap Use this.');
  S.apps[id].forEach(function (s, i) {
    var r = el('div', 'row'); r.appendChild(el('span', '', size(id, s) + when(s.at)));
    if (SHARED) r.appendChild(btn('btn two', 'Put back', function () { hand([id], [s.code]); }));
    else if (i) r.appendChild(btn('btn', 'Use this', function () { S.apps[id].splice(i, 1); S.apps[id].unshift(s); save(); draw(); close(); toast('That save is first now. In My saves, tap Put it back to use it.'); }));
    else r.appendChild(el('b', '', 'In use'));
    d.appendChild(r);
  });
  end(d);
}
function spare() {
  var t = bundle(), text = 'My Carrier Inspiration save codes, ' + new Date().toDateString() + '. To put them back, copy all of this, open the CIM App and tap Store a code.\n' + t;
  function done() { S.spare = t; save(); draw(); }
  function plain() { copy(text, function () { done(); toast('Copied. Paste it into your Notes, or a message to yourself.'); }); }
  if (navigator.share) navigator.share({ text: text }).then(done, function (e) { if (!e || e.name !== 'AbortError') plain(); });
  else plain();
}
function help(d) {
  d.appendChild(el('h2', '', 'How saving works'));
  p(d, SHARED ? 'Each app saves itself here after every change, so each day is saved by its end without a tap. Your last 14 days are kept.' : 'In your app, tap Save my progress, then tap Store a code here.');
  p(d, 'Putting a save back adds what is in it to the app, and deletes nothing. WordKeeper’s saves hold your notes, so share a copy only with people who may read them.');
  if (IOS && SHARED) {
    d.appendChild(el('h2', '', 'An app you used before'));
    p(d, 'To bring in what you did before you added this app, open that app where you used it, tap Save my progress, then come here and tap Store a code. Once you see everything is here, remove its old picture.');
  }
}
function saves() {
  load(); gather();
  var d = screen('My saves'), ids = stored();
  if (!ids.length) p(d, 'Nothing is saved yet. Your apps save themselves here as you use them.');
  ids.forEach(function (id) {
    var a = S.apps[id], r = el('div', 'row'), t = el('span'); r.appendChild(pic(id)); t.appendChild(el('b', '', app(id).name)); t.appendChild(el('br'));
    t.appendChild(document.createTextNode(size(id, a[0]) + 'saved ' + fresh(id))); r.appendChild(t);
    r.appendChild(btn('btn two', 'All saves', function () { older(id); })); d.appendChild(r);
  });
  if (ids.length) {
    d.appendChild(btn('btn wide', ids.length > 1 ? 'Put all back' : 'Put it back', function () { put(ids); }));
    d.appendChild(el('h2', '', 'If you lose this app'));
    p(d, S.spare === bundle() ? 'Your spare copy is up to date.' : 'These saves live in this app on this phone. Keep a copy in your Notes too, and one paste brings everything back.');
    d.appendChild(btn('btn two wide', 'Keep a spare copy', spare));
  }
  help(d); end(d);
}

// An app opened inside this one for the first time is empty, even when the person already uses it from its own picture.
function isNew(id) { try { return IOS && HOUSE && !waiting(id) && !localStorage.getItem('cim.new.' + id) && localStorage.getItem(APPS[id].key) === null; } catch (e) { return false; } }
function firstTime(id) {
  var n = app(id).name, d = screen('Do you already use ' + n + '?');
  p(d, 'If you used ' + n + ' before you added this app, bring your ' + (id === 'wordkeeper' ? 'notes' : 'progress') + ' in first.');
  d.appendChild(el('h2', '', 'Yes, bring it in'));
  ol(d, ['Open ' + n + ' where you used it before: its own picture on your Home Screen, or Safari.', (id === 'spelldaspeech' ? 'Tap My words, then ' : id === 'quest' ? 'Under How to play, tap ' : 'Tap ') + 'Save my progress.', 'Come back here and tap Store a code.']);
  d.appendChild(btn('btn wide', 'Store a code', function () { close(); store(); }));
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
  n.id = 'get'; n.appendChild(el('b', '', 'Get the CIM App'));
  if (caged && (IOS || droid)) {
    var to = IOS ? 'Safari' : 'Chrome';
    p(n, 'First, open this page in ' + to + '. Then it shows you what to tap.');
    if (droid) { var o = el('a', 'btn wide', 'Open in Chrome'); o.href = 'intent://' + here + '#Intent;scheme=https;package=com.android.chrome;end'; n.appendChild(o); }
    n.appendChild(btn(droid ? 'btn two wide' : 'btn wide', 'Copy the link', function () { copy('https://' + here, function () { toast('Copied. Open ' + to + ' and paste it at the top or bottom, where the address goes.'); }); }));
    return n;
  }
  p(n, 'This is the Carrier Inspiration Ministries app. It’s free, and all our apps are inside it.');
  if (ask) n.appendChild(btn('btn wide', 'Add to my phone', function () { var q = ask; ask = null; q.prompt(); draw(); }));
  else if (IOS) guide(n, [['share', 'Tap the Share button, the square with an arrow. If you don’t see it, tap the three dots first.'], ['add', 'Scroll down and tap Add to Home Screen. Then tap Add.'], ['tree', 'Open the CIM App, the tree on your Home Screen.']]);
  else if (droid) guide(n, [['dots', 'Tap the three dots at the top of the screen.'], ['add', 'Tap Add to Home screen or Install app. Then tap Install.'], ['tree', 'Open the CIM App, the tree on your Home screen.']]);
  else p(n, 'On your phone, open ' + here + ' and it shows you what to tap.');
  if (IOS || droid) p(n, 'Already have it? Look for the tree on your Home Screen.');
  return n;
}
function draw() {
  load(); gather();
  var L = $('list'), f = $('first'), has = stored().length, n;
  f.textContent = L.textContent = '';
  if (!installed()) { f.appendChild(getApp());
  } else if (IOS && OLD) {
    n = el('div', 'card note'); n.appendChild(el('b', '', 'This is now the CIM App, with the tree as its picture'));
    p(n, 'Everything works here already. If you’d like the tree on your Home Screen:');
    ol(n, (has ? ['Tap Copy my saves below.'] : []).concat(['In Safari, open carrierinspiration.github.io, tap Share, then Add to Home Screen.'], has ? ['Open the CIM App (the tree) and tap Store a code. Check that everything is there.'] : [], ['Remove the old Storehouse picture.']));
    if (has) n.appendChild(btn('btn wide', 'Copy my saves', function () { load(); gather(); copy(bundle(), function () { toast('Copied. Now add the CIM App, open it and tap Store a code.'); }); }));
    f.appendChild(n);
  }
  function one(id) {
    var a = S.apps[id] || [], link = SHARED || LOOSE, c = el(link ? 'a' : 'div', 'app'), w = el('div');
    c.id = 'app-' + id; c.appendChild(pic(id));
    w.appendChild(el('b', '', app(id).name)); w.appendChild(el('span', '', app(id).line));
    if (a.length) w.appendChild(el('span', 'ok', 'Saved ' + fresh(id)));
    c.appendChild(w);
    if (link) {
      c.href = app(id).url; c.onclick = function (e) { if (isNew(id)) { e.preventDefault(); firstTime(id); } };
      c.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>');
    }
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
  $('store').disabled = LOOSE; // a code stored in the browser would not be in the Home Screen app
}
$('store').onclick = store;
$('saves').onclick = saves;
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
  toast((S.apps[m[1]] || []).length ? app(m[1]).name + ' saved. You can find it in My saves.' : app(m[1]).name + ' has nothing saved yet.');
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
