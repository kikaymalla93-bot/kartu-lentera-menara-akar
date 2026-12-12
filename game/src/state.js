// Run state helpers: a seeded RNG (so ?seed= and screenshot staging are
// deterministic) and the branching room map of the Menara Akar.
// The map has 8 rows; the last row is the boss alone at the top, the row
// before it is always a rest camp, and every node links upward to one or
// two nodes in the next row, so a run is a path the player chooses.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const NODE_META = {
  battle: { label: 'Pertarungan', icon: 'sword', color: '#e2603f' },
  elite:  { label: 'Elite', icon: 'skull', color: '#c94f7c' },
  rest:   { label: 'Api Unggun', icon: 'flame', color: '#f0a03c' },
  shop:   { label: 'Pedagang', icon: 'coin', color: '#e8c84a' },
  event:  { label: 'Peristiwa', icon: 'eye', color: '#7ac7d9' },
  boss:   { label: 'Ibu Akar', icon: 'boss', color: '#b06ee0' },
};

const ROW_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'shop'],
  ['battle', 'elite', 'rest', 'battle'],
  ['event', 'battle', 'shop', 'battle'],
  ['elite', 'battle', 'event', 'rest'],
  ['battle', 'shop', 'elite', 'battle'],
  ['rest', 'rest', 'rest'],
  ['boss'],
];

export function buildMap(rng) {
  const rows = [];
  const nodes = [];
  ROW_TYPES.forEach((types, row) => {
    const shuffled = row === 0 || row >= 6 ? types.slice() : shuffle(rng, types);
    const rowNodes = shuffled.map((type, i) => {
      const node = {
        id: 'n' + row + '-' + i, row, col: i, type,
        x: (i + 1) / (shuffled.length + 1),
        next: [], visited: false, done: false,
      };
      nodes.push(node);
      return node;
    });
    rows.push(rowNodes);
  });
  for (let row = 0; row < rows.length - 1; row++) {
    const cur = rows[row], nxt = rows[row + 1];
    cur.forEach((node) => {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.65) node.next.push(sorted[1].id);
    });
    // Guarantee every upper node is reachable from below.
    nxt.forEach((up) => {
      if (!cur.some((n) => n.next.includes(up.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    });
  }
  return { rows, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}
