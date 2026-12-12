// Card pool for Kartu Lentera: Menara Akar. Every card is an original
// lantern-and-root design. Fields drive the combat interpreter in main.js:
// dmg/hits (per-hit damage), block, draw, energy, heal, weak (Rapuh),
// vuln (Terluka), poison (Racun Akar), strength (Kuat), all (hits every
// enemy), exhaust, and power (a lasting effect for the battle).
export const RARITY_LABEL = { starter: 'Awal', common: 'Umum', uncommon: 'Langka', rare: 'Pusaka' };
export const TYPE_LABEL = { attack: 'Serangan', skill: 'Keahlian', power: 'Kekuatan' };

export const CARDS = {
  tebasan:      { name: 'Tebasan Lentera', cost: 1, type: 'attack', rarity: 'starter', icon: 'sword', hue: 38, dmg: 6,
                  text: 'Berikan 6 kerusakan.' },
  perisai:      { name: 'Perisai Akar', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', hue: 130, block: 5,
                  text: 'Dapatkan 5 Blok.' },
  pijar:        { name: 'Pijar Kecil', cost: 0, type: 'attack', rarity: 'starter', icon: 'flame', hue: 24, dmg: 4,
                  text: 'Berikan 4 kerusakan.' },

  ayunan:       { name: 'Ayunan Ranting', cost: 1, type: 'attack', rarity: 'common', icon: 'branch', hue: 95, dmg: 8,
                  text: 'Berikan 8 kerusakan.' },
  daun:         { name: 'Daun Pelindung', cost: 1, type: 'skill', rarity: 'common', icon: 'leaf', hue: 145, block: 8,
                  text: 'Dapatkan 8 Blok.' },
  bara:         { name: 'Bara Menyala', cost: 2, type: 'attack', rarity: 'common', icon: 'flame', hue: 16, dmg: 13,
                  text: 'Berikan 13 kerusakan.' },
  langkah:      { name: 'Langkah Sigap', cost: 1, type: 'skill', rarity: 'common', icon: 'wind', hue: 185, block: 4, draw: 2,
                  text: 'Dapatkan 4 Blok. Ambil 2 kartu.' },
  ikat:         { name: 'Akar Mengikat', cost: 1, type: 'skill', rarity: 'common', icon: 'root', hue: 110, weak: 2,
                  text: 'Musuh mendapat 2 Rapuh (serangannya melemah).' },
  jarum:        { name: 'Jarum Duri', cost: 1, type: 'attack', rarity: 'common', icon: 'thorn', hue: 160, dmg: 3, poison: 3,
                  text: 'Berikan 3 kerusakan dan 3 Racun Akar.' },
  kunang:       { name: 'Kunang Penyerang', cost: 1, type: 'attack', rarity: 'common', icon: 'star', hue: 48, dmg: 3, hits: 2,
                  text: 'Berikan 3 kerusakan 2 kali.' },
  embun:        { name: 'Embun Pagi', cost: 1, type: 'skill', rarity: 'common', icon: 'drop', hue: 200, heal: 5, exhaust: true,
                  text: 'Pulihkan 5 HP. Buang kartu ini (Exhaust).' },
  suluh:        { name: 'Suluh Terang', cost: 1, type: 'skill', rarity: 'common', icon: 'lantern', hue: 42, vuln: 2,
                  text: 'Musuh mendapat 2 Terluka (menerima +50% kerusakan).' },

  hujanbiji:    { name: 'Hujan Biji', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'seed', hue: 85, dmg: 5, all: true,
                  text: 'Berikan 5 kerusakan ke SEMUA musuh.' },
  ganda:        { name: 'Lentera Ganda', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'lantern', hue: 36, dmg: 7, hits: 2,
                  text: 'Berikan 7 kerusakan 2 kali.' },
  kulitkayu:    { name: 'Kulit Kayu Tua', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'bark', hue: 70, block: 14,
                  text: 'Dapatkan 14 Blok.' },
  angin:        { name: 'Angin Puncak', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'wind', hue: 175, energy: 1, draw: 1, exhaust: true,
                  text: 'Dapatkan 1 Energi. Ambil 1 kartu. Exhaust.' },
  getah:        { name: 'Getah Beracun', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'drop', hue: 125, poison: 6,
                  text: 'Musuh mendapat 6 Racun Akar.' },
  beruntun:     { name: 'Serangan Beruntun', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'sword', hue: 28, dmg: 4, hits: 3,
                  text: 'Berikan 4 kerusakan 3 kali.' },
  penuntun:     { name: 'Cahaya Penuntun', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'eye', hue: 52, vuln: 1, draw: 2,
                  text: 'Musuh mendapat 1 Terluka. Ambil 2 kartu.' },
  dinding:      { name: 'Dinding Lumut', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'shield', hue: 140, block: 7, weak: 1, all: true,
                  text: 'Dapatkan 7 Blok. Semua musuh 1 Rapuh.' },
  panen:        { name: 'Panen Cahaya', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'star', hue: 55, draw: 3,
                  text: 'Ambil 3 kartu.' },

  badai:        { name: 'Badai Kunang', cost: 2, type: 'attack', rarity: 'rare', icon: 'star', hue: 46, dmg: 9, all: true,
                  text: 'Berikan 9 kerusakan ke SEMUA musuh.' },
  jantung:      { name: 'Jantung Menara', cost: 2, type: 'power', rarity: 'rare', icon: 'heart', hue: 350, power: 'jantung',
                  text: 'Kekuatan: +1 Energi tiap awal giliranmu.' },
  nova:         { name: 'Nova Lentera', cost: 3, type: 'attack', rarity: 'rare', icon: 'flame', hue: 20, dmg: 24,
                  text: 'Berikan 24 kerusakan.' },
  purba:        { name: 'Akar Purba', cost: 2, type: 'skill', rarity: 'rare', icon: 'root', hue: 100, block: 10, poison: 4, all: true,
                  text: 'Dapatkan 10 Blok. Semua musuh 4 Racun Akar.' },
  apiabadi:     { name: 'Api Abadi', cost: 1, type: 'power', rarity: 'rare', icon: 'flame', hue: 12, power: 'api',
                  text: 'Kekuatan: dapatkan 2 Kuat (+2 kerusakan serangan).' },
  mahkota:      { name: 'Mahkota Daun Emas', cost: 2, type: 'power', rarity: 'rare', icon: 'leaf', hue: 60, power: 'mahkota',
                  text: 'Kekuatan: ambil 1 kartu ekstra tiap giliran, musuh yang menyerangmu kena 3 kerusakan.' },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function starterDeck() {
  return ['tebasan', 'tebasan', 'tebasan', 'tebasan', 'tebasan',
          'perisai', 'perisai', 'perisai', 'perisai', 'pijar'];
}

// Effective numbers for a deck instance {id, up}. Upgraded cards hit and
// guard harder; the display text is rebuilt so the + version reads true.
export function cardView(inst) {
  const base = CARDS[inst.id];
  const v = { ...base, id: inst.id, up: !!inst.up };
  if (inst.up) {
    if (v.dmg) v.dmg += 3;
    if (v.block) v.block += 3;
    if (v.poison) v.poison += 2;
    if (v.heal) v.heal += 3;
    v.name = base.name + '+';
    v.text = rebuildText(v);
  }
  return v;
}

function rebuildText(v) {
  const parts = [];
  if (v.dmg) parts.push('Berikan ' + v.dmg + ' kerusakan' + (v.hits > 1 ? ' ' + v.hits + ' kali' : '') + (v.all && !v.block ? ' ke SEMUA musuh' : '') + '.');
  if (v.block) parts.push('Dapatkan ' + v.block + ' Blok.');
  if (v.poison) parts.push((v.all ? 'Semua musuh ' : 'Musuh mendapat ') + v.poison + ' Racun Akar.');
  if (v.weak) parts.push((v.all ? 'Semua musuh ' : 'Musuh mendapat ') + v.weak + ' Rapuh.');
  if (v.vuln) parts.push('Musuh mendapat ' + v.vuln + ' Terluka.');
  if (v.energy) parts.push('Dapatkan ' + v.energy + ' Energi.');
  if (v.draw) parts.push('Ambil ' + v.draw + ' kartu.');
  if (v.heal) parts.push('Pulihkan ' + v.heal + ' HP.');
  if (v.exhaust) parts.push('Exhaust.');
  return parts.join(' ') || v.text;
}
