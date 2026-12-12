// Original SVG art: card icons, the lantern keeper, and every creature of
// the tower. All shapes are drawn here in code; no image files are loaded.
import { RARITY_LABEL, TYPE_LABEL } from './cards.js';

const ICONS = {
  sword: '<path d="M14 3 L27 16 L22 21 L9 8 Z M7 17 L13 23 L9 27 L3 21 Z M22 5 L27 3 L25 8 Z"/>',
  shield: '<path d="M15 3 L26 7 V15 C26 22 21 26 15 28 C9 26 4 22 4 15 V7 Z"/>',
  flame: '<path d="M15 2 C19 8 24 11 24 18 A9 9 0 1 1 6 18 C6 12 10 9 12 5 C13 8 14 9 15 10 C15 7 15 4 15 2 Z"/>',
  leaf: '<path d="M26 4 C14 5 6 12 5 25 C18 24 25 16 26 4 Z M7 23 C11 16 17 10 24 6" stroke-width="2" fill="none" stroke="currentColor"/>',
  branch: '<path d="M5 27 C10 18 18 9 26 4 L28 8 C20 13 13 20 9 28 Z M14 15 L10 8 L13 7 L16 13 Z M20 10 L18 3 L21 3 L22 9 Z"/>',
  wind: '<path d="M4 11 H20 A4 4 0 1 0 16 5 M3 17 H25 A4 4 0 1 1 21 23 M5 23 H13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  root: '<path d="M15 3 V13 M15 13 C10 16 7 20 5 27 M15 13 C20 16 23 20 25 27 M15 13 V28 M15 9 C11 8 8 5 7 2 M15 9 C19 8 22 5 23 2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  thorn: '<path d="M15 2 L19 14 L27 10 L21 19 L28 24 L18 23 L15 29 L12 23 L2 24 L9 19 L3 10 L11 14 Z"/>',
  star: '<path d="M15 2 L18 11 L28 11 L20 17 L23 27 L15 21 L7 27 L10 17 L2 11 L12 11 Z"/>',
  drop: '<path d="M15 2 C19 9 24 13 24 19 A9 9 0 1 1 6 19 C6 13 11 9 15 2 Z"/>',
  lantern: '<path d="M11 4 H19 L21 8 H9 Z M8 8 H22 L20 24 H10 Z M11 24 H19 L17 28 H13 Z"/><circle cx="15" cy="16" r="4" fill="#fff3c4"/>',
  eye: '<path d="M2 15 C7 7 23 7 28 15 C23 23 7 23 2 15 Z"/><circle cx="15" cy="15" r="4.5" fill="#10222b"/>',
  seed: '<ellipse cx="15" cy="17" rx="7" ry="10"/><path d="M15 8 C15 4 18 2 22 2 C22 6 19 8 15 8 Z"/>',
  bark: '<path d="M8 3 H22 L24 27 H6 Z M12 6 V24 M18 6 V24" stroke="#10222b" stroke-width="1.6"/>',
  heart: '<path d="M15 27 C5 19 3 13 6 8 C9 4 14 5 15 9 C16 5 21 4 24 8 C27 13 25 19 15 27 Z"/>',
  skull: '<path d="M15 3 A10 10 0 0 1 25 13 C25 18 22 20 21 22 V26 H9 V22 C8 20 5 18 5 13 A10 10 0 0 1 15 3 Z"/><circle cx="11" cy="14" r="2.6" fill="#1a0f14"/><circle cx="19" cy="14" r="2.6" fill="#1a0f14"/>',
  coin: '<circle cx="15" cy="15" r="12"/><circle cx="15" cy="15" r="8" fill="none" stroke="#8a6414" stroke-width="2"/><path d="M15 9 V21 M11 12 H19" stroke="#8a6414" stroke-width="2.2"/>',
  boss: '<path d="M15 2 L19 9 L27 7 L22 14 L28 20 L19 19 L17 28 H13 L11 19 L2 20 L8 14 L3 7 L11 9 Z"/><circle cx="15" cy="15" r="3.4" fill="#2a1038"/>',
};

export function icon(name, size) {
  return '<svg class="icon" width="' + (size || 30) + '" height="' + (size || 30) +
    '" viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">' + (ICONS[name] || ICONS.star) + '</svg>';
}

