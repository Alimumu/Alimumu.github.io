(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onKeyboardActivate(el, handler) {
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handler(event);
      }
    });
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    }
    return el;
  }

  /* Toast helper */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        resolve();
      } catch (err) { reject(err); }
    });
  }

  /* 1. Theme toggle */
  var themeBtn = document.getElementById('theme-toggle');
  function toggleTheme() {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    function applyTheme() {
      if (next === 'dark') root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
    }
    if (document.startViewTransition && !prefersReduced) {
      document.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
    try { localStorage.setItem('mjc-theme', next); } catch (e) {}
    showToast(next === 'dark' ? '已切换：深空星舰暗色' : '已切换：暖宣纸浅色');
  }
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  /* 2. Live Shanghai clock & Scroll progress */
  var clockEl = document.getElementById('live-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      var fmt = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      clockEl.textContent = fmt.format(new Date()) + ' CST';
    } catch (e) {
      clockEl.textContent = 'SHANGHAI CST';
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  var scrollBar = document.getElementById('scroll-progress');
  var hero = document.querySelector('.hero');
  var scrollTicking = false;
  function updateScrollBar() {
    var doc = document.documentElement;
    var total = doc.scrollHeight - doc.clientHeight;
    var pct = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
    if (scrollBar) scrollBar.style.transform = 'scaleX(' + (pct / 100).toFixed(4) + ')';
    if (hero && !prefersReduced) {
      var distance = Math.max(1, hero.offsetHeight * 0.85);
      var progress = Math.max(0, Math.min(1, window.scrollY / distance));
      hero.style.setProperty('--hero-progress', progress.toFixed(4));
    }
  }
  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      updateScrollBar();
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  updateScrollBar();

  /* 3. Typing Role Ticker */
  var roleEl = document.getElementById('role-typed');
  var roles = [
    '数字人文在读博士',
    '中文系毕业的 IT 工程师',
    '非典型文科生',
    '人类观察员',
    '生活探险家',
    '不务正业青年委员会委员'
  ];
  if (roleEl && !prefersReduced) {
    var rIdx = 0;
    var cIdx = roles[0].length;
    var deleting = true;
    function typeStep() {
      var word = roles[rIdx];
      if (!deleting) {
        cIdx++;
        roleEl.textContent = word.slice(0, cIdx);
        if (cIdx >= word.length) {
          deleting = true;
          return setTimeout(typeStep, 1800);
        }
        return setTimeout(typeStep, 95);
      } else {
        cIdx--;
        roleEl.textContent = word.slice(0, cIdx);
        if (cIdx <= 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          return setTimeout(typeStep, 320);
        }
        return setTimeout(typeStep, 52);
      }
    }
    setTimeout(typeStep, 2200);
  }

  /* 4. Hero Celestial Astrolabe + Network Canvas */
  var canvas = document.getElementById('constellation-canvas');
  if (canvas && canvas.getContext && !prefersReduced) {
    var ctx = canvas.getContext('2d');
    var nodes = [];
    var pointer = { x: -999, y: -999 };
    var w = 0, h = 0, angle = 0;
    var canvasVisible = true;
    var canvasFrame = null;

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, rect.width);
      h = Math.max(360, rect.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seedNodes() {
      var count = w < 640 ? 24 : 46;
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.9 + 0.9,
          seal: i % 6 === 0
        });
      }
    }

    function drawFrame() {
      if (!canvasVisible || document.hidden) {
        canvasFrame = null;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      var isDark = root.getAttribute('data-theme') === 'dark';
      var lineRgb = isDark ? '102,201,184' : '27,77,69';
      var sealCol = isDark ? 'rgba(224,122,105,0.62)' : 'rgba(166,61,47,0.36)';
      var dotCol = isDark ? 'rgba(102,201,184,0.5)' : 'rgba(27,77,69,0.28)';

      // Subtle rotating astrolabe rings (浑天仪) centered on right-ish hero
      var acx = w * 0.72;
      var acy = h * 0.5;
      angle += 0.0014;
      ctx.save();
      ctx.translate(acx, acy);
      ctx.rotate(angle);
      ctx.strokeStyle = 'rgba(' + lineRgb + ',' + (isDark ? '0.11' : '0.075') + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.48, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-angle * 1.7);
      ctx.setLineDash([12, 16]);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(w, h) * 0.58, Math.min(w, h) * 0.24, 0.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Network particles
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x;
          var dy = n.y - m.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            var a = (1 - dist / 140) * (isDark ? 0.2 : 0.14);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = 'rgba(' + lineRgb + ',' + a.toFixed(3) + ')';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        if (pointer.x > 0) {
          var pdx = n.x - pointer.x;
          var pdy = n.y - pointer.y;
          var pd = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pd < 165) {
            var pa = (1 - pd / 165) * 0.3;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = 'rgba(' + lineRgb + ',' + pa.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.seal ? sealCol : dotCol;
        ctx.fill();
      }
      canvasFrame = requestAnimationFrame(drawFrame);
    }

    function startCanvas() {
      if (canvasFrame === null && canvasVisible && !document.hidden) {
        canvasFrame = requestAnimationFrame(drawFrame);
      }
    }
    function stopCanvas() {
      if (canvasFrame !== null) cancelAnimationFrame(canvasFrame);
      canvasFrame = null;
    }

    resizeCanvas();
    seedNodes();
    startCanvas();

    if ('IntersectionObserver' in window) {
      var canvasIo = new IntersectionObserver(function (entries) {
        canvasVisible = entries[0].isIntersecting;
        if (canvasVisible) startCanvas(); else stopCanvas();
      }, { threshold: 0.01 });
      canvasIo.observe(canvas.parentElement);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopCanvas(); else startCanvas();
    });

    window.addEventListener('resize', function () { resizeCanvas(); seedNodes(); });
    canvas.parentElement.addEventListener('mousemove', function (e) {
      var rect = canvas.parentElement.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener('mouseleave', function () {
      pointer.x = -999; pointer.y = -999;
    });
  }

  /* 5. Spotlight cursor tracking & Hero 3D Tilt */
  document.querySelectorAll('.spotlight-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  var tiltCard = document.getElementById('hero-tilt-card');
  if (tiltCard && !prefersReduced && window.innerWidth > 900) {
    tiltCard.addEventListener('mousemove', function (e) {
      var r = tiltCard.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      var rx = (0.5 - py) * 7;
      var ry = (px - 0.5) * 9;
      tiltCard.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      tiltCard.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      tiltCard.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    tiltCard.addEventListener('mouseleave', function () {
      tiltCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  }

  /* 6. Three-Body Starship: pointer parallax + Forward Four */
  var starshipScene = hero;
  var warpBtn = document.getElementById('warp-btn');
  var warpLabel = warpBtn.querySelector('strong');
  var flightWindow = document.querySelector('.flight-window');
  var warpStatus = document.getElementById('warp-status');
  // Keep one control and its keyboard focus order across layouts.
  var compactFlight = window.matchMedia('(max-width: 900px)');
  function positionWarp() {
    document.querySelector(compactFlight.matches ? '.hero-cta' : '.starship-console').appendChild(warpBtn);
  }
  positionWarp();
  compactFlight.addEventListener('change', positionWarp);
  var warpTimer = null;
  var shipFrame = null;
  var shipPointer = { x: 0, y: 0 };

  function resetWarp() {
    if (hero) hero.classList.remove('is-warp');
    if (warpBtn) {
      warpLabel.textContent = '前进四';
      warpBtn.disabled = false;
      warpBtn.removeAttribute('aria-busy');
    }
    if (warpStatus) warpStatus.textContent = '聚变推进器待机 · 航向已锁定';
    warpTimer = null;
  }

  function engageWarp() {
    if (!warpBtn || warpBtn.disabled) return;
    clearTimeout(warpTimer);
    var bounds = flightWindow.getBoundingClientRect();
    if (bounds.bottom > window.innerHeight - 16 || bounds.top < 66) {
      flightWindow.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    warpLabel.textContent = '推进中';
    warpBtn.disabled = true;
    warpBtn.setAttribute('aria-busy', 'true');
    if (hero && !prefersReduced) hero.classList.add('is-warp');
    if (warpStatus) {
      warpStatus.textContent = prefersReduced
        ? '前进四指令已确认 · 全功率推进（已减少动态效果）'
        : '前进四 · 聚变推进器全功率运行';
    }
    warpTimer = setTimeout(resetWarp, 1600);
  }

  if (warpBtn) warpBtn.addEventListener('click', engageWarp);

  if (hero && starshipScene && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (event) {
      if (window.innerWidth < 1025 || shipFrame !== null) return;
      var rect = hero.getBoundingClientRect();
      shipPointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 24;
      shipPointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 16;
      shipFrame = requestAnimationFrame(function () {
        starshipScene.style.setProperty('--ship-x', shipPointer.x.toFixed(2) + 'px');
        starshipScene.style.setProperty('--ship-y', shipPointer.y.toFixed(2) + 'px');
        shipFrame = null;
      });
    });
    hero.addEventListener('pointerleave', function () {
      starshipScene.style.setProperty('--ship-x', '0px');
      starshipScene.style.setProperty('--ship-y', '0px');
    });
  }

  /* 7. Animated counters */
  document.querySelectorAll('.counter').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-target') || '0');
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (prefersReduced) { el.textContent = target.toFixed(decimals) + suffix; return; }
    var start = target > 100 ? target - 60 : 0;
    var dur = 950;
    var t0 = performance.now();
    function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = start + (target - start) * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  /* 7. Interactive Radar Chart with 3 modes */
  var radarSvg = document.getElementById('radar-svg');
  var radarTitle = document.getElementById('radar-detail-title');
  var radarDesc = document.getElementById('radar-detail-desc');

  var radarDims = [
    { label: '文学与文本', all: 0.92, humanities: 0.96, digital: 0.72, desc: '中文系出身，训练集涵盖古代/现代汉语与中国文学史，擅长文案收集与批评。' },
    { label: '数字与工程', all: 0.85, humanities: 0.58, digital: 0.96, desc: '曾任 IT 工程师，参与大数据文本分析与银行金融风控引擎，训练集含 Python。' },
    { label: '结构与管理', all: 0.84, humanities: 0.72, digital: 0.90, desc: '掌握 PMBOK 方法论，核心程序包括目标定义与管理、问题记录与跟踪。' },
    { label: '观察与思辨', all: 0.90, humanities: 0.94, digital: 0.78, desc: '主要输入为私人观察、主要输出为个人思考；关注数字人文与商业案例分析。' },
    { label: '异步协作', all: 0.88, humanities: 0.76, digital: 0.92, desc: '强文字、弱语音，先线上后线下；偏好文档沟通，一般 2h / 重要 24h 响应。' },
    { label: '松弛感', all: 0.50, humanities: 0.56, digital: 0.45, desc: '文档明确标注初始设置值 50%：严肃或没笑只是在安静观察和思考。' }
  ];

  var radarMode = 'all';
  if (radarSvg) {
    var rcx = 180, rcy = 158, maxR = 104, rN = radarDims.length;
    function rPolar(a, rad) { return [rcx + Math.cos(a) * rad, rcy + Math.sin(a) * rad]; }
    function rPolyPts(fn) {
      return radarDims.map(function (d, i) {
        var a = -Math.PI / 2 + (i * Math.PI * 2) / rN;
        var p = rPolar(a, maxR * fn(d));
        return p[0].toFixed(1) + ',' + p[1].toFixed(1);
      }).join(' ');
    }

    [0.25, 0.5, 0.75, 1].forEach(function (r) {
      radarSvg.appendChild(svgEl('polygon', { points: rPolyPts(function () { return r; }), class: 'radar-ring' }));
    });
    radarDims.forEach(function (_, i) {
      var a = -Math.PI / 2 + (i * Math.PI * 2) / rN;
      var p = rPolar(a, maxR);
      radarSvg.appendChild(svgEl('line', { x1: rcx, y1: rcy, x2: p[0], y2: p[1], class: 'radar-axis' }));
    });

    radarSvg.appendChild(svgEl('polygon', { points: rPolyPts(function () { return 0.68; }), class: 'radar-area-secondary' }));
    var mainPoly = svgEl('polygon', { points: rPolyPts(function (d) { return d.all; }), class: 'radar-area' });
    radarSvg.appendChild(mainPoly);

    var dotEls = [], labelEls = [];
    function selectRadar(idx) {
      var d = radarDims[idx];
      dotEls.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
      labelEls.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
      if (radarTitle && radarDesc) {
        var labelMode = radarMode === 'all' ? '综合图谱' : (radarMode === 'humanities' ? '人文视角' : '数字视角');
        radarTitle.textContent = d.label + ' · ' + labelMode;
        radarDesc.textContent = d.desc;
      }
    }

    radarDims.forEach(function (d, i) {
      var a = -Math.PI / 2 + (i * Math.PI * 2) / rN;
      var p = rPolar(a, maxR * d.all);
      var lp = rPolar(a, maxR + 28);
      var anchor = Math.cos(a) > 0.25 ? 'start' : (Math.cos(a) < -0.25 ? 'end' : 'middle');

      var label = svgEl('text', { x: lp[0].toFixed(1), y: (lp[1] + 4).toFixed(1), 'text-anchor': anchor, class: 'radar-label' });
      label.textContent = d.label;
      var dot = svgEl('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5.2, class: 'radar-dot', tabindex: '0', role: 'button', 'aria-label': d.label });

      [label, dot].forEach(function (node) {
        node.addEventListener('mouseenter', function () { selectRadar(i); });
        node.addEventListener('click', function () { selectRadar(i); });
      });
      onKeyboardActivate(dot, function () { selectRadar(i); });

      radarSvg.appendChild(label);
      radarSvg.appendChild(dot);
      labelEls.push(label);
      dotEls.push(dot);
    });

    function setRadarMode(mode) {
      radarMode = mode;
      mainPoly.setAttribute('points', rPolyPts(function (d) { return d[mode]; }));
      radarDims.forEach(function (d, i) {
        var a = -Math.PI / 2 + (i * Math.PI * 2) / rN;
        var p = rPolar(a, maxR * d[mode]);
        dotEls[i].setAttribute('cx', p[0].toFixed(1));
        dotEls[i].setAttribute('cy', p[1].toFixed(1));
      });
      var modeLabel = mode === 'all' ? '综合' : (mode === 'humanities' ? '人文' : '数字');
      document.querySelectorAll('[data-radar-mode]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-radar-mode') === mode);
      });
      if (radarTitle) radarTitle.textContent = '已切换至：' + modeLabel + '视角';
    }

    document.querySelectorAll('[data-radar-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { setRadarMode(btn.getAttribute('data-radar-mode')); });
    });

    selectRadar(0);
  }

  /* 8. Interactive Spatial Route Map + Auto-Cruise Playback */
  var routeOrder = ['anqing', 'wannan', 'lingnan', 'jiangnan', 'shanghai', 'nanjing'];
  var routeStops = {
    anqing: { name: '安庆 · 长大', badge: 'ORIGIN', desc: '长江北岸的成长之地，人文底色与早期记忆的起点。' },
    wannan: { name: '皖南 · 求学', badge: 'STUDY', desc: '山水之间求学问，沉淀了对汉语、文学史与传统人文的亲近。' },
    lingnan: { name: '岭南 · 壮游', badge: 'VOYAGE', desc: '南下壮游，视野向外舒展，在更开放的地域与商业语境中积累观察。' },
    jiangnan: { name: '江南 · 活跃', badge: 'ACTIVE', desc: '长期活跃于江南一带，串联起工程实践、人文社群与跨界交流。' },
    shanghai: { name: '上海 · 现常驻', badge: 'SERVICE ZONE', desc: '当前常驻坐标，主要服务区覆盖长三角。数字人文在读博士阶段，持续在这里观察与思考。' },
    nanjing: { name: '南京 · 网络归属地', badge: 'NETWORK IP', desc: '原说明书「系统信息」中标注的网络归属地，与长三角生活圈紧密相连。' }
  };

  var mapNodes = Array.prototype.slice.call(document.querySelectorAll('.map-node'));
  var mapPills = Array.prototype.slice.call(document.querySelectorAll('.route-pill'));
  var stopName = document.getElementById('route-stop-name');
  var stopBadge = document.getElementById('route-stop-badge');
  var stopDesc = document.getElementById('route-stop-desc');
  var playBtn = document.getElementById('route-play-btn');
  var cruiseTimer = null;
  var cruiseIdx = 4;

  function activateStop(key) {
    var info = routeStops[key];
    if (!info) return;
    cruiseIdx = routeOrder.indexOf(key);
    mapNodes.forEach(function (n) { n.classList.toggle('is-active', n.getAttribute('data-stop') === key); });
    mapPills.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-stop') === key); });
    if (stopName) stopName.textContent = info.name;
    if (stopBadge) stopBadge.textContent = info.badge;
    if (stopDesc) stopDesc.textContent = info.desc;
  }

  mapNodes.forEach(function (n) {
    var key = n.getAttribute('data-stop');
    n.addEventListener('click', function () { activateStop(key); });
    onKeyboardActivate(n, function () { activateStop(key); });
  });
  mapPills.forEach(function (p) {
    p.addEventListener('click', function () { activateStop(p.getAttribute('data-stop')); });
  });

  if (playBtn) {
    playBtn.addEventListener('click', function () {
      if (cruiseTimer) {
        clearInterval(cruiseTimer);
        cruiseTimer = null;
        playBtn.classList.remove('is-playing');
        playBtn.querySelector('span').textContent = '巡航播放';
      } else {
        playBtn.classList.add('is-playing');
        playBtn.querySelector('span').textContent = '停止巡航';
        cruiseIdx = (cruiseIdx + 1) % routeOrder.length;
        activateStop(routeOrder[cruiseIdx]);
        cruiseTimer = setInterval(function () {
          cruiseIdx = (cruiseIdx + 1) % routeOrder.length;
          activateStop(routeOrder[cruiseIdx]);
        }, 2100);
      }
    });
  }

  /* 9. Animated Knowledge Architecture Graph (SVG + Pulses + Pin) */
  var kgSvg = document.getElementById('kg-svg');
  var kgTag = document.getElementById('kg-ins-tag');
  var kgTitle = document.getElementById('kg-ins-title');
  var kgDesc = document.getElementById('kg-ins-desc');

  if (kgSvg) {
    var kgNodes = [
      { id: 't1', col: 0, x: 40, y: 44, w: 196, h: 42, title: '古代 / 现代汉语', sub: 'CORPUS · LINGUISTICS', detail: '底层语言语料训练集，支撑精准文本细读、文言/现代汉语转换与表达敏感度。' },
      { id: 't2', col: 0, x: 40, y: 102, w: 196, h: 42, title: '中国文学史', sub: 'CORPUS · LITERATURE', detail: '提供宏大的历史语境与审美坐标系，让数据分析始终保有文学与人文的温度。' },
      { id: 't3', col: 0, x: 40, y: 160, w: 196, h: 42, title: 'PMBOK', sub: 'METHOD · MANAGEMENT', detail: '来自 IT 项目管理实践的体系化方法，用于清晰定义目标、范围与推进节奏。' },
      { id: 't4', col: 0, x: 40, y: 218, w: 196, h: 42, title: 'Python', sub: 'STACK · COMPUTING', detail: '连接人文问题与计算实验的核心工具栈，服务于文本分析与知识库构建。' },
      { id: 'p1', col: 1, x: 342, y: 44, w: 204, h: 42, title: '文案收集与批评', sub: 'MODULE · CRITIQUE', detail: '常驻高频模块：收集有意思的文本与商业文案，拆解修辞、结构与背后逻辑。' },
      { id: 'p2', col: 1, x: 342, y: 102, w: 204, h: 42, title: '优势观察与分析', sub: 'MODULE · OBSERVATION', detail: '以「人类观察员」视角识别人与系统中的长板，把观察沉淀为可复用洞察。' },
      { id: 'p3', col: 1, x: 342, y: 160, w: 204, h: 42, title: '目标定义与管理', sub: 'MODULE · STRATEGY', detail: '把模糊想法翻译为清晰目标、里程碑与可执行的下一步行动。' },
      { id: 'p4', col: 1, x: 342, y: 218, w: 204, h: 42, title: '问题记录与跟踪', sub: 'MODULE · ENGINEERING', detail: '沿袭工程习惯，重要问题文档化、可追溯，避免重复踩坑。' },
      { id: 'o1', col: 2, x: 652, y: 76, w: 188, h: 46, title: '私人观察（输入）', sub: 'INPUT · FIELD NOTES', detail: '系统主要输入：来自日常、学术田野、城市漫游与商业案例的私人观察。' },
      { id: 'o2', col: 2, x: 652, y: 164, w: 188, h: 46, title: '个人思考（输出）', sub: 'OUTPUT · ESSAYS & DH', detail: '系统主要输出：公众号「守护者三号」文章、数字人文研究与结构化文档。' }
    ];

    var kgEdges = [
      ['t1', 'p1'], ['t2', 'p1'], ['t2', 'p2'],
      ['t3', 'p3'], ['t3', 'p4'], ['t4', 'p2'], ['t4', 'p4'],
      ['p1', 'o2'], ['p2', 'o2'], ['p3', 'o2'], ['p4', 'o2'],
      ['o1', 'p1'], ['o1', 'p2']
    ];

    var nodeMap = {};
    kgNodes.forEach(function (n) { nodeMap[n.id] = n; });

    [
      { x: 138, text: '关键训练集 / TRAINING' },
      { x: 444, text: '主要程序 / MODULES' },
      { x: 746, text: '流向 / I/O' }
    ].forEach(function (h) {
      var t = svgEl('text', { x: h.x, y: 22, 'text-anchor': 'middle', class: 'kg-col-title' });
      t.textContent = h.text;
      kgSvg.appendChild(t);
    });

    var edgeEls = [], pulseEls = [], pinnedId = null;

    kgEdges.forEach(function (pair, idx) {
      var a = nodeMap[pair[0]], b = nodeMap[pair[1]];
      var fromLeft = a.x < b.x;
      var x1 = fromLeft ? a.x + a.w : a.x;
      var y1 = a.y + a.h / 2;
      var x2 = fromLeft ? b.x : b.x + b.w;
      var y2 = b.y + b.h / 2;
      var mid = (x1 + x2) / 2;
      var d = 'M ' + x1 + ' ' + y1 + ' C ' + mid + ' ' + y1 + ', ' + mid + ' ' + y2 + ', ' + x2 + ' ' + y2;

      var path = svgEl('path', { d: d, class: 'kg-edge' });
      path._pair = pair;
      kgSvg.appendChild(path);
      edgeEls.push(path);

      if (!prefersReduced) {
        var pulse = svgEl('circle', { r: 2.6, class: 'kg-pulse' });
        var motion = svgEl('animateMotion', {
          dur: (2.8 + (idx % 4) * 0.55).toFixed(2) + 's',
          begin: (idx * 0.28).toFixed(2) + 's',
          repeatCount: 'indefinite',
          path: d
        });
        pulse.appendChild(motion);
        pulse._pair = pair;
        kgSvg.appendChild(pulse);
        pulseEls.push(pulse);
      }
    });

    var nodeEls = [];
    function applyKgHighlight(id) {
      if (!id) {
        edgeEls.forEach(function (e) { e.classList.remove('is-highlight', 'is-dim'); });
        pulseEls.forEach(function (p) { p.classList.remove('is-dim'); });
        nodeEls.forEach(function (ne) { ne.classList.remove('is-highlight', 'is-dim', 'is-pinned'); });
        return;
      }
      var connected = {};
      connected[id] = true;
      edgeEls.forEach(function (e) {
        var hit = e._pair[0] === id || e._pair[1] === id;
        e.classList.toggle('is-highlight', hit);
        e.classList.toggle('is-dim', !hit);
        if (hit) { connected[e._pair[0]] = true; connected[e._pair[1]] = true; }
      });
      pulseEls.forEach(function (p) {
        var hit = p._pair[0] === id || p._pair[1] === id;
        p.classList.toggle('is-dim', !hit);
      });
      nodeEls.forEach(function (ne) {
        ne.classList.toggle('is-highlight', ne._id === id);
        ne.classList.toggle('is-pinned', ne._id === pinnedId);
        ne.classList.toggle('is-dim', !connected[ne._id]);
      });
      var info = nodeMap[id];
      if (info && kgTag && kgTitle && kgDesc) {
        kgTag.textContent = info.sub;
        kgTitle.textContent = info.title;
        kgDesc.textContent = info.detail;
      }
    }

    kgNodes.forEach(function (n) {
      var cls = 'kg-node' + (n.col === 1 ? ' kg-node-core' : (n.col === 2 ? ' kg-node-out' : ''));
      var g = svgEl('g', { class: cls, tabindex: '0', role: 'button', 'aria-label': n.title });
      g.appendChild(svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 9, class: 'kg-rect' }));
      var t = svgEl('text', { x: n.x + 14, y: n.y + 20, class: 'kg-text' });
      t.textContent = n.title;
      var s = svgEl('text', { x: n.x + 14, y: n.y + 34, class: 'kg-sub' });
      s.textContent = n.sub;
      g.appendChild(t); g.appendChild(s);
      g._id = n.id;

      g.addEventListener('mouseenter', function () { applyKgHighlight(n.id); });
      g.addEventListener('mouseleave', function () { applyKgHighlight(pinnedId); });
      g.addEventListener('click', function () {
        pinnedId = pinnedId === n.id ? null : n.id;
        applyKgHighlight(pinnedId);
      });
      onKeyboardActivate(g, function () {
        pinnedId = pinnedId === n.id ? null : n.id;
        applyKgHighlight(pinnedId);
      });

      kgSvg.appendChild(g);
      nodeEls.push(g);
    });
  }

  /* 10. Interactive Asurada Terminal Console */
  var termOut = document.getElementById('terminal-output');
  var termForm = document.getElementById('terminal-form');
  var termInput = document.getElementById('terminal-input');
  var cmdHistory = [];
  var histPtr = -1;

  var termCommands = {
    help: function () {
      return [
        { cls: 'term-line-sys', text: '可用指令：' },
        { cls: 'term-line-ok', text: '  whoami    — 牧江川的身份快照与名字由来' },
        { cls: 'term-line-ok', text: '  research  — 数字人文方向与核心训练集' },
        { cls: 'term-line-ok', text: '  timeline  — 时空轨迹（安庆 → 上海）' },
        { cls: 'term-line-ok', text: '  status    — 有课节律、响应 SLA 与松弛感' },
        { cls: 'term-line-ok', text: '  api       — 沟通协议与 3 回合升级规则' },
        { cls: 'term-line-ok', text: '  whitelist — 白名单 / 黑名单用户规则' },
        { cls: 'term-line-ok', text: '  tea       — 触发约喝茶 / 1V1 交流彩蛋' },
        { cls: 'term-line-ok', text: '  motto     — 输出系统座右铭' },
        { cls: 'term-line-ok', text: '  clear     — 清空终端记录' }
      ];
    },
    whoami: function () {
      return [
        { cls: 'term-line-ok', text: '牧江川 (Guardian-III / v4.0) · INTJ' },
        { cls: 'term-line-ok', text: '中文系毕业的 IT 工程师 → 数字人文在读博士。' },
        { cls: 'term-line-sys', text: '注：微信名仿照导演赖声川（仄平平声调）所造。' }
      ];
    },
    research: function () {
      return [
        { cls: 'term-line-ok', text: '核心追求：人文性与数字化的融合与和谐。' },
        { cls: 'term-line-ok', text: '关键训练集：古代/现代汉语 · 中国文学史 · PMBOK · Python' },
        { cls: 'term-line-ok', text: '常驻兴趣：数字人文 · 商业案例分析 · 技术 vs 人文' }
      ];
    },
    timeline: function () {
      return [
        { cls: 'term-line-ok', text: '安庆（长大） → 皖南（求学） → 岭南（壮游） → 江南（活跃） → 上海（现常驻）' },
        { cls: 'term-line-sys', text: '网络归属地：南京 | 主要服务区：长三角' }
      ];
    },
    status: function () {
      return [
        { cls: 'term-line-ok', text: '系统状态：ONLINE · 松弛感初始值：50%' },
        { cls: 'term-line-ok', text: '常规日程：周一 / 周三 / 周五有课 · 8:00 起 · 午间在校' },
        { cls: 'term-line-sys', text: '提示：没笑或看起来严肃时，只是在安静观察和思考。' }
      ];
    },
    api: function () {
      return [
        { cls: 'term-line-ok', text: '交互协议：强文字、弱语音 · 先线上、后线下 · 异步优先' },
        { cls: 'term-line-ok', text: '默认 SLA：一般事项 ≤2h | 重要事项 ≤24h' },
        { cls: 'term-line-accent', text: '升级规则：紧急问题若 3 个回合文字沟通无结论，建议直接语音/电话。' },
        { cls: 'term-line-sys', text: '微信添加备注：「说明书」' }
      ];
    },
    whitelist: function () {
      return [
        { cls: 'term-line-ok', text: '[+] 白名单：思想透明、心态开放；言行一致、说到做到' },
        { cls: 'term-line-accent', text: '[-] 黑名单：言而无信；固守偏见；只利己不利人' }
      ];
    },
    tea: function () {
      return [
        { cls: 'term-line-accent', text: '☕ 检测到「约喝茶 / 1V1」请求！' },
        { cls: 'term-line-ok', text: '建议携带：一个有意思的问题 + 提前告知时间与地点（空调请尽量给力）。' },
        { cls: 'term-line-sys', text: '最佳窗口：周二 / 周四或周末空闲时段。' }
      ];
    },
    motto: function () {
      return [
        { cls: 'term-line-accent', text: '「愿识乾坤大，也怜草木青。」' },
        { cls: 'term-line-sys', text: '—— 守护者三号：游弋在孤独星球的科考船，流浪在浩瀚宇宙的飞行器。' }
      ];
    }
  };

  function appendLine(text, cls) {
    if (!termOut) return;
    var div = document.createElement('div');
    div.className = 'term-line ' + (cls || 'term-line-ok');
    div.textContent = text;
    termOut.appendChild(div);
    termOut.scrollTop = termOut.scrollHeight;
  }

  function runTerminalCmd(raw) {
    var cmd = (raw || '').trim().toLowerCase();
    if (!cmd) return;
    cmdHistory.unshift(cmd);
    histPtr = -1;
    appendLine('visitor@shanghai:~$ ' + cmd, 'term-line-cmd');
    if (cmd === 'clear') {
      termOut.innerHTML = '';
      appendLine('终端已清空。输入 help 查看可用指令。', 'term-line-sys');
      return;
    }
    var fn = termCommands[cmd];
    if (!fn) {
      appendLine('未知指令: "' + cmd + '" — 输入 help 查看支持的命令。', 'term-line-accent');
      return;
    }
    fn().forEach(function (line, i) {
      setTimeout(function () { appendLine(line.text, line.cls); }, i * 65);
    });
  }

  if (termOut) {
    appendLine('GUARDIAN-III OS v4.0 booted successfully.', 'term-line-sys');
    appendLine('欢迎登上「守护者三号」科考船控制台。点击上方按钮或输入 help 开始对话。', 'term-line-ok');
  }
  document.querySelectorAll('.term-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      runTerminalCmd(chip.getAttribute('data-cmd'));
    });
  });
  if (termForm && termInput) {
    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runTerminalCmd(termInput.value);
      termInput.value = '';
    });
    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && cmdHistory.length) {
        e.preventDefault();
        histPtr = Math.min(cmdHistory.length - 1, histPtr + 1);
        termInput.value = cmdHistory[histPtr];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        histPtr = Math.max(-1, histPtr - 1);
        termInput.value = histPtr >= 0 ? cmdHistory[histPtr] : '';
      }
    });
  }

  /* 11. Manual Tabs */
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
  var tabPanels = Array.prototype.slice.call(document.querySelectorAll('.tab-panel'));
  function activateTab(btn) {
    var targetId = btn.getAttribute('aria-controls');
    tabButtons.forEach(function (b) {
      var active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    tabPanels.forEach(function (p) {
      var match = p.id === targetId;
      p.classList.toggle('is-active', match);
      p.hidden = !match;
    });
  }
  tabButtons.forEach(function (btn, idx) {
    btn.addEventListener('click', function () { activateTab(btn); });
    btn.addEventListener('keydown', function (e) {
      var nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
      if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
      if (nextIdx >= 0) {
        e.preventDefault();
        tabButtons[nextIdx].focus();
        activateTab(tabButtons[nextIdx]);
      }
    });
  });

  /* 12. Interactive Straight-Ball Brief Builder */
  var briefState = {
    topic: '数字人文交流',
    urgency: '一般（2h内异步回复即可）',
    slot: '周二或周四（避开有课日）',
    goal: '',
    hasDoc: true
  };
  var briefOutput = document.getElementById('brief-output');
  var briefGoal = document.getElementById('brief-goal');
  var briefDoc = document.getElementById('brief-doc');
  var compatScore = document.getElementById('compat-score');
  var compatFill = document.getElementById('compat-fill');
  var copyBriefBtn = document.getElementById('copy-brief-btn');

  function renderBrief() {
    if (!briefOutput) return;
    var goalLine = briefState.goal.trim() || '想就这个方向向你请教/探讨几个具体问题';
    var docLine = briefState.hasDoc ? '• 预读材料：已准备好简短文档或文字背景' : '• 预读材料：稍后先用文字补发背景';
    briefOutput.textContent =
      '牧江川你好（来自「说明书」主页）：\n' +
      '• 主题：' + briefState.topic + '\n' +
      '• 目标：' + goalLine + '\n' +
      '• 期望时间：' + briefState.slot + '\n' +
      '• 优先级：' + briefState.urgency + '\n' +
      docLine;

    var score = 75;
    if (briefState.hasDoc) score += 15;
    if (briefState.goal.trim().length > 4) score += 5;
    if (briefState.slot.indexOf('避开') >= 0 || briefState.slot.indexOf('异步') >= 0) score += 3;
    score = Math.min(99, score);
    if (compatScore) compatScore.textContent = score + '%';
    if (compatFill) compatFill.style.width = score + '%';
  }

  document.querySelectorAll('.seg-row').forEach(function (row) {
    var field = row.getAttribute('data-field');
    row.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        row.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        briefState[field] = btn.getAttribute('data-val');
        renderBrief();
      });
    });
  });
  if (briefGoal) briefGoal.addEventListener('input', function () { briefState.goal = briefGoal.value; renderBrief(); });
  if (briefDoc) briefDoc.addEventListener('change', function () { briefState.hasDoc = briefDoc.checked; renderBrief(); });
  if (copyBriefBtn) {
    copyBriefBtn.addEventListener('click', function () {
      copyText(briefOutput.textContent).then(function () { showToast('已复制直球消息模板'); });
    });
  }
  renderBrief();

  /* 13. Generic Copy buttons */
  document.querySelectorAll('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var val = el.getAttribute('data-copy') || '';
      copyText(val).then(function () { showToast('已复制：' + val); });
    });
  });

  /* 14. Command Palette (⌘K / Ctrl+K) */
  var cmdBackdrop = document.getElementById('cmd-backdrop');
  var cmdInput = document.getElementById('cmd-input');
  var cmdList = document.getElementById('cmd-list');
  var cmdActions = [
    { label: '跳转到：时空经纬图', hint: 'Section 01', run: function () { location.hash = '#identity'; } },
    { label: '跳转到：知识架构图谱', hint: 'Section 02', run: function () { location.hash = '#system'; } },
    { label: '跳转到：阿斯拉达交互终端', hint: 'Section 03', run: function () { location.hash = '#terminal'; } },
    { label: '跳转到：直球消息生成器', hint: 'Section 04', run: function () { location.hash = '#manual'; activateTab(document.getElementById('tab-builder')); } },
    { label: '跳转到：公众号与微信二维码', hint: 'Section 05', run: function () { location.hash = '#connect'; } },
    { label: '启动「前进四」星舰推进', hint: 'Forward Four', run: function () { location.hash = '#top'; engageWarp(); } },
    { label: '切换明暗主题（宣纸 / 星舰）', hint: 'Theme', run: toggleTheme },
    { label: '复制加微信备注：「说明书」', hint: 'Copy', run: function () { copyText('说明书').then(function () { showToast('已复制：说明书'); }); } },
    { label: '复制公众号名：「守护者三号」', hint: 'Copy', run: function () { copyText('守护者三号').then(function () { showToast('已复制：守护者三号'); }); } },
    { label: '播放空间航线巡航', hint: 'Action', run: function () { location.hash = '#identity'; if (playBtn && !cruiseTimer) playBtn.click(); } }
  ];

  var cmdFiltered = [];
  var cmdSelected = 0;
  var cmdReturnFocus = null;

  function selectCmd(index) {
    if (!cmdFiltered.length || !cmdList) return;
    cmdSelected = (index + cmdFiltered.length) % cmdFiltered.length;
    var items = cmdList.querySelectorAll('.cmd-item');
    items.forEach(function (item, i) {
      var selected = i === cmdSelected;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    var active = items[cmdSelected];
    if (active) {
      if (cmdInput) cmdInput.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({ block: 'nearest' });
    }
  }

  function runCmdAction(index) {
    var action = cmdFiltered[index];
    if (!action) return;
    closeCmd();
    action.run();
  }

  function renderCmdList(query) {
    if (!cmdList) return;
    var q = (query || '').trim().toLowerCase();
    cmdFiltered = cmdActions.filter(function (a) {
      return !q || a.label.toLowerCase().indexOf(q) >= 0 || a.hint.toLowerCase().indexOf(q) >= 0;
    });
    cmdList.innerHTML = '';
    if (!cmdFiltered.length) {
      var empty = document.createElement('li');
      empty.className = 'cmd-empty';
      empty.textContent = '没有匹配指令，试试“图谱”“主题”或“复制”。';
      cmdList.appendChild(empty);
      if (cmdInput) cmdInput.removeAttribute('aria-activedescendant');
      return;
    }
    cmdFiltered.forEach(function (a, index) {
      var li = document.createElement('li');
      li.className = 'cmd-item';
      li.id = 'cmd-option-' + index;
      li.setAttribute('role', 'option');
      li.innerHTML = '<span>' + a.label + '</span><small>' + a.hint + '</small>';
      li.addEventListener('click', function () { runCmdAction(index); });
      li.addEventListener('mouseenter', function () { selectCmd(index); });
      cmdList.appendChild(li);
    });
    selectCmd(0);
  }

  function openCmd() {
    if (!cmdBackdrop) return;
    cmdReturnFocus = document.activeElement;
    cmdBackdrop.hidden = false;
    if (cmdInput) {
      cmdInput.value = '';
      cmdInput.setAttribute('aria-expanded', 'true');
      cmdInput.focus();
    }
    renderCmdList('');
  }
  function closeCmd() {
    if (!cmdBackdrop || cmdBackdrop.hidden) return;
    cmdBackdrop.hidden = true;
    if (cmdInput) cmdInput.setAttribute('aria-expanded', 'false');
    if (cmdReturnFocus && typeof cmdReturnFocus.focus === 'function') cmdReturnFocus.focus();
  }

  var cmdOpenBtn = document.getElementById('cmd-open-btn');
  var footerCmdBtn = document.getElementById('footer-cmd-btn');
  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmd);
  if (footerCmdBtn) footerCmdBtn.addEventListener('click', openCmd);
  if (cmdInput) {
    cmdInput.setAttribute('role', 'combobox');
    cmdInput.setAttribute('aria-autocomplete', 'list');
    cmdInput.setAttribute('aria-controls', 'cmd-list');
    cmdInput.setAttribute('aria-expanded', 'false');
    cmdInput.addEventListener('input', function () { renderCmdList(cmdInput.value); });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        selectCmd(cmdSelected + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runCmdAction(cmdSelected);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        cmdInput.focus();
      }
    });
  }
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', function (e) { if (e.target === cmdBackdrop) closeCmd(); });
  }
  window.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop.hidden) openCmd(); else closeCmd();
    } else if (e.key === 'Escape' && cmdBackdrop && !cmdBackdrop.hidden) {
      closeCmd();
    }
  });

  /* 15. Scroll reveal & active nav highlight */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px' });
    sections.forEach(function (sec) { navIo.observe(sec); });
  }
})();
