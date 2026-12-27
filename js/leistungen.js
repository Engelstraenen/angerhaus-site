const $ = id => document.getElementById(id), z = n => Math.round(n).toLocaleString('de-DE');

// Grundstueck: Baukoerper aus Massen, Grenzabstand und GRZ/GFZ
function grundstueck() {
  const b = +gb.value, t = +gt.value, g = +gg.value, grz = +document.querySelector('[name=geb]:checked').value, A = b * t;
  $('gbO').textContent = b + ' m'; $('gtO').textContent = t + ' m'; $('ggO').textContent = g;
  const hb = b - 6, ht = Math.min(t - 6, 14, grz * A / hb);           // 3 m Abstand, max. 14 m Gebaeudetiefe
  const gf = Math.min(hb * ht * g, 1.2 * A), wf = gf * .78;
  $('gA').textContent = z(A) + ' m²'; $('gW').textContent = z(wf) + ' m²'; $('gN').textContent = Math.max(1, Math.floor(wf / 85));
  const s = Math.min(820 / ((b + t) * .87), 440 / ((b + t) * .5)), H = 3 * s;
  const ox = 450 - (b - t) * .87 * s / 2, oy = 600 - (b + t) * .5 * s;
  const p = (x, y, e = 0) => [(ox + (x - y) * .87 * s).toFixed(1), (oy + (x + y) * .5 * s - e * H).toFixed(1)].join(' ');
  const poly = (k, ...q) => `<path class="${k}" d="M${q.join('L')}Z"/>`;
  const x0 = 3, x1 = 3 + hb, y0 = Math.max(3, (t - ht) / 2 - 2), y1 = y0 + ht;
  let o = poly('flur', p(0, 0), p(b, 0), p(b, t), p(0, t)) + poly('grenze', p(3, 3), p(b - 3, 3), p(b - 3, t - 3), p(3, t - 3));
  for (let i = 0; i < g; i++) {
    o += poly('wand', p(x0, y1, i), p(x1, y1, i), p(x1, y1, i + 1), p(x0, y1, i + 1)) + poly('wand d', p(x1, y0, i), p(x1, y1, i), p(x1, y1, i + 1), p(x1, y0, i + 1));
    const n = Math.max(2, Math.round(hb / 4)), f = hb / n;
    for (let k = 0; k < n; k++) o += poly('fenster', p(x0 + f * (k + .22), y1, i + .12), p(x0 + f * (k + .78), y1, i + .12), p(x0 + f * (k + .78), y1, i + .8), p(x0 + f * (k + .22), y1, i + .8));
  }
  o += poly('dach', p(x0, y0, g), p(x1, y0, g), p(x1, y1, g), p(x0, y1, g));
  const m = (a, c, txt, an, dx) => { const [ax, ay] = a.split(' ').map(Number), [cx, cy] = c.split(' ').map(Number); return `<text x="${(ax + cx) / 2 + dx}" y="${(ay + cy) / 2 + 26}" text-anchor="${an}">${txt}</text>`; };
  $('gsZ').innerHTML = o + m(p(0, t), p(b, t), b + ' m', 'end', -14) + m(p(b, 0), p(b, t), t + ' m', 'start', 14);
}
const gb = $('gb'), gt = $('gt'), gg = $('gg');
$('gs').addEventListener('input', grundstueck); grundstueck();

// Verkaufsplan
const plan = [
  ['Bewertung', 1, 1, 'Termin vor Ort, Vergleichswerte, Bodenrichtwert. Danach steht der Angebotspreis schriftlich fest.'],
  ['Unterlagen', 2, 3, 'Grundbuchauszug, Energieausweis, Teilungserklärung, Protokolle der letzten drei Eigentümerversammlungen. Wir fordern alles an, was fehlt.'],
  ['Mappe und Fotos', 4, 4, 'Aufmaß, Grundriss, Fotos bei gutem Licht. Daraus entsteht die Portfolio-Mappe Ihrer Immobilie.'],
  ['Besichtigungen', 5, 9, 'Einzeltermine statt Massenbesichtigung. Sie bekommen nach jedem Termin eine kurze Rückmeldung.'],
  ['Prüfung', 10, 11, 'Finanzierungsbestätigung der Bank und Reservierung. Erst danach nehmen wir die Immobilie aus dem Angebot.'],
  ['Notar', 12, 13, 'Der Kaufvertragsentwurf liegt Verbrauchern in der Regel zwei Wochen vor der Beurkundung vor. Offene Punkte klären wir vorher.'],
  ['Übergabe', 14, 16, 'Kaufpreis ist eingegangen, Zählerstände sind notiert, alle Schlüssel sind übergeben. Dazu ein Protokoll für beide Seiten.']
];
$('gantt').innerHTML = plan.map(([n, a, e], i) => `<button type="button" data-i="${i}" style="--a:${a};--e:${e + 1}"><span>${n}</span><i></i><em>${a === e ? 'Woche ' + a : a + '. bis ' + e + '. Woche'}</em></button>`).join('');
const zeige = i => { document.querySelectorAll('#gantt button').forEach((b, k) => { b.classList.toggle('an', k === i); b.setAttribute('aria-pressed', k === i); }); $('ganttI').innerHTML = `<h3 class="serif">${plan[i][0]}</h3><p>${plan[i][3]}</p>`; };
$('gantt').onclick = e => { const b = e.target.closest('button'); if (b) zeige(+b.dataset.i); }; zeige(0);
new IntersectionObserver((e, o) => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('da'); o.disconnect(); } }), { threshold: .25 }).observe($('gantt'));

// Kaufkosten
function kosten() {
  const p = +$('kp').value, e = +$('ek').value, s = +$('sz').value, teile = [['Kaufpreis', p], ['Grunderwerbsteuer 6,5 %', p * .065], ['Notar und Grundbuch', p * .02]];
  if ($('mk').checked) teile.push(['Käuferprovision', p * .0357]);
  const sum = teile.reduce((a, t) => a + t[1], 0), d = Math.max(0, sum - e);
  $('kpO').textContent = '€ ' + z(p); $('ekO').textContent = '€ ' + z(e); $('szO').textContent = s.toLocaleString('de-DE', { minimumFractionDigits: 1 }) + ' %';
  $('saeule').innerHTML = teile.slice(1).map((t, i) => `<i class="t${i}" style="flex:${t[1]}"></i>`).join('');
  $('kkL').innerHTML = teile.map((t, i) => `<li class="${i ? 't' + (i - 1) : ''}"><span>${t[0]}</span><span>€ ${z(t[1])}</span></li>`).join('') + `<li class="sum"><span>Gesamt</span><span>€ ${z(sum)}</span></li>`;
  $('rate').textContent = '€ ' + z(d * (s + 2) / 1200);
}
document.querySelector('.kk').addEventListener('input', kosten); kosten();
