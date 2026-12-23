const D = DADOS, $ = s => document.querySelector(s), B = document.body;
// Geometria da árvore, em % da arte (não da tela)
const G = { topo: 20.6, base: 74.7, meia: 31,
  bolas: [[40,54],[41.5,41.5],[50.5,33],[57,46.5],[30,65.5],[68,63.5],[50,66.5]],
  presentes: [[31.7,80.5,20,8],[51,82,19.5,7.5],[67.2,80.5,20,8]], envelope: [50,89.7] };
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ico = (p, v = 48) => `<svg viewBox="0 0 ${v} ${v}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  vaga: ico('<path d="M6 15h9l4-6h10l4 6h9v24H6z"/><circle cx="24" cy="26" r="8"/>'),
  pinheiro: ico('<path d="M24 5 13 19h6L9 32h30L29 19h6zM24 32v10"/>'),
  musica: ico('<path d="M17 36V11l21-4v25"/><circle cx="12" cy="36" r="5"/><circle cx="33" cy="32" r="5"/>'),
  vales: [ico('<circle cx="24" cy="24" r="18"/><path d="M24 13v11l8 5"/>'),
    ico('<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6"/>'),
    ico('<path d="M24 41C10 31 5 24 5 17a9 9 0 0 1 19-4 9 9 0 0 1 19 4c0 7-5 14-19 24z"/>')],
  ant: ico('<path d="M15 5 7 12l8 7"/>', 24), prox: ico('<path d="m9 5 8 7-8 7"/>', 24)
};
const esc = t => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML };
const cor = b => ({ foto: 'vinho', vaga: 'vidro', pergunta: 'dourado', musica: 'vinho' })[b.tipo];
const globo = b => `<span class="globo">${b.tipo === 'foto' ? `<span class="falta">foto</span><img src="${b.foto}" alt="${esc(D.para)} e ${esc(D.de)}" style="object-position:${b.foco}" onerror="this.remove()">` : I[b.icone || b.tipo]}</span>`;

$('#abertura h1').textContent = D.para; $('.frase').textContent = D.abertura; $('#toque').textContent = D.toque;
$('#estrela').style.top = G.topo + '%';

const itens = $('#itens'), vistos = new Set(), botoes = {};
function item(id, classe, x, y, rotulo, html, abrir) {
  const b = document.createElement('button'); b.className = 'item ' + classe; b.style.left = x + '%'; b.style.top = y + '%';
  b.setAttribute('aria-label', rotulo); b.innerHTML = html; b.onclick = abrir; b.tabIndex = -1;
  b.style.transitionDelay = 1 + Object.keys(botoes).length * .13 + 's'; itens.append(b); return botoes[id] = b;
}
D.bolas.forEach((b, i) => item('b' + i, `bola ${b.tipo} ${cor(b)}`, ...G.bolas[i], 'Bola: ' + b.titulo, globo(b), () => bola(i)));
D.presentes.forEach((v, i) => { const [x, y, w, h] = G.presentes[i]; const b = item('v' + i, 'presente', x, y, 'Presente ' + (i + 1), '', () => vale(i)); b.style.width = w + '%'; b.style.height = h + '%' });
item('c', 'envelope', ...G.envelope, 'Carta para ' + D.para, `<svg viewBox="0 0 120 80"><path fill="#f3e4c8" d="M0 0h120v80H0z"/><path fill="#e4cfa8" d="m0 80 48-42h24l48 42z"/><path fill="#fbf1dd" stroke="#cdb489" d="m0 0 60 48L120 0z"/><circle cx="60" cy="46" r="11" fill="#8b2233"/><path fill="#f3c9c4" d="M60 53c-9-6-7-12-3-12 2 0 3 2 3 2s1-2 3-2c4 0 6 6-3 12z"/></svg>`, carta);

const jan = $('#janela'), cont = $('#conteudo'); let aoFechar = null;
function abre(html, id) {
  cont.innerHTML = html; cont.scrollTop = 0; vistos.add(id); botoes[id]?.classList.add('visto'); som();
  if (!jan.open) { jan.showModal(); history.pushState({ j: 1 }, '') }
}
const fecha = () => { if (jan.open) history.back() };
addEventListener('popstate', () => { if (jan.open) { jan.close(); cont.innerHTML = ''; som(); dica(); if (aoFechar) { aoFechar(); aoFechar = null } } });
jan.addEventListener('cancel', e => { e.preventDefault(); fecha() });
$('#fechar').onclick = fecha;
cont.onclick = e => { if (e.target === cont) fecha() };

function bola(i) {
  const b = D.bolas[i], n = D.bolas.length;
  abre(`<section class="ver ${cor(b)} ${b.tipo}">${globo(b)}${b.youtube ? `<iframe src="https://www.youtube-nocookie.com/embed/${b.youtube}?playsinline=1&rel=0" title="${esc(b.titulo)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` : ''}<h2>${esc(b.titulo)}</h2><p>${esc(b.texto)}</p><nav><button aria-label="Anterior">${I.ant}</button><span>${i + 1} de ${n}</span><button aria-label="Próxima">${I.prox}</button></nav></section>`, 'b' + i);
  const [a, p] = cont.querySelectorAll('nav button'); a.onclick = () => bola((i + n - 1) % n); p.onclick = () => bola((i + 1) % n);
}
function vale(i) {
  const v = D.presentes[i];
  abre(`<section class="vale"><span class="rotulo">Pode roubar</span>${I.vales[i]}<h2>${esc(v.titulo)}</h2><p>${esc(v.texto)}</p><footer><span>Para ${esc(D.para)}</span><span>De ${esc(D.de)}</span></footer></section>`, 'v' + i);
}
function carta() {
  aoFechar = final;
  abre(`<article class="carta"><div class="data">${esc(D.natal)}</div><h2>${esc(D.para)},</h2>${D.carta.map((p, i) => `<p style="--i:${i + 1}">${esc(p)}</p>`).join('')}<p class="pedido" style="--i:${D.carta.length + 1}">${esc(D.assinatura)}</p><div class="ass" style="--i:${D.carta.length + 2}"><small>${esc(D.despedida)}</small>${esc(D.de)}</div><button class="volta">Voltar para a árvore</button></article>`, 'c');
  cont.querySelector('.volta').onclick = fecha;
}
function tempo() {
  const [a, m, d] = D.desde.split('-').map(Number), hoje = new Date();
  const n = Math.round((Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) - Date.UTC(a, m - 1, d)) / 864e5);
  abre(`<section class="ver tempo"><p>${esc(D.desdeTexto)}</p><strong>${n}</strong><h2>${n === 1 ? 'dia' : 'dias'}</h2><p>e eu continuo querendo o próximo.</p></section>`, 'e');
}
function dica() {
  const f = Object.keys(botoes).filter(k => k !== 'c' && !vistos.has(k)).length;
  botoes.c.classList.toggle('chama', !vistos.has('c') && f < 5);
  $('#dica').textContent = vistos.has('c') ? '' : f === 0 ? 'Agora falta só a carta' : vistos.size ? (f === 1 ? 'Falta 1 surpresa, e a carta' : `Faltam ${f} surpresas, e a carta`) : 'Toque nas bolas, nos presentes e na carta';
}
let brilho = 0, festa = 0;
function final() {
  $('#abertura h1').textContent = D.final; $('.frase').textContent = D.finalTexto;
  $('#abertura').classList.add('fim'); $('#abertura').classList.remove('some'); festa = 1;
}
$('#estrela').onclick = () => {
  if (!B.classList.contains('escuro')) return tempo();
  $('#estrela').setAttribute('aria-label', 'Desde quando a gente se conhece'); B.classList.remove('escuro'); $('#cena').classList.add('aceso'); $('#abertura').classList.add('some');
  Object.values(botoes).forEach(b => b.tabIndex = 0); $('#som').hidden = false; dica(); toca();
};

// Luzes da árvore e neve
const cl = $('#luzes'), cn = $('#neve'), L = cl.getContext('2d'), N = cn.getContext('2d'); let W, H, w, h, flocos = [], luz = [], sprite = {};
let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
for (let v = 0; v < 8; v++) { const n = 7 + v * 3; for (let k = 0; k < n; k++) { // fios em curva, mais largos embaixo
  const u = k / (n - 1) * 2 - 1, t = .1 + v * .115, larg = G.meia * t * .86;
  luz.push({ x: 50 + u * larg + (r() - .5) * 1.6, y: G.topo + (G.base - G.topo) * (t + .035 * (1 - u * u) + u * .022) + (r() - .5) * .8, t, f: r() * 6.3, v: .5 + r(), z: .75 + r() * .6 }) } }
const g = document.createElement('canvas'); g.width = g.height = 64; { const x = g.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fffbe8'); q.addColorStop(.12, '#ffe7a6'); q.addColorStop(.3, '#ffc65c66'); q.addColorStop(1, '#ffb84000'); x.fillStyle = q; x.fillRect(0, 0, 64, 64) }
function mede() {
  const d = Math.min(devicePixelRatio || 1, 2), c = $('#cena').getBoundingClientRect();
  W = c.width; H = c.height; w = innerWidth; h = innerHeight; cl.width = W * d; cl.height = H * d; cn.width = w * d; cn.height = h * d; L.setTransform(d, 0, 0, d, 0, 0); N.setTransform(d, 0, 0, d, 0, 0);
  flocos = Array.from({ length: Math.min(110, w * h / 4200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: .7 + Math.random() ** 2 * 2.3, f: Math.random() * 6 }));
}
addEventListener('resize', mede); mede();
let ant = 0;
function quadro(t) {
  const dt = Math.min(.05, (t - ant) / 1000 || 0); ant = t; t /= 1000;
  if (!B.classList.contains('escuro')) brilho = Math.min(1.3, brilho + dt / 2.4);
  if (!jan.open || calmo) {
    L.clearRect(0, 0, W, H); L.globalCompositeOperation = 'lighter';
    for (const p of luz) { const a = Math.max(0, Math.min(1, (brilho - p.t) * 5)); if (!a) continue; const z = W * .042 * p.z * (festa ? 1.25 : 1); L.globalAlpha = a * (calmo ? .85 : .66 + .34 * Math.sin(t * p.v * 1.8 + p.f)); L.drawImage(g, p.x / 100 * W - z / 2, p.y / 100 * H - z / 2, z, z) }
    N.clearRect(0, 0, w, h); N.fillStyle = '#fff';
    for (const f of flocos) { if (!calmo) { f.y += (12 + f.r * 13) * dt; f.x += Math.sin(t * .6 + f.f) * 9 * dt; if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w } } N.globalAlpha = .28 + f.r * .18; N.beginPath(); N.arc(f.x, f.y, f.r, 0, 7); N.fill() }
  }
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

// Caixinha de música: "Noite Feliz" (Gruber, 1818, domínio público), tocada por código
const F1 = 'G4 1.5 A4 .5 G4 1 E4 3 ', F2 = 'A4 2 A4 1 C5 1.5 B4 .5 A4 1 ' + F1;
const mel = (F1 + F1 + 'D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 ' + F2 + F2 + 'D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1.5 G4 .5 E4 1 G4 1.5 F4 .5 D4 1 C4 6').split(' ');
const ac = 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' '), AC = { C: ['C3', 'G3', 'E4'], G: ['G2', 'D3', 'B3'], F: ['F2', 'C3', 'A3'] };
const hz = n => 440 * 2 ** (('C D EF G A B'.indexOf(n[0]) - 9 + (n[1] - 4) * 12) / 12);
let A, mestre, prox = 0;
function nota(n, t, vol) {
  for (const [m, v, d] of [[1, 1, 2.6], [3.01, .16, .8], [5.4, .05, .3]]) { const o = A.createOscillator(), q = A.createGain(); o.frequency.value = hz(n) * m; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(vol * v, t + .008); q.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q).connect(mestre); o.start(t); o.stop(t + d) }
}
function volta() {
  const b = .62; let t = prox;
  for (let i = 0; i < mel.length; i += 2) { nota(mel[i][0] + (+mel[i][1] + 1), t, .16); t += mel[i + 1] * b }
  ac.forEach((c, k) => AC[c].forEach((n, j) => nota(n[0] + (+n[1] + 1), prox + (k * 3 + j) * b, .05)));
  prox = t + 1.5; setTimeout(volta, Math.max(0, (prox - A.currentTime - 3) * 1000));
}
// a caixinha cala no mudo, com a aba escondida ou enquanto a música dela está aberta
function som() { if (A) $('#som').classList.contains('mudo') || document.hidden || cont.querySelector('iframe') ? A.suspend() : A.resume() }
function toca() {
  try { A = new (window.AudioContext || webkitAudioContext)(); mestre = A.createGain(); mestre.gain.value = .75; const e = A.createDelay(); e.delayTime.value = .31; const q = A.createGain(); q.gain.value = .24; mestre.connect(A.destination); mestre.connect(e); e.connect(q); q.connect(e); q.connect(A.destination); prox = A.currentTime + .5; volta() } catch (x) { $('#som').hidden = true }
}
$('#som').onclick = e => { const m = e.currentTarget.classList.toggle('mudo'); som(); e.currentTarget.setAttribute('aria-label', m ? 'Ligar a música' : 'Desligar a música') };
document.addEventListener('visibilitychange', () => { som() });
