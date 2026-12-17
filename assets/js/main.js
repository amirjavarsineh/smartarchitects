/* معماران هوشمند فردا — اسکریپت مشترک همه صفحات */
(function () {
  'use strict';

  var root = document.documentElement;
  var lang = root.lang === 'en' ? 'en' : 'fa';
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(motionQuery && motionQuery.matches);
  root.classList.remove('no-js');

  /* ---------- Config ---------- */
  var CONFIG = {
    FORM_ENDPOINT: 'https://formspree.io/f/xkjovqkn',
    FALLBACK_EMAIL: 'info@smartarchitects.ir',
    FETCH_TIMEOUT: 15000
  };

  /* ---------- Helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  var faDigits = '۰۱۲۳۴۵۶۷۸۹';
  function fmt(n) {
    var s = String(n);
    return lang === 'fa' ? s.replace(/\d/g, function (d) { return faDigits[d]; }) : s;
  }

  /* ---------- Theme ---------- */
  (function initTheme() {
    var btn = $('.theme-toggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
    btn.addEventListener('click', function () {
      var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', t);
      try { localStorage.setItem('theme', t); } catch (e) {}
      btn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    });
  })();

  /* ---------- Header / menu / to-top ---------- */
  (function initChrome() {
    var header = $('header');
    var toTop = $('.to-top');
    var burger = $('.burger');
    var menu = document.getElementById('menu');

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('scrolled', y > 40);
      if (toTop) toTop.classList.toggle('show', y > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }

    function setMenu(open) {
      if (!menu || !burger) return;
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('menu-open', open);
    }

    if (burger && menu) {
      burger.addEventListener('click', function () {
        setMenu(!menu.classList.contains('open'));
      });
      menu.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') setMenu(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
      });
    }
  })();

  /* ---------- Reveal + counters ---------- */
  (function initReveal() {
    function count(el) {
      var target = +el.dataset.count;
      var suffix = el.dataset.suffix || '';
      if (reduced) { el.textContent = fmt(target) + suffix; return; }
      var start = null;
      function tick(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / 1600, 1);
        el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    var revealEls = $$('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('in');
          $$('[data-count]', en.target).forEach(count);
          io.unobserve(en.target);
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
      $$('[data-count]').forEach(count);
    }
  })();

  /* ---------- Hero network canvas ---------- */
  (function initNetMap() {
    var canvas = $('.net-map');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var nodes = [], W = 0, H = 0, dpr = 1, running = false, visible = true;
    var mouse = { x: -9999, y: -9999 };
    var colors = ['#14b8a6', '#f5b942', '#5b9cf0'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(28, W * H / 16000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() < 0.12 ? 3.2 : 1.8,
          c: colors[i % 3],
          p: Math.random() * 6.28
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      var max = 140, i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!reduced) {
          a.x += a.vx; a.y += a.vy; a.p += 0.03;
          if (a.x < 0 || a.x > W) a.vx *= -1;
          if (a.y < 0 || a.y > H) a.vy *= -1;
          dx = a.x - mouse.x; dy = a.y - mouse.y; d = dx * dx + dy * dy;
          if (d < 14400) { a.x += dx * 0.012; a.y += dy * 0.012; }
        }
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < max) {
            ctx.strokeStyle = 'rgba(148,197,255,' + (1 - d / max) * 0.35 + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = a.c;
        ctx.globalAlpha = 0.65 + Math.sin(a.p) * 0.35;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (running) requestAnimationFrame(frame);
    }

    function start() {
      if (!running && visible && !document.hidden && !reduced) {
        running = true;
        requestAnimationFrame(frame);
      }
    }
    function stop() { running = false; }

    resize();
    frame();

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); if (!running) frame(); }, 150);
    });

    var host = canvas.parentElement;
    if (host) {
      host.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
      });
      host.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    }
    document.addEventListener('visibilitychange', function () {
      document.hidden ? stop() : start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        visible ? start() : stop();
      }).observe(canvas);
    }
    start();
  })();

  /* ---------- 3D BMS building (rotation + hover tooltip only) ---------- */
  (function initBuilding() {
    var bld = $('.building');
    if (!bld) return;
    var stage = bld.closest('.demo-stage');
    if (!stage) return;

    var rotY = -35, rotX = -18, dragging = false, lastX = 0, lastY = 0, idle = 0;
    var autoOn = !reduced;

    function apply() {
      bld.style.transform = 'rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg)';
    }
    apply();

    function spin() {
      if (autoOn && !dragging && Date.now() - idle > 2500) {
        rotY += 0.18;
        apply();
      }
      requestAnimationFrame(spin);
    }
    if (!reduced) requestAnimationFrame(spin);

    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastX = e.clientX; lastY = e.clientY;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.5;
      rotX = Math.max(-40, Math.min(5, rotX - (e.clientY - lastY) * 0.3));
      lastX = e.clientX; lastY = e.clientY;
      apply();
    });
    function end() { dragging = false; idle = Date.now(); }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', function () { if (dragging) end(); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { rotY -= 10; }
      else if (e.key === 'ArrowRight') { rotY += 10; }
      else return;
      e.preventDefault();
      idle = Date.now();
      apply();
    });

    var tip = $('.floor-tip', stage);
    $$('.floor', bld).forEach(function (f) {
      var label = f.dataset.label || 'اطلاعات طبقه';
      f.setAttribute('aria-label', label);
      function showTip() { if (!dragging && tip) { tip.textContent = label; tip.hidden = false; } }
      function hideTip() { if (tip) tip.hidden = true; }
      f.addEventListener('pointerenter', showTip);
      f.addEventListener('pointerleave', hideTip);
      f.addEventListener('focus', showTip);
      f.addEventListener('blur', hideTip);
    });

    /* NOTE: sys-btn wiring lives in initBmsEnhanced below (single source of truth) */
  })();

  /* ---------- Contact form ---------- */
  (function initForm() {
    var form = document.getElementById('form');
    if (!form) return;

    var status = document.getElementById('ok') || form.querySelector('.success');
    var btn = form.querySelector('button[type="submit"]');
    var sel = form.querySelector('select[name="service"]');
    var hp = form.querySelector('input[name="_gotcha"], .hp input');

    var pre = new URLSearchParams(location.search).get('service') || form.dataset.service;
    if (sel && pre && sel.querySelector('option[value="' + pre + '"]')) {
      sel.value = pre;
    }

    function show(text, isErr) {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle('err', !!isErr);
      status.style.display = 'block';
      status.setAttribute('role', 'status');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (hp && hp.value) return; // honeypot

      var endpoint = form.getAttribute('data-endpoint') || CONFIG.FORM_ENDPOINT;
      var data = new FormData(form);
      var oldText = btn ? btn.textContent : '';

      if (btn) { btn.disabled = true; btn.textContent = 'در حال ارسال…'; }
      form.setAttribute('aria-busy', 'true');
      show('در حال ارسال درخواست…', false);

      if (!endpoint) {
        var body = [
          'نام: ' + (data.get('name') || '-'),
          'تلفن: ' + (data.get('phone') || '-'),
          'ایمیل: ' + (data.get('email') || '-'),
          'خدمت: ' + (sel ? sel.options[sel.selectedIndex].text : '-'),
          '',
          'توضیحات:',
          data.get('message') || '-'
        ].join('\n');
        location.href = 'mailto:' + CONFIG.FALLBACK_EMAIL +
          '?subject=' + encodeURIComponent('درخواست مشاوره') +
          '&body=' + encodeURIComponent(body);
        show('برنامه ایمیل شما باز شد؛ لطفاً پیام را ارسال کنید.', false);
        if (btn) { btn.disabled = false; btn.textContent = oldText; }
        form.removeAttribute('aria-busy');
        return;
      }

      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, CONFIG.FETCH_TIMEOUT);

      fetch(endpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined
      })
        .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        window.location.href = 'thanks.html';
        })
        .catch(function (err) {
          var msg = 'ارسال ناموفق بود. لطفاً دوباره تلاش کنید یا از راه‌های تماس درج‌شده در سایت استفاده کنید.';
          if (err && err.name === 'AbortError') {
            msg = 'زمان ارسال به پایان رسید. لطفاً اتصال اینترنت خود را بررسی کنید.';
          }
          show(msg, true);
        })
        .then(function () {
          clearTimeout(timer);
          if (btn) { btn.disabled = false; btn.textContent = oldText; }
          form.removeAttribute('aria-busy');
        });
    });
  })();

  /* ---------- Footer year ---------- */
  (function initYear() {
    var year = document.getElementById('yr');
    if (!year) return;
    try {
      year.textContent = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date());
    } catch (e) {
      year.textContent = new Date().getFullYear();
    }
  })();

})();


