// The screens of Count the Cost, first made by the person in Gemini. The data, money math and save codes are in core.js.
(function () {
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var MONTHS_S = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  var JARS_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 108 480 340" role="img" aria-label="Three clay jars with coins, and a young plant growing from one"><g transform="translate(256 424) scale(2.42)"><g transform="translate(-62 -8) scale(0.94)"><ellipse cx="0" cy="1" rx="36" ry="7" fill="#7b4a22" opacity=".25"/><circle cx="-8" cy="-76" r="10" fill="#F2BC4B" stroke="#C98F25" stroke-width="3"/><circle cx="9" cy="-79" r="10" fill="#F2BC4B" stroke="#C98F25" stroke-width="3"/><path d="M-17-66H17Q14-56 24-50Q40-38 34-16Q30 0 16 0H-16Q-30 0-34-16Q-40-38-24-50Q-14-56-17-66Z" fill="#C4703F"/><path d="M17-66Q14-56 24-50Q40-38 34-16Q30 0 16 0H4Q24-10 22-30Q20-46 6-56V-66Z" fill="#9F5429"/><rect x="-21" y="-72" width="42" height="9" rx="4.5" fill="#9F5429"/><path d="M-33-30L-22-22L-11-30L0-22L11-30L22-22L33-30" stroke="#F3DDB4" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g><g transform="translate(62 -8) scale(0.94)"><ellipse cx="0" cy="1" rx="36" ry="7" fill="#7b4a22" opacity=".25"/><circle cx="0" cy="-77" r="10" fill="#F2BC4B" stroke="#C98F25" stroke-width="3"/><circle cx="-1" cy="-88" r="10" fill="#F2BC4B" stroke="#C98F25" stroke-width="3"/><path d="M-17-66H17Q14-56 24-50Q40-38 34-16Q30 0 16 0H-16Q-30 0-34-16Q-40-38-24-50Q-14-56-17-66Z" fill="#A9713A"/><path d="M17-66Q14-56 24-50Q40-38 34-16Q30 0 16 0H4Q24-10 22-30Q20-46 6-56V-66Z" fill="#865425"/><rect x="-21" y="-72" width="42" height="9" rx="4.5" fill="#865425"/><path d="M-33-30L-22-22L-11-30L0-22L11-30L22-22L33-30" stroke="#F3DDB4" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g><g transform="translate(0 2) scale(1.16)"><ellipse cx="0" cy="1" rx="36" ry="7" fill="#7b4a22" opacity=".25"/><path d="M0-68V-100M0-84Q-20-84-23-104Q-2-105 0-84Q2-108 24-108Q22-86 0-84" fill="#6B8846" stroke="#6B8846" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-17-66H17Q14-56 24-50Q40-38 34-16Q30 0 16 0H-16Q-30 0-34-16Q-40-38-24-50Q-14-56-17-66Z" fill="#B5522E"/><path d="M17-66Q14-56 24-50Q40-38 34-16Q30 0 16 0H4Q24-10 22-30Q20-46 6-56V-66Z" fill="#8C3B1D"/><rect x="-21" y="-72" width="42" height="9" rx="4.5" fill="#8C3B1D"/><path d="M-33-30L-22-22L-11-30L0-22L11-30L22-22L33-30" stroke="#F3DDB4" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="-34" cy="-5" r="8" fill="#F2BC4B" stroke="#C98F25" stroke-width="3"/><circle cx="36" cy="-3" r="8" fill="#F2BC4B" stroke="#C98F25" stroke-width="3"/></g></svg>';

  var EXTRA_CAT_COLORS = [
    '#2E7D32','#B07A0A','#4A6FA5','#4F8A2B','#C2571A','#0F7F7A','#8A63B8','#3F3D9E','#B5462F','#D9534A',
    '#1F6F8B','#6D4C41','#AD1457','#558B2F','#283593','#00695C','#6A1B9A','#BF360C'
  ];

  var ICON_GROUPS = {
    'Income': ['banknote','wallet','coins','briefcase','trending-up','piggy-bank','badge-dollar-sign','landmark','hand-coins','circle-plus'],
    'God': ['heart','heart-handshake','church','cross','book-open','gift','helping-hand','sun','sparkles','users'],
    'Housing & Utilities': ['house','building','key','zap','flame','droplet','wifi','smartphone','phone','router','tv','lamp','thermometer','trash-2','wrench','hammer','paint-roller','bed'],
    'Food': ['shopping-cart','shopping-basket','utensils','utensils-crossed','coffee','cup-soda','apple','carrot','egg','pizza','sandwich','beef','fish','cake-slice','ice-cream-cone','chef-hat'],
    'Transportation': ['car','fuel','bus','train-front','bike','motorbike','footprints','map-pin','navigation','ticket','circle-parking','gauge','cog','wrench','shield'],
    'Health & Insurance': ['stethoscope','pill','syringe','heart-pulse','activity','cross','bandage','thermometer','hospital','eye','smile','shield-check','umbrella','file-heart'],
    'Household & Personal': ['spray-can','sparkles','shirt','shopping-bag','scissors','glasses','watch','baby','backpack','graduation-cap','book','pencil','paw-print','flower-2','repeat','package'],
    'Savings & Sinking Funds': ['piggy-bank','vault','target','plane','luggage','calendar','clock','award','gem','rocket','compass','umbrella','shield-alert','layers'],
    'Debt': ['credit-card','receipt','percent','scale','trending-down','circle-arrow-down','calendar-check','circle-check','banknote-x','calculator'],
    'Fun & Lifestyle': ['ticket','film','music','headphones','gamepad-2','camera','palette','dumbbell','trophy','tent','mountain','tree-palm','party-popper','dice-5','smile','star'],
    'General': ['circle-dot','tag','bookmark','flag','folder','grid-3x3','star','bell','lightbulb','box','ellipsis']
  };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }

  function hexToTint(hex, alpha) {
    var h = String(hex || '#89ccf4').replace('#','');
    if (h.length !== 6) return '#f5f3ed';
    var r = parseInt(h.slice(0,2), 16), g = parseInt(h.slice(2,4), 16), b = parseInt(h.slice(4,6), 16);
    var nr = Math.round(r * alpha + 255 * (1 - alpha));
    var ng = Math.round(g * alpha + 255 * (1 - alpha));
    var nb = Math.round(b * alpha + 255 * (1 - alpha));
    return 'rgb(' + nr + ',' + ng + ',' + nb + ')';
  }

  function iconSvg(name) { // only drawings from icons.js, never typed text
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  function makeIconCircle(iconName, color, fallbackLetter) {
    var wrap = el('span', 'icon-circle');
    wrap.style.color = color || '#222222';
    if (ICONS[iconName]) {
      wrap.innerHTML = iconSvg(iconName);
    } else {
      wrap.textContent = (fallbackLetter || '?').toUpperCase().slice(0,1);
    }
    return wrap;
  }

  function parseYMD(s) {
    var a = s.split('-');
    return new Date(+a[0], +a[1] - 1, +(a[2] || 1), 12);
  }

  function fmtMonth(m) {
    var a = m.split('-');
    return MONTHS[+a[1] - 1] + ' ' + a[0];
  }

  function fmtMonthShort(m) {
    var a = m.split('-');
    return MONTHS_S[+a[1] - 1] + ' \u2019' + a[0].slice(2);
  }

  function fmtPeriodLabel(view, p) {
    var a = parseYMD(p.from), b = parseYMD(p.to);
    if (view === 'day') return DAYS[a.getDay()] + ', ' + MONTHS[a.getMonth()] + ' ' + a.getDate() + ', ' + a.getFullYear();
    if (view === 'month') return MONTHS[a.getMonth()] + ' ' + a.getFullYear();
    return MONTHS[a.getMonth()] + ' ' + a.getDate() + ' to ' + (a.getMonth() === b.getMonth() ? '' : MONTHS[b.getMonth()] + ' ') + b.getDate() + ', ' + b.getFullYear();
  }

  function fmtDayShort(dStr) {
    var d = parseYMD(dStr);
    return DAYS[d.getDay()].slice(0,3) + ', ' + MONTHS_S[d.getMonth()] + ' ' + d.getDate();
  }

  function showCentsPlain(cents) {
    if (cents === null || cents === undefined) return '';
    var a = Math.abs(Math.round(cents));
    var w = Math.floor(a / 100), c = a % 100;
    return w + (c ? '.' + (c < 10 ? '0' : '') + c : '');
  }

  function pct(part, whole) { // '12.5%'. Small parts never read as nothing.
    if (!(whole > 0) || !part) return '0%';
    var v = Math.round(Math.abs(part) / whole * 1000) / 10;
    return (part < 0 ? '\u2212' : '') + (v ? v : 'under 0.1') + '%';
  }

  function shareBar(part, whole, color) { // how big a part is of everything
    var t = el('div', 'bar-track'), f = el('div', 'bar-fill');
    f.style.width = (whole > 0 ? Math.min(100, Math.max(0, part / whole * 100)) : 0) + '%'; f.style.backgroundColor = color;
    t.setAttribute('aria-hidden', 'true'); t.appendChild(f);
    return t;
  }

  function daysCount(p) {
    return Math.round((parseYMD(p.to) - parseYMD(p.from)) / 864e5) + 1;
  }

  function showMoneySigned(cents, plusForPos) {
    var s = Cost.show(Math.abs(cents));
    if (cents < 0) return '\u2212' + s;
    if (cents > 0 && plusForPos) return '+' + s;
    return s;
  }

  // ---- Screen State ----
  var uiDay = '';
  var uiMonth = '';
  var uiSheet = 0; // 0..split-1, or 'all'
  var pctSheet = 'all'; // the Percent view starts with the whole month
  var wentOpen = {}; // categories that are open in "Where the money went"
  var cmpView = 'day';
  var cmpDay = '';
  var birdMode = '6'; // '3','6','12','year','custom'
  var birdCustom = [];
  var foldedCats = {};
  var filterState = { sort: 'date-desc', sign: '', cat: '', item: '', min: '', max: '', text: '' };
  var selectMode = false;
  var selectedIds = [];
  var warnedNoSave = false;
  var lastDaySeen = '';
  var toastTimer = null;
  var layers = []; // the open windows, each as its close function
  var reread = false; // another window changed the data while a window was open here
  var cmpShowAllMap = {};

  function showToast(msg, btnLabel, btnCb, duration) {
    var box = document.getElementById('toast');
    var txt = document.getElementById('toastText');
    var btn = document.getElementById('toastBtn');
    txt.textContent = msg;
    if (btnLabel && btnCb) {
      btn.textContent = btnLabel;
      btn.classList.remove('hidden');
      btn.onclick = function () { box.classList.add('hidden'); clearTimeout(toastTimer); btnCb(); };
    } else {
      btn.classList.add('hidden');
      btn.onclick = null;
    }
    box.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.add('hidden'); }, duration || 3200);
  }

  function updateSavePill() {
    var pill = document.getElementById('savePill');
    if (!Cost.saving) {
      pill.textContent = 'Session only';
      pill.classList.add('bad');
      if (!warnedNoSave) {
        warnedNoSave = true;
        showToast("This browser isn't saving. Turn off Private Browsing, or open the app in Safari or Chrome.", null, null, 5000);
      }
    } else {
      pill.textContent = 'Saved ' + Cost.clock();
      pill.classList.remove('bad');
    }
  }

  // Windows lie on top of each other: a new budget item opens over the transaction that it is for.
  // build(win, close, beside): beside(fn) says what a tap next to the window does; without it, the tap closes it.
  function openModal(build) {
    var back = el('div', 'backdrop'), win = el('div', 'window'), beside = close;
    win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true');
    function close() {
      var i = layers.indexOf(close); if (i < 0) return;
      layers.splice(i, 1); document.body.removeChild(back);
      if (!layers.length) closedAll();
    }
    layers.push(close);
    back.appendChild(win);
    back.addEventListener('click', function (e) { if (e.target === back) beside(); });
    build(win, close, function (fn) { beside = fn; });
    var t = win.querySelector('.win-title'); if (t) win.setAttribute('aria-label', t.textContent);
    document.body.appendChild(back);
  }
  var openPicker = openModal;

  function closedAll() { // what had to wait while a window was open
    if (reread) { reread = false; Cost.load(); renderAll(); }
    renew();
  }

  function askConfirm(title, message, okLabel, okClass, onOk) {
    openModal(function (win, close) {
      win.appendChild(el('h2', 'win-title', title));
      var p = el('p', '', message);
      p.style.fontSize = '14.5px';
      p.style.marginBottom = '12px';
      win.appendChild(p);
      var acts = el('div', 'win-actions');
      var cancel = el('button', 'btn', 'Cancel');
      cancel.type = 'button';
      cancel.onclick = close;
      var ok = el('button', 'btn ' + (okClass || 'btn-pink'), okLabel || 'Yes');
      ok.type = 'button';
      ok.onclick = function () { close(); onOk(); };
      acts.appendChild(cancel);
      acts.appendChild(ok);
      win.appendChild(acts);
    });
  }

  // ---- Render Helpers ----
  function activeFilterCount() {
    var c = 0;
    if (filterState.sign) c++;
    if (filterState.cat) c++;
    if (filterState.item) c++;
    if (filterState.min !== '') c++;
    if (filterState.max !== '') c++;
    if (filterState.text) c++;
    return c;
  }

  function filteredTx(periodList) {
    var out = periodList.filter(function (t) {
      if (filterState.sign && t.sign !== filterState.sign) return false;
      if (filterState.cat) {
        var cat = Cost.catOf(t.item);
        if (!cat || cat.id !== filterState.cat) return false;
      }
      if (filterState.item && t.item !== filterState.item) return false;
      if (filterState.min !== '') {
        var minC = Cost.parse(filterState.min);
        if (minC !== null && (t.amount === null || t.amount < minC)) return false;
      }
      if (filterState.max !== '') {
        var maxC = Cost.parse(filterState.max);
        if (maxC !== null && (t.amount === null || t.amount > maxC)) return false;
      }
      if (filterState.text) {
        var q = filterState.text.toLowerCase();
        var item = Cost.item(t.item);
        var hay = ((t.text || '') + ' ' + (item ? item.name : '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });

    out.sort(function (a, b) {
      var aNeed = (a.amount === null || a.item === null) ? 0 : 1;
      var bNeed = (b.amount === null || b.item === null) ? 0 : 1;
      if (aNeed !== bNeed) return aNeed - bNeed;

      var s = filterState.sort;
      if (s === 'amount-desc') return (b.amount || 0) - (a.amount || 0);
      if (s === 'amount-asc') return (a.amount || 0) - (b.amount || 0);
      if (s === 'cat-asc' || s === 'cat-desc') {
        var ca = (Cost.catOf(a.item) || { name: 'zzz' }).name;
        var cb = (Cost.catOf(b.item) || { name: 'zzz' }).name;
        return s === 'cat-asc' ? ca.localeCompare(cb) : cb.localeCompare(ca);
      }
      if (s === 'item-asc' || s === 'item-desc') {
        var ia = (Cost.item(a.item) || { name: 'zzz' }).name;
        var ib = (Cost.item(b.item) || { name: 'zzz' }).name;
        return s === 'item-asc' ? ia.localeCompare(ib) : ib.localeCompare(ia);
      }
      var ad = a.date + ' ' + (a.time || '00:00');
      var bd = b.date + ' ' + (b.time || '00:00');
      return s === 'date-asc' ? ad.localeCompare(bd) : bd.localeCompare(ad);
    });
    return out;
  }

  function renderTopHalf() {
    var shell = document.getElementById('appShell');
    var demo = document.getElementById('demoStrip');
    if (Cost.S.ui.demo) {
      demo.classList.remove('hidden');
      shell.classList.add('has-demo');
    } else {
      demo.classList.add('hidden');
      shell.classList.remove('has-demo');
    }

    var today = Cost.today();
    var td = parseYMD(today);
    document.getElementById('todayText').textContent = DAYS[td.getDay()] + ', ' + MONTHS_S[td.getMonth()] + ' ' + td.getDate();

    var view = Cost.S.ui.txView || 'day';
    var btns = document.querySelectorAll('#txViewSeg button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-v') === view);
    }

    var p = Cost.period(view, uiDay);
    document.getElementById('txDateLine').textContent = fmtPeriodLabel(view, p);

    var tot = Cost.totals(p);
    var outTotal = tot.out + tot.saving;
    var strip = document.getElementById('txTotals');
    strip.innerHTML = '';

    var sIn = el('span', 'tot-item', 'In ' + Cost.show(tot.income));
    var sOut = el('span', 'tot-item', 'Out ' + Cost.show(outTotal));
    var leftCls = 'tot-item ' + (tot.left > 0 ? 'good' : (tot.left < 0 ? 'over' : ''));
    var sLeft = el('span', leftCls, 'Left over ' + showMoneySigned(tot.left, true));
    strip.appendChild(sIn); strip.appendChild(sOut); strip.appendChild(sLeft);

    var allTx = Cost.inPeriod(p);
    var listTx = filteredTx(allTx);
    var chip = document.getElementById('filterChip');
    if (activeFilterCount() > 0 || filterState.sort !== 'date-desc') {
      chip.textContent = 'Filtered: ' + listTx.length + ' of ' + allTx.length + ' \u00d7';
      chip.classList.remove('hidden');
    } else {
      chip.classList.add('hidden');
    }

    var selBar = document.getElementById('selectBar');
    var topActs = document.getElementById('topActions');
    if (selectMode) {
      selBar.classList.remove('hidden');
      topActs.classList.add('hidden');
      document.getElementById('selectCount').textContent = selectedIds.length + ' chosen';
    } else {
      selBar.classList.add('hidden');
      topActs.classList.remove('hidden');
    }

    var list = document.getElementById('txList'), txAt = list.scrollTop;
    setTimeout(function () { list.scrollTop = txAt; }, 0);
    list.innerHTML = '';
    if (listTx.length === 0) {
      var emp = el('div', 'empty-state');
      emp.innerHTML = JARS_SVG;
      emp.appendChild(el('p', '', allTx.length === 0 ? 'Nothing here yet. Tap Add transaction when money comes in or goes out.' : 'No transactions match this filter.'));
      list.appendChild(emp);
      return;
    }

    var lastDate = '';
    var showDayHeads = (view !== 'day' && filterState.sort.indexOf('date') === 0);

    listTx.forEach(function (t) {
      var needsAmt = t.amount === null;
      var needsItem = !t.item || !Cost.item(t.item);
      if (showDayHeads && !needsAmt && !needsItem && t.date !== lastDate) {
        lastDate = t.date;
        list.appendChild(el('div', 'day-heading', fmtDayShort(t.date)));
      }
      var item = Cost.item(t.item);
      var cat = Cost.catOf(t.item);
      var card = el('div', 'tx-card');
      if (needsAmt || needsItem) {
        card.classList.add('needs');
      } else if (cat) {
        card.style.backgroundColor = hexToTint(cat.color, 0.15);
      }
      if (selectedIds.indexOf(t.id) >= 0) {
        card.classList.add('selected');
        card.appendChild(el('span', 'tx-tick', '\u2713'));
      }

      card.appendChild(makeIconCircle(item ? item.icon : 'circle-dot', cat ? cat.color : '#5c584e', item ? item.name : '?'));

      var main = el('div', 'tx-main');
      main.appendChild(el('div', 'tx-item', needsItem ? 'Choose a budget item' : item.name));
      if (t.text) main.appendChild(el('div', 'tx-desc', t.text));
      var metaParts = [fmtDayShort(t.date)];
      if (t.time) metaParts.push(t.time);
      if (needsAmt) metaParts.push('Needs an amount');
      main.appendChild(el('div', 'tx-meta', metaParts.join(' \u00b7 ')));
      card.appendChild(main);

      var amtText = needsAmt ? '—' : ((t.sign === '+' ? '+' : '\u2212') + Cost.show(t.amount));
      var amt = el('div', 'tx-amt tabular ' + (needsAmt ? 'wait' : (t.sign === '+' ? 'good' : '')));
      amt.textContent = amtText;
      card.appendChild(amt);

      // Hold 500ms to select, or tap to edit / toggle selection
      var holdTimer = null, startX = 0, startY = 0, didHold = false, cancelled = false;
      card.addEventListener('pointerdown', function (e) {
        didHold = false; cancelled = false;
        startX = e.clientX; startY = e.clientY;
        if (!selectMode) {
          holdTimer = setTimeout(function () {
            if (cancelled) return;
            didHold = true;
            selectMode = true;
            if (selectedIds.indexOf(t.id) < 0) selectedIds.push(t.id);
            renderTopHalf();
          }, 500);
        }
      });
      card.addEventListener('pointermove', function (e) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
          cancelled = true;
          clearTimeout(holdTimer);
        }
      });
      card.addEventListener('pointerup', function () { clearTimeout(holdTimer); });
      card.addEventListener('pointercancel', function () { cancelled = true; clearTimeout(holdTimer); });
      card.addEventListener('click', function () {
        if (didHold) { didHold = false; return; }
        if (selectMode) {
          var idx = selectedIds.indexOf(t.id);
          if (idx >= 0) selectedIds.splice(idx, 1); else selectedIds.push(t.id);
          if (selectedIds.length === 0) selectMode = false;
          renderTopHalf();
        } else {
          openTxModal(t);
        }
      });

      list.appendChild(card);
    });
  }

  function usedBar(it, cat, planned, used) { // how much of an amount is already used
    if (planned <= 0 && used <= 0) return null;
    var pct = planned > 0 ? used / planned * 100 : 100, over = pct > 100 || planned <= 0, trk = el('div', 'bar-track'), fil = el('div', 'bar-fill');
    if (cat.kind !== 'income' && over) fil.classList.add('bar-over'); else fil.style.backgroundColor = cat.color;
    fil.style.width = Math.min(100, Math.max(0, pct)) + '%';
    trk.setAttribute('role', 'img'); trk.setAttribute('aria-label', it.name + ': ' + Cost.show(used) + ' of ' + Cost.show(planned));
    trk.appendChild(fil);
    return trk;
  }

  function renderBottomHalf() {
    var planView = Cost.S.ui.planView || 'budget';
    var btns = document.querySelectorAll('#planViewSeg button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-v') === planView);
    }

    var b = Cost.budget(uiMonth);
    var sheets = Cost.sheets(uiMonth, b.split);
    if (uiSheet !== 'all' && uiSheet >= sheets.length) uiSheet = 0;
    if (pctSheet !== 'all' && pctSheet >= sheets.length) pctSheet = 'all';
    var isPct = planView === 'percent', activeSheet = sheets.length === 1 ? 0 : (isPct ? pctSheet : uiSheet);

    document.getElementById('planDateLine').textContent = fmtMonth(uiMonth);

    var leftObj = Cost.left(uiMonth, activeSheet === 'all' ? null : activeSheet);
    var leftEl = document.getElementById('leftStatus');
    if (planView === 'budget') {
      showLeft(leftObj);
    } else if (isPct) {
      // Every percentage is a part of the planned income, or of everything planned while there is no income yet.
      var base = leftObj.income || leftObj.out;
      leftEl.className = 'left-status tabular ' + (!base || leftObj.left > 0 ? 'wait' : leftObj.left < 0 ? 'over' : 'good');
      leftEl.textContent = !base ? 'Fill in your budget first' : !leftObj.income ? 'How everything planned is shared' :
        leftObj.left < 0 ? pct(leftObj.out, base) + ' planned, more than comes in' : pct(leftObj.out, base) + ' planned, ' + pct(leftObj.left, base) + ' left to budget';
      document.getElementById('budgetSubtotals').textContent = !base ? 'Then see what part each item takes.' : '100% is ' + Cost.show(base) + (leftObj.income ? ', your planned income' : ', everything planned');
    } else {
      var avgView = Cost.S.ui.avgView || 'week';
      var nDays = Cost.daysIn(uiMonth);
      var mult = avgView === 'day' ? 1 / nDays : (avgView === 'week' ? 7 / nDays : (avgView === 'half' ? 0.5 : 1));
      var unitLbl = avgView === 'day' ? 'a day' : (avgView === 'week' ? 'a week' : (avgView === 'half' ? 'bi-weekly' : 'a month'));
      var mLeft = Cost.left(uiMonth, null);
      leftEl.className = 'left-status tabular';
      leftEl.textContent = 'Average ' + unitLbl;
      document.getElementById('budgetSubtotals').textContent =
        'In ' + Cost.show(mLeft.income * mult) + ' \u00b7 Out ' + Cost.show(mLeft.out * mult) + ' \u00b7 Left ' + showMoneySigned(mLeft.left * mult, true);
    }

    var chips = document.getElementById('sheetChips');
    chips.innerHTML = '';
    if ((planView === 'budget' || isPct) && sheets.length > 1) {
      chips.classList.remove('hidden');
      sheets.forEach(function (s, idx) {
        var lbl = sheets.length === 2 ? (idx === 0 ? '1st half' : '2nd half') : ('Week ' + (idx + 1));
        var c = el('button', 'chip' + (activeSheet === idx ? ' active' : ''), lbl);
        c.type = 'button';
        c.onclick = function () { if (isPct) pctSheet = idx; else uiSheet = idx; renderBottomHalf(); };
        chips.appendChild(c);
      });
      var allChip = el('button', 'chip' + (activeSheet === 'all' ? ' active' : ''), 'Whole month');
      allChip.type = 'button';
      allChip.onclick = function () { if (isPct) pctSheet = 'all'; else uiSheet = 'all'; renderBottomHalf(); };
      chips.appendChild(allChip);
    } else if (planView === 'averages') {
      chips.classList.remove('hidden');
      var av = Cost.S.ui.avgView || 'week';
      [['day','Daily'],['week','Weekly'],['half','Bi-weekly'],['month','Monthly']].forEach(function (pair) {
        var c = el('button', 'chip' + (av === pair[0] ? ' active' : ''), pair[1]);
        c.type = 'button';
        c.onclick = function () { Cost.S.ui.avgView = pair[0]; Cost.save(); renderBottomHalf(); };
        chips.appendChild(c);
      });
    } else {
      chips.classList.add('hidden');
    }

    var list = document.getElementById('planList'), planAt = list.scrollTop;
    list.innerHTML = '';

    if (planView === 'budget') {
      var guideLink = el('button', 'link-btn', 'What to plan first');
      guideLink.type = 'button';
      guideLink.style.minHeight = '32px';
      guideLink.style.padding = '0 2px 4px';
      guideLink.onclick = openGuideModal;
      list.appendChild(guideLink);

      if (b.copied) {
        list.appendChild(el('div', 'copy-note', 'Copied from ' + MONTHS[+b.copied.slice(5,7) - 1] + '. Change what is different.'));
      }
    }

    // Actual spent for thin bars
    var periodRange = (planView === 'budget' && activeSheet !== 'all')
      ? sheets[activeSheet]
      : { from: uiMonth + '-01', to: uiMonth + '-' + (Cost.daysIn(uiMonth) < 10 ? '0' : '') + Cost.daysIn(uiMonth) };
    var actualByItem = {};
    Cost.inPeriod(periodRange).forEach(function (t) {
      if (t.amount === null || !t.item) return;
      actualByItem[t.item] = (actualByItem[t.item] || 0) + Cost.valueOf(t);
    });

    var avgView2 = Cost.S.ui.avgView || 'week';
    var avgUnit = avgView2 === 'day' ? ' a day' : (avgView2 === 'week' ? ' a week' : (avgView2 === 'half' ? ' bi-weekly' : ' a month'));

    var visibleCats = Cost.S.cats.filter(function (c) {
      if (!c.hidden) return true;
      return Cost.S.items.some(function (it) {
        return it.cat === c.id && ((b.plan[it.id] || []).some(function (v) { return v > 0; }) || (actualByItem[it.id] || 0) !== 0);
      });
    });

    var inputRefs = [];
    visibleCats.forEach(function (cat) {
      var catItems = Cost.S.items.filter(function (it) {
        if (it.cat !== cat.id) return false;
        if (!it.hidden) return true;
        return (b.plan[it.id] || []).some(function (v) { return v > 0; }) || (actualByItem[it.id] || 0) !== 0;
      });
      var catSum = 0;
      catItems.forEach(function (it) {
        var arr = b.plan[it.id] || [];
        if (activeSheet === 'all' || planView === 'averages') {
          catSum += arr.reduce(function (x,y){return x+y;}, 0);
        } else {
          catSum += arr[activeSheet] || 0;
        }
      });

      var card = el('div', 'cat-card');
      var head = el('div', 'cat-head');
      head.style.backgroundColor = cat.color;

      var nameBtn = el('button', 'cat-name-btn', cat.name);
      nameBtn.type = 'button';
      nameBtn.onclick = function () { openCatModal(cat); };
      head.appendChild(nameBtn);

      var right = el('div', 'cat-right');
      var dispCatSum = catSum;
      if (planView === 'averages') {
        var nd = Cost.daysIn(uiMonth);
        var m2 = avgView2 === 'day' ? 1/nd : (avgView2 === 'week' ? 7/nd : (avgView2 === 'half' ? 0.5 : 1));
        dispCatSum = catSum * m2;
      }
      var catTotal = el('span', 'cat-total tabular', isPct ? pct(catSum, base) : Cost.show(dispCatSum));
      right.appendChild(catTotal);
      var isFold = !!foldedCats[cat.id];
      var foldBtn = el('button', 'cat-fold', isFold ? '\u25b8' : '\u25be');
      foldBtn.type = 'button';
      foldBtn.setAttribute('aria-label', isFold ? 'Open category' : 'Close category');
      foldBtn.onclick = function () { foldedCats[cat.id] = !foldedCats[cat.id]; renderBottomHalf(); };
      right.appendChild(foldBtn);
      head.appendChild(right);
      card.appendChild(head);

      if (!isFold) {
        catItems.forEach(function (it) {
          var row = el('div', 'item-row');
          var top = el('div', 'item-top');
          var left = el('div', 'item-left');
          left.appendChild(makeIconCircle(it.icon, cat.color, it.name));
          var nmWrap = el('div', '');
          nmWrap.style.minWidth = '0';
          nmWrap.appendChild(el('div', 'item-name', it.name));
          if (it.bill) nmWrap.appendChild(el('div', 'item-bill-tag', 'Paid all at once'));
          left.appendChild(nmWrap);
          left.onclick = function () { openItemModal(it); };
          top.appendChild(left);

          var arr = b.plan[it.id] || [];
          var plannedVal = (activeSheet === 'all' || planView === 'averages')
            ? arr.reduce(function (x,y){return x+y;}, 0)
            : (arr[activeSheet] || 0);

          if (planView === 'budget' && activeSheet !== 'all') {
            var inp = document.createElement('input');
            inp.type = 'text';
            inp.inputMode = 'decimal';
            inp.enterKeyHint = 'next';
            inp.className = 'item-input';
            inp.value = plannedVal ? showCentsPlain(plannedVal) : '';
            inp.placeholder = '0';
            inp.setAttribute('aria-label', it.name + ' planned amount');
            inp.addEventListener('input', function () {
              var parsed = inp.value.trim() === '' ? 0 : Cost.parse(inp.value);
              if (parsed === null) return;
              Cost.setPlan(uiMonth, it.id, activeSheet, parsed);
              var plan = Cost.budget(uiMonth).plan;
              catTotal.textContent = Cost.show(catItems.reduce(function (a, x) { return a + ((plan[x.id] || [])[activeSheet] || 0); }, 0));
              var nb = usedBar(it, cat, parsed, actualByItem[it.id] || 0), ob = row.querySelector('.bar-track');
              if (ob) row.removeChild(ob);
              if (nb) row.appendChild(nb);
              refreshBudgetTotalsOnly();
            });
            inp.addEventListener('blur', function () { // show what was really kept
              var v = ((Cost.budget(uiMonth).plan[it.id] || [])[activeSheet]) || 0;
              inp.value = v ? showCentsPlain(v) : '';
            });
            inp.addEventListener('keydown', function (e) {
              if (e.key === 'Enter') {
                var idx = inputRefs.indexOf(inp);
                if (idx >= 0 && idx + 1 < inputRefs.length) {
                  e.preventDefault();
                  inputRefs[idx + 1].focus();
                } else {
                  inp.blur();
                }
              }
            });
            inputRefs.push(inp);
            top.appendChild(inp);
          } else if (isPct) {
            var sh = el('div', 'item-share tabular');
            sh.appendChild(el('b', '', pct(plannedVal, base)));
            sh.appendChild(el('small', '', Cost.show(plannedVal)));
            top.appendChild(sh);
          } else if (planView === 'budget' && activeSheet === 'all') {
            top.appendChild(el('div', 'item-readonly tabular', Cost.show(plannedVal)));
          } else {
            var avg = Cost.average(uiMonth, it.id);
            var avAmt = avg[avgView2];
            top.appendChild(el('div', 'item-readonly tabular', Cost.show(avAmt) + avgUnit));
          }

          row.appendChild(top);

          if (planView === 'budget') {
            var ub = usedBar(it, cat, plannedVal, actualByItem[it.id] || 0);
            if (ub) row.appendChild(ub);
          } else if (isPct) {
            if (plannedVal > 0) {
              row.appendChild(shareBar(plannedVal, base, cat.color));
              if (plannedVal < catSum && cat.kind !== 'income') row.appendChild(el('div', 'item-pace tabular', pct(plannedVal, catSum) + ' of ' + cat.name));
            }
          } else if (planView === 'averages' && sheets.length > 1) {
            var vals = sheets.map(function (s, si) { return arr[si] || 0; });
            var differs = vals.some(function (v) { return v !== vals[0]; });
            if (differs) {
              var parts = sheets.map(function (s, si) {
                var sName = sheets.length === 2 ? (si === 0 ? '1st half' : '2nd half') : ('Week ' + (si + 1));
                return sName + ' ' + Cost.show(vals[si] / daysCount(s)) + ' a day';
              });
              row.appendChild(el('div', 'item-pace tabular', parts.join(', ')));
            }
          }

          card.appendChild(row);
        });

        if (planView === 'budget') {
          var addIt = el('button', 'cat-add-item', '+ Add item');
          addIt.type = 'button';
          addIt.onclick = function () { openItemModal(null, cat.id); };
          card.appendChild(addIt);
        }
      }

      list.appendChild(card);
    });

    if (planView === 'budget') {
      var addCat = el('button', 'btn btn-sm btn-yellow', '+ Add category');
      addCat.type = 'button';
      addCat.style.width = '100%';
      addCat.style.marginTop = '4px';
      addCat.onclick = function () { openCatModal(null); };
      list.appendChild(addCat);
    }

    list.scrollTop = planAt;

    // Footer links
    var foot = document.getElementById('footerLinks');
    foot.innerHTML = '';
    if (SaveCode.housed()) {
      var allApps = document.createElement('a');
      allApps.className = 'link-btn';
      allApps.href = '../app/';
      allApps.textContent = 'All apps';
      foot.appendChild(allApps);
    } else {
      var saveBtn = el('button', 'link-btn', 'Save my progress');
      saveBtn.type = 'button';
      saveBtn.onclick = handleSaveProgress;
      foot.appendChild(saveBtn);
    }
    var menuBtn = el('button', 'link-btn', 'Menu');
    menuBtn.type = 'button';
    menuBtn.onclick = openMenu;
    foot.appendChild(menuBtn);
  }

  function showLeft(o) {
    var e = document.getElementById('leftStatus'), cls = 'good', t = '\u2713 ' + Cost.show(0) + ' left to budget. Every coin has a job!';
    if (!o.income && !o.out) { cls = 'wait'; t = 'Start here: write your income below'; }
    else if (o.left > 0) { cls = 'wait'; t = Cost.show(o.left) + ' left to budget'; }
    else if (o.left < 0) { cls = 'over'; t = Cost.show(-o.left) + ' too much planned'; }
    e.className = 'left-status tabular ' + cls; e.textContent = t;
    document.getElementById('budgetSubtotals').textContent = 'Total income ' + Cost.show(o.income) + ' \u00b7 Total expenditures ' + Cost.show(o.out);
  }

  function refreshBudgetTotalsOnly() {
    var b = Cost.budget(uiMonth);
    var sheets = Cost.sheets(uiMonth, b.split);
    var activeSheet = sheets.length === 1 ? 0 : uiSheet;
    var leftObj = Cost.left(uiMonth, activeSheet === 'all' ? null : activeSheet);
    var leftEl = document.getElementById('leftStatus');
    showLeft(leftObj);
  }

  function renderAll() {
    renderTopHalf();
    renderBottomHalf();
    updateSavePill();
    if (!document.getElementById('menuPage').classList.contains('hidden')) openMenu();
    if (!document.getElementById('comparePage').classList.contains('hidden')) renderCompare();
  }

  // ---- Transaction Modal ----
  function lastUsedItemIds(sign) {
    var out = [], seen = {};
    var copy = Cost.S.tx.slice().sort(function (a,b) { return (b.date + b.time).localeCompare(a.date + a.time); });
    for (var i = 0; i < copy.length && out.length < 5; i++) {
      var t = copy[i];
      if (t.item && !seen[t.item] && (!sign || t.sign === sign)) {
        var it = Cost.item(t.item);
        if (it && !it.hidden) { seen[t.item] = 1; out.push(t.item); }
      }
    }
    return out;
  }

  function openItemPicker(currentItemId, sign, onPick) {
    openPicker(function (win, close) {
      win.appendChild(el('h2', 'win-title', 'Choose a budget item'));
      var f = el('div', 'field');
      var search = document.createElement('input');
      search.type = 'text';
      search.placeholder = 'Search budget items...';
      f.appendChild(search);
      win.appendChild(f);

      var list = el('div', '');
      list.style.maxHeight = '52vh';
      list.style.overflowY = 'auto';
      win.appendChild(list);

      function draw(q) {
        list.innerHTML = '';
        var ql = String(q || '').toLowerCase().trim();
        var recent = lastUsedItemIds(sign).map(function (id) { return Cost.item(id); }).filter(Boolean);
        if (!ql && recent.length > 0) {
          list.appendChild(el('div', 'day-heading', 'Last used'));
          recent.forEach(function (it) { list.appendChild(makeRow(it)); });
        }
        var cats = Cost.S.cats.filter(function (c) { return !c.hidden; }).slice();
        cats.sort(function (a, b) {
          var aMatch = (sign === '+') === (a.kind === 'income');
          var bMatch = (sign === '+') === (b.kind === 'income');
          return aMatch === bMatch ? 0 : (aMatch ? -1 : 1);
        });
        cats.forEach(function (cat) {
          var items = Cost.S.items.filter(function (it) {
            return !it.hidden && it.cat === cat.id && (!ql || it.name.toLowerCase().indexOf(ql) >= 0 || cat.name.toLowerCase().indexOf(ql) >= 0);
          });
          if (!items.length) return;
          list.appendChild(el('div', 'day-heading', cat.name));
          items.forEach(function (it) { list.appendChild(makeRow(it)); });
        });
      }

      function makeRow(it) {
        var cat = Cost.cat(it.cat);
        var b = el('button', 'btn menu-btn');
        b.type = 'button';
        if (it.id === currentItemId) b.classList.add('btn-yellow');
        b.appendChild(makeIconCircle(it.icon, cat ? cat.color : '#222', it.name));
        b.appendChild(el('span', '', it.name));
        b.onclick = function () { close(); onPick(it.id); };
        return b;
      }

      search.addEventListener('input', function () { draw(search.value); });
      draw('');

      var newBtn = el('button', 'btn btn-green menu-btn', '+ New budget item');
      newBtn.type = 'button';
      newBtn.style.marginTop = '8px';
      newBtn.onclick = function () {
        close();
        openItemModal(null, sign === '+' ? 'c-income' : 'c-food', function (createdId) {
          if (createdId) onPick(createdId);
        });
      };
      win.appendChild(newBtn);

      var acts = el('div', 'win-actions');
      var cancel = el('button', 'btn', 'Cancel');
      cancel.type = 'button';
      cancel.onclick = close;
      acts.appendChild(cancel);
      win.appendChild(acts);
    });
  }

  function openTxModal(existing) {
    var sign = existing ? existing.sign : '-';
    var chosenItem = existing ? existing.item : null;

    openModal(function (win, close, beside) {
      win.appendChild(el('h2', 'win-title', existing ? 'Edit transaction' : 'Add transaction'));

      // 1. Expense / Income toggle
      var segWrap = el('div', 'field');
      var seg = el('div', 'segmented');
      seg.style.width = '100%';
      var btnExp = el('button', sign === '-' ? 'active' : '', '\u2212 Expense');
      var btnInc = el('button', sign === '+' ? 'active' : '', '+ Income');
      btnExp.type = 'button'; btnInc.type = 'button';
      btnExp.style.flex = '1'; btnInc.style.flex = '1';
      function setSign(s) { sign = s; btnExp.classList.toggle('active', s === '-'); btnInc.classList.toggle('active', s === '+'); }
      btnExp.onclick = function () { setSign('-'); };
      btnInc.onclick = function () { setSign('+'); };
      seg.appendChild(btnExp); seg.appendChild(btnInc);
      segWrap.appendChild(seg);
      win.appendChild(segWrap);

      // 2. Amount
      var af = el('div', 'field');
      af.appendChild(el('label', '', 'Amount'));
      var aw = el('div', 'amount-input-wrap');
      aw.appendChild(el('span', 'amount-cur', Cost.S.currency));
      var amtInp = document.createElement('input');
      amtInp.type = 'text';
      amtInp.inputMode = 'decimal';
      amtInp.placeholder = '0';
      amtInp.value = (existing && existing.amount !== null) ? showCentsPlain(existing.amount) : '';
      aw.appendChild(amtInp);
      af.appendChild(aw);
      win.appendChild(af);

      // 3. Budget item button
      var itf = el('div', 'field');
      itf.appendChild(el('label', '', 'Budget item'));
      var itBtn = el('button', 'btn menu-btn', '');
      itBtn.type = 'button';
      function drawItBtn() {
        itBtn.innerHTML = '';
        var it = Cost.item(chosenItem);
        var cat = it ? Cost.cat(it.cat) : null;
        if (it) {
          itBtn.appendChild(makeIconCircle(it.icon, cat ? cat.color : '#222', it.name));
          itBtn.appendChild(el('span', '', it.name));
        } else {
          itBtn.appendChild(el('span', 'muted', 'Choose a budget item'));
        }
      }
      drawItBtn();
      itBtn.onclick = function () {
        openItemPicker(chosenItem, sign, function (id) {
          chosenItem = id; drawItBtn();
          var c = Cost.catOf(id); if (c) setSign(c.kind === 'income' ? '+' : '-'); // a refund can still be set to Income after this
        });
      };
      itf.appendChild(itBtn);
      win.appendChild(itf);

      // 4. Description
      var df = el('div', 'field');
      df.appendChild(el('label', '', 'Description'));
      var desc = document.createElement('textarea');
      desc.maxLength = 600;
      desc.placeholder = 'Optional note...';
      desc.value = existing ? (existing.text || '') : '';
      desc.addEventListener('blur', function () {
        if (!chosenItem && desc.value.trim()) {
          var g = Cost.guess(desc.value, sign);
          if (g) { chosenItem = g; drawItBtn(); }
        }
      });
      df.appendChild(desc);
      win.appendChild(df);

      // 5. Date and time
      var r2 = el('div', 'row-2');
      var dateF = el('div', 'field');
      dateF.appendChild(el('label', '', 'Date'));
      var dateInp = document.createElement('input');
      dateInp.type = 'date';
      var onDay = (Cost.S.ui.txView || 'day') === 'day' ? uiDay : Cost.today(); // looking at another day: it belongs there
      dateInp.value = existing ? existing.date : onDay;
      dateF.appendChild(dateInp);

      var timeF = el('div', 'field');
      timeF.appendChild(el('label', '', 'Time'));
      var timeInp = document.createElement('input');
      timeInp.type = 'time';
      timeInp.value = existing ? (existing.time || '') : (onDay === Cost.today() ? Cost.clock() : '');
      timeF.appendChild(timeInp);

      r2.appendChild(dateF); r2.appendChild(timeF);
      win.appendChild(r2);

      function saveTx(fromBackdrop) {
        var cents = Cost.parse(amtInp.value);
        if (cents === null && amtInp.value.trim() !== '') {
          showToast('Write the amount in numbers, such as 250 or 12.50');
          return;
        }
        if (!existing && cents === null && !chosenItem && !desc.value.trim()) { // nothing was filled in
          if (fromBackdrop) close(); else showToast('Write an amount first.');
          return;
        }
        if (existing) {
          existing.sign = sign;
          existing.amount = cents;
          existing.item = chosenItem;
          existing.text = desc.value.trim().slice(0, 600);
          existing.date = dateInp.value || Cost.today();
          existing.time = timeInp.value || '';
        } else {
          Cost.S.tx.push({
            id: Cost.newId(),
            sign: sign,
            amount: cents,
            item: chosenItem,
            text: desc.value.trim().slice(0, 600),
            date: dateInp.value || Cost.today(),
            time: timeInp.value || ''
          });
        }
        var day = dateInp.value || Cost.today(), seen = Cost.period(Cost.S.ui.txView || 'day', uiDay);
        if (day < seen.from || day > seen.to) uiDay = day; // show the day it went to
        Cost.save();
        close();
        renderAll();
      }

      beside(function () { saveTx(true); });

      var acts = el('div', 'win-actions');
      if (existing) {
        var delBtn = el('button', 'btn btn-pink btn-left', 'Delete');
        delBtn.type = 'button';
        delBtn.onclick = function () {
          close();
          Cost.toTrash([existing.id]);
          renderAll();
          showToast('Moved to Deleted transactions', 'Undo', function () {
            Cost.fromTrash([existing.id]);
            renderAll();
          }, 6000);
        };
        acts.appendChild(delBtn);
      }
      var cancelBtn = el('button', 'btn', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.onclick = close;
      var saveBtn = el('button', 'btn btn-green', 'Save');
      saveBtn.type = 'button';
      saveBtn.onclick = function () { saveTx(false); };
      acts.appendChild(cancelBtn);
      acts.appendChild(saveBtn);
      win.appendChild(acts);

      if (!existing || existing.amount === null) setTimeout(function () { amtInp.focus(); }, 60);
    });
  }

  // ---- Icon Picker ----
  function openIconPicker(currentIcon, catId, catColor, onPick) {
    openPicker(function (win, close) {
      win.appendChild(el('h2', 'win-title', 'Choose an icon'));
      var f = el('div', 'field');
      var search = document.createElement('input');
      search.type = 'text';
      search.placeholder = 'Search icons...';
      f.appendChild(search);
      win.appendChild(f);

      var box = el('div', '');
      box.style.maxHeight = '52vh';
      box.style.overflowY = 'auto';
      win.appendChild(box);

      var cat = Cost.cat(catId);
      var groupNames = Object.keys(ICON_GROUPS);
      if (cat) {
        groupNames.sort(function (a, b) {
          var am = a.toLowerCase().indexOf(cat.name.toLowerCase().split(' ')[0]) >= 0;
          var bm = b.toLowerCase().indexOf(cat.name.toLowerCase().split(' ')[0]) >= 0;
          return am === bm ? 0 : (am ? -1 : 1);
        });
      }

      function draw(q) {
        box.innerHTML = '';
        var ql = String(q || '').toLowerCase().trim();
        groupNames.forEach(function (gName) {
          var icons = ICON_GROUPS[gName].filter(function (nm) {
            return !ql || nm.indexOf(ql) >= 0 || gName.toLowerCase().indexOf(ql) >= 0;
          });
          if (!icons.length) return;
          box.appendChild(el('div', 'day-heading', gName));
          var grid = el('div', 'icon-grid');
          icons.forEach(function (nm) {
            var b = el('button', 'icon-opt' + (nm === currentIcon ? ' active' : ''));
            b.type = 'button';
            b.title = nm;
            b.style.color = catColor || '#222';
            b.innerHTML = iconSvg(nm);
            b.setAttribute('aria-label', nm.replace(/-/g, ' '));
            b.onclick = function () { close(); onPick(nm); };
            grid.appendChild(b);
          });
          box.appendChild(grid);
        });
      }
      search.addEventListener('input', function () { draw(search.value); });
      draw('');

      var acts = el('div', 'win-actions');
      var c = el('button', 'btn', 'Close');
      c.type = 'button'; c.onclick = close;
      acts.appendChild(c);
      win.appendChild(acts);
    });
  }

  // ---- Item & Category Modals ----
  function openItemModal(existing, defaultCatId, onCreated) {
    var chosenIcon = existing ? existing.icon : 'circle-dot';
    var chosenCat = existing ? existing.cat : (defaultCatId || 'c-food');
    var isBill = existing ? !!existing.bill : false;

    openModal(function (win, close, beside) {
      win.appendChild(el('h2', 'win-title', existing ? 'Edit budget item' : 'New budget item'));

      var nf = el('div', 'field');
      nf.appendChild(el('label', '', 'Name'));
      var nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.value = existing ? existing.name : '';
      nameInp.placeholder = 'e.g. Groceries, Rent';
      nf.appendChild(nameInp);
      win.appendChild(nf);

      var cf = el('div', 'field');
      cf.appendChild(el('label', '', 'Category'));
      var catSel = document.createElement('select');
      Cost.S.cats.filter(function (c) { return !c.hidden || c.id === chosenCat; }).forEach(function (c) {
        var o = document.createElement('option');
        o.value = c.id; o.textContent = c.name;
        if (c.id === chosenCat) o.selected = true;
        catSel.appendChild(o);
      });
      catSel.onchange = function () { chosenCat = catSel.value; drawIconBtn(); };
      cf.appendChild(catSel);
      win.appendChild(cf);

      var icf = el('div', 'field');
      icf.appendChild(el('label', '', 'Icon'));
      var icBtn = el('button', 'btn menu-btn', '');
      icBtn.type = 'button';
      function drawIconBtn() {
        var cat = Cost.cat(chosenCat);
        icBtn.innerHTML = '';
        icBtn.appendChild(makeIconCircle(chosenIcon, cat ? cat.color : '#222', chosenIcon));
        icBtn.appendChild(el('span', '', chosenIcon));
      }
      drawIconBtn();
      icBtn.onclick = function () {
        var cat = Cost.cat(chosenCat);
        openIconPicker(chosenIcon, chosenCat, cat ? cat.color : '#222', function (nm) {
          chosenIcon = nm; drawIconBtn();
        });
      };
      icf.appendChild(icBtn);
      win.appendChild(icf);

      var bf = el('div', 'field');
      var seg = el('div', 'segmented');
      seg.style.width = '100%';
      var bSlow = el('button', !isBill ? 'active' : '', 'Spent a little at a time');
      var bBill = el('button', isBill ? 'active' : '', 'Paid all at once');
      bSlow.type = 'button'; bBill.type = 'button';
      bSlow.style.flex = '1'; bBill.style.flex = '1';
      bSlow.style.fontSize = '11.5px'; bBill.style.fontSize = '11.5px';
      bSlow.onclick = function () { isBill = false; bSlow.classList.add('active'); bBill.classList.remove('active'); };
      bBill.onclick = function () { isBill = true; bBill.classList.add('active'); bSlow.classList.remove('active'); };
      seg.appendChild(bSlow); seg.appendChild(bBill);
      bf.appendChild(seg);
      var hint = el('div', 'muted', 'Rent is paid all at once. Food is spent a little at a time.');
      hint.style.fontSize = '12px'; hint.style.marginTop = '4px';
      bf.appendChild(hint);
      win.appendChild(bf);

      var acts = el('div', 'win-actions');
      if (existing) {
        var del = el('button', 'btn btn-pink btn-left', 'Delete item');
        del.type = 'button';
        del.onclick = function () {
          askConfirm('Delete item?', 'Are you sure you want to delete "' + existing.name + '"? Past months keep what was true.', 'Delete', 'btn-pink', function () {
            close();
            Cost.hideItem(existing.id);
            renderAll();
          });
        };
        acts.appendChild(del);
      }
      var cancel = el('button', 'btn', 'Cancel');
      cancel.type = 'button'; cancel.onclick = close;
      var save = el('button', 'btn btn-green', 'Save');
      save.type = 'button';
      beside(function () { save.onclick('beside'); });
      save.onclick = function (e) {
        var nm = nameInp.value.trim();
        if (!nm) { if (e === 'beside') close(); else showToast('Write a name first.'); return; }
        var createdId = null;
        if (existing) {
          existing.name = nm;
          existing.cat = chosenCat;
          existing.icon = chosenIcon;
          if (isBill) existing.bill = 1; else delete existing.bill;
          delete existing.sample;
        } else {
          createdId = 'i-' + Cost.newId();
          var obj = { id: createdId, cat: chosenCat, name: nm, icon: chosenIcon };
          if (isBill) obj.bill = 1;
          Cost.S.items.push(obj);
        }
        Cost.save();
        close();
        renderAll();
        if (onCreated) onCreated(createdId);
      };
      acts.appendChild(cancel); acts.appendChild(save);
      win.appendChild(acts);
    });
  }

  function openCatModal(existing) {
    var color = existing ? existing.color : EXTRA_CAT_COLORS[0];
    var kind = existing ? existing.kind : 'expense';

    openModal(function (win, close, beside) {
      win.appendChild(el('h2', 'win-title', existing ? 'Edit category' : 'New category'));
      var nf = el('div', 'field');
      nf.appendChild(el('label', '', 'Name'));
      var nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.value = existing ? existing.name : '';
      nf.appendChild(nameInp);
      win.appendChild(nf);

      var kf = el('div', 'field');
      kf.appendChild(el('label', '', 'Type'));
      var kSel = document.createElement('select');
      [['income','Income'],['expense','Expenses'],['saving','Savings']].forEach(function (p) {
        var o = document.createElement('option');
        o.value = p[0]; o.textContent = p[1];
        if (p[0] === kind) o.selected = true;
        kSel.appendChild(o);
      });
      kSel.onchange = function () { kind = kSel.value; };
      kf.appendChild(kSel);
      win.appendChild(kf);

      var cf = el('div', 'field');
      cf.appendChild(el('label', '', 'Color'));
      var row = el('div', 'swatch-row');
      EXTRA_CAT_COLORS.forEach(function (hx) {
        var sw = el('button', 'swatch' + (hx === color ? ' active' : ''));
        sw.type = 'button';
        sw.style.backgroundColor = hx;
        sw.onclick = function () {
          color = hx;
          var all = row.querySelectorAll('.swatch');
          for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
          sw.classList.add('active');
        };
        row.appendChild(sw);
      });
      cf.appendChild(row);
      win.appendChild(cf);

      if (existing) {
        var mv = el('div', 'row-2');
        mv.style.marginBottom = '10px';
        var up = el('button', 'btn btn-sm btn-blue', 'Move up');
        var dn = el('button', 'btn btn-sm btn-blue', 'Move down');
        up.type = 'button'; dn.type = 'button';
        up.onclick = function () { moveCat(existing.id, -1); };
        dn.onclick = function () { moveCat(existing.id, 1); };
        mv.appendChild(up); mv.appendChild(dn);
        win.appendChild(mv);
      }

      var acts = el('div', 'win-actions');
      if (existing) {
        var del = el('button', 'btn btn-pink btn-left', 'Delete');
        del.type = 'button';
        del.onclick = function () {
          askConfirm('Delete category?', 'Are you sure you want to delete "' + existing.name + '" and its items? Past months stay safe.', 'Delete', 'btn-pink', function () {
            close();
            Cost.hideCat(existing.id);
            renderAll();
          });
        };
        acts.appendChild(del);
      }
      var cancel = el('button', 'btn', 'Cancel');
      cancel.type = 'button'; cancel.onclick = close;
      var save = el('button', 'btn btn-green', 'Save');
      save.type = 'button';
      beside(function () { save.onclick('beside'); });
      save.onclick = function (e) {
        var nm = nameInp.value.trim();
        if (!nm) { if (e === 'beside') close(); else showToast('Write a name first.'); return; }
        if (existing) {
          existing.name = nm; existing.color = color; existing.kind = kind;
          delete existing.sample;
        } else {
          Cost.S.cats.push({ id: 'c-' + Cost.newId(), name: nm, color: color, kind: kind });
        }
        Cost.save(); close(); renderAll();
      };
      acts.appendChild(cancel); acts.appendChild(save);
      win.appendChild(acts);
    });
  }

  function moveCat(id, dir) {
    var idx = -1;
    Cost.S.cats.forEach(function (c, i) { if (c.id === id) idx = i; });
    if (idx < 0) return;
    var target = idx + dir;
    while (target >= 0 && target < Cost.S.cats.length && Cost.S.cats[target].hidden) target += dir;
    if (target < 0 || target >= Cost.S.cats.length) return;
    var tmp = Cost.S.cats[idx]; Cost.S.cats[idx] = Cost.S.cats[target]; Cost.S.cats[target] = tmp;
    delete tmp.sample; delete Cost.S.cats[idx].sample;
    Cost.save();
    renderBottomHalf();
  }

  // ---- Sort & Filter Modal ----
  function openSortFilterModal() {
    openModal(function (win, close, beside) {
      win.appendChild(el('h2', 'win-title', 'Sort and filter'));

      var sf = el('div', 'field');
      sf.appendChild(el('label', '', 'Sort by'));
      var sSel = document.createElement('select');
      [
        ['date-desc','Date (newest first)'],['date-asc','Date (oldest first)'],
        ['amount-desc','Amount (highest first)'],['amount-asc','Amount (lowest first)'],
        ['cat-asc','Category (A–Z)'],['cat-desc','Category (Z–A)'],
        ['item-asc','Budget item (A–Z)'],['item-desc','Budget item (Z–A)']
      ].forEach(function (p) {
        var o = document.createElement('option');
        o.value = p[0]; o.textContent = p[1];
        if (p[0] === filterState.sort) o.selected = true;
        sSel.appendChild(o);
      });
      sf.appendChild(sSel); win.appendChild(sf);

      var tf = el('div', 'field');
      tf.appendChild(el('label', '', 'Type'));
      var tSel = document.createElement('select');
      [['','All'], ['+','Income'], ['-','Expense']].forEach(function (p) {
        var o = document.createElement('option');
        o.value = p[0]; o.textContent = p[1];
        if (p[0] === filterState.sign) o.selected = true;
        tSel.appendChild(o);
      });
      tf.appendChild(tSel); win.appendChild(tf);

      var cf = el('div', 'field');
      cf.appendChild(el('label', '', 'Category'));
      var cSel = document.createElement('select');
      var oAll = document.createElement('option'); oAll.value = ''; oAll.textContent = 'All categories'; cSel.appendChild(oAll);
      Cost.S.cats.forEach(function (c) {
        var o = document.createElement('option'); o.value = c.id; o.textContent = c.name;
        if (c.id === filterState.cat) o.selected = true;
        cSel.appendChild(o);
      });
      cf.appendChild(cSel); win.appendChild(cf);

      var xf = el('div', 'field');
      xf.appendChild(el('label', '', 'Budget item'));
      var iSel = document.createElement('select');
      function drawItems() { // only the chosen category's items
        iSel.textContent = '';
        var all = el('option', '', 'All budget items'); all.value = ''; iSel.appendChild(all);
        Cost.S.items.forEach(function (it) {
          if (cSel.value && it.cat !== cSel.value) return;
          var o = el('option', '', it.name); o.value = it.id; if (it.id === filterState.item) o.selected = true; iSel.appendChild(o);
        });
      }
      drawItems(); cSel.onchange = drawItems;
      xf.appendChild(iSel); win.appendChild(xf);

      var r2 = el('div', 'row-2');
      var mnf = el('div', 'field'); mnf.appendChild(el('label', '', 'Smallest amount'));
      var mn = document.createElement('input'); mn.type = 'text'; mn.inputMode = 'decimal'; mn.value = filterState.min; mnf.appendChild(mn);
      var mxf = el('div', 'field'); mxf.appendChild(el('label', '', 'Largest amount'));
      var mx = document.createElement('input'); mx.type = 'text'; mx.inputMode = 'decimal'; mx.value = filterState.max; mxf.appendChild(mx);
      r2.appendChild(mnf); r2.appendChild(mxf); win.appendChild(r2);

      var qf = el('div', 'field'); qf.appendChild(el('label', '', 'Words in description'));
      var q = document.createElement('input'); q.type = 'text'; q.value = filterState.text; qf.appendChild(q);
      win.appendChild(qf);

      var acts = el('div', 'win-actions');
      var clr = el('button', 'btn btn-pink btn-left', 'Clear');
      clr.type = 'button';
      clr.onclick = function () {
        filterState = { sort: 'date-desc', sign: '', cat: '', item: '', min: '', max: '', text: '' };
        close(); renderTopHalf();
      };
      var ap = el('button', 'btn btn-green', 'Apply');
      ap.type = 'button';
      beside(function () { ap.onclick(); });
      ap.onclick = function () {
        filterState.sort = sSel.value;
        filterState.sign = tSel.value;
        filterState.cat = cSel.value;
        filterState.item = iSel.value;
        filterState.min = mn.value.trim();
        filterState.max = mx.value.trim();
        filterState.text = q.value.trim();
        close(); renderTopHalf();
      };
      acts.appendChild(clr); acts.appendChild(ap);
      win.appendChild(acts);
    });
  }

  // ---- Establish Transactions (from WordKeeper) ----
  function openEstablishModal() {
    openModal(function (win, close) {
      win.appendChild(el('h2', 'win-title', 'Establish transactions'));
      var p = el('p', '', 'Brings in the transactions you marked in WordKeeper. Tap Establish, then Paste.');
      p.style.fontSize = '13.5px'; p.style.marginBottom = '10px';
      win.appendChild(p);

      var f = el('div', 'field');
      var box = document.createElement('textarea');
      box.className = 'mono';
      box.placeholder = 'Paste CIM1.transfer... code here';
      f.appendChild(box);
      win.appendChild(f);

      function runEstablish(text) {
        var res = Cost.establish(text);
        if (res === null) {
          showToast("That isn't a whole transfer code. In WordKeeper, tap Review, then Transfer, and come back here.", null, null, 5000);
          return;
        }
        if (res.failed) {
          showToast('This phone did not save that. Turn off Private Browsing, or free some space.', null, null, 5000);
          return;
        }
        if (res.added === 0 && res.here > 0) {
          showToast('Everything in this code is already here.');
          return;
        }
        if (res.added === 0 && res.here === 0) {
          showToast('This code has no transactions. Mark your words in WordKeeper first.');
          return;
        }
        close();
        document.getElementById('menuPage').classList.add('hidden');
        var got = Cost.S.tx.slice(-res.added).map(function (t) { return t.date; }).sort(), seen = Cost.period(Cost.S.ui.txView || 'day', uiDay);
        if (got[0] < seen.from || got[got.length - 1] > seen.to) { Cost.S.ui.txView = 'month'; uiDay = got[got.length - 1]; Cost.save(); }
        renderAll();
        var msg = 'Established: ' + res.added + ' transaction' + (res.added === 1 ? '' : 's') + '.';
        if (res.noAmount > 0) msg += ' ' + res.noAmount + ' need' + (res.noAmount === 1 ? 's' : '') + ' an amount.';
        showToast(msg, null, null, 5000);
      }

      var acts = el('div', 'win-actions');
      var cancel = el('button', 'btn', 'Cancel');
      cancel.type = 'button'; cancel.onclick = close;
      var est = el('button', 'btn btn-green', 'Establish');
      est.type = 'button';
      est.onclick = function () {
        var val = box.value.trim();
        if (!val) {
          SaveCode.paste(function (clip) {
            box.value = clip || '';
            runEstablish(box.value);
          }, function () {
            showToast('Hold your finger in the box, tap Paste, then tap Establish.', null, null, 4500);
          });
        } else {
          runEstablish(val);
        }
      };
      acts.appendChild(cancel); acts.appendChild(est);
      win.appendChild(acts);
    });
  }

  // ---- Save & Restore Progress ----
  function handleSaveProgress() {
    Cost.saveProgress(
      function () { showToast('Nothing to save yet.'); },
      function () { showToast('Copied. Now open the CIM App (the tree picture) and tap Restore progress.', null, null, 5000); },
      function (code) {
        openModal(function (win, close) {
          win.appendChild(el('h2', 'win-title', 'Save my progress'));
          var p = el('p', '', 'Copy this code by hand:');
          p.style.fontSize = '13.5px'; p.style.marginBottom = '8px';
          win.appendChild(p);
          var f = el('div', 'field');
          var ta = document.createElement('textarea');
          ta.className = 'mono'; ta.readOnly = true; ta.value = code;
          f.appendChild(ta); win.appendChild(f);
          var acts = el('div', 'win-actions');
          var c = el('button', 'btn btn-green', 'Done'); c.type = 'button'; c.onclick = close;
          acts.appendChild(c); win.appendChild(acts);
          setTimeout(function () { ta.select(); }, 50);
        });
      }
    );
  }

  function openRestoreModal() {
    openModal(function (win, close) {
      win.appendChild(el('h2', 'win-title', 'Restore my progress'));
      var f = el('div', 'field');
      var ta = document.createElement('textarea');
      ta.className = 'mono';
      ta.placeholder = 'Paste CIM1.count-the-cost... code here';
      f.appendChild(ta); win.appendChild(f);

      var acts = el('div', 'win-actions');
      var pasteBtn = el('button', 'btn btn-blue btn-left', 'Paste');
      pasteBtn.type = 'button';
      pasteBtn.onclick = function () {
        SaveCode.paste(function (t) { ta.value = t || ''; }, function () { showToast('Hold your finger in the box and tap Paste.'); });
      };
      var cancel = el('button', 'btn', 'Cancel'); cancel.type = 'button'; cancel.onclick = close;
      var ok = el('button', 'btn btn-green', 'Restore'); ok.type = 'button';
      ok.onclick = function () {
        if (!Cost.restore(ta.value)) {
          showToast("That code isn't whole. Copy all of it, then paste it again.", null, null, 4500);
          return;
        }
        close(); renderAll(); showToast('Progress restored!');
      };
      acts.appendChild(pasteBtn); acts.appendChild(cancel); acts.appendChild(ok);
      win.appendChild(acts);
    });
  }

  // ---- Deleted Transactions ----
  function openTrashModal() {
    var chosen = [];
    openModal(function (win, close) {
      function draw() {
        win.innerHTML = '';
        win.appendChild(el('h2', 'win-title', 'Deleted transactions'));
        if (Cost.S.gone.length === 0) {
          win.appendChild(el('p', 'muted', 'No deleted transactions right now.'));
        } else {
          Cost.S.gone.slice().sort(function (a,b) { return b.cut - a.cut; }).forEach(function (t) {
            var daysLeft = Math.max(1, 30 - Math.floor((Date.now() - t.cut) / 864e5));
            var row = el('div', 'tx-card');
            if (chosen.indexOf(t.id) >= 0) row.classList.add('selected');
            var m = el('div', 'tx-main');
            var it = Cost.item(t.item);
            m.appendChild(el('div', 'tx-item', it ? it.name : (t.text || 'Transaction')));
            if (it && t.text) m.appendChild(el('div', 'tx-desc', t.text));
            m.appendChild(el('div', 'tx-meta', fmtDayShort(t.date) + ' \u00b7 ' + daysLeft + ' day' + (daysLeft === 1 ? '' : 's') + ' left'));
            row.appendChild(m);
            row.appendChild(el('div', 'tx-amt tabular', t.amount === null ? '—' : Cost.show(t.amount)));
            row.onclick = function () {
              var i = chosen.indexOf(t.id);
              if (i >= 0) chosen.splice(i, 1); else chosen.push(t.id);
              draw();
            };
            win.appendChild(row);
          });
        }

        var acts = el('div', 'win-actions');
        acts.style.flexWrap = 'wrap';
        if (chosen.length > 0) {
          var res = el('button', 'btn btn-sm btn-green', 'Restore');
          res.type = 'button';
          res.onclick = function () { Cost.fromTrash(chosen); chosen = []; draw(); renderAll(); };
          var del = el('button', 'btn btn-sm btn-pink', 'Delete');
          del.type = 'button';
          del.onclick = function () {
            askConfirm('Delete for good?', 'Are you sure you want to delete ' + chosen.length + ' transaction(s) for good?', 'Delete', 'btn-pink', function () {
              Cost.forget(chosen); chosen = []; draw(); renderAll();
            });
          };
          acts.appendChild(res); acts.appendChild(del);
        }
        if (Cost.S.gone.length > 0) {
          var da = el('button', 'btn btn-sm btn-pink', 'Delete all');
          da.type = 'button';
          da.onclick = function () {
            askConfirm('Delete all for good?', 'Are you sure you want to delete all ' + Cost.S.gone.length + ' deleted transactions for good?', 'Delete all', 'btn-pink', function () {
              Cost.forget(Cost.S.gone.map(function (x) { return x.id; })); chosen = []; draw(); renderAll();
            });
          };
          acts.appendChild(da);
        }
        var cls = el('button', 'btn btn-sm', 'Close');
        cls.type = 'button'; cls.onclick = close;
        acts.appendChild(cls);
        win.appendChild(acts);
      }
      draw();
    });
  }

  // ---- Settings & Guide ----
  function openSettingsModal() {
    openModal(function (win, close, beside) {
      win.appendChild(el('h2', 'win-title', 'Settings'));
      var cf = el('div', 'field');
      cf.appendChild(el('label', '', 'Currency sign'));
      var curInp = document.createElement('input');
      curInp.type = 'text'; curInp.value = Cost.S.currency; curInp.maxLength = 6;
      cf.appendChild(curInp);
      var note = el('div', 'muted', 'This changes only the sign, not the amounts.');
      note.style.fontSize = '12px'; note.style.marginTop = '4px';
      cf.appendChild(note);
      win.appendChild(cf);

      var sf = el('div', 'field');
      sf.appendChild(el('label', '', 'Budget sheets each month'));
      var spSel = document.createElement('select');
      [[4,'Weekly (4 sheets)'],[2,'Bi-weekly (2 sheets)'],[1,'Monthly (1 sheet)']].forEach(function (p) {
        var o = document.createElement('option');
        o.value = p[0]; o.textContent = p[1];
        if (p[0] === Cost.budget(Cost.today().slice(0,7)).split) o.selected = true;
        spSel.appendChild(o);
      });
      sf.appendChild(spSel); win.appendChild(sf);

      var acts = el('div', 'win-actions');
      var cancel = el('button', 'btn', 'Cancel'); cancel.type = 'button'; cancel.onclick = close;
      var save = el('button', 'btn btn-green', 'Save'); save.type = 'button';
      beside(function () { save.onclick(); });
      save.onclick = function () {
        if (curInp.value.trim()) Cost.S.currency = curInp.value.trim();
        var nSp = Number(spSel.value);
        Cost.setSplit(Cost.today().slice(0,7), nSp);
        uiSheet = 0;
        Cost.save(); close(); renderAll();
      };
      acts.appendChild(cancel); acts.appendChild(save);
      win.appendChild(acts);
    });
  }

  function makeGuideCard() {
    var card = el('div', 'menu-card');
    card.appendChild(el('h3', '', 'What to plan first'));
    var ol = document.createElement('ol');
    [
      'Essentials first: food, housing, utilities and transportation.',
      'Obligations next: smallest debt payments, insurance and bills that come back.',
      'Goals and costs that come now and then: savings, an emergency fund and sinking funds. For a cost that comes once a year, divide it by 12 and set that much aside each month.',
      'Flexible spending last: eating out, entertainment, fun money and a small buffer.'
    ].forEach(function (t) { ol.appendChild(el('li', '', t)); });
    card.appendChild(ol);
    var p = el('p', 'muted', 'If you are paid twice a month, give each half its own sheet, and pay the first half\u2019s essentials from the first paycheck.');
    p.style.marginTop = '6px';
    card.appendChild(p);
    return card;
  }

  function openGuideModal() {
    openModal(function (win, close) {
      win.appendChild(el('h2', 'win-title', 'What to plan first'));
      var gc = makeGuideCard(); gc.removeChild(gc.firstChild); win.appendChild(gc);
      var acts = el('div', 'win-actions');
      var ok = el('button', 'btn btn-green', 'Got it'); ok.type = 'button'; ok.onclick = close;
      acts.appendChild(ok); win.appendChild(acts);
    });
  }

  // ---- Menu Screen ----
  function openMenu() {
    var body = document.getElementById('menuBody');
    body.innerHTML = '';

    var bEst = el('button', 'btn btn-green menu-btn', 'Establish transactions');
    bEst.type = 'button'; bEst.onclick = openEstablishModal; body.appendChild(bEst);

    var bTr = el('button', 'btn menu-btn', 'Deleted transactions (' + Cost.S.gone.length + ')');
    bTr.type = 'button'; bTr.onclick = openTrashModal; body.appendChild(bTr);

    var bSet = el('button', 'btn menu-btn', 'Settings');
    bSet.type = 'button'; bSet.onclick = openSettingsModal; body.appendChild(bSet);

    var bClr = el('button', 'btn btn-pink menu-btn', 'Clear all transactions');
    bClr.type = 'button';
    bClr.onclick = function () {
      var n = Cost.S.tx.length;
      if (n === 0) { showToast('Nothing to clear.'); return; }
      askConfirm('Clear all transactions?', 'Are you sure you want to move all ' + n + ' transactions to Deleted transactions?', 'Clear all', 'btn-pink', function () {
        Cost.toTrash(Cost.S.tx.map(function (t) { return t.id; }));
        openMenu(); renderAll();
        showToast('Moved to Deleted transactions');
      });
    };
    body.appendChild(bClr);

    if (Cost.count(Cost.S) === 0) {
      var bDemo = el('button', 'btn btn-yellow menu-btn', 'Show me with example numbers');
      bDemo.type = 'button';
      bDemo.onclick = function () {
        Cost.demo();
        document.getElementById('menuPage').classList.add('hidden');
        renderAll();
      };
      body.appendChild(bDemo);
    }

    var how = el('div', 'menu-card');
    how.appendChild(el('h3', '', 'How it works'));
    var ol = document.createElement('ol');
    [
      'Before the month starts, give every coin a job until Left to budget is 0.',
      'Tap Percent to see what part of your income each item and category takes.',
      'Write down real income and expenses as they happen.',
      'Tap Compare to see whether you are keeping to the plan.',
      'Check Bird\u2019s-eye across months to see if things are getting better.'
    ].forEach(function (t) { ol.appendChild(el('li', '', t)); });
    how.appendChild(ol);
    body.appendChild(how);

    body.appendChild(makeGuideCard());

    var safe = el('div', 'menu-card');
    safe.appendChild(el('h3', '', 'Keep your progress safe'));
    var sp = el('p', '', 'Count the Cost saves by itself on this phone after every change.');
    sp.style.marginBottom = '8px';
    safe.appendChild(sp);
    if (!SaveCode.housed()) {
      var r = el('div', 'row-2');
      var bs = el('button', 'btn btn-sm btn-yellow', 'Save my progress');
      bs.type = 'button'; bs.onclick = handleSaveProgress;
      var br = el('button', 'btn btn-sm btn-blue', 'Restore my progress');
      br.type = 'button'; br.onclick = openRestoreModal;
      r.appendChild(bs); r.appendChild(br);
      safe.appendChild(r);
    }
    body.appendChild(safe);

    var logo = el('div', 'logo-box');
    var img = document.createElement('img');
    img.src = '../app/ministry-logo.png';
    img.alt = 'Carrier Inspiration Ministries';
    img.onerror = function () { img.style.display = 'none'; };
    logo.appendChild(img);
    var lt = el('div', 'logo-text');
    lt.appendChild(document.createTextNode('Brought to you by '));
    var st = el('strong', '', 'Carrier Inspiration Ministries');
    lt.appendChild(st);
    logo.appendChild(lt);
    body.appendChild(logo);

    document.getElementById('menuPage').classList.remove('hidden');
  }

  // ---- Compare Screen & Inline Charts ----
  // One bar against its plan. o.good: more than planned is no problem (income, savings). o.text: other words than the
  // two amounts. o.scale: the amount that fills the whole width, so that several bars can be compared with each other.
  function makeCmpBar(label, planned, actual, color, o) {
    o = o || {};
    var row = el('div', 'chart-row'), top = el('div', 'chart-row-label tabular'), diff = Math.round(actual - planned), txt, cls = '';
    planned = Math.max(0, planned);
    if (o.text) txt = o.text;
    else if (planned <= 0) { txt = Cost.show(actual) + (actual > 0 ? ', not planned' : ''); }
    else {
      txt = Cost.show(actual) + ' of ' + Cost.show(planned);
      if (diff > 0) { txt += o.good ? ' (' + Cost.show(diff) + ' more)' : ' (' + Cost.show(diff) + ' over)'; cls = o.good ? 'good' : 'over'; }
    }
    top.appendChild(el('span', '', label)); top.appendChild(el('span', cls, txt));
    row.appendChild(top);

    var maxV = o.scale || Math.max(planned, actual, 1), wrap = el('div', 'cmp-bar-wrap');
    wrap.setAttribute('role', 'img'); wrap.setAttribute('aria-label', label + ': ' + txt);
    var over = planned > 0 && actual > planned && !o.good;
    var fill = el('div', 'cmp-bar-fill');
    fill.style.backgroundColor = color;
    fill.style.width = Math.min(100, Math.max(0, over ? planned : actual) / maxV * 100) + '%';
    if (actual <= 0) fill.style.border = '0';
    wrap.appendChild(fill);
    if (over) {
      var ov = el('div', 'cmp-bar-over');
      ov.style.left = planned / maxV * 100 + '%'; ov.style.right = '0';
      wrap.appendChild(ov);
    }
    if (planned > 0 && actual > planned) {
      var mk = el('div', 'cmp-plan-mark');
      mk.style.left = Math.min(99, planned / maxV * 100) + '%';
      wrap.appendChild(mk);
    }
    row.appendChild(wrap);
    return row;
  }

  function makeMiniDayBars(list, line) { // small bars next to each other, with a dashed line for the plan
    var HIGH = 78, most = Math.max(line || 0, 1), area = el('div', 'mini-bars'), lbls = el('div', 'mini-labels'), w = el('div', '');
    list.forEach(function (d) { most = Math.max(most, d.val); });
    list.forEach(function (d) {
      var col = el('div', 'mini-col'), bar = el('div', 'mini-bar'), over = line > 0 && Math.round(d.val) > Math.round(line);
      col.appendChild(el('span', 'mini-val tabular', Cost.show(Math.round(d.val / 100) * 100).replace(Cost.S.currency, '')));
      bar.style.height = Math.max(2, d.val / most * HIGH) + 'px';
      if (over) bar.classList.add('bar-over'); else bar.style.backgroundColor = '#f7aa4c';
      col.appendChild(bar); area.appendChild(col); lbls.appendChild(el('span', 'mini-lbl', d.label));
    });
    if (line > 0) { var ln = el('div', 'mini-plan-line'); ln.style.bottom = line / most * HIGH + 'px'; area.appendChild(ln); }
    area.setAttribute('role', 'img');
    area.setAttribute('aria-label', list.map(function (d) { return d.label + ': ' + Cost.show(d.val); }).join(', ') + (line > 0 ? '. Plan for a day: ' + Cost.show(line) : ''));
    w.appendChild(area); w.appendChild(lbls);
    if (line > 0) w.appendChild(el('div', 'mini-key', '- - -  plan for a day: ' + Cost.show(line)));
    return w;
  }

  function makeBillsCard(dayStr) {
    var bills = Cost.billsOf(dayStr);
    if (bills.length === 0) return null;
    var card = el('div', 'chart-card');
    card.appendChild(el('div', 'chart-title', 'Bills in this budget sheet'));
    bills.forEach(function (b) {
      var cat = Cost.cat(b.item.cat);
      var row = el('div', 'bill-row');
      var left = el('div', '');
      left.style.display = 'flex'; left.style.alignItems = 'center';
      left.appendChild(makeIconCircle(b.item.icon, cat ? cat.color : '#222', b.item.name));
      var nm = el('div', '');
      nm.appendChild(el('div', '', b.item.name));
      nm.appendChild(el('div', 'muted tabular', Cost.show(b.planned)));
      nm.firstChild.style.fontWeight = '700'; nm.lastChild.style.fontSize = '12px';
      left.appendChild(nm);
      row.appendChild(left);

      var st = '';
      var cls = 'bill-status';
      if (b.planned > 0 && b.paid >= b.planned) { st = '\u2713 Paid'; cls += ' good'; }
      else if (b.paid > 0) { st = 'Part paid'; cls += ' wait'; }
      else { st = 'Still to pay'; cls += ' muted'; }
      row.appendChild(el('span', cls, st));
      card.appendChild(row);
    });
    return card;
  }

  function makeCatCompareCard(cmpObj, keyName) {
    var entries = Object.keys(cmpObj.cats).map(function (cid) {
      var c = Cost.cat(cid);
      if (!c || c.kind === 'income') return null;
      return { cat: c, planned: cmpObj.cats[cid].planned, actual: cmpObj.cats[cid].actual };
    }).filter(Boolean);
    if (entries.length === 0) return null;
    entries.sort(function (a,b) { return (b.actual - b.planned) - (a.actual - a.planned); });

    var showAll = !!cmpShowAllMap[keyName];
    var shown = showAll ? entries : entries.slice(0, 6);
    var card = el('div', 'chart-card');
    card.appendChild(el('div', 'chart-title', 'Each category, next to its plan'));
    shown.forEach(function (e) {
      card.appendChild(makeCmpBar(e.cat.name, e.planned, e.actual, e.cat.color, { good: e.cat.kind === 'saving' }));
    });
    if (entries.length > 6) {
      var tog = el('button', 'link-btn', showAll ? 'Show fewer' : 'Show all (' + entries.length + ')');
      tog.type = 'button';
      tog.onclick = function () { cmpShowAllMap[keyName] = !showAll; renderCompare(); };
      card.appendChild(tog);
    }
    return card;
  }

  // What really went out, bills too, as parts of 100%. Tap a category to see its items.
  // plan: the comparison of the same days, to put the planned part next to it; leave it out for days shorter than a budget sheet.
  function makeWentCard(periods, plan) {
    var cats = {}, all = 0, inn = 0;
    periods.forEach(function (p) {
      var t = Cost.totals(p); all += t.out + t.saving; inn += t.income;
      Cost.inPeriod(p).forEach(function (x) {
        if (x.amount === null) return;
        var c = Cost.catOf(x.item), v = c ? Cost.valueOf(x) : x.amount; if (c ? c.kind === 'income' : x.sign === '+') return;
        var k = c ? c.id : '', g = cats[k] = cats[k] || { id: k, name: c ? c.name : 'No budget item yet', color: c ? c.color : '#5c584e', sum: 0, items: {} };
        g.sum += v; if (c) g.items[x.item] = (g.items[x.item] || 0) + v;
      });
    });
    if (all <= 0) return null;
    var planAll = plan ? plan.out.planned + plan.saving.planned : 0;
    var card = el('div', 'chart-card');
    card.appendChild(el('div', 'chart-title', 'Where the money went'));
    card.appendChild(el('div', 'went-note tabular', '100% is ' + Cost.show(all) + ', everything that went out. Tap a category to see its items.'));
    Object.keys(cats).map(function (k) { return cats[k]; }).sort(function (a, b) { return b.sum - a.sum; }).forEach(function (g) {
      var ids = Object.keys(g.items).sort(function (a, b) { return g.items[b] - g.items[a]; }), open = !!wentOpen[g.id];
      var row = el(ids.length ? 'button' : 'div', 'went-row'), top = el('div', 'went-top tabular');
      top.appendChild(el('span', '', (ids.length ? (open ? '\u25be ' : '\u25b8 ') : '') + g.name));
      top.appendChild(el('span', '', pct(g.sum, all) + ' \u00b7 ' + Cost.show(g.sum)));
      row.appendChild(top); row.appendChild(shareBar(g.sum, all, g.color));
      if (planAll > 0) row.appendChild(el('div', 'went-note tabular', 'The plan was ' + pct(plan.cats[g.id] ? plan.cats[g.id].planned : 0, planAll)));
      if (ids.length) {
        row.type = 'button'; row.setAttribute('aria-expanded', String(open));
        row.onclick = function () { wentOpen[g.id] = !open; var b = document.getElementById('cmpBody'), y = b.scrollTop; renderCompare(); b.scrollTop = y; };
      }
      card.appendChild(row);
      if (!open || !ids.length) return;
      var box = el('div', 'went-items');
      ids.forEach(function (i) {
        var r = el('div', 'went-item tabular');
        r.appendChild(el('span', '', Cost.item(i).name)); r.appendChild(el('strong', '', pct(g.items[i], all) + ' \u00b7 ' + Cost.show(g.items[i])));
        box.appendChild(r);
      });
      card.appendChild(box);
    });
    if (inn > 0) card.appendChild(el('div', 'went-sum tabular', 'That is ' + pct(all, inn) + ' of the ' + Cost.show(inn) + ' that came in.'));
    return card;
  }

  function makeTopChangesCard(cmpObj) {
    var list = Object.keys(cmpObj.items).map(function (id) {
      var it = Cost.item(id), c = Cost.catOf(id);
      if (!it || !c || c.kind === 'income') return null;
      var diff = cmpObj.items[id].actual - cmpObj.items[id].planned;
      return { name: it.name, diff: diff };
    }).filter(Boolean).filter(function (x) { return Math.abs(x.diff) > 0; });
    if (list.length === 0) return null;
    list.sort(function (a,b) { return Math.abs(b.diff) - Math.abs(a.diff); });
    var card = el('div', 'chart-card');
    card.appendChild(el('div', 'chart-title', 'What changed the most'));
    list.slice(0, 3).forEach(function (x) {
      var word = x.diff > 0 ? 'over' : 'under';
      var r = el('div', 'bill-row tabular');
      r.appendChild(el('span', '', x.name + ': ' + Cost.show(Math.abs(x.diff)) + ' ' + word));
      card.appendChild(r);
    });
    return card;
  }

  function renderCompare() {
    var btns = document.querySelectorAll('#cmpViewSeg button');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('active', btns[i].getAttribute('data-v') === cmpView);

    var body = document.getElementById('cmpBody');
    body.innerHTML = '';
    var nav = document.getElementById('cmpNavRow');
    var today = Cost.today();

    if (cmpView === 'bird') {
      nav.classList.add('hidden');
      renderBirdEye(body);
      return;
    }
    nav.classList.remove('hidden');

    var p = Cost.period(cmpView, cmpDay);
    document.getElementById('cmpDateLine').textContent = fmtPeriodLabel(cmpView, p);
    var cmp = Cost.compare(p);

    if (cmpView === 'day') {
      var lt = Cost.leftToday(cmpDay), isToday = cmpDay === today, ans;
      if (!lt.planned) {
        ans = 'There is no everyday money in the budget for this day yet. Plan some, and this shows what you can still spend.';
      } else if (cmpDay < today) {
        ans = 'You spent ' + Cost.show(lt.spentToday) + ' of everyday money. The plan was ' + Cost.show(cmp.out.planned) + ' a day.';
      } else if (lt.left >= 0) {
        ans = 'You can ' + (isToday ? 'still spend ' : 'spend ') + Cost.show(lt.left) + (isToday ? ' today.' : ' that day.');
      } else if (lt.today <= 0 && !lt.spentToday) {
        ans = 'The everyday money for these days is used up. You can move money from another item.';
      } else {
        ans = 'You spent ' + Cost.show(Math.abs(lt.left)) + " more than today's share. Tomorrow's share is a little smaller, and that is okay.";
      }
      body.appendChild(el('div', 'cmp-answer', ans));

      var c1 = el('div', 'chart-card');
      c1.appendChild(el('div', 'chart-title', isToday ? 'Spent today, out of today\u2019s share' : 'Spent that day, out of its share'));
      c1.appendChild(makeCmpBar('Everyday spending', lt.today, lt.spentToday, '#f7aa4c'));
      body.appendChild(c1);

      var last7 = [];
      for (var k = 6; k >= 0; k--) {
        var d = Cost.addDays(cmpDay, -k);
        last7.push({ label: DAYS[parseYMD(d).getDay()].slice(0,3), val: Cost.compare({ from: d, to: d }).out.actual });
      }
      var c2 = el('div', 'chart-card');
      c2.appendChild(el('div', 'chart-title', 'Everyday spending, 7 days'));
      c2.appendChild(makeMiniDayBars(last7, cmp.out.planned));
      body.appendChild(c2);

      var wgD = makeWentCard([p]);
      if (wgD) body.appendChild(wgD);

      var bc = makeBillsCard(cmpDay);
      if (bc) body.appendChild(bc);

    } else if (cmpView === 'week') {
      var now = p.from <= today && today <= p.to, soFar = now ? Cost.compare({ from: p.from, to: today }) : cmp;
      var diffW = Math.round(soFar.out.planned - soFar.out.actual), wAns;
      if (!cmp.out.planned) wAns = 'There is no plan for this week yet. Fill in your budget, and this shows if you are going at the right speed.';
      else if (p.from > today) wAns = Cost.show(cmp.out.planned) + ' is planned for this week.';
      else if (now) wAns = 'By today you could have spent ' + Cost.show(soFar.out.planned) + '. You have spent ' + Cost.show(soFar.out.actual) + (diffW === 0 ? ', right on plan.' : ', so you are ' + Cost.show(Math.abs(diffW)) + (diffW > 0 ? ' ahead.' : ' over.'));
      else wAns = 'You spent ' + Cost.show(cmp.out.actual) + ' of ' + Cost.show(cmp.out.planned) + ' planned' + (diffW === 0 ? ', right on plan.' : ', ' + Cost.show(Math.abs(diffW)) + (diffW > 0 ? ' under.' : ' over.'));
      body.appendChild(el('div', 'cmp-answer', wAns));

      var wCard = el('div', 'chart-card');
      wCard.appendChild(el('div', 'chart-title', 'The week, and its money'));
      var totalD = daysCount(p), passedD = today < p.from ? 0 : now ? daysCount({ from: p.from, to: today }) : totalD;
      wCard.appendChild(makeCmpBar('Days passed', totalD, passedD, '#89ccf4', { text: passedD + ' of ' + totalD }));
      wCard.appendChild(makeCmpBar(cmp.whole ? 'Money used, with bills' : 'Money used', cmp.out.planned, cmp.out.actual, '#f7aa4c'));
      body.appendChild(wCard);

      var wgW = makeWentCard([p], cmp.whole ? cmp : null);
      if (wgW) body.appendChild(wgW);

      var ccW = makeCatCompareCard(cmp, 'week');
      if (ccW) body.appendChild(ccW);

      var wDays = [];
      for (var dd = p.from; dd <= p.to; dd = Cost.addDays(dd, 1)) wDays.push({ label: String(+dd.slice(8)), val: Cost.compare({ from: dd, to: dd }).out.actual });
      var wdCard = el('div', 'chart-card');
      wdCard.appendChild(el('div', 'chart-title', 'Everyday spending, each day'));
      wdCard.appendChild(makeMiniDayBars(wDays, Cost.compare({ from: p.from, to: p.from }).out.planned));
      body.appendChild(wdCard);

      if (!cmp.whole) {
        var bcW = makeBillsCard(p.from);
        if (bcW) body.appendChild(bcW);
      }

    } else {
      // Bi-weekly and Monthly
      var tot = Cost.totals(p), isNow = p.to >= today, overBy = Math.round(cmp.out.actual - cmp.out.planned), mAns;
      if (!cmp.out.planned && !tot.out && !tot.income) mAns = 'Nothing is planned or written down for these days yet.';
      else if (!cmp.out.planned) mAns = 'There is no plan for these days yet. ' + Cost.show(tot.out) + ' went out.';
      else if (overBy > 0) mAns = Cost.show(overBy) + ' over the plan. You can move money from another item.';
      else mAns = (isNow ? 'So far you are within your budget' : 'You stayed within your budget') + (tot.left >= 0 ? ', with ' + Cost.show(tot.left) + ' left over.' : '. ' + Cost.show(-tot.left) + ' more went out than came in.');
      body.appendChild(el('div', 'cmp-answer', mAns));

      var pCard = el('div', 'chart-card'), W = cmp.whole;
      pCard.appendChild(el('div', 'chart-title', 'The plan, and what happened'));
      pCard.appendChild(makeCmpBar('Income', W ? cmp.income.planned : 0, cmp.income.actual, '#98da6b', W ? { good: true } : { text: Cost.show(cmp.income.actual) }));
      pCard.appendChild(makeCmpBar(W ? 'Expenses' : 'Everyday expenses', cmp.out.planned, cmp.out.actual, '#f7aa4c'));
      pCard.appendChild(makeCmpBar('Left over', W ? cmp.net.planned : 0, tot.left, '#98da6b', { good: true, scale: W ? 0 : Math.max(tot.income, tot.left, 1), text: W && cmp.net.planned > 0 && tot.left >= 0 ? '' : showMoneySigned(tot.left, true) }));
      if (cmp.saving.planned > 0 || cmp.saving.actual > 0) {
        pCard.appendChild(makeCmpBar('Set aside', cmp.saving.planned, cmp.saving.actual, '#89ccf4', { good: true }));
      }
      body.appendChild(pCard);
      if (!W) { var bcH = makeBillsCard(p.from); if (bcH) body.appendChild(bcH); }

      var wgM = makeWentCard([p], cmp.whole ? cmp : null);
      if (wgM) body.appendChild(wgM);

      var ccM = makeCatCompareCard(cmp, cmpView);
      if (ccM) body.appendChild(ccM);

      var tcM = makeTopChangesCard(cmp);
      if (tcM) body.appendChild(tcM);

      if (cmpView === 'month') {
        var wks = Cost.sheets(p.from.slice(0,7), 4);
        var wkBars = wks.map(function (ws, wi) { return { label: 'Week ' + (wi + 1), val: Cost.totals(ws).out }; });
        var wkCard = el('div', 'chart-card');
        wkCard.appendChild(el('div', 'chart-title', 'Spending each week'));
        wkCard.appendChild(makeMiniDayBars(wkBars, 0));
        body.appendChild(wkCard);

        if (tot.income > 0 && (tot.out + tot.saving) <= tot.income) {
          var god = (cmp.cats['c-god'] ? cmp.cats['c-god'].actual : 0);
          var debt = (cmp.cats['c-debt'] ? cmp.cats['c-debt'].actual : 0);
          var sav = tot.saving;
          var liv = Math.max(0, tot.out - god - debt);
          var left = Math.max(0, tot.income - tot.out - tot.saving);
          var segs = [
            { name: 'Giving', val: god, color: '#f6dc58' },
            { name: 'Living', val: liv, color: '#f7aa4c' },
            { name: 'Debts', val: debt, color: '#f497c1' },
            { name: 'Set aside', val: sav, color: '#89ccf4' },
            { name: 'Left over', val: left, color: '#98da6b' }
          ].filter(function (s) { return s.val > 0; });

          var p100 = el('div', 'chart-card');
          p100.appendChild(el('div', 'chart-title', 'Of every ' + Cost.S.currency + '100 that came in'));
          var bar = el('div', 'pct-bar');
          var leg = el('div', 'pct-legend tabular');
          segs.forEach(function (s) {
            var share = (s.val / tot.income) * 100;
            var segEl = el('div', '');
            segEl.style.width = share + '%';
            segEl.style.backgroundColor = s.color;
            segEl.style.borderRight = '1.5px solid #222';
            bar.appendChild(segEl);

            var li = el('span', 'pct-leg-item');
            var sw = el('span', 'pct-swatch'); sw.style.backgroundColor = s.color;
            li.appendChild(sw);
            li.appendChild(document.createTextNode(s.name + ' ' + Math.round(share)));
            leg.appendChild(li);
          });
          p100.appendChild(bar); p100.appendChild(leg);
          body.appendChild(p100);
        }
      }
    }
  }

  function renderBirdEye(body) {
    var chips = el('div', 'sheet-chips');
    chips.style.paddingLeft = '0'; chips.style.paddingRight = '0';
    [['3','3 months'],['6','6 months'],['12','12 months'],['year','This year'],['custom','Choose months']].forEach(function (p) {
      var c = el('button', 'chip' + (birdMode === p[0] ? ' active' : ''), p[1]);
      c.type = 'button';
      c.onclick = function () {
        if (p[0] === 'custom') { openChooseMonthsModal(); return; }
        birdMode = p[0]; renderCompare();
      };
      chips.appendChild(c);
    });
    body.appendChild(chips);

    var curM = Cost.today().slice(0,7);
    var months = [];
    if (birdMode === 'custom' && birdCustom.length) {
      months = birdCustom.slice();
    } else if (birdMode === 'year') {
      var yr = curM.slice(0,4);
      for (var mi = 1; mi <= +curM.slice(5,7); mi++) months.push(yr + '-' + (mi < 10 ? '0' : '') + mi);
    } else {
      var count = Number(birdMode) || 6;
      for (var k = count - 1; k >= 0; k--) months.push(Cost.addMonths(curM, -k));
    }

    var lines = Cost.birdsEye(months).filter(function (l) { return !l.empty; });
    var finished = lines.filter(function (l) { return l.month < curM; });

    var ansText = 'Two months of transactions are needed to compare. Keep going!';
    if (finished.length >= 2) {
      var newest = finished[finished.length - 1];
      var older = finished.slice(0, -1);
      var avgLeft = older.reduce(function (a,x){return a+x.left;}, 0) / older.length;
      var diff = newest.left - avgLeft;
      var thresh = Math.max(100, newest.income * 0.05);
      var mName = MONTHS[+newest.month.slice(5,7) - 1];
      if (diff > thresh) ansText = 'You kept ' + Cost.show(diff) + ' more in ' + mName + ' than in the months before. You are growing!';
      else if (diff < -thresh) ansText = 'You kept ' + Cost.show(Math.abs(diff)) + ' less in ' + mName + " than in the months before. Let's look at what changed.";
      else ansText = mName + ' was about the same as the months before.';
    }
    body.appendChild(el('div', 'cmp-answer', ansText));

    if (lines.length > 0) {
      var incCard = el('div', 'chart-card');
      incCard.appendChild(el('div', 'chart-title', 'Income and expenses by month'));
      var most = lines.reduce(function (a, l) { return Math.max(a, l.income, l.out); }, 1);
      lines.forEach(function (l) {
        var mLbl = fmtMonthShort(l.month);
        incCard.appendChild(makeCmpBar(mLbl + ' in', 0, l.income, '#98da6b', { scale: most, text: Cost.show(l.income) }));
        incCard.appendChild(makeCmpBar(mLbl + ' out', 0, l.out, '#f7aa4c', { scale: most, text: Cost.show(l.out) }));
        var leftP = el('div', 'tabular ' + (l.left >= 0 ? 'good' : 'over'), 'Left over: ' + showMoneySigned(l.left, true) + (l.income > 0 ? ' (' + pct(l.left, l.income) + ' of income)' : ''));
        leftP.style.fontSize = '12px'; leftP.style.fontWeight = '700'; leftP.style.marginBottom = '10px';
        incCard.appendChild(leftP);
      });
      body.appendChild(incCard);

      var wgB = makeWentCard(lines.map(function (l) { return Cost.period('month', l.month + '-01'); }));
      if (wgB) body.appendChild(wgB);

      var okCount = lines.filter(function (l) { return l.within; }).length;
      var wCard = el('div', 'chart-card');
      wCard.appendChild(el('div', 'chart-title', 'Months within the budget: ' + okCount + ' of ' + lines.length + ' months'));
      var mg = el('div', 'months-grid');
      lines.forEach(function (l) {
        var bx = el('div', 'month-box ' + (l.within ? 'ok' : 'over-box'));
        bx.appendChild(el('div', '', fmtMonthShort(l.month)));
        bx.appendChild(el('div', '', l.within ? '\u2713' : 'over'));
        mg.appendChild(bx);
      });
      wCard.appendChild(mg);
      body.appendChild(wCard);

      var sCard = el('div', 'chart-card');
      sCard.appendChild(el('div', 'chart-title', 'Part of income set aside'));
      lines.forEach(function (l) {
        var pct = l.savedPart !== null ? Math.round(l.savedPart * 100) : 0;
        sCard.appendChild(makeCmpBar(fmtMonthShort(l.month), 0, pct, '#89ccf4', { scale: 100, text: pct + '%' }));
      });
      body.appendChild(sCard);
    }

    if (finished.length >= 2) {
      var nw = finished[finished.length - 1];
      var ol = finished.slice(0, -1);
      var changes = Cost.S.cats.map(function (c) {
        if (c.kind === 'income') return null;
        var nv = nw.cats[c.id] ? nw.cats[c.id].actual : 0;
        var av = ol.reduce(function (a,x){return a + (x.cats[c.id] ? x.cats[c.id].actual : 0);}, 0) / ol.length;
        return { name: c.name, diff: nv - av };
      }).filter(Boolean).filter(function (x) { return Math.abs(x.diff) > 0; });
      changes.sort(function (a,b) { return Math.abs(b.diff) - Math.abs(a.diff); });
      if (changes.length > 0) {
        var chCard = el('div', 'chart-card');
        chCard.appendChild(el('div', 'chart-title', 'Where it changed'));
        changes.slice(0,5).forEach(function (x) {
          var r = el('div', 'bill-row tabular');
          r.appendChild(el('span', '', x.name));
          r.appendChild(el('strong', '', (x.diff > 0 ? '\u2191 ' : '\u2193 ') + Cost.show(Math.abs(x.diff)) + (x.diff > 0 ? ' more' : ' less')));
          chCard.appendChild(r);
        });
        body.appendChild(chCard);
      }
    }

    // Net Worth
    var nwCard = el('div', 'chart-card');
    nwCard.appendChild(el('div', 'chart-title', 'Net worth (' + fmtMonth(curM) + ')'));
    var curW = Cost.S.worth[curM] || { own: 0, owe: 0 };
    var r2 = el('div', 'row-2');
    var ownF = el('div', 'field'); ownF.appendChild(el('label', '', 'What we own'));
    var ownI = document.createElement('input'); ownI.type = 'text'; ownI.inputMode = 'decimal'; ownI.value = curW.own ? showCentsPlain(curW.own) : '';
    var oweF = el('div', 'field'); oweF.appendChild(el('label', '', 'What we owe'));
    var oweI = document.createElement('input'); oweI.type = 'text'; oweI.inputMode = 'decimal'; oweI.value = curW.owe ? showCentsPlain(curW.owe) : '';
    function saveWorth() {
      var ow = ownI.value.trim() === '' ? 0 : Cost.parse(ownI.value);
      var oe = oweI.value.trim() === '' ? 0 : Cost.parse(oweI.value);
      if (ow === null || oe === null) return;
      if (ow || oe) Cost.S.worth[curM] = { own: ow, owe: oe }; else delete Cost.S.worth[curM];
      Cost.save(); drawWorth();
    }
    var wList = el('div', 'tabular');
    function drawWorth() {
      wList.textContent = '';
      Object.keys(Cost.S.worth).sort().reverse().slice(0, 12).forEach(function (m) {
        var w = Cost.S.worth[m], row = el('div', 'bill-row');
        row.appendChild(el('span', '', fmtMonth(m)));
        row.appendChild(el('strong', w.own < w.owe ? 'over' : 'good', showMoneySigned(w.own - w.owe, true)));
        wList.appendChild(row);
      });
    }
    drawWorth();
    ownI.addEventListener('blur', saveWorth);
    oweI.addEventListener('blur', saveWorth);
    ownF.appendChild(ownI); oweF.appendChild(oweI);
    r2.appendChild(ownF); r2.appendChild(oweF);
    nwCard.appendChild(r2); nwCard.appendChild(wList);
    var wNote = el('p', 'muted', 'Net worth is what you own, take away what you owe. Once a month is enough.');
    wNote.style.fontSize = '12.5px';
    nwCard.appendChild(wNote);
    body.appendChild(nwCard);
  }

  function openChooseMonthsModal() {
    var yr = +Cost.today().slice(0,4);
    var picked = birdCustom.slice();
    openModal(function (win, close) {
      win.appendChild(el('h2', 'win-title', 'Choose months'));
      var nav = el('div', 'ctrl-row'), prev = el('button', 'btn btn-arrow', '<'), next = el('button', 'btn btn-arrow', '>'), yl = el('strong', ''), mg = el('div', 'months-grid');
      prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Year before'); next.setAttribute('aria-label', 'Next year');
      prev.onclick = function () { yr--; draw(); }; next.onclick = function () { yr++; draw(); };
      nav.appendChild(prev); nav.appendChild(yl); nav.appendChild(next); win.appendChild(nav); win.appendChild(mg);
      function draw() {
        yl.textContent = yr; mg.textContent = '';
        MONTHS_S.forEach(function (name, i) {
          var key = yr + '-' + (i < 9 ? '0' : '') + (i + 1), b = el('button', 'chip' + (picked.indexOf(key) >= 0 ? ' active' : ''), name);
          b.type = 'button'; b.style.marginBottom = '6px';
          b.onclick = function () { var at = picked.indexOf(key); if (at >= 0) picked.splice(at, 1); else picked.push(key); draw(); };
          mg.appendChild(b);
        });
      }
      draw();
      var acts = el('div', 'win-actions');
      var c = el('button', 'btn', 'Cancel'); c.type = 'button'; c.onclick = close;
      var ok = el('button', 'btn btn-green', 'Show'); ok.type = 'button';
      ok.onclick = function () { if (!picked.length) { showToast('Tap the months you want to see.'); return; } birdCustom = picked.sort(); birdMode = 'custom'; close(); renderCompare(); };
      acts.appendChild(c); acts.appendChild(ok);
      win.appendChild(acts);
    });
  }

  // ---- Welcome Window ----
  function openWelcomeModal() {
    var cur = Cost.S.currency || 'K';
    var sp = 1;
    openModal(function (win, close) {
      var top = el('div', 'empty-state');
      top.style.padding = '0 0 6px';
      top.innerHTML = JARS_SVG;
      win.appendChild(top);
      var t = el('h2', 'win-title', 'Count the Cost');
      t.style.textAlign = 'center';
      win.appendChild(t);
      var v = el('p', 'hand muted', '\u201cWhich of you, wishing to build a tower, does not first sit down and count the cost to see if he has the resources to complete it?\u201d Luke 14:28');
      v.style.fontSize = '16px'; v.style.textAlign = 'center'; v.style.marginBottom = '12px';
      win.appendChild(v);

      var cf = el('div', 'field');
      cf.appendChild(el('label', '', 'Which money do you use?'));
      var cSel = document.createElement('select');
      [['K','K (Kwacha)'],['$','$ (Dollar)'],['other','Other letters']].forEach(function (p) {
        var o = document.createElement('option'); o.value = p[0]; o.textContent = p[1]; cSel.appendChild(o);
      });
      var cust = document.createElement('input');
      cust.type = 'text'; cust.placeholder = 'e.g. R, \u20ac, \u00a3'; cust.className = 'hidden'; cust.style.marginTop = '6px';
      cSel.onchange = function () {
        if (cSel.value === 'other') cust.classList.remove('hidden'); else { cust.classList.add('hidden'); cur = cSel.value; }
      };
      cf.appendChild(cSel); cf.appendChild(cust); win.appendChild(cf);

      var sf = el('div', 'field');
      sf.appendChild(el('label', '', 'How often are you paid?'));
      var sSel = document.createElement('select');
      [[1,'Once a month (1 sheet)'],[2,'Every two weeks (2 sheets)'],[4,'Every week (4 sheets)']].forEach(function (p) {
        var o = document.createElement('option'); o.value = p[0]; o.textContent = p[1]; sSel.appendChild(o);
      });
      sSel.onchange = function () { sp = Number(sSel.value); };
      sf.appendChild(sSel); win.appendChild(sf);

      var startBtn = el('button', 'btn btn-green', 'Start');
      startBtn.type = 'button'; startBtn.style.width = '100%';
      startBtn.onclick = function () {
        Cost.S.currency = (cSel.value === 'other' && cust.value.trim()) ? cust.value.trim() : cur;
        Cost.S.ui.welcomed = 1;
        Cost.setSplit(Cost.today().slice(0,7), sp);
        Cost.save();
        close(); renderAll();
      };
      win.appendChild(startBtn);

      var dWrap = el('div', ''); dWrap.style.textAlign = 'center'; dWrap.style.marginTop = '8px';
      var demoLink = el('button', 'link-btn', 'Show me with example numbers');
      demoLink.type = 'button';
      demoLink.onclick = function () {
        Cost.S.ui.welcomed = 1;
        Cost.demo();
        close(); renderAll();
      };
      dWrap.appendChild(demoLink);
      win.appendChild(dWrap);
    });
  }

  // ---- Wire Static Controls ----
  document.getElementById('btnStartOwn').onclick = function () { Cost.noDemo(); uiDay = Cost.today(); uiMonth = uiDay.slice(0,7); uiSheet = 0; renderAll(); openWelcomeModal(); };
  document.getElementById('btnAddTx').onclick = function () { openTxModal(null); };
  document.getElementById('btnCompare').onclick = function () {
    cmpView = Cost.S.ui.txView || 'day';
    cmpDay = uiDay;
    document.getElementById('comparePage').classList.remove('hidden');
    renderCompare();
  };
  document.getElementById('cmpBack').onclick = function () { document.getElementById('comparePage').classList.add('hidden'); renderAll(); };
  document.getElementById('menuBack').onclick = function () { document.getElementById('menuPage').classList.add('hidden'); renderAll(); };
  document.getElementById('btnSortFilter').onclick = openSortFilterModal;
  document.getElementById('filterChip').onclick = function () {
    filterState = { sort: 'date-desc', sign: '', cat: '', item: '', min: '', max: '', text: '' };
    renderTopHalf();
  };

  document.getElementById('txPrev').onclick = function () { uiDay = Cost.step(Cost.S.ui.txView || 'day', uiDay, -1); renderTopHalf(); };
  document.getElementById('txNext').onclick = function () { uiDay = Cost.step(Cost.S.ui.txView || 'day', uiDay, 1); renderTopHalf(); };
  document.getElementById('txDateLine').onclick = function () { uiDay = Cost.today(); renderTopHalf(); };

  document.getElementById('planPrev').onclick = function () { uiMonth = Cost.addMonths(uiMonth, -1); uiSheet = 0; renderBottomHalf(); };
  document.getElementById('planNext').onclick = function () { uiMonth = Cost.addMonths(uiMonth, 1); uiSheet = 0; renderBottomHalf(); };
  document.getElementById('planDateLine').onclick = function () { uiMonth = Cost.today().slice(0,7); uiSheet = 0; renderBottomHalf(); };

  document.getElementById('cmpPrev').onclick = function () { if (cmpView !== 'bird') { cmpDay = Cost.step(cmpView, cmpDay, -1); renderCompare(); } };
  document.getElementById('cmpNext').onclick = function () { if (cmpView !== 'bird') { cmpDay = Cost.step(cmpView, cmpDay, 1); renderCompare(); } };
  document.getElementById('cmpDateLine').onclick = function () { cmpDay = Cost.today(); renderCompare(); };

  document.getElementById('selDoneBtn').onclick = function () { selectMode = false; selectedIds = []; renderTopHalf(); };
  document.getElementById('selDelBtn').onclick = function () {
    if (!selectedIds.length) return;
    var ids = selectedIds.slice();
    Cost.toTrash(ids);
    selectMode = false; selectedIds = [];
    renderAll();
    showToast('Moved to Deleted transactions', 'Undo', function () { Cost.fromTrash(ids); renderAll(); }, 6000);
  };
  document.getElementById('selItemBtn').onclick = function () {
    if (!selectedIds.length) return;
    openItemPicker(null, '-', function (id) {
      Cost.S.tx.forEach(function (t) { if (selectedIds.indexOf(t.id) >= 0) t.item = id; });
      Cost.save(); selectMode = false; selectedIds = []; renderAll();
    });
  };

  var txSegBtns = document.querySelectorAll('#txViewSeg button');
  for (var ti = 0; ti < txSegBtns.length; ti++) {
    (function (btn) {
      btn.onclick = function () { Cost.S.ui.txView = btn.getAttribute('data-v'); Cost.save(); renderTopHalf(); };
    })(txSegBtns[ti]);
  }
  var plSegBtns = document.querySelectorAll('#planViewSeg button');
  for (var pi = 0; pi < plSegBtns.length; pi++) {
    (function (btn) {
      btn.onclick = function () { Cost.S.ui.planView = btn.getAttribute('data-v'); Cost.save(); renderBottomHalf(); };
    })(plSegBtns[pi]);
  }
  var cmSegBtns = document.querySelectorAll('#cmpViewSeg button');
  for (var ci = 0; ci < cmSegBtns.length; ci++) {
    (function (btn) {
      btn.onclick = function () { cmpView = btn.getAttribute('data-v'); renderCompare(); };
    })(cmSegBtns[ci]);
  }

  // Draggable Split Divider (20% - 80%, double-tap resets 50/50)
  function applySplit() {
    var r = typeof Cost.S.ui.splitRatio === 'number' ? Cost.S.ui.splitRatio : 50;
    r = Math.max(20, Math.min(80, r));
    document.getElementById('topHalf').style.flex = '0 0 ' + r + '%';
  }
  (function setupSplit() {
    var h = document.getElementById('splitHandle'), lastTap = 0;
    h.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      h.classList.add('active');
      var half = h.getBoundingClientRect().height / 2, top = document.getElementById('topHalf').getBoundingClientRect().top;
      var all = document.getElementById('appShell').getBoundingClientRect().height, startY = e.clientY, moved = false;
      function move(me) {
        if (!moved && Math.abs(me.clientY - startY) < 5) return;
        moved = true;
        Cost.S.ui.splitRatio = Math.round(Math.max(20, Math.min(80, (me.clientY - top - half) / all * 100)) * 10) / 10;
        applySplit();
      }
      function up() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        document.removeEventListener('pointercancel', up);
        h.classList.remove('active');
        if (!moved) { // two quick taps: half and half again
          if (Date.now() - lastTap < 400) { Cost.S.ui.splitRatio = 50; applySplit(); lastTap = 0; } else { lastTap = Date.now(); return; }
        }
        Cost.save();
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
      document.addEventListener('pointercancel', up);
    });
  })();

  function checkEstablishHash() {
    if (location.hash === '#establish') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      openEstablishModal();
    }
  }

  // ---- Boot & Lifecycle ----
  Cost.load();
  Cost.onchange = updateSavePill;
  uiDay = Cost.today();
  lastDaySeen = uiDay;
  uiMonth = uiDay.slice(0,7);
  cmpDay = uiDay;
  if (!Cost.S.ui.txView) Cost.S.ui.txView = 'day';
  if (!Cost.S.ui.planView) Cost.S.ui.planView = 'budget';
  if (!Cost.S.ui.avgView) Cost.S.ui.avgView = 'week';
  if (typeof Cost.S.ui.splitRatio !== 'number') Cost.S.ui.splitRatio = 50;

  applySplit();
  renderAll();
  checkEstablishHash();
  if (!Cost.S.ui.welcomed && Cost.count(Cost.S)) { Cost.S.ui.welcomed = 1; Cost.save(); } // progress came back from the CIM App
  if (!Cost.S.ui.welcomed) openWelcomeModal();

  window.addEventListener('hashchange', checkEstablishHash);
  window.addEventListener('pagehide', function () { Cost.keep(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { Cost.keep(); return; }
    if (layers.length) return;
    var now = Cost.today();
    if (now !== lastDaySeen) { lastDaySeen = now; uiDay = now; uiMonth = now.slice(0,7); }
    renderAll();
  });
  window.addEventListener('storage', function (e) {
    if (e.key !== 'count_the_cost_v1' && e.key !== 'cim.put.count-the-cost') return;
    if (layers.length) { reread = true; return; }
    Cost.load();
    renderAll();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && !layers.length) { Cost.load(); renderAll(); } });
  document.getElementById('toast').addEventListener('click', function () { this.classList.add('hidden'); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});

  // ---- a newer version of the app: show it, or wait until the open window is closed
  var newer = false;
  function renew() { if (newer && !layers.length) { newer = false; location.reload(); } }
  if ('serviceWorker' in navigator) {
    if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', function () { newer = true; renew(); });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
    }).catch(function () {});
  }
})();
