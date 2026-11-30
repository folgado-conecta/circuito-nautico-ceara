/* Circuito Náutico Ceará: site oficial do projeto. HTML + CSS + JS puro, three.js só na abertura. */
(function () {
'use strict';
/* ao atualizar a página, sempre começa do topo (o navegador lembraria a posição da rolagem) */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { }
if (!location.hash) scrollTo(0, 0);
addEventListener('pageshow', e => { if (e.persisted && !location.hash) scrollTo(0, 0); });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, easeOut = t => 1 - Math.pow(1 - t, 3);
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ================= ABERTURA: fotos reais e semáforo de largada ================= */
(function abertura() {
  const intro = $('#intro'), btn = $('#entrar'), flash = $('#flash'), lamps = $$('#semaforo b'), sem = $('#semaforo');
  const liberar = () => { document.body.classList.remove('travado'); document.body.classList.add('pronto'); };
  if (Q.has('semintro')) { intro.classList.add('fim'); liberar(); return; }
  let estado = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add('entra')));
  setTimeout(() => intro.classList.add('pronta'), 1800);
  intro.addEventListener('mousemove', e => { const x = e.clientX / innerWidth - .5; $$('.painel i', intro).forEach((el, k) => { el.style.translate = (-x * (14 + k * 6)) + 'px 0'; }); });
  function largar() {
    if (estado) return; estado = 1; intro.classList.add('largando');
    lamps.forEach((l, k) => setTimeout(() => l.classList.add('v'), 300 + k * 480));
    const T = 300 + 5 * 480 + 650;
    setTimeout(() => { lamps.forEach(l => l.classList.remove('v')); sem.classList.add('verde'); flash.style.transition = 'opacity .12s'; flash.style.opacity = .6; setTimeout(() => { flash.style.transition = 'opacity .8s'; flash.style.opacity = 0; }, 140); intro.classList.add('sai'); liberar(); }, T);
    setTimeout(() => intro.classList.add('fim'), T + 1300);
  }
  btn.addEventListener('click', largar);
  addEventListener('keydown', e => { if (!estado && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); largar(); } });
})();

/* ================= HERO: ondas no pé da tela ================= */
(function mar() {
  const cv = $('#cmar'), g = cv.getContext('2d'); let on = true; new IntersectionObserver(es => on = es[0].isIntersecting).observe(cv);
  const cores = ['rgba(42,91,255,.35)', 'rgba(27,34,200,.5)', 'rgba(6,17,43,.95)'];
  function f(now) { requestAnimationFrame(f); if (!on) return; const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; } g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const t = now / 1000;
    cores.forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) { const y = H * (.38 + k * .22) + Math.sin(x / (110 - k * 20) + t * (.9 + k * .4) + k) * (16 - k * 3) + Math.sin(x / 47 + t * 1.5) * 4; g.lineTo(x, y); } g.lineTo(W, H); g.closePath(); g.fill(); }); }
  requestAnimationFrame(f);
})();

