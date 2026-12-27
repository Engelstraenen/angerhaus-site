// Terminwahl: die naechsten fuenf Werktage
(() => {
  const f = document.getElementById('termin'), t = document.getElementById('tage'), d = new Date(), tage = [], frei = ['24.12', '25.12', '26.12', '31.12', '1.1', '1.5', '3.10', '1.11'];
  while (tage.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !frei.includes(`${d.getDate()}.${d.getMonth() + 1}`)) tage.push(d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' })); }
  t.innerHTML = tage.map((x, i) => `<label><input type="radio" name="tag" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('');
  f.addEventListener('submit', e => { e.preventDefault(); const w = new FormData(f);
    document.getElementById('terminI').textContent = `${w.get('thema')}, ${w.get('tag')} um ${w.get('zeit')}: So käme die Anfrage im Büro an. In dieser Demo wurde nichts gesendet.`; });
})();
