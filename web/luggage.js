// 64-unit enamel illustrations. Each design is referenced twice, with the same
// geometry in the speech bubble and on the luggage. No dependence on system emoji.
const outline = "#361a36";
const paints = {
  red: ["#ffb055", "#ff3e42", "#bd1456"],
  berry: ["#ffafd7", "#ff538c", "#ce206c"],
  blue: ["#94fcff", "#34bbff", "#3453d6"],
  mint: ["#9cfecf", "#27c792", "#197567"],
  purple: ["#efbaff", "#b55aee", "#6738bf"],
  gold: ["#fffca4", "#ffcb2c", "#f07117"],
  bread: ["#ffeaa0", "#ffba65", "#b56130"],
  white: ["#fffef1", "#fff6da", "#e4b8a3"],
  leaf: ["#d9ff77", "#85d237", "#14844b"],
};
const color = (c) => (paints[c] ? `url(#pin-${c})` : c);
const shape = (fill, d, l = 2.8, edge = outline) =>
  `<path d="${d}" fill="${color(fill)}" stroke="${l ? edge : "none"}" stroke-width="${l}"/>`;
const ink = (d, width = 2.8, c = outline) => shape("none", d, width, c);
const spot = (fill, x, y, r, l = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color(fill)}" stroke="${l ? outline : "none"}" stroke-width="${l}"/>`;
const light = (d, l = 2.8) => ink(d, l, "#fffccf");
const reflect = (svg) => svg + `<g transform="translate(64 0)scale(-1 1)">${svg}</g>`;
const panel = {
  apple:
    ink("M31 23Q34 9 25 6", 4.7) +
    shape("leaf", "M33 16C33 8 41 4 50 6Q49 17 33 16Z", 2.5) +
    shape("red", "M32 20C12 8 1 29 14 50Q21 62 32 56C43 62 52 53 55 38C58 19 48 11 32 20Z") +
    ink("M25 22Q32 26 39 22", 2.2, "#b11d3c") +
    light("M17 36Q16 27 24 25", 4) +
    spot("#ffe9bb", 18, 42, 1.8),
  cake:
    shape("bread", "M7 30L55 25L57 54L8 58Z") +
    shape("berry", "M8 44L56 39V45L8 50Z", 1.8, "#944138") +
    shape(
      "white",
      "M6 30L43 16Q56 19 57 27V37Q51 40 49 34Q45 32 41 36Q36 42 31 37Q26 33 24 41Q21 49 16 41Q14 37 7 40Z",
    ) +
    ink("M7 32L56 27", 2, "#ab503f") +
    shape("berry", "M8 29L41 17Q49 17 55 25Z", 0) +
    ink("M36 15Q36 6 44 4", 3) +
    spot("red", 34, 17, 7.8, 2.4) +
    spot("#ffedcc", 32, 15, 2),
  ice:
    shape("bread", "M16 31L32 61L48 31Z") +
    ink("M24 44L33 36M29 53L42 39M33 53L21 40M39 44L31 36", 1.8, "#ab4e34") +
    shape("mint", "M14 27Q5 35 16 38Q23 42 28 36Q33 42 39 37Q47 41 52 35Q56 29 47 27Z") +
    shape(
      "berry",
      "M13 22C13 1 49 1 50 22C61 32 47 34 43 28C40 35 32 36 28 29Q22 35 16 29C7 33 6 24 13 22Z",
    ) +
    light("M20 19Q22 13 27 13", 3.6) +
    ink("M35 14l3 2M29 22l-2 2M42 20l-2 2", 2, "#90245c"),
  fish:
    shape("blue", "M43 26Q51 18 60 17Q54 32 60 47Q50 45 43 38") +
    shape("blue", "M16 20Q32 0 41 14L37 24M21 46Q35 60 40 47L33 40") +
    shape("blue", "M4 32C10 15 34 9 48 32C36 53 11 51 4 32Z") +
    ink("M21 18Q32 32 21 45", 2.2, "#24438d") +
    shape("#75eaff", "M30 31Q44 23 38 37Q28 37 30 31Z", 1.7) +
    spot("#fffbea", 16, 29, 5.5, 1.7) +
    spot(outline, 15, 29, 3) +
    light("M28 21Q32 22 34 24"),
  banana:
    shape("gold", "M43 8L51 5L53 15C64 33 52 59 24 56Q14 55 5 46L7 42Q40 46 44 19Q46 15 43 8Z") +
    shape("#824331", "M43 10L42 6L51 4L52 8Z", 2.1) +
    ink("M9 46Q41 59 51 22", 2.4, "#d57516") +
    light("M29 45Q43 38 45 29", 3.2) +
    spot(outline, 8, 45, 2.8),
  donut:
    spot("bread", 32, 34, 26, 2.8) +
    shape(
      "berry",
      "M6 30Q5 19 14 15Q20 6 31 8Q39 4 46 12Q58 16 57 26Q62 35 53 40Q50 47 44 43C35 38 39 55 29 51Q25 50 24 46Q22 41 16 44C8 45 12 36 6 30Z",
      2.5,
    ) +
    spot("bread", 32, 29, 9, 2.3) +
    spot("#fff5db", 32, 31, 6, 1.6) +
    light("M13 25L16 21M37 14h4M43 36l4-3M20 36l3 2") +
    ink("M22 15l4 3M31 40l2 4M49 23l-4 1M15 33l-3-3", 3, "#74245d"),
  key:
    shape("gold", "M36 29A16 16 0 1 0 28 37L47 56L58 45L52 39L47 44L42 39L46 35L41 30L37 34Z") +
    spot("#fffbdf", 19, 19, 6.7, 2.8) +
    light("M11 13Q18 5 25 11M31 34L45 48"),
  bell:
    spot("gold", 32, 11, 6, 2.8) +
    spot("bread", 32, 50, 8, 2.8) +
    shape("gold", "M10 43C21 37 7 14 32 12C56 14 43 37 54 43C61 48 54 51 50 51H14Q4 50 10 43Z") +
    ink("M12 43H52", 2.2, "#9d4c21") +
    light("M22 35Q21 21 29 20", 4) +
    light("M16 47H28", 2.5),
  flower:
    shape("leaf", "M30 55Q16 59 8 42Q21 40 30 49V28H35V47Q44 38 56 42Q47 60 35 55L34 59H30Z", 2.5) +
    Array.from(
      { length: 6 },
      (_, i) =>
        `<g transform="rotate(${i * 60} 32 26)">${shape("berry", "M24 23C12 -3 52 -3 40 23Z", 2.1)}</g>`,
    ).join("") +
    spot("gold", 32, 26, 10, 2.6) +
    light("M27 24L30 21", 2.5),
  duck:
    shape("gold", "M24 27C14 30 8 21 6 24C0 45 16 55 36 55C55 55 58 39 48 33A15 15 0 1 0 24 27Z") +
    shape("#ff731b", "M45 23Q57 19 61 22Q61 34 46 31Z", 2.4) +
    spot(outline, 40, 19, 3.5) +
    spot("#fff", 41, 18, 1) +
    shape("#ffb227", "M17 35Q14 41 22 45Q37 51 39 41Q38 33 31 35Q21 38 17 35Z", 2, "#a45419") +
    light("M28 17Q29 12 34 12"),
  rocket:
    shape("red", "M14 34Q3 37 5 49L20 46L18 57Q32 58 31 45Z") +
    shape("gold", "M17 44Q5 43 5 59Q22 59 21 48Z", 2.5) +
    shape("blue", "M21 31Q1 22 8 19Q18 12 35 17M33 43Q42 63 45 56Q52 43 47 29") +
    shape("white", "M13 35C20 15 38 6 58 5Q59 37 30 50Z") +
    shape("red", "M36 10Q45 5 58 5Q58 16 54 27Z", 2.3) +
    spot("blue", 34, 28, 7, 2.5) +
    light("M31 27L33 25", 2.5),
  star:
    shape(
      "gold",
      "M32 4Q35 4 42 21Q63 22 59 27L45 40Q51 60 45 57L32 49L15 57Q12 56 17 40L4 27Q1 22 22 21Q29 4 32 4Z",
    ) +
    shape("#f59d19", "M32 31L44 40L46 54L32 46L17 54Z", 0) +
    light("M14 27L26 26L32 13", 3.5),
  melon:
    shape("leaf", "M5 43L34 6L59 44Q30 72 5 43Z") +
    shape("white", "M8 39L34 7L56 39Q31 63 8 39Z", 1.4, "#395e29") +
    shape("red", "M11 36L34 6L54 36Q32 57 11 36Z", 2.2) +
    ink("M34 21v3M24 31l-1 3M42 31l1 3M33 37v3", 3.4),
  mug:
    shape("mint", "M39 22C69 10 65 46 41 44L40 37C56 37 59 22 41 28Z") +
    shape("mint", "M6 17H46V43Q46 55 30 55H23Q7 55 7 43Z") +
    shape("white", "M6 17C6 7 46 7 46 17C46 27 6 27 6 17Z", 2.5) +
    shape("#903f37", "M10 19Q25 10 43 19Q29 26 10 19Z", 0) +
    light("M13 26L14 42", 3.5) +
    shape("#fdf2b8", "M29 34Q24 28 21 35Q19 40 29 46Q40 38 36 34Q33 30 29 34Z", 1.4),
  bow:
    reflect(
      shape("red", "M33 31L21 57L15 49L5 50L22 29Z") +
        shape("berry", "M31 22C3 -2 4 18 6 40Q9 47 29 34Z") +
        ink("M26 28L15 25M28 31L19 34", 2, "#98254b"),
    ) +
    spot("gold", 32, 28, 9.5, 2.5) +
    light("M28 26L31 23"),
  gem:
    shape("purple", "M5 24L17 9H47L59 24L32 57Z") +
    shape("#8a41e5", "M7 24H57L32 54Z", 0) +
    shape("#d989ff", "M20 24L32 55L44 24Z", 1.9) +
    ink("M5 24H59M17 10L20 24L32 10L44 24L47 10", 2.2) +
    light("M13 20L17 15M26 28L30 39"),
  ball:
    spot("white", 32, 32, 26, 3) +
    shape(
      "#262451",
      "M32 20L44 28L39 41H25L20 28ZM21 9L32 13L43 9Q35 4 21 9ZM8 23L12 31L7 39ZM56 23L52 31L57 39ZM11 47L18 45L26 56ZM53 47L46 45L38 56Z",
      1.8,
    ) +
    ink("M32 10V21M9 32L21 28M55 32L43 28M17 46L26 40M47 46L38 40", 2.5),
  gift:
    reflect(shape("red", "M31 20C8 21 11 0 24 7Q32 12 32 20Z", 2.5)) +
    shape("blue", "M10 24H54V55H10Z") +
    shape("blue", "M6 18H58V30H6Z") +
    shape("gold", "M26 18H38V55H26Z", 2.2) +
    light("M13 24H20M15 35V45"),
};
const gradients = Object.entries(paints)
  .map(
    ([name, [a, b, c]]) =>
      `<radialGradient id="pin-${name}" cx=".28" cy=".18" r=".96"><stop stop-color="${a}"/><stop offset=".54" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`,
  )
  .join("");
export const pins = `<svg class="q-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${gradients}${Object.entries(
  panel,
)
  .map(([id, svg]) => `<g id="sticker-${id}" stroke-linecap="round" stroke-linejoin="round">${svg}</g>`)
  .join("")}</defs></svg>`;
export const pin = (id) =>
  `<svg class="q-pin" aria-hidden="true" viewBox="0 0 64 64" focusable="false"><use href="#sticker-${id}"/></svg>`;
