// Kartu Lentera: Menara Akar - a roguelike deckbuilder.
// You are the lantern keeper climbing a root tower: choose a path on the
// branching room map, fight with a hand of cards against enemies whose
// intents are shown above their heads, draft a reward card after every
// victory, rest, shop, brave events, and face Ibu Akar at the top.
// Mouse: click a card, then click a target enemy. Keyboard: 1-9 select a
// card, Enter plays it (or ends the turn), Space ends turn, Esc cancels,
// M mutes, D views the deck. No network, no assets: all art and sound are
// generated in code. ?shot=battle|map|reward|end&seed=1 stages screenshots.
import { CARDS, REWARD_POOL, starterDeck, cardView } from './cards.js';
import { ENEMIES, RELICS, encounterFor } from './enemies.js';
import { makeRng, shuffle, buildMap, NODE_META } from './state.js';
import { icon, cardHtml, keeperSvg, enemySvg, statusChips, hpBar } from './render.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let uid = 1;
const inst = (id, up) => ({ uid: uid++, id, up: !!up });

let S = null; // whole game state

function newRun(seed) {
  const rng = makeRng(seed);
  S = {
    rng, seed, screen: 'map', overlay: null, overlayMode: null,
    hp: 72, maxHp: 72, gold: 99,
    deck: starterDeck().map((id) => inst(id)),
    relics: [], map: buildMap(rng),
    currentId: null, available: [], floor: 0,
    kills: 0, turns: 0, cardsPlayed: 0, battlesWon: 0,
    battle: null, reward: null, shop: null, event: null, end: null,
    log: 'Pilih ruangan pertama di kaki Menara Akar.',
  };
  S.available = S.map.rows[0].map((n) => n.id);
  return S;
}

const curNode = () => (S.currentId ? S.map.byId[S.currentId] : null);
const aliveEnemies = () => S.battle.enemies.filter((e) => e.hp > 0);
const hasRelic = (id) => S.relics.includes(id);

/* ---------------- map / rooms ---------------- */
function enterNode(id) {
  const node = S.map.byId[id];
  if (!S.available.includes(id)) return;
  S.currentId = id;
  S.floor = node.row + 1;
  node.visited = true;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node);
  else if (node.type === 'rest') { S.screen = 'rest'; S.restDone = false; }
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') openEvent();
  render();
}

function completeNode() {
  const node = curNode();
  if (node) { node.done = true; S.available = node.next.slice(); }
  S.screen = 'map';
  S.log = node && node.row >= 6 ? 'Boss menanti di puncak menara.' : 'Pilih ruangan berikutnya di peta.';
  render();
}

function openShop() {
  const cards = pickRewardCards(3).map((id) => ({
    id, price: { common: 45, uncommon: 72, rare: 115 }[CARDS[id].rarity] + Math.floor(S.rng() * 12), sold: false,
  }));
  const relicPool = Object.keys(RELICS).filter((r) => !hasRelic(r));
  S.shop = { cards, relic: relicPool.length ? relicPool[Math.floor(S.rng() * relicPool.length)] : null, removed: false, healed: false };
  S.screen = 'shop';
}

const EVENTS = [
  {
    id: 'sumur', title: 'Sumur Bintang', icon: 'star',
    text: 'Di ceruk akar ada sumur kecil berisi air bercahaya bintang. Permukaannya memantulkan wajahmu yang lelah.',
    choices: [
      { label: 'Minum dalam-dalam', sub: 'Pulihkan 22 HP', run() { heal(22); return 'Air bintang terasa hangat. HP pulih 22.'; } },
      { label: 'Celupkan lentera', sub: 'HP maks +8, kehilangan 6 HP', run() { S.maxHp += 8; damagePlayerRaw(6); return 'Api lentera membesar. HP maksimum +8.'; } },
      { label: 'Lempar koin', sub: 'Bayar 30 emas, dapat kartu Pusaka acak', run() {
        if (S.gold < 30) return 'Emasmu tidak cukup. Sumur hanya berkilau.';
        S.gold -= 30; const id = randomCardOfRarity('rare'); S.deck.push(inst(id));
        return 'Sumur memberi kartu Pusaka: ' + CARDS[id].name + '.'; } },
    ],
  },
  {
    id: 'bisik', title: 'Akar Berbisik', icon: 'root',
    text: 'Akar tua berdenyut dan membisikkan nama kartu-kartumu. Ia menawarkan kekuatan, dengan harga darah.',
    choices: [
      { label: 'Dengarkan bisikan', sub: 'Tingkatkan 1 kartu acak, kehilangan 8 HP', run() {
        const pool = S.deck.filter((c) => !c.up);
        if (!pool.length) return 'Semua kartumu sudah ditingkatkan.';
        const c = pool[Math.floor(S.rng() * pool.length)]; c.up = true; damagePlayerRaw(8);
        return CARDS[c.id].name + ' ditingkatkan menjadi versi +.'; } },
      { label: 'Tidur di bawah akar', sub: 'Pulihkan 14 HP', run() { heal(14); return 'Kau bermimpi tentang puncak menara. HP pulih 14.'; } },
    ],
  },
  {
    id: 'lentera', title: 'Lentera Padam', icon: 'lantern',
    text: 'Lentera penjaga sebelumnya tergeletak padam, masih menyimpan bara kecil dan sebuah pusaka.',
    choices: [
      { label: 'Ambil pusakanya', sub: 'Dapat relic acak, kehilangan 10 HP', run() {
        const pool = Object.keys(RELICS).filter((r) => !hasRelic(r));
        damagePlayerRaw(10);
        if (!pool.length) { S.gold += 60; return 'Tidak ada pusaka tersisa, hanya 60 emas.'; }
        const r = pool[Math.floor(S.rng() * pool.length)]; gainRelic(r);
        return 'Kau mendapat relic: ' + RELICS[r].name + '.'; } },
      { label: 'Nyalakan kembali', sub: 'Dapat 55 emas dan pulihkan 8 HP', run() { S.gold += 55; heal(8); return 'Api menyala lagi. +55 emas, HP pulih 8.'; } },
    ],
  },
];

