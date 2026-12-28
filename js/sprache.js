// Deutsch/Englisch: Der Text auf der Seite bleibt deutsch, die englische Fassung kommt aus js/en.js und wird Textstück für Textstück eingesetzt,
// auch in allem, was Skripte später schreiben (Karten, Rechner, Begehung). Wahl: ?lang=en, sonst zuletzt gewählte Sprache, sonst Deutsch.
(() => {
  const wurzel = document.documentElement, ATTR = ['alt', 'aria-label', 'title', 'content'], original = new WeakMap(), pfad = document.currentScript.src.replace('sprache.js', 'en.js');
  const lies = () => { try { return localStorage.getItem('sprache'); } catch { return null; } };
  const param = new URLSearchParams(location.search).get('lang');
  let sprache = (param === 'en' || param === 'de' ? param : lies()) === 'en' ? 'en' : 'de', waechter;
  const merke = () => { try { localStorage.setItem('sprache', sprache); } catch { /* gesperrter Speicher: die Wahl gilt dann nur für diese Seite */ } };
  if (param) merke();
  window.SPRACHE = sprache;
  window.originalText = e => { let t = ''; const w = document.createTreeWalker(e, 4); while (w.nextNode()) t += original.get(w.currentNode)?.de ?? w.currentNode.data; return t; };

  function text(n) {
    const alt = original.get(n); if (alt && alt.en === n.data) return;
    const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName) || !/[\p{L}\d]/u.test(n.data) || p.closest?.('.sprache')) return;
    const de = n.data, en = window.uebersetze(de, p); original.set(n, { de, en }); if (en !== de) n.data = en;
  }
  function attribute(e) {
    if (e.classList?.contains('sprache')) return;
    for (const a of ATTR) { const v = e.getAttribute(a); if (!v || a === 'content' && e.name !== 'description') continue; const m = original.get(e) || {}; if (m[a]?.en === v) continue; const en = window.uebersetze(v, e); m[a] = { de: v, en }; original.set(e, m); if (en !== v) e.setAttribute(a, en); }
  }
  function baum(n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return;
    attribute(n); const w = document.createTreeWalker(n, 5); while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode) : attribute(w.currentNode);
  }
  function zurueck(n) {
    const w = document.createTreeWalker(n, 5);
    while (w.nextNode()) { const k = w.currentNode, m = original.get(k); if (!m) continue; if (k.nodeType === 3) { if (k.data === m.en) k.data = m.de; } else for (const a in m) if (k.getAttribute(a) === m[a].en) k.setAttribute(a, m[a].de); original.delete(k); }
  }
  function los() {
    baum(wurzel);
    waechter = new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(baum); else m.type === 'attributes' ? attribute(m.target) : text(m.target); });
    waechter.observe(wurzel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  const hole = () => window.uebersetze ? Promise.resolve() : new Promise((ja, nein) => { const s = document.createElement('script'); s.src = pfad; s.onload = ja; s.onerror = nein; document.head.append(s); });

  function knopf() {
    document.querySelectorAll('.sprache').forEach(b => { b.setAttribute('aria-label', sprache === 'en' ? 'Auf Deutsch umschalten' : 'Switch to English'); b.lang = sprache === 'en' ? 'de' : 'en'; });
  }
  async function schalte(neu) {
    const vorher = sprache; sprache = neu; merke();                                  // zuerst merken, falls sofort weitergeklickt wird
    try { if (neu === 'en') await hole(); } catch { sprache = vorher; merke(); return; }
    window.SPRACHE = neu;
    if (param) { const u = new URL(location); u.searchParams.delete('lang'); history.replaceState(history.state, '', u); }
    if (document.body.classList.contains('mappe')) return location.reload();          // die Buchseiten der Mappe sind bedruckt, sie kommen je Sprache als eigenes Bild
    wurzel.lang = neu; if (neu === 'en') los(); else { waechter?.disconnect(); waechter = null; zurueck(wurzel); }
    knopf(); dispatchEvent(new Event('resize'));
  }
  wurzel.lang = sprache;
  if (sprache === 'en') {
    wurzel.classList.add('sprache-laedt');
    hole().then(los, () => { sprache = window.SPRACHE = wurzel.lang = 'de'; knopf(); }).finally(() => wurzel.classList.remove('sprache-laedt'));
  }
  addEventListener('DOMContentLoaded', () => { knopf(); document.querySelectorAll('.sprache').forEach(b => b.addEventListener('click', () => schalte(sprache === 'en' ? 'de' : 'en'))); });
})();