/* ================= COMO FUNCIONA: telemetria das três modalidades ================= */
(function modalidades() {
  const cv = $('#cmod'), g = cv.getContext('2d'), leg = $('#mod-leg'), txt = $('#mod-texto');
  const INFO = {
    circuito: { chips: ['Percurso demarcado', 'Várias voltas', 'Velocidade e resistência'], html: '<p><b>Circuito</b> são provas de velocidade e resistência em um percurso demarcado por boias.</p><p>Os pilotos largam juntos e disputam cada curva. Quem mantém o ritmo até o fim da prova cruza primeiro a linha.</p><ul><li>Largada em grupo pelo pórtico</li><li>Percurso marcado na água por boias</li><li>Vence quem combina velocidade e resistência</li></ul>' },
    x1: { chips: ['Dois pilotos', 'Eliminatória', 'Quem vence avança'], html: '<p><b>X1</b> são disputas eliminatórias entre dois pilotos. A emoção vai do início ao fim, porque só um segue na competição.</p><p>Os dois largam lado a lado, contornam a boia e voltam. Quem cruzar primeiro avança para a próxima fase.</p><ul><li>Duelo de dois pilotos por vez</li><li>Ida e volta contornando a boia</li><li>Quem vence avança para a próxima fase</li></ul>' },
    free: { chips: ['Manobras radicais', 'Acrobacias', 'Alto nível técnico'], html: '<p><b>Freestyle</b> são apresentações de manobras radicais, acrobacias e demonstrações de alto nível técnico.</p><p>Aqui o relógio não manda: o piloto mostra controle da moto, ousadia e estilo para o público e para os jurados.</p><ul><li>Saltos, giros e acrobacias</li><li>Controle total da moto aquática</li><li>Show para o público na margem</li></ul>' }
  };
  const LIMA = '#c6ea2a', AZ = '#2a5bff';
  let modo = 'circuito', tm = 0, on = true; new IntersectionObserver(es => on = es[0].isIntersecting).observe(cv);
  const bg = new Image(); bg.src = (window.__IMGS && window.__IMGS['img/fotos/e2-maos.webp']) || 'img/fotos/e2-maos.webp';
  const motoImg = new Image(); motoImg.src = window.MOTO || 'img/mascote.webp';
  function set(m) { modo = m; tm = 0; $$('.aba').forEach(a => a.classList.toggle('on', a.dataset.m === m)); leg.innerHTML = INFO[m].chips.map(c => '<span>' + c + '</span>').join(''); txt.style.opacity = 0; setTimeout(() => { txt.innerHTML = INFO[m].html; txt.style.opacity = 1; }, 200); }
  txt.style.transition = 'opacity .25s'; $$('.aba').forEach(a => a.addEventListener('click', () => set(a.dataset.m)));
  /* base: mapa de telemetria */
  function mapa(W, H) {
    const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * .75); gr.addColorStop(0, '#0e2a6e'); gr.addColorStop(1, '#040c24'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(80,130,255,.13)'; g.lineWidth = 1; for (let x = 0; x < W; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  }
  function pt(x, y, r, cor, trilha, alpha) {
    trilha.push({ x, y }); if (trilha.length > 46) trilha.shift();
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let k = 1; k < trilha.length; k++) { const a = k / trilha.length; g.strokeStyle = cor; g.globalAlpha = a * .55 * (alpha == null ? 1 : alpha); g.lineWidth = r * 1.7 * a; g.beginPath(); g.moveTo(trilha[k - 1].x, trilha[k - 1].y); g.lineTo(trilha[k].x, trilha[k].y); g.stroke(); }
    g.globalAlpha = 1; const gl = g.createRadialGradient(x, y, 0, x, y, r * 3.4); gl.addColorStop(0, cor); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 3.4, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .6, 0, TAU); g.fill();
  }
  function etiqueta(txt, x, y, cor) { g.font = '700 14px Oswald,sans-serif'; g.textAlign = 'left'; const w = g.measureText(txt).width + 14; g.fillStyle = 'rgba(4,12,36,.85)'; g.fillRect(x + 12, y - 22, w, 20); g.fillStyle = cor; g.fillText(txt, x + 19, y - 7); }
  function boia(x, y, r) { g.save(); g.shadowColor = '#ff7a3a'; g.shadowBlur = 16; g.strokeStyle = '#ff7a3a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = '#ff7a3a55'; g.fill(); g.restore(); }
  function chegada(x, y1, y2) { const n = 8, h = (y2 - y1) / n; for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? '#fff' : '#111'; g.fillRect(x - 5, y1 + k * h, 5, h); g.fillStyle = k % 2 ? '#111' : '#fff'; g.fillRect(x, y1 + k * h, 5, h); } }
  /* circuito: quatro pilotos numa pista, com ranking ao vivo (números reais das camisas) */
  const PIL = [{ n: '59', c: '#c6ea2a', v: 1.0 }, { n: '99', c: '#2a8bff', v: .96 }, { n: '27', c: '#ff5a5a', v: .93 }, { n: '00', c: '#ffb04a', v: .9 }];
  const trilCirc = PIL.map(() => []);
  function circuito(W, H) {
    mapa(W, H); const cx = W / 2, cy = H / 2, rx = W * .34, ry = H * .27;
    g.save(); g.lineWidth = 46; g.strokeStyle = 'rgba(42,91,255,.16)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke(); g.lineWidth = 2; g.setLineDash([10, 14]); g.strokeStyle = 'rgba(198,234,42,.45)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke(); g.restore();
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => { boia(cx + a * (rx + 34), cy + b * (ry + 34), 7); boia(cx + a * (rx - 34), cy + b * (ry - 34), 7); });
    chegada(cx, cy + ry - 26, cy + ry + 26);
    const prog = PIL.map((p, i) => tm * .052 * p.v + (3 - i) * .012);
    PIL.forEach((p, i) => { const a = Math.PI / 2 + prog[i] * TAU * 1.0, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; pt(x, y, 9, p.c, trilCirc[i]); etiqueta('#' + p.n, x, y, p.c); });
    const ord = PIL.map((p, i) => [prog[i], p]).sort((u, v) => v[0] - u[0]); g.font = '700 16px Oswald,sans-serif'; g.textAlign = 'left'; g.fillStyle = 'rgba(4,12,36,.8)'; g.fillRect(16, 16, 150, 28 + ord.length * 26); g.fillStyle = '#9ab4ff'; g.fillText('AO VIVO', 28, 38);
    ord.forEach(([, p], k) => { g.fillStyle = p.c; g.fillText((k + 1) + 'º  #' + p.n, 28, 64 + k * 26); });
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '700 13px Oswald,sans-serif'; g.fillText('VOLTA ' + (1 + Math.floor(prog[0])) , W - 78, 30);
  }
  /* x1: duelo ida e volta */
  const trA = [], trB = [];
  function x1(W, H) {
    mapa(W, H); const L = W * .12, Rr = W * .83, ya = H * .37, yb = H * .63, ym = H * .5, T = 9.5, p = (tm % T) / T, ciclo = Math.floor(tm / T) % 2;
    g.save(); g.lineWidth = 40; g.strokeStyle = 'rgba(42,91,255,.14)'; [ya, yb].forEach(y => { g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); }); g.lineWidth = 2; g.setLineDash([10, 14]); g.strokeStyle = 'rgba(198,234,42,.4)'; [ya, yb].forEach(y => { g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); }); g.restore();
    chegada(L, H * .25, H * .75); boia(Rr + 24, ym, 11);
    function pos(prog, y0, sgn) {
      if (prog < .45) return { x: L + (Rr - L) * (prog / .45), y: y0 };
      if (prog < .55) { const k = (prog - .45) / .1, ang = -Math.PI / 2 * sgn + Math.PI * k * sgn, r = Math.abs(ym - y0); return { x: Rr + Math.cos(ang) * r * .9, y: ym + Math.sin(ang) * r }; }
      const k = (prog - .55) / .45; return { x: Rr - (Rr - L) * k, y: y0 === ya ? yb : ya };
    }
    const fa = ciclo ? .94 : 1, fb = ciclo ? 1 : .94, A = pos(clamp(p / fa, 0, 1), ya, 1), B = pos(clamp(p / fb, 0, 1), yb, -1);
    if (tm % T < .04) { trA.length = 0; trB.length = 0; }
    pt(A.x, A.y, 10, '#2a8bff', trA); pt(B.x, B.y, 10, '#ff5a5a', trB); etiqueta('PILOTO A', A.x, A.y, '#2a8bff'); etiqueta('PILOTO B', B.x, B.y, '#ff7a7a');
    if (p > .96) { g.fillStyle = LIMA; g.font = '700 30px Oswald,sans-serif'; g.textAlign = 'center'; g.fillText('QUEM VENCEU AVANÇA', W / 2, H * .14); }
  }
  /* freestyle: trajetória do salto sobre a foto da lagoa */
  const sp = [], trF = [];
  function free(W, H) {
    if (bg.complete && bg.naturalWidth) { const r = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), w = bg.naturalWidth * r, h = bg.naturalHeight * r; g.drawImage(bg, (W - w) / 2, (H - h) * .75, w, h); } else { g.fillStyle = '#0a2a6e'; g.fillRect(0, 0, W, H); }
    g.fillStyle = 'rgba(4,12,36,.38)'; g.fillRect(0, 0, W, H);
    const wl = H * .62, T = 5.4, p = (tm % T) / T, x0 = W * .1, x1p = W * .9, hmax = H * .46;
    /* trajetória prevista */
    g.save(); g.setLineDash([8, 12]); g.strokeStyle = 'rgba(198,234,42,.5)'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60, x = x0 + (x1p - x0) * u, y = wl - Math.sin(Math.PI * clamp((u - .3) / .4, 0, 1)) * hmax; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
    let u = clamp(p / .85, 0, 1), x = x0 + (x1p - x0) * u, y = wl - Math.sin(Math.PI * clamp((u - .3) / .4, 0, 1)) * hmax, rot = u > .3 && u < .7 ? -((u - .3) / .4) * TAU : 0;
    if (p > .85) { x = x1p + (p - .85) * 400; }
    if (u > .69 && u < .72 && sp.length < 70) for (let k = 0; k < 8; k++) sp.push({ x: x, y: wl, vx: (Math.random() - .3) * 5, vy: -Math.random() * 6 - 2, l: 1 });
    if (u > .27 && u < .3 && sp.length < 70) for (let k = 0; k < 5; k++) sp.push({ x: x, y: wl, vx: (Math.random() - .6) * 4, vy: -Math.random() * 5 - 1, l: 1 });
    sp.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += .3; q.l -= .025; }); for (let k = sp.length - 1; k >= 0; k--) if (sp[k].l <= 0) sp.splice(k, 1);
    g.save(); g.globalCompositeOperation = 'lighter'; sp.forEach(q => { g.globalAlpha = Math.max(0, q.l) * .8; const gl = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 9); gl.addColorStop(0, '#fff'); gl.addColorStop(1, 'rgba(160,200,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(q.x, q.y, 9, 0, TAU); g.fill(); }); g.restore();
    if (motoImg.complete && motoImg.naturalWidth) { const rz = motoImg.naturalHeight / motoImg.naturalWidth, w = Math.min(W * .27, H * .52 / rz), h = w * rz; g.save(); g.translate(x, y - h * .35); g.rotate(rot); g.drawImage(motoImg, -w / 2, -h / 2, w, h); g.restore(); }
    if (u > .3 && u < .7) { g.fillStyle = LIMA; g.font = '700 30px Oswald,sans-serif'; g.textAlign = 'center'; g.fillText('MANOBRA!', W / 2, H * .13); }
  }
  function f() { requestAnimationFrame(f); if (!on) return; const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } g.setTransform(dpr, 0, 0, dpr, 0, 0); tm += .016;
    if (modo === 'circuito') circuito(W, H); else if (modo === 'x1') x1(W, H); else free(W, H); }
  set('circuito'); requestAnimationFrame(f);
  $$('.cat').forEach(c => { c.addEventListener('mouseenter', () => $$('.cat').forEach(x => x.classList.toggle('on', x === c))); c.addEventListener('click', () => $$('.cat').forEach(x => x.classList.toggle('on', x === c))); });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $('#cats').classList.add('vista'); o.disconnect(); } }, { threshold: .4 }).observe($('#cats'));
})();

