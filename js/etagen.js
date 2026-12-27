// Haus nach dem Bau-Film: echtes 3D-Modell, dessen Etagen beim Scrollen auseinanderfahren. Bis es geladen ist (oder ohne WebGL) stehen gerenderte Standbilder da.
(() => {
  const $ = id => document.getElementById(id), stage = $('haus').closest('.stage'), box = $('haus'), leinwand = $('haus3d'), karte = $('karte'), wahl = $('wahl'), papier = $('papierblende');
  const hoch = () => innerWidth < 768 && innerHeight > innerWidth, klemme = v => Math.min(1, Math.max(0, v)), weich = t => t * t * (3 - 2 * t);
  let drei = null, p = 0, gewaehlt = null;

  const knopf = (id, text) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; if (text) b.textContent = text; return b; };
  WOHNUNGEN.forEach(w => { const b = knopf(w.id); b.className = 'whg'; b.setAttribute('aria-label', `Wohnung ${w.id}, ${w.ebene.name} ${w.seite}, ${w.qm} m², ${w.status}`); b.onclick = () => tippe(w.id); b.onfocus = lagen; box.append(b); });
  [...EBENEN].reverse().forEach(e => {
    const i = EBENEN.indexOf(e), li = document.createElement('div'); li.className = 'zeile'; li.innerHTML = `<b>${e.kurz}</b>`;
    ['L', 'R'].forEach(t => { const b = knopf(`${i}.${t === 'R' ? 1 : 2}`, t === 'L' ? 'links' : 'rechts'); b.onclick = () => waehle(b.dataset.id); li.append(b); }); wahl.append(li);
  });

  function waehle(id) {
    const w = WOHNUNGEN.find(o => o.id === id); gewaehlt = id;
    document.querySelectorAll('.haus [data-id],.wahl [data-id]').forEach(n => { const an = n.dataset.id === id; n.classList.toggle('an', an); n.setAttribute('aria-pressed', an); });
    karte.innerHTML = `<div class="kp"><img src="img/haus/k-${id.replace('.', '-')}.webp?v=80" width="560" height="443" alt="Wohnung ${id} eingerichtet, von oben gesehen"></div><div class="kt"><small>Wohnung ${id} · ${w.ebene.kurz} ${w.seite}</small><b>${w.qm} m²</b><em>${w.status === 'verkauft' ? 'verkauft' : euro(w.preis)}</em>
      <span>${w.zimmer} Zimmer · ${w.aussen}${w.status === 'reserviert' ? ' · reserviert' : ''}</span></div><a class="btn" href="wohnung.html?w=${id}">Wohnung ansehen</a>`;
    drei?.waehle(id);
  }
  const tippe = id => stage.classList.contains('innen') ? 0 : id === gewaehlt ? flug(id) : waehle(id);
  waehle('2.1');
  karte.addEventListener('click', e => { if (e.target.closest('.btn') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); flug(gewaehlt); } });

  let fliegt = false;
  async function flug(id) {
    const url = `wohnung.html?w=${id}`; if (fliegt) return; fliegt = true;
    if (drei && stage.classList.contains('drei') && !matchMedia('(prefers-reduced-motion:reduce)').matches) { stage.classList.add('fliegt'); await drei.flieg(id); }
    location.href = url;
  }
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  function lagen() { if (drei) box.querySelectorAll('.whg').forEach(b => { const [x, y] = drei.lage(b.dataset.id); b.style.transform = `translate(${x}px,${y}px)`; }); }

  const unterm = () => stage.clientHeight - 100 * STRECKE.einheit();      // Teil der Bühne, den die Adressleiste verdecken kann
  // freier Bereich für das aufgefächerte Haus: links Text und Etagenliste, rechts bzw. unten die Karte
  const frei = () => { const W = stage.clientWidth, H = stage.clientHeight - unterm();
    if (hoch()) return [8, 92, W - 8, H - 122 - karte.offsetHeight - 18]; return H < 500 ? [W * .30, 78, W - 226, H - 8] : [W * .25, 88, W - Math.max(300, W * .235), H - 34]; };

  // Fortschritt nach dem Film, 0..1
  window.hausZeigen = q => {
    p = q; stage.classList.toggle('zerlegt', q > .06); stage.classList.toggle('hausda', q > .03); stage.classList.toggle('papier', q > (stage.classList.contains('drei') ? .3 : .16)); stage.classList.toggle('offen', q > .7);
    papier.style.opacity = stage.classList.contains('drei') ? 0 : weich(klemme((q - .06) / .3)); drei?.zeige(q);
    if (!stage.classList.contains('drei')) { const o = $('hausOffen'); if (q > 0) ladeBild(o.querySelector('img')); o.style.opacity = weich(klemme((q - .06) / .3)); }
  };

  // Die Szene trägt den ganzen Anfang: gleich nach Titel und Startbild holen
  const kann = () => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return false; try { return 'DecompressionStream' in window && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
  let geholt = false;
  async function hole() {
    if (geholt) return; geholt = true; const ohne = () => { window.ohne3d = true; window.anfangLauf?.(); }; if (!kann()) return ohne();
    try {
      const { start } = await import('./3d/start.js?v=80');
      drei = await start({ canvas: leinwand, stage, frei, klein: innerWidth < 768 || innerHeight < 500, onWahl: tippe }); window.haus3d = drei;
      let t; drei.nachBild = () => { clearTimeout(t); t = setTimeout(lagen, 120); };
      drei.waehle(gewaehlt); window.anfangLauf?.(); requestAnimationFrame(() => requestAnimationFrame(() => { stage.classList.add('drei'); $('bauLoad').classList.add('done'); window.anfangLauf?.(); }));
    } catch (e) { console.warn('3D nicht verfügbar, Standbilder bleiben', e); ohne(); }
  }
  const bereit = () => requestAnimationFrame(() => setTimeout(hole, 30)); document.readyState === 'complete' ? bereit() : addEventListener('load', bereit, { once: true });
  setTimeout(hole, 4000);
})();
