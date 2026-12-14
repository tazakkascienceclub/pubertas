/* Tim Peneliti: panggung "starting line-up" (pola aquaplant.scientaz.id).
   Video MP4 transparan (separuh atas warna, separuh bawah masker) digabung dengan WebGL. */
(function () {
  var MEMBERS = [
    { key: 'faiz', first: 'Faiz Hannan', last: 'Athaillah', ac: '#e3b46f', anim: 'e-rise', role: 'des', from: ["Bogor", "Bogor", "بوغور"], hobby: ["Editing, menggambar", "Editing, drawing", "المونتاج، الرسم"], email: 'faizhannanathaillah@gmail.com' },
    { key: 'falih', first: 'Ahmad Falih', last: 'Abdillah', ac: '#ec7a87', anim: 'e-flip', role: 'pre', from: ["Indramayu", "Indramayu", "إندرامايو"], hobby: ["Membaca novel, jalan-jalan", "Reading novels, traveling", "قراءة الروايات، السفر"], email: 'falihbdillah@gmail.com' },
    { key: 'fatih', first: 'Fatih Absyar', last: 'Al-Mukhlisin', ac: '#f3d9a4', anim: 'e-slide', role: 'pre', from: ["Bali", "Bali", "بالي"], hobby: ["Sinematografi, membaca novel, bela diri", "Cinematography, reading novels, martial arts", "التصوير السينمائي، قراءة الروايات، الفنون القتالية"], email: 'fatih.absyar12@gmail.com' },
    { key: 'alvin', first: 'Alvin Cahaya', last: 'Al Ghifari', ac: '#f09a6b', anim: 'e-wipe', role: 'des', from: ["Bekasi", "Bekasi", "بيكاسي"], hobby: ["Berenang, healing", "Swimming, healing", "السباحة، الاستجمام"], email: 'jaya.user@gmail.com' },
    { key: 'dzaky', first: 'Muhammad Dzaky Rafif', last: 'Ramadhan', ac: '#d98fd0', anim: 'e-blink', role: 'des', from: ["Pekalongan", "Pekalongan", "بيكالونغان"], hobby: ["Bermain sepak bola", "Playing football", "لعب كرة القدم"], email: 'Rafif83@gmail.com' },
    { key: 'rasfan', first: 'Muhammad Rasfan Asyiro', last: 'Gunawan', ac: '#8fd0b8', anim: 'e-drop', role: 'pre', from: ["Tegal", "Tegal", "تيغال"], hobby: ["Healing", "Healing", "الاستجمام"], email: 'rasfan.asyiro@gmail.com' }
  ];
  var FALLBACK = 9000;   // ms per anggota bila durasi video belum terbaca
  var S = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }

  /* ---------- WebGL compositor ---------- */
  function GL(canvas) {
    var gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }) || canvas.getContext('experimental-webgl');
    if (!gl) return null;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}');
    var fs = sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;float f=smoothstep(1.,.88,v.y);a*=f;c*=f;gl_FragColor=vec4(c,a);}');
    if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.clearColor(0, 0, 0, 0);
    return {
      draw: function (video) {
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
          gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
        } catch (e) { return false; }
      },
      clear: function () { gl.clear(gl.COLOR_BUFFER_BIT); }
    };
  }

  /* ---------- panggung malam prosedural (sorot lampu, lantai grid, partikel), nuansa maroon ---------- */
  function Stage(cv) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, ac = [227, 180, 111], dots = [], t0 = performance.now();
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (var i = 0; i < 46; i++) dots.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2, v: 0.01 + Math.random() * 0.03, p: Math.random() * 6 });
    function resize() { var r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    function rgba(a) { return 'rgba(' + ac[0] + ',' + ac[1] + ',' + ac[2] + ',' + a + ')'; }
    function draw(t) {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var rtl = document.documentElement.dir === 'rtl';
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120508'); g.addColorStop(.6, '#2a0b13');
      g.addColorStop(1, 'rgb(' + Math.round(ac[0] * .16 + 36) + ',' + Math.round(ac[1] * .1 + 10) + ',' + Math.round(ac[2] * .1 + 16) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); if (rtl) { ctx.translate(W, 0); ctx.scale(-1, 1); }
      var sw = Math.sin(t * 0.5) * 0.04;
      [0.18, 0.5, 0.82].forEach(function (bx, i) {
        var x0 = W * bx, tx = W * (0.62 + sw * (i === 1 ? -1 : 1)), len = H * 0.82;
        ctx.save(); ctx.translate(x0, -10); ctx.rotate(-Math.atan2(tx - x0, len));
        var gg = ctx.createLinearGradient(0, 0, 0, len * 1.05); gg.addColorStop(0, rgba(i === 1 ? .30 : .22)); gg.addColorStop(1, rgba(0));
        ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(W * 0.14, len); ctx.lineTo(-W * 0.14, len); ctx.closePath(); ctx.fill(); ctx.restore();
      });
      var rg = ctx.createRadialGradient(W * 0.64, H * 0.62, 10, W * 0.64, H * 0.62, H * 0.62); rg.addColorStop(0, rgba(.34)); rg.addColorStop(1, rgba(0)); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      var hz = H * 0.70; ctx.lineWidth = 1;
      for (var k = 0; k < 11; k++) { var f = Math.pow(k / 10, 2.1), y = hz + (H - hz) * f; ctx.strokeStyle = rgba(.10 + .38 * f); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (var j = -14; j <= 14; j++) { ctx.strokeStyle = rgba(.2); ctx.beginPath(); ctx.moveTo(W * 0.64 + j * W * 0.02, hz); ctx.lineTo(W * 0.64 + j * W * 0.13, H); ctx.stroke(); }
      var fg = ctx.createLinearGradient(0, hz - 4, 0, hz + 40); fg.addColorStop(0, rgba(.5)); fg.addColorStop(1, rgba(0)); ctx.fillStyle = fg; ctx.fillRect(0, hz - 2, W, 40);
      ctx.restore();
      dots.forEach(function (d) {
        var y = (d.y - t * d.v) % 1; if (y < 0) y += 1; var x = d.x + Math.sin(t * 0.6 + d.p) * 0.01, a = 0.25 + 0.5 * Math.abs(Math.sin(t + d.p));
        ctx.beginPath(); ctx.arc(x * W, y * H, d.r, 0, 6.3); ctx.fillStyle = 'rgba(255,240,220,' + (a * 0.55) + ')'; ctx.fill();
        if (d.r > 2) { ctx.beginPath(); ctx.arc(x * W, y * H, d.r * 2.6, 0, 6.3); ctx.fillStyle = rgba(a * 0.12); ctx.fill(); }
      });
    }
    return {
      resize: function () { resize(); draw((performance.now() - t0) / 1000); },
      setAccent: function (hex) { ac = hexRgb(hex); },
      frame: function () { draw((performance.now() - t0) / 1000); },
      reduce: reduce
    };
  }

  function fitName(el) {
    var box = el.parentNode, max = Math.min(box.clientWidth, 640), size = 112;
    el.style.fontSize = size + 'px';
    var guard = 0; while (el.scrollWidth > max && size > 28 && guard++ < 60) { size -= 3; el.style.fontSize = size + 'px'; }
  }

  /* HTML panggung; dipasang oleh app.js di halaman #team */
  function html(u) {
    return '<div class="tm" tabindex="0" aria-roledescription="carousel" aria-label="' + esc(u('nav_team')) + '">' +
      '<div class="tm-stage" id="tmStage">' +
        '<canvas class="stage-fx" aria-hidden="true"></canvas>' +
        '<div class="p-wrap"><div class="p-anim" id="pAnim"><img class="p-poster" alt="" id="pPoster"><canvas class="p-cv" width="540" height="960"></canvas><div class="fb-card" hidden></div></div></div>' +
        '<div class="tm-info"><span class="tm-label" id="tmLabel"></span><div class="tm-first" id="tmFirst" dir="ltr"></div><div class="tm-last" id="tmLast" dir="ltr"></div></div>' +
        '<div class="tm-count" id="tmCount" dir="ltr" aria-live="polite"></div>' +
      '</div>' +
      '<div class="tm-card" id="tmCard"></div>' +
      '<div class="tm-ctrl">' +
        '<div class="tm-bar" id="tmBar" role="progressbar" aria-valuemin="0" aria-valuemax="100">' + MEMBERS.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
        '<div class="tm-btns"><button class="icon" id="tmPrev" aria-label="' + esc(u('tm_prev')) + '"><span class="arr">‹</span></button><button class="icon" id="tmPlay"></button><button class="icon" id="tmNext" aria-label="' + esc(u('tm_next')) + '"><span class="arr">›</span></button></div>' +
        '<div class="tm-thumbs" role="tablist">' + MEMBERS.map(function (m, i) {
          return '<button role="tab" data-i="' + i + '" style="--ac:' + m.ac + '" aria-label="' + esc(u('tm_pick') + ' ' + (i + 1) + ': ' + m.first + ' ' + m.last) + '"><img src="video/' + m.key + '-thumb.webp" alt=""></button>';
        }).join('') + '</div>' +
        '<p class="tm-hint">' + esc(u('tm_hint')) + '</p>' +
      '</div>' +
      '<div class="tm-videos" aria-hidden="true"></div>' +
    '</div>';
  }

  function mount(root, u, inst) {
    stop();
    var N = MEMBERS.length;
    var stageEl = root.querySelector('#tmStage'), cv = root.querySelector('.p-cv'), poster = root.querySelector('#pPoster'), anim = root.querySelector('#pAnim');
    var vwrap = root.querySelector('.tm-videos'), fb = root.querySelector('.fb-card'), stage = Stage(root.querySelector('.stage-fx'));
    var gl = GL(cv), cur = -1, elapsed = 0, last = 0, paused = false, raf = 0, firstDrawn = false, vids = [];
    stageEl.style.setProperty('--sx', document.documentElement.dir === 'rtl' ? '-1' : '1');

    MEMBERS.forEach(function (m, i) {
      var v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.preload = i === 0 ? 'auto' : 'metadata'; v.loop = false; v.src = 'video/' + m.key + '.mp4'; vwrap.appendChild(v); vids.push(v);
      v.addEventListener('error', function () { if (i === cur) poster.style.opacity = 1; });
      v.addEventListener('ended', function () { if (i === cur && !paused) go(cur + 1); });
    });
    function dur() { var d = vids[cur] && vids[cur].duration; return isFinite(d) && d > 0 ? d * 1000 : FALLBACK; }
    function drawFrame() { if (!gl || cur < 0) return; var v = vids[cur]; if (v.readyState >= 2 && gl.draw(v) && !firstDrawn) { firstDrawn = true; poster.style.opacity = 0; } }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!last) last = now; var dt = now - last; last = now; if (dt > 200) dt = 16;
      var v = vids[cur], D = dur();
      if (!paused && !document.hidden) {
        elapsed = v.readyState >= 2 && !v.error ? v.currentTime * 1000 : elapsed + dt;
        if (elapsed >= D + 400) { go(cur + 1); return; }   // cadangan bila event "ended" tidak muncul
      }
      var p = Math.min(1, elapsed / D);
      root.querySelectorAll('#tmBar i b').forEach(function (b, i) { b.style.transform = 'scaleX(' + (i < cur ? 1 : i === cur ? p : 0) + ')'; });
      root.querySelector('#tmBar').setAttribute('aria-valuenow', Math.round(p * 100));
      drawFrame(); if (!stage.reduce) stage.frame();
    }
    function row(t, v, raw) { return '<div><dt>' + esc(t) + '</dt><dd>' + (raw ? v : esc(v)) + '</dd></div>'; }
    function paint(i) {
      var m = MEMBERS[i], card = root.querySelector('#tmCard'), L = Math.max(0, ['id', 'en', 'ar'].indexOf(document.documentElement.lang));
      stageEl.style.setProperty('--ac', m.ac); stage.setAccent(m.ac);
      root.querySelector('#tmLabel').textContent = u('author');
      root.querySelector('#tmFirst').textContent = m.first; root.querySelector('#tmLast').textContent = m.last;
      root.querySelector('#tmCount').textContent = (i + 1) + ' / ' + N;
      card.style.setProperty('--ac', m.ac);
      card.innerHTML = '<div class="tm-card-h"><span class="dot"></span><b dir="ltr">' + esc(m.first + ' ' + m.last) + '</b></div>' +
        '<dl>' + row(u('tm_role'), u('tm_' + m.role)) + row(u('tm_from'), m.from[L]) + row(u('tm_hobby'), m.hobby[L]) + row(u('tm_email'), '<a dir="ltr" href="mailto:' + esc(m.email) + '">' + esc(m.email) + '</a>', true) + row(u('i_inst'), '<bdi>' + esc(inst) + '</bdi>', true) + '</dl>';
      root.querySelectorAll('.tm-thumbs button').forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      fitName(root.querySelector('#tmLast'));
    }
    function go(i) {
      i = (i + N) % N;
      if (cur >= 0) vids[cur].pause();
      cur = i; elapsed = 0; last = 0; firstDrawn = false;
      poster.style.opacity = 1; poster.src = 'video/' + MEMBERS[i].key + '-poster.webp';
      if (gl) gl.clear();
      anim.className = 'p-anim'; void anim.offsetWidth; anim.className = 'p-anim ' + MEMBERS[i].anim;
      paint(i);
      var v = vids[i]; try { v.currentTime = 0; } catch (e) {}
      if (!gl) { fb.hidden = false; poster.style.display = 'none'; cv.style.display = 'none'; fb.innerHTML = ''; v.className = 'fb-v'; fb.appendChild(v); }
      if (!paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      var nx = vids[(i + 1) % N]; if (nx.preload !== 'auto') nx.preload = 'auto';
    }
    var playBtn = root.querySelector('#tmPlay');
    function setPlayIcon() {
      playBtn.innerHTML = paused ? '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
      playBtn.setAttribute('aria-label', paused ? u('tm_play') : u('tm_pause'));
    }
    function toggle() {
      paused = !paused; setPlayIcon();
      if (paused) vids[cur].pause(); else { var pr = vids[cur].play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
    playBtn.onclick = toggle;
    root.querySelector('#tmNext').onclick = function () { go(cur + 1); };
    root.querySelector('#tmPrev').onclick = function () { go(cur - 1); };
    root.querySelectorAll('.tm-thumbs button').forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-i')); }; });
    function onKey(e) {
      if (e.target && /input|select|textarea/i.test(e.target.tagName)) return;
      var lb = document.getElementById('lightbox'); if (lb && !lb.hidden) return;
      var rt = document.documentElement.dir === 'rtl';
      if (e.key === 'ArrowRight') { go(cur + (rt ? -1 : 1)); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(cur + (rt ? 1 : -1)); e.preventDefault(); }
      else if (e.key === ' ' && e.target === root.querySelector('.tm')) { toggle(); e.preventDefault(); }
    }
    addEventListener('keydown', onKey);
    function onResize() { stage.resize(); fitName(root.querySelector('#tmLast')); }
    var ro = 'ResizeObserver' in window ? new ResizeObserver(onResize) : null; if (ro) ro.observe(stageEl); else addEventListener('resize', onResize);
    function onVis() { if (document.hidden && cur >= 0) vids[cur].pause(); else if (!paused && cur >= 0) { var pr = vids[cur].play(); if (pr && pr.catch) pr.catch(function () {}); } }
    document.addEventListener('visibilitychange', onVis);
    setPlayIcon(); stage.resize(); go(0); raf = requestAnimationFrame(loop);
    S = { stop: function () { cancelAnimationFrame(raf); removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); if (ro) ro.disconnect(); else removeEventListener('resize', onResize); vids.forEach(function (v) { v.pause(); v.removeAttribute('src'); v.load(); }); } };
  }
  function stop() { if (S) { S.stop(); S = null; } }

  window.Team = { html: html, mount: mount, stop: stop, keys: MEMBERS.map(function (m) { return m.key; }) };
})();
