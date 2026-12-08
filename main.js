(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* cabeçalho e barra de progresso */
  const header = $('#header') || $('header'), prog = $('#progress');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 30);
    const h = document.documentElement;
    prog.style.width = (scrollY / (h.scrollHeight - innerHeight) * 100) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* menu do celular */
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const o = menu.classList.toggle('open');
    burger.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.classList.remove('open'); }));

  /* aparecer ao rolar */
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .05, rootMargin: '0px 0px -30px 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* texto que se escreve sozinho */
  const t = $('#type');
  const frases = ['vender mais.', 'ser encontrado.', 'crescer de verdade.', 'ficar no bolso do cliente.'];
  if (!reduce) {
    let f = 0, i = 0, del = false;
    t.textContent = '';
    setTimeout(function tick() {
      const txt = frases[f];
      i += del ? -1 : 1;
      t.textContent = txt.slice(0, i);
      let wait = del ? 35 : 75;
      if (!del && i === txt.length) { del = true; wait = 1800; }
      else if (del && i === 0) { del = false; f = (f + 1) % frases.length; wait = 350; }
      setTimeout(tick, wait);
    }, 1100);
  }

  /* fundo animado de pontos ligados */
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  const resize = () => {
    const r = cv.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2);
    W = cv.width = r.width * d; H = cv.height = r.height * d; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
    const n = Math.min(90, Math.floor(r.width * r.height / 16000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35 * d, vy: (Math.random() - .5) * .35 * d }));
  };
  resize(); addEventListener('resize', resize);
  cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), d = W / r.width; mouse.x = (e.clientX - r.left) * d; mouse.y = (e.clientY - r.top) * d; });
  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv.parentElement);
  (function draw() {
    requestAnimationFrame(draw);
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);
    const d = W / cv.getBoundingClientRect().width, max = 150 * d;
    for (const p of pts) {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * d, 0, 6.3); ctx.fillStyle = 'rgba(45,212,191,.7)'; ctx.fill();
    }
    for (let a = 0; a < pts.length; a++) {
      for (let b = a + 1; b < pts.length; b++) {
        const dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y, dist = Math.hypot(dx, dy);
        if (dist < max) { ctx.strokeStyle = `rgba(47,107,255,${(1 - dist / max) * .4})`; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); ctx.stroke(); }
      }
      const dm = Math.hypot(pts[a].x - mouse.x, pts[a].y - mouse.y);
      if (dm < max * 1.3) { ctx.strokeStyle = `rgba(45,212,191,${(1 - dm / (max * 1.3)) * .7})`; ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
  })();

  /* brilho e inclinação nos cartões */
  $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (!reduce && matchMedia('(hover:hover)').matches) c.style.transform = `perspective(800px) rotateX(${(y / r.height - .5) * -6}deg) rotateY(${(x / r.width - .5) * 6}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  /* passos */
  const steps = $('#steps');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { steps.classList.add('in'); o.disconnect(); } }, { threshold: .4 }).observe(steps);

  /* demonstração com abas */
  const tabs = $$('.tab'), views = $$('#devices .view');
  const show = i => {
    tabs.forEach(b => b.classList.toggle('on', b.dataset.v == i));
    views.forEach(v => { v.classList.remove('on'); });
    void $('#devices').offsetWidth;
    views.filter(v => v.dataset.i == i).forEach(v => v.classList.add('on'));
  };
  tabs.forEach(b => b.addEventListener('click', () => { show(b.dataset.v); clearInterval(auto); }));
  let cur = 0, auto = null;
  new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (e.isIntersecting && !reduce) auto = setInterval(() => { cur = (cur + 1) % 3; show(cur); }, 5000);
  }, { threshold: .4 }).observe($('#devices'));

  /* formulário abre o WhatsApp */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, nome = f.nome.value.trim();
    if (!nome) { f.nome.focus(); f.nome.style.borderColor = '#ff6b6b'; return; }
    const txt = `Olá, meu nome é ${nome}. Vim pelo site da HubStudio.\nQuero: ${f.servico.value}.\n${f.msg.value.trim()}`;
    window.open('https://wa.me/5583921618771?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });
  $('#yr').textContent = new Date().getFullYear();
})();
