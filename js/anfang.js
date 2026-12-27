// Der Anfang der Seite: ein Grundstück wird zum Haus. Alles läuft in einer 3D-Szene (js/3d/start.js), dieses Skript verteilt nur den Scrollstand.
(() => {
  const sec = document.getElementById('top'), stage = sec.querySelector('.stage'), texte = [...sec.querySelectorAll('.step')], bilder = [...sec.querySelectorAll('.bau img')], S = window.STRECKE;
  const weg = () => -sec.getBoundingClientRect().top / S.einheit(), klemme = v => Math.min(1, Math.max(0, v));
  // Standbilder derselben Stationen: ohne WebGL, bei „Bewegung reduzieren“ und wenn jemand scrollt, bevor die Szene geladen ist
  const ladeBild = window.ladeBild = i => { if (i.src) return; const s = i.previousElementSibling; if (s) s.srcset = s.dataset.srcset; i.src = i.dataset.src; };
  const ZEIT = [[-1, 0, .125, .165], [.165, .205, .345, .385], [.385, .425, .705, .745], [.745, .785, 1.004, 1.03]];   // je Text: da ab, voll ab, geht ab, weg ab (Anteil der Baustrecke)
  function lauf() {
    const x = weg(), f = klemme(x / S.film), q = klemme((x - S.film) / S.haus);
    window.haus3d?.fahre?.(f + q); hausZeigen(q); raumZeigen(x - S.film - S.haus);
    texte.forEach((s, i) => { const [a, b, c, d] = ZEIT[i], rein = klemme((f + q - a) / (b - a)), raus = klemme((f + q - c) / (d - c)), o = rein * (1 - raus); s.style.opacity = o; s.style.transform = `translateY(${((1 - rein) * 26 - raus * 26).toFixed(1)}px)`; s.style.visibility = o ? '' : 'hidden'; s.classList.toggle('on', o > .5); });
    if (!stage.classList.contains('drei')) { const b = f < .14 ? -1 : f < .30 ? 0 : f < .52 ? 1 : f < .80 ? 2 : 3; bilder.slice(1).forEach((s, k) => { if (k <= b + (window.ohne3d ? 1 : 0)) ladeBild(s); s.classList.toggle('on', k <= b); }); }
  }
  addEventListener('scroll', lauf, { passive: true }); addEventListener('resize', lauf); window.anfangLauf = lauf; lauf();
})();