function openEvent() {
  S.event = { def: EVENTS[Math.floor(S.rng() * EVENTS.length)], result: null };
  S.screen = 'event';
}

function heal(n) { S.hp = Math.min(S.maxHp, S.hp + n); }
function damagePlayerRaw(n) { S.hp -= n; if (S.hp <= 0) { S.hp = 0; gameOver(false, 'Lenteramu padam di tengah jalan.'); } }
function gainRelic(id) {
  S.relics.push(id);
  if (id === 'jantungkecil') { S.maxHp += 14; heal(14); }
}
function randomCardOfRarity(rarity) {
  const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity);
  return pool[Math.floor(S.rng() * pool.length)];
}
function pickRewardCards(n, elite) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const roll = S.rng();
    const rarity = elite
      ? (roll < 0.35 ? 'rare' : roll < 0.75 ? 'uncommon' : 'common')
      : (roll < 0.10 ? 'rare' : roll < 0.40 ? 'uncommon' : 'common');
    const id = randomCardOfRarity(rarity);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/* ---------------- battle ---------------- */
function makeEnemy(defId, row) {
  const def = ENEMIES[defId];
  const scale = 1 + row * 0.07;
  const hp = Math.round(def.hp * scale * (0.92 + S.rng() * 0.16));
  const e = { defId, def, hp, maxHp: hp, block: 0, status: { kuat: 0, rapuh: 0, terluka: 0, racun: 0 }, intent: null, lastMove: -1 };
  rollIntent(e);
  return e;
}

function rollIntent(e) {
  const moves = e.def.moves;
  let idx = Math.floor(S.rng() * moves.length);
  if (idx === e.lastMove && moves.length > 1) idx = (idx + 1) % moves.length;
  e.lastMove = idx;
  e.intent = moves[idx];
}

function intentLabel(e) {
  const m = e.intent, k = e.status.kuat;
  const atk = (d) => Math.max(0, Math.floor((d + k) * (e.status.rapuh > 0 ? 0.75 : 1)));
  switch (m.kind) {
    case 'attack': return { text: 'Intent: Attack ' + atk(m.dmg), cls: '' };
    case 'multi': return { text: 'Intent: Attack ' + atk(m.dmg) + 'x' + m.hits, cls: '' };
    case 'drain': return { text: 'Intent: Drain ' + atk(m.dmg), cls: '' };
    case 'block': return { text: 'Intent: Block ' + m.block, cls: 'calm' };
    case 'buff': return { text: 'Intent: Buff Kuat +' + m.strength, cls: 'buff' };
    case 'debuff': return { text: 'Intent: Debuff', cls: 'buff' };
    default: return { text: 'Intent: ?', cls: '' };
  }
}

