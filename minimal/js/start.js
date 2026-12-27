// Startseite: Liste und Hausbild zeigen gegenseitig, welche Wohnung gemeint ist; dazu der Kurzrechner
(() => {
  const haus = document.getElementById('etagen'), alle = haus.querySelectorAll('[data-id]');
  const zeige = e => { const id = e.type !== 'pointerleave' && e.target.closest?.('[data-id]')?.dataset.id; alle.forEach(n => n.classList.toggle('an', n.dataset.id === id)); };
  ['pointerover', 'focusin', 'pointerleave'].forEach(t => haus.addEventListener(t, zeige));

  const qm = document.getElementById('qm'), res = document.getElementById('res'), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let stand = 748, bild;
  const schreibe = n => { res.textContent = '€ ' + Math.round(n).toLocaleString('de-DE') + '.000'; };
  function rechne() {
    const von = stand, ziel = Math.round(qm.value * 6.23), t0 = performance.now(); document.getElementById('qmv').textContent = qm.value + ' m²'; cancelAnimationFrame(bild);
    if (ruhig) return schreibe(stand = ziel);
    const lauf = t => { const p = Math.min(1, Math.max(0, t - t0) / 260); schreibe(stand = von + (ziel - von) * p * (2 - p)); if (p < 1) bild = requestAnimationFrame(lauf); };
    bild = requestAnimationFrame(lauf);
  }
  qm.addEventListener('input', rechne); if (qm.value !== '120') rechne();
})();
