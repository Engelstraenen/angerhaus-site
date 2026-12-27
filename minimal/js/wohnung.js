// Wohnungsseite: füllt sich aus js/wohnungen.js, Aufruf mit wohnung.html?id=2.1
(() => {
  const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), wunsch = q.get('id') || q.get('w');
  const w = WOHNUNGEN.find(o => o.id === wunsch) || WOHNUNGEN.find(o => o.id === '2.1'), etage = +w.id[0], dach = etage === 3;
  document.title = `Wohnung ${w.id} · ANGERHAUS Immobilien`;
  $('nr').textContent = w.id;
  $('preis').textContent = w.status === 'verkauft' ? 'verkauft' : euro(w.preis);
  $('eck').innerHTML = [['Lage', `${w.ebene.name} ${w.seite}`], ['Wohnfläche', `${w.qm} m²`], ['Zimmer', w.zimmer], ['Außen', w.aussen], ['Status', w.status]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  if (w.status === 'verkauft') { $('frage').textContent = 'Freie Wohnungen ansehen'; $('frage').href = 'index.html#etagen'; }

  // Aufsichten: Breite und Höhe der Datei je Wohnung
  const MASSE = { '0.1': [1278, 1092], '0.2': [1343, 1089], '1.1': [1066, 1069], '1.2': [1097, 1051], '2.1': [1066, 1069], '2.2': [1097, 1053], '3.1': [1039, 1073], '3.2': [1059, 1054] };
  const [b, h] = MASSE[w.id], img = new Image(b, h);
  img.fetchPriority = 'high'; img.alt = `Wohnung ${w.id} von schräg oben, vollständig eingerichtet`; img.src = `img/wohnung-${w.id.replace('.', '-')}-${matchMedia('(max-width:700px)').matches ? 800 : b}.webp`;
  $('aufsicht').append(img); $('einheit').classList.toggle('garten', etage === 0);

  const tisch = w.typ === 'R' && !dach ? 'einen Tisch mit sechs Stühlen' : 'einen runden Esstisch';
  const TEXT = {
    Wohnen: `Bodentiefe Schiebetüren ${dach ? 'zur Dachterrasse' : etage ? 'zum Balkon' : 'zum Garten'}, Eichendielen, Platz für Sofa und ${tisch}.`,
    Kochen: 'Offen zum Essplatz, Fenster über der Spüle, Arbeitsfläche über Eck.',
    Schlafen: 'Zur Gartenseite, mit Schrankwand und Platz für ein Doppelbett.',
    Bad: 'Tageslicht, Wanne und Handtuchheizkörper.',
    'Zimmer 1': 'Bett, Schreibtisch und Schrank passen hinein, ohne dass es eng wird.',
    'Zimmer 2': 'Als Arbeits- und Gästezimmer eingerichtet.',
    Zimmer: `Für Kind, Gäste oder Büro, ${dach ? 'mit Fenster direkt am Schreibtisch.' : 'mit Platz für ein Regal über die ganze Wand.'}`,
    Flur: 'Verbindet alle Räume, vom Treppenhaus bis zum Wohnzimmer.'
  };
  const roh = RAEUME[w.typ + (dach ? 'D' : '')].map(([n, a, c, d, e]) => [n, (d - a) * (e - c)]), f = w.qm / roh.reduce((s, r) => s + r[1], 0);
  $('raeume').innerHTML = roh.sort((a, c) => (a[0] === 'Flur') - (c[0] === 'Flur')).map(([n, m]) => `<li><b>${n}</b><span>${(m * f).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m²</span><p>${TEXT[n]}</p></li>`).join('');
  document.querySelector(`.zwei [data-id="${w.id}"]`).setAttribute('aria-current', 'page');
})();
