// Portfolio-Mappe: rechnet den Scrollstand in Stationen um, schaltet Texte, Karten und die Objektliste und füttert die 3D-Bühne (js/mappe3d/mappe.js).
// Ein Klick in der Liste setzt den Scrollstand auf das Objekt und lässt die Bühne dorthin blättern. Klick auf das Haus, das Schild „Hineingehen“ oder den Knopf der Karte öffnet die Begehung (js/mappe3d/begehung.js). Ohne WebGL oder bei „Bewegung reduzieren“ stehen Bilder derselben Stationen.
(() => {
  const $ = id => document.getElementById(id), sec = $('mp'), b = sec.querySelector('.mp-b'), bar = $('mpLoad'), tor = $('mpTor'), rg = $('rg'), liste = $('mpListe'), leiste = $('mpLeiste');
  const klemme = v => Math.min(1, Math.max(0, v));
  const hoch = matchMedia('(max-width:1080px) and (orientation:portrait)'), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Weg in Bildschirmhöhen → Stand. 0..4.12 = Geschichte von Objekt 1 (4.12 bis 6.02 ändert sich nichts, darum übersprungen), 5+n = Objekt n, 14 = Schluss. Flache Stücke = Zeit zum Lesen und Antippen
  const ANZ = 8, SCHLUSS = 14, WEG = [[0, 0], [1.2, .98], [1.35, 1.1], [2.45, 2.02], [3.45, 3], [4.6, 4.02], [5.6, 4.12], [5.6, 6.02]], ORT = [0, 4.6];
  for (let n = 2; n <= ANZ; n++) { const w = 7.2 + 1.6 * (n - 2); WEG.push([w, n + 5.05], [w + .45, n + (n < ANZ ? 5.17 : 5.09)]); ORT[n] = w; }
  const ENDE = ORT[ANZ] + 2.1; WEG.push([ENDE - .25, SCHLUSS], [ENDE, SCHLUSS]);
  const TEXT = { 0: [-1, .4], 1: [.62, 1.35], 2: [1.5, 2.2], 3: [2.4, 3.15], 4: [3.42, 6.05], 14: [13.72, 15] }; for (let n = 2; n <= ANZ; n++) TEXT[n + 5] = [n + 4.88, n + 5.25];
  window.mappeWeg = { WEG, ENDE };
  const stand = w => { let i = 1; while (i < WEG.length - 1 && w > WEG[i][0]) i++; const [a, x] = WEG[i - 1], [e, y] = WEG[i]; return x + (y - x) * klemme((w - a) / (e - a)); };
  const teile = [...sec.querySelectorAll('[data-s]')], zeilen = [...liste.querySelectorAll('a')]; let ziel = 0, cur = 0, drei = null, laeuft = false, sicht = true, letzte = 0, bilder = null, aktiv = -1, wartet = 0, sprungAuf = 0;

  addEventListener('keydown', e => { if (e.key === 'Escape' && sec.classList.contains('offen')) blatt(false); });

  // ---------- Objektliste
  function markiere(n) {
    if (n === aktiv) return; aktiv = n; zeilen.forEach((z, i) => i + 1 === n ? z.setAttribute('aria-current', 'true') : z.removeAttribute('aria-current'));
    leiste.firstElementChild.innerHTML = n ? `<b>Objekt ${n} von ${ANZ}</b><i> · </i><em>${originalText(zeilen[n - 1].querySelector('b'))} · ${originalText(zeilen[n - 1].querySelectorAll('b')[1])}</em>` : `<b>${ANZ} Objekte</b> in Ratingen ansehen`;
  }
  function blatt(auf, zurueck = true) {                                // Handy: Liste als Blatt von unten
    sec.classList.toggle('offen', auf); leiste.setAttribute('aria-expanded', auf); if (auf) (liste.querySelector('[aria-current]') || zeilen[0]).focus({ preventScroll: true }); else if (zurueck) leiste.focus({ preventScroll: true });
  }
  leiste.addEventListener('click', () => blatt(!sec.classList.contains('offen'))); $('mpZu').addEventListener('click', () => blatt(false)); $('mpGrund').addEventListener('click', () => blatt(false, false));
  liste.addEventListener('keydown', e => { const i = zeilen.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (i >= 0 && d) { e.preventDefault(); zeilen[(i + d + ANZ) % ANZ].focus({ preventScroll: true }); } });
  liste.addEventListener('click', e => { const z = e.target.closest('a'); if (!z || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (sec.classList.contains('offen')) blatt(false); springe(+z.dataset.n); });
  function hinrollen(n) { scrollTo({ top: Math.round(sec.offsetTop + (sec.offsetHeight - b.clientHeight) * (ORT[n] + .06) / ENDE), behavior: 'instant' }); }
  function springe(n) {
    history.replaceState(null, '', '#objekt-' + n); sprungAuf = n; wartet = n; hinrollen(n); if (bilder || ruhig) { wartet = 0; rolle(); return; }
    if (drei?.sprung(n)) { wartet = 0; sec.classList.add('springt'); los(); } markiere(n);
  }
  const ADR = /^#objekt-([1-8])(?:\/([a-z0-9-]+))?$/, ausAdresse = () => { const m = ADR.exec(location.hash); return m ? +m[1] : 0; }, raumAdresse = () => ADR.exec(location.hash)?.[2] || null;
  addEventListener('hashchange', () => { const n = ausAdresse(); if (n && !raumAdresse() && !drinnen && !(aktiv === n && cur > .5)) springe(n); });
  // eigenes Scrollen hat Vorrang: der Sprung läuft im Zeitraffer aus, danach geht es an der Scrollstelle weiter
  const vorrang = () => { if (drei?.springt()) drei.eile(); }; for (const t of ['wheel', 'touchmove']) addEventListener(t, vorrang, { passive: true });
  addEventListener('keydown', e => { if (['PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) || (/^Arrow(Up|Down)$/.test(e.key) && !liste.contains(document.activeElement))) vorrang(); });

  function zeige(t) { for (const n of teile) { const [a, e] = TEXT[n.dataset.s]; n.classList.toggle('an', t >= a && t < e); } }
  const objektBei = u => u < .5 || u > 13.55 ? 0 : u < 6.62 ? 1 : Math.min(ANZ, Math.floor(u + .38) - 5);
  function lauf(t) {
    if (drinnen) { laeuft = false; return; }
    const dt = Math.min(.05, (t - letzte) / 1000 || .016); letzte = t;
    if (drei?.springt()) {
      const s = drei.tick(dt); zeige(s.text ?? -9); schild(); if (s.fertig) { cur = s.u; sec.classList.remove('springt'); schild(); nachSprung?.(); } laeuft = sicht; if (sicht) requestAnimationFrame(lauf); return;
    }
    if (wartet) { cur = Math.min(cur, .3); zeige(cur); drei?.bild(cur); laeuft = false; return; }
    const d = ziel - cur, fertig = Math.abs(d) < .0004; cur = fertig || ruhig || bilder ? ziel : cur + d * (1 - Math.exp(-dt * 8)); const u = bilder ? Math.round(cur) : cur; zeige(u); markiere(objektBei(u)); bilder ? standbild(u) : drei?.bild(u); schild();
    if (sprungAuf && fertig && objektBei(u) !== sprungAuf) { sprungAuf = 0; history.replaceState(null, '', location.pathname + location.search); }
    laeuft = !fertig && !ruhig && !bilder && sicht; if (laeuft) requestAnimationFrame(lauf);
  }
  const los = () => { if (!laeuft && sicht && !drinnen) { laeuft = true; letzte = performance.now(); requestAnimationFrame(lauf); } };
  const rolle = () => { const r = sec.getBoundingClientRect(), s = r.height - b.clientHeight; ziel = stand(klemme(-r.top / s) * ENDE); los(); };
  let breite = innerWidth; addEventListener('scroll', rolle, { passive: true }); addEventListener('resize', () => { drei?.masse(); if (sprungAuf && innerWidth !== breite) hinrollen(sprungAuf); breite = innerWidth; rolle(); });
  new IntersectionObserver(e => { sicht = e.at(-1).isIntersecting; if (sicht) rolle(); }).observe(sec);

  // ---------- Begehung
  let tour = null, tourLaedt = null, drinnen = 0, zurueckNach = null, nachSprung = null, warte = 0, gemerkt = false; const geht3d = (() => { try { return !!document.createElement('canvas').getContext('webgl2') && typeof DecompressionStream !== 'undefined'; } catch { return false; } })(); sec.classList.toggle('kann', geht3d);
  const NAMEN = n => { const z = zeilen[n - 1]; return `${originalText(z.querySelector('small'))}`; }, still = an => { for (const e of [document.querySelector('.hd'), document.querySelector('.fuss'), liste, leiste, ...sec.querySelectorAll('.mp-k,.mp-t')]) if (e) e.inert = an; };
  function deckel(name) { rg.hidden = false; rg.innerHTML = `<div class="rg-d an"><p><b class="serif">${name}</b><span>wird geöffnet</span></p></div>`; document.documentElement.classList.add('rg-an'); }
  function aufgeben() { zurueckNach = null; if (drinnen || !tour) { rg.hidden = true; document.documentElement.classList.remove('rg-an'); } drinnen = 0; still(false); }
  const holTour = () => tour ? Promise.resolve(tour) : tourLaedt ||= drei.begehung({ flaeche: rg, ruhig, melde: {
    raum(n, r) { history.replaceState({ rg: gemerkt ? 1 : 2 }, '', `#objekt-${n}/${r.adresse}`); }, zurueck: hinaus, naechste: n => weiter(n), anfrage() { location.href = 'index.html#kontakt'; },
    raus(n, geht) { if (geht) return; drinnen = 0; still(false); if (bilder) sec.classList.remove('drei'); cur = ziel; rolle(); schild(); (sec.querySelector(`.mp-k.an .mp-rein`) || leiste).focus({ preventScroll: true }); } } }).then(t => { tourLaedt = null; window.mappe3d.tour = t; return tour = t; }, e => { tourLaedt = null; throw e; });
  async function rein(n, raum = null, o = {}) {
    if (drinnen || !geht3d) return; drinnen = n; clearTimeout(warte); still(true); drei?.heben(false); tor.classList.remove('an'); if (raum) sprungAuf = n;
    try {
      if (!drei) { deckel(NAMEN(n)); await an(); drinnen = n; await stelleAuf(n); }                                                    // ruhige Fassung: Bühne erst jetzt laden
      if (!o.still) { gemerkt = true; history.pushState({ rg: 1 }, '', `#objekt-${n}${raum ? '/' + raum : ''}`); } const t = await holTour(); sec.classList.add('drei'); await t.betreten(n, raum, o);
    } catch (e) { console.warn(e); drinnen = 0; aufgeben(); }
  }
  // Objekt ohne Umblättern aufstellen (Direktlink, nach Verlust der Grafik)
  async function stelleAuf(n) { hinrollen(n); const r = sec.getBoundingClientRect(); ziel = cur = stand(klemme(-r.top / (r.height - b.clientHeight)) * ENDE); const d = drei; for (let i = 0; i < 400 && d === drei; i++) { drei.bild(cur); if (drei.steht() === n) break; await new Promise(f => setTimeout(f, 50)); } zeige(cur); markiere(n); }
  function hinaus() { if (!tour || !drinnen) return; if (gemerkt && history.state?.rg === 1) { gemerkt = false; history.back(); } else { history.replaceState(null, '', '#objekt-' + drinnen); tour.verlassen(); } }
  addEventListener('popstate', () => { const n = ausAdresse(), r = raumAdresse(); if (drinnen) { if (!r) { gemerkt = false; tour?.verlassen(); } } else if (n && r) { gemerkt = false; if (aktiv === n && drei?.steht() === n) rein(n, r, { still: true }); else { nachSprung = () => { nachSprung = null; rein(n, r, { still: true }); }; springe(n); history.replaceState({ rg: 2 }, '', `#objekt-${n}/${r}`); } } });
  // Nächste Immobilie: hinausfliegen, umblättern, gleich wieder hinein
  async function weiter(n) { const m = n % ANZ + 1; await tour.verlassen({ weiter: true }); drinnen = 0; const st = history.state; nachSprung = () => { nachSprung = null; const los = () => drei?.steht() === m ? rein(m, null, { still: true, tour: true }) : setTimeout(los, 60); los(); }; springe(m); history.replaceState(st, '', '#objekt-' + m); if (bilder) { nachSprung = null; rein(m, null, { still: true, tour: true }); } }
  // Schild am Eingang, solange ein Objekt steht; dabei schon im Hintergrund den Innenraum vorbereiten
  function schild() {
    const n = !drinnen && !bilder && drei?.steht() || 0; tor.classList.toggle('an', !!n); if (!n) { if (tor.dataset.n) { tor.dataset.n = ''; clearTimeout(warte); b.style.cursor = ''; } return; } const [x, y] = drei.eingang(n); tor.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if (tor.dataset.b !== n + ' ' + innerWidth) { tor.dataset.b = n + ' ' + innerWidth; const k = sec.querySelector(`.mp-k.an`); tor.classList.toggle('links', !hoch.matches && !!k && x + tor.firstElementChild.offsetWidth + 8 > k.offsetLeft); }   // Fähnchen nach links, wenn rechts die Karte steht
    if (tor.dataset.n !== String(n)) { tor.dataset.n = n; clearTimeout(warte); warte = setTimeout(vorher, 1400, n); }
  }
  const vorher = n => { if (drinnen || drei?.steht() !== n || document.hidden) return; holTour().then(t => { if (!drinnen && drei?.steht() === n) { if (!klein) { for (const q of Object.keys(t.lager)) if (+q !== n) t.frei(+q); t.lade(n).catch(() => {}); } } }).catch(() => {}); };
  tor.addEventListener('click', () => rein(+tor.dataset.n)); for (const k of sec.querySelectorAll('.mp-rein')) k.addEventListener('click', () => rein(+k.dataset.n));
  const klein = Math.min(screen.width, screen.height) < 600 || innerWidth < 600, frei = e => !e.target.closest('a,button,.mp-k,.mp-v'), trifft = e => { const n = !drinnen && !bilder && drei?.steht(), r = b.getBoundingClientRect(); return n && frei(e) && drei.trifft(n, e.clientX - r.left, e.clientY - r.top) ? n : 0; };
  b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || drinnen) return; const n = trifft(e), auf = n || e.target.closest('.mp-tor,.mp-rein'); drei?.heben(!!auf && !!drei.steht()); tor.classList.toggle('hell', !!auf); b.style.cursor = n ? 'pointer' : ''; }); b.addEventListener('pointerleave', () => { drei?.heben(false); tor.classList.remove('hell'); });
  b.addEventListener('click', e => { const n = trifft(e); if (n) rein(n); });

  // ---------- Fassung ohne 3D: Standbild je Station, nur das sichtbare und seine Nachbarn werden geladen
  function standbild(i) {
    for (const j of [i, i + 1, i - 1]) if (!bilder[j] && j > 0 && j <= SCHLUSS && (j < 5 || j > 6)) { const p = document.createElement('picture'); p.className = 'mp-l mp-s'; p.innerHTML = `<source media="(max-width:1080px) and (orientation:portrait)" srcset="img/mappe/st-${j}-m.webp?v=87"><img src="img/mappe/st-${j}.webp?v=87" alt="">`; $('mp3d').after(p); bilder[j] = p; p.offsetWidth; }
    for (const j in bilder) bilder[j].classList.toggle('an', +j === i);
  }
  function ohne() { if (bilder) return; bilder = {}; drei = null; sec.classList.remove('drei', 'springt'); schild(); bar.classList.add('done'); if (wartet) { const n = wartet; wartet = 0; hinrollen(n); } sec.dataset.fertig = 1; rolle(); }
  // Grafikkarte weg (Tab lag lange im Hintergrund, Speicher knapp): sofort Standbild, danach die Bühne auf frischer Leinwand neu aufbauen, höchstens zweimal
  let neu = 0;
  function verlust() {
    const w = tour?.verworfen(); tour = null; if (w) { drinnen = 0; zurueckNach = w; rg.hidden = false; rg.querySelector('.rg-d')?.classList.add('an'); } ohne(); if (neu++ > 1) return aufgeben(); let dran = false;
    const los = () => setTimeout(() => { if (document.hidden || dran) return; dran = true; document.removeEventListener('visibilitychange', los); const a = $('mp3d'); a.replaceWith(a.cloneNode(false)); an().catch(aufgeben); }, 1500 * neu);
    document.addEventListener('visibilitychange', los); los();
  }
  async function an() {
    const c = document.createElement('canvas'); if (!c.getContext('webgl2') || typeof DecompressionStream === 'undefined') throw 0; const i = bar.firstElementChild; i.style.width = '12%';
    const m = await import('./mappe3d/mappe.js?v=90'); i.style.width = '30%';
    const d = await m.start({ canvas: $('mp3d'), buehne: b, klein, onVerlust: verlust, stufen: n => { i.style.width = 40 + n * 15 + '%'; } });
    if (bilder) { await d.rest; for (const j in bilder) bilder[j].remove(); bilder = null; }
    drei = d; window.mappe3d = d; sec.classList.add('drei'); rolle();
    return drei.rest.then(() => { bar.classList.add('done'); sec.dataset.fertig = 1; const z = zurueckNach; if (z) { zurueckNach = null; wartet = 0; stelleAuf(z.n).then(() => rein(z.n, z.raum, { sofort: true, still: true })); } else if (wartet) springe(wartet); else rolle(); }).catch(e => { if (location.hash === '#pruef') console.warn(e); ohne(); });
  }
  wartet = ausAdresse(); if (wartet && raumAdresse() && geht3d) { zurueckNach = { n: wartet, raum: raumAdresse() }; deckel(NAMEN(wartet)); }
  if (wartet) { history.scrollRestoration = 'manual'; sprungAuf = wartet; hinrollen(wartet); markiere(wartet); } else markiere(0);
  rolle(); const los3 = () => ruhig && !zurueckNach ? ohne() : an().catch(e => { if (location.hash === '#pruef') console.warn(e); ohne(); aufgeben(); });
  const st = $('mpStart').querySelector('img'); st.complete ? los3() : (st.addEventListener('load', los3, { once: true }), st.addEventListener('error', los3, { once: true }));
})();

/* Kopfzeile bekommt Grund, sobald die Bühne wegscrollt */
(()=>{const kopf=document.querySelector('.hd'),mp=document.getElementById('mp');if(!kopf||!mp)return;
const pruef=()=>kopf.classList.toggle('lesen',mp.getBoundingClientRect().bottom<innerHeight-8);
addEventListener('scroll',pruef,{passive:true});addEventListener('resize',pruef);pruef()})();
