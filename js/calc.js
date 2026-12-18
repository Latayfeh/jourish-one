/* الحاسبة العائمة (F2): نفس حاسبة الموقع القديم. بتنفتح من زر 🧮 بالشريط. الستايل بـ app.css */
(function () {
  if (window.__mwCalc) return; window.__mwCalc = 1;
  var LS = 'j1.calc', st = {};
  try { st = JSON.parse(sessionStorage.getItem(LS) || '{}'); } catch (e) { st = {}; }
  st.expr = st.expr || ''; st.hist = st.hist || []; st.snd = st.snd !== false;
  function save() { try { sessionStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }

  var box = null, exEl, rsEl, last = null, lastInput = null, armed = false;
  function editable(el) { return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); }
  // الحاسبة «مسلّحة» لما تكون آخر شي اشتغلت عليه — حتى لو نافذة منبثقة سحبت التركيز
  function ours() { var a = document.activeElement; return armed && isOpen() && (box.contains(a) || !editable(a)); }
  document.addEventListener('pointerdown', function (e) { if (box) armed = box.contains(e.target); }, true);

  // آخر حقل كان المستخدم فيه — لزر «حط بالحقل»
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (box && box.contains(t)) return;
    if (/^(INPUT|TEXTAREA)$/.test(t.tagName) && !/^(checkbox|radio|file|hidden|button|submit|date)$/.test(t.type)) lastInput = t;
  }, true);

  /* ---------- الصوت ---------- */
  var AC = null;
  function click(hi) {
    if (!st.snd) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = 'triangle'; o.frequency.value = hi ? 880 : 520;
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .07);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .08);
    } catch (e) {}
  }

  /* ---------- الحساب (بدون eval) ---------- */
  function calc(s) {
    s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '');
    var i = 0;
    function sp() { while (s[i] === ' ') i++; }
    function num() {
      sp(); var m = /^\d*\.?\d+(e[+-]?\d+)?|^\d+\./i.exec(s.slice(i));
      if (!m) throw 0; i += m[0].length; return parseFloat(m[0]);
    }
    function atom() {
      sp();
      if (s[i] === '-') { i++; return -atom(); }
      if (s[i] === '+') { i++; return atom(); }
      if (s[i] === '(') { i++; var v = expr(); sp(); if (s[i] === ')') i++; return v; }
      return num();
    }
    function fac() { var v = atom(); sp(); var pc = false; while (s[i] === '%') { i++; sp(); v = v / 100; pc = true; } return { v: v, pc: pc }; }
    function term() {
      var a = fac(), v = a.v, pc = a.pc;
      for (;;) {
        sp(); var c = s[i];
        if (c !== '*' && c !== '/') return { v: v, pc: pc };
        i++; var b = fac().v; v = c === '*' ? v * b : v / b; pc = false;
      }
    }
    function expr() {
      var v = term().v;
      for (;;) {
        sp(); var c = s[i];
        if (c !== '+' && c !== '-') return v;
        i++; var t = term(), b = t.pc ? v * t.v : t.v;   // 200+10% = 220
        v = c === '+' ? v + b : v - b;
      }
    }
    var r = expr(); sp(); if (i < s.length) throw 0;
    if (!isFinite(r)) throw 1;
    return Math.round(r * 1e10) / 1e10;
  }
  function fmt(n) {
    var p = String(n).split('.'), neg = p[0][0] === '-';
    var a = p[0].replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + a + (p[1] ? '.' + p[1] : '');
  }
  function pretty(s) { return s.replace(/\*/g, '×').replace(/\//g, '÷'); }
  function clean(t) { // نص ملصوق: أرقام عربية، فواصل، رموز
    t = String(t).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; })
      .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x6F0; })
      .replace(/[٫]/g, '.').replace(/[٬,،\s]/g, '').replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-');
    return t.replace(/[^0-9.+\-*/%()]/g, '');
  }

  /* ---------- الواجهة ---------- */
  function render(preview) {
    exEl.textContent = pretty(st.expr) || ' ';
    rsEl.classList.remove('err');
    if (preview !== undefined) { rsEl.textContent = preview; return; }
    if (!st.expr) { rsEl.textContent = last !== null ? fmt(last) : '0'; return; }
    try { rsEl.textContent = fmt(calc(st.expr)); } catch (e) { rsEl.textContent = '…'; }
  }
  function tip(t) {
    var d = document.createElement('div'); d.className = 'tip'; d.textContent = t; box.appendChild(d);
    setTimeout(function () { d.remove(); }, 1300);
  }
  function hist() {
    var h = box.querySelector('.hl'); h.innerHTML = '';
    if (!st.hist.length) { h.innerHTML = '<div class="no">ما في عمليات بعد</div>'; return; }
    st.hist.forEach(function (r) {
      var d = document.createElement('div');
      d.innerHTML = pretty(r[0]).replace(/</g, '') + ' = <i>' + fmt(r[1]) + '</i>';
      d.title = 'اضغط لاستخدام النتيجة';
      d.onclick = function () { put(String(r[1])); };
      h.appendChild(d);
    });
    var x = document.createElement('div');
    x.style.cssText = 'text-align:center;color:#fca5a5;margin-top:2px';
    x.textContent = '🗑 مسح كل شي (الأرقام والسجل)';
    x.onclick = function (e) { e.stopPropagation(); st.expr = ''; st.hist = []; st.last = null; last = null; save(); render(); hist(); tip('انمسح كل شي'); };
    h.appendChild(x);
  }
  function put(t) { st.expr += t; save(); render(); }
  function equals() {
    if (!st.expr) return;
    try {
      var r = calc(st.expr);
      st.hist.unshift([st.expr, r]); st.hist = st.hist.slice(0, 15);
      last = r; st.last = r; st.expr = ''; save(); render(); hist();
    } catch (e) { rsEl.textContent = 'عملية غير صحيحة'; rsEl.classList.add('err'); }
  }
  function cur() { // القيمة الحالية للنسخ
    if (st.expr) { try { return calc(st.expr); } catch (e) { return null; } }
    return last;
  }
  function copy() {
    var v = cur(); if (v === null || v === undefined) return;
    var t = String(v);
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(function () {
      var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select();
      document.execCommand('copy'); a.remove();
    });
    tip('انسخ: ' + fmt(v));
  }
  function paste(t) {
    var c = clean(t); if (!c) { tip('ما في رقم بالنص الملصوق'); return; }
    var op = /[+\-*/(]$/.test(st.expr) || !st.expr;
    if (!st.expr && last !== null && /^[+\-*/%]/.test(c)) c = String(last) + c;
    else if (!op && /^[\d.(]/.test(c)) c = '+' + c;
    put(c); tip('انلصق');
  }
  function toField() {
    var v = cur(); if (v === null || v === undefined) return;
    if (!lastInput || !document.body.contains(lastInput)) { tip('اضغط على حقل بالصفحة أول'); return; }
    var el = lastInput; el.focus();
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    tip('انحطّت بالحقل'); setTimeout(function () { box && box.focus(); }, 50);
  }
  function key(k) {
    var ops = '+-*/';
    if (k === 'C') { st.expr = ''; last = null; st.last = null; save(); render(); return; }
    if (k === '⌫') { st.expr = st.expr.slice(0, -1); save(); render(); return; }
    if (k === '=') { equals(); return; }
    if (k === '±') {
      var m = /(-?)(\d*\.?\d+)$/.exec(st.expr);
      if (m) st.expr = st.expr.slice(0, m.index) + (m[1] ? '' : '-') + m[2];
      else if (!st.expr && last !== null) st.expr = String(-last);
      save(); render(); return;
    }
    if (ops.indexOf(k) >= 0 || k === '%') {
      if (!st.expr && last !== null) st.expr = String(last);
      if (k !== '%' && /[+\-*/]$/.test(st.expr)) st.expr = st.expr.slice(0, -1);
      if (!st.expr && k !== '-') return;
    } else if (/^[\d.(]$/.test(k) && !st.expr) last = null;
    if (k === '.') { var seg = st.expr.split(/[+\-*/()%]/).pop(); if (seg.indexOf('.') >= 0) return; if (!seg) k = '0.'; }
    put(k);
  }
  function flash(k) {
    var b = box.querySelector('.k[data-k="' + (k === '*' ? '*' : k) + '"]'); if (!b) return;
    b.classList.add('hit'); setTimeout(function () { b.classList.remove('hit'); }, 90);
  }

  function build() {
    box = document.createElement('div'); box.id = 'mwc'; box.tabIndex = -1;
    var K = [['C', 'fn'], ['⌫', 'fn'], ['%', 'fn'], ['/', 'op', '÷'],
             ['7'], ['8'], ['9'], ['*', 'op', '×'],
             ['4'], ['5'], ['6'], ['-', 'op', '−'],
             ['1'], ['2'], ['3'], ['+', 'op'],
             ['±', 'fn'], ['0'], ['.'], ['=', 'eq']];
    box.innerHTML =
      '<div class="hd"><b>🧮 الحاسبة</b>' +
      '<button class="ib" data-a="snd"></button><button class="ib" data-a="hist" title="السجل">🕘</button>' +
      '<button class="ib" data-a="x" title="إخفاء (Esc)">✕</button></div>' +
      '<div class="sc"><div class="ex"></div><div class="rs">0</div></div>' +
      '<div class="hl"></div>' +
      '<div class="ks">' + K.map(function (k) {
        return '<button class="k ' + (k[1] || '') + '" data-k="' + k[0] + '">' + (k[2] || k[0]) + '</button>';
      }).join('') + '</div>' +
      '<div class="ft"><button data-a="copy" title="Ctrl+C">📋 نسخ</button><button data-a="paste" title="Ctrl+V">📥 لصق</button>' +
      '<button data-a="field" title="يحط النتيجة بآخر حقل كنت فيه">↩ بالحقل</button></div>';
    document.body.appendChild(box);
    exEl = box.querySelector('.ex'); rsEl = box.querySelector('.rs');
    sndBtn();
    var p = st.pos;
    if (p && p.x >= 0 && p.y >= 0 && p.x < innerWidth - 60 && p.y < innerHeight - 60) { box.style.left = p.x + 'px'; box.style.top = p.y + 'px'; }
    else { box.style.left = '70px'; box.style.bottom = '20px'; }

    box.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { click(b.dataset.k === '='); key(b.dataset.k); }
      var a = b.dataset.a;
      if (a === 'x') hide();
      if (a === 'snd') { st.snd = !st.snd; save(); sndBtn(); click(true); tip(st.snd ? 'صوت الكبسات شغّال' : 'صوت الكبسات مطفي'); }
      if (a === 'hist') { box.classList.toggle('sh'); hist(); }
      if (a === 'copy') copy();
      if (a === 'field') toField();
      if (a === 'paste') {
        if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(paste, function () { tip('اضغط Ctrl+V'); });
        else tip('اضغط Ctrl+V');
      }
      box.focus();
    });
    document.addEventListener('paste', function (e) { if (!ours()) return; e.preventDefault(); e.stopPropagation(); paste((e.clipboardData || window.clipboardData).getData('text')); }, true);
    document.addEventListener('copy', function (e) {
      if (!ours() || String(getSelection()).length) return;
      var v = cur(); if (v === null || v === undefined) return;
      e.preventDefault(); e.clipboardData.setData('text/plain', String(v)); tip('انسخ: ' + fmt(v));
    });
    // سحب من العنوان
    var hd = box.querySelector('.hd');
    hd.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      var r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      function mv(ev) {
        var x = Math.max(0, Math.min(innerWidth - r.width, ev.clientX - dx)), y = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy));
        box.style.left = x + 'px'; box.style.top = y + 'px'; box.style.bottom = 'auto'; st.pos = { x: x, y: y };
      }
      function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); save(); }
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
  }
  function sndBtn() {
    var b = box.querySelector('[data-a=snd]'); b.textContent = st.snd ? '🔊' : '🔇';
    b.title = st.snd ? 'إطفاء صوت الكبسات' : 'تشغيل صوت الكبسات';
  }

  function show(quiet) {
    if (box && box.style.display !== 'none' && !box.classList.contains('out')) { box.focus(); armed = true; return; }
    if (!box) build(); else { box.classList.remove('out'); box.style.display = ''; box.style.animation = 'none'; box.offsetWidth; box.style.animation = ''; }
    if (st.last !== undefined && st.last !== null && last === null) last = st.last;
    // لو في أرقام محددة بالصفحة: بتنحط بالحاسبة وبتنجمع
    var sel = String(window.getSelection ? window.getSelection() : '');
    var ns = sel.length < 5000 ? (sel.match(/-?[\d٠-٩][\d٠-٩,٬]*(\.[\d٠-٩]+)?/g) || []) : [];
    if (!quiet && ns.length && !(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) {
      st.expr = ns.map(clean).filter(Boolean).join('+'); save();
      if (ns.length > 1) setTimeout(function () { tip('انجمعت ' + ns.length + ' أرقام من التحديد'); }, 200);
    }
    render(); if (!quiet) { box.focus(); armed = true; } st.open = 1; save();
  }
  function hide() {
    if (!box || box.style.display === 'none') return;
    box.classList.add('out'); armed = false; st.open = 0; save();
    setTimeout(function () { if (box.classList.contains('out')) box.style.display = 'none'; }, 150);
    if (lastInput && document.body.contains(lastInput)) try { lastInput.focus({ preventScroll: true }); } catch (e) {}
  }
  function isOpen() { return box && box.style.display !== 'none' && !box.classList.contains('out'); }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'F2' && !e.ctrlKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); isOpen() ? hide() : show(); return; }
    if (!ours()) return;
    if (e.ctrlKey || e.metaKey) {
      if (/^[cvx]$/i.test(e.key) || /^Key[CVX]$/.test(e.code)) return; // نسخ/لصق عبر أحداث copy/paste
      return;
    }
    var k = e.key, map = { 'Enter': '=', '=': '=', 'Backspace': '⌫', 'Delete': 'C', 'Escape': 'x', 'c': 'C', 'C': 'C', 'x': '*', 'X': '*', '×': '*', '÷': '/', ',': '.', '٫': '.' };
    if (/^[٠-٩]$/.test(k)) k = String(k.charCodeAt(0) - 0x660);
    k = map[k] || k;
    if (!/^[\d.+\-*/%()=⌫C]$/.test(k) && k !== 'x') { // كيبورد عربي أو كبسات الأرقام الجانبية: حسب مكان الكبسة
      var c = e.code, sh = e.shiftKey, CM = { NumpadAdd: '+', NumpadSubtract: '-', NumpadMultiply: '*', NumpadDivide: '/', NumpadDecimal: '.', NumpadEnter: '=',
        Minus: '-', Slash: '/', Period: '.', Equal: sh ? '+' : '=', Digit8: sh ? '*' : '8', Digit5: sh ? '%' : '5', Digit9: sh ? '(' : '9', Digit0: sh ? ')' : '0' };
      if (CM[c]) k = CM[c]; else if (/^(Digit|Numpad)\d$/.test(c) && !sh) k = c.slice(-1);
    }
    if (k === 'x') { e.preventDefault(); hide(); return; }
    if (/^[\d.+\-*/%()=⌫C]$/.test(k) || k === '⌫') {
      e.preventDefault(); e.stopPropagation(); click(k === '='); flash(k); key(k);
    }
  }, true);

  window.mwCalc = { show: show, hide: hide, flip: function () { isOpen() ? hide() : show(); } };
})();