/* ============================================
   Enhanced BMS Demo — v2
   ============================================ */
(function initBmsEnhanced() {
  'use strict';

  var bld = document.querySelector('.building');
  var stage = document.querySelector('.demo-stage');
  if (!bld || !stage) return;

  /* --- FIX: reduced بود در اسکوپ IIFE اول تعریف شده بود و اینجا ReferenceError می‌داد --- */
  var root = document.documentElement;
  var lang = root.lang === 'en' ? 'en' : 'fa';
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(motionQuery && motionQuery.matches);
  var faDigits = '۰۱۲۳۴۵۶۷۸۹';
  function fmt(n, dec) {
    var s = (dec !== undefined ? Number(n).toFixed(dec) : String(n));
    return lang === 'fa' ? s.replace(/\d/g, function (d) { return faDigits[d]; }) : s;
  }

  /* -------- Element refs -------- */
  var floorInfo   = stage.querySelector('.floor-info');
  var alertPanel  = document.getElementById('alertPanel');
  var chartCanvas = document.getElementById('bmsChart');
  var powerEl     = document.getElementById('powerValue');
  var statPeople  = document.getElementById('statPeople');
  var statTemp    = document.getElementById('statTemp');
  var statSys     = document.getElementById('statSystems');
  var dnBtn       = document.getElementById('dayNightBtn');
  var alertBtn    = document.getElementById('alertBtn');

  /* -------- Floor data -------- */
  var floorData = {
    0: { name: 'همکف — لابی و کنترل دسترسی', people: 8,  temp: 23.0, lights: 6 },
    1: { name: 'طبقه ۱ — اداری',              people: 12, temp: 22.5, lights: 8 },
    2: { name: 'طبقه ۲ — اداری',              people: 10, temp: 22.0, lights: 7 },
    3: { name: 'طبقه ۳ — اتاق سرور',          people: 0,  temp: 19.0, lights: 2 },
    4: { name: 'طبقه ۴ — جلسات',              people: 5,  temp: 21.0, lights: 4 },
    5: { name: 'پشت‌بام — چیلر و تأسیسات',    people: 0,  temp: 30.0, lights: 1 }
  };

  /* -------- Current state -------- */
  var state = {
    light: false,
    hvac: false,
    security: false,
    day: false,
    scenario: null,
    people: 25,
    temp: 22,
    power: 5.5,
    alert: null
  };

  /* -------- Scenario definitions -------- */
  var scenarios = {
    morning:  { name: 'صبح',      light: true,  hvac: false, security: false, people: 8,  temp: 21 },
    work:     { name: 'روز کاری', light: true,  hvac: true,  security: false, people: 35, temp: 22 },
    night:    { name: 'شب',       light: false, hvac: false, security: true,  people: 2,  temp: 19 },
    vacation: { name: 'تعطیل',    light: false, hvac: false, security: true,  people: 0,  temp: 17 }
  };

  /* ================================================================
     Apply system states to building & UI
     ================================================================ */
  function applySystems() {
    bld.classList.toggle('sys-light', state.light);
    bld.classList.toggle('sys-hvac', state.hvac);
    bld.classList.toggle('sys-security', state.security);

    document.querySelectorAll('.sys-btn').forEach(function (btn) {
      var sys = btn.dataset.sys;
      var on = (sys === 'light' && state.light)
            || (sys === 'hvac' && state.hvac)
            || (sys === 'security' && state.security);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    document.querySelectorAll('[data-readout]').forEach(function (r) {
      var key = r.dataset.readout;
      var b = r.querySelector('b');
      if (!b) return;
      if (key === 'light')    b.textContent = state.light ? r.dataset.on : r.dataset.off;
      if (key === 'hvac')     b.textContent = state.hvac ? fmt(state.temp, 0) + '°C' : '—';
      if (key === 'security') b.textContent = state.security ? r.dataset.on : r.dataset.off;
    });

    var active = 0;
    if (state.light)    active++;
    if (state.hvac)     active++;
    if (state.security) active++;
    if (statSys) statSys.textContent = fmt(active);
  }

  /* ================================================================
     Recompute power from current state + noise
     ================================================================ */
  function computePower() {
    var base = 0.6;
    if (state.light)    base += 3.2;
    if (state.hvac)     base += 4.8;
    if (state.security) base += 0.9;
    base += state.people * 0.03;
    base += (Math.random() - 0.5) * 0.4;
    return Math.max(0.1, base);
  }

  /* ================================================================
     Live chart
     ================================================================ */
  var powerHistory = [];
  var HISTORY = 40;
  for (var i = 0; i < HISTORY; i++) powerHistory.push(0.6);

  function drawChart() {
    if (!chartCanvas || !chartCanvas.getContext) return;
    var ctx = chartCanvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = chartCanvas.clientWidth;
    var h = chartCanvas.clientHeight;
    if (!w || !h) return;
    chartCanvas.width  = w * dpr;
    chartCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var data = powerHistory;
    var maxV = Math.max.apply(null, data.concat([10])) * 1.1;

    var pad = 4;
    var step = (w - pad * 2) / (data.length - 1);

    /* area */
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(20,184,166,.42)');
    grad.addColorStop(1, 'rgba(20,184,166,0)');
    ctx.beginPath();
    ctx.moveTo(pad, h);
    data.forEach(function (v, i) {
      var x = pad + i * step;
      var y = h - (v / maxV) * (h - 10) - 4;
      ctx.lineTo(x, y);
    });
    ctx.lineTo(pad + (data.length - 1) * step, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    /* line */
    ctx.beginPath();
    data.forEach(function (v, i) {
      var x = pad + i * step;
      var y = h - (v / maxV) * (h - 10) - 4;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    /* last dot */
    var lastV = data[data.length - 1];
    var lx = pad + (data.length - 1) * step;
    var ly = h - (lastV / maxV) * (h - 10) - 4;
    ctx.beginPath();
    ctx.arc(lx, ly, 3.5, 0, 6.283);
    ctx.fillStyle = '#f5b942';
    ctx.fill();
  }

  function pushPower() {
    var p = computePower();
    state.power = p;
    powerHistory.push(p);
    if (powerHistory.length > HISTORY) powerHistory.shift();
    if (powerEl) {
      powerEl.innerHTML = fmt(p, 1) + ' <span>kW</span>';
    }
    drawChart();
  }

  /* ================================================================
     Stats update
     ================================================================ */
  function updateStats() {
    if (statPeople) statPeople.textContent = fmt(Math.round(state.people));
    if (statTemp)   statTemp.textContent   = fmt(state.temp, 1) + '°C';
    if (statSys) {
      var a = 0;
      if (state.light) a++;
      if (state.hvac) a++;
      if (state.security) a++;
      statSys.textContent = fmt(a);
    }
  }

  /* ================================================================
     Scenarios
     ================================================================ */
  function applyScenario(key) {
    var s = scenarios[key];
    if (!s) return;
    state.scenario = key;
    state.light    = s.light;
    state.hvac     = s.hvac;
    state.security = s.security;
    state.people   = s.people;
    state.temp     = s.temp;

    document.querySelectorAll('.scenario-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.scenario === key ? 'true' : 'false');
    });

    applySystems();
    updateStats();
    pushPower();
  }

  /* ================================================================
     Floor info card
     ================================================================ */
  function showFloorInfo(index) {
    if (!floorInfo) return;
    var d = floorData[index];
    if (!d) return;

    var people = d.people;
    var temp   = d.temp;
    var lights = d.lights;
    if (!state.light) lights = 0;
    if (state.hvac) {
      temp = state.temp + (d.temp - 22) * 0.3;
    }
    if (state.scenario === 'vacation') people = 0;

    floorInfo.innerHTML =
      '<button class="close" type="button" aria-label="بستن">✕</button>' +
      '<h4>' + d.name + '</h4>' +
      '<div class="row"><span>🌡️ دما</span><b>' + fmt(temp, 1) + '°C</b></div>' +
      '<div class="row"><span>💡 چراغ روشن</span><b>' + fmt(lights) + '</b></div>' +
      '<div class="row"><span>👥 افراد حاضر</span><b>' + fmt(people) + '</b></div>' +
      '<div class="row"><span>⚡ مصرف لحظه‌ای</span><b>' + fmt(d.lights * 0.15 + d.people * 0.05, 1) + ' kW</b></div>';

    floorInfo.hidden = false;

    var closeBtn = floorInfo.querySelector('.close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        floorInfo.hidden = true;
      });
    }
  }

  /* ================================================================
     Wire scenario buttons
     ================================================================ */
  document.querySelectorAll('.scenario-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyScenario(btn.dataset.scenario);
    });
  });

  /* ================================================================
     Wire manual sys buttons — SINGLE source of truth
     ================================================================ */
  document.querySelectorAll('.sys-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sys = btn.dataset.sys;
      state[sys] = !state[sys];
      state.scenario = null;
      document.querySelectorAll('.scenario-btn').forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
      });
      applySystems();
      updateStats();
      pushPower();
    });
  });

  /* ================================================================
     Wire floor click → info
     ================================================================ */
  document.querySelectorAll('.floor').forEach(function (f) {
    f.addEventListener('click', function () {
      var idx = parseInt(f.style.getPropertyValue('--i'), 10);
      if (!isNaN(idx)) showFloorInfo(idx);
    });
    f.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var idx = parseInt(f.style.getPropertyValue('--i'), 10);
        if (!isNaN(idx)) showFloorInfo(idx);
      }
    });
  });

  /* ================================================================
     Day / Night toggle
     ================================================================ */
  if (dnBtn) {
    dnBtn.addEventListener('click', function () {
      state.day = !state.day;
      stage.classList.toggle('day-bg', state.day);
      dnBtn.textContent = state.day
        ? '☀️ حالت روز — کلیک برای شب'
        : '🌙 حالت شب — کلیک برای روز';
    });
    dnBtn.textContent = '🌙 حالت شب — کلیک برای روز';
  }

  /* ================================================================
     Alert simulation
     ================================================================ */
  var alertTimer = null;
  function showAlert() {
    if (!alertPanel) return;
    state.alert = 'server-temp';
    alertPanel.innerHTML =
      '<div class="a-head">' +
        '<span class="a-icon">⚠️</span>' +
        '<h4>هشدار: دمای اتاق سرور بالا رفت</h4>' +
      '</div>' +
      '<p>دمای اتاق سرور به ۳۲°C رسیده است — بالاتر از حد مجاز (۲۷°C).</p>' +
      '<div class="actions">' +
        '<button class="primary" data-action="fan">روشن کردن فن</button>' +
        '<button class="ghost" data-action="ignore">نادیده بگیر</button>' +
        '<button class="ghost" data-action="close" aria-label="بستن">✕</button>' +
      '</div>';
    alertPanel.hidden = false;

    alertPanel.querySelectorAll('[data-action]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.action === 'fan') {
          state.hvac = true;
          applySystems();
          updateStats();
          pushPower();
        }
        state.alert = null;
        alertPanel.hidden = true;
        clearTimeout(alertTimer);
      });
    });

    clearTimeout(alertTimer);
    alertTimer = setTimeout(function () {
      if (state.alert === 'server-temp') {
        state.alert = null;
        alertPanel.hidden = true;
      }
    }, 12000);
  }

  if (alertBtn) {
    alertBtn.addEventListener('click', showAlert);
  }

  /* ================================================================
     Auto-update loop (every 2.5s)
     ================================================================ */
  if (!reduced) {
    setInterval(function () {
      if (state.people > 0) {
        state.people = Math.max(0, state.people + (Math.random() - 0.5) * 2);
      }
      if (state.hvac) {
        state.temp += (Math.random() - 0.5) * 0.3;
      }
      updateStats();
      pushPower();
    }, 2500);
  }

  /* ================================================================
     Resize handler
     ================================================================ */
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(drawChart, 150);
  });

  /* ================================================================
     Init
     ================================================================ */
  applySystems();
  updateStats();
  for (var k = 0; k < HISTORY; k++) {
    powerHistory[k] = computePower() * 0.5;
  }
  pushPower();
})();



