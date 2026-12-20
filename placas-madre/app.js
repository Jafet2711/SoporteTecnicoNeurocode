'use strict';
{
/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = (n, f) => { try { f(); } catch (e) { console.error('[' + n + ']', e); } };
const L = {1: ['l1', 'Básico'], 2: ['l2', 'Intermedio'], 3: ['l3', 'Avanzado']};
const C = {navy: '#0f2547', n2: '#1a3a6e', n3: '#13305c', n4: '#24497f', gold: '#c9a227', gold2: '#e2bd45', ok: '#2fae84', okl: '#5fd1a8', bad: '#d05050', badl: '#ff7b7b', txt: '#d6deeb', mut: '#9fb0cc', blue: '#7fb0ff', white: '#ffffff'};
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* grupo de botones tipo "uno activo" */
function group(el, fn) {
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    $$('button', el).forEach(x => x.classList.toggle('on', x === b));
    fn(b);
  });
}
function say(el, html, cls = '') { el.className = 'say' + (cls ? ' ' + cls : ''); el.innerHTML = html; }
const style = document.createElement('style');
style.textContent = '.shake{animation:shk .45s}@keyframes shk{0%,100%{translate:0 0}20%{translate:-6px 0}40%{translate:6px 0}60%{translate:-4px 0}80%{translate:4px 0}}';
document.head.append(style);

/* ================= placa dibujada (portada y práctica) ================= */
const comps = [
 {id:'cpu',n:'Zócalo principal',lv:1,t:'socket',r:[[118,72,140,140]],d:'El zócalo fija el chip principal a la placa y alinea sus contactos.'},
 {id:'dimm',n:'Ranuras DIMM',lv:1,t:'dimm',r:[[318,16,12,236],[338,16,12,236],[358,16,12,236],[378,16,12,236]],d:'Estas ranuras largas tienen una muesca que marca la orientación del módulo.'},
 {id:'pcie16',n:'Ranuras PCIe x16',lv:1,t:'slot',r:[[56,262,300,16],[56,404,300,16]],d:'La ranura de expansión larga admite tarjetas PCIe. Consulta el manual para conocer los carriles disponibles.'},
 {id:'m2',n:'Ranuras M.2',lv:2,t:'m2',r:[[104,292,220,26],[150,362,220,26]],d:'El conector M.2 queda paralelo a la placa. Los puntos de fijación indican las longitudes admitidas.'},
 {id:'pcie1',n:'Ranura PCIe x1',lv:2,t:'slot',r:[[56,336,80,12]],d:'Esta ranura corta ofrece un carril de expansión.'},
 {id:'chipset',n:'Chipset',lv:2,t:'fins',r:[[404,320,84,84]],d:'Gestiona la comunicación de varios puertos y ranuras de la placa.'},
 {id:'vrm',n:'VRM y disipadores',lv:3,t:'fins',r:[[62,8,196,40],[50,56,42,184]],d:'El regulador de voltaje estabiliza la alimentación de los circuitos. Las aletas ayudan a disipar calor.'},
 {id:'eps',n:'Conector EPS 8 pines',lv:1,t:'pins',r:[[12,10,44,20]],d:'Entrada auxiliar de alimentación situada junto al borde superior.'},
 {id:'atx24',n:'Conector ATX 24 pines',lv:1,t:'pins',r:[[574,82,24,120]],d:'Es la entrada principal de alimentación de la placa ATX.'},
 {id:'io',n:'Panel trasero (I/O)',lv:1,t:'io',r:[[4,40,40,215]],d:'Agrupa los puertos externos de la placa en un mismo borde.'},
 {id:'sata',n:'Puertos SATA',lv:1,t:'sata',r:[[568,300,30,18],[568,322,30,18],[568,344,30,18],[568,366,30,18]],d:'Conectores de datos con una guía en forma de L.'},
 {id:'cmos',n:'Pila CMOS',lv:1,t:'batt',c:[520,262,18],d:'Mantiene el reloj de la placa cuando el equipo está desconectado.'},
 {id:'bios',n:'Chip del firmware (BIOS/UEFI)',lv:3,t:'chip',r:[[506,300,22,18]],d:'Contiene el firmware que inicializa la placa durante el arranque.'},
 {id:'debug',n:'LED de diagnóstico',lv:2,t:'leds',r:[[540,30,22,60]],d:'Indican en qué etapa se detuvo el arranque. Consulta la leyenda del fabricante.'},
 {id:'fan',n:'Headers de ventilador',lv:2,t:'pins',r:[[272,16,30,12],[292,466,30,12]],d:'Conectores de tres o cuatro pines para alimentación y control de ventilación.'},
 {id:'usb3',n:'Header USB 3.x',lv:2,t:'pins',r:[[576,214,22,52]],d:'Conecta los puertos USB frontales a la placa.'},
 {id:'audio',n:'Códec de audio',lv:2,t:'chip',r:[[14,370,30,30]],d:'Convierte señales digitales de audio en analógicas y viceversa.'},
 {id:'hdaudio',n:'Header de audio frontal',lv:2,t:'pins',r:[[14,456,36,14]],d:'Lleva las señales de audio al panel frontal.'},
 {id:'rgb',n:'Headers RGB / ARGB',lv:3,t:'pins',r:[[340,458,34,14]],d:'Comprueba el voltaje indicado en la placa. RGB de 12 V y ARGB de 5 V son incompatibles.'},
 {id:'usb2',n:'Headers USB 2.0',lv:2,t:'pins',r:[[392,458,34,14],[434,458,34,14]],d:'Permiten conectar puertos USB 2.0 internos.'},
 {id:'fp',n:'Panel frontal (F_PANEL)',lv:1,t:'pins',r:[[530,456,48,16]],d:'Agrupa los pines de los botones de encendido y reinicio y de los indicadores luminosos.'},
];
const byId = Object.fromEntries(comps.map(c => [c.id, c]));

