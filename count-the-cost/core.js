// The starter budget. Keep every id. sample: 1 means nobody has changed it yet; take it off when the person renames, moves or restyles a line.
// kind: income, expense or saving. bill: 1 is paid all at once; without it, the money is spent a little at a time.
var TEMPLATE = {
  cats: [
    {"id": "c-income", "name": "Income", "color": "#2E7D32", "kind": "income", "sample": 1},
    {"id": "c-god", "name": "God", "color": "#B07A0A", "kind": "expense", "sample": 1},
    {"id": "c-housing", "name": "Housing & Utilities", "color": "#4A6FA5", "kind": "expense", "sample": 1},
    {"id": "c-food", "name": "Food", "color": "#4F8A2B", "kind": "expense", "sample": 1},
    {"id": "c-transport", "name": "Transportation", "color": "#C2571A", "kind": "expense", "sample": 1},
    {"id": "c-health", "name": "Health & Insurance", "color": "#0F7F7A", "kind": "expense", "sample": 1},
    {"id": "c-household", "name": "Household & Personal", "color": "#8A63B8", "kind": "expense", "sample": 1},
    {"id": "c-savings", "name": "Savings & Sinking Funds", "color": "#3F3D9E", "kind": "saving", "sample": 1},
    {"id": "c-debt", "name": "Debt", "color": "#B5462F", "kind": "expense", "sample": 1},
    {"id": "c-fun", "name": "Fun & Lifestyle", "color": "#D9534A", "kind": "expense", "sample": 1}
  ],
  items: [
    {"id": "i-paycheck-1", "cat": "c-income", "name": "Paycheck 1", "icon": "banknote", "bill": 1, "sample": 1},
    {"id": "i-paycheck-2", "cat": "c-income", "name": "Paycheck 2", "icon": "banknote", "bill": 1, "sample": 1},
    {"id": "i-side-income-freelance", "cat": "c-income", "name": "Side Income / Freelance", "icon": "briefcase", "bill": 1, "sample": 1},
    {"id": "i-other-income", "cat": "c-income", "name": "Other Income", "icon": "circle-plus", "bill": 1, "sample": 1},
    {"id": "i-tithe-church", "cat": "c-god", "name": "Tithe / Church", "icon": "heart", "bill": 1, "sample": 1},
    {"id": "i-charity-helping-others", "cat": "c-god", "name": "Charity / Helping Others", "icon": "heart-handshake", "sample": 1},
    {"id": "i-gifts", "cat": "c-god", "name": "Gifts", "icon": "gift", "sample": 1},
    {"id": "i-rent-mortgage", "cat": "c-housing", "name": "Rent / Mortgage", "icon": "house", "bill": 1, "sample": 1},
    {"id": "i-electricity-power", "cat": "c-housing", "name": "Electricity / Power", "icon": "zap", "bill": 1, "sample": 1},
    {"id": "i-water", "cat": "c-housing", "name": "Water", "icon": "droplet", "bill": 1, "sample": 1},
    {"id": "i-internet", "cat": "c-housing", "name": "Internet", "icon": "wifi", "bill": 1, "sample": 1},
    {"id": "i-phone-airtime-bundles", "cat": "c-housing", "name": "Phone / Airtime & Bundles", "icon": "smartphone", "sample": 1},
    {"id": "i-home-maintenance", "cat": "c-housing", "name": "Home Maintenance", "icon": "wrench", "sample": 1},
    {"id": "i-groceries", "cat": "c-food", "name": "Groceries", "icon": "shopping-cart", "sample": 1},
    {"id": "i-dining-out-takeout", "cat": "c-food", "name": "Dining Out / Takeout", "icon": "utensils", "sample": 1},
    {"id": "i-coffee-snacks", "cat": "c-food", "name": "Coffee / Snacks", "icon": "coffee", "sample": 1},
    {"id": "i-fuel-gas", "cat": "c-transport", "name": "Fuel / Gas", "icon": "fuel", "sample": 1},
    {"id": "i-public-transit", "cat": "c-transport", "name": "Public Transit", "icon": "bus", "sample": 1},
    {"id": "i-rideshare", "cat": "c-transport", "name": "Rideshare", "icon": "map-pin", "sample": 1},
    {"id": "i-car-maintenance", "cat": "c-transport", "name": "Car Maintenance", "icon": "wrench", "bill": 1, "sample": 1},
    {"id": "i-insurance-license", "cat": "c-transport", "name": "Insurance / License", "icon": "shield", "bill": 1, "sample": 1},
    {"id": "i-medical-clinic-visits", "cat": "c-health", "name": "Medical / Clinic Visits", "icon": "stethoscope", "sample": 1},
    {"id": "i-pharmacy-medicine", "cat": "c-health", "name": "Pharmacy / Medicine", "icon": "pill", "sample": 1},
    {"id": "i-health-insurance", "cat": "c-health", "name": "Health Insurance", "icon": "heart-pulse", "bill": 1, "sample": 1},
    {"id": "i-life-insurance", "cat": "c-health", "name": "Life Insurance", "icon": "shield-check", "bill": 1, "sample": 1},
    {"id": "i-toiletries-supplies", "cat": "c-household", "name": "Toiletries & Supplies", "icon": "spray-can", "sample": 1},
    {"id": "i-clothing", "cat": "c-household", "name": "Clothing", "icon": "shirt", "sample": 1},
    {"id": "i-haircare-grooming", "cat": "c-household", "name": "Haircare / Grooming", "icon": "scissors", "sample": 1},
    {"id": "i-childcare-school", "cat": "c-household", "name": "Childcare / School", "icon": "backpack", "bill": 1, "sample": 1},
    {"id": "i-subscriptions", "cat": "c-household", "name": "Subscriptions", "icon": "repeat", "bill": 1, "sample": 1},
    {"id": "i-emergency-fund", "cat": "c-savings", "name": "Emergency Fund", "icon": "piggy-bank", "bill": 1, "sample": 1},
    {"id": "i-big-purchases", "cat": "c-savings", "name": "Big Purchases", "icon": "target", "bill": 1, "sample": 1},
    {"id": "i-travel-flights", "cat": "c-savings", "name": "Travel / Flights", "icon": "plane", "bill": 1, "sample": 1},
    {"id": "i-annual-renewals", "cat": "c-savings", "name": "Annual Renewals", "icon": "calendar", "bill": 1, "sample": 1},
    {"id": "i-buffer-miscellaneous", "cat": "c-savings", "name": "Buffer / Miscellaneous", "icon": "umbrella", "bill": 1, "sample": 1},
    {"id": "i-loan-payments", "cat": "c-debt", "name": "Loan Payments", "icon": "credit-card", "bill": 1, "sample": 1},
    {"id": "i-credit-card-minimum", "cat": "c-debt", "name": "Credit Card Minimum", "icon": "trending-down", "bill": 1, "sample": 1},
    {"id": "i-extra-debt-payoff", "cat": "c-debt", "name": "Extra Debt Payoff", "icon": "circle-check", "bill": 1, "sample": 1},
    {"id": "i-entertainment-outings", "cat": "c-fun", "name": "Entertainment / Outings", "icon": "ticket", "sample": 1},
    {"id": "i-hobbies", "cat": "c-fun", "name": "Hobbies", "icon": "palette", "sample": 1},
    {"id": "i-personal-fun-money", "cat": "c-fun", "name": "Personal Fun Money", "icon": "smile", "sample": 1}
  ]
};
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
// The data and money part of Count the Cost. Money is kept in whole cents or ngwee (K12.50 is 1250), so sums never drift.
var Cost = (function () {
  var KEY = 'count_the_cost_v1', APP = 'count-the-cost', PUT = 'cim.put.' + APP, DAY30 = 30 * 864e5;
  var C = { S: null, saving: true, onchange: null };
  // ---- dates are text, '2027-01-02'; months are '2027-01'
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function at(s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +(a[2] || 1), 12); }
  function goodDay(s) { return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && ymd(at(s)) === s; }
  C.today = function () { return ymd(new Date()); };
  C.clock = function () { var d = new Date(); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  C.addDays = function (s, n) { var d = at(s); d.setDate(d.getDate() + n); return ymd(d); };
  C.addMonths = function (m, n) { var d = at(m + '-01'); d.setMonth(d.getMonth() + n); return ymd(d).slice(0, 7); };
  C.daysIn = function (m) { var d = at(m + '-01'); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
  function days(a, b) { return Math.round((at(b) - at(a)) / 864e5) + 1; }
  // The parts of a month. 1: the whole month. 2: days 1-14 and 15-end. 4: days 1-7, 8-14, 15-21 and 22-end.
  C.sheets = function (m, split) {
    var end = C.daysIn(m), starts = split === 4 ? [1, 8, 15, 22] : split === 2 ? [1, 15] : [1];
    return starts.map(function (s, i) { return { from: m + '-' + two(s), to: m + '-' + two(i + 1 < starts.length ? starts[i + 1] - 1 : end) }; });
  };
  // The period around a day. view: 'day', 'week', 'half' (bi-weekly) or 'month'.
  C.period = function (view, day) {
    if (view === 'day') return { from: day, to: day };
    return C.sheets(day.slice(0, 7), { week: 4, half: 2, month: 1 }[view]).filter(function (p) { return p.from <= day && day <= p.to; })[0];
  };
  C.step = function (view, day, by) { var p = C.period(view, day); return by > 0 ? C.addDays(p.to, 1) : C.period(view, C.addDays(p.from, -1)).from; };
  // ---- money
  C.parse = function (text) { var t = String(text).replace(/[,\s]/g, ''), m = /^[^\d.]*(\d+(?:\.\d{1,2})?|\.\d{1,2})$/.exec(t); return m ? Math.round(parseFloat(m[1]) * 100) : null; }; // null: not an amount
  C.show = function (cents) {
    var a = Math.abs(Math.round(cents)), whole = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), c = a % 100;
    return (cents < 0 && a ? '\u2212' : '') + C.S.currency + whole + (c ? '.' + two(c) : '');
  };
  // ---- storage
  function blank() {
    return { cost: 1, currency: 'K', split: 1, cats: TEMPLATE.cats.map(copy), items: TEMPLATE.items.map(copy), months: {}, tx: [], gone: [], taken: [], worth: {}, ui: {} };
  }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function tidy(o) { // makes anything read from storage or a code safe to use
    var b = blank(), k;
    for (k in b) if (o[k] === undefined || o[k] === null || Array.isArray(b[k]) !== Array.isArray(o[k]) || typeof b[k] !== typeof o[k]) o[k] = b[k];
    if ([1, 2, 4].indexOf(o.split) < 0) o.split = 1;
    o.tx = o.tx.filter(function (t) { return t && t.id && goodDay(t.date); });
    o.gone = o.gone.filter(function (t) { return t && t.id && Date.now() - t.cut < DAY30; });
    return o;
  }
  C.load = function () {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { C.saving = false; }
    try { C.S = tidy(raw ? JSON.parse(raw) : blank()); } catch (e) { C.S = blank(); try { localStorage.setItem(KEY + '.unreadable', raw); } catch (x) {} }
    intake();
    month(C.today().slice(0, 7)); // this month gets its own budget, a copy of the last one
  };
  var timer;
  C.save = function () { // call after every change. false: this browser is not saving
    try { localStorage.setItem(KEY, JSON.stringify(C.S)); C.saving = true; } catch (e) { C.saving = false; }
    clearTimeout(timer); timer = setTimeout(C.keep, 1000);
    if (C.onchange) C.onchange();
    return C.saving;
  };
  // ---- the save code, shared with the CIM App
  C.wrap = function (o) { return { cost: 1, currency: o.currency, split: o.split, cats: o.cats, items: o.items, months: o.months, tx: o.tx, taken: o.taken, worth: o.worth }; };
  C.count = function (d) { // how much is in a save: 0 is nothing yet
    var n = (d.tx || []).length + Object.keys(d.worth || {}).length;
    Object.keys(d.months || {}).forEach(function (m) { var p = d.months[m].plan; Object.keys(p).forEach(function (i) { if (sum(p[i])) n++; }); });
    return n;
  };
  function sum(a) { return (a || []).reduce(function (x, y) { return x + y; }, 0); }
  function union(a, b, key) { var have = {}; a = a.slice(); a.forEach(function (x) { have[key(x)] = 1; }); b.forEach(function (x) { if (!have[key(x)]) { have[key(x)] = 1; a.push(x); } }); return a; }
  // Adds what save d has to o, and takes nothing away. Something the person changed wins over an untouched template line.
  C.join = function (o, d) {
    var id = function (x) { return String(x.id); };
    tidy(o); d = tidy(copy(d));
    if (!C.count(o)) { o.currency = d.currency; o.split = d.split; }
    ['cats', 'items'].forEach(function (k) {
      var there = {}; d[k].forEach(function (x) { there[x.id] = x; });
      o[k] = union(o[k].map(function (x) { var t = there[x.id]; return x.sample && t && !t.sample ? t : x; }), d[k], id);
    });
    Object.keys(d.months).forEach(function (m) {
      var h = o.months[m], t = d.months[m];
      if (!h || !Object.keys(h.plan).some(function (i) { return sum(h.plan[i]); })) { o.months[m] = t; return; }
      Object.keys(t.plan).forEach(function (i) { if (!sum(h.plan[i])) h.plan[i] = C.respread(t.plan[i], h.split); });
    });
    o.tx = union(o.tx, d.tx, id);
    var live = {}; o.tx.forEach(function (x) { live[x.id] = 1; });
    o.gone = o.gone.filter(function (x) { return !live[x.id]; });
    o.taken = union(o.taken, d.taken, String);
    Object.keys(d.worth).forEach(function (m) { if (!o.worth[m]) o.worth[m] = d.worth[m]; });
    return o;
  };
  function intake() { // a code the CIM App left for this app
    try {
      var text = localStorage.getItem(PUT); if (!text) return;
      var d = SaveCode.find(APP, text);
      if (d) { C.join(C.S, d); localStorage.setItem(KEY, JSON.stringify(C.S)); }
      localStorage.removeItem(PUT);
    } catch (e) {}
  }
  var HOME = location.hostname === 'carrierinspiration.github.io';
  C.keep = function () { // the CIM App's own daily copy; only on the ministry's site
    clearTimeout(timer); if (!HOME || C.S.ui.demo) return;
    try { var o = JSON.parse(localStorage.getItem(KEY)); if (o) SaveCode.auto(APP, C.wrap(o), C.count(o)); } catch (e) {}
  };
  C.code = function () { return SaveCode.pack(APP, C.wrap(C.S)); };
  // The "Save my progress" button. empty(), copied() or byHand(code) says what to show.
  C.saveProgress = function (empty, copied, byHand) {
    if (!C.count(C.S) || C.S.ui.demo) return empty();
    if (HOME && SaveCode.inside()) { C.save(); C.keep(); return SaveCode.go(APP); }
    var code = C.code(); SaveCode.copy(code, copied, function () { byHand(code); });
  };
  C.restore = function (text) { var d = SaveCode.find(APP, text); if (!d) return false; C.noDemo(); C.join(C.S, d); C.save(); return true; };
  // ---- the budget. A month's plan holds one amount for each of its sheets: plan[itemId] = [first, second]
  C.item = function (id) { return C.S.items.filter(function (x) { return x.id === id; })[0] || null; };
  C.cat = function (id) { return C.S.cats.filter(function (x) { return x.id === id; })[0] || null; };
  C.catOf = function (itemId) { var i = C.item(itemId); return i ? C.cat(i.cat) : null; };
  C.respread = function (a, split) { // to another number of sheets, with the same total
    var n = a.length, out = [], i, j;
    if (n === split) return a.slice();
    if (n > split) { for (i = 0; i < split; i++) out.push(sum(a.slice(i * n / split, (i + 1) * n / split))); return out; }
    for (i = 0; i < n; i++) { var k = split / n, part = Math.floor(a[i] / k); for (j = 0; j < k; j++) out.push(j < k - 1 ? part : a[i] - part * (k - 1)); }
    return out;
  };
  function last(m) { return Object.keys(C.S.months).filter(function (x) { return x < m; }).sort().pop(); }
  C.budget = function (m) { // to read: the month's own budget, or a copy of the one before it (copied: that month)
    if (C.S.months[m]) return C.S.months[m];
    var from = last(m), p = {};
    if (from) Object.keys(C.S.months[from].plan).forEach(function (i) { var x = C.item(i); if (x && !x.hidden) p[i] = C.S.months[from].plan[i].slice(); });
    return { split: from ? C.S.months[from].split : C.S.split, plan: p, copied: from || null };
  };
  function month(m) { if (!C.S.months[m]) { var b = C.budget(m); C.S.months[m] = { split: b.split, plan: b.plan }; } return C.S.months[m]; }
  C.setPlan = function (m, itemId, sheet, cents) { var b = month(m); if (!b.plan[itemId]) b.plan[itemId] = C.sheets(m, b.split).map(function () { return 0; }); b.plan[itemId][sheet] = cents; C.save(); };
  C.setSplit = function (m, split) { // from this month on; earlier months keep theirs
    month(m); C.S.split = split;
    Object.keys(C.S.months).forEach(function (x) { if (x < m) return; var b = C.S.months[x]; Object.keys(b.plan).forEach(function (i) { b.plan[i] = C.respread(b.plan[i], split); }); b.split = split; });
    C.save();
  };
  C.hideItem = function (id) { // "delete" an item: its past stays true, and its plan stops from this month on
    var x = C.item(id), now = C.today().slice(0, 7); if (!x) return;
    x.hidden = 1; delete x.sample; Object.keys(C.S.months).forEach(function (m) { if (m >= now) delete C.S.months[m].plan[id]; }); C.save();
  };
  C.hideCat = function (id) { var c = C.cat(id); if (!c) return; c.hidden = 1; delete c.sample; C.S.items.forEach(function (x) { if (x.cat === id && !x.hidden) C.hideItem(x.id); }); C.save(); };
  // Left to budget for one sheet, or for the whole month when sheet is null. 0 is the goal.
  C.left = function (m, sheet) {
    var b = C.budget(m), r = { income: 0, out: 0 };
    Object.keys(b.plan).forEach(function (i) { var c = C.catOf(i), v = sheet === null ? sum(b.plan[i]) : b.plan[i][sheet] || 0; if (c) r[c.kind === 'income' ? 'income' : 'out'] += v; });
    r.left = r.income - r.out; return r;
  };
  C.average = function (m, itemId) { // what one month's amount comes to for each day, week and half month
    var total = sum(C.budget(m).plan[itemId]), n = C.daysIn(m);
    return { month: total, half: total / 2, week: total / n * 7, day: total / n };
  };
  // ---- transactions
  C.newId = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  C.inPeriod = function (p) { return C.S.tx.filter(function (t) { return t.date >= p.from && t.date <= p.to; }); };
  C.toTrash = function (ids) { C.S.tx = C.S.tx.filter(function (t) { if (ids.indexOf(t.id) < 0) return true; t.cut = Date.now(); C.S.gone.push(t); return false; }); C.save(); };
  C.fromTrash = function (ids) { C.S.gone = C.S.gone.filter(function (t) { if (ids.indexOf(t.id) < 0) return true; delete t.cut; C.S.tx.push(t); return false; }); C.save(); };
  C.forget = function (ids) { C.S.gone = C.S.gone.filter(function (t) { return ids.indexOf(t.id) < 0; }); C.save(); };
  C.guess = function (text, sign) { // the item that the same words had last time
    var w = String(text).toLowerCase().replace(/[\d.,]+/g, ' ').replace(/\s+/g, ' ').trim(), hit = null;
    if (w) C.S.tx.forEach(function (t) { var x = C.item(t.item); if (x && !x.hidden && t.sign === sign && String(t.text).toLowerCase().replace(/[\d.,]+/g, ' ').replace(/\s+/g, ' ').trim() === w && (!hit || t.date >= hit.date)) hit = t; });
    return hit ? hit.item : null;
  };
  // "Establish transactions": takes the transfer code from WordKeeper.
  // null: not a whole code. Otherwise {added, here, noAmount}: new ones, ones that came before, and new ones that need an amount.
  C.establish = function (text) {
    var d = SaveCode.find('transfer', text), r = { added: 0, here: 0, noAmount: 0 }, before = JSON.stringify(C.S);
    if (!d || !Array.isArray(d.items)) return null;
    C.noDemo();
    d.items.forEach(function (x) {
      if (!x || x.type !== 'transaction' || !x.id) return; // events, to-dos and time logs are for Number Your Days
      var key = 'transaction:' + x.id; if (C.S.taken.indexOf(key) >= 0) { r.here++; return; }
      var sign = x.sign === '+' ? '+' : '-', words = String(x.text || '').trim().slice(0, 600), n = typeof x.amount === 'number' && isFinite(x.amount) && x.amount >= 0 ? Math.round(x.amount * 100) : null;
      C.S.tx.push({ id: 'wk-transaction-' + x.id, sign: sign, amount: n, item: C.guess(words, sign), text: words, date: goodDay(x.date) ? x.date : C.today(), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time || '') ? x.time : '' });
      C.S.taken.push(key); r.added++; if (n === null) r.noAmount++;
    });
    if (r.added && !C.save()) { C.S = JSON.parse(before); return { failed: true }; }
    return r;
  };
  // ---- budget against what really happened
  // Everyday items count day by day. Bills (bill: 1) count only when the period covers their whole sheet, so rent never makes one day look bad.
  C.compare = function (p) {
    var r = { income: pair(), out: pair(), saving: pair(), bills: pair(), items: {}, cats: {}, unsorted: 0, whole: true };
    function pair() { return { planned: 0, actual: 0 }; }
    for (var m = p.from.slice(0, 7); m <= p.to.slice(0, 7); m = C.addMonths(m, 1)) {
      var b = C.budget(m);
      C.sheets(m, b.split).forEach(function (s, n) {
        var a = s.from > p.from ? s.from : p.from, z = s.to < p.to ? s.to : p.to; if (a > z) return;
        var full = a === s.from && z === s.to; if (!full) r.whole = false;
        Object.keys(b.plan).forEach(function (i) { var v = b.plan[i][n] || 0; if (v) add(i, 'planned', v, full ? 1 : days(a, z) / days(s.from, s.to), full); });
      });
    }
    C.inPeriod(p).forEach(function (t) { if (t.amount === null) return; if (!C.catOf(t.item)) { r.unsorted++; r[t.sign === '+' ? 'income' : 'out'].actual += t.amount; return; } add(t.item, 'actual', C.valueOf(t), 1, r.whole); });
    function add(i, side, v, share, full) {
      var x = C.item(i), c = C.catOf(i); if (!c) return;
      if (!full && (x.bill || c.kind === 'income')) { if (c.kind === 'income') { if (side === 'actual') r.income.actual += v; } else if (side === 'actual') r.bills.actual += v; return; }
      v = v * share;
      (r.items[i] = r.items[i] || pair())[side] += v; (r.cats[c.id] = r.cats[c.id] || pair())[side] += v;
      r[c.kind === 'income' ? 'income' : c.kind === 'saving' ? 'saving' : 'out'][side] += v;
    }
    r.net = { planned: r.income.planned - r.out.planned - r.saving.planned, actual: r.income.actual - r.out.actual - r.saving.actual - r.bills.actual };
    return r;
  };
  // What really came in and went out in a period, bills and all. left is what remains after money set aside.
  C.totals = function (p) {
    var r = { income: 0, out: 0, saving: 0 };
    C.inPeriod(p).forEach(function (t) { if (t.amount === null) return; var c = C.catOf(t.item); if (!c) r[t.sign === '+' ? 'income' : 'out'] += t.amount; else r[c.kind === 'income' ? 'income' : c.kind === 'saving' ? 'saving' : 'out'] += C.valueOf(t); });
    r.left = r.income - r.out - r.saving; return r;
  };
  // A refund (+ on an expense item) makes the spending smaller, and money taken back from income makes the income smaller.
  C.valueOf = function (t) { var c = C.catOf(t.item), inn = c && c.kind === 'income'; return (t.sign === '+') === !!inn ? t.amount : -t.amount; };
  // "Left to spend today": what is left of this sheet's everyday money, shared over its days that are left.
  C.leftToday = function (day) {
    var m = day.slice(0, 7), b = C.budget(m), n = -1, s = C.sheets(m, b.split).filter(function (x, i) { if (x.from <= day && day <= x.to) { n = i; return true; } return false; })[0], plan = 0, before = 0, now = 0;
    function every(i) { var x = C.item(i), c = C.catOf(i); return c && c.kind === 'expense' && !x.bill; }
    Object.keys(b.plan).forEach(function (i) { if (every(i)) plan += b.plan[i][n] || 0; });
    C.inPeriod(s).forEach(function (t) { if (t.amount === null || !every(t.item)) return; if (t.date < day) before += C.valueOf(t); else if (t.date === day) now += C.valueOf(t); });
    var left = days(day, s.to), today = (plan - before) / left;
    return { planned: plan, spentBefore: before, spentToday: now, daysLeft: left, today: today, left: today - now };
  };
  C.billsOf = function (day) { // the bills of the sheet this day is in: [{item, planned, paid}]
    var m = day.slice(0, 7), b = C.budget(m), out = [];
    C.sheets(m, b.split).forEach(function (s, n) { if (day < s.from || day > s.to) return; C.S.items.forEach(function (x) { var c = C.cat(x.cat); if (!x.bill || !c || c.kind === 'income') return; var v = (b.plan[x.id] || [])[n] || 0, paid = C.inPeriod(s).reduce(function (a, t) { return a + (t.item === x.id && t.amount !== null ? C.valueOf(t) : 0); }, 0); if (v || paid) out.push({ item: x, planned: v, paid: paid }); }); });
    return out;
  };
  C.birdsEye = function (months) { // one line for each chosen month, oldest first
    return months.slice().sort().map(function (m) {
      var r = C.compare({ from: m + '-01', to: m + '-' + two(C.daysIn(m)) }), w = C.S.worth[m];
      return { month: m, income: r.income.actual, out: r.out.actual, saving: r.saving.actual, left: r.net.actual, plannedOut: r.out.planned, within: r.out.planned > 0 && r.out.actual <= r.out.planned, savedPart: r.income.actual > 0 ? r.saving.actual / r.income.actual : null, worth: w ? w.own - w.owe : null, cats: r.cats, empty: !C.inPeriod({ from: m + '-01', to: m + '-31' }).length };
    });
  };
  // ---- example numbers, to see the charts before there is anything real. They never go into a save code.
  C.demo = function () {
    if (C.count(C.S)) return false;
    var now = C.today(), m0 = now.slice(0, 7), plan = { 'i-paycheck-1': [450000, 0], 'i-paycheck-2': [0, 450000], 'i-tithe-church': [45000, 45000], 'i-rent-mortgage': [250000, 0], 'i-electricity-power': [0, 40000], 'i-groceries': [60000, 100000], 'i-public-transit': [30000, 40000], 'i-clothing': [0, 45000], 'i-emergency-fund': [20000, 30000], 'i-loan-payments': [0, 80000], 'i-entertainment-outings': [20000, 30000], 'i-phone-airtime-bundles': [25000, 20000], 'i-gifts': [0, 20000] };
    C.S.split = 2; C.S.ui.demo = 1;
    for (var k = 5; k >= 0; k--) { var m = C.addMonths(m0, -k), b = C.S.months[m] = { split: 2, plan: copy(plan) }; fill(m, k); }
    function fill(m, k) { Object.keys(plan).forEach(function (i, n) { plan[i].forEach(function (v, half) {
      if (!v) return; var x = C.item(i), often = x.bill ? 1 : 4, size = x.bill ? v : Math.round(v * (0.84 + 0.07 * k + 0.03 * (n % 3)) / often / 100) * 100;
      for (var j = 0; j < often; j++) { var d = m + '-' + two((half ? 15 : 1) + (x.bill ? n % 5 : j * 3 + n % 3)); if (d <= now) C.S.tx.push({ id: 'demo-' + m + '-' + n + '-' + half + '-' + j, sign: C.catOf(i).kind === 'income' ? '+' : '-', amount: size, item: i, text: '', date: d, time: '' }); }
    }); }); }
    C.save(); return true;
  };
  C.noDemo = function () { if (!C.S.ui.demo) return; C.S = blank(); month(C.today().slice(0, 7)); C.save(); };
  return C;
})();