/* ============================================
   Related posts — auto-injected on blog articles
   ============================================ */
(function initRelatedPosts() {
  'use strict';

  /* فقط روی مقالات بلاگ (نه روی blog/index.html) */
  if (!/\/blog\/[^\/]+\.html$/.test(location.pathname)) return;
  if (/\/blog\/index\.html$/.test(location.pathname)) return;

  var slug = location.pathname.split('/').pop().replace(/\.html$/, '');

  /* ---- پایگاه داده‌ی مقالات ----
     برای افزودن مقاله‌ی جدید: یک ردیف اینجا + یک ردیف در REL پایین */
  var DB = {
    'bms-cost': {
      title: 'هزینه BMS برای ساختمان چقدر است؟',
      desc: 'عوامل مؤثر بر قیمت، بازه‌های تخمینی و نکات کاهش هزینه.',
      tag: 'هزینه و بودجه'
    },
    'bms-energy': {
      title: 'برای کاهش مصرف انرژی از کجا شروع کنیم؟',
      desc: 'راهنمای عملی بهینه‌سازی مصرف انرژی با حفظ آسایش.',
      tag: 'بهینه‌سازی انرژی'
    },
    'bms-monitoring': {
      title: 'BMS چه داده‌هایی را پایش می‌کند؟',
      desc: 'تأسیسات، انرژی، روشنایی، هشدارها و گزارش‌های دوره‌ای.',
      tag: 'پایش ساختمان'
    },
    'bms-protocols': {
      title: 'پروتکل‌های BACnet و Modbus چه تفاوتی دارند؟',
      desc: 'مقایسه‌ی دو پروتکل رایج اتوماسیون ساختمان.',
      tag: 'یکپارچه‌سازی'
    },
    'it-consulting-signs': {
      title: '۵ نشانه‌ی نیاز کسب‌وکار به مشاور IT',
      desc: 'چه زمانی باید از متخصص فناوری کمک بگیرید؟',
      tag: 'مشاوره فناوری'
    },
    'network-cable': {
      title: 'چطور بین Cat6 و Cat6A انتخاب کنیم؟',
      desc: 'مقایسه‌ی سرعت، فاصله، نویز و هزینه.',
      tag: 'انتخاب کابل'
    },
    'network-cabling-cost': {
      title: 'هزینه کابل‌کشی شبکه چقدر است؟',
      desc: 'عوامل مؤثر بر قیمت و نکات کاهش هزینه.',
      tag: 'هزینه و بودجه'
    },
    'network-checklist': {
      title: 'چک‌لیست تحویل شبکه استاندارد',
      desc: 'مدارک و مستنداتی که باید پیش از تحویل دریافت کنید.',
      tag: 'چک‌لیست اجرایی'
    },
    'network-router-switch-firewall': {
      title: 'تفاوت روتر، سوییچ و فایروال چیست؟',
      desc: 'وظیفه‌ی هر کدام و انتخاب درست در شبکه‌ی سازمانی.',
      tag: 'مفاهیم پایه'
    },
    'network-slow': {
      title: 'چرا شبکه سازمانی کند است؟ ۹ دلیل رایج',
      desc: 'پهنای باند، تداخل Wi-Fi، تجهیزات قدیمی و راه‌حل هر مشکل.',
      tag: 'عیب‌یابی شبکه'
    },
    'smart-home-cost': {
      title: 'هزینه خانه هوشمند چقدر است؟',
      desc: 'عوامل مؤثر بر قیمت و نکات کاهش هزینه.',
      tag: 'هزینه و بودجه'
    },
    'smart-home-privacy': {
      title: 'حریم خصوصی در خانه هوشمند',
      desc: 'مدیریت دسترسی، جداسازی IoT و به‌روزرسانی‌ها.',
      tag: 'امنیت و حریم خصوصی'
    },
    'smart-home-scenarios': {
      title: 'سناریوهای هوشمند واقعاً کاربردی',
      desc: 'خروج، خواب، حضور و کنترل دما بر اساس عادت‌ها.',
      tag: 'سناریوهای روزمره'
    },
    'smart-home-wired': {
      title: 'خانه هوشمند سیمی یا بی‌سیم؟',
      desc: 'مقایسه‌ی پایداری، انعطاف و هزینه.',
      tag: 'راهنمای انتخاب'
    },
    'software-api': {
      title: 'API و یکپارچه‌سازی سیستم‌ها',
      desc: 'مالک داده، مجوزها، نسخه‌بندی و مدیریت خطا.',
      tag: 'معماری نرم‌افزار'
    },
    'software-erp-vs-crm': {
      title: 'تفاوت ERP و CRM چیست؟',
      desc: 'کدام برای کسب‌وکار شما مناسب است؟',
      tag: 'سامانه‌های سازمانی'
    },
    'software-mvp': {
      title: 'از ایده تا نسخه اولیه نرم‌افزار',
      desc: 'اولویت‌بندی، تعریف MVP و کاهش ریسک پروژه.',
      tag: 'مدیریت محصول'
    },
    'software-ready-vs-custom': {
      title: 'نرم‌افزار آماده یا سفارشی؟',
      desc: 'مقایسه‌ی هزینه، زمان، انعطاف و مالکیت.',
      tag: 'راهنمای انتخاب'
    },
    'software-security': {
      title: 'امنیت را از روز اول وارد پروژه کنید',
      desc: 'حداقل دسترسی، مدیریت کلیدها، پشتیبان‌گیری.',
      tag: 'امنیت کاربردی'
    }
  };

  /* ---- نقشه‌ی ارتباط ----
     هر مقاله به ۳ مقاله‌ی مرتبط لینک می‌دهد. مقالات هم‌دسته اولویت دارند. */
  var REL = {
    'bms-cost':                    ['bms-monitoring', 'bms-energy', 'bms-protocols'],
    'bms-energy':                  ['bms-cost', 'bms-monitoring', 'bms-protocols'],
    'bms-monitoring':              ['bms-cost', 'bms-energy', 'bms-protocols'],
    'bms-protocols':               ['bms-cost', 'bms-monitoring', 'bms-energy'],
    'it-consulting-signs':         ['software-erp-vs-crm', 'network-slow', 'software-ready-vs-custom'],
    'network-cable':               ['network-cabling-cost', 'network-checklist', 'network-router-switch-firewall'],
    'network-cabling-cost':        ['network-cable', 'network-checklist', 'network-router-switch-firewall'],
    'network-checklist':           ['network-cable', 'network-cabling-cost', 'network-router-switch-firewall'],
    'network-router-switch-firewall': ['network-cable', 'network-cabling-cost', 'network-slow'],
    'network-slow':                ['network-router-switch-firewall', 'network-cable', 'network-checklist'],
    'smart-home-cost':             ['smart-home-wired', 'smart-home-scenarios', 'smart-home-privacy'],
    'smart-home-privacy':          ['smart-home-scenarios', 'smart-home-wired', 'smart-home-cost'],
    'smart-home-scenarios':        ['smart-home-wired', 'smart-home-cost', 'smart-home-privacy'],
    'smart-home-wired':            ['smart-home-cost', 'smart-home-scenarios', 'smart-home-privacy'],
    'software-api':                ['software-erp-vs-crm', 'software-ready-vs-custom', 'software-security'],
    'software-erp-vs-crm':         ['software-api', 'software-ready-vs-custom', 'software-mvp'],
    'software-mvp':                ['software-ready-vs-custom', 'software-api', 'software-security'],
    'software-ready-vs-custom':    ['software-mvp', 'software-erp-vs-crm', 'software-api'],
    'software-security':           ['software-api', 'software-mvp', 'software-ready-vs-custom']
  };

  var list = REL[slug];
  if (!list) return;

  var prose = document.querySelector('.prose');
  if (!prose) return;

  /* اگر قبلاً تزریق شده، دوباره نکن */
  if (prose.querySelector('.related-posts')) return;

  var html = '<div class="related-posts">' +
    '<h2>مقالات مرتبط</h2>' +
    '<div class="knowledge-grid">';

  list.forEach(function (r) {
    var info = DB[r];
    if (!info) return;
    html += '<article class="knowledge-card">' +
      '<span class="knowledge-tag">' + info.tag + '</span>' +
      '<h3><a href="' + r + '.html" style="color:inherit">' + info.title + '</a></h3>' +
      '<p>' + info.desc + '</p>' +
      '<a class="card-link" href="' + r + '.html">ادامه‌ی مطلب ←</a>' +
      '</article>';
  });

  html += '</div></div>';

  /* قبل از CTA بگذار، اگر نبود انتهای .prose */
  var cta = prose.querySelector('.cta-band');
  if (cta && cta.parentNode === prose) {
    cta.insertAdjacentHTML('beforebegin', html);
  } else {
    prose.insertAdjacentHTML('beforeend', html);
  }
})();


