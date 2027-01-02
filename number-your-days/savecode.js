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
