// Tiny, inked signs, a punched moon pass and a completely procedural night skyline.
const paths = {
  arrow: "M4 12H20M13 5L20 12L13 19",
  back: "M20 12H4M11 5L4 12L11 19",
  down: "M5 9L12 16L19 9",
  check: "M4 12L9 17L20 6",
  x: "M5 5L19 19M5 19L19 5",
  plus: "M12 4V20M4 12H20",
  minus: "M4 12H20",
  spark: "M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2ZM19 2V7M16.5 4.5H21.5",
  play: "M6 4L20 12L6 20Z",
  stop: "M5 5H19V19H5Z",
  pause: "M7 5V19M17 5V19",
  sound: "M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19",
  mute: "M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9",
  search: "M15.4 15.4L21 21M17.5 10.25A7.25 7.25 0 1 1 3 10.25A7.25 7.25 0 1 1 17.5 10.25",
  light:
    "M9 17C9 13 5.5 13.5 5.5 9A6.5 6.5 0 0 1 18.5 9C18.5 13.5 15 13 15 17ZM10 21H14M10 10L12 12L14 10M12 12V16",
  star: "M12 2L15 8.5L22 9L17 14L18 21L12 17.5L6 21L7 14L2 9L9 8.5Z",
  heart: "M12 21C9 18 2 14 2 8A5.5 5.5 0 0 1 12 5.5A5.5 5.5 0 0 1 22 8C22 14 15 18 12 21Z",
  moon: "M19 17A8.8 8.8 0 0 1 8 4A9.1 9.1 0 1 0 19 17ZM16 3L17 7L21 8L17 9L16 13L15 9L11 8L15 7Z",
  retry: "M3 11A9 9 0 1 1 5 18M3 4V11H10",
  question:
    "M9 8A3.1 3.1 0 1 1 14.5 10C13 11.6 12 11 12 14M12 17V17.2M21.5 12A9.5 9.5 0 1 1 2.5 12A9.5 9.5 0 1 1 21.5 12",
  eye: "M2 12Q12 -3.2 22 12Q12 27.2 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12",
  book: "M4 20V4Q4 2 6 2H19V18H7Q4 18 4 20Q4 22 7 22H19M8 7H15M8 11H13",
  map: "M2 5L8 2L16 5L22 2V19L16 22L8 19L2 22ZM8 2V19M16 5V22",
  soundwave: "M3 10V14M7.5 6V18M12 3V21M16.5 8V16M21 10V14",
  camera: "M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13",
  quote: "M10 5Q3 5 3 14V18H10V11H7Q7 8 10 8ZM21 5Q14 5 14 14V18H21V11H18Q18 8 21 8Z",
  ticket: "M2 5H22V9A3 3 0 0 0 22 15V19H2V15A3 3 0 0 0 2 9ZM15.5 5V7M15.5 11V13M15.5 17V19",
  clock: "M12 6V12L16 14M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12",
  calendar: "M3 5H21V21H3ZM7 3V7M17 3V7M4 10H20M8 15L11 18L16 13",
  bolt: "M13 2L4 14H11L10 22L20 9H13Z",
  key: "M12 15A5.5 5.5 0 1 1 9 12L19 2L22 5L20 7L19 6L17 8L18 9ZM7 17H7.1",
  crown: "M2 6L7 11L12 4L17 11L22 6L19 17H5ZM6 20H18",
  gem: "M2 9L7 3H17L22 9L12 21ZM2 9H22M12 3L8 9L12 21L16 9Z",
  bell: "M3 18L6 14V9A6 6 0 0 1 18 9V14L21 18ZM10 20Q12 23 14 20M12 2V3",
  cake: "M3 10H21V20H3ZM3 14Q5 11 8 14T13 14T18 14T21 14M12 10V7M12 5Q10 4 12 2Q14 4 12 5",
  reel: "M3 5H21V19H3ZM5 19L7 15H17L19 19M10 10A2 2 0 1 1 6 10A2 2 0 1 1 10 10M18 10A2 2 0 1 1 14 10A2 2 0 1 1 18 10",
  whistle:
    "M13 5L19 3V14M13 5V16M4 8L8 10M7 4L10 7M13 16A3 3 0 1 1 7 16A3 3 0 1 1 13 16M19 14A2 2 0 1 1 15 14A2 2 0 1 1 19 14",
  share:
    "M10 14L14 10M8 11L11 8M13 16L16 13M10 8L13 5A4.3 4.3 0 0 1 19 11L16 14M14 16L11 19A4.3 4.3 0 0 1 5 13L8 10",
  download: "M12 3V16M6 10L12 16L18 10M3 17V21H21V17",
  duo: "M3 21V18Q3 14 8 14T13 18V21M11.5 7A3.5 3.5 0 1 1 4.5 7A3.5 3.5 0 1 1 11.5 7M16 4Q22 6 16 10M16 14Q21 14 21 19V21",
  train:
    "M6 18H18Q20 18 20 15V6Q20 2 12 2T4 6V15Q4 18 6 18ZM5 11H19M12 4V11M8 14H8.1M16 14H16.1M8 18L5 22M16 18L19 22",
};
export const icon = (name) =>
  `<svg class="ic i-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${paths[name] || paths.spark}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const seal = `<svg xmlns="http://www.w3.org/2000/svg" class="seal" viewBox="0 0 72 72" aria-hidden="true"><g stroke-linecap="round"><path d="M42 44L61 62" stroke="#48192f" stroke-width="16"/><path d="M42 44L61 62" stroke="#ffc369" stroke-width="11"/><path d="M52 54L60 62" stroke="#eb1c70" stroke-width="10"/><circle cx="30" cy="30" r="26" fill="#ff297a" stroke="#ffdd8f" stroke-width="3"/><circle cx="30" cy="30" r="20" fill="#271943"/><path d="M28 14A16 16 0 1 0 46 33A14 14 0 0 1 28 14" fill="#ff5092"/><path d="M36 15Q36 24 45 24Q36 24 36 33Q36 24 27 24Q36 24 36 15" fill="#fff4c5"/><path d="M9 28Q11 13 25 9" fill="none" stroke="#fff2ba" stroke-width="2"/></g></svg>`;
export const cake = `<svg viewBox="0 0 92 84" class="cake" aria-hidden="true"><g stroke="#54203b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="46" cy="65" rx="42" ry="12" fill="#c76566"/><ellipse cx="46" cy="62" rx="42" ry="12" fill="#ffe6ae"/><ellipse cx="46" cy="62" rx="31" ry="7" fill="#ffa97b"/><path d="M19 32L72 41V60Q46 72 19 60Z" fill="#a34348"/><path d="M19 45Q40 55 72 48V53Q45 60 19 50Z" fill="#ffaaa0" stroke="none"/><path d="M19 32Q30 20 42 19L76 40Q78 53 71 50Q68 42 64 48Q59 53 56 44Q51 41 46 45Q42 50 38 43Q34 39 30 44Q27 53 22 42Q13 43 19 32Z" fill="#fff4cf"/><path d="M29 24Q20 14 37 10Q36 20 44 20Q52 27 40 31Q28 33 26 29Z" fill="#ffdaa6"/><circle cx="44" cy="20" r="9" fill="#ee2456"/><path d="M42 14Q40 7 50 3" fill="none"/><circle cx="41" cy="17" r="2.8" fill="#ffe6b2" stroke="none"/><path d="M24 34Q36 40 59 39" fill="none" stroke="#ffb989"/></g></svg>`;

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
function tower() {
  return `<g fill="#201c42"><path d="M20 223V130H13V122H20V66L11 62Q40 45 56 1Q73 45 102 62L93 66V122H100V130H93V223"/><path d="M56 7V-17M53-12H59" fill="none" stroke="#272144" stroke-width="3"/><path d="M24 62L43 45L56 12L48 48L40 62M23 71H90V75H23M24 127H90V131H24M25 134H30V223H25" fill="#704766"/><path d="M36 157Q44 140 52 157V204H36ZM60 157Q68 140 76 157V204H60" fill="#ca755b"/><circle cx="56" cy="98" r="22" fill="#fb9c63" stroke="#744764" stroke-width="4"/><circle cx="56" cy="98" r="18" fill="#ffe7a0"/>${repeat(12, (i) => `<path d="M56 81V84" stroke="#ae6155" stroke-width="1.6" transform="rotate(${i * 30} 56 98)"/>`)}<path d="M55 86L56 98L53 88" fill="none" stroke="#522843" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="98" r="2" fill="#522843"/></g>`;
}
function skyline(seed) {
  let n = seed;
  function draw(max) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return Math.floor((n / 4294967296) * max);
  }
  return repeat(2, (k) => {
    let x = -26;
    const blocks = [];
    while (x < 1470) {
      const width = 30 + draw(58),
        peak = draw(4),
        y = 189 + draw(61) + (k ? 44 : 0);
      let lights = "";
      for (let i = 6; i < width - 7; i += 11)
        for (let j = 8; j < 364 - y; j += 16) if (draw(7) < 3) lights += `M${i} ${j}h5v8h-5Z`;
      blocks.push(
        `<g transform="translate(${x} ${y})"><path d="M0 180V0${peak === 2 ? `L${width / 2} -29` : peak === 1 ? `H8V-14H16V0H${width - 10}V-20H${width - 4}V0` : ""}H${width}V180Z"/><path d="M0 3H${width}" stroke="#fb9c7c" stroke-width="2" opacity=".28"/><path d="${lights}" fill="${draw(3) ? "#ffb069" : "#ffe8ad"}" opacity="${k ? ".85" : ".5"}"/></g>`,
      );
      x += width - 1;
    }
    return `<g fill="${k ? "#211d3d" : "#513460"}">${blocks.join("")}</g>`;
  });
}
export function scene(view = null, stage = 0) {
  const cloud = `<path d="M0 26Q1 20 38 20Q55 3 78 12Q99 -15 122 10Q147 5 154 19Q193 20 196 26Z"/>`;
  const stars = repeat(107, (i) => {
    const x = (i * i * 137 + 67 * i) % 1430,
      y = 8 + ((i * i * 47 + 303 * i) % 216);
    return i % 8
      ? `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.6 : 0.9}"/>`
      : `<path transform="translate(${x} ${y})" d="M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6"/>`;
  });
  return `<svg class="world" viewBox="0 0 1440 334" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>
 <radialGradient id="moonshine"><stop stop-color="#fff59f"/><stop offset=".46" stop-color="#ffd59c"/><stop offset="1" stop-color="#ff85bb" stop-opacity="0"/></radialGradient>
 <linearGradient id="shine" x2="0" y2="1"><stop stop-color="#ffffdb"/><stop offset="1" stop-color="#ffcf7c"/></linearGradient>
 <linearGradient id="fog" x2="0" y2="1"><stop stop-color="#ffaf94" stop-opacity="0"/><stop offset="1" stop-color="#ffdf89" stop-opacity=".6"/></linearGradient>
 <g id="mists">${cloud}</g>
 </defs>
 <g class="sky-points" fill="#fff5c6">${stars}</g>
 <g class="far-clouds" opacity=".21" fill="#ec97bd">
 <use href="#mists" transform="translate(-30 98)scale(.63)"/><use href="#mists" transform="translate(156 146) scale(1.4 .85)"/>
 <use href="#mists" transform="translate(942 134) scale(1.32 .94)"/><use href="#mists" transform="translate(1300 86) scale(.8)"/>
 </g>
 <g class="moon-disc" transform="translate(1220 148)">
 <circle r="125" fill="url(#moonshine)" opacity=".28"/><circle r="76" stroke="#f9dc9e" stroke-width="1" fill="none" opacity=".32"/><circle r="65" fill="#ffeba1" opacity=".22"/><circle r="55" fill="url(#shine)"/>
 <path d="M-44 -10Q-41 -36 -12 -43M47 -3Q49 21 28 33" fill="none" stroke="#f5b77a" opacity=".5" stroke-linecap="round" stroke-width="3"/>
 <g fill="#ebad71" opacity=".48"><circle cx="-34" cy="-15" r="7"/><circle cx="-18" cy="-27" r="4"/><circle cx="-8" cy="33" r="7"/><circle cx="22" cy="18" r="12"/><circle cx="35" cy="6" r="5"/></g></g>
 <g fill="#d687a4" opacity=".65"><use href="#mists" transform="translate(1125 166) scale(.77 .64)"/><use href="#mists" transform="translate(1254 149) scale(1.32 .76)"/><use href="#mists" transform="translate(38 180) scale(1.3 .4)"/></g>
 <rect y="122" width="1440" height="210" fill="url(#fog)"/>
 <path fill="#735079" d="M0 210Q105 189 170 218Q270 174 385 207Q540 191 648 226Q906 160 1050 200Q1133 211 1205 203Q1360 152 1440 198V340H0Z"/>
 ${view?.sky || ""}
 ${
   view?.land ??
   `${skyline(89 + stage * 7)}
 <g transform="translate(120 110)">${tower()}</g>
 <path d="M0 174Q58 222 140 237M1294 205Q1370 230 1440 153" fill="none" stroke="#181631" stroke-width="3"/>`
 }
 ${view?.front || ""}
 <path d="M0 315H1440V334H0Z" fill="#0f1330"/>
 </svg>`;
}
export const curtain = `<svg class="drape" aria-hidden="true" viewBox="0 0 160 158" preserveAspectRatio="none"><path d="M0 0H63Q39 54 14 77Q21 107 27 158H0ZM160 0H97Q121 54 146 77Q139 107 133 158H160Z" fill="#92254c"/><path d="M36 0Q34 35 8 70Q19 26 14 13M124 0Q126 35 152 70Q141 26 146 13M5 97Q17 120 16 158H7ZM155 97Q143 120 144 158H153Z" fill="#df4356"/><path d="M0 82L15 76M160 82L145 76" stroke="#ffcd73" stroke-width="7"/></svg>`;
export const lamp = `<svg class="lantern" aria-hidden="true" viewBox="0 0 38 72"><path d="M18 2V17" stroke="#9d6642" stroke-width="5"/><path d="M6 22L19 9L32 22L28 54L19 65L10 54Z" fill="#b15b36" stroke="#ffdb7a" stroke-width="2"/><path d="M10 24H28L25 49L19 55L13 49Z" fill="#fff5a5"/><path d="M19 24V54M6 22H32M10 52H28" stroke="#fda64b" stroke-width="2"/></svg>`;
