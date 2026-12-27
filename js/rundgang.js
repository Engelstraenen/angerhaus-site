// Wohnungsseite: 3D-Rundgang beim Scrollen. Texte, Raumliste und Tabelle hier, Bühne in js/3d/wohnung.js. Bis 3D geladen ist (oder ohne WebGL) steht das gerenderte Standbild.
(() => {
  const $ = id => document.getElementById(id), zahl = n => n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const w = WOHNUNGEN.find(o => o.id === new URLSearchParams(location.search).get('w')) || WOHNUNGEN.find(o => o.id === '2.1');
  document.title = `Wohnung ${w.id} · ANGERHAUS Immobilien`;
  $('t').textContent = `Wohnung ${w.id}`;
  $('u').textContent = `${w.ebene.name} ${w.seite} · ${w.zimmer} Zimmer · ${w.qm} m² · ${w.aussen}`;
  $('pr').textContent = w.status === 'verkauft' ? 'verkauft' : euro(w.preis) + (w.status === 'reserviert' ? ' · reserviert' : '');
  const ow = $('ow'), buehne = $('owB'), hoch = innerWidth < 768 && innerHeight > innerWidth;
  $('owS').src = `img/haus/w-${w.id.replace('.', '-')}-${hoch ? 'm' : 'd'}.webp`; $('owS').alt = `Wohnung ${w.id} von schräg oben, vollständig eingerichtet`;

  // Haltepunkte: '' = Ankunft, '*' = Aufsicht, sonst Raum
  const dach = w.id[0] === '3', gross = w.typ === 'R' && !dach;
  const zimmer = w.typ === 'R' ? ['Zimmer 1', 'Zimmer 2'] : ['Zimmer'], halt = ['', 'Wohnen', 'Kochen', '*', 'Schlafen', 'Bad', ...zimmer], TEXT = {
    Wohnen: `Bodentiefe Schiebetüren ${dach ? 'zur Dachterrasse' : w.id[0] === '0' ? 'zum Garten' : 'zum Balkon'}, Eichendielen, Platz für Sofa und ${gross ? 'einen Tisch mit sechs Stühlen' : 'einen runden Esstisch'}.`, Kochen: 'Offen zum Essplatz, Fenster über der Spüle, Arbeitsfläche über Eck.', Schlafen: 'Zur Gartenseite, mit Schrankwand und Platz für ein Doppelbett.', Bad: 'Tageslicht, Wanne und Handtuchheizkörper.', 'Zimmer 1': 'Bett, Schreibtisch und Schrank passen hinein, ohne dass es eng wird.', 'Zimmer 2': 'Als Arbeits- und Gästezimmer eingerichtet.', Zimmer: 'Für Kind, Gäste oder Büro, ' + (dach ? 'mit Fenster direkt am Schreibtisch.' : 'mit Platz für ein Regal über die ganze Wand.') };
  ow.style.setProperty('--n', halt.length - 1);
  let masse = {}, buehne3d = null;
  const punkte = $('owP'), liste = $('owL');
  liste.innerHTML = `<button type="button" data-h="0">Übersicht</button>` + halt.map((n, i) => n && n !== '*' ? `<button type="button" data-h="${i}">${n}</button>` : '').join('');
  function setzeRaeume(roh) {
    const f = w.qm / roh.reduce((s, r) => s + (r[3] - r[1]) * (r[4] - r[2]), 0), g = Math.sqrt(f);
    masse = Object.fromEntries(roh.map(([n, a, b, c, d]) => [n, { m2: zahl((c - a) * (d - b) * f), l: `${zahl((c - a) * g)} × ${zahl((d - b) * g)} m` }]));
    punkte.innerHTML = roh.map(([n]) => { const i = halt.indexOf(n); return i < 0 ? `<span hidden></span>` : `<button type="button" class="pkt" data-h="${i}"><span>${n}<em>${masse[n].m2} m²</em></span></button>`; }).join('');
  }
  function stand(i, da) {
    const n = halt[i], drin = !!da && !!n && n !== '*'; ow.classList.toggle('drin', drin); ow.classList.toggle('auf', n === '*'); ow.classList.toggle('steht', i === 0);
    liste.querySelectorAll('button').forEach(b => { const an = +b.dataset.h === i || (n === '*' && b.dataset.h === '0'); b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); });
    const knopf = liste.querySelector('.an'); if (knopf) liste.scrollTo({ left: knopf.offsetLeft - 20, behavior: 'smooth' });
    punkte.inert = drin; kopf(); if (drin && masse[n]) $('owI').innerHTML = `<h2 class="serif">${n}</h2><p>${masse[n].m2} m² · ${masse[n].l}</p><p class="ow-x">${TEXT[n]}</p><a class="btn" href="index.html#kontakt">Besichtigung anfragen</a>`;
  }
  const kopf = () => { const da = ow.getBoundingClientRect().bottom > 70, c = document.body.classList; c.toggle('im-rundgang', da); c.toggle('im-raum', da && ow.classList.contains('drin')); };
  addEventListener('scroll', kopf, { passive: true });
  const lage = L => { [...punkte.children].forEach((b, i) => { b.style.transform = `translate(${L[i][0].toFixed(1)}px,${L[i][1].toFixed(1)}px)`; }); };
  ow.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b && buehne3d) buehne3d.geh(+b.dataset.h); });

  const id2 = (w.typ) + (w.id[0] === '3' ? 'D' : ''); stand(0);
  fetch('3d/kopf.json?v=80').then(a => a.json()).then(k => { setzeRaeume(k.raeume[id2]); }).catch(() => setzeRaeume(PLAN[w.typ].raeume)).then(async () => {
    try {
      if (!('DecompressionStream' in window) || !document.createElement('canvas').getContext('webgl2')) throw 'kein WebGL';
      const { start } = await import('./3d/wohnung.js?v=80');
      buehne3d = await start({ id: w.id, canvas: $('owC'), sec: ow, buehne, stationen: halt, onStand: stand, onLage: lage, klein: innerWidth < 768 || innerHeight < 500 }); window.wohnung3d = buehne3d;
      requestAnimationFrame(() => ow.classList.add('drei'));
    } catch (e) { ow.classList.add('ohne'); console.warn('3D nicht verfügbar, Standbild bleibt', e); }
  });

  $('tab').innerHTML = [...WOHNUNGEN].reverse().map(o => `<tr class="${o.id === w.id ? 'hier' : ''}"><td><a href="wohnung.html?w=${o.id}">${o.id}</a></td><td>${o.ebene.kurz} ${o.seite}</td><td class="nur">${o.zimmer} Zimmer</td><td>${o.qm} m²</td><td class="nur">${o.aussen}</td><td class="${o.status === 'frei' ? '' : 'weg'}">${o.status === 'frei' ? euro(o.preis) : o.status}</td></tr>`).join('');
})();