/* ============================================
   Blog search — live filter on blog/index.html
   ============================================ */
(function initBlogSearch() {
  'use strict';

  var input = document.getElementById('blogSearch');
  if (!input) return;

  var grid = document.querySelector('.knowledge-grid');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.knowledge-card'));
  if (!cards.length) return;

  var counter = document.getElementById('blogCount');
  var empty = document.getElementById('blogEmpty');
  var faDigits = '۰۱۲۳۴۵۶۷۸۹';

  function toFa(n) {
    return String(n).replace(/\d/g, function (d) { return faDigits[d]; });
  }

  function filter() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;

    cards.forEach(function (card) {
      var text = (card.textContent || '').toLowerCase();
      var match = !q || text.indexOf(q) !== -1;
      card.style.display = match ? '' : 'none';
      if (match) shown++;
    });

    if (counter) {
      counter.textContent = q
        ? toFa(shown) + ' از ' + toFa(cards.length)
        : toFa(cards.length) + ' مقاله';
    }
    if (empty) empty.hidden = shown > 0;
  }

  input.addEventListener('input', filter);
  filter();
})();



/* ============================================
   BMS Calculator
   ============================================ */
(function initBmsCalc() {
  'use strict';

  var form = document.getElementById('calcForm');
  if (!form) return;

  var typeEl   = document.getElementById('calcType');
  var areaEl   = document.getElementById('calcArea');
  var floorsEl = document.getElementById('calcFloors');
  var levelRadios = form.querySelectorAll('input[name="level"]');
  var sysChecks   = form.querySelectorAll('input[name="sys"]');

  var outPoints  = document.getElementById('outPoints');
  var outLevel   = document.getElementById('outLevel');
  var outTime    = document.getElementById('outTime');
  var outSystems = document.getElementById('outSystems');

  /* پایه‌ی چگالی نقاط به ازای هر متر مربع (برای ساختمان ۱۰۰۰ متری) */
  var BASE = {
    office: 0.30,
    commercial: 0.45,
    hotel: 0.55,
    hospital: 0.70,
    residential: 0.25,
    factory: 0.35
  };

  var LEVEL_MULT = { basic: 0.8, standard: 1.0, advanced: 1.4 };
  var LEVEL_NAME = { basic: 'پایه', standard: 'متوسط', advanced: 'پیشرفته' };

  var SYS = {
    hvac: { mult: 1.00, name: 'HVAC' },
    lighting: { mult: 0.15, name: 'روشنایی' },
    energy: { mult: 0.10, name: 'پایش انرژی' },
    access: { mult: 0.10, name: 'کنترل تردد' },
    fire: { mult: 0.15, name: 'اعلام حریق' },
    cctv: { mult: 0.08, name: 'دوربین' },
    elevator: { mult: 0.07, name: 'آسانسور' },
    water: { mult: 0.10, name: 'پمپ و آب' }
  };

  var faDigits = '۰۱۲۳۴۵۶۷۸۹';
  function toFa(n) {
    return String(Math.round(n)).replace(/\d/g, function (d) { return faDigits[d]; });
  }

  function compute() {
    var type   = typeEl.value;
    var area   = Math.max(100, +areaEl.value || 0);
    var floors = Math.max(1, +floorsEl.value || 1);
    var level  = form.querySelector('input[name="level"]:checked').value;

    var density = BASE[type] || 0.30;

    /* تصحیح مقیاس: هرچه متراژ بیشتر، چگالی کمتر (اقتصاد مقیاس) */
    var scale = Math.max(0.5, 1 - Math.log10(area / 1000) * 0.25);
    density *= scale;

    /* جمع ضریب سرویس‌های انتخابی */
    var sysMult = 0;
    var selected = [];
    sysChecks.forEach(function (c) {
      if (c.checked) {
        sysMult += SYS[c.value].mult;
        selected.push(SYS[c.value].name);
      }
    });
    if (sysMult === 0) sysMult = 1;

    /* ضریب تعداد طبقات (رایزر و توزیع عمودی) */
    var floorFactor = 1 + Math.min(0.3, (floors - 1) * 0.03);

    var basePoints = area * density;
    var pointsLow  = basePoints * sysMult * LEVEL_MULT[level] * floorFactor * 0.85;
    var pointsHigh = basePoints * sysMult * LEVEL_MULT[level] * floorFactor * 1.35;

    /* گرد کردن به مضرب ۱۰ */
    pointsLow  = Math.max(20, Math.round(pointsLow / 10) * 10);
    pointsHigh = Math.max(40, Math.round(pointsHigh / 10) * 10);

    /* زمان تقریبی اجرا */
    var mid = (pointsLow + pointsHigh) / 2;
    var weeks;
    if (mid < 100)       weeks = [2, 4];
    else if (mid < 300)  weeks = [4, 8];
    else if (mid < 800)  weeks = [8, 14];
    else if (mid < 1500) weeks = [14, 22];
    else                 weeks = [20, 32];

    return {
      pointsLow: pointsLow,
      pointsHigh: pointsHigh,
      levelName: LEVEL_NAME[level],
      weeks: weeks,
      selected: selected
    };
  }

  function render() {
    var r = compute();

    outPoints.innerHTML = toFa(r.pointsLow) + ' تا ' + toFa(r.pointsHigh) + ' <span>نقطه</span>';
    outLevel.textContent = r.levelName;
    outTime.textContent = toFa(r.weeks[0]) + ' تا ' + toFa(r.weeks[1]) + ' هفته';
    outSystems.textContent = r.selected.length ? r.selected.join('، ') : '— سرویسی انتخاب نشده';
  }

  /* رویدادها */
  [typeEl, areaEl, floorsEl].forEach(function (el) {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });
  levelRadios.forEach(function (r) { r.addEventListener('change', render); });
  sysChecks.forEach(function (c) {
    c.addEventListener('change', function () {
      c.closest('.calc-check').classList.toggle('checked', c.checked);
      render();
    });
    /* حالت اولیه */
    c.closest('.calc-check').classList.toggle('checked', c.checked);
  });

  render();
})();



