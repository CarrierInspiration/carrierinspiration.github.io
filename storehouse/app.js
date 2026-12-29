// Storehouse. Keeps the save codes of the ministry's apps in this phone's own storage; nothing is sent anywhere.
// Kept to plain JavaScript that iPhones from about iOS 11 can run. How a code is built: ../savecode.js in the project folder.
(function () {
'use strict';
var KEY = 'storehouse.v1', KEEP = 5; // saves kept for each app
var many = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };
// key: where the app keeps its progress, read directly on phones where the apps share storage. shown: listed before anything is stored.
// wrap: from that storage to a code's data. count: how much is in a save, 0 for nothing. where: the button in the app.
var APPS = {
  spelldaspeech: { name: 'SpelldaSpeech', url: '../spelldaspeech/', key: 'spelldaspeech.progress.v1', shown: true, unit: 'word', where: 'Tap My words, then ',
    wrap: function (o) { return { known: o.known || [], own: o.own || [] }; },
    count: function (d) { var s = {}; (d.known || []).concat(d.own || []).forEach(function (w) { s[String(w).toLowerCase()] = 1; }); return Object.keys(s).length; } },
  wordkeeper: { name: 'WordKeeper', url: '../wordkeeper/', key: 'wordkeeper.v1', shown: true, unit: 'note', where: 'On the first screen, or in How it works, tap ',
    wrap: function (o) { return { wordkeeper: 1, notes: o.notes || [], made: o.made || {} }; },
    count: function (d) { return (d.notes || []).length; } },
  quest: { name: 'Website Quest', url: '../quest/', key: 'website-quest-v1', shown: false, unit: 'answer', where: 'At the top, or under How to play, tap ',
    wrap: function (o) { return o; },
    count: function (d) { var c = d.conn || {}, n = c.add ? 1 : 0; [d.ticks, d.asked, d.pass, c.del, c.edit, c.ok].forEach(function (x) { n += Object.keys(x || {}).length; }); return n; } }
};
function app(id) { return APPS[id] || { name: id.charAt(0).toUpperCase() + id.slice(1), unit: 'item', where: 'Tap ', count: function () { return -1; } }; }

var SaveCode = {
  sum: function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); },
  pack: function (id, data) { var b = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/=+$/, ''); return 'CIM1.' + id + '.' + b + '.' + SaveCode.sum(id + b); }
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