function shape(t, [x, y, w, h]) {
  switch (t) {
    case 'slot': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#c8ccd6"/><rect x="${x+4}" y="${y+h/2-1.5}" width="${w-8}" height="3" fill="#2a3448"/><rect x="${x+w*.22}" y="${y}" width="3" height="${h}" fill="#9aa3b4"/>`;
    case 'dimm': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#1b2b4a" stroke="#41598a"/><rect x="${x+w/2-1}" y="${y+6}" width="2" height="${h-12}" fill="#0b1426"/><rect x="${x}" y="${y}" width="${w}" height="8" fill="#8fa0bf"/><rect x="${x}" y="${y+h-8}" width="${w}" height="8" fill="#8fa0bf"/>`;
    case 'fins': { let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#3a4b66"/>`; if (w > h) { for (let i = x + 6; i < x + w - 4; i += 8) s += `<rect x="${i}" y="${y+4}" width="4" height="${h-8}" rx="1" fill="#5d7194"/>`; } else { for (let i = y + 6; i < y + h - 4; i += 8) s += `<rect x="${x+4}" y="${i}" width="${w-8}" height="4" rx="1" fill="#5d7194"/>`; } return s; }
    case 'socket': { let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#b9bec9"/><rect x="${x+14}" y="${y+14}" width="${w-28}" height="${h-28}" rx="3" fill="#1c2232"/>`; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) s += `<circle cx="${x+24+i*11.5}" cy="${y+24+j*11.5}" r="1.6" fill="#c9a227"/>`; return s + `<path d="M${x+16} ${y+h-16} l10 0 l-10 -10z" fill="#e2bd45"/><rect x="${x+w}" y="${y+20}" width="6" height="${h-30}" rx="2" fill="#8d94a3"/>`; }
    case 'pins': { let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#0b0f18"/>`; for (let i = x + 4; i < x + w - 2; i += 7) for (let j = y + 4; j < y + h - 2; j += 7) s += `<rect x="${i}" y="${j}" width="3" height="3" fill="#c9a227"/>`; return s; }
    case 'm2': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#24395e" stroke="#5d7194"/><path d="M${x+10} ${y+h/2} h${w-30}" stroke="#7489ad" stroke-width="2" stroke-dasharray="6 6"/><circle cx="${x+w-8}" cy="${y+h/2}" r="4" fill="#c8ccd6"/>`;
    case 'chip': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#0b0f18"/><circle cx="${x+4}" cy="${y+4}" r="1.5" fill="#56627a"/>`;
    case 'sata': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#1a1d24"/><rect x="${x+4}" y="${y+5}" width="${w-12}" height="${h-10}" fill="#3b414f"/>`;
    case 'io': { let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#a9b1c0"/>`; const p = [['#1c2232',22],['#2f6fd8',16],['#2f6fd8',16],['#d14b4b',16],['#1c2232',24],['#c9a227',10],['#2fae84',10],['#d9709d',10]]; let yy = y + 8; for (const [c, hh] of p) { s += `<rect x="${x+8}" y="${yy}" width="${w-16}" height="${hh}" rx="2" fill="${c}"/>`; yy += hh + 7; } return s; }
    case 'leds': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#0b0f18"/>` + ['#d05050','#e0a800','#ffffff','#2fae84'].map((c, i) => `<circle class="${reduce ? '' : 'blink'}" style="animation-delay:${i*.4}s" cx="${x+w/2}" cy="${y+10+i*13}" r="4" fill="${c}"/>`).join('');
  }
  return '';
}
function drawBoard(svg, plain) {
  let s = `<defs><linearGradient id="pcb${svg.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#143060"/><stop offset="1" stop-color="#0c1f40"/></linearGradient></defs>`;
  s += `<rect x="0" y="0" width="610" height="488" rx="10" fill="url(#pcb${svg.id})"/>`;
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const x = r() * 600, y = r() * 480, l = 30 + r() * 90; s += `<path d="M${x} ${y} h${l} l12 12 v${20 + r() * 40}" fill="none" stroke="#22457e" stroke-width="1.2" opacity=".55"/>`; }
  [[12,8],[598,8],[12,478],[598,478],[300,240],[598,260]].forEach(([cx, cy]) => s += `<circle cx="${cx}" cy="${cy}" r="5" fill="#c8ccd6" stroke="#8d94a3"/>`);
  s += `<path d="M6 352 H70 V440 H6" fill="none" stroke="#e2bd45" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>`;
  for (const c of comps) {
    let inner = '', hl = '';
    if (c.c) { const [cx, cy, rr] = c.c; inner = `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="#c8ccd6"/><circle cx="${cx}" cy="${cy}" r="${rr-4}" fill="#e3e6ec" stroke="#9aa3b4"/><text x="${cx}" y="${cy+4}" text-anchor="middle" font-size="10" font-family="Inter" fill="#56627a">+</text>`; hl = `<circle class="hl" cx="${cx}" cy="${cy}" r="${rr+4}"/>`; }
    else for (const q of c.r) { inner += shape(c.t, q); hl += `<rect class="hl" x="${q[0]-4}" y="${q[1]-4}" width="${q[2]+8}" height="${q[3]+8}" rx="5"/>`; }
    s += plain ? `<g data-id="${c.id}">${inner}</g>` : `<g class="comp" data-id="${c.id}" tabindex="0" role="button" aria-label="${c.n}">${inner}${hl}</g>`;
  }
  svg.innerHTML = s;
}

safe('portada', () => {
  const board = $('#board');
  drawBoard(board);
  $('#chips').innerHTML = comps.map(c => `<button class="chip" id="chip-${c.id}" data-id="${c.id}">${c.n}</button>`).join('');
  const select = id => {
    const c = byId[id];
    board.classList.add('dim');
    $$('.comp', board).forEach(g => g.classList.toggle('sel', g.dataset.id === id));
    $$('#chips .chip').forEach(b => b.classList.toggle('on', b.dataset.id === id));
    $('#panel').innerHTML = `<span class="lvl ${L[c.lv][0]}">${L[c.lv][1]}</span><h3 style="font-size:24px;margin-bottom:10px">${c.n}</h3><p style="margin:0">${c.d}</p>`;
  };
  board.addEventListener('click', e => { const g = e.target.closest('.comp'); if (g) select(g.dataset.id); });
  board.addEventListener('keydown', e => { const g = e.target.closest('.comp'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(g.dataset.id); } });
  $('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) select(b.dataset.id); });
  select('io');
});

/* ================= 2. formatos ================= */
safe('formatos', () => {
  const B = [{id: 'itx', n: 'Mini-ITX', w: 170, h: 170, slots: 1}, {id: 'matx', n: 'Micro-ATX', w: 244, h: 244, slots: 3}, {id: 'atx', n: 'ATX', w: 305, h: 244, slots: 4}, {id: 'eatx', n: 'E-ATX', w: 305, h: 330, slots: 5}];
  const K = [{id: 'k-itx', n: 'Mini-ITX', w: 186, h: 186, max: 0}, {id: 'k-matx', n: 'Micro-ATX', w: 258, h: 258, max: 1}, {id: 'k-atx', n: 'Torre ATX', w: 318, h: 280, max: 2}, {id: 'k-full', n: 'Torre grande', w: 318, h: 350, max: 3}];
  const HOLES = [[10, 10], [160, 10], [10, 160], [160, 160], [234, 10], [234, 160], [10, 234], [160, 234], [234, 234], [295, 10], [295, 160], [295, 234], [10, 320], [160, 320], [295, 320]];
  const inside = (b, [x, y]) => x < b.w && y < b.h;
  let bi = 2, ki = 2;
  $('#ffb').innerHTML = B.map((b, i) => `<button class="btn${i === bi ? ' on' : ''}" id="ff-${b.id}" data-i="${i}">${b.n}</button>`).join('');
  $('#ffc').innerHTML = K.map((k, i) => `<button class="btn${i === ki ? ' on' : ''}" id="ff-${k.id}" data-i="${i}">${k.n}</button>`).join('');
  const svg = $('#ffsvg'), sayEl = $('#ffsay');
  const OX = 40, OY = 46;
  function draw() {
    const b = B[bi], k = K[ki], fits = bi <= k.max;
    const caseHoles = HOLES.filter(h => inside(B[k.max], h));
    let s = `<rect x="${OX - 14}" y="${OY - 14}" width="${k.w + 28}" height="${k.h + 28}" rx="12" fill="#13305c" stroke="#2c5290" stroke-width="2"/>`;
    s += `<rect x="${OX}" y="${OY}" width="${k.w}" height="${k.h}" rx="4" fill="#0b1730"/>`;
    s += `<rect x="${OX - 14}" y="${OY + 10}" width="10" height="${Math.min(150, k.h - 20)}" rx="2" fill="${C.gold}"/>`;
    s += `<text x="${OX - 4}" y="${OY - 22}" font-size="13" font-family="Inter" fill="${C.mut}">Gabinete ${k.n} · panel trasero en amarillo</text>`;
    caseHoles.forEach(([x, y]) => s += `<circle cx="${OX + x}" cy="${OY + y}" r="5" fill="#8d94a3"/>`);
    let g = `<rect x="0" y="0" width="${b.w}" height="${b.h}" rx="4" fill="${fits ? '#1a3a6e' : '#5a2430'}" stroke="${fits ? C.okl : C.badl}" stroke-width="2" opacity=".95"/>`;
    g += `<rect x="${b.w * .18}" y="18" width="46" height="46" rx="3" fill="#b9bec9"/>`;
    for (let i = 0; i < Math.min(4, b.slots); i++) g += `<rect x="10" y="${84 + i * 30}" width="${Math.min(b.w - 30, 200)}" height="7" rx="2" fill="#c8ccd6" opacity="${84 + i * 30 < b.h - 12 ? 1 : 0}"/>`;
    g += `<rect x="${Math.min(b.w - 40, 150)}" y="12" width="6" height="${Math.min(70, b.h - 30)}" fill="#41598a"/><rect x="${Math.min(b.w - 30, 160)}" y="12" width="6" height="${Math.min(70, b.h - 30)}" fill="#41598a"/>`;
    HOLES.filter(h => inside(b, h)).forEach(([x, y]) => { const ok = fits && caseHoles.some(c => c[0] === x && c[1] === y); g += `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${ok ? C.okl : '#c8ccd6'}" stroke-width="2.5"/>`; });
    g += `<text x="${b.w - 8}" y="${b.h - 10}" text-anchor="end" font-size="15" font-weight="700" font-family="Outfit" fill="#fff">${b.n}</text>`;
    s += `<g id="ffboard" style="transition:transform .9s cubic-bezier(.2,.8,.25,1);transform:translate(${OX + 4}px,-420px)">${g}</g>`;
    svg.innerHTML = s;
    const el = $('#ffboard', svg);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = `translate(${OX + 4}px,${OY + 4}px)`; }));
    setTimeout(() => { if (!fits) { el.classList.remove('shake'); void el.getBBox(); el.classList.add('shake'); } }, reduce ? 0 : 900);
    if (fits) say(sayEl, `<b>¡Cabe!</b> Los agujeros de la placa ${b.n} (círculos verdes) coinciden con los separadores del gabinete ${k.n}.${bi < k.max ? ' Sobra espacio: el gabinete trae separadores para placas más grandes que quedan sin usar.' : ''}`, 'ok');
    else say(sayEl, `<b>No cabe.</b> La placa ${b.n} mide ${b.w} × ${b.h} mm y el espacio del gabinete ${k.n} es de unos ${k.w} × ${k.h} mm. Necesitas un gabinete igual o más grande que el formato de la placa.`, 'no');
  }
  group($('#ffb'), b => { bi = +b.dataset.i; draw(); });
  group($('#ffc'), b => { ki = +b.dataset.i; draw(); });
  draw();
});

/* ================= 11. panel trasero ================= */
safe('io', () => {
  const P = [
    {id: 'flash', x: 14, y: 26, w: 30, h: 30, r: 15, col: '#c9a227', t: '<b>BIOS Flashback:</b> Actualiza el firmware mediante el puerto USB indicado por el fabricante.'},
    {id: 'cmos', x: 14, y: 72, w: 30, h: 30, r: 15, col: '#d05050', t: '<b>Clear CMOS:</b> borra la configuración del UEFI y vuelve a la de fábrica. Úsalo si un overclock o el XMP dejan el equipo sin arrancar.'},
    {id: 'usb2', x: 60, y: 22, w: 34, h: 14, col: '#1c2232', t: '<b>USB 2.0</b> (480 Mb/s): suficiente para teclado y ratón. Deja libres los puertos rápidos.', n: 2, dy: 22},
    {id: 'usb5', x: 60, y: 76, w: 34, h: 14, col: '#2f6fd8', t: '<b>USB-A 5 Gb/s</b> (USB 3.2 Gen 1). El azul es una costumbre de los fabricantes, no una regla.', n: 2, dy: 22},
    {id: 'hdmi', x: 112, y: 26, w: 56, h: 22, col: '#1c2232', t: '<b>HDMI:</b> Salida digital de audio y video.'},
    {id: 'dp', x: 112, y: 70, w: 56, h: 22, col: '#1c2232', t: '<b>DisplayPort:</b> Salida digital para monitores compatibles.'},
    {id: 'usb10', x: 186, y: 22, w: 34, h: 14, col: '#d14b4b', t: '<b>USB-A 10 Gb/s</b> (USB 3.2 Gen 2): para discos externos rápidos.', n: 2, dy: 22},
    {id: 'usbc', x: 186, y: 84, w: 34, h: 12, r: 6, col: '#1c2232', t: '<b>USB-C:</b> conector reversible. Puede ser de 10, 20 o 40 Gb/s (USB4); el manual dice cuál es.', n: 2, dy: 24},
    {id: 'lan', x: 240, y: 20, w: 46, h: 40, col: '#1c2232', t: '<b>Red RJ45 (Ethernet):</b> hoy es común a 2,5 Gb/s. Más estable y con menos retraso que el Wi-Fi.'},
    {id: 'usb5b', x: 246, y: 76, w: 34, h: 14, col: '#2f6fd8', t: '<b>USB-A 5 Gb/s</b> junto a la red: muchas placas los agrupan así.', n: 2, dy: 22},
    {id: 'wifi', x: 312, y: 40, w: 30, h: 30, r: 15, col: '#c8ccd6', t: '<b>Antenas Wi-Fi y Bluetooth:</b> sin las antenas atornilladas la señal es muy débil.', n: 2, dx: 44},
    {id: 'audio', x: 520, y: 18, w: 28, h: 28, r: 14, col: '#6cc04a', t: '<b>Audio:</b> verde = salida para bocinas o audífonos, rosa = micrófono, azul = entrada de línea.', n: 3, dy: 40, cols: ['#6cc04a', '#e07aa6', '#4b8fe0']},
    {id: 'spdif', x: 572, y: 24, w: 30, h: 22, col: '#1c2232', t: '<b>Óptico S/PDIF:</b> audio digital por luz hacia un equipo de sonido.'}
  ];
  let s = `<rect x="2" y="2" width="636" height="146" rx="10" fill="#c8ccd6"/><rect x="8" y="8" width="624" height="134" rx="8" fill="#a9b1c0"/>`;
  for (const p of P) {
    let inner = '';
    for (let i = 0; i < (p.n || 1); i++) {
      const x = p.x + (p.dx || 0) * i, y = p.y + (p.dy || 0) * i, col = p.cols ? p.cols[i] : p.col;
      inner += p.r && p.w === p.h ? `<circle cx="${x + p.r}" cy="${y + p.r}" r="${p.r}" fill="${col}" stroke="#56627a" stroke-width="1"/><circle cx="${x + p.r}" cy="${y + p.r}" r="${p.r * .35}" fill="#0b0f18"/>` : `<rect x="${x}" y="${y}" width="${p.w}" height="${p.h}" rx="${p.r || 3}" fill="${col}" stroke="#56627a" stroke-width="1"/>`;
      if (p.id === 'lan') inner += `<rect x="${x + 10}" y="${y + 6}" width="${p.w - 20}" height="10" fill="#0b0f18"/><circle cx="${x + 6}" cy="${y + 6}" r="2.5" fill="#2fae84"/><circle cx="${x + p.w - 6}" cy="${y + 6}" r="2.5" fill="#e0a800"/>`;
    }
    s += `<g class="port" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.t.replace(/<[^>]+>/g, '').split(':')[0]}">${inner}</g>`;
  }
  s += `<text x="320" y="128" text-anchor="middle" font-size="13" font-family="Inter" fill="#0d1626">Toca cada puerto</text>`;
  $('#iosvg').innerHTML = s;
  const pick = g => { $$('#iosvg .port').forEach(x => x.classList.toggle('on', x === g)); say($('#iosay'), P.find(p => p.id === g.dataset.id).t); };
  $('#iosvg').addEventListener('click', e => { const g = e.target.closest('.port'); if (g) pick(g); });
  $('#iosvg').addEventListener('keydown', e => { const g = e.target.closest('.port'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g); } });
});

