// Handy-Menue: vollflaechige Seite mit grossen Tippflaechen
(() => {
  const hd = document.querySelector('.hd'), nav = hd.querySelector('.nav');
  const b = document.createElement('button'); b.className = 'burger'; b.type = 'button';
  b.setAttribute('aria-label', 'Menü öffnen'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<i></i><i></i>';
  const m = document.createElement('div'); m.className = 'menue'; m.id = 'menue'; m.hidden = true; b.setAttribute('aria-controls', 'menue');
  m.innerHTML = '<nav aria-label="Menü"></nav><p>Persönlich. In Ratingen.</p>';
  const start = /(\/|index\.html)$/.test(location.pathname);
  const ziele = [['Das Haus', start ? '#etagen' : 'index.html#etagen'], ...[...nav.querySelectorAll('a')].map(a => [originalText(a), a.getAttribute('href')])];
  m.firstChild.innerHTML = ziele.map(([t, h]) => `<a class="serif" href="${h}">${t}</a>`).join('');
  const auf = z => { m.hidden = !z; b.setAttribute('aria-expanded', z); b.setAttribute('aria-label', z ? 'Menü schließen' : 'Menü öffnen');
    document.documentElement.classList.toggle('menue-auf', z); if (z) m.querySelector('a').focus({ preventScroll: true }); else b.focus({ preventScroll: true }); };
  b.onclick = () => auf(m.hidden);
  m.onclick = e => { if (e.target.closest('a')) auf(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) auf(false); });
  hd.append(b); document.body.append(m);
})();
