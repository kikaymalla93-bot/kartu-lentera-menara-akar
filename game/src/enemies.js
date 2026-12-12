// Original inhabitants of the Menara Akar. Each enemy has a move set; the
// intent shown above its head is picked from these moves each turn, so the
// player can always read what is coming and plan block or burst.
// Move kinds: attack, multi (hits), block, buff (Kuat), debuff (Rapuh on
// the keeper), drain (attack + heal), summon is left to the boss script.
export const ENEMIES = {
  kumbang: {
    name: 'Kumbang Kabut', art: 'beetle', hp: 34, hue: 210, tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Serang 7' },
      { kind: 'block', block: 8, label: 'Blok 8' },
      { kind: 'attack', dmg: 10, label: 'Serang 10' },
    ],
  },
  ular: {
    name: 'Ular Sulur', art: 'snake', hp: 40, hue: 140, tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 8, label: 'Serang 8' },
      { kind: 'debuff', weak: 2, label: 'Rapuh 2' },
      { kind: 'multi', dmg: 4, hits: 2, label: 'Serang 4x2' },
    ],
  },
  lumut: {
    name: 'Penjaga Lumut', art: 'guardian', hp: 52, hue: 120, tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 9, label: 'Serang 9' },
      { kind: 'buff', strength: 2, label: 'Kuat +2' },
      { kind: 'block', block: 12, label: 'Blok 12' },
    ],
  },
  kelelawar: {
    name: 'Kelelawar Bara', art: 'bat', hp: 30, hue: 20, tier: 'normal',
    moves: [
      { kind: 'multi', dmg: 3, hits: 3, label: 'Serang 3x3' },
      { kind: 'attack', dmg: 9, label: 'Serang 9' },
      { kind: 'drain', dmg: 6, heal: 6, label: 'Hisap 6' },
    ],
  },
  kodok: {
    name: 'Kodok Rawa Hitam', art: 'frog', hp: 46, hue: 170, tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 11, label: 'Serang 11' },
      { kind: 'debuff', weak: 1, vuln: 1, label: 'Rapuh+Terluka' },
      { kind: 'block', block: 9, label: 'Blok 9' },
    ],
  },
  labalaba: {
    name: 'Laba-laba Jaring Emas', art: 'spider', hp: 44, hue: 45, tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 8, label: 'Serang 8' },
      { kind: 'buff', strength: 3, label: 'Kuat +3' },
      { kind: 'multi', dmg: 5, hits: 2, label: 'Serang 5x2' },
    ],
  },
  raksasa: {
    name: 'Raksasa Batu Akar', art: 'giant', hp: 96, hue: 90, tier: 'elite',
    moves: [
      { kind: 'attack', dmg: 14, label: 'Serang 14' },
      { kind: 'block', block: 16, label: 'Blok 16' },
      { kind: 'buff', strength: 3, label: 'Kuat +3' },
      { kind: 'multi', dmg: 7, hits: 2, label: 'Serang 7x2' },
    ],
  },
  ibuakar: {
    name: 'Ibu Akar Penelan Cahaya', art: 'boss', hp: 168, hue: 275, tier: 'boss',
    moves: [
      { kind: 'attack', dmg: 16, label: 'Serang 16' },
      { kind: 'multi', dmg: 6, hits: 3, label: 'Serang 6x3' },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Rapuh+Terluka' },
      { kind: 'buff', strength: 3, label: 'Kuat +3' },
      { kind: 'block', block: 20, label: 'Blok 20' },
    ],
  },
};

export const NORMAL_POOL = ['kumbang', 'ular', 'lumut', 'kelelawar', 'kodok', 'labalaba'];

// Encounter table by depth: pairs appear deeper in the tower.
export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['ibuakar'];
  if (kind === 'elite') return [rng() < 0.5 ? 'raksasa' : 'labalaba', ...(row >= 4 ? ['kelelawar'] : [])];
  const pick = () => NORMAL_POOL[Math.floor(rng() * NORMAL_POOL.length)];
  if (row <= 1) return [pick()];
  if (row <= 3) return rng() < 0.55 ? [pick()] : [pick(), pick()];
  return [pick(), pick()];
}

export const RELICS = {
  sumbu:   { name: 'Sumbu Emas', icon: 'lantern', text: '+1 Energi pada giliran pertama tiap pertarungan.' },
  koin:    { name: 'Koin Akar Tua', icon: 'star', text: 'Emas hadiah pertarungan +50%.' },
  botol:   { name: 'Botol Embun', icon: 'drop', text: 'Pulihkan 6 HP setelah menang pertarungan.' },
  tanduk:  { name: 'Tanduk Kunang', icon: 'thorn', text: 'Mulai pertarungan dengan 1 Kuat.' },
  jantungkecil: { name: 'Jantung Kayu', icon: 'heart', text: '+14 HP maksimum, pulihkan 14 HP.' },
};