/* ============================================
   Breadcrumb JSON-LD — auto-injected on blog articles
   ============================================ */
(function initBlogBreadcrumb() {
  'use strict';

  /* فقط در مقالات بلاگ (نه blog/index.html) */
  if (!/\/blog\/[^\/]+\.html$/.test(location.pathname)) return;
  if (/\/blog\/index\.html$/.test(location.pathname)) return;

  /* عنوان صفحه را از <title> استخراج کن (قبل از "|") */
  var title = (document.title || '').split('|')[0].trim();
  if (!title) return;

  /* اگر از قبل BreadcrumbList موجود است، دوباره تزریق نکن */
  var existing = document.querySelectorAll('script[type="application/ld+json"]');
  for (var i = 0; i < existing.length; i++) {
    if ((existing[i].textContent || '').indexOf('BreadcrumbList') !== -1) return;
  }

  var base = location.origin;
  var path = location.pathname;

  var data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "خانه", "item": base + "/" },
      { "@type": "ListItem", "position": 2, "name": "مقالات", "item": base + "/blog/" },
      { "@type": "ListItem", "position": 3, "name": title, "item": base + path }
    ]
  };

  var s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(data);
  document.head.appendChild(s);
})();




/* ============================================
   FAQ Search — live filter on faq.html
   ============================================ */