/* ================= GALERIA, LIGHTBOX, MINI-GALERIAS ================= */
const FOTOS = {
  'e1-campeoes': ['1ª etapa · campeões com troféus', 'e1'], 'e1-largada': ['1ª etapa · pórtico de largada', 'e1'], 'e1-noite': ['1ª etapa · público ao anoitecer', 'e1'], 'e1-maos': ['1ª etapa · pilotos de mãos dadas', 'e1'],
  'e1-drone': ['1ª etapa · visão da margem', 'e1'], 'e1-podio': ['1ª etapa · premiação', 'e1'], 'e1-podio-largo': ['1ª etapa · premiação', 'e1'], 'e1-motos': ['1ª etapa · motos na margem', 'e1'], 'e1-por-do-sol': ['1ª etapa · chegada do público', 'e1'], 'e1-equipe': ['1ª etapa · equipe na largada', 'e1'],
  'e2-podio': ['2ª etapa · pódio dos campeões', 'e2'], 'e2-largada': ['2ª etapa · pórtico de largada', 'e2'], 'e2-noite': ['2ª etapa · público na largada', 'e2'], 'e2-maos': ['2ª etapa · pilotos de mãos dadas', 'e2'],
  'e2-fila': ['2ª etapa · motos enfileiradas', 'e2'], 'e2-margem': ['2ª etapa · motos na margem', 'e2'], 'e2-piloto': ['2ª etapa · piloto entrando na água', 'e2'], 'e2-publico': ['2ª etapa · famílias na margem', 'e2'], 'e2-lago': ['2ª etapa · vista da lagoa', 'e2'], 'e2-podio2': ['2ª etapa · pilotos premiados', 'e2']
};
const ORDEM = ['e2-podio', 'e2-largada', 'e2-fila', 'e2-maos', 'e2-noite', 'e2-piloto', 'e2-publico', 'e2-margem', 'e2-lago', 'e2-podio2', 'e1-campeoes', 'e1-largada', 'e1-maos', 'e1-noite', 'e1-drone', 'e1-podio', 'e1-podio-largo', 'e1-motos', 'e1-por-do-sol', 'e1-equipe'];
(function galeria() {
  const tr = $('#trilha'), lb = $('#lb'), li = $('#lb-img'), ll = $('#lb-leg'); let lista = [], idx = 0;
  const src = k => 'img/fotos/' + k + '.webp';
  ORDEM.forEach(k => { const b = document.createElement('button'); b.className = 'foto'; b.type = 'button'; b.innerHTML = '<img loading="lazy" alt="' + FOTOS[k][0] + '" src="' + src(k) + '"><span>' + FOTOS[k][0] + '</span>'; b.addEventListener('click', () => { if (tr.dataset.moveu === '1') return; abre(ORDEM, ORDEM.indexOf(k)); }); tr.appendChild(b); });
  $$('.mini-gal').forEach(m => { const ks = m.dataset.gal.split(','); ks.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<img loading="lazy" alt="' + FOTOS[k][0] + '" src="' + src(k) + '">'; b.addEventListener('click', () => abre(ks, i)); m.appendChild(b); }); });
  function abre(l, i) { lista = l; idx = i; mostra(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); }
  function mostra() { const k = lista[idx]; li.src = src(k); ll.textContent = FOTOS[k][0] + '  ·  ' + (idx + 1) + ' / ' + lista.length; }
  const mv = d => { idx = (idx + d + lista.length) % lista.length; mostra(); };
  $('#lb-x').addEventListener('click', () => lb.classList.remove('on')); $('#lb-p').addEventListener('click', () => mv(-1)); $('#lb-n').addEventListener('click', () => mv(1)); lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('on'); });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowLeft') mv(-1); if (e.key === 'ArrowRight') mv(1); });
  /* arrastar para o lado */
  let down = false, sx = 0, sl = 0; tr.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sl = tr.scrollLeft; tr.dataset.moveu = '0'; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 5) { tr.classList.add('arrasta'); tr.dataset.moveu = '1'; } tr.scrollLeft = sl - d; });
  addEventListener('pointerup', () => { down = false; tr.classList.remove('arrasta'); setTimeout(() => tr.dataset.moveu = '0', 30); });
  /* passa sozinha: devagar, pausa ao tocar/arrastar/abrir foto, volta ao início no fim; marcadores de etapa */
  const chips = $$('#gal-etapas button'), fotos = $$('.foto', tr), semMov = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let pos = 0, pausaAte = 0, vista = false, espera = 0, ult = performance.now();
  const pausa = ms => { pausaAte = Math.max(pausaAte, performance.now() + ms); };
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(ev => tr.addEventListener(ev, () => pausa(5000), { passive: true }));
  tr.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pausaAte = 1e15; }); tr.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pausaAte = performance.now() + 800; });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vista = es[0].isIntersecting; }, { threshold: .25 }).observe(tr);
  function marca() { const c = tr.scrollLeft + tr.clientWidth * .5; let at = 0; fotos.forEach((f, i) => { if (f.offsetLeft <= c) at = i; }); const e = FOTOS[ORDEM[at]][1]; chips.forEach(b => b.classList.toggle('on', b.dataset.e === e)); }
  chips.forEach(b => b.addEventListener('click', () => { const i = ORDEM.findIndex(k => FOTOS[k][1] === b.dataset.e); pausa(6000); tr.scrollTo({ left: fotos[i].offsetLeft - tr.clientWidth * .08, behavior: 'smooth' }); }));
  function passa(n) {
    requestAnimationFrame(passa); const dt = Math.min(.05, (n - ult) / 1000); ult = n; marca();
    if (semMov || !vista || down || n < pausaAte || lb.classList.contains('on')) { pos = tr.scrollLeft; return; }
    const max = tr.scrollWidth - tr.clientWidth;
    if (tr.scrollLeft >= max - 2) { if (!espera) espera = n; if (n - espera > 1800) { tr.scrollTo({ left: 0, behavior: 'smooth' }); espera = 0; pausa(2200); } return; }
    if (Math.abs(pos - tr.scrollLeft) > 3) pos = tr.scrollLeft; pos += 55 * dt; tr.scrollLeft = pos;
  }
  tr.style.scrollSnapType = 'none'; requestAnimationFrame(passa);
})();