/* ================= 12. panel frontal ================= */
safe('fpanel', () => {
  const CAB = [{id: 'pw', n: 'POWER SW', col: '#e46a4f', cls: 'c1', ok: 6}, {id: 'rs', n: 'RESET SW', col: '#3c8dff', cls: 'c2', ok: 5}, {id: 'hd', n: 'HDD LED', col: '#5fd1a8', cls: 'c3', ok: 1, led: true}, {id: 'pl', n: 'POWER LED', col: '#d26bd6', cls: 'c4', ok: 2, led: true}];
  const TOP = [2, 4, 6, 8, 10], BOT = [1, 3, 5, 7, 9];
  let sel = null, place = {}, flip = {};
  const occ = () => { const o = {}; for (const id in place) { o[place[id]] = id; o[place[id] + 2] = id; } return o; };
  function render() {
    const o = occ();
    $('#fppins').innerHTML = [...TOP, ...BOT].map(n => {
      const id = o[n], c = CAB.find(x => x.id === id);
      let plus = '';
      if (c && c.led) plus = (n === place[id]) !== !!flip[id] ? '+' : '−';
      return `<button class="pin${n === 10 ? ' none' : ''}${c ? ' ' + c.cls : ''}" id="pin-${n}" data-n="${n}" aria-label="Pin ${n}${c ? ', ' + c.n : ''}"><i></i><small>${plus || n}</small></button>`;
    }).join('');
    $('#fpcables').innerHTML = CAB.map(c => `<button class="cable${sel === c.id ? ' sel' : ''}${place[c.id] ? ' used' : ''}" id="cab-${c.id}" data-id="${c.id}" style="background:${c.col}">${c.n}${place[c.id] ? ' ✓' : ''}</button>`).join('');
  }
  $('#fpcables').addEventListener('click', e => { const b = e.target.closest('.cable'); if (!b) return; sel = b.dataset.id; delete place[sel]; render(); say($('#fpsay'), `Elegiste <b>${CAB.find(c => c.id === sel).n}</b>. Toca el pin donde empieza.`); });
  $('#fppins').addEventListener('click', e => {
    const b = e.target.closest('.pin'); if (!b || !sel) return;
    const n = +b.dataset.n, o = occ();
    if (n === 10 || n === 9 || n === 8 || !(n + 2 <= 9 || [2, 4, 6].includes(n))) { say($('#fpsay'), 'Ahí no cabe: el cable ocupa este pin y el siguiente de la misma fila.', 'no'); return; }
    if ((o[n] && o[n] !== sel) || (o[n + 2] && o[n + 2] !== sel)) { say($('#fpsay'), 'Esos pines ya están ocupados.', 'no'); return; }
    place[sel] = n; const c = CAB.find(x => x.id === sel); sel = null; render();
    say($('#fpsay'), `Conectaste <b>${c.n}</b> en los pines ${n} y ${n + 2}.${c.led ? ' El + quedó en el pin ' + (flip[c.id] ? n + 2 : n) + '.' : ''}`);
  });
  $('#fpflip').onclick = () => {
    const id = sel || Object.keys(place).reverse().find(k => CAB.find(c => c.id === k).led);
    const c = CAB.find(x => x.id === id);
    if (!c || !c.led) { say($('#fpsay'), 'Elige primero un cable de LED (HDD LED o POWER LED).'); return; }
    flip[id] = !flip[id]; render(); say($('#fpsay'), `Invertiste <b>${c.n}</b>.`);
  };
  $('#fpreset').onclick = () => { sel = null; place = {}; flip = {}; render(); $('#ledpw').style.background = ''; $('#ledhd').style.background = ''; $('#fpstate').textContent = 'Equipo apagado'; say($('#fpsay'), 'Elige un cable para empezar.'); };
  $('#fptest').onclick = () => {
    const res = [], on = place.pw === 6;
    const ledOk = id => place[id] === CAB.find(c => c.id === id).ok && !flip[id];
    res.push(on ? '✓ <b>POWER SW</b> en 6-8: al pulsar el botón, la placa enciende.' : place.pw ? `✗ <b>POWER SW</b> está en ${place.pw}-${place.pw + 2}; el encendido va en <b>6 y 8</b>. Pulsas el botón y no pasa nada.` : '✗ Falta conectar <b>POWER SW</b>: el botón no hace nada.');
    if (place.rs === 5) res.push('✓ <b>RESET SW</b> en 5-7.'); else res.push(place.rs ? `✗ <b>RESET SW</b> va en <b>5 y 7</b>.` : '✗ Falta <b>RESET SW</b> (el equipo funciona igual, pero sin botón de reinicio).');
    for (const id of ['pl', 'hd']) {
      const c = CAB.find(x => x.id === id), pins = c.ok + '-' + (c.ok + 2);
      if (ledOk(id)) res.push(`✓ <b>${c.n}</b> en ${pins} con el + en el pin ${c.ok}.`);
      else if (place[id] === c.ok) res.push(`✗ <b>${c.n}</b> está al revés: un LED es un diodo y solo deja pasar la corriente en un sentido. No se daña, pero no enciende.`);
      else res.push(place[id] ? `✗ <b>${c.n}</b> va en <b>${pins}</b>, con el + en el pin ${c.ok}.` : `✗ Falta <b>${c.n}</b>.`);
    }
    $('#ledpw').style.background = on && ledOk('pl') ? C.okl : '';
    $('#ledhd').style.background = '';
    $('#ledhd').classList.toggle('blink', on && ledOk('hd'));
    if (on && ledOk('hd')) $('#ledhd').style.background = C.gold2;
    $('#fpstate').textContent = on ? 'Equipo encendido' : 'Equipo apagado';
    const all = on && place.rs === 5 && ledOk('pl') && ledOk('hd');
    say($('#fpsay'), (all ? '<b>¡Perfecto!</b> Todo conectado como el estándar de Intel que usan casi todas las placas.<br>' : '') + res.join('<br>'), all ? 'ok' : on ? '' : 'no');
  };
  render();
});