export function cardHtml(view, opts) {
  const o = opts || {};
  const affordable = o.affordable !== false;
  const rot = o.rot || 0, lift = o.lift || 0;
  return '<button type="button" class="card rarity-' + view.rarity + ' type-' + view.type +
    (o.selected ? ' selected' : '') + (affordable ? '' : ' unaffordable') + (o.small ? ' small' : '') + '"' +
    ' style="--hue:' + view.hue + ';transform:rotate(' + rot + 'deg) translateY(' + lift + 'px)"' +
    (o.action ? ' data-action="' + o.action + '" data-arg="' + (o.arg || '') + '"' : ' disabled') +
    ' title="' + view.name + ' - ' + view.text + '">' +
    '<span class="card-cost">' + view.cost + '</span>' +
    '<span class="card-name">' + view.name + '</span>' +
    '<span class="card-art">' + icon(view.icon, o.small ? 44 : 58) + '<span class="card-art-glow"></span></span>' +
    '<span class="card-type">' + TYPE_LABEL[view.type] + ' - ' + RARITY_LABEL[view.rarity] + '</span>' +
    '<span class="card-text">' + view.text + '</span>' +
    (o.key ? '<span class="card-key">' + o.key + '</span>' : '') +
    '</button>';
}

export function keeperSvg() {
  return `<svg class="char keeper" viewBox="0 0 220 260" aria-label="Penjaga Lentera">
  <defs><radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.95"/><stop offset="0.45" stop-color="#ffb84d" stop-opacity="0.45"/>
    <stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
  <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2e7d6b"/><stop offset="1" stop-color="#123c33"/></linearGradient></defs>
  <ellipse cx="105" cy="248" rx="62" ry="10" fill="#000" opacity="0.35"/>
  <path d="M105 38 C70 52 58 96 62 150 L50 244 C80 232 132 232 160 244 L148 148 C152 94 140 52 105 38 Z" fill="url(#cloak)"/>
  <path d="M105 38 C78 50 68 82 72 118 C88 104 122 104 138 118 C142 82 132 50 105 38 Z" fill="#1c5a4a"/>
  <circle cx="105" cy="88" r="27" fill="#f2c49b"/>
  <path d="M76 84 C78 56 132 56 134 84 C120 70 90 70 76 84 Z" fill="#0f352b"/>
  <circle cx="95" cy="90" r="3.4" fill="#20302a"/><circle cx="115" cy="90" r="3.4" fill="#20302a"/>
  <path d="M96 104 C101 108 109 108 114 104" stroke="#9c5f3d" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M70 130 C92 142 118 142 140 130 L136 152 C116 162 94 162 74 152 Z" fill="#e8a33d"/>
  <path d="M62 150 C44 168 36 190 40 208 L58 202 C56 184 60 166 70 154 Z" fill="#1c5a4a"/>
  <path d="M148 140 L186 96" stroke="#7a4a26" stroke-width="8" stroke-linecap="round"/>
  <circle cx="190" cy="118" r="52" fill="url(#lampGlow)"/>
  <path d="M176 84 H204 L200 94 H180 Z" fill="#8a5a2b"/>
  <rect x="178" y="94" width="24" height="34" rx="5" fill="#ffca6a" stroke="#8a5a2b" stroke-width="4"/>
  <path d="M190 102 C195 110 196 116 190 124 C184 116 185 110 190 102 Z" fill="#fff3c4"/>
  <path d="M182 128 H198 L194 138 H186 Z" fill="#8a5a2b"/>
  <g fill="#a8e6a1"><circle cx="66" cy="220" r="4"/><circle cx="146" cy="226" r="3.4"/><circle cx="105" cy="238" r="3"/></g>
  </svg>`;
}

