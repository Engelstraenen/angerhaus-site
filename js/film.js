// Bau-Film: Anlauf spielt sofort, Scroll-Film wird komplett als Blob geladen und dann per Scroll gespult.
(() => {
  const sec = document.getElementById('top');
  const anl = document.getElementById('bauAnlauf');
  const film = document.getElementById('bauFilm');
  const bar = document.getElementById('bauLoad');
  const steps = [...sec.querySelectorAll('.step')];
  const m = matchMedia('(max-width:767px) and (min-height:501px)').matches;
  const sfx = m ? 'm' : 'd';
  anl.src = `film/bau-anlauf-${sfx}.mp4?v=2`;
  const tryPlay = v => v.play().catch(() => {});
  tryPlay(anl);
  addEventListener('touchstart', () => { if (anl.paused && !film.classList.contains('on')) tryPlay(anl); }, { once: true, passive: true });

  let ready = false, target = 0, cur = 0;
  const S = window.STRECKE;                            // Längen der Abschnitte in svh (css/uebergang.css)
  const weg = () => -sec.getBoundingClientRect().top / S.einheit();

  (async () => {
    const res = await fetch(`film/bau-${sfx}.mp4?v=2`);
    const len = +res.headers.get('content-length') || 0;
    const rd = res.body.getReader(); const parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (len) bar.firstChild.style.width = (got / len * 100) + '%'; }
    film.preload = 'auto';
    film.src = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }));
    film.load();
    if (film.readyState < 2) await new Promise(r => { film.addEventListener('loadeddata', r, { once: true }); film.addEventListener('canplay', r, { once: true }); setTimeout(r, 4000); });
    bar.classList.add('done'); ready = true; onScroll();
  })();

  function onScroll() {
    const x = weg(), p = Math.min(1, Math.max(0, x / S.film));
    hausZeigen(Math.min(1, Math.max(0, (x - S.film - 12) / (S.haus - 12))));
    raumZeigen(x - S.film - S.haus);
    const i = p < .2 ? 0 : p < .45 ? 1 : p < .8 ? 2 : 3;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    if (!ready) return;
    const d = film.duration || 15;
    // Startwert so, dass kein Sprung zum laufenden Anlauf entsteht
    const startT = anl.classList.contains('off') ? 0 : Math.min(anl.currentTime, 4.9);
    target = Math.max(startT * (1 - p) , 0) + p * (d - .05);
    if (p > 0.002 || anl.ended) { film.classList.add('on'); anl.classList.add('off'); anl.pause(); }
  }
  function loop() {
    if (ready && film.classList.contains('on')) {
      cur += (target - cur) * .18;
      if (Math.abs(film.currentTime - cur) > 1 / 48) film.currentTime = cur;
    }
    requestAnimationFrame(loop);
  }
  anl.addEventListener('ended', () => { if (ready) { cur = target = Math.max(target, 4.9); onScroll(); } });
  addEventListener('scroll', onScroll, { passive: true });
  onScroll(); loop();
})();
