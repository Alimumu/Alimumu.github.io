(function () {
  var root = document.documentElement;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  }

  /* 1. Theme toggle */
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('mjc-theme', next);
      } catch (e) {}
    });
  }

  /* 2. Hero Constellation / Knowledge Network Canvas */
  var canvas = document.getElementById('constellation-canvas');
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && canvas.getContext && !prefersReduced) {
    var ctx = canvas.getContext('2d');
    var nodes = [];
    var pointer = { x: -999, y: -999 };
    var w = 0;
    var h = 0;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, rect.width);
      h = Math.max(320, rect.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initNodes() {
      var count = w < 640 ? 22 : 40;
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.24,
          r: Math.random() * 1.8 + 1.1,
          accent: i % 5 === 0
        });
      }
    }

    function getColors() {
      var isDark = root.getAttribute('data-theme') === 'dark';
      return {
        dot: isDark ? 'rgba(100,193,177,0.48)' : 'rgba(27,77,69,0.28)',
        seal: isDark ? 'rgba(220,118,102,0.55)' : 'rgba(166,61,47,0.34)',
        line: isDark ? 'rgba(100,193,177,' : 'rgba(27,77,69,'
      };
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      var c = getColors();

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
          if (dist < 135) {
            var alpha = (1 - dist / 135) * 0.16;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = c.line + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        if (pointer.x > 0) {
          var pdx = n.x - pointer.x;
          var pdy = n.y - pointer.y;
          var pdist = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pdist < 150) {
            var palpha = (1 - pdist / 150) * 0.25;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = c.line + palpha.toFixed(3) + ')';
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.accent ? c.seal : c.dot;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    initNodes();
    tick();

    window.addEventListener('resize', function () {
      resize();
      initNodes();
    });
    canvas.parentElement.addEventListener('mousemove', function (e) {
      var rect = canvas.parentElement.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener('mouseleave', function () {
      pointer.x = -999;
      pointer.y = -999;
    });
  }

  /* 3. Digital Humanities Six-Dimension Radar Chart (Conceptual Profile) */
  var radarSvg = document.getElementById('radar-svg');
  var radarTitle = document.getElementById('radar-detail-title');
  var radarDesc = document.getElementById('radar-detail-desc');

  var radarData = [
    {
      label: '文学与文本',
      val: 0.92,
      ref: 0.72,
      desc: '中文系出身，关键训练集涵盖古代/现代汉语与中国文学史，擅长文案收集与批评。'
    },
    {
      label: '数字与工程',
      val: 0.85,
      ref: 0.65,
      desc: '曾任 IT 工程师，参与大数据文本分析与银行金融风控引擎，训练集含 Python。'
    },
    {
      label: '结构与管理',
      val: 0.84,
      ref: 0.68,
      desc: '掌握 PMBOK 方法论，核心运行程序包括目标定义与管理、问题记录与跟踪。'
    },
    {
      label: '观察与思辨',
      val: 0.9,
      ref: 0.7,
      desc: '主要输入为私人观察、主要输出为个人思考；关注数字人文与商业案例分析。'
    },
    {
      label: '异步协作',
      val: 0.88,
      ref: 0.66,
      desc: '强文字、弱语音，先线上后线下；偏好文档沟通，一般 2h / 重要 24h 响应。'
    },
    {
      label: '松弛感',
      val: 0.5,
      ref: 0.62,
      desc: '文档明确标注初始设置值 50%：严肃或没笑只是在安静观察和思考。'
    }
  ];

  if (radarSvg) {
    var cx = 180;
    var cy = 158;
    var maxR = 104;
    var total = radarData.length;

    function polar(angle, radius) {
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    }

    function polyPoints(ratio) {
      return radarData
        .map(function (_, i) {
          var a = -Math.PI / 2 + (i * Math.PI * 2) / total;
          var p = polar(a, maxR * ratio);
          return p[0].toFixed(1) + ',' + p[1].toFixed(1);
        })
        .join(' ');
    }

    // Rings
    [0.25, 0.5, 0.75, 1].forEach(function (r) {
      radarSvg.appendChild(svgEl('polygon', { points: polyPoints(r), class: 'radar-ring' }));
    });

    // Axes
    radarData.forEach(function (_, i) {
      var a = -Math.PI / 2 + (i * Math.PI * 2) / total;
      var p = polar(a, maxR);
      radarSvg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], class: 'radar-axis' }));
    });

    // Reference subtle polygon
    var refPts = radarData
      .map(function (d, i) {
        var a = -Math.PI / 2 + (i * Math.PI * 2) / total;
        var p = polar(a, maxR * d.ref);
        return p[0].toFixed(1) + ',' + p[1].toFixed(1);
      })
      .join(' ');
    radarSvg.appendChild(svgEl('polygon', { points: refPts, class: 'radar-area-secondary' }));

    // Main polygon
    var mainPts = radarData
      .map(function (d, i) {
        var a = -Math.PI / 2 + (i * Math.PI * 2) / total;
        var p = polar(a, maxR * d.val);
        return p[0].toFixed(1) + ',' + p[1].toFixed(1);
      })
      .join(' ');
    radarSvg.appendChild(svgEl('polygon', { points: mainPts, class: 'radar-area' }));

    var dotEls = [];
    var labelEls = [];

    function selectRadar(idx) {
      var item = radarData[idx];
      dotEls.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
      labelEls.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
      if (radarTitle && radarDesc) {
        radarTitle.textContent = item.label + ' · 说明书映射';
        radarDesc.textContent = item.desc;
      }
    }

    radarData.forEach(function (d, i) {
      var a = -Math.PI / 2 + (i * Math.PI * 2) / total;
      var p = polar(a, maxR * d.val);
      var lp = polar(a, maxR + 28);

      var anchor = 'middle';
      if (Math.cos(a) > 0.25) anchor = 'start';
      if (Math.cos(a) < -0.25) anchor = 'end';

      var label = svgEl('text', {
        x: lp[0].toFixed(1),
        y: (lp[1] + 4).toFixed(1),
        'text-anchor': anchor,
        class: 'radar-label'
      });
      label.textContent = d.label;

      var dot = svgEl('circle', {
        cx: p[0].toFixed(1),
        cy: p[1].toFixed(1),
        r: 5.2,
        class: 'radar-dot',
        tabindex: '0',
        role: 'button',
        'aria-label': d.label
      });

      [label, dot].forEach(function (node) {
        node.addEventListener('mouseenter', function () { selectRadar(i); });
        node.addEventListener('click', function () { selectRadar(i); });
        node.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectRadar(i);
          }
        });
      });

      radarSvg.appendChild(label);
      radarSvg.appendChild(dot);
      labelEls.push(label);
      dotEls.push(dot);
    });

    selectRadar(0);
  }

  /* 4. Interactive Geographic Route Map */
  var routeStops = {
    anqing: {
      name: '安庆 · 长大',
      badge: 'ORIGIN',
      desc: '长江北岸的成长之地，人文底色与早期记忆的起点。'
    },
    wannan: {
      name: '皖南 · 求学',
      badge: 'STUDY',
      desc: '山水之间求学问，沉淀了对汉语、文学史与传统人文的亲近。'
    },
    lingnan: {
      name: '岭南 · 壮游',
      badge: 'VOYAGE',
      desc: '南下壮游，视野向外舒展，在更开放的地域与商业语境中积累观察。'
    },
    jiangnan: {
      name: '江南 · 活跃',
      badge: 'ACTIVE',
      desc: '长期活跃于江南一带，串联起工程实践、人文社群与跨界交流。'
    },
    shanghai: {
      name: '上海 · 现常驻',
      badge: 'SERVICE ZONE',
      desc: '当前常驻坐标，主要服务区覆盖长三角。数字人文在读博士阶段，持续在这里观察与思考。'
    },
    nanjing: {
      name: '南京 · 网络归属地',
      badge: 'NETWORK IP',
      desc: '原说明书「系统信息」中标注的网络归属地，与长三角生活圈紧密相连。'
    }
  };

  var mapNodes = Array.prototype.slice.call(document.querySelectorAll('.map-node'));
  var mapPills = Array.prototype.slice.call(document.querySelectorAll('.route-pill'));
  var stopName = document.getElementById('route-stop-name');
  var stopBadge = document.getElementById('route-stop-badge');
  var stopDesc = document.getElementById('route-stop-desc');

  function activateStop(key) {
    var info = routeStops[key];
    if (!info) return;
    mapNodes.forEach(function (n) { n.classList.toggle('is-active', n.getAttribute('data-stop') === key); });
    mapPills.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-stop') === key); });
    if (stopName) stopName.textContent = info.name;
    if (stopBadge) stopBadge.textContent = info.badge;
    if (stopDesc) stopDesc.textContent = info.desc;
  }

  mapNodes.forEach(function (n) {
    var key = n.getAttribute('data-stop');
    n.addEventListener('click', function () { activateStop(key); });
    n.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateStop(key);
      }
    });
  });

  mapPills.forEach(function (p) {
    p.addEventListener('click', function () { activateStop(p.getAttribute('data-stop')); });
  });

  /* 5. Interactive Knowledge Architecture Graph (SVG) */
  var kgSvg = document.getElementById('kg-svg');
  if (kgSvg) {
    var kgNodes = [
      // Col 1: Training Data (x: 40)
      { id: 't1', col: 0, x: 40, y: 42, w: 196, h: 42, title: '古代 / 现代汉语', sub: 'CORPUS · LINGUISTICS' },
      { id: 't2', col: 0, x: 40, y: 100, w: 196, h: 42, title: '中国文学史', sub: 'CORPUS · LITERATURE' },
      { id: 't3', col: 0, x: 40, y: 158, w: 196, h: 42, title: 'PMBOK', sub: 'METHOD · MANAGEMENT' },
      { id: 't4', col: 0, x: 40, y: 216, w: 196, h: 42, title: 'Python', sub: 'STACK · COMPUTING' },
      // Col 2: Core Programs (x: 342)
      { id: 'p1', col: 1, x: 342, y: 42, w: 204, h: 42, title: '文案收集与批评', sub: 'MODULE · CRITIQUE' },
      { id: 'p2', col: 1, x: 342, y: 100, w: 204, h: 42, title: '优势观察与分析', sub: 'MODULE · OBSERVATION' },
      { id: 'p3', col: 1, x: 342, y: 158, w: 204, h: 42, title: '目标定义与管理', sub: 'MODULE · STRATEGY' },
      { id: 'p4', col: 1, x: 342, y: 216, w: 204, h: 42, title: '问题记录与跟踪', sub: 'MODULE · ENGINEERING' },
      // Col 3: Inputs / Outputs (x: 652)
      { id: 'o1', col: 2, x: 652, y: 74, w: 188, h: 46, title: '私人观察（输入）', sub: 'INPUT · FIELD NOTES' },
      { id: 'o2', col: 2, x: 652, y: 162, w: 188, h: 46, title: '个人思考（输出）', sub: 'OUTPUT · ESSAYS & DH' }
    ];

    var kgEdges = [
      ['t1', 'p1'], ['t2', 'p1'], ['t2', 'p2'],
      ['t3', 'p3'], ['t3', 'p4'], ['t4', 'p2'], ['t4', 'p4'],
      ['o1', 'p1'], ['o1', 'p2'], ['p1', 'o2'], ['p2', 'o2'], ['p3', 'o2'], ['p4', 'o2']
    ];

    var nodeMap = {};
    kgNodes.forEach(function (n) { nodeMap[n.id] = n; });

    // Column Headers
    [
      { x: 138, text: '关键训练集 / TRAINING' },
      { x: 444, text: '主要程序 / MODULES' },
      { x: 746, text: '流向 / I/O' }
    ].forEach(function (h) {
      var t = svgEl('text', { x: h.x, y: 22, 'text-anchor': 'middle', class: 'kg-col-title' });
      t.textContent = h.text;
      kgSvg.appendChild(t);
    });

    var edgeEls = [];
    kgEdges.forEach(function (pair) {
      var a = nodeMap[pair[0]];
      var b = nodeMap[pair[1]];
      var fromLeft = a.x < b.x;
      var x1 = fromLeft ? a.x + a.w : a.x;
      var y1 = a.y + a.h / 2;
      var x2 = fromLeft ? b.x : b.x + b.w;
      var y2 = b.y + b.h / 2;
      var mid = (x1 + x2) / 2;
      var path = svgEl('path', {
        d: 'M ' + x1 + ' ' + y1 + ' C ' + mid + ' ' + y1 + ', ' + mid + ' ' + y2 + ', ' + x2 + ' ' + y2,
        class: 'kg-edge'
      });
      path._pair = pair;
      kgSvg.appendChild(path);
      edgeEls.push(path);
    });

    var nodeEls = [];
    kgNodes.forEach(function (n) {
      var cls = 'kg-node';
      if (n.col === 1) cls += ' kg-node-core';
      if (n.col === 2) cls += ' kg-node-out';
      var g = svgEl('g', { class: cls, tabindex: '0', role: 'button', 'aria-label': n.title });
      g.appendChild(svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 9, class: 'kg-rect' }));

      var t = svgEl('text', { x: n.x + 14, y: n.y + 20, class: 'kg-text' });
      t.textContent = n.title;
      var s = svgEl('text', { x: n.x + 14, y: n.y + 34, class: 'kg-sub' });
      s.textContent = n.sub;
      g.appendChild(t);
      g.appendChild(s);

      function highlight() {
        var connected = {};
        connected[n.id] = true;
        edgeEls.forEach(function (e) {
          var hit = e._pair[0] === n.id || e._pair[1] === n.id;
          e.classList.toggle('is-highlight', hit);
          e.classList.toggle('is-dim', !hit);
          if (hit) {
            connected[e._pair[0]] = true;
            connected[e._pair[1]] = true;
          }
        });
        nodeEls.forEach(function (ne) {
          var isSelf = ne._id === n.id;
          var isNear = !!connected[ne._id];
          ne.classList.toggle('is-highlight', isSelf);
          ne.classList.toggle('is-dim', !isNear);
        });
      }

      function clearHighlight() {
        edgeEls.forEach(function (e) { e.classList.remove('is-highlight', 'is-dim'); });
        nodeEls.forEach(function (ne) { ne.classList.remove('is-highlight', 'is-dim'); });
      }

      g._id = n.id;
      g.addEventListener('mouseenter', highlight);
      g.addEventListener('focus', highlight);
      g.addEventListener('mouseleave', clearHighlight);
      g.addEventListener('blur', clearHighlight);

      kgSvg.appendChild(g);
      nodeEls.push(g);
    });
  }

  /* 6. Manual Tabs */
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

  /* 7. Copy to clipboard + toast */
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

  document.querySelectorAll('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var value = el.getAttribute('data-copy') || '';
      copyText(value).then(
        function () { showToast('已复制：' + value); },
        function () { showToast('复制失败，请手动输入：' + value); }
      );
    });
  });

  /* 8. Scroll reveal & active nav highlight */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
  var sections = navLinks.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px' });
    sections.forEach(function (sec) { navIo.observe(sec); });
  }
})();
