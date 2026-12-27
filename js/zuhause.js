// Panel 8 und 9: Der Balken 2024 wächst zum Handy, das Handy zum Vollbild, das Vollbild dockt als Bild in der Kontaktspalte an.
(() => {
  const $ = id => document.getElementById(id), s = $('zh'), h = $('zhH'), g = $('zhG'), chart = $('chart'), karte = $('ctBild'), S = window.STRECKE;
  // Porträt erst laden, wenn der Pfad eingetragen ist: vorher keine Anfrage, danach Überblendung im Rahmen
  if (karte.dataset.portraet) { const b = new Image(); b.className = 'portraet'; b.alt = karte.dataset.name; b.decoding = 'async'; b.src = karte.dataset.portraet; b.decode().then(() => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) { karte.style.display = 'block'; karte.append(b); } else h.append(b); }, () => {}); }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { ruhe(); addEventListener('resize', ruhe); addEventListener('scroll', ruheKopf, { passive: true }); return; }
  const klemme = v => Math.min(1, Math.max(0, v)), phase = (p, a, b) => { const t = klemme((p - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); }, misch = (a, b, t) => a + (b - a) * t;
  function rahmen(W, H) { const m = innerWidth < 768, b = H < 500 ? 190 : m ? W * .72 : Math.min(H * .82 * .49, W * .4), l = H * (m ? .74 : .8); return [(W - b) / 2, (H - l) / 2 + 34, (W + b) / 2, (H + l) / 2 + 34]; }
  function setze([l, o, r, u], rand, rund) { Object.assign(h.style, { left: l + 'px', top: o + 'px', width: r - l + 'px', height: u - o + 'px', borderWidth: rand + 'px', borderRadius: rund + 'px' }); }
  function ruhe() { const b = s.firstElementChild.nextElementSibling; if (innerWidth < 768 || innerHeight < 500) { setze([0, 0, b.clientWidth, b.clientHeight], 0, 0); h.style.setProperty('--t', 1); } else setze(rahmen(b.clientWidth, b.clientHeight), 11, 46); s.classList.add('da', 'links', 'voll'); }
  function ruheKopf() { const q = s.getBoundingClientRect(); s.classList.toggle('bild', q.top < 60 && q.bottom > 60); }
  function lauf() {
    const b = s.querySelector('.zh-b'), W = b.clientWidth, H = b.clientHeight, x = -s.getBoundingClientRect().top / S.einheit(), da = x > 0 && s.getBoundingClientRect().bottom > -50;
    s.classList.toggle('da', da); chart.classList.toggle('gibt', x > 0); if (!da) return;
    const o = b.getBoundingClientRect(), rel = e => { const q = e.getBoundingClientRect(); return [q.left - o.left, q.top - o.top, q.right - o.left, q.bottom - o.top]; }, F = rahmen(W, H);
    const hin = klemme(x / S.hin), t = phase(x - S.hin, 0, S.voll * .72), aus = klemme((x - S.hin - S.voll) / S.aus); let R, rand, rund;
    if (hin < 1) {                                            // Balken → Handy: erst in die Höhe, dann in Breite und Mitte
      const A = rel(chart.lastElementChild), hoch = phase(hin, 0, .72), breit = phase(hin, .16, .94); R = [misch(A[0], F[0], breit), misch(A[1], F[1], hoch), misch(A[2], F[2], breit), misch(A[3], F[3], phase(hin, .1, .9))];
      rand = 11 * phase(hin, .5, .86); rund = misch(3, 46, phase(hin, .2, .86));
    } else if (!aus) { R = F.map((q, i) => misch(q, [0, 0, W, H][i], t)); rand = 11 * (1 - t); rund = 46 * (1 - t); }
    else { const K = rel(karte), a = phase(aus, 0, 1); R = [0, 0, W, H].map((q, i) => misch(q, K[i], a)); rand = 0; rund = 4 * a; }
    setze(R, rand, rund); const c = phase(hin, .3, .75); h.style.borderColor = `rgb(${[[35, 13], [70, 14], [216, 18]].map(([a, z]) => Math.round(misch(a, z, c))).join()})`;
    h.style.setProperty('--t', aus ? 1 - phase(aus, 0, .5) * .6 : t); h.style.setProperty('--b', phase(hin, .48, .84)); h.style.setProperty('--s', (hin < 1 ? phase(hin, .48, .84) : 1) * (1 - phase(aus, .1, .6))); h.style.setProperty('--c', phase(hin, .78, .98) * (1 - phase(aus, 0, .22)));
    h.style.boxShadow = `0 30px 80px rgba(40,30,16,${.35 * phase(hin, .4, .9) * (1 - phase(aus, .5, 1))})`;
    g.style.opacity = t >= 1 || aus ? 0 : phase(hin, .22, .72);
    h.style.setProperty('--p', phase(aus, .62, 1)); s.classList.toggle('bild', hin > .66 && aus < .2); s.classList.toggle('voll', t > .8 && aus < .05); s.classList.toggle('links', hin > .92 && aus < .05);
  }
  addEventListener('scroll', lauf, { passive: true }); addEventListener('resize', lauf); lauf();
})();
