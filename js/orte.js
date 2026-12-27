// Preise sind Beispielwerte der Demo
const ORTE = [
  ['Mitte', 6230, 'Marktplatz, kurze Wege, viel Altbau. Wer hier kauft, verzichtet oft gern auf das zweite Auto.', 'Wohnungen 60 bis 110 m²'],
  ['Hösel', 6480, 'Wald vor der Tür und eine eigene S-Bahn-Station der S6 nach Düsseldorf und Essen.', 'Häuser mit großem Garten'],
  ['Lintorf', 5650, 'Eigener Ortskern mit Läden, Schulen und Vereinen. Bei Familien gefragt.', 'Reihenhäuser und Doppelhälften'],
  ['Homberg', 5380, 'Dörflich, viel Feld drumherum, schnell auf der Autobahn.', 'Einfamilienhäuser ab 130 m²'],
  ['Breitscheid', 5290, 'Ruhige Wohnstraßen am Nordrand der Stadt, nah am Autobahnkreuz.', 'Freistehende Häuser'],
  ['Tiefenbroich', 5120, 'Zwischen Grünem See und Gewerbe. Hier wird gerade viel saniert.', 'Wohnungen und Siedlungshäuser'],
  ['West', 4780, 'Große Wohnanlagen mit viel Grün dazwischen. Der Einstieg in den Ratinger Markt.', 'Wohnungen ab 45 m²']
];
if (document.getElementById('ortL')) {
  const L = document.getElementById('ortL'), R = document.getElementById('ortR');
  L.innerHTML = ORTE.map((o, i) => `<button type="button" class="serif" data-i="${i}">${o[0]}</button>`).join('');
  const an = i => { const o = ORTE[i]; L.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('an', k === i); b.setAttribute('aria-pressed', k === i); });
    R.innerHTML = `<b class="serif">€ ${o[1].toLocaleString('de-DE')}</b><small>je m², Beispielwert</small><p>${o[2]}</p><p class="t">${o[3]}</p><a class="more dark" href="wert.html?ort=${encodeURIComponent(o[0])}">Wert in ${o[0]} berechnen</a>`; };
  L.onclick = e => { const b = e.target.closest('button'); if (b) an(+b.dataset.i); };
  L.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') { const b = e.target.closest('button'); if (b) an(+b.dataset.i); } });
  an(0);
}
