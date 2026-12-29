// Storehouse. Keeps the save codes of the ministry's apps in this phone's own storage; nothing is sent anywhere.
// Kept to plain JavaScript that iPhones from about iOS 11 can run. How a code is built: ../savecode.js in the project folder.
(function () {
'use strict';
var KEY = 'storehouse.v1';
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
// SHARED: the apps' storage can be read here. True on Android, and on an iPhone inside a Storehouse that was added with house.webmanifest.
// Its first address then ends in ?home=1; an older Home Screen copy lacks that, and its links would leave for a Safari sheet with other storage.
function installed() { return navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
function apple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || (/Mac/.test(navigator.platform) && !/Chrome|Firefox/.test(navigator.userAgent) && installed()); }
var IOS = apple(), LOOSE = IOS && !installed(), HOUSE = false; // LOOSE: open in the browser, not from the Home Screen
if (IOS && !LOOSE) try { if (/[?&]home=1/.test(location.search)) sessionStorage.setItem('cim.house', '1'); HOUSE = sessionStorage.getItem('cim.house') === '1'; } catch (e) {}
var SHARED = !IOS || HOUSE;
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
  return done.length ? and(done) + ' stored' + (there ? '. Tap Open and it is all there.' : '') : and(empty) + (empty.length > 1 ? ' have' : ' has') + ' nothing saved yet, so nothing was changed here.';
}

// ---- small helpers
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function pic(id) { var i = el('img'); i.src = APPS[id] ? id + '.png' : 'icon-192.png'; i.alt = ''; return i; }
var timer; function toast(t) { var x = $('toast'); x.textContent = t; x.className = 'on'; clearTimeout(timer); timer = setTimeout(function () { x.className = ''; }, 6000); }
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
  if (!navigator.clipboard || !navigator.clipboard.readText) return pasteBox();
  navigator.clipboard.readText().then(function (t) {
    var got = find(t); if (got.length) toast(keep(got)); else pasteBox('What you last copied isn’t a save code. Open your app, tap Save my code, and come back. Or paste a code here.');
  }, function () { pasteBox(); });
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
  if (SHARED) return hand(ids, codes);
  copy(ids.length === 1 ? codes[0] : bundle(), function () { steps(ids); });
}
function older(id) {
  var d = screen(app(id).name + ' saves');
  p(d, SHARED ? 'Tap Put back on any save. It adds what is in it to the app, and deletes nothing.' : 'The newest one is used first. To go back to an older one, tap Use this.');
  S.apps[id].forEach(function (s, i) {
    var r = el('div', 'row'); r.appendChild(el('span', '', size(id, s) + when(s.at)));
    if (SHARED) r.appendChild(btn('btn', 'Put back', function () { hand([id], [s.code]); }));
    else if (i) r.appendChild(btn('btn', 'Use this', function () { S.apps[id].splice(i, 1); S.apps[id].unshift(s); save(); draw(); close(); toast('That save is first now. Tap Copy code to use it.'); }));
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
  if (!SHARED) {
    d.appendChild(el('h2', '', 'To save')); ol(d, ['In your app, tap Save my code.', 'Open Storehouse and tap Store a code. If a small Paste button shows, tap it.']);
    d.appendChild(el('h2', '', 'To put it back')); ol(d, ['Here, tap Put all back.', 'Open each app and tap Put my progress back. If a small Paste button shows, tap it.']);
    p(d, 'An iPhone keeps every app’s storage locked away from the others, so the code travels by copying. One copy carries the codes for all your apps.');
  } else {
    d.appendChild(el('h2', '', 'To save')); p(d, IOS ? 'Tap Open to use an app inside Storehouse. It saves itself here after every change, so each day is saved by its end without a tap. Save my code does it right away and brings you back here.' : 'Your apps save themselves here after every change, so each day is saved by its end without a tap. Save my code does it right away and brings you here.');
    d.appendChild(el('h2', '', 'To put it back')); p(d, 'Tap Put all back, then tap Open beside the app.');
    if (IOS) {
      d.appendChild(el('h2', '', 'Apps with their own picture'));
      p(d, 'An app opened from its own picture on your Home Screen keeps separate progress, which Storehouse can’t see and can’t save by itself. To bring it in, tap Save my code there, come here and tap Store a code. Then use the app from inside Storehouse, and remove the old picture once you see everything is here. Writing in both would give you two separate copies.');
    }
  }
  d.appendChild(el('h2', '', 'If Storehouse is removed'));
  p(d, 'The codes in it go too. Tap Keep a spare copy and save it in your Notes or a message to yourself. Copying that text and tapping Store a code brings every app back.');
  d.appendChild(el('h2', '', 'Good to know'));
  p(d, (SHARED ? '' : 'A code holds your progress up to the moment you saved it, so save again after you add more. ') + 'Storehouse keeps your last 14 days for each app under Older saves. An empty app never takes the place of a good save.');
  p(d, 'Putting a code back adds to what is in the app and deletes nothing.');
  p(d, 'WordKeeper’s code holds your notes, so share it only with people who may read them. Codes stay on this phone unless you send them.');
  end(d);
}

// An app opened inside Storehouse for the first time is empty, even when the person already uses it from its own picture.
function isNew(id) { try { return HOUSE && !waiting(id) && !localStorage.getItem('cim.new.' + id) && localStorage.getItem(APPS[id].key) === null; } catch (e) { return false; } }
function firstTime(id) {
  var n = app(id).name, d = screen('Do you already use ' + n + '?');
  p(d, 'If ' + n + ' has its own picture on your Home Screen, bring that progress in first. Otherwise you would have two separate copies.');
  d.appendChild(el('h2', '', 'Yes, bring it in'));
  ol(d, ['Go to your Home Screen and open ' + n + ' from its own picture.', (id === 'spelldaspeech' ? 'Tap My words, then ' : id === 'quest' ? 'Under How to play, tap ' : 'Tap ') + 'Save my code.', 'Come back here and tap Store a code.']);
  d.appendChild(btn('btn yellow wide', 'Store a code', function () { close(); store(); }));
  d.appendChild(el('h2', '', 'No, it is new'));
  var o = el('a', 'btn blue wide', 'Open ' + n); o.href = app(id).url; o.onclick = function () { try { localStorage.setItem('cim.new.' + id, '1'); } catch (e) {} }; d.appendChild(o);
  end(d);
}

function draw() {
  load(); gather();
  var L = $('list'), f = $('first'), sp = $('spare'), ids = Object.keys(APPS).filter(function (id) { return APPS[id].shown || (S.apps[id] || []).length; });
  stored().forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
  f.textContent = L.textContent = sp.textContent = '';
  if (LOOSE) {
    var n = el('div', 'card note'); n.appendChild(el('b', '', 'First, put Storehouse on your Home Screen'));
    ol(n, ['In Safari, tap the Share button (the square with an arrow).', 'Tap Add to Home Screen, then Add.', 'Open Storehouse from its new picture. Your apps open inside it and are stored by themselves.']);
    p(n, 'Safari can clear a website after about a week without a visit. The Home Screen app keeps your codes.');
    n.querySelector('ol').style.cssText = 'padding-left:26px;margin:8px 0'; f.appendChild(n);
  } else if (IOS && !HOUSE) {
    var u = el('div', 'card note'), has = stored().length; u.appendChild(el('b', '', 'Storehouse can now open your apps'));
    ol(u, (has ? ['Tap Keep a spare copy below, and save it in your Notes.'] : []).concat(['Remove this Storehouse from your Home Screen.', 'In Safari, open carrierinspiration.github.io/storehouse, tap Share, then Add to Home Screen.'], has ? ['Copy the text from your Notes, open the new Storehouse and tap Store a code.'] : []));
    p(u, 'After that, each app has an Open button here and is stored by itself.');
    u.querySelector('ol').style.cssText = 'padding-left:26px;margin:8px 0'; f.appendChild(u);
  }
  ids.forEach(function (id) {
    var a = S.apps[id] || [], c = el('div', 'card'), t = el('div', 'top'), w = el('div');
    c.id = 'app-' + id;
    t.appendChild(pic(id)); w.appendChild(el('b', '', app(id).name));
    w.appendChild(el('span', '', a.length ? size(id, a[0]) + 'saved ' + when(Math.max(a[0].at, (S.last || {})[id] || 0)) : 'Nothing stored yet'));
    t.appendChild(w); c.appendChild(t);
    var link = SHARED && app(id).url;
    if (a.length || link) {
      var r = el('div', 'two');
      if (link) { var o = el('a', 'btn blue', 'Open'); o.href = link; o.onclick = function (e) { if (isNew(id)) { e.preventDefault(); firstTime(id); } }; r.appendChild(o); }
      if (a.length && !link) r.appendChild(btn('btn blue', 'Copy code', function () { put([id]); }));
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
  $('store').textContent = 'Store a code'; $('store').disabled = LOOSE; // a code stored in the browser would not be in the Home Screen app
}
$('store').onclick = store;
$('put').onclick = function () { put(stored()); };
$('help').onclick = help;
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
window.addEventListener('storage', function (e) { if (e.key === KEY) draw(); });
window.addEventListener('pageshow', function (e) { if (e.persisted) arrive(); });
// An app's Save my code comes here with #saved=<app>.
function arrive() {
  draw();
  var m = /#saved=([a-z0-9-]+)/.exec(location.hash); if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (!SHARED) return;
  toast((S.apps[m[1]] || []).length ? app(m[1]).name + ' stored' : app(m[1]).name + ' has nothing saved yet.');
}
window.addEventListener('hashchange', arrive);
arrive();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
})();
