import { icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { textOf, gear, wearing, tones, nick } from "../src/wardrobe.mjs";
import { odds, spinGifts } from "../src/club.mjs";

export const btn = (id, text, css = "soft", attr = "") =>
  `<button type="button" class="${css}" data-trip="${id}" ${attr}>${text}</button>`;
export const pressed = (b) => `aria-pressed="${!!b}"`;
export const disabled = (b) => (b ? "disabled" : "");
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const label = (s) => `aria-label="${esc(s)}" title="${esc(s)}"`;
export const wrap = (f, el) => f.map(el).join("");
export const face = (user, mood = "happy", id = user.avatar) => portrait(id, mood, wearing(user, id));
export const persona = (x, tr) => nick(x.name, tr);
export const nowTime = (day) => day.slice(6, 8) + "/" + day.slice(4, 6) + "/" + day.slice(0, 4);
export const diamond = (n) => `<span class="loot mint">${icon("gem")}${n}</span>`;
export const starCount = (n) => `<span class="loot gold">${icon("star")}${n}</span>`;
export const vipIcon = () => `<span class="loot gold">${icon("crown")}VIP</span>`;
export function gifts(r, tr) {
  if (!r) return "";
  return `<span class="gifts">${r.level ? `<span class="loot gold">${icon("star")}${tr("Nível ", "Level ")}${r.level}!</span>` : ""}${wrap(r.bonuses || [], (id) => `<span class="loot item">${icon("spark")}${textOf(gear[id].label, tr)}</span>`)}${r.item ? `<span class="loot item">${icon("spark")}${textOf(gear[r.item].label, tr)}</span>` : ""}${r.gems ? diamond("+" + r.gems) : ""}${r.xp ? `<span class="loot xp">+${r.xp} XP</span>` : ""}${r.lenses ? `<span class="loot lens">${icon("search")}+${r.lenses} ${tr(r.lenses === 1 ? "lente" : "lentes", r.lenses === 1 ? "lens" : "lenses")}</span>` : ""}</span>`;
}
export const ruler = (n, total, txt = "") =>
  `<div class="progress-bar" role="progressbar" aria-label="${esc(txt)}" aria-valuemin="0" aria-valuenow="${Math.min(n, total)}" aria-valuemax="${total}"><i style="width:${Math.min(100, (n / total) * 100)}%"></i></div>`;
export const burst = (mood = "idle", id = 9) => `<div class="round-window">${portrait(id, mood)}</div>`;
export const toolIcon = (name, title, action) => btn(action, icon(name), "cab-tool", label(title));
export const twoWords = (small, big) => `<span class="sign"><small>${small}</small><b>${big}</b></span>`;
export const notice = (iconName, t) => `<div class="ex-note">${icon(iconName)}<span>${t}</span></div>`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
export function luggage(i, opened = false) {
  const [a, b, c] = tones[[0, 1, 2][i] ?? 3];
  return `<svg viewBox="0 0 180 142" class="trunk${opened ? " unlatched" : ""}" aria-hidden="true">
 <g stroke-linecap="round" stroke-linejoin="round" stroke="#211636" stroke-width="4">
 <ellipse fill="#0b0e28" cx="92" cy="131" rx="79" ry="8" stroke="none" opacity=".6"/>
 <rect x="14" y="41" width="152" height="89" rx="16" fill="${b}"/>
 <path d="M19 75H161V101Q159 119 143 119H29Q18 118 19 105Z" stroke="none" fill="${a}"/>
 <path d="M36 61H49V129H36ZM131 61H144V129H131Z" fill="#763640"/>
 <g class="trunk-lid"><path d="M67 35V23Q67 16 74 16H107Q115 16 115 23V35" stroke="#221931" stroke-width="15" fill="none"/>
 <path d="M67 35V23Q67 16 74 16H107Q115 16 115 23V35" stroke="${c}" stroke-width="7" fill="none"/>
 <rect x="12" y="31" width="156" height="49" rx="14" fill="${a}"/>
 <path d="M15 67Q101 54 165 67V72Q155 79 152 78H24Z" stroke="none" fill="${b}"/>
 <path d="M36 31H49V80H36ZM131 31H144V80H131Z" fill="#a45242"/>
 <path d="M21 48Q22 39 29 40M57 40H124M153 42L158 47" stroke="#fff9dc" stroke-width="3"/>
 <path d="M31 55H54V90H31ZM126 55H149V90H126Z" fill="#ffc469"/><path d="M38 66H46M133 66H141" stroke="#fff4bf"/>
 <circle cx="90" cy="77" r="26" fill="${c}"/><circle cx="90" cy="77" r="21" fill="${b}"/>
 <path d="M90 60L94 71 107 76 95 81 90 94 86 82 73 76 85 71Z" fill="#fff7bd" stroke-width="2"/>
 </g><path d="M17 111Q17 127 33 127M164 111Q164 126 149 127" stroke="${c}" fill="none" stroke-width="6"/>
 </g></svg>`;
}
export const dialColour = (id) =>
  ({
    moon: "#523680",
    gem: "#523680",
    star: "#523680",
    heart: "#174a93",
    cake: "#9b254e",
    crown: "#88401e",
    clock: "#9b254e",
    bell: "#9b254e",
    key: "#096060",
    whistle: "#096060",
    bolt: "#096060",
  })[id] || "#153859";
export function dialArt(symbol, hour = 1) {
  const marks = many(
    12,
    (i) =>
      `<path d="M0-37V-32" stroke-width="${i % 3 ? 1.5 : 3.3}" stroke-linecap="round" transform="rotate(${i * 30})"/>`,
  );
  return `<span class="dial" style="color:${dialColour(symbol)}">
 <svg aria-hidden="true" viewBox="-50 -56 100 105" class="enamel" fill="none" stroke="#622d26" stroke-width="2.3">
 <circle cy="-45" r="8" fill="#f2ae48" /><rect x="-6" y="-48" rx="1.7" width="12" height="8" fill="#ffe89a"/>
 <circle cy="1.7" r="45" fill="#a75d30"/><circle r="44.5" fill="#ffcd66"/><circle r="42" stroke="#ffeb99" stroke-width="2"/>
 <circle r="39" fill="currentColor" stroke-width="2.8"/><g stroke="#ffda92">${marks}</g>
 <circle r="28" stroke="#ffcf97" stroke-width="1" opacity=".57"/>
 <path d="M0-29L-4-34 0-40 4-34Z" fill="#ffde8e" stroke="#f09d38" stroke-width="1" transform="rotate(${hour * 30})"/>
 </svg>${icon(symbol)}<strong>${hour}</strong></span>`;
}
const sliceColors = ["#0a907d", "#663ea1", "#bc295a", "#136498", "#8d3d79", "#087575", "#be5727", "#c83353"];
export function wheelArt() {
  // Angle sizes reflect actual probabilities. The rarest two segments use
  // constellation markers. The full prize table is available in plain text.
  let acc = 0;
  const rot = () =>
    spinGifts
      .map((r, i) => {
        const a = acc * 3.6,
          b = (acc + odds[i]) * 3.6,
          rad = (x) => (x * Math.PI) / 180;
        const px = (x) => 168 * Math.sin(rad(x)),
          py = (x) => -168 * Math.cos(rad(x));
        acc += odds[i];
        const name = r.gems ? "gem" : r.xp ? "bolt" : "search",
          value = r.gems || r.xp || r.lenses;
        const stamp =
          i >= 6
            ? `<path d="M0-9L2-2 8 0 2 2 0 9-2 2-8 0-2-2Z" fill="#fff7cd"/>`
            : `<g transform="scale(.92) translate(-12 -27)" color="#fff9c4">${icon(name).replace("<svg ", '<svg width="24" height="24" ')}</g><text text-anchor="middle" y="18" fill="#fffbdd" font-size="${i === 4 ? 15 : 19}" font-weight="900">${value}${r.xp ? " XP" : ""}</text>`;
        return `<path d="M0 0L${px(a)} ${py(a)}A168 168 0 0 1 ${px(b)} ${py(b)}Z" fill="${sliceColors[i]}" stroke="#fac56f" stroke-width="1.6"/>
 <g transform="rotate(${(a + b) / 2}) translate(0 -121)">${stamp}</g>`;
      })
      .join("");
  return `<div class="spinning" aria-hidden="true"><div class="wheel-rotor"><svg class="roulette" viewBox="-196 -196 392 392">
 <circle r="190" fill="#fbcd7a" stroke="#b8734e" stroke-width="7"/><circle r="179" fill="#6e3042" stroke="#57243a" stroke-width="2"/>
 ${many(32, (i) => `<circle cy="-178" transform="rotate(${11.25 * i})" r="5.3" fill="#fff4b2"/>`)}
 ${rot()}<circle r="57" fill="#2f2040" stroke="#ffca6c" stroke-width="8"/>
 </svg></div><div class="turning-star">${portrait(9, "happy")}</div><svg viewBox="0 0 60 75" class="arrow-pin"><path d="M4 26Q4 3 30 4Q56 3 56 26L30 70Z" stroke="#411638" fill="#fd4f65" stroke-width="4"/><circle cx="30" cy="26" r="12" fill="#ffd476" stroke="#ad2553" stroke-width="4"/></svg></div>`;
}
export const wheelAngle = (i) => 360 * 4 - 3.6 * (odds.slice(0, i).reduce((a, b) => a + b, 0) + odds[i] / 2);
