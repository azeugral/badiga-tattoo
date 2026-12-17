(function () {
  var d = document, $ = function (i) { return d.getElementById(i); }, WA = '5591980286012', OB = window.OBRAS || [];
  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ===== hero ===== */
  var hero = $('inicio'), tela = $('tinta'), video = $('video'), root = d.documentElement;
  var fundo = $('fumo'), fundoV = $('fundoV'), F = null;                     /* tinta de fundo */
  var R = null, vivo = true, ini = 0, raf = 0, pausa = 0;
  function encaixa() {
    if (F) { var k = Math.min(1, Math.sqrt((matchMedia('(pointer:coarse)').matches ? 180000 : 520000) / (fundo.clientWidth * fundo.clientHeight))); fundo.width = Math.round(fundo.clientWidth * k); fundo.height = Math.round(fundo.clientHeight * k); }
    if (!R) return;
    var W = tela.clientWidth, H = tela.clientHeight, s = Math.min(devicePixelRatio || 1, 2);
    tela.width = Math.round(W * s); tela.height = Math.round(H * s);
  }
  function laco(t) {
    raf = 0; if (!vivo || !(R || F)) return;
    if (!ini) ini = t;
    var s = (t - ini) / 1000 + .7, C = TINTA.CICLO;
    if (R) R.quadro(s % C, s < TINTA.T);
    if (F) F(t / 1000 % FUMO.CICLO);
    raf = requestAnimationFrame(laco);
  }
  function aoVivo() {
    root.classList.remove('vid');
    F = FUMO.criar(fundo); encaixa(); if (F) { if (calmo) F(0); else raf = requestAnimationFrame(laco); }
    fundo.addEventListener('webglcontextlost', function (e) { e.preventDefault(); F = null; });
    var n = 0, L = [];
    for (var i = 1; i <= TINTA.N; i++) (function (i) { var m = new Image(); m.crossOrigin = 'anonymous'; m.src = 'img/hero/q' + i + '.webp'; L[i - 1] = m; m.decode().then(function () { if (R && i > 1) R.poe(i - 1, m); }, function () {}); })(i);
    L[0].decode().then(function () {
      R = TINTA.criar(tela, [L[0]]); if (!R) return;
      L.forEach(function (m, i) { if (i && m.complete && m.naturalWidth) R.poe(i, m); });
      encaixa(); if (calmo) { R.quadro(6, false); return; }
      ini = 0; if (!raf) raf = requestAnimationFrame(laco);
    });
    addEventListener('resize', function () { encaixa(); if (calmo) { if (R) R.quadro(6, false); if (F) F(0); } });
    if (d.fonts) d.fonts.ready.then(encaixa);
    tela.addEventListener('webglcontextlost', function (e) { e.preventDefault(); R = null; });
  }
  if (root.classList.contains('vid')) {
    if (!calmo) {
      video.muted = true; video.src = 'img/hero/moldura.mp4';
      fundoV.muted = true; fundoV.src = 'img/hero/fundo.mp4'; var pf = fundoV.play(); if (pf && pf.catch) pf.catch(function () {});
      var p = video.play(); if (p && p.catch) p.catch(function (e) { if (e.name === 'NotAllowedError') aoVivo(); });
    }
    /* virou o aparelho de lado: a tinta larga assume */
    matchMedia('(orientation:landscape)').addEventListener('change', function (e) { if (e.matches && !R && root.classList.contains('vid')) { video.pause(); fundoV.pause(); aoVivo(); } });
  } else aoVivo();
  new IntersectionObserver(function (es) {
    vivo = es[0].isIntersecting;
    if (root.classList.contains('vid')) { if (!calmo && video.src) { if (vivo) { var p = video.play(); if (p && p.catch) p.catch(function () {}); var q = fundoV.play(); if (q && q.catch) q.catch(function () {}); } else { video.pause(); fundoV.pause(); } } }
    else if ((R || F) && !calmo) { if (vivo && !raf) { ini += performance.now() - pausa; raf = requestAnimationFrame(laco); } else if (!vivo) pausa = performance.now(); }
  }).observe(hero);

  /* ===== nav ===== */
  var nav = $('nav'), links = $('links'), mb = $('menuBt');
  function sol() { nav.classList.toggle('sol', scrollY > 20 || links.classList.contains('aberto')); }
  addEventListener('scroll', sol, { passive: true }); sol();
  function menu(a) { links.classList.toggle('aberto', a); mb.setAttribute('aria-expanded', a); mb.textContent = a ? 'Fechar' : 'Menu'; sol(); }
  mb.addEventListener('click', function () { menu(!links.classList.contains('aberto')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });

  /* ===== entrada ao rolar ===== */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
  d.querySelectorAll('.rev').forEach(function (el) { io.observe(el); });

  /* ===== portfólio ===== */
  var grade = $('grade'), mais = $('verMais'), filtro = 'todos', limite = 24, lista = [];
  function monta() {
    lista = OB.filter(function (o) { return filtro === 'todos' || o.c === filtro; }).map(function (o) { return { s: 'obras/' + o.n, t: o.t }; });
    grade.innerHTML = '';
    lista.slice(0, limite).forEach(function (o, i) {
      var b = d.createElement('button'); b.className = 'item'; b.type = 'button'; b.setAttribute('aria-label', o.t);
      b.innerHTML = '<img src="img/' + o.s + '.webp" alt="' + o.t + '" width="720" height="900" draggable="false">';
      b.addEventListener('click', function () { abre(lista, i, b); });
      grade.appendChild(b); io.observe(b);
    });
    mais.hidden = lista.length <= limite;
  }
  d.querySelectorAll('.filtros button').forEach(function (bt) {
    bt.addEventListener('click', function () { d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === bt); }); filtro = bt.dataset.f; limite = 24; monta(); });
  });
  mais.addEventListener('click', function () { limite = 999; monta(); });
  monta();

  /* ===== foto ampliada ===== */
  var lb = $('lb'), im = $('lbImg'), cap = $('lbCap'), at = 0, L = [], volta = null;
  function mostra() { var o = L[at]; im.src = 'img/' + o.s + '-g.webp'; im.alt = o.t; cap.textContent = o.t; }
  function abre(l, i, de) { L = l; at = i; volta = de; mostra(); lb.hidden = false; d.body.style.overflow = 'hidden'; $('lbX').focus(); }
  function fecha(semFoco) { lb.hidden = true; d.body.style.overflow = ''; if (volta && !semFoco) volta.focus({ preventScroll: true }); }
  function passa(n) { at = (at + n + L.length) % L.length; mostra(); }
  $('lbX').addEventListener('click', function () { fecha(); });
  $('lbP').addEventListener('click', function () { passa(-1); });
  $('lbS').addEventListener('click', function () { passa(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) fecha(); });
  var tx = 0; lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) passa(dx < 0 ? 1 : -1); });
  addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') passa(-1); if (e.key === 'ArrowRight') passa(1); });
  var fe = [].slice.call(d.querySelectorAll('[data-ver]')), feL = fe.map(function (b) { return { s: b.dataset.ver, t: b.dataset.t }; });
  fe.forEach(function (b, i) { b.addEventListener('click', function () { abre(feL, i, b); }); });

  /* ===== antes e depois ===== */
  d.querySelectorAll('.ad').forEach(function (a) {
    var r = a.querySelector('input'); function poe() { a.style.setProperty('--x', r.value + '%'); }
    r.addEventListener('input', poe); poe();
  });

  /* ===== pedido ===== */
  var ideia = $('ideia'), form = $('form'), erro = $('erro');
  $('lbQuero').addEventListener('click', function () {
    var o = L[at]; fecha(true); ideia.value = 'Quero uma no estilo desta do site: ' + o.t + '.';
    form.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), n = (f.get('nome') || '').trim();
    if (!n) { erro.hidden = false; form.elements.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Badiga! Sou *' + n + '* e quero um orçamento.', '', '*Estilo:* ' + f.get('tema'), '*Cobertura ou reforma:* ' + f.get('cob')];
    var z = (f.get('local') || '').trim(); if (z) l.push('*Local do corpo:* ' + z);
    l.push('*Tamanho:* ' + f.get('tamanho'), '*Disponibilidade:* ' + f.get('quando'));
    var i = (f.get('ideia') || '').trim(); if (i) l.push('*Ideia:* ' + i);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
