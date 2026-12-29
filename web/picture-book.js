import { esc } from "./club-art.js";
// Artwork stays still. Steam, reflected light, radio waves, falling sand
// and the hands of the station clock each have their own motion.
// Images sit after the playable game in the same HTML response. A lesson
// opened while the file streams in is bound once the four sheets are complete.
const sheets = [];
function finishPictures() {
  bindPictures(document);
}
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const shine = (x, y, k = 1, j = 0) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path class="story-spark" style="--delay:${-j * 0.49}s" fill="#fff9ce" stroke="#fec36c" stroke-width="2" d="M0-29Q3-3 21 0Q2 2 0 29Q-2 3-21 0Q-2-3 0-29Z"/></g>`;
const glints = [
  [
    [565, 179, 1],
    [456, 263, 0.8],
    [175, 174, 0.48],
  ],
  [
    [418, 159, 0.48],
    [644, 127, 0.76],
    [536, 374, 0.75],
  ],
  [
    [482, 278, 0.61],
    [565, 421, 0.72],
    [367, 141, 0.57],
  ],
  [
    [165, 114, 0.65],
    [375, 155, 0.52],
    [643, 140, 0.63],
  ],
  [
    [490, 185, 1],
    [606, 240, 0.65],
    [266, 352, 0.46],
  ],
  [
    [354, 227, 1],
    [544, 85, 0.62],
    [96, 256, 0.51],
  ],
  [
    [638, 117, 0.8],
    [444, 384, 0.72],
    [335, 203, 0.49],
  ],
  [
    [523, 78, 0.7],
    [193, 115, 0.5],
    [448, 218, 0.54],
  ],
  [
    [407, 188, 0.84],
    [542, 270, 0.6],
    [603, 418, 0.47],
  ],
  [
    [492, 292, 1],
    [614, 381, 0.57],
    [538, 146, 0.7],
  ],
  [
    [530, 315, 0.72],
    [76, 227, 0.48],
    [684, 256, 0.71],
  ],
  [
    [520, 103, 1],
    [568, 172, 0.88],
    [271, 167, 0.63],
  ],
  [
    [446, 82, 1],
    [368, 248, 0.74],
    [660, 276, 0.58],
  ],
  [
    [490, 117, 0.8],
    [626, 105, 0.72],
    [221, 216, 0.55],
  ],
  [
    [567, 73, 0.83],
    [446, 314, 0.62],
    [271, 119, 0.46],
  ],
  [
    [538, 180, 0.8],
    [441, 281, 0.53],
    [416, 133, 0.59],
  ],
];
const arcs = (
  x,
  y,
  tilt = 0,
) => `<g transform="translate(${x} ${y}) rotate(${tilt})" fill="none" stroke-linecap="round" stroke="#ffef9b" stroke-width="6">
${many(3, (i) => `<path class="story-wave" style="--delay:${i * 0.25}s" d="M-39 -40Q0-72 39-40"/>`)}</g>`;
const steam = (x, y) =>
  `<g transform="translate(${x} ${y})">${many(3, (i) => `<path d="M0 0C42-32-42-55 0-97S-23-169 7-182" fill="none" stroke="#fff3d9" stroke-linecap="round" stroke-width="${7 + i * 6}" style="--delay:${-i * 1.4}s" class="story-steam"/>`)}</g>`;
const sweep = (x, y, r) =>
  `<g transform="translate(${x} ${y})"><path class="story-minute" d="M-2 4L-4 -${r - 8} 0 -${r} 4 -${r - 8} 2 4Z" fill="#572135"/><circle r="5" fill="#d9862f" stroke="#451327" stroke-width="2"/></g>`;
const confetti = () =>
  many(
    17,
    (i) =>
      `<g transform="translate(${(39 + i * 127) % 760} 0)"><path class="story-flake" style="--delay:${-i * 0.59}s;--duration:${4 + (i % 4)}s" d="M0 0l8 3 2 19-9-3Z" fill="${["#f976a0", "#ffd665", "#6df0db", "#feac84"][i % 4]}"/></g>`,
  );
function action(id) {
  switch (id) {
    case 0:
      return steam(718, 126);
    case 1:
      return sweep(640, 110, 47) + arcs(638, 98);
    case 2:
      return `<g class="story-open"><path d="M0 0H768V512H0Z" fill="#100d29"/></g>`;
    case 3:
      return [127, 381, 623]
        .map(
          (x, i) =>
            `<g transform="translate(${x} 52)"><g class="story-said" style="--delay:${-i * 1.45}s"><path d="M-39-8Q-39-35-11-35H16Q42-35 42-7Q42 16 17 19L4 32 1 19H-10Q-39 19-39-8Z" stroke="#492138" stroke-width="4" fill="#ffefbd"/>${many(3, (n) => `<circle cx="${(n - 1) * 15}" cy="-7" r="4.5" fill="#662348"/>`)}</g></g>`,
        )
        .join("");
    case 5:
      return arcs(298, 126, 14);
    case 6:
      return steam(526, 331);
    case 7:
      return steam(234, 192) + shoot(652, 59);
    case 10:
      return arcs(469, 190, -15);
    case 11:
      return shoot(608, 155) + shoot(742, 89);
    case 12:
      return `<path class="story-sand" d="M444 189v58" fill="none" stroke="#ffde74" stroke-width="4" stroke-dasharray="2 5"/>`;
    case 13:
      return steam(444, 113) + steam(632, 116);
    case 14:
      return sweep(531, 119, 68) + steam(699, 319);
    case 15:
      return confetti();
    default:
      return "";
  }
}
function shoot(x, y) {
  return `<g transform="translate(${x} ${y}) rotate(-23)"><g class="story-comet"><path d="M0 0L129-3L190 0L129 3Z" fill="#ffe2ab"/><circle r="7" fill="#ffefa5"/></g></g>`;
}
export function picture(id, { spot, action: label, alt, button = "", fresh = true } = {}) {
  const x = id % 2,
    y = (id >> 1) % 2;
  return `<div class="book-illustration book-art-${id}${fresh ? " is-fresh" : ""}" data-scene="${id}">
 <div class="book-frame"><div class="book-view"><img class="biti-scene" alt="${esc(alt || "")}" data-sheet="${Math.floor(id / 4)}" style="left:-${x * 100}%;top:-${y * 100}%" draggable="false">
 <svg aria-hidden="true" class="book-foley" viewBox="0 0 768 512">
 ${action(id)}${glints[id].map(([x, y, k], n) => shine(x, y, k, n)).join("")}</svg>
 ${spot ? `<button type="button" data-school="${button}" class="book-target" style="left:${spot[0]}%;top:${spot[1]}%" aria-label="${esc(label)}"><i></i></button>` : ""}
 </div></div></div>`;
}
export function bindPictures(host) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", finishPictures, { once: true });
    return;
  }
  for (const img of host.querySelectorAll("img[data-sheet]:not([src])")) {
    const index = Number(img.dataset.sheet);
    sheets[index] ??= document.getElementById("biti-sheet-" + index)?.textContent;
    if (sheets[index]?.startsWith("data:image/webp;base64,")) img.src = sheets[index];
  }
}