function startBattle(node) {
  const ids = encounterFor(S.rng, node.row, node.type);
  S.battle = {
    nodeType: node.type, row: node.row,
    enemies: ids.map((id) => makeEnemy(id, node.row)),
    draw: shuffle(S.rng, S.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: 0,
    status: { kuat: hasRelic('tanduk') ? 1 : 0, rapuh: 0, terluka: 0, racun: 0 },
    powers: {}, turn: 0, selected: -1, target: 0, busy: false,
    fresh: { rapuh: 0, terluka: 0 }, shake: '', log: '',
  };
  S.screen = 'battle';
  startTurn(true);
  S.battle.log = node.type === 'boss'
    ? 'Ibu Akar Penelan Cahaya bangkit. Rebut kembali cahaya menara!'
    : 'Musuh menghadang di lantai ' + S.floor + '. Baca Intent mereka, lalu mainkan kartu.';
}

function drawCards(n) {
  const B = S.battle;
  for (let i = 0; i < n; i++) {
    if (!B.draw.length) {
      if (!B.discard.length) return;
      B.draw = shuffle(S.rng, B.discard); B.discard = [];
    }
    if (B.hand.length < 10) B.hand.push(B.draw.pop());
  }
}

function startTurn(first) {
  const B = S.battle;
  B.turn++; S.turns++;
  B.block = 0;
  B.maxEnergy = 3 + (B.powers.jantung ? 1 : 0);
  B.energy = B.maxEnergy + (first && hasRelic('sumbu') ? 1 : 0);
  if (B.energy > B.maxEnergy) B.maxEnergy = B.energy;
  // Racun Akar ticks, then enemy debuffs fade.
  for (const e of B.enemies) {
    if (e.hp > 0 && e.status.racun > 0) {
      e.hp -= e.status.racun;
      B.log = 'Racun Akar menggerogoti ' + e.def.name + ' sebesar ' + e.status.racun + '.';
      e.status.racun = Math.max(0, e.status.racun - 1);
      if (e.hp <= 0) onEnemyDeath(e);
    }
    if (!first) { e.status.rapuh = Math.max(0, e.status.rapuh - 1); e.status.terluka = Math.max(0, e.status.terluka - 1); }
    e.block = 0;
  }
  if (checkBattleEnd()) return;
  drawCards(5 + (B.powers.mahkota ? 1 : 0));
  B.selected = -1;
  const firstAlive = B.enemies.findIndex((e) => e.hp > 0);
  if (firstAlive >= 0) B.target = firstAlive;
}

function needsTarget(view) {
  return !view.all && (view.dmg || view.weak || view.vuln || view.poison);
}

function dealDamage(target, base, fromPlayer) {
  const B = S.battle;
  let dmg = base + (fromPlayer ? B.status.kuat : target.status.kuat);
  const attackerRapuh = fromPlayer ? B.status.rapuh : target.status.rapuh;
  if (attackerRapuh > 0) dmg = Math.floor(dmg * 0.75);
  if (!fromPlayer && B.status.terluka > 0) dmg = Math.floor(dmg * 1.5);
  if (fromPlayer && target.status.terluka > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  if (fromPlayer) {
    const absorbed = Math.min(target.block, dmg);
    target.block -= absorbed;
    target.hp -= (dmg - absorbed);
    B.shake = target.defId + B.enemies.indexOf(target);
    if (target.hp <= 0) onEnemyDeath(target);
    return dmg - absorbed;
  }
  const absorbed = Math.min(B.block, dmg);
  B.block -= absorbed;
  const through = dmg - absorbed;
  S.hp -= through;
  B.shake = 'player';
  if (through > 0) sfx.hurt(); else sfx.block();
  if (B.powers.mahkota && target.hp > 0) {
    target.hp -= 3;
    if (target.hp <= 0) onEnemyDeath(target);
  }
  return through;
}

function onEnemyDeath(e) {
  if (e.counted) return;
  e.counted = true; e.hp = Math.min(e.hp, 0); S.kills++;
}

function playCard(handIdx, targetIdx) {
  const B = S.battle;
  if (!B || B.busy || S.screen !== 'battle') return;
  const card = B.hand[handIdx];
  if (!card) return;
  const view = cardView(card);
  if (view.cost > B.energy) { B.log = 'Energi tidak cukup untuk ' + view.name + '.'; render(); return; }
  const targets = view.all ? aliveEnemies()
    : needsTarget(view) ? [B.enemies[targetIdx]].filter((e) => e && e.hp > 0) : [];
  if (needsTarget(view) && !view.all && !targets.length) { B.log = 'Pilih musuh sebagai target.'; render(); return; }

  B.energy -= view.cost;
  B.hand.splice(handIdx, 1);
  S.cardsPlayed++;
  sfx.card();
  const notes = [];
  if (view.power) {
    B.powers[view.power] = true; sfx.power();
    if (view.power === 'api') { B.status.kuat += 2; notes.push('Kuat +2'); }
    if (view.power === 'jantung') notes.push('Energi +1 tiap giliran');
    if (view.power === 'mahkota') notes.push('Ambil +1 kartu, duri 3');
  }
  if (view.block) { B.block += view.block; sfx.block(); notes.push('Blok +' + view.block); }
  if (view.heal) { heal(view.heal); notes.push('HP +' + view.heal); }
  if (view.energy) { B.energy += view.energy; notes.push('Energi +' + view.energy); }
  for (const t of targets) {
    if (view.dmg) {
      let total = 0;
      for (let h = 0; h < (view.hits || 1); h++) { if (t.hp > 0) total += dealDamage(t, view.dmg, true); }
      sfx.hit(); notes.push(t.def.name + ' kena ' + total);
    }
    if (t.hp > 0) {
      if (view.weak) t.status.rapuh += view.weak;
      if (view.vuln) t.status.terluka += view.vuln;
      if (view.poison) { t.status.racun += view.poison; sfx.poison(); notes.push('Racun Akar +' + view.poison); }
    }
  }
  if (view.draw) drawCards(view.draw);
  (view.exhaust || view.power ? B.exhaust : B.discard).push(card);
  B.selected = -1;
  B.log = view.name + ' dimainkan. ' + notes.join(', ') + (notes.length ? '.' : '');
  if (!checkBattleEnd()) render();
}

function endTurn() {
  const B = S.battle;
  if (!B || B.busy || S.screen !== 'battle') return;
  B.discard.push(...B.hand); B.hand = []; B.selected = -1; B.busy = true;
  sfx.turn();
  render();
  const queue = aliveEnemies().slice();
  const step = () => {
    const e = queue.shift();
    if (!e) {
      // Player debuffs fade, except ones applied this enemy phase.
      B.status.rapuh = Math.max(0, B.status.rapuh - (B.fresh.rapuh > 0 ? 0 : 1));
      B.status.terluka = Math.max(0, B.status.terluka - (B.fresh.terluka > 0 ? 0 : 1));
      B.fresh = { rapuh: 0, terluka: 0 };
      B.busy = false;
      if (S.hp <= 0) { gameOver(false, 'Cahaya lenteramu padam di lantai ' + S.floor + '.'); render(); return; }
      if (checkBattleEnd()) return;
      for (const en of aliveEnemies()) rollIntent(en);
      startTurn(false);
      if (S.screen === 'battle') { B.log = 'Giliran ' + B.turn + '. Energi penuh, tangan baru.'; render(); }
      return;
    }
    if (e.hp > 0) enemyAct(e);
    render();
    if (S.hp <= 0) { B.busy = false; gameOver(false, 'Cahaya lenteramu padam di lantai ' + S.floor + '.'); render(); return; }
    setTimeout(step, 520);
  };
  setTimeout(step, 420);
}

function enemyAct(e) {
  const B = S.battle, m = e.intent;
  if (m.kind === 'attack' || m.kind === 'drain') {
    const through = dealDamage(e, m.dmg, false);
    B.log = e.def.name + ' menyerang: ' + through + ' kerusakan masuk.';
    if (m.kind === 'drain') { e.hp = Math.min(e.maxHp, e.hp + m.heal); B.log += ' Ia menyerap ' + m.heal + ' HP.'; }
  } else if (m.kind === 'multi') {
    let total = 0;
    for (let h = 0; h < m.hits; h++) total += dealDamage(e, m.dmg, false);
    B.log = e.def.name + ' menyerang ' + m.hits + ' kali: total ' + total + ' masuk.';
  } else if (m.kind === 'block') {
    e.block += m.block; sfx.block();
    B.log = e.def.name + ' berlindung di balik Blok ' + e.block + '.';
  } else if (m.kind === 'buff') {
    e.status.kuat += m.strength; sfx.power();
    B.log = e.def.name + ' menguat: Kuat +' + m.strength + '.';
  } else if (m.kind === 'debuff') {
    if (m.weak) { B.status.rapuh += m.weak; B.fresh.rapuh += m.weak; }
    if (m.vuln) { B.status.terluka += m.vuln; B.fresh.terluka += m.vuln; }
    sfx.poison();
    B.log = e.def.name + ' melemahkanmu' + (m.weak ? ' (Rapuh ' + m.weak + ')' : '') + (m.vuln ? ' (Terluka ' + m.vuln + ')' : '') + '.';
  }
}

function checkBattleEnd() {
  const B = S.battle;
  if (!B || aliveEnemies().length > 0) return false;
  if (S.hp <= 0) { gameOver(false, 'Cahaya lenteramu padam.'); render(); return true; }
  S.battlesWon++;
  if (hasRelic('botol')) heal(6);
  if (B.nodeType === 'boss') {
    sfx.win();
    gameOver(true, 'Ibu Akar tumbang dan cahaya kembali ke puncak Menara Akar. Lentera penjaga menyala paling terang malam ini.');
    render(); return true;
  }
  let gold = B.nodeType === 'elite' ? 55 + Math.floor(S.rng() * 21) : 18 + Math.floor(S.rng() * 13);
  if (hasRelic('koin')) gold = Math.round(gold * 1.5);
  S.gold += gold;
  let relic = null;
  if (B.nodeType === 'elite') {
    const pool = Object.keys(RELICS).filter((r) => !hasRelic(r));
    if (pool.length) { relic = pool[Math.floor(S.rng() * pool.length)]; gainRelic(relic); }
  }
  S.reward = { gold, cards: pickRewardCards(3, B.nodeType === 'elite'), relic, elite: B.nodeType === 'elite' };
  S.screen = 'reward';
  sfx.win(); setTimeout(() => sfx.gold(), 350);
  render();
  return true;
}

function gameOver(win, text) {
  S.end = { win, text };
  S.screen = 'end';
  if (!win) sfx.lose();
}

/* ---------------- rendering ---------------- */
function hudHtml() {
  if (!S || S.screen === 'title') return '';
  return '<header class="hud">' +
    '<div class="title">Kartu Lentera<small>Menara Akar</small></div>' +
    '<span class="hud-stat hp">' + icon('heart', 20) + S.hp + ' / ' + S.maxHp + ' HP</span>' +
    '<span class="hud-stat gold">' + icon('coin', 20) + S.gold + ' Emas</span>' +
    '<span class="hud-stat">' + icon('lantern', 20) + 'Floor ' + Math.max(1, S.floor) + ' / 8</span>' +
    '<span class="hud-stat">' + icon('root', 20) + 'Deck ' + S.deck.length + ' kartu</span>' +
    '<div class="relic-row">' + S.relics.map((r) =>
      '<span class="relic" title="' + RELICS[r].name + ': ' + RELICS[r].text + '">' + icon(RELICS[r].icon, 20) + '</span>').join('') + '</div>' +
    '<div class="spacer"></div>' +
    '<button class="hud-btn" data-action="deck">Lihat Deck (D)</button>' +
    '<button class="hud-btn" data-action="mute">' + (isMuted() ? 'Suara: Mati' : 'Suara: Nyala') + ' (M)</button>' +
    '<button class="hud-btn" data-action="restart">Run Baru</button>' +
    '</header>';
}

function titleHtml() {
  return '<section class="screen"><div class="panel" style="max-width:920px">' +
    keeperSvg().replace('class="char keeper"', 'class="title-keeper"') +
    '<h1>Kartu Lentera: Menara Akar</h1>' +
    '<p>Kau penjaga lentera terakhir. Panjat <b>Menara Akar</b> lewat peta ruangan bercabang, ' +
    'lawan penghuni menara dengan deck kartu cahaya dan akar, kumpulkan kartu Pusaka dan relic, ' +
    'lalu rebut kembali cahaya dari <b>Ibu Akar Penelan Cahaya</b> di puncak.</p>' +
    '<div class="howto">' +
    '<div><b>1. Pilih jalan</b>Di peta, klik ruangan bercahaya: Pertarungan, Elite, Api Unggun, Pedagang, Peristiwa, sampai Boss di atas.</div>' +
    '<div><b>2. Baca Intent musuh</b>Tulisan di atas kepala musuh menunjukkan rencananya: Attack, Block, Buff, atau Debuff. Siapkan Blok sebelum serangan besar.</div>' +
    '<div><b>3. Mainkan kartu</b>Klik kartu lalu klik musuh, atau tekan <kbd>1</kbd>-<kbd>9</kbd> lalu <kbd>Enter</kbd>. Energi 3 per giliran, ambil 5 kartu. <kbd>Space</kbd> akhiri giliran, <kbd>M</kbd> suara, <kbd>D</kbd> deck.</div>' +
    '</div>' +
    '<button class="big-btn" data-action="start">Mulai Mendaki Menara</button>' +
    '<p style="font-size:13.5px;color:#a8c8b8">Roguelike deckbuilder orisinal - 27 kartu, 7 musuh + boss, status Rapuh / Terluka / Kuat / Racun Akar, tanpa jaringan.</p>' +
    '</div></section>';
}

function mapHtml() {
  const rows = S.map.rows;
  const pos = (n) => ({ x: n.x * 100, y: 93 - n.row * 12 });
  let paths = '';
  for (const n of S.map.nodes) {
    for (const nextId of n.next) {
      const a = pos(n), b = pos(S.map.byId[nextId]);
      const taken = n.done && S.map.byId[nextId].visited;
      const open = S.currentId === n.id && S.available.includes(nextId);
      paths += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" ' +
        'stroke="' + (taken ? '#ffca6a' : open ? '#ffe2a0' : 'rgba(200,230,205,0.34)') + '" ' +
        'stroke-width="' + (taken || open ? 1.1 : 0.55) + '" stroke-dasharray="' + (taken ? '0' : '1.6 1.3') + '" stroke-linecap="round"/>';
    }
  }
  const nodes = S.map.nodes.map((n) => {
    const p = pos(n), meta = NODE_META[n.type];
    const cls = ['node', n.type === 'boss' ? 'bossnode' : '',
      n.done ? 'done' : '', S.currentId === n.id && !n.done ? 'current' : '',
      S.available.includes(n.id) ? 'available' : 'locked'].join(' ');
    return '<button class="' + cls + '" style="left:' + p.x + '%;top:' + p.y + '%;--node:' + meta.color + '"' +
      ' data-action="node" data-arg="' + n.id + '" title="' + meta.label + ' - Floor ' + (n.row + 1) + '">' +
      icon(meta.icon, n.type === 'boss' ? 44 : 32) +
      '<span class="nlabel">' + meta.label + '</span></button>';
  }).join('');
  const legend = Object.values(NODE_META).map((m) =>
    '<span><span class="dot" style="background:' + m.color + '"></span>' + m.label + '</span>').join('');
  return '<section class="mapwrap">' +
    '<div class="map-title">Peta Menara Akar - Choose Your Path</div>' +
    '<div class="map-sub">' + S.log + ' Ruangan bercahaya bisa dipilih; Boss Ibu Akar menunggu di puncak (Floor 8).</div>' +
    '<div class="mapboard"><svg class="paths" viewBox="0 0 100 100" preserveAspectRatio="none">' + paths + '</svg>' + nodes + '</div>' +
    '<div class="legend">' + legend + '</div></section>';
}

function battleHtml() {
  const B = S.battle;
  const selectedView = B.selected >= 0 && B.hand[B.selected] ? cardView(B.hand[B.selected]) : null;
  const targeting = selectedView && needsTarget(selectedView);
  const enemies = B.enemies.map((e, i) => {
    const intent = intentLabel(e);
    return '<button class="fighter enemy' + (e.hp <= 0 ? ' dead' : '') +
      (targeting && e.hp > 0 ? ' targetable' : '') + (B.target === i && e.hp > 0 ? ' selected-enemy' : '') +
      (B.shake === e.defId + i ? ' shake' : '') + '" data-action="enemy" data-arg="' + i + '">' +
      (e.hp > 0 ? '<span class="intent ' + intent.cls + '">' + intent.text + '</span>' : '<span class="intent calm">Kalah</span>') +
      enemySvg(e.def) +
      '<span class="nameplate">' + e.def.name + '</span>' +
      hpBar(e.hp, e.maxHp, e.block) +
      '<span class="chips">' + statusChips(e.status) + '</span></button>';
  }).join('');
  const hand = B.hand.map((c, i) => {
    const view = cardView(c);
    const mid = (B.hand.length - 1) / 2;
    return cardHtml(view, {
      action: 'card', arg: i, key: i + 1,
      rot: (i - mid) * 4.5, lift: Math.abs(i - mid) * 9,
      affordable: view.cost <= B.energy, selected: B.selected === i,
    });
  }).join('');
  const orbs = Array.from({ length: B.maxEnergy }, (_, i) =>
    '<span class="orb' + (i < B.energy ? '' : ' spent') + '"></span>').join('');
  return '<section class="battle">' +
    '<div class="arena">' +
      '<div class="fighter player' + (B.shake === 'player' ? ' shake' : '') + '">' +
        '<span class="intent calm">Penjaga Lentera - Giliran ' + B.turn + '</span>' +
        keeperSvg() +
        '<span class="nameplate">Penjaga Lentera</span>' +
        hpBar(S.hp, S.maxHp, B.block) +
        '<span class="chips">' + statusChips(B.status) +
          Object.keys(B.powers).map((p) => '<span class="chip" style="--chip:#ffd166">Kekuatan: ' +
            { jantung: 'Jantung Menara', api: 'Api Abadi', mahkota: 'Mahkota Daun' }[p] + '</span>').join('') +
        '</span></div>' +
      '<div class="enemies">' + enemies + '</div>' +
    '</div>' +
    '<div class="logline">' + B.log + (targeting ? ' Klik musuh untuk memainkan ' + selectedView.name + '.' : '') + '</div>' +
    '<div class="handbar">' +
      '<div class="pile">' + icon('root', 26) + '<span class="count">' + B.draw.length + '</span>Deck<br>Draw Pile</div>' +
      '<div class="energy"><div class="orbs">' + orbs + '</div><div class="enum">' + B.energy + ' / ' + B.maxEnergy + '</div><div class="elabel">Energi</div></div>' +
      '<div class="hand">' + hand + '</div>' +
      '<div class="pile">' + icon('leaf', 26) + '<span class="count">' + B.discard.length + '</span>Discard<br>Buangan</div>' +
      '<button class="endturn" data-action="endturn">End Turn<small>Akhiri Giliran (Space)</small></button>' +
    '</div></section>';
}

function rewardHtml() {
  const R = S.reward;
  return '<section class="screen"><div class="panel" style="max-width:920px">' +
    '<h2>' + (R.elite ? 'Elite Tumbang!' : 'Menang!') + ' - Card Reward</h2>' +
    '<p class="reward-gold">+ ' + R.gold + ' Emas</p>' +
    (R.relic ? '<p>Kau mendapat relic <b>' + RELICS[R.relic].name + '</b>: ' + RELICS[R.relic].text + '</p>' : '') +
    '<p>Pilih <b>1 kartu</b> untuk ditambahkan ke deck-mu (sekarang ' + S.deck.length + ' kartu), atau lewati.</p>' +
    '<div class="card-row">' + R.cards.map((id, i) => cardHtml(cardView(inst(id)), { action: 'reward', arg: i })).join('') + '</div>' +
    '<button class="ghost-btn" data-action="skipreward">Lewati (Skip)</button>' +
    '</div></section>';
}

function restHtml() {
  return '<section class="screen"><div class="panel">' +
    '<h2>Api Unggun - Rest Site</h2>' +
    '<p>Api kecil di ceruk akar. HP-mu ' + S.hp + ' / ' + S.maxHp + '. Pilih satu:</p>' +
    '<div class="choice-row">' +
    '<button class="choice" data-action="rest-heal"' + (S.restDone ? ' disabled' : '') + '>' + icon('heart', 44) +
      '<h3>Istirahat</h3><p>Pulihkan 30% HP maksimum (' + Math.round(S.maxHp * 0.3) + ' HP).</p></button>' +
    '<button class="choice" data-action="rest-upgrade"' + (S.restDone ? ' disabled' : '') + '>' + icon('flame', 44) +
      '<h3>Tempa Kartu</h3><p>Tingkatkan 1 kartu di deck menjadi versi + yang lebih kuat.</p></button>' +
    '</div>' +
    (S.restDone ? '<button class="big-btn" data-action="continue">Lanjut ke Peta</button>' : '') +
    '</div></section>';
}

function shopHtml() {
  const sh = S.shop;
  return '<section class="screen"><div class="panel" style="max-width:960px">' +
    '<h2>Pedagang Akar - Shop</h2>' +
    '<p>Emasmu: <b style="color:#ffe28a">' + S.gold + '</b>. Klik kartu untuk membeli.</p>' +
    '<div class="card-row">' + sh.cards.map((item, i) =>
      '<div style="text-align:center">' +
      cardHtml(cardView(inst(item.id)), { action: item.sold ? '' : 'buy', arg: i, affordable: !item.sold && S.gold >= item.price }) +
      '<div class="reward-gold" style="margin-top:8px;font-size:18px">' + (item.sold ? 'Terjual' : item.price + ' Emas') + '</div></div>'
    ).join('') + '</div>' +
    '<div class="choice-row" style="margin-top:10px">' +
    '<button class="choice" data-action="shop-remove"' + (sh.removed || S.gold < 75 ? ' disabled' : '') + '>' + icon('thorn', 36) +
      '<h3>Buang Kartu</h3><p>Hapus 1 kartu dari deck selamanya.</p><div class="price">75 Emas</div></button>' +
    '<button class="choice" data-action="shop-heal"' + (sh.healed || S.gold < 40 ? ' disabled' : '') + '>' + icon('drop', 36) +
      '<h3>Ramuan Embun</h3><p>Pulihkan 20 HP sekarang.</p><div class="price">40 Emas</div></button>' +
    (sh.relic ? '<button class="choice" data-action="shop-relic"' + (S.gold < 150 ? ' disabled' : '') + '>' + icon(RELICS[sh.relic].icon, 36) +
      '<h3>' + RELICS[sh.relic].name + '</h3><p>' + RELICS[sh.relic].text + '</p><div class="price">150 Emas</div></button>' : '') +
    '</div>' +
    '<button class="big-btn" data-action="continue">Pergi ke Peta</button>' +
    '</div></section>';
}

function eventHtml() {
  const ev = S.event;
  return '<section class="screen"><div class="panel">' +
    '<div style="color:#ffca6a">' + icon(ev.def.icon, 54) + '</div>' +
    '<h2>' + ev.def.title + '</h2><p>' + ev.def.text + '</p>' +
    (ev.result
      ? '<p style="font-size:19px;color:#ffe9bd"><b>' + ev.result + '</b></p>' +
        '<button class="big-btn" data-action="continue">Lanjut ke Peta</button>'
      : '<div class="choice-row">' + ev.def.choices.map((c, i) =>
          '<button class="choice" data-action="event" data-arg="' + i + '"><h3>' + c.label + '</h3><p>' + c.sub + '</p></button>').join('') +
        '</div>') +
    '</div></section>';
}

function endHtml() {
  const e = S.end;
  return '<section class="screen"><div class="panel" style="max-width:900px">' +
    keeperSvg().replace('class="char keeper"', 'class="title-keeper"') +
    '<h1 style="font-size:40px">' + (e.win ? 'Cahaya Kembali! Menang!' : 'Lentera Padam...') + '</h1>' +
    '<p>' + e.text + '</p>' +
    '<div class="stats-grid">' +
    '<div class="stat-box"><div class="v">' + S.floor + ' / 8</div><div class="k">Floor Dicapai</div></div>' +
    '<div class="stat-box"><div class="v">' + S.kills + '</div><div class="k">Musuh Dikalahkan</div></div>' +
    '<div class="stat-box"><div class="v">' + S.deck.length + '</div><div class="k">Kartu di Deck</div></div>' +
    '<div class="stat-box"><div class="v">' + S.gold + '</div><div class="k">Emas Tersisa</div></div>' +
    '<div class="stat-box"><div class="v">' + S.turns + '</div><div class="k">Giliran Dimainkan</div></div>' +
    '<div class="stat-box"><div class="v">' + S.relics.length + '</div><div class="k">Relic</div></div>' +
    '</div>' +
    '<button class="big-btn" data-action="restart">Mendaki Lagi (Run Baru)</button>' +
    '</div></section>';
}

function overlayHtml() {
  if (!S.overlay) return '';
  const mode = S.overlayMode;
  const title = mode === 'upgrade' ? 'Pilih kartu untuk ditingkatkan (+)'
    : mode === 'remove' ? 'Pilih kartu untuk dibuang dari deck'
    : 'Deck-mu (' + S.deck.length + ' kartu)';
  const sorted = S.deck.slice().sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return '<div class="overlay"><div class="panel"><h2>' + title + '</h2>' +
    '<div class="deck-grid">' + sorted.map((c) =>
      cardHtml(cardView(c), { small: true, action: mode ? 'overlay-pick' : '', arg: c.uid,
        affordable: mode !== 'upgrade' || !c.up })).join('') + '</div>' +
    '<button class="ghost-btn" data-action="close-overlay">Tutup (Esc)</button></div></div>';
}

function render() {
  if (!S) { app.innerHTML = titleHtml(); return; }
  const screens = { title: titleHtml, map: mapHtml, battle: battleHtml, reward: rewardHtml,
    rest: restHtml, shop: shopHtml, event: eventHtml, end: endHtml };
  app.innerHTML = hudHtml() + (screens[S.screen] || mapHtml)() + overlayHtml();
  if (S.battle) S.battle.shake = '';
}

/* ---------------- input ---------------- */
function onCardClick(idx) {
  const B = S.battle;
  const card = B.hand[idx];
  if (!card || B.busy) return;
  const view = cardView(card);
  if (view.cost > B.energy) { B.log = 'Energi tidak cukup untuk ' + view.name + ' (butuh ' + view.cost + ').'; render(); return; }
  if (needsTarget(view) && aliveEnemies().length > 1) {
    B.selected = B.selected === idx ? -1 : idx;
    sfx.click(); render(); return;
  }
  playCard(idx, B.target);
}

document.addEventListener('click', (ev) => {
  ensureAudio();
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action, arg = el.dataset.arg;
  if (action === 'start') { newRun((Date.now() % 100000) + 7); sfx.click(); render(); }
  else if (action === 'restart') { newRun((Date.now() % 100000) + 13); sfx.click(); render(); }
  else if (action === 'mute') { toggleMute(); render(); }
  else if (action === 'deck') { S.overlay = true; S.overlayMode = null; render(); }
  else if (action === 'close-overlay') { S.overlay = false; S.overlayMode = null; render(); }
  else if (action === 'overlay-pick') {
    const card = S.deck.find((c) => c.uid === Number(arg));
    if (S.overlayMode === 'upgrade' && card && !card.up) {
      card.up = true; S.restDone = true; sfx.power();
    } else if (S.overlayMode === 'remove' && card) {
      S.deck = S.deck.filter((c) => c.uid !== card.uid);
      S.gold -= 75; S.shop.removed = true; sfx.gold();
    }
    S.overlay = false; S.overlayMode = null; render();
  }
  else if (action === 'node') enterNode(arg);
  else if (action === 'card') onCardClick(Number(arg));
  else if (action === 'enemy') {
    const B = S.battle, idx = Number(arg);
    B.target = idx;
    if (B.selected >= 0) playCard(B.selected, idx); else { sfx.click(); render(); }
  }
  else if (action === 'endturn') endTurn();
  else if (action === 'reward') {
    const id = S.reward.cards[Number(arg)];
    S.deck.push(inst(id)); sfx.gold();
    S.log = CARDS[id].name + ' masuk ke deck-mu. Pilih ruangan berikutnya.';
    completeNode();
  }
  else if (action === 'skipreward') { S.log = 'Hadiah kartu dilewati. Pilih ruangan berikutnya.'; completeNode(); }
  else if (action === 'rest-heal') { heal(Math.round(S.maxHp * 0.3)); S.restDone = true; sfx.power(); render(); }
  else if (action === 'rest-upgrade') { S.overlay = true; S.overlayMode = 'upgrade'; render(); }
  else if (action === 'buy') {
    const item = S.shop.cards[Number(arg)];
    if (!item.sold && S.gold >= item.price) {
      S.gold -= item.price; item.sold = true; S.deck.push(inst(item.id)); sfx.gold(); render();
    }
  }
  else if (action === 'shop-remove') { S.overlay = true; S.overlayMode = 'remove'; render(); }
  else if (action === 'shop-heal') {
    if (S.gold >= 40) { S.gold -= 40; heal(20); S.shop.healed = true; sfx.power(); render(); }
  }
  else if (action === 'shop-relic') {
    if (S.shop.relic && S.gold >= 150) {
      S.gold -= 150; gainRelic(S.shop.relic); S.shop.relic = null; sfx.power(); render();
    }
  }
  else if (action === 'event') {
    S.event.result = S.event.def.choices[Number(arg)].run();
    sfx.click();
    if (S.screen !== 'end') render(); else render();
  }
  else if (action === 'continue') completeNode();
});

document.addEventListener('keydown', (ev) => {
  ensureAudio();
  const key = ev.key.toLowerCase();
  if (key === 'm') { toggleMute(); if (S) render(); return; }
  if (!S) { if (key === 'enter' || key === ' ') { newRun((Date.now() % 100000) + 7); render(); } return; }
  if (key === 'escape') {
    if (S.overlay) { S.overlay = false; S.overlayMode = null; }
    else if (S.battle) S.battle.selected = -1;
    render(); return;
  }
  if (key === 'd') { S.overlay = !S.overlay; S.overlayMode = null; render(); return; }
  if (S.screen !== 'battle' || S.overlay) return;
  const B = S.battle;
  if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    if (idx < B.hand.length) {
      if (B.selected === idx) playCard(idx, B.target);
      else { B.selected = idx; sfx.click(); render(); }
    }
  } else if (key === 'enter') {
    if (B.selected >= 0) playCard(B.selected, B.target); else endTurn();
  } else if (key === ' ') { ev.preventDefault(); endTurn(); }
  else if (key === 'arrowleft' || key === 'arrowright') {
    const alive = B.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const at = alive.indexOf(B.target);
    B.target = alive[(at + (key === 'arrowright' ? 1 : alive.length - 1)) % alive.length];
    render();
  }
});

/* ---------------- screenshot staging ---------------- */
function stageShot(kind, seed) {
  newRun(seed);
  S.hp = 54; S.gold = 137; S.floor = 5; S.kills = 7; S.turns = 21; S.battlesWon = 4;
  S.relics = ['sumbu', 'botol'];
  ['ayunan', 'daun', 'jarum', 'ganda', 'hujanbiji', 'penuntun'].forEach((id) => S.deck.push(inst(id)));
  S.deck[2].up = true;
  // Walk a plausible path so the map shows visited + current + choices.
  let node = S.map.rows[0][1];
  for (let row = 0; row <= 3; row++) {
    node.visited = true; node.done = true;
    const nextId = node.next[Math.min(1, node.next.length - 1)];
    node = S.map.byId[nextId];
  }
  S.currentId = node.id; node.visited = true;
  S.available = node.next.slice();
  S.floor = node.row + 1;

  if (kind === 'map') {
    S.screen = 'map';
    S.log = 'Kau di Floor ' + S.floor + '. Pilih ruangan bercahaya berikutnya menuju Boss di puncak.';
  } else if (kind === 'battle') {
    S.floor = 5;
    startBattle({ type: 'battle', row: 4 });
    const B = S.battle;
    B.enemies = [makeEnemy('lumut', 4), makeEnemy('kelelawar', 4)];
    B.enemies[0].hp = 38; B.enemies[0].status.terluka = 2; B.enemies[0].status.racun = 3;
    B.enemies[0].intent = ENEMIES.lumut.moves[0];
    B.enemies[1].hp = 24; B.enemies[1].block = 6;
    B.enemies[1].intent = ENEMIES.kelelawar.moves[0];
    B.hand = [inst('ganda'), inst('daun'), inst('ikat'), inst('kunang'), inst('hujanbiji')];
    B.draw = Array.from({ length: 12 }, (_, i) => inst(starterDeck()[i % 10]));
    B.discard = [inst('tebasan'), inst('perisai'), inst('pijar'), inst('ayunan')];
    B.energy = 3; B.maxEnergy = 3; B.block = 8; B.turn = 3;
    B.status.kuat = 1; B.selected = -1; B.target = 0;
    B.log = 'Giliran 3 - Blok-mu 8 menghadapi Intent Attack 9 dan Attack 3x3. Klik kartu untuk bermain.';
    S.screen = 'battle';
  } else if (kind === 'reward') {
    S.floor = 5;
    S.reward = { gold: 64, cards: ['badai', 'jantung', 'getah'], relic: 'tanduk', elite: true };
    if (!S.relics.includes('tanduk')) S.relics.push('tanduk');
    S.screen = 'reward';
  } else if (kind === 'end') {
    S.floor = 8; S.kills = 14; S.turns = 47; S.hp = 31; S.gold = 212;
    ['badai', 'apiabadi', 'purba'].forEach((id) => S.deck.push(inst(id)));
    S.relics = ['sumbu', 'botol', 'tanduk'];
    gameOver(true, 'Ibu Akar Penelan Cahaya tumbang dan cahaya kembali ke puncak Menara Akar. Lentera penjaga menyala paling terang malam ini.');
  }
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot, Number(params.get('seed') || 1));
else render();