/* ================= PATROCINADORES DA 2ª ETAPA ================= */
(function patro() {
  const L = [['mix-solucoes-graficas', 'Mix Soluções Gráficas'], ['hs-baterias', 'HS Baterias'], ['nobre-variedades', 'Nobre Variedades'], ['pow-jeans', 'POW Jeans'], ['jnr-junior-modas', 'JNR Junior Modas'], ['lof-reciclagem', 'LOF Reciclagem'], ['imperio-do-aluminio', 'Império do Alumínio'], ['jb-informatica', 'JB Informática'], ['zero85', 'Zero 85 Veículos e Repasses'], ['motel-country', 'Motel Country 24 horas'], ['frota-bezerra', 'Frota Bezerra Advocacia'], ['sucatao-prata', 'Sucatão Prata'], ['leblon-mix', 'Leblon Mix'], ['mansao-maromba', 'Mansão Maromba']];
  const box = $('#patro'); L.forEach(([f, n], i) => { const d = document.createElement('div'); d.title = n; d.style.transitionDelay = (i * 70) + 'ms'; d.innerHTML = '<img loading="lazy" alt="' + n + '" src="img/patro/' + f + '.webp">'; box.appendChild(d); });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { box.classList.add('vista'); o.disconnect(); } }, { threshold: .2 }).observe(box);
})();

