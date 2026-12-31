// Scenic layers shared by the route and the puzzles. Only the active
// environment is built. The numbered trail itself uses device coordinates.
import { colors, places } from "../src/lanterns.mjs";
import { landmark } from "./miniatures.js";
import { portrait } from "./night-faces.js";

const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, fill, rest = "") => `<path d="${d}" fill="${fill}" ${rest}/>`;
const stroke = (d, color, size, more = "") =>
  path(
    d,
    "none",
    `stroke="${color}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round" ${more}`,
  );
const g = (x, y, k, tree, rest = "") => `<g transform="translate(${x} ${y})scale(${k})" ${rest}>${tree}</g>`;
const oval = (x, y, r, h, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"/>`;
const gradient = (id, a, b) =>
  `<linearGradient id="lx${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const cloud = path("M0 19Q6 9 29 12Q39-3 57 7C74-24 116-9 119 5Q141-5 155 11Q198 8 196 21Z", "#ffefcf");
function borough(seed, base) {
  let x = -20,
    art = "";
  for (let i = 0; x < 1200; i++) {
    const w = 24 + ((seed * 13 + i * 39) % 52);
    const h = 44 + (((7 + seed * 3) * i * 53 + seed * 3) % 86);
    const y = 257 - h + Math.floor(Math.sin((x + seed) / 102) * 19);
    const form = (i + seed) % 4;
    const top =
      form === 0 ? `L${w / 2} -21L${w} 0` : form === 1 ? `H9V-8H15V-27H20V-9H${w - 5}V0H${w}` : `H${w}`;
    art += g(
      x,
      y,
      1,
      path(`M0 185V0${top}V185Z`, base) +
        list(Math.floor(w / 12), (j) =>
          list(4, (k) =>
            (j + k * i + seed * 7) % 5 < 2
              ? path(`M${7 + j * 11} ${11 + k * 14}h5v7h-5Z`, "#ffd691", "opacity='.68'")
              : "",
          ),
        ),
    );
    x += w - 2;
  }
  return art;
}
const trees = (seed, tint, snow = false) =>
  list(43, (i) => {
    const x = i * 31 - 15,
      y = 263 + Math.round(Math.sin(i * 0.57) * 13);
    const k = (0.48 + (((i + seed) * 57) % 90) / 100).toFixed(2);
    return g(
      x,
      y,
      k,
      path("M0-105L-21-60H-14L-31-30H-17L-41 5H-6V25H6V5H41L17-30H31L14-60H21Z", tint) +
        (snow ? path("M0-106L-21-65L-9-68L-3-60L6-68L20-63Z", "#f1f7ff", "opacity='.7'") : ""),
    );
  });
function hills(c, snow) {
  const mountain =
    "M-20 247L95 124L165 171L263 62L390 193L510 141L662 233L746 147L795 175L910 75L1000 161L1070 111L1220 228V297H-20Z";
  return (
    path(mountain, c[2]) +
    path(
      "M192 141L263 62L359 162L282 118L268 126L255 106L243 124L233 115ZM824 150L910 75L986 147L927 123L916 134L904 111L879 129L882 113ZM1012 153L1070 111L1142 164L1073 141L1063 145L1056 134Z",
      snow ? "#b1f5ff" : "#ffdcad",
      "opacity='.72'",
    ) +
    path("M0 199L71 158L244 249L454 164L604 231L825 190L917 237L1136 158L1200 193V331H0Z", c[3])
  );
}
const bough = (x, y, flip, tint) =>
  g(
    x,
    y,
    1,
    `<g transform="scale(${flip} 1)">${path("M0 0Q74 61 187 71L145 27L211 70Q249 93 329 88Q221 115 164 102Q68 93 0 54Z", tint)}${list(
      12,
      (i) => {
        const x = Math.round(i * 24 + 25),
          y = Math.round(85 - Math.abs(Math.cos(i * 0.42)) * 52);
        return oval(x, y, 44 + ((i * 17) % 33), 23 + ((i * 47) % 27), tint);
      },
    )}</g>`,
  );
function setting(i, c) {
  if ([0, 3, 7, 11, 14].includes(i)) return borough(i + 2, c[2]) + g(0, 46, 1, borough(i + 1, c[3]));
  if (i === 1 || i === 4 || i === 13)
    return (
      path(
        "M-10 220Q62 103 155 168Q186 140 299 211Q422 139 499 220Q684 107 763 208L832 189L902 220Q1110 111 1210 186V316H-10Z",
        c[2],
      ) +
      path("M0 210L117 169L239 216L370 191L548 229L742 206L821 231L978 156L1101 210L1200 165V251H0Z", c[3])
    );
  if (i === 10 || i === 12)
    return (
      g(0, 60, 1, borough(i, c[2])) +
      list(8, (j) => g(178 * j - 85, 256 + 22 * Math.sin(j), 1.5, cloud, "opacity='.6'"))
    );
  return hills(c, i === 6) + trees(i, c[3], i === 6);
}
// Low-contrast scenery is drawn into the map only. These are materials
// behind the road, never badges, numbers, controls or solution shapes.
function floorArt(i, c) {
  const lit = c[7],
    shade = c[3];
  const sweep = (d, f = shade) => path(d, f);
  const terraces =
    sweep("M-20 501Q360 334 672 483T1240 376V934H-20Z") + sweep("M-20 721Q316 583 646 704T1240 625V925H-20Z");
  const water = () => {
    const eddy = (x, y, k) =>
      g(
        x,
        y,
        k,
        oval(0, 0, 186, 54, "none") +
          stroke(
            "M-158 -7Q-114 -41 3 -39C197 -40 237 43 12 39Q-94 36-122 13M-70 2Q-23 -21 42 -9Q122 11 36 23",
            lit,
            4,
          ),
      );
    return (
      path("M-40 255Q51 530 570 438Q1141 301 1240 493L1240 659Q1063 492 603 612Q184 717-43 578Z", lit) +
      path("M0 798Q222 656 393 721Q657 832 1200 612L1200 900H0Z", shade) +
      eddy(159, 381, 1.08) +
      eddy(1114, 636, 0.88) +
      eddy(529, 747, 0.62) +
      list(14, (k) => oval(53 + ((k * 53) % 192), 510 + ((k * 47) % 302), 3 + (k % 5), 2 + (k % 4), lit))
    );
  };
  function harbor() {
    return water() + stroke("M14 676Q172 594 381 593M809 427Q951 383 1174 467", lit, 5);
  }
  if (i === 1 || i === 4 || i === 13) return harbor();
  if (i === 7)
    return (
      path("M-20 174L326 731L682 734L160 173ZM1230 200L907 223L406 805L719 815Z", lit) +
      list(6, (j) =>
        stroke("M-40 " + (316 + j * 86) + "Q616 " + (132 + j * 111) + " 1240 " + (316 + j * 86), shade, 8),
      )
    );
  if (i === 9)
    return (
      terraces +
      list(4, (j) =>
        g(
          [40, 762, 211, 1049][j],
          [354, 405, 676, 782][j],
          [0.93, 1.12, 0.66, 0.7][j],
          stroke("M-13 45L72-3L148 27L224-32L271-22", lit, 3) +
            [
              [0, 40],
              [72, -3],
              [148, 27],
              [224, -32],
              [271, -22],
            ]
              .map(([x, y]) => oval(x, y, 7, 5, "#fffccf"))
              .join(""),
        ),
      )
    );
  if (i === 10 || i === 12)
    return list(14, (k) =>
      g(((k * 149 + 933) % 1701) - 310, 330 + ((k * 67) % 591), 0.85 + ((k * 17) % 15) / 8, cloud),
    );
  if (i === 2 || i === 6 || i === 8)
    return (
      terraces +
      stroke(
        "M-57 475C226 302 412 475 316 505C202 545 272 599 536 585C907 565 998 695 1210 597",
        lit,
        i === 8 ? 67 : 13,
      ) +
      stroke(
        "M-50 457C197 332 377 477 277 499C160 549 277 636 551 602C885 580 1007 738 1233 640",
        lit,
        i === 6 ? 31 : 6,
      ) +
      list(15, (k) =>
        g(
          k % 2 ? 83 + ((k * 331) % 180) : 890 + ((k * 111) % 281),
          357 + ((k * 33) % 472),
          0.6 + ((k * 17) % 10) / 9,
          i === 6
            ? oval(0, 0, 11, 4, "#fff8fc")
            : sweep("M-23 0Q-10-9-8 4Q0-21 9-23Q2 3 16 0L26-9L18 7H-10Z", c[8]),
        ),
      )
    );
  if (i === 5)
    return (
      terraces +
      list(5, (k) =>
        g(
          (k * 313 + 67) % 1200,
          295 + ((k * 193) % 540),
          0.74 + (k % 2) * 0.35,
          stroke("M0 0C107 43 254-57 178-57C107-57 167 18 314 7M30 24Q62 36 232 31", lit, 6),
        ),
      )
    );
  const floor = list(7, (k) => {
    const y = 274 + k * 88;
    return stroke(
      "M-40 " + y + "H1250M" + (k % 2 ? 114 : 0) + " " + y + "v46m246-46v46m246-46v46m246-46v46m246-46v46",
      lit,
      4,
    );
  });
  if (i === 0)
    return (
      floor +
      list(2, (j) =>
        stroke(
          "M-50 " +
            (394 + j * 24) +
            " C300 " +
            (558 + j * 24) +
            " 782 " +
            (206 + j * 24) +
            " 1280 " +
            (533 + j * 24),
          lit,
          7,
        ),
      ) +
      stroke("M-50 406C300 570 782 218 1280 545", shade, 47, 'stroke-dasharray="4 38"')
    );
  return (
    floor +
    terraces +
    list(6, (k) =>
      g(
        65 + 227 * k,
        385 + 98 * (k % 4),
        1,
        stroke("M-44-14L0-32L44-14L0 4Z", lit, 4) + oval(0, -14, 12, 6, lit),
      ),
    )
  );
}
const skies = new Map();
export function panorama(i, detailed = false) {
  const key = 2 * i + Number(detailed);
  if (skies.has(key)) return skies.get(key);
  const c = colors[i],
    sea = [1, 4, 13].includes(i),
    night = [0, 6, 7, 9, 11, 13, 14].includes(i);
  const sparkle = list(night ? 96 : 28, (k) => {
    const x = (k * 531 + i * 156 + k * k * 17) % 1200,
      y = (k * 17 + i * 91 + k * k) % 213;
    return k % 9
      ? oval(x, y, (k % 3) + 1, 1.5, "#fffcd9")
      : g(x, y, 1, path("M0-8L1-2L7 0L1 2L0 8L-1 2L-7 0L-1-2Z", "#ffffc5"));
  });
  const horizon = sea ? 229 : 284;
  const coast = sea ? `M0 229H1200V900H0Z` : `M0 258Q192 217 443 273Q657 288 808 248Q970 202 1200 252V910H0Z`;
  const ripples = list(sea ? 68 : 34, (k) => {
    const x = ((k * 127 + 377 * i) % 1207) - 18,
      y = horizon + 30 + ((k * 49 + i * 69) % 630);
    const size = 17 + ((k * 13) % 50);
    return stroke(`M${x} ${y}q${size / 2} -4 ${size} 0`, c[7], k % 6 === 0 ? 4 : 2, "opacity='.37'");
  });
  const reflected = sea
    ? list(9, (k) => stroke(`M${865 + k * 4} ${235 + k * 7}h${120 - k * 10}`, "#fff8bd", 4, "opacity='.58'"))
    : "";
  const effects =
    i === 14
      ? path(
          "M164 263L73 0H278L190 263M980 266L704 0H859L999 266M992 269L1086 0H1200L1005 269",
          "#ffeabe",
          "opacity='.22'",
        )
      : i === 13
        ? list(41, (k) =>
            g(
              18 + ((k * 83) % 1122),
              6 + ((k * 131) % 255),
              0.38 + (k % 6) / 8,
              stroke("M0-7A7 7 0 1 1-1-7", "#c8ffff", 2) + oval(-2, -3, 1.8, 1.5, "#dffff7"),
              "opacity='.54'",
            ),
          )
        : i === 12
          ? stroke(
              "M-25 183Q194 2 316 70T536 88Q700 -11 797 88T1230 47",
              "#fff6dc",
              4,
              "stroke-dasharray='8 17' opacity='.56'",
            )
          : i === 6
            ? path(
                "M0 0H1200V170Q1055 205 914 104Q732 40 627 144Q409 224 173 96Q76 38 0 198Z",
                "url(#lxAurora)",
              )
            : i === 9
              ? stroke(
                  "M87 107L160 60L254 109L293 54L382 41M680 37L831 89L914 51L966 84L1129 55",
                  "#dae4ff",
                  1.8,
                  "opacity='.6'",
                ) +
                list(3, (s) =>
                  stroke(`M${103 + s * 461} ${164 - s * 19}l137 -72`, "#ffe4bb", 2.2, "opacity='.65'"),
                )
              : "";
  const skyArt = `<svg class="lx-countryside" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true"><defs>
  ${gradient("Sky", c[0], c[1])}${gradient("Ground", c[5], c[6])}
  <linearGradient id="lxAurora" x2="0" y2="1"><stop stop-color="#37cdd0" stop-opacity="0"/><stop offset="1" stop-color="#49ffd4" stop-opacity=".75"/></linearGradient>
 </defs><path d="M0 0H1200V385H0Z" fill="url(#lxSky)"/>
 ${effects}<g class="lx-twinkle">${sparkle}</g>
 <g class="lx-clouds" opacity=".32">${list(5, (k) => g(202 * k + 42, 67 + ((k * 91 + i * 46) % 114), [0.76, 1, 0.5, 0.79, 1.24][k], cloud))}</g>
 ${setting(i, c)}${path(coast, "url(#lxGround)")}${detailed ? `<g opacity=".14">${floorArt(i, c)}</g>` : ""}${ripples}${reflected}
 ${i === 2 || i === 8 ? bough(0, 0, 1, c[3]) + bough(1200, 0, -1, c[3]) : ""}
 </svg>`;
  const result = `<div class="lx-panorama" aria-hidden="true" style="--sun:${c[4]};--haze:${c[1]};--basalt:${c[6]}">${skyArt}<i class="lx-sun"></i><i class="lx-wash"></i></div>`;
  skies.set(key, result);
  return result;
}
export function backdrop(world) {
  const { mark, extra } = places[world];
  return (
    panorama(world) + `<div class="lx-places" aria-hidden="true">${landmark(mark)}${landmark(extra)}</div>`
  );
}

export function walker() {
  return `<div class="lx-traveller" aria-hidden="true"><i class="dt-shadow"></i><div class="lx-bounce"><i class="lx-boot"></i><i class="lx-boot"></i><i class="lx-wrap"></i>${portrait(9, "happy")}<svg class="lx-glass" viewBox="0 0 54 63"><path d="M23 37L11 57" stroke="#462441" stroke-linecap="round" stroke-width="12"/><path d="M23 37L11 57" stroke="#ffbd48" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="24" r="19" fill="#58d7ff" fill-opacity=".65" stroke="#4b2043" stroke-width="8"/><circle cx="30" cy="24" r="19" stroke="#ffdf64" stroke-width="4" fill="none"/><path d="M18 22Q19 14 28 12" stroke="white" fill="none" stroke-width="4" stroke-linecap="round"/></svg></div></div>`;
}