// ---- storage: apps[id] is a list of {code, at, n}, newest first. spare: the codes in the last spare copy.
var S = { apps: {}, spare: '' };
try { var was = JSON.parse(localStorage.getItem(KEY) || '{}'); if (was.apps) S = was; } catch (e) { try { localStorage.setItem(KEY + '.unreadable', localStorage.getItem(KEY)); } catch (x) {} }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
function stored() { return Object.keys(S.apps).filter(function (id) { return S.apps[id].length; }); }
function bundle() {
  var c = stored().map(function (id) { return S.apps[id][0].code; });
  c.sort(function (a, b) { return a.slice(0, 4) < b.slice(0, 4) ? 1 : -1; }); // SDS1 first
  return c.join('\n');
}
// Files each code under its app. Returns what to tell the person.
function keep(list) {
  var before = JSON.stringify(S), done = [], empty = [], now = Date.now();
  list.forEach(function (x) {
    var a = S.apps[x.id] || [];
    if (x.n === 0) { empty.push(app(x.id).name); return; }
    a = a.filter(function (y) { return y.code !== x.code; });
    a.unshift({ code: x.code, at: now, n: x.n }); S.apps[x.id] = a.slice(0, KEEP); done.push(app(x.id).name);
  });
  if (!save()) { S = JSON.parse(before); return 'This phone did not save that. Turn off Private Browsing, or free some space.'; }
  draw();
  function and(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
  return done.length ? and(done) + ' stored' : and(empty) + (empty.length > 1 ? ' have' : ' has') + ' nothing saved yet, so nothing was changed here.';
}

// ---- small helpers
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function pic(id) { var i = el('img'); i.src = APPS[id] ? id + '.png' : 'icon-192.png'; i.alt = ''; return i; }
var timer; function toast(t) { var x = $('toast'); x.textContent = t; x.className = 'on'; clearTimeout(timer); timer = setTimeout(function () { x.className = ''; }, 6000); }
function apple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
var IOS = apple(), LOOSE = IOS && !navigator.standalone; // LOOSE: open in the browser, not from the Home Screen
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
function close() { $('layer').textContent = ''; document.body.style.overflow = ''; if (back && document.contains(back)) back.focus(); }
function end(d, text) { d.appendChild(btn('btn wide', text || 'Back', close)); }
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
function store() {
  if (!IOS) { var here = collect(); if (here.length) return toast(keep(here)); }
  if (!navigator.clipboard || !navigator.clipboard.readText) return pasteBox();
  navigator.clipboard.readText().then(function (t) {
    var got = find(t); if (got.length) toast(keep(got)); else pasteBox('What you last copied isn’t a save code. Open your app, tap Save my code, and come back. Or paste a code here.');
  }, function () { pasteBox(); });
}
// Phones where the apps share storage (Android): read each app's progress without any copying.
function collect() {
  return Object.keys(APPS).map(function (id) {
    try { var o = JSON.parse(localStorage.getItem(APPS[id].key)); if (!o) return null; var d = APPS[id].wrap(o); return { id: id, code: SaveCode.pack(id, d), n: APPS[id].count(d) }; } catch (e) { return null; }
  }).filter(function (x) { return x && x.n; });
}
function hand(ids, codes) { // leaves each code where its app looks when it opens
  try { ids.forEach(function (id, i) { localStorage.setItem('cim.put.' + id, codes[i]); }); } catch (e) { return toast('This phone did not save that. Free some space, then try again.'); }
  var d = screen(ids.length > 1 ? 'Every app is ready' : app(ids[0]).name + ' is ready');
  p(d, 'Open ' + (ids.length > 1 ? 'each app' : 'it') + ' and your progress is there again.');
  ids.forEach(function (id) { var r = el('div', 'row'); r.appendChild(pic(id)); r.appendChild(el('span', '', app(id).name)); if (app(id).url) { var a = el('a', 'btn blue', 'Open'); a.href = app(id).url; r.appendChild(a); } d.appendChild(r); });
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
  if (!IOS) return hand(ids, codes);
  copy(ids.length === 1 ? codes[0] : bundle(), function () { steps(ids); });
}
function older(id) {
  var d = screen(app(id).name + ' saves');
  p(d, 'The newest one is used first. To go back to an older one, tap Use this.');
  S.apps[id].forEach(function (s, i) {
    var r = el('div', 'row'); r.appendChild(el('span', '', size(id, s) + when(s.at)));
    if (i) r.appendChild(btn('btn', 'Use this', function () { S.apps[id].splice(i, 1); S.apps[id].unshift(s); save(); draw(); close(); toast('That save is first now. Tap ' + (IOS ? 'Copy code' : 'Put back') + ' to use it.'); }));
    else r.appendChild(el('b', '', 'In use'));
    d.appendChild(r);
  });
  end(d);
}
function spare() {
  var t = bundle(), text = 'My Storehouse save codes, ' + new Date().toDateString() + '. To put them back, copy all of this, open Storehouse and tap Store a code.\n' + t;
  function done() { S.spare = t; save(); draw(); }
  function plain() { copy(text, function () { done(); toast('Copied. Paste it into your Notes, or a message to yourself.'); }); }
  if (navigator.share) navigator.share({ text: text }).then(done, function (e) { if (!e || e.name !== 'AbortError') plain(); });
  else plain();
}
function help() {
  var d = screen('How it works');
  if (IOS) {
    d.appendChild(el('h2', '', 'To save')); ol(d, ['In your app, tap Save my code.', 'Open Storehouse and tap Store a code. If a small Paste button shows, tap it.']);
    d.appendChild(el('h2', '', 'To put it back')); ol(d, ['Here, tap Put all back.', 'Open each app and tap Put my progress back. If a small Paste button shows, tap it.']);
    p(d, 'An iPhone keeps every app’s storage locked away from the others, so the code travels by copying. One copy carries the codes for all your apps.');
  } else {
    d.appendChild(el('h2', '', 'To save')); ol(d, ['Tap Store my apps. That is all.']);
    d.appendChild(el('h2', '', 'To put it back')); ol(d, ['Tap Put all back, then open the app.']);
  }
  d.appendChild(el('h2', '', 'If Storehouse is removed'));
  p(d, 'The codes in it go too. Tap Keep a spare copy and save it in your Notes or a message to yourself. Copying that text and tapping Store a code brings every app back.');
  d.appendChild(el('h2', '', 'Good to know'));
  p(d, 'A code holds your progress up to the moment you saved it, so save again after you add more. The last ' + KEEP + ' saves of each app are kept.');
  p(d, 'Putting a code back adds to what is in the app and deletes nothing.');
  p(d, 'WordKeeper’s code holds your notes, so share it only with people who may read them. Codes stay on this phone unless you send them.');
  if (!IOS) d.appendChild(btn('btn wide', 'Paste a code from another phone', function () { pasteBox(); }));
  end(d);
}

function draw() {
  var L = $('list'), f = $('first'), sp = $('spare'), ids = Object.keys(APPS).filter(function (id) { return APPS[id].shown || (S.apps[id] || []).length; });
  stored().forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
  f.textContent = L.textContent = sp.textContent = '';
  if (LOOSE) {
    var n = el('div', 'card note'); n.appendChild(el('b', '', 'First, put Storehouse on your Home Screen'));
    ol(n, ['In Safari, tap the Share button (the square with an arrow).', 'Tap Add to Home Screen, then Add.', 'Open Storehouse from its new picture, and store your codes there.']);
    p(n, 'Safari can clear a website after about a week without a visit. The Home Screen app keeps your codes.');
    n.querySelector('ol').style.cssText = 'padding-left:26px;margin:8px 0'; f.appendChild(n);
  }
  ids.forEach(function (id) {
    var a = S.apps[id] || [], c = el('div', 'card'), t = el('div', 'top'), w = el('div');
    c.id = 'app-' + id;
    t.appendChild(pic(id)); w.appendChild(el('b', '', app(id).name));
    w.appendChild(el('span', '', a.length ? size(id, a[0]) + 'saved ' + when(a[0].at) : 'Nothing stored yet'));
    t.appendChild(w); c.appendChild(t);
    if (a.length) {
      var r = el('div', 'two');
      r.appendChild(btn('btn blue', IOS ? 'Copy code' : 'Put back', function () { put([id]); }));
      if (a.length > 1) r.appendChild(btn('btn', 'Older saves', function () { older(id); }));
      c.appendChild(r);
    }
    L.appendChild(c);
  });
  if (stored().length) {
    var k = el('div', 'card'), fresh = S.spare === bundle();
    k.appendChild(el('b', '', fresh ? 'Your spare copy is up to date' : 'Keep a spare copy'));
    if (!fresh) p(k, 'If Storehouse is ever removed, its codes go with it. Save a copy in your Notes too.');
    k.appendChild(btn('btn wide', fresh ? 'Make another spare copy' : 'Keep a spare copy', spare)); sp.appendChild(k);
  }
  $('put').disabled = !stored().length;
  $('store').textContent = !IOS && collect().length ? 'Store my apps' : 'Store a code';
}
$('store').onclick = store;
$('put').onclick = function () { put(stored()); };
$('help').onclick = help;
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
draw();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
})();