/* ================= navegación ================= */
safe('nav', () => {
  const links = $$('#navwrap a[href^="#"]'), secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const on = () => {
    const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    $('#bar').style.width = p * 100 + '%';
    let cur = 0; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 120) cur = i; });
    links.forEach((a, i) => a.classList.toggle('cur', i === cur));
  };
  addEventListener('scroll', on, {passive: true}); on();
});

safe('p1', () => {
  const b2 = $('#board2'); drawBoard(b2);
  const ids = comps.map(c => c.id);
  let points = 0;
  let rounds = [], ri = 0, busy = false;
  const ask = () => { $('#p1pts').textContent = `${points} / 8`; $('#p1q').innerHTML = ri >= 8 ? `¡Terminaste! Acertaste <span>${points} de 8</span>.` : `${ri + 1} de 8 · Toca: <span>${byId[rounds[ri]].n}</span>`; };
  const reset = () => { if (busy) return; rounds = shuffle(ids).slice(0, 8); ri = 0; points = 0; busy = false; $$('.comp', b2).forEach(g => g.classList.remove('good', 'miss')); $('#p1fb').textContent = ''; ask(); };
  const pick = id => {
    if (busy || ri >= 8) return; busy = true;
    const want = rounds[ri], gw = $(`.comp[data-id="${want}"]`, b2), gp = $(`.comp[data-id="${id}"]`, b2), fb = $('#p1fb');
    if (id === want) { points++; gw.classList.add('good'); fb.className = 'fb ok'; fb.textContent = '¡Correcto! ' + byId[want].d; }
    else { gp.classList.add('miss'); gw.classList.add('good'); fb.className = 'fb no'; fb.textContent = `Eso es: ${byId[id].n}. Lo que buscabas está marcado en verde.`; }
    setTimeout(() => { gw.classList.remove('good'); gp.classList.remove('miss'); ri++; busy = false; ask(); }, reduce ? 500 : 1500);
  };
  b2.addEventListener('click', e => { const g = e.target.closest('.comp'); if (g) pick(g.dataset.id); });
  b2.addEventListener('keydown', e => { const g = e.target.closest('.comp'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.id); } });
  $('#resetAll').addEventListener('click', reset);
  reset();
});
}
