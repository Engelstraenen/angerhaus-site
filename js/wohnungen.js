// Haus am Angerbach, Ratingen (fiktiv) · 4 Ebenen, je Ebene zwei Wohnungen links/rechts vom Treppenhaus.
// Grundriss in Metern: x = Hausbreite 0–24, y = Tiefe ab Gartenfassade 0–9. Treppenhaus x 10–14, y 0–5,5.
const PLAN = {
  L: {
    umriss: [[0,0],[10,0],[10,9],[0,9]],
    raeume: [
      ['Wohnen',0,0,6.2,5.5], ['Schlafen',6.2,0,10,4.1], ['Kochen',0,5.5,3.5,9],
      ['Zimmer',3.5,5.5,7,9], ['Flur',6.2,4.1,10,5.5], ['Bad',7,5.5,10,9]
    ],
    waende: [[6.2,0,6.2,4.4],[6.2,4.1,7.2,4.1],[8.1,4.1,10,4.1],[3.5,5.5,4.4,5.5],[5.3,5.5,8,5.5],[8.9,5.5,10,5.5],[3.5,5.5,3.5,9],[7,5.5,7,9]],
    tueren: [[7.2,4.1,.9,0],[4.4,5.5,.9,1],[8,5.5,.9,1]], eingang: [10,4.35],
    // Fenster [x1,y1,x2,y2,Art]: 1 = bodentiefe Schiebetuer zum Balkon
    fenster: [[1,0,5.2,0,1],[7,0,9.2,0],[.9,9,2.6,9],[4.3,9,6.2,9],[8,9,9,9],[0,6.4,0,8]]
  },
  R: {
    umriss: [[14,0],[24,0],[24,9],[10,9],[10,5.5],[14,5.5]],
    raeume: [
      ['Wohnen',17.8,0,24,5.5], ['Schlafen',14,0,17.8,4.1], ['Kochen',20.5,5.5,24,9],
      ['Zimmer 1',17,5.5,20.5,9], ['Flur',14,4.1,17.8,5.5], ['Bad',15.2,5.5,17,9], ['Zimmer 2',10,5.5,15.2,9]
    ],
    waende: [[17.8,0,17.8,4.4],[17.8,4.1,16.8,4.1],[15.9,4.1,14,4.1],[20.5,5.5,19.6,5.5],[18.7,5.5,16.6,5.5],[15.7,5.5,15.1,5.5],[14.2,5.5,14,5.5],[20.5,5.5,20.5,9],[17,5.5,17,9],[15.2,5.5,15.2,9]],
    tueren: [[15.9,4.1,.9,0],[18.7,5.5,.9,1],[15.7,5.5,.9,1],[14.2,5.5,.9,1]], eingang: [14,4.35],
    fenster: [[18.8,0,23,0,1],[14.8,0,17,0],[21.4,9,23.1,9],[17.8,9,19.7,9],[15.7,9,16.5,9],[11.2,9,13.4,9],[24,6.4,24,8]]
  }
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