(function initFaqSearch() {
  'use strict';

  var input = document.getElementById('faqSearch');
  if (!input) return;

  var items = Array.prototype.slice.call(document.querySelectorAll('.faq-cat .faq details'));
  if (!items.length) return;

  var cats = Array.prototype.slice.call(document.querySelectorAll('.faq-cat'));
  var countEl = document.getElementById('faqCount');
  var emptyEl = document.getElementById('faqEmpty');
  var faDigits = '۰۱۲۳۴۵۶۷۸۹';

  function toFa(n) {
    return String(n).replace(/\d/g, function (d) { return faDigits[d]; });
  }

  function filter() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;

    items.forEach(function (d) {
      var text = (d.textContent || '').toLowerCase();
      var match = !q || text.indexOf(q) !== -1;
      d.hidden = !match;
      if (match) shown++;
    });

    cats.forEach(function (cat) {
      var visible = cat.querySelectorAll('.faq details:not([hidden])');
      cat.hidden = visible.length === 0;
    });

    if (countEl) {
      countEl.textContent = q
        ? toFa(shown) + ' از ' + toFa(items.length)
        : toFa(items.length) + ' سؤال';
    }
    if (emptyEl) emptyEl.hidden = shown > 0;
  }

  input.addEventListener('input', filter);
  filter();
})();