/* ================= NAV, NÚMEROS, LINHA DO TEMPO, REVELAR ================= */
(function geral() {
  const topo = $('#topo'), links = $$('#nav a'), ids = ['circuito', 'funciona', 'historia', 'galeria', 'patrocinadores'], secs = ids.map(i => document.getElementById(i));
  function sc() { topo.classList.toggle('solido', scrollY > 60); const m = scrollY + innerHeight * .35; let on = ''; secs.forEach(s => { if (s.getBoundingClientRect().top + scrollY <= m) on = s.id; }); links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + on));
    const L = $('.linha'), r = L.getBoundingClientRect(), p = clamp((innerHeight * .6 - r.top) / r.height, 0, 1); $('#trilho-fill').style.height = (p * 100) + '%'; }
  addEventListener('scroll', sc, { passive: true }); sc();
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('vi'); $$('b[data-n]', e.target).forEach(cont); io.unobserve(e.target); }), { threshold: .15 });
  $$('.rev').forEach(el => io.observe(el));
  function cont(b) { const n = +b.dataset.n, t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / 1400); b.textContent = Math.round(n * easeOut(t)); if (t < 1) requestAnimationFrame(f); })(t0); }
})();
})();

/* ================= JET SKI DESLIZANDO NA ROLAGEM ================= */
(function rio() {
  const jet = document.getElementById('rio-jet'), tri = document.getElementById('rio-trilha'), box = document.getElementById('rio'); if (!jet || !box) return;
  let alvo = 0, at = 0;
  const le = () => { const m = document.documentElement.scrollHeight - innerHeight; alvo = m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0; };
  addEventListener('scroll', le, { passive: true }); addEventListener('resize', le); le(); at = alvo;
  (function f(t) { requestAnimationFrame(f); at += (alvo - at) * .08; const w = box.clientWidth, jw = jet.clientWidth || 48, x = at * (w - jw);
    jet.style.transform = 'translate3d(' + x + 'px,' + Math.sin(t / 380) * 2.5 + 'px,0) rotate(' + (Math.sin(t / 520) * 1.6 + (alvo - at) * -40) + 'deg)'; tri.style.width = (x + jw * .5) + 'px'; })(0);
})();
