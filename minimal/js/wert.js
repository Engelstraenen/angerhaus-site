(() => {
  const $ = id => document.getElementById(id), z = n => Math.round(n).toLocaleString('de-DE');
  const G = {
    bj: [['vor 1950', -4], ['1950 bis 1979', -9], ['1980 bis 1999', -4], ['2000 bis 2015', 0], ['ab 2016', 6]],
    zu: [['renovierungsbedürftig', -14], ['gepflegt', 0], ['kernsaniert', 7]],
    en: [['A+ bis B', 4], ['C bis D', 0], ['E bis F', -5], ['G bis H', -10]]
  };
  const EX = [['Balkon', 2], ['Stellplatz', 3], ['Aufzug', 2], ['Garten', 4]];
  const w = { ort: 0, bj: 3, zu: 1, en: 1, ex: new Set() };
  const wunsch = ORTE.findIndex(o => o[0] === new URLSearchParams(location.search).get('ort')); if (wunsch > 0) w.ort = wunsch;
  const radio = (id, l, an) => $(id).innerHTML = l.map((t, i) => `<label><input type="radio" name="${id}" value="${i}"${i === an ? ' checked' : ''}><span>${t}</span></label>`).join('');
  radio('orte', ORTE.map(o => o[0]), w.ort); for (const k in G) radio(k, G[k].map(x => x[0]), w[k]);
  $('ex').innerHTML = EX.map((x, i) => `<label><input type="checkbox" value="${i}"><span>${x[0]}</span></label>`).join('');
  function rechne() {
    const f = document.forms.wf || $('wf'), v = n => +f.querySelector(`[name=${n}]:checked`).value, qm = +$('wq').value, o = ORTE[v('orte')];
    $('wqO').textContent = qm + ' m²';
    const basis = qm * o[1], st = [['Baujahr', G.bj[v('bj')][1]], ['Zustand', G.zu[v('zu')][1]], ['Energie', G.en[v('en')][1]], ['Ausstattung', [...$('ex').querySelectorAll(':checked')].reduce((a, c) => a + EX[c.value][1], 0)]];
    const pr = st.reduce((a, s) => a + s[1], 0), wert = basis * (1 + pr / 100);
    $('wS').textContent = `€ ${z(wert * .95 / 1000)}.000 bis ${z(wert * 1.05 / 1000)}.000`;
    $('wM').textContent = `Mittelwert € ${z(wert / 1000)}.000, das sind € ${z(wert / qm)} je m²`;
    $('treppe').innerHTML = `<div class="b"><span>${qm} m² in ${o[0]}</span><b>€ ${z(basis)}</b></div>` + st.map(([n, p]) => `<div class="${p < 0 ? 'm' : p > 0 ? 'p' : ''}"><span>${n}</span><i style="--w:${Math.abs(p) / 14}"></i><b>${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)} %</b></div>`).join('');
  }
  $('wf').addEventListener('input', rechne); rechne();
})();
