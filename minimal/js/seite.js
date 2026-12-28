// Auf jeder Seite: Handy-Menü als ganze Seite, dazu das leise Einblenden einzelner Fotos
(() => {
  const kopf = document.querySelector('.kopf'), wurzel = document.documentElement, start = !!document.getElementById('etagen');
  const knopf = document.createElement('button'), menue = document.createElement('div');
  knopf.className = 'menueknopf'; knopf.type = 'button'; knopf.innerHTML = '<i></i><i></i>'; knopf.setAttribute('aria-controls', 'menue');
  menue.className = 'menue'; menue.id = 'menue'; menue.hidden = true; menue.innerHTML = '<nav aria-label="Menü"></nav><p>Persönlich. In Ratingen.</p>';
  menue.firstChild.innerHTML = [['Das Haus', (start ? '' : 'index.html') + '#etagen'], ...[...kopf.querySelectorAll('nav a')].map(a => [originalText(a), a.getAttribute('href')])].map(([t, h]) => `<a href="${h}">${t}</a>`).join('');
  const schalte = auf => {
    menue.hidden = !auf; wurzel.classList.toggle('menue-auf', auf);
    knopf.setAttribute('aria-expanded', auf); knopf.setAttribute('aria-label', auf ? 'Menü schließen' : 'Menü öffnen');
  };
  schalte(false);
  knopf.addEventListener('click', () => { schalte(menue.hidden); if (!menue.hidden) menue.querySelector('a').focus({ preventScroll: true }); });
  menue.addEventListener('click', e => { if (e.target.closest('a')) schalte(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menue.hidden) { schalte(false); knopf.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', e => { if (e.matches) schalte(false); });
  kopf.append(knopf); kopf.after(menue);

  const fotos = document.querySelectorAll('.leise'), sicht = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('da'); sicht.unobserve(x.target); } }), { rootMargin: '0px 0px -8%' });
  fotos.forEach(f => sicht.observe(f));
})();
