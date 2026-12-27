// Haus am Angerbach, Ratingen (fiktiv). Räume je Grundriss: Name, x1, y1, x2, y2 in Metern (L links, R rechts, D Dachgeschoss)
const RAEUME = {
  L: [['Wohnen', 0, 0, 6.2, 5.5], ['Schlafen', 6.2, 0, 10, 4.1], ['Kochen', 0, 5.5, 3.5, 9], ['Zimmer', 3.5, 5.5, 7, 9], ['Flur', 6.2, 4.1, 10, 5.5], ['Bad', 7, 5.5, 10, 9]],
  R: [['Wohnen', 17.8, 0, 24, 5.5], ['Schlafen', 14, 0, 17.8, 4.1], ['Kochen', 20.5, 5.5, 24, 9], ['Zimmer 1', 17, 5.5, 20.5, 9], ['Flur', 14, 4.1, 17.8, 5.5], ['Bad', 15.2, 5.5, 17, 9], ['Zimmer 2', 10, 5.5, 15.2, 9]],
  LD: [['Wohnen', 2.2, 1.5, 6.7, 5.5], ['Schlafen', 6.7, 1.5, 10, 4.1], ['Kochen', 2.2, 5.5, 4.7, 9], ['Zimmer', 4.7, 5.5, 7.4, 9], ['Flur', 6.7, 4.1, 10, 5.5], ['Bad', 7.4, 5.5, 10, 9]],
  RD: [['Wohnen', 17.3, 1.5, 21.8, 5.5], ['Schlafen', 14, 1.5, 17.3, 4.1], ['Kochen', 19.6, 5.5, 21.8, 9], ['Zimmer 1', 17, 5.5, 19.6, 9], ['Flur', 14, 4.1, 17.3, 5.5], ['Bad', 15.2, 5.5, 17, 9], ['Zimmer 2', 10, 5.5, 15.2, 9]]
};
const EBENEN = [
  { key:'eg',  kurz:'EG',    name:'Erdgeschoss',     qmPreis:5480 },
  { key:'og1', kurz:'1. OG', name:'1. Obergeschoss', qmPreis:5570 },
  { key:'og2', kurz:'2. OG', name:'2. Obergeschoss', qmPreis:5667 },
  { key:'dg',  kurz:'DG',    name:'Dachgeschoss',    qmPreis:6280 }
];
const STATUS = { '0.2':'reserviert', '1.1':'verkauft' };
const WOHNUNGEN = EBENEN.flatMap((e,i) => ['L','R'].map(typ => {
  const qm = (typ === 'R' ? 105 : 84) - (i === 3 ? 13 : 0);
  const id = `${i}.${typ === 'R' ? 1 : 2}`;
  return {
    id, typ, ebene:e, qm, zimmer: typ === 'R' ? 4 : 3,
    seite: typ === 'L' ? 'links' : 'rechts',
    aussen: i === 0 ? 'Gartenanteil' : i === 3 ? 'Dachterrasse' : 'Balkon 9 m²',
    preis: Math.round(qm * e.qmPreis / 1000) * 1000,
    status: STATUS[id] || 'frei'
  };
}));
const euro = n => '€ ' + n.toLocaleString('de-DE');
