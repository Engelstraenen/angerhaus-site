// 3D → Foto → Diagramm: Kameraflug in Wohnung 2.1, das Foto wächst aus dem Fenster, seine Plan-Linien stellen sich als Achse und Balken auf.
(() => {
  const $ = id => document.getElementById(id), sec = $('top'), stage = sec.querySelector('.stage'), foto = $('raumfoto'), svg = $('linien'), text = $('raumt'), chart = $('chart'), calcH = document.querySelector('.calc-h'), inhalt = calcH.querySelector('.in');
  const css = getComputedStyle(document.documentElement), S = window.STRECKE = Object.fromEntries(['film', 'haus', 'flug', 'foto', 'halt', 'weg', 'lesen', 'hin', 'voll', 'aus'].map(n => [n, +css.getPropertyValue('--' + n)]));
  S.einheit = () => (sec.offsetHeight - stage.offsetHeight) / (S.film + S.haus + S.flug + S.foto + S.halt + S.weg);          // 1svh in Pixeln
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, klemme = v => Math.min(1, Math.max(0, v)), weich = t => t * t * t * (t * (6 * t - 15) + 10), phase = (p, a, b) => weich(klemme((p - a) / (b - a))), misch = (a, b, t) => a + (b - a) * t;
  let W = 0, H = 0, B = null;

  // Foto-Maße: quer 1600×900, hoch 450×800, dazu die Lage des Fensters im Foto und die Kamera, aus der das Foto (ungefähr) aufgenommen ist
  const FOTO = { quer: { b: 1600, h: 900, fenster: [[368, 112], [935, 165], [925, 431], [368, 500]], f: 720, cy: 327, a: 197, hoehe: 1.3, plan: { r: .9, d: 2.5, m: .142 } },
    hoch: { b: 450, h: 800, fenster: [[38, 118], [344, 143], [344, 365], [38, 392]], f: 540, cy: 302, a: 187, hoehe: 1.3, plan: { r: -.02, d: 2.08, m: .084 } } };
  const art = () => matchMedia('(max-width:767px) and (orientation:portrait)').matches ? 'hoch' : 'quer';
  const lage = F => { const c = Math.max(W / F.b, H / F.h); return { c, x: (W - F.b * c) / 2, y: (H - F.h * c) / 2 }; };

  // Abbildung Viereck → Viereck als CSS-Matrix
  function matrix(q, z) {
    const A = [], b = []; q.forEach(([x, y], i) => { const [u, v] = z[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(u, v); });
    for (let i = 0; i < 8; i++) { let m = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      for (let j = 0; j < 8; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 8; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } }
    const h = b.map((v, i) => v / A[i][i]); return `matrix3d(${[h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map(v => +v.toFixed(8)).join()})`;
  }

  // Grundriss von 2.1: fünf Räume werden die fünf Balken, Flur, Bad und Umriss die Achse
  const R = PLAN.R.raeume, BALKEN = ['Zimmer 2', 'Schlafen', 'Zimmer 1', 'Kochen', 'Wohnen'], ACHSE = ['Flur', 'Bad'], I = .09;
  const NS = 'http://www.w3.org/2000/svg', neu = (dick, breit) => { const p = document.createElementNS(NS, 'polygon'); p.setAttribute('fill', 'none'); p.dataset.breit = breit; svg.append(p); return p; };
  const formen = [...BALKEN, ...ACHSE, 'Umriss'].map((n, i) => { const schein = neu(1, 9), linie = neu(0, 2); schein.style.opacity = .22; const r = R.find(q => q[0] === n);
    return { n, i, schein, linie, ecken: r ? [[r[1] + I, r[4] - I], [r[1] + I, r[2] + I], [r[3] - I, r[2] + I], [r[3] - I, r[4] - I]] : [[10, 9], [10, 5.5], [14, 5.5], [14, 0], [24, 0], [24, 9]] }; });     // Reihenfolge: unten links, oben links, oben rechts, unten rechts
  function boden() {                                         // Planpunkte liegen perspektivisch richtig auf dem Fussboden des Fotos
    const F = FOTO[art()], { c, x, y } = lage(F), w = F.a * Math.PI / 180, v = [Math.sin(w), Math.cos(w)], re = [v[1], -v[0]], p = F.plan, mx = p.d * v[0] + p.r * re[0], my = p.d * v[1] + p.r * re[1];
    for (const f of formen) f.start = f.ecken.map(([a, b]) => { const X = mx - (a - 17) * p.m, Y = my - (b - 4.5) * p.m, d = X * v[0] + Y * v[1], r = X * re[0] + Y * re[1]; return [x + c * (F.b / 2 + F.f * r / d), y + c * (F.cy + F.f * F.hoehe / d)]; });
  }
  function achse() {                                         // Ziel: das echte Diagramm, jedes Mal frisch gemessen
    const st = stage.getBoundingClientRect(), k = chart.getBoundingClientRect(), u = k.bottom - st.top - 1, l = k.left - st.left, r = k.right - st.left;
    B.forEach((b, i) => { const q = b.getBoundingClientRect(), x0 = q.left - st.left, x1 = q.right - st.left, o = u - (k.height - 1) * b.dataset.h / 100; formen[i].ziel = [[x0, u], [x0, o], [x1, o], [x1, u]]; });
    formen[5].ziel = [[l, u], [l, u], [l + (r - l) / 2, u], [l + (r - l) / 2, u]]; formen[6].ziel = [[l + (r - l) / 2, u], [l + (r - l) / 2, u], [r, u], [r, u]]; formen[7].ziel = [[l, u], [l, u], [l, u], [r, u], [r, u], [r, u]];
  }
  const farbe = t => `rgb(${[[255, 35], [255, 70], [255, 216]].map(([a, b]) => Math.round(misch(a, b, t))).join()})`;
  let laengen = 0;
  function linien(zug, w) {                                  // zug 0..1 zeichnet, w 0..1 stellt auf
    svg.style.visibility = zug > 0 ? 'visible' : 'hidden'; if (zug <= 0) return; if (w > 0) achse();
    const f = farbe(phase(w, 0, .3));
    for (const q of formen) {
      const j = q.i > 4 ? 2 : q.i, z = .045 * j, auf = q.i < 5, t = phase(w, .06 + z, .5 + z), hoch = auf ? phase(w, .34 + z, .8 + z * .8) : 1;    // erst legt sich jeder Raum auf die Achse, dann wächst er zum Balken
      const pts = q.start.map(([x, y], n) => { if (!w) return [x, y]; const [zx, zy] = q.ziel[n]; return [misch(x, zx, t), misch(y, misch(q.ziel[0][1], zy, hoch), t)]; });
      const d = pts.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' '), voll = auf ? phase(w, .66 + z, .82 + z * .8) : 0;
      let l = 0; if (zug < 1) pts.forEach((v, n) => { const m = pts[(n + 1) % pts.length]; l += Math.hypot(m[0] - v[0], m[1] - v[1]); });
      const zz = phase(zug, q.i === 7 ? 0 : .12 + .06 * j, q.i === 7 ? .7 : .7 + .06 * j);
      for (const p of [q.schein, q.linie]) { p.setAttribute('points', d); p.setAttribute('stroke', f); p.setAttribute('stroke-width', p.dataset.breit * misch(1, .6, w)); p.setAttribute('stroke-dasharray', zug < 1 ? `${l * zz} ${l * 2}` : 'none'); p.style.visibility = zz > 0 ? '' : 'hidden'; }
      q.schein.style.opacity = .22 * (1 - phase(w, .1, .5)); q.linie.style.strokeOpacity = 1 - (auf ? voll : phase(w, .8, 1) * .86);
      q.linie.setAttribute('fill', auf ? `rgba(35,70,216,${(q.i === 4 ? 1 : .18) * voll})` : 'none');
    }
  }

  let ziel = 0, x = null, laeuft = false, letzte = 0, merk = '';
  function bild(jetzt) {
    const dt = Math.min(.05, (jetzt - letzte) / 1000 || .016); letzte = jetzt; const d = ziel - x; let mehr = false;
    if (Math.abs(d) > .05 && !ruhig) { x += d * (1 - Math.exp(-dt * 12)); mehr = true; } else x = ziel;
    zeichne(); laeuft = mehr; if (mehr) requestAnimationFrame(bild);
  }
  function zeichne() {
    const drei = stage.classList.contains('drei') && window.haus3d?.raum && !ruhig, u = klemme(x / S.flug), fo = drei ? klemme((x - S.flug) / S.foto) : klemme((x - S.flug * .15) / (S.flug * .85 + S.foto)), ha = klemme((x - S.flug - S.foto) / S.halt), w = S.weg ? klemme((x - S.flug - S.foto - S.halt) / S.weg) : 0;
    if (drei) { haus3d.raum(u); haus3d.ruhe?.(fo >= 1 || w > 0); }
    const F = FOTO[art()], a = phase(fo, 0, .5), b = phase(fo, .06, .62);
    const k = `${u.toFixed(4)}|${fo.toFixed(4)}|${ha.toFixed(4)}|${w.toFixed(4)}|${W}|${H}`; if (k === merk && !(w > 0)) return; merk = k;
    stage.classList.toggle('innen', ruhig ? fo > .5 : x > 1.5); stage.classList.toggle('draussen', drei && u > .1 && !(w > 0)); stage.classList.toggle('dunkel', fo > (ruhig ? .5 : .55) && w < .07); inhalt.style.opacity = S.weg ? phase(w, .4, .74) : 1;
    foto.style.visibility = fo > 0 && w < .62 ? 'visible' : 'hidden';
    if (fo > 0) {
      const { c, x: ox, y: oy } = lage(F), q = F.fenster.map(([p, r]) => [ox + p * c, oy + r * c]), z = drei && fo < 1 ? haus3d.fenster() : null, zurueck = phase(w, .08, .6), eng = misch(1.5, .5, phase(w, 0, .24));
      foto.style.transform = w > 0 ? `translate(${W * .5 * (.12 * zurueck)}px,${H * .45 * (.12 * zurueck)}px) scale(${1 - .12 * zurueck})` : z && !ruhig ? matrix(q, q.map((p, i) => [misch(z[i][0], p[0], b), misch(z[i][1], p[1], b)])) : '';
      foto.style.opacity = ruhig ? +(fo > .5) : 1 - phase(w, .16, .56);
      foto.style.setProperty('--s', phase(fo, .5, 1));
      // Das Foto kommt mit dem Abendlicht durchs Fenster: weiche Maske, die vom Fenster aus den Raum füllt
      if (fo < 1 && !ruhig) { const mx = (q[0][0] + q[1][0]) / 2, my = (q[0][1] + q[2][1]) / 2, weit = Math.hypot(Math.max(mx, W - mx), Math.max(my, H - my)), r = misch(.0, 1.75, klemme(fo / .92) ** 1.7) * weit, m = `radial-gradient(ellipse ${r.toFixed(1)}px ${(r * .82).toFixed(1)}px at ${mx.toFixed(1)}px ${my.toFixed(1)}px,#000 ${misch(20, 62, a).toFixed(1)}%,transparent)`; foto.style.webkitMaskImage = foto.style.maskImage = m; }
      else foto.style.webkitMaskImage = foto.style.maskImage = w > 0 && !ruhig ? `radial-gradient(ellipse ${(W * eng).toFixed(1)}px ${(H * eng).toFixed(1)}px at 50% 50%,#000 40%,transparent)` : '';
    }
    const t = ruhig ? +(fo > .5) : phase(fo, .72, 1) * (1 - phase(w, 0, .14)); text.style.opacity = t; text.style.visibility = t > .01 ? 'visible' : 'hidden'; text.style.transform = `translateY(${(1 - t) * (w > 0 ? -14 : 16)}px)`;
    if (w > 0 || ha > 0 || fo > .8) linien(ruhig ? 1 : klemme((x - S.flug - S.foto * .8) / (S.foto * .2 + S.halt * .7)), w); else svg.style.visibility = 'hidden';
    stage.classList.toggle('weg', w > 0); stage.classList.toggle('fertig', w >= .985); chart.classList.toggle('da', w >= .985 || !S.weg); window.kopf?.();
  }
  window.raumZeigen = q => { ziel = Math.min(q, S.flug + S.foto + S.halt + S.weg + 1); if (ziel < -30) ziel = -30; if (x === null || ziel === x) { x = ziel; if (W) zeichne(); return; } if (!laeuft) { laeuft = true; letzte = performance.now(); requestAnimationFrame(bild); } };
  function masse() { W = stage.clientWidth; H = stage.clientHeight; B = [...chart.children]; calcH.style.setProperty('--wh', calcH.offsetHeight + 'px'); boden(); merk = ''; if (x !== null) zeichne(); }
  B = [...chart.children]; B.forEach(b => b.style.height = b.dataset.h + '%'); masse(); addEventListener('resize', masse); new ResizeObserver(() => calcH.style.setProperty('--wh', calcH.offsetHeight + 'px')).observe(document.querySelector('.calc-b'));
})();