const ENEMY_ART = {
  beetle: (h) => `<ellipse cx="110" cy="150" rx="66" ry="58" fill="hsl(${h} 45% 32%)"/>
    <path d="M110 92 V208 M52 128 C80 142 140 142 168 128 M56 172 C84 184 136 184 164 172" stroke="hsl(${h} 50% 20%)" stroke-width="6" fill="none"/>
    <path d="M58 196 L26 232 M78 206 L58 244 M162 196 L194 232 M142 206 L162 244" stroke="hsl(${h} 45% 22%)" stroke-width="9" stroke-linecap="round"/>
    <path d="M84 66 C70 42 52 32 34 34 M136 66 C150 42 168 32 186 34" stroke="hsl(${h} 45% 26%)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="78" r="30" fill="hsl(${h} 48% 40%)"/>
    <circle cx="98" cy="76" r="6" fill="#ffe28a"/><circle cx="122" cy="76" r="6" fill="#ffe28a"/>
    <circle cx="82" cy="140" r="7" fill="#9fd8e8" opacity="0.8"/><circle cx="140" cy="158" r="6" fill="#9fd8e8" opacity="0.8"/>`,
  snake: (h) => `<path d="M40 232 C70 196 150 232 172 190 C190 156 120 150 104 118 C90 90 104 58 132 44" fill="none" stroke="hsl(${h} 48% 34%)" stroke-width="34" stroke-linecap="round"/>
    <path d="M40 232 C70 196 150 232 172 190 C190 156 120 150 104 118" fill="none" stroke="hsl(${h} 55% 46%)" stroke-width="12" stroke-linecap="round" stroke-dasharray="4 26"/>
    <ellipse cx="140" cy="42" rx="30" ry="22" fill="hsl(${h} 50% 40%)" transform="rotate(-18 140 42)"/>
    <circle cx="148" cy="36" r="5.5" fill="#ffe28a"/><path d="M166 48 L188 54 M188 54 L196 46 M188 54 L197 60" stroke="#e2603f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M118 22 C110 8 98 4 88 8 C94 20 106 26 118 22 Z" fill="hsl(${h} 60% 48%)"/>`,
  guardian: (h) => `<path d="M62 244 L70 130 C72 96 88 74 110 74 C132 74 148 96 150 130 L158 244 C128 232 92 232 62 244 Z" fill="hsl(${h} 34% 30%)"/>
    <path d="M70 140 C40 150 28 186 36 222 L58 214 C54 188 60 164 76 152 Z M150 140 C180 150 192 186 184 222 L162 214 C166 188 160 164 144 152 Z" fill="hsl(${h} 36% 26%)"/>
    <circle cx="110" cy="62" r="34" fill="hsl(${h} 38% 38%)"/>
    <path d="M78 52 C88 30 132 30 142 52 C126 42 94 42 78 52 Z" fill="hsl(${h} 55% 42%)"/>
    <circle cx="97" cy="62" r="5.5" fill="#ffe28a"/><circle cx="123" cy="62" r="5.5" fill="#ffe28a"/>
    <path d="M96 80 C104 86 116 86 124 80" stroke="hsl(${h} 40% 18%)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="hsl(${h} 60% 50%)"><circle cx="84" cy="150" r="9"/><circle cx="134" cy="176" r="11"/><circle cx="100" cy="206" r="8"/></g>
    <path d="M110 108 C104 130 116 146 110 168" stroke="hsl(${h} 45% 20%)" stroke-width="5" fill="none"/>`,
  bat: (h) => `<path d="M104 108 C66 66 30 58 8 78 C26 92 24 108 14 124 C38 124 52 138 58 156 C74 138 90 128 104 130 Z" fill="hsl(${h} 45% 30%)"/>
    <path d="M116 108 C154 66 190 58 212 78 C194 92 196 108 206 124 C182 124 168 138 162 156 C146 138 130 128 116 130 Z" fill="hsl(${h} 45% 30%)"/>
    <ellipse cx="110" cy="150" rx="34" ry="46" fill="hsl(${h} 50% 38%)"/>
    <path d="M86 112 L78 76 L102 98 M134 112 L142 76 L118 98" fill="hsl(${h} 50% 34%)"/>
    <circle cx="97" cy="132" r="6" fill="#ffd166"/><circle cx="123" cy="132" r="6" fill="#ffd166"/>
    <path d="M98 152 L104 164 L110 152 L116 164 L122 152" fill="#fff3e0"/>
    <path d="M110 178 C104 196 116 210 110 228" stroke="#ffb84d" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  frog: (h) => `<ellipse cx="110" cy="176" rx="76" ry="58" fill="hsl(${h} 42% 30%)"/>
    <ellipse cx="110" cy="196" rx="46" ry="36" fill="hsl(${h} 45% 44%)"/>
    <circle cx="72" cy="112" r="22" fill="hsl(${h} 45% 36%)"/><circle cx="148" cy="112" r="22" fill="hsl(${h} 45% 36%)"/>
    <circle cx="72" cy="110" r="10" fill="#fdf6d8"/><circle cx="148" cy="110" r="10" fill="#fdf6d8"/>
    <circle cx="72" cy="112" r="5" fill="#14231d"/><circle cx="148" cy="112" r="5" fill="#14231d"/>
    <path d="M58 162 C84 182 136 182 162 162" stroke="hsl(${h} 45% 16%)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M40 224 C24 210 16 196 20 182 M180 224 C196 210 204 196 200 182" stroke="hsl(${h} 42% 26%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g fill="hsl(${h} 55% 48%)"><circle cx="66" cy="152" r="7"/><circle cx="156" cy="146" r="6"/><circle cx="110" cy="132" r="5"/></g>`,
  spider: (h) => `<g stroke="hsl(${h} 45% 26%)" stroke-width="9" fill="none" stroke-linecap="round">
    <path d="M70 140 L22 104 L10 60 M72 168 L20 168 L6 206 M78 194 L40 236 M150 140 L198 104 L210 60 M148 168 L200 168 L214 206 M142 194 L180 236"/></g>
    <ellipse cx="110" cy="168" rx="54" ry="48" fill="hsl(${h} 52% 34%)"/>
    <circle cx="110" cy="112" r="30" fill="hsl(${h} 55% 42%)"/>
    <path d="M84 158 C100 146 120 146 136 158 M88 186 C102 176 118 176 132 186" stroke="#ffe9a8" stroke-width="5" fill="none"/>
    <circle cx="98" cy="108" r="6" fill="#2a1a08"/><circle cx="122" cy="108" r="6" fill="#2a1a08"/>
    <circle cx="88" cy="122" r="3.6" fill="#2a1a08"/><circle cx="132" cy="122" r="3.6" fill="#2a1a08"/>
    <path d="M96 128 L102 142 L108 128 M112 128 L118 142 L124 128" fill="#fff3e0"/>`,
  giant: (h) => `<path d="M52 248 L62 128 C64 92 84 68 110 68 C136 68 156 92 158 128 L168 248 C132 234 88 234 52 248 Z" fill="hsl(${h} 26% 30%)"/>
    <path d="M62 128 C30 138 18 178 28 220 L54 210 C48 180 54 152 70 140 Z M158 128 C190 138 202 178 192 220 L166 210 C172 180 166 152 150 140 Z" fill="hsl(${h} 28% 25%)"/>
    <path d="M74 92 L96 76 L110 94 L126 74 L148 94 L140 118 L80 118 Z" fill="hsl(${h} 30% 38%)"/>
    <circle cx="94" cy="104" r="6" fill="#ffb84d"/><circle cx="126" cy="104" r="6" fill="#ffb84d"/>
    <path d="M88 150 L110 138 L132 152 L122 186 L98 186 Z" fill="hsl(${h} 32% 40%)"/>
    <g stroke="hsl(${h} 45% 22%)" stroke-width="5" fill="none"><path d="M70 200 C90 190 130 190 150 202 M84 118 C92 140 88 160 96 182"/></g>
    <g fill="hsl(${h} 55% 46%)"><circle cx="66" cy="160" r="8"/><circle cx="152" cy="176" r="9"/></g>`,
  boss: (h) => `<path d="M110 250 C96 200 92 160 96 118 L124 118 C128 160 124 200 110 250 Z" fill="hsl(${h} 35% 26%)"/>
    <path d="M98 150 C60 138 34 110 26 70 C58 96 84 112 100 124 Z M122 150 C160 138 186 110 194 70 C162 96 136 112 120 124 Z" fill="hsl(${h} 38% 30%)"/>
    <path d="M96 236 C66 240 44 250 30 262 M124 236 C154 240 176 250 190 262" stroke="hsl(${h} 35% 24%)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="86" r="46" fill="hsl(${h} 40% 34%)"/>
    <path d="M70 66 C58 34 40 20 18 16 C34 44 52 60 72 72 Z M150 66 C162 34 180 20 202 16 C186 44 168 60 148 72 Z M110 44 C106 22 96 8 80 2 C96 2 108 12 112 28 C118 12 130 2 144 2 C128 10 118 24 114 44 Z" fill="hsl(${h} 42% 28%)"/>
    <circle cx="92" cy="84" r="7" fill="#ffca6a"/><circle cx="128" cy="84" r="7" fill="#ffca6a"/>
    <path d="M88 112 C100 122 120 122 132 112 L124 128 L110 118 L96 128 Z" fill="#1d0f2b"/>
    <circle cx="110" cy="168" r="17" fill="#ffca6a" opacity="0.9"/><circle cx="110" cy="168" r="30" fill="#ffca6a" opacity="0.25"/>
    <g fill="#c9a7eb"><circle cx="52" cy="120" r="5"/><circle cx="168" cy="120" r="5"/><circle cx="76" cy="196" r="4"/><circle cx="146" cy="200" r="4"/></g>`,
};

export function enemySvg(def) {
  return '<svg class="char enemy-art" viewBox="0 0 220 270" aria-label="' + def.name + '">' +
    '<ellipse cx="110" cy="252" rx="66" ry="11" fill="#000" opacity="0.35"/>' +
    (ENEMY_ART[def.art] || ENEMY_ART.beetle)(def.hue) + '</svg>';
}

export function statusChips(status) {
  const defs = [
    ['kuat', 'Kuat', '#f0a03c'], ['rapuh', 'Rapuh', '#9fb7c9'], ['terluka', 'Terluka', '#e2603f'],
    ['racun', 'Racun Akar', '#7ed957'],
  ];
  return defs.filter(([k]) => status[k] > 0)
    .map(([k, label, color]) => '<span class="chip" style="--chip:' + color + '">' + label + ' ' + status[k] + '</span>')
    .join('');
}

export function hpBar(hp, max, block) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div>' +
    '<span class="hptext">' + Math.max(0, hp) + ' / ' + max + ' HP</span>' +
    (block > 0 ? '<span class="blockbadge" title="Blok">Blok ' + block + '</span>' : '') + '</div>';
}
