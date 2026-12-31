// Original brass and enamel miniatures. All use a shared 200 × 170 stage.
// A single paint server lives in each active view. The shields in the album
// use the same drawings as the world they open.
const paints = {
  gold: ["fff8ac", "ffb835", "d35e27"],
  roof: ["ff8183", "ec2859", "87174b"],
  wood: ["ffe097", "e98746", "9b4550"],
  jade: ["82ffdc", "1ab49a", "126074"],
  blue: ["83e9ff", "4484de", "364799"],
  ink: ["52427b", "322456", "211738"],
  snow: ["ffffff", "fff1d4", "e09687"],
  pink: ["fff0b7", "ff88ac", "a82f78"],
  glass: ["a4ffff", "49dcd9", "1261a0"],
  light: ["fffed5", "ffe976", "ff9e34"],
  lilac: ["e9acff", "9863df", "552987"],
  leaf: ["fff177", "8fda45", "14846c"],
  cloud: ["fffefa", "ffe8cb", "c382bb"],
};
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const grad = Object.entries(paints)
  .map(
    ([k, [a, b, c]]) =>
      `<linearGradient id="lite-${k}" x1=".28" y1="0" x2=".57" y2="1"><stop stop-color="#${a}"/><stop offset=".5" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></linearGradient>`,
  )
  .join("");
export const enamel = `<svg class="lx-enamel" width="0" height="0" aria-hidden="true" focusable="false"><defs>${grad}<radialGradient id="lite-glow"><stop stop-color="#fffcb7"/><stop offset=".32" stop-color="#ffdf50" stop-opacity=".66"/><stop offset="1" stop-color="#ff9141" stop-opacity="0"/></radialGradient></defs></svg>`;
const paint = (k) => (k[0] === "#" || k === "none" ? k : `url(#lite-${k})`);
const edge = "#311e49";
const attr = (fill, w) => `fill="${paint(fill)}" stroke="${w ? edge : "none"}" stroke-width="${w}"`;
const path = (fill, d, w = 2.2, more = "") => `<path d="${d}" ${attr(fill, w)} ${more}/>`;
const box = (fill, x, y, w, h, r = 2, s = 2.2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${attr(fill, s)}/>`;
const round = (fill, x, y, rx, ry = rx, w = 2.2) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${attr(fill, w)}/>`;
const line = (color, d, w = 2, more = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" ${more}/>`;
const at = (x, y, k, art, angle = 0, cls = "") =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})" class="${cls}">${art}</g>`;
const mirror = (art) => `<g transform="translate(200 0) scale(-1 1)">${art}</g>`;
const pair = (art) => art + mirror(art);
const glint = (x, y, k = 1) => at(x, y, k, path("#fffdd0", "M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12", 0));
const windowAt = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    '<g class="dt-window">' +
      round("glow", 0, 0, 20, 20, 0) +
      "</g>" +
      box("ink", -9, -14, 18, 26, 8) +
      '<g class="dt-glass">' +
      box("light", -6, -11, 12, 20, 5, 0) +
      "</g>" +
      line("#803857", "M0-10V9M-6-1H6", 1.6),
  );
const paneRow = (x, y, n, dx = 24, k = 1) => rep(n, (i) => windowAt(x + i * dx, y, k));
const door = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    path("gold", "M-15 1V-23A15 15 0 0 1 15-23V1Z") +
      path("ink", "M-11 1V-21A11 11 0 0 1 11-21V1Z") +
      line("#ffcc61", "M0-30V0") +
      round("gold", -4, -13, 1.8, 1.8, 0) +
      round("gold", 4, -13, 1.8, 1.8, 0),
  );
const flag = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    line(edge, "M0 10V-21", 3.6) +
      line("#ffe096", "M0 10V-21", 1.5) +
      path("roof", "M0-20Q10-28 27-17L19-13L25-7Q14-13 0-8Z", 1.6) +
      round("gold", 0, -22, 2, 2, 1),
  );
const island = (soil = "leaf") =>
  path(
    "ink",
    "M6 138Q11 124 40 131Q77 111 115 127Q148 111 163 132Q207 128 193 146Q174 159 103 160Q5 161 6 138Z",
    1.6,
  ) +
  path(soil, "M4 135Q6 123 43 125Q74 108 107 119Q157 103 164 126Q195 123 196 137C194 158 11 161 4 135Z", 2) +
  line("#fff2bb", "M23 142Q42 149 89 149M156 144L169 141", 2.2);
const steam = rep(
  4,
  (i) =>
    `<g class="lx-steam" style="--i:${i}">${round("snow", 135 - i * 20, 44 - i * 7, 9 + i * 2, 8 + i * 1.5, 1.3)}</g>`,
);
const wheel = (x, y, r) =>
  at(
    x,
    y,
    r / 22,
    round("ink", 0, 0, 22) +
      round("gold", 0, 0, 18) +
      round("roof", 0, 0, 14) +
      rep(8, (i) => line("#ffcb61", "M0-14V0", 2, `transform="rotate(${i * 45})"`)) +
      round("gold", 0, 0, 7),
  );
function train() {
  return (
    line("#27143f", "M7 145L196 145", 8) +
    line("#ffc068", "M8 143H194", 2) +
    steam +
    box("roof", 16, 67, 67, 59, 6) +
    box("gold", 18, 68, 62, 37, 5) +
    paneRow(34, 88, 2, 28, 1) +
    box("roof", 10, 52, 77, 16, 7) +
    line("#fff7b9", "M17 56H76", 2) +
    box("ink", 94, 64, 16, 22, 6) +
    round("gold", 102, 63, 9, 6) +
    path("ink", "M138 86L136 63H131L126 50H156L152 63H147L146 86Z") +
    box("gold", 126, 49, 31, 7, 2) +
    box("roof", 75, 77, 92, 43, 14) +
    rep(3, (i) => box("gold", 85 + i * 32, 77, 8, 42, 3, 1.7)) +
    line("#ffedac", "M102 82H113M133 82H141", 2.6) +
    round("ink", 166, 98, 11, 22) +
    round("gold", 170, 98, 9, 15) +
    '<g class="dt-payoff">' +
    round("glow", 176, 97, 24, 23, 0) +
    round("light", 173, 97, 6, 10, 1.1) +
    path("#fff5a8aa", "M178 90L256 66V123L178 105Z", 0) +
    "</g>" +
    box("ink", 11, 112, 171, 13, 5) +
    box("gold", 19, 110, 156, 5) +
    path("roof", "M163 123H178L192 141H162Z") +
    line("#ffda66", "M171 125L177 138M178 126L185 138") +
    wheel(40, 123, 20) +
    wheel(89, 120, 25) +
    wheel(140, 127, 15) +
    line(edge, "M39 128L92 126L142 131", 7) +
    line("#ffd69e", "M39 128L92 126L142 131", 3) +
    glint(30, 58, 0.8) +
    glint(152, 78)
  );
}
function tower() {
  return (
    island() +
    pair(
      line(edge, "M77 139L87 64M87 64L123 139M77 96H124", 7) +
        line("#f2934a", "M77 139L87 64M87 64L123 139M77 96H124", 3),
    ) +
    box("wood", 53, 49, 94, 42, 6) +
    rep(6, (i) => line("#9d4351", `M${61 + i * 16} 51v38`, 1.8)) +
    box("gold", 47, 77, 106, 9) +
    path("roof", "M44 49Q100-12 156 49L154 55H46Z") +
    flag(99, 19, 0.72) +
    round("ink", 100, 59, 18) +
    round("light", 100, 59, 14) +
    line("#572645", "M100 49V59L93 65", 3)
  );
}
function beacon() {
  return (
    island("gold") +
    path("snow", "M68 140L84 52H118L133 140Z") +
    path("roof", "M74 103L78 81L123 69L127 91ZM69 135L72 116L127 102L131 123Z", 1.25) +
    box("ink", 74, 56, 54, 8) +
    box("gold", 81, 29, 40, 29, 2) +
    box("ink", 87, 32, 28, 23, 5) +
    line("#ba9bdd", "M91 44l6-7M91 50l10-11", 2.5) +
    path("roof", "M75 31L100 11L127 31Z") +
    round("gold", 100, 10, 5) +
    door(101, 141, 0.73) +
    windowAt(101, 87, 0.55) +
    '<g class="dt-payoff">' +
    box("light", 87, 32, 28, 23, 5) +
    `<g class="lx-beam">${path("#fff6a3", "M94 39L-22 10L-16 65L94 49", 0) + path("#fff4ae", "M110 39L220 4V70L110 49", 0)}</g>` +
    round("glow", 101, 44, 34, 34, 0) +
    glint(100, 42, 1.2) +
    "</g>" +
    path("wood", "M131 134V107H172V134Z") +
    path("roof", "M123 107L147 84L180 107Z") +
    windowAt(151, 122, 0.62)
  );
}
const sail =
  path("snow", "M96 13L91 105H22Q58 84 96 13Z") +
  path("roof", "M105 31Q149 53 167 103Q129 95 105 103Z") +
  line("#955052", "M97 123L99 23", 5) +
  flag(99, 24, 0.91);
function boat() {
  return (
    sail +
    path("blue", "M6 112Q109 128 194 109L161 142Q99 154 34 142Z") +
    path("roof", "M19 126Q105 140 180 122L161 142Q99 154 34 142Z") +
    line("#ffda59", "M23 120Q105 133 181 116", 4) +
    rep(3, (i) => round("gold", 65 + i * 30, 139, 4, 4, 1.6)) +
    line("#aef8ec", "M6 145Q32 154 48 151M156 150L199 137M148 158L183 152", 5) +
    glint(62, 88)
  );
}
const leaves = (x, y, k, c = "leaf") =>
  at(
    x,
    y,
    k,
    round("jade", 0, 7, 33, 23) +
      round(c, -13, -3, 24, 17) +
      round(c, 12, 0, 26, 20) +
      round(c, 1, -17, 23, 18) +
      line("#fffdbe", "M-24-15L-18-19M5-30Q13-29 16-23", 2.5),
  );
const cap = (x, y, k, c = "roof") =>
  at(
    x,
    y,
    k,
    path("snow", "M-12 29L-7-3H10L15 29Q0 38-12 29") +
      path(c, "M-35 3Q-31-38-6-39Q21-42 35 3Q37 21-35 9Z") +
      round("snow", -12, -24, 7, 6, 0) +
      round("light", 14, -8, 9, 6, 0) +
      round("snow", -24, 0, 5, 4, 0),
  );
function treehouse() {
  return (
    island() +
    path("wood", "M63 144Q80 127 80 96L45 53L81 68L96 36L113 71L147 49L121 91Q113 122 136 144Z") +
    leaves(54, 73, 1.2) +
    leaves(144, 64, 1.3, "jade") +
    leaves(92, 49, 1.3) +
    box("wood", 60, 72, 79, 47, 4) +
    path("roof", "M49 76L99 40L151 76Q142 85 131 75Q117 85 101 75Q87 85 72 75Q59 86 49 76") +
    door(99, 116, 0.87) +
    windowAt(74, 95, 0.68) +
    windowAt(125, 95, 0.68) +
    box("gold", 45, 113, 109, 7) +
    line(edge, "M86 121L81 147M103 121L99 147M85 130H102M84 139H101", 4) +
    line("#ffcd7d", "M86 121L81 147M103 121L99 147M85 130H102M84 139H101", 2) +
    cap(47, 130, 0.54) +
    cap(158, 133, 0.37, "lilac") +
    glint(144, 39)
  );
}
const fungi = () =>
  island() +
  cap(107, 89, 1.65) +
  cap(52, 112, 0.91, "lilac") +
  cap(161, 113, 0.87, "gold") +
  glint(82, 36) +
  glint(154, 89, 0.68);
function stall() {
  return (
    island("gold") +
    box("wood", 33, 71, 135, 68, 3) +
    box("ink", 40, 76, 120, 40) +
    rep(8, (i) =>
      path(i % 2 ? "snow" : "roof", `M${47 + i * 13} 40h13L${40 + i * 20} 79q-10 16-20 0Z`, 1.6),
    ) +
    box("gold", 42, 34, 116, 8, 4) +
    flag(100, 31, 0.81) +
    rep(9, (i) => round(["roof", "leaf", "gold"][i % 3], 48 + i * 13, 108 - (i % 2) * 5, 8, 8, 1.6)) +
    box("wood", 23, 111, 154, 30, 3) +
    rep(6, (i) => line("#873551", `M${33 + i * 26} 113v27`, 2)) +
    box("gold", 18, 111, 164, 7) +
    round("gold", 99, 121, 18) +
    path("roof", "M89 124L98 111L109 124L99 135Z", 1.9) +
    glint(88, 109) +
    glint(148, 47)
  );
}
function balloon() {
  return (
    line(edge, "M77 91L90 132M123 91L110 132", 4) +
    line("#ffa559", "M77 91L90 132M123 91L110 132", 2) +
    path("roof", "M100 4C38 4 31 65 84 105H116C169 65 162 4 100 4Z") +
    path("snow", "M100 4C67 4 69 71 92 105H108C133 68 133 4 100 4Z") +
    path("gold", "M50 55Q73 64 100 55Q125 64 150 55L148 66Q124 75 100 66Q73 75 52 66Z", 1.6) +
    box("gold", 80, 103, 40, 8) +
    box("wood", 83, 130, 34, 23, 5) +
    box("gold", 80, 127, 40, 8) +
    glint(78, 16)
  );
}
const palm = (x, y, k, angle) =>
  at(
    x,
    y,
    k,
    path("wood", "M-10 6Q13-44-9-86L3-89Q22-62 11 8Z") +
      line("#9e4741", "M0-63L11-65M3-47L15-49M3-31L15-33M0-15L13-16", 3) +
      rep(6, (i) =>
        at(
          0,
          -85,
          1,
          path(i % 2 ? "leaf" : "jade", "M0 0Q26-38 56-5Q42-8 30-3L23-10V-1Q11 5 0 0Z", 1.8),
          i * 60 + 10,
        ),
      ) +
      round("wood", -4, -80, 8) +
      round("wood", 7, -76, 7),
    angle,
  );
function lagoon() {
  return (
    island("gold") +
    palm(106, 125, 1, 18) +
    palm(65, 138, 0.65, -12) +
    path("snow", "M99 135L129 113L162 140Z") +
    path("roof", "M120 137L129 113L139 139Z") +
    flag(130, 110, 0.65) +
    line("#c9fdfa", "M9 151Q42 164 102 158M113 158L137 156M159 156L195 146", 4) +
    glint(47, 130)
  );
}
function windmill() {
  const sails = rep(4, (i) =>
    at(
      0,
      0,
      1,
      line(edge, "M0 0V-64", 5) +
        path("snow", "M1-27L18-23L26-53L1-63Z") +
        line("#c57761", "M3-39L18-34M3-51L22-45", 2),
      i * 90 + 18,
    ),
  );
  return (
    island() +
    path("wood", "M55 139L73 70H127L145 139Z") +
    path("roof", "M61 74L101 29L139 74Z") +
    door(101, 141, 0.82) +
    paneRow(77, 109, 2, 47, 0.67) +
    `<g transform="translate(100 71)"><g class="lx-spin">${sails}</g>${round("gold", 0, 0, 13) + round("ink", 0, 0, 6)}</g>` +
    glint(137, 141)
  );
}
function wheelHouse() {
  return (
    pair(line(edge, "M100 78L60 147", 10) + line("#fcb562", "M100 78L60 147", 5)) +
    box("gold", 48, 142, 105, 8) +
    `<g transform="translate(100 76)"><g class="lx-spin">${round("none", 0, 0, 58, 58, 6) + round("none", 0, 0, 48, 48, 3) + rep(10, (i) => at(0, 0, 1, line("#ffce70", "M0 0V58", 2.7) + round(["jade", "gold", "roof", "blue"][i % 4], 0, 59, 10), i * 36))}</g>${round("gold", 0, 0, 14) + round("roof", 0, 0, 7)}</g>`
  );
}

function chalet() {
  return (
    island("snow") +
    path("wood", "M50 123V77L95 43L146 81V139H50Z") +
    box("roof", 121, 36, 19, 36, 2) +
    path("ink", "M27 87L96 23L163 85L151 96L96 49L36 98Z") +
    path(
      "snow",
      "M22 89Q19 81 32 78L91 19Q96 14 103 21L165 80Q176 100 155 91L134 72Q126 80 120 62L97 41L61 74Q45 96 42 86Q31 103 22 89Z",
    ) +
    round("gold", 96, 72, 13) +
    round("glass", 96, 72, 8) +
    door(96, 140, 0.98) +
    paneRow(66, 108, 2, 60, 0.79) +
    pair(at(39, 116, 0.92, spruce("snow"))) +
    glint(115, 38) +
    glint(38, 99, 0.77)
  );
}
function spruce(fill = "jade") {
  return (
    box("wood", -4, 0, 8, 29, 1, 1.7) +
    path("jade", "M0-53L-20-21H-13L-26 1H-18L-33 20Q0 31 33 20L17 1H26L13-21H21Z") +
    path(fill, "M0-57L-21-27L-14-26L-27-3L-19-1L-31 12Q-16 18-7 9Q0 16 14 6L27 9L17-5H24L10-26H19Z", 1.3)
  );
}
function lift() {
  return (
    line(edge, "M4 57L197 10", 6) +
    line("#ffb966", "M4 55L197 8") +
    line(edge, "M102 36L85 67L103 86", 7) +
    line("#cc924e", "M102 36L85 67L103 86", 3) +
    round("gold", 102, 33, 7) +
    box("roof", 42, 72, 119, 78, 28) +
    box("ink", 41, 85, 120, 38, 8) +
    rep(4, (i) => box("glass", 48 + 27 * i, 90, 23, 28, 6, 1.5)) +
    line("#ffcc6d", "M52 133H150", 4) +
    box("gold", 77, 68, 52, 9) +
    glint(70, 91)
  );
}
function stage() {
  return (
    island("pink") +
    box("ink", 26, 66, 148, 74, 4) +
    box("jade", 44, 80, 112, 60, 3, 0) +
    round("light", 106, 97, 14, 14, 0) +
    path("leaf", "M47 140V120Q62 91 84 121Q88 103 114 119Q132 94 151 115V140Z", 0) +
    line("#fdefae", "M91 139Q126 129 95 124Q93 120 108 117", 5) +
    '<g class="dt-drape">' +
    box("roof", 41, 68, 118, 72, 3, 0) +
    rep(6, (i) => line("#ab1f54", "M" + (57 + i * 17) + " 79v56", 6)) +
    line("#ffb05d", "M42 136H157", 4) +
    "</g>" +
    path("roof", "M21 68Q100-25 179 68Z") +
    pair(
      path("roof", "M39 73H98Q101 102 55 111L72 141H37Z") +
        line("#ff9e7f", "M48 86L52 104M70 86L57 105M53 119L62 139", 3) +
        box("gold", 41, 107, 17, 8) +
        box("gold", 23, 60, 14, 80) +
        box("gold", 19, 134, 23, 8),
    ) +
    box("gold", 15, 49, 170, 28, 9) +
    rep(11, (i) => round("light", 25 + i * 15, 62, 4, 4, 1)) +
    round("roof", 100, 48, 24) +
    goldStar(100, 47, 1) +
    box("wood", 10, 141, 180, 9) +
    glint(133, 55) +
    glint(58, 116)
  );
}
const goldStar = (x, y, k = 1) =>
  at(x, y, k, path("light", "M0-20L6-7L21-5L10 5L13 20L0 12L-13 20L-10 5L-21-5L-6-7Z", 1.7));
const curvedRoof =
  path("roof", "M-71-11Q-33-5 0-36Q31-8 71-11L64 1Q13-5 0 3Q-11-5-64 2Z") +
  line("#ffc664", "M-62-4Q-40 0 0-15Q38-2 63-5", 2);
function pagoda() {
  return (
    island("pink") +
    rep(3, (j) =>
      at(
        100,
        140 - 34 * j,
        1 - j * 0.17,
        box("wood", -43, -36, 86, 36) +
          paneRow(-29, -19, 3, 29, 0.85) +
          box("roof", -52, -36, 11, 40) +
          box("roof", 41, -36, 11, 40) +
          at(0, -34, 1, curvedRoof) +
          box("gold", -58, -2, 116, 7),
      ),
    ) +
    flag(100, 23, 0.59) +
    glint(56, 65) +
    glint(135, 111, 0.72)
  );
}
function bridge() {
  return (
    path("roof", "M6 121Q100 40 194 121L194 154Q100 55 6 154Z") +
    rep(7, (i) =>
      at(
        17 + i * 27,
        109 - Math.sin((i * Math.PI) / 6) * 35,
        1,
        box("roof", -4, -19, 8, 32) + round("gold", 0, -22, 5),
      ),
    ) +
    line(edge, "M11 98Q99 22 188 98", 9) +
    line("#ffbc49", "M11 98Q99 22 188 98", 4) +
    line("#90f0fe", "M6 160L61 154M152 155L192 162M82 143L116 142", 4)
  );
}
function dome() {
  return (
    island("lilac") +
    box("blue", 38, 83, 126, 55, 5) +
    path("blue", "M38 85A62 62 0 0 1 162 85Z") +
    path("ink", "M81 84Q78 40 110 24L126 29Q98 44 105 84Z") +
    box("gold", 28, 80, 144, 10) +
    at(
      104,
      64,
      1,
      box("ink", -19, -12, 104, 24, 4) +
        box("blue", 10, -15, 76, 30, 3) +
        box("gold", 74, -20, 18, 40, 5) +
        round("glass", 92, 0, 7, 17) +
        '<g class="dt-payoff">' +
        round("glow", 99, 0, 38, 38, 0) +
        glint(95, 0, 1.8) +
        "</g>" +
        box("gold", 17, -18, 7, 36),
      -31,
    ) +
    paneRow(56, 112, 4, 29, 0.84) +
    box("gold", 30, 136, 142, 9) +
    glint(185, 18) +
    glint(73, 57)
  );
}
function dish() {
  return (
    island("lilac") +
    path("blue", "M64 141L100 69L137 140Z") +
    windowAt(100, 124, 0.7) +
    at(
      97,
      69,
      1,
      path("lilac", "M-75-18A76 55 0 0 0 75-18Z") +
        round("snow", 0, -18, 75, 13) +
        line(edge, "M-51-18L0-60L51-18M0-19V-60", 3) +
        round("gold", 0, -60, 7),
      -27,
    ) +
    glint(64, 22)
  );
}
function airship() {
  return (
    path("roof", "M45 66L16 41H2L17 81L2 122H22L56 94Z") +
    line(edge, "M75 99L91 132H119L138 104", 4) +
    box("wood", 71, 120, 70, 24, 7) +
    paneRow(85, 133, 3, 19, 0.56) +
    round("gold", 107, 73, 86, 46) +
    path("roof", "M21 73C24 35 179 35 193 73Q180 95 93 105Q25 99 21 73Z", 2) +
    path("snow", "M22 71C75 56 161 59 192 70C156 75 35 78 22 71Z", 1.2) +
    round("blue", 115, 72, 22) +
    goldStar(115, 71, 0.8) +
    flag(86, 32, 0.8) +
    glint(66, 45) +
    glint(162, 82, 0.76)
  );
}
function castle() {
  const tower =
    box("wood", -18, -4, 36, 70) +
    path("roof", "M-25 0L0-43L25 0Z") +
    box("gold", -23, -3, 46, 8) +
    windowAt(0, 21, 0.86) +
    flag(0, -43, 0.65);
  return (
    island("gold") +
    pair(at(46, 80, 0.89, tower)) +
    at(100, 60, 1, tower) +
    box("wood", 46, 96, 109, 45) +
    box("gold", 45, 89, 110, 11) +
    door(100, 141, 1.04) +
    pair(at(52, 110, 0.5, tower) + windowAt(74, 118, 0.67)) +
    goldStar(100, 76, 0.7) +
    glint(53, 43) +
    glint(128, 105)
  );
}

// Episode II. The letter, the pearl and the projector recur in
// the foreground, then in miniature along each path.
function envelope(x, y, k, tilt = 0) {
  return at(
    x,
    y,
    k,
    box("snow", -30, -19, 60, 40, 4) +
      line("#bf685e", "M-26 16L-6-1M26 16L6-1", 2.4) +
      path("cloud", "M-28-17L-3 4Q0 7 3 4L28-17Z", 1.5) +
      round("roof", 0, 5, 6, 6, 1.6) +
      goldStar(0, 5, 0.19),
    tilt,
  );
}
function post() {
  const wing =
    path("snow", "M64 73Q24 73 4 50Q3 75 29 78L13 78Q11 93 37 95H25Q35 111 63 106Z") +
    line("#cf7e65", "M22 68Q37 81 53 80M27 88L49 93", 2.7);
  return (
    island("cloud") +
    pair(wing) +
    box("roof", 45, 54, 110, 86, 22) +
    box("gold", 42, 109, 116, 13, 5) +
    box("wood", 43, 122, 114, 19, 5) +
    box("blue", 50, 45, 100, 68, 14) +
    path("roof", "M37 64Q46 25 100 22Q156 25 163 64L156 69H44Z") +
    box("gold", 35, 57, 130, 11, 4) +
    door(100, 140, 0.89) +
    pair(windowAt(66, 89, 0.89)) +
    at(100, 80, 0.86, box("ink", -19, -5, 38, 10, 5)) +
    flag(100, 25, 0.82) +
    envelope(100, 50, 1.02, -5) +
    glint(51, 64) +
    glint(138, 38, 0.84)
  );
}
function glider() {
  return (
    at(
      98,
      79,
      1.04,
      line("#fff2c5", "M-89-4L-41 1M-80 17L-35 13M-88 34L-61 28", 3) +
        path("snow", "M-81-30L87-28L-11 52L-20 15Z") +
        path("blue", "M-20 15L87-28L-35 45Z") +
        path("glass", "M-35 45L-8 22L-20 15Z") +
        line("#d95a65", "M-56-21L49-24M-3 20L43-5", 3) +
        goldStar(-29, -7, 0.48),
      -12,
    ) +
    glint(160, 115) +
    glint(40, 45, 0.7)
  );
}
function shell() {
  const fin =
    path("pink", "M102 115Q40 129 19 86C4 64 14 45 37 52Q29 21 65 30Q74 3 102 22Z") +
    line("#ffdace", "M35 50Q51 76 92 103M65 29Q72 61 96 102M25 75Q46 94 87 110", 4);
  return (
    island("glass") +
    pair(fin) +
    path("lilac", "M80 109Q62 30 100 16Q138 30 120 109Z") +
    round("ink", 100, 118, 79, 22) +
    round("pink", 100, 122, 75, 16) +
    round("glow", 100, 84, 70, 69, 0) +
    round("snow", 100, 88, 35) +
    round("#fff", 88, 75, 10, 8, 0) +
    goldStar(107, 93, 0.7) +
    path(
      "pink",
      "M20 111Q100 139 180 111Q182 134 155 136Q146 150 126 141Q100 156 74 141Q54 150 45 136Q18 134 20 111Z",
    ) +
    line("#fff6cd", "M34 122Q100 141 166 122", 3) +
    glint(73, 68, 1.3) +
    glint(135, 95, 0.75) +
    glint(147, 45, 0.75)
  );
}
function sub() {
  return (
    line(edge, "M89 60V36Q89 24 99 24H121", 14) +
    line("#ffcb54", "M89 60V36Q89 24 99 24H121", 8) +
    box("blue", 115, 15, 12, 19, 2) +
    path("roof", "M56 78L13 58L24 87L12 115L55 101Z") +
    box("roof", 66, 48, 68, 30, 16) +
    round("gold", 108, 91, 66, 40) +
    path("wood", "M44 100Q108 119 172 100C167 136 55 147 44 100Z") +
    box("gold", 61, 121, 91, 13, 6) +
    rep(
      3,
      (j) =>
        round("ink", 74 + j * 33, 86, 14) +
        round("glass", 74 + j * 33, 86, 10) +
        round("#ffffef", 71 + j * 33, 82, 3, 3, 0),
    ) +
    round("light", 171, 93, 9) +
    splash(105, 130, 1.4) +
    rep(3, (j) => round("glass", 25 + (j % 2) * 14, 45 - 14 * j, 6 - j, 6 - j, 1.7))
  );
}
function reel(x, y, k) {
  return at(
    x,
    y,
    k,
    round("ink", 0, 0, 30) +
      round("lilac", 0, 0, 26) +
      rep(5, (j) => at(0, 0, 1, round("ink", 0, -16, 6.3, 6.3, 1.2), 72 * j)) +
      round("gold", 0, 0, 5.5) +
      glint(-15, -16, 0.6),
  );
}
function cinema() {
  const facade =
    box("roof", 31, 53, 138, 89, 6) +
    pair(
      box("roof", 19, 49, 28, 90, 8) +
        box("gold", 15, 53, 34, 9, 4) +
        box("gold", 15, 128, 35, 10, 3) +
        windowAt(32, 108, 0.82) +
        round("gold", 32, 46, 10),
    );
  return (
    island("lilac") +
    facade +
    box("ink", 57, 49, 86, 91, 4) +
    pair(door(81, 138, 1.1)) +
    path("lilac", "M54 65L61 27H139L146 65Z") +
    box("gold", 70, 19, 60, 44, 4) +
    box("ink", 79, 10, 42, 47, 5) +
    goldStar(100, 31, 0.78) +
    box("gold", 6, 56, 188, 35, 8) +
    box("roof", 12, 62, 176, 22, 6) +
    rep(12, (j) => round("light", 22 + j * 14.2, 73, 4.5, 4.5, 1.2)) +
    reel(100, 68, 0.88) +
    pair(glint(47, 56, 0.84) + glint(31, 98, 0.75))
  );
}
function camera() {
  return (
    line(edge, "M100 85L65 150M100 85L135 150M100 97V143", 9) +
    line("#ffb84f", "M100 85L65 150M100 85L135 150M100 97V143", 4) +
    box("gold", 47, 52, 89, 59, 9) +
    path("roof", "M130 76L174 54V109L130 92Z") +
    box("blue", 169, 51, 11, 61, 4) +
    reel(73, 42, 1.04) +
    reel(127, 44, 0.88) +
    box("ink", 60, 80, 59, 19, 5) +
    round("roof", 72, 89, 6) +
    line("#ffdc62", "M84 89H110", 3) +
    glint(146, 28)
  );
}
const makers = {
  postoffice: post,
  glider,
  shell,
  sub,
  cinema,
  camera,
  train,
  tower,
  beacon,
  boat,
  treehouse,
  fungi,
  stall,
  balloon,
  island: lagoon,
  windmill,
  wheel: wheelHouse,
  chalet,
  lift,
  stage,
  bridge,
  pagoda,
  dome,
  dish,
  airship,
  castle,
};
// Small, distinct landmarks off the path. Props live in a 130 × 104
// landscape frame, using the same hand-drawn enamel pieces as the main set.
// They are purely scenery, never clickable or a source of puzzle answers.
const pool = (fill) =>
  round("ink", 0, 26, 57, 14, 1.4) +
  round(fill, 0, 21, 58, 14, 1.9) +
  line("#fff8ba", "M-47 25Q-20 35 17 30M31 29L42 26", 2);
const lamp = (x, y, k = 0.8) =>
  at(
    x,
    y,
    k,
    line(edge, "M0 7V31", 6) +
      line("#ffc681", "M0 8V29", 2) +
      round("glow", 0, 1, 30, 27, 0) +
      box("gold", -11, -9, 22, 23, 6) +
      box("light", -7, -7, 14, 18, 5, 0) +
      path("ink", "M-14-8Q-12-17 0-19Q12-17 14-8Z") +
      glint(1, 3, 0.78),
    0,
    "dt-lamplit",
  );
const reeds = (x, y, k = 1) =>
  at(x, y, k, path("jade", "M-2 0Q-8-5-18-10Q-9-13-5-7Q-6-20 0-23Q3-17 2-10Q5-18 15-13Q5-10 4 0Z", 1.6));
const icePine = (x, y, k = 1, snow = false) =>
  at(
    x,
    y,
    k,
    box("wood", -4, -15, 8, 15) +
      rep(3, (i) => {
        const r = 21 - i * 4,
          m = -10 - i * 13;
        const pine =
          "M-" +
          r +
          " " +
          m +
          "Q-10 " +
          (m - 10) +
          " 0 " +
          (m - 28) +
          "Q11 " +
          (m - 8) +
          " " +
          r +
          " " +
          m +
          "Q0 " +
          (m + 7) +
          " -" +
          r +
          " " +
          m +
          "Z";
        return (
          path(i === 2 ? "leaf" : "jade", pine, 1.7) +
          (snow
            ? path(
                "snow",
                "M-" +
                  (r - 2) +
                  " " +
                  m +
                  "q6-7 " +
                  (r - 2) +
                  " -" +
                  (19 - i) +
                  "q5 9 " +
                  (r - 2) +
                  " " +
                  (19 - i) +
                  "q-6 4 -" +
                  (r - 2) +
                  " -2q-6 5 -" +
                  (r - 2) +
                  " 2Z",
                0.6,
              )
            : "")
        );
      }),
  );
const splash = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    line("#fff1bd", "M-53 18Q-44 16-29 19M-34 28Q-10 31 12 28M26 21Q34 23 48 20", 2.7) +
      line("#bbffff", "M-56 11Q-30 7-11 10M18 11Q26 8 39 9", 2),
  );
const chalice = (color, k = 1) =>
  at(
    0,
    0,
    k,
    round(color, 0, 1, 15, 18, 1.9) +
      round("glow", 0, 1, 18, 18, 0) +
      line("#fff5bc", "M-6-12C-11-5-11 4-6 13M6-12C11-5 11 5 6 13", 1.4) +
      box("ink", -8, -19, 16, 6, 1, 1.3) +
      box("gold", -8, 15, 16, 5, 2, 1.2) +
      line("#e75b49", "M0 20v8", 3),
  );
function bunting(fair) {
  const rope = "M-55-34Q-9 4 55-34";
  return (
    line("#411d47", rope, 3.5) +
    line("#feb15d", rope, 1.6) +
    rep(5, (k) => {
      const x = (k - 2) * 20,
        y = -14 - (k - 2) ** 2 * 2.8;
      return at(
        x,
        y,
        0.9,
        fair
          ? chalice(["roof", "gold", "pink"][k % 3], 0.61)
          : path(["roof", "blue", "gold", "jade"][k % 4], "M-9 0H8L3 21Z", 1.6),
        fair ? 0 : (2 - k) * 9,
      );
    })
  );
}
const cargo = (x, y, k, color, tilt = 0) =>
  at(
    x,
    y,
    k,
    box(color, -18, -24, 36, 28, 4) +
      box(color, -20, -28, 40, 10, 3) +
      box("gold", -4, -27, 8, 31, 2, 1.3) +
      path("gold", "M-1-27C-30-28-12-52 0-29C7-51 27-30 1-27Z", 1.9) +
      line("#fffcc8", "M-1-23V-12", 2),
    tilt,
  );
const buoy = (sea) =>
  splash(0, 3, 1.05) +
  path("ink", "M-31 12Q-31 33 23 21L32 10Z", 2) +
  round(sea ? "roof" : "gold", 0, 10, 32, 9) +
  round("snow", 0, 9, 28, 6, 1) +
  path(sea ? "roof" : "blue", "M-16 10L-9-23H9L15 10Q0 17-16 10Z") +
  path("snow", "M-14 2L-12-9L12-9L14 2Q0 8-14 2Z", 1) +
  box("ink", -12, -25, 24, 6, 2) +
  round("light", 0, -31, 8, 8) +
  round("glow", 0, -30, 17, 17, 0) +
  glint(1, -32, 0.6);
const pinwheel = (x, y, k) =>
  at(
    x,
    y,
    k,
    box("wood", -4, -48, 8, 51, 2) +
      '<g transform="translate(0,-42)"><g class="lx-spin">' +
      rep(4, (n) => at(0, 0, 1, path(n % 2 ? "snow" : "roof", "M0 0L-8-25Q1-32 11-33L8-6Z", 1.7), n * 90)) +
      round("gold", 0, 0, 7) +
      "</g></g>",
  );
const stone = (x, y, k) =>
  at(x, y, k, path("lilac", "M-14 0L-7-13L5-16L15-2Q11 5-14 0Z", 1.6) + line("#fff4c9", "M-6-11L4-14", 1.9));
const plant = (x, y, k, fill) =>
  at(
    x,
    y,
    k,
    round("jade", 0, 5, 26, 9, 1.2) +
      rep(5, (i) => at(0, 0, 1, round(fill, 0, -6, 5, 10, 1.1), i * 72)) +
      round("gold", 0, 0, 4, 4, 1) +
      glint(6, -9, 0.52),
  );
const triptych = [
  // A switchman's post and two lost parcels.
  () =>
    pool("blue") +
    line(edge, "M-23 21V-34M-44-29L-4-10M-44-10L-4-29", 9) +
    line("#ffdc80", "M-23 21V-34", 3.5) +
    line("#fff1cf", "M-44-29L-4-10M-44-10L-4-29", 5) +
    round("roof", -23, -19, 7, 7) +
    lamp(-23, -34, 0.55) +
    cargo(20, 19, 1.08, "wood", 5) +
    cargo(0, 24, 0.65, "roof", -7),
  () => buoy(true),
  () =>
    pool("leaf") +
    icePine(-14, 12, 0.98) +
    icePine(28, 18, 0.73) +
    at(-30, 15, 0.5, cap(0, 0, 1, "roof")) +
    lamp(7, 2, 0.62) +
    reeds(16, 25, 0.6),
  () =>
    pool("wood") +
    box("ink", -42, 3, 80, 22, 4) +
    rep(7, (k) => round(["roof", "leaf", "gold"][k % 3], -33 + k * 11, 6 - (k % 2) * 7, 9, 10, 1.4)) +
    box("wood", -44, 7, 88, 13, 4) +
    line("#ffddb1", "M-36 11H35", 2) +
    bunting(false),
  () =>
    splash(0, 8) +
    pool("gold") +
    at(-17, 24, 0.5, palm(0, 0, 1, -10)) +
    stone(34, 21, 1.13) +
    reeds(16, 22, 1) +
    line("#a74951", "M-5 16L8 21M-4 21L5 15", 3),
  () =>
    pool("leaf") + pinwheel(-16, 20, 0.86) + pinwheel(19, 16, 0.58) + reeds(7, 22, 0.7) + stone(40, 20, 0.66),
  () =>
    pool("snow") +
    icePine(-21, 21, 1.13, true) +
    icePine(12, 17, 0.72, true) +
    stone(29, 18, 0.79) +
    lamp(30, -5, 0.73),
  () =>
    pool("lilac") +
    box("ink", -43, 4, 86, 14, 5) +
    rep(4, (k) => box("roof", -42 + k * 21, 0, 20, 21, 5, 1.3)) +
    rep(3, (k) => box("roof", -34 + k * 23, 12, 23, 16, 6, 1.4)) +
    bunting(false) +
    goldStar(-2, -20, 0.76),
  () =>
    splash(0, 6) +
    plant(-22, 9, 1.05, "pink") +
    plant(17, -4, 0.88, "snow") +
    plant(34, 17, 0.6, "pink") +
    reeds(-44, 11, 0.9),
  () =>
    at(
      0,
      -2,
      1,
      round("lilac", 0, 0, 26) +
        path("pink", "M-25-5Q-11 3 25-3L24 9Q-6 18-24 8Z", 0) +
        line("#ffc465", "M-26-5C-116 19 115 19 27-5", 6) +
        glint(-35, -25, 1) +
        glint(34, 22, 0.83) +
        glint(42, -18, 0.48),
      -20,
    ),
  () =>
    path("cloud", "M-47 25C-66 22-59 4-36 6Q-31-10-10 2C11-14 26-13 31 4C61-4 62 22 43 24Q5 30-47 25Z", 1.7) +
    cargo(-8, 9, 1.05, "roof", -6) +
    cargo(14, 13, 0.64, "blue", 8) +
    glint(-36, 6, 0.7),
  () => pool("gold") + bunting(true) + cargo(-12, 26, 0.79, "blue", -10) + cargo(15, 23, 0.67, "roof", 6),
  () => pool("cloud") + envelope(-17, 4, 1.12, -12) + envelope(17, 12, 0.87, 13) + glint(30, -18, 0.9),
  () => splash(0, 9) + at(-52, -49, 0.51, shell()),
  () => pool("roof") + reel(-14, -1, 0.99) + reel(19, 13, 0.65) + glint(15, -17),
];

const minor = [
  () => lamp(-15, -13, 1.2) + cargo(13, 21, 0.75, "roof"),
  () =>
    splash(0, 6, 1) +
    at(
      3,
      5,
      1,
      path("gold", "M-41-14L-16-5Q3-32 35 0Q11 31-15 4L-41 16Q-34 0-41-14Z") +
        round("ink", 17, -3, 3, 3, 0) +
        line("#fff6b0", "M-6-7q8-7 14-4", 3),
      -11,
    ),
  () => reeds(19, 22, 0.86) + cap(-15, 1, 0.78, "roof") + cap(18, 13, 0.44, "lilac"),
  () => lamp(0, -5, 1.15) + reeds(21, 21, 0.92) + cargo(-18, 20, 0.72, "jade"),
  () =>
    splash(1, 7) +
    at(
      -6,
      -1,
      1.2,
      path("pink", "M-7-6L1-27L9-6L31-6L13 8L18 28L0 16L-19 27L-13 6L-31-7Z") +
        round("#ffe4a2", 1, -1, 5, 5, 0),
      24,
    ),
  () => reeds(12, 27, 1) + stone(-30, 15, 0.85) + lamp(-9, -8, 1.1),
  () => icePine(-9, 23, 1.1, true) + stone(16, 21, 0.74),
  () => goldStar(4, 4, 1.34) + glint(-25, -21, 0.75) + glint(32, -1, 0.82),
  () => plant(-5, 4, 1.27, "pink") + plant(24, 20, 0.72, "gold"),
  () =>
    line("#fff3bc", "M-36 12L-13-24L6 4L39-17", 2) +
    glint(-36, 12, 1.2) +
    glint(-13, -24, 0.86) +
    glint(6, 4, 1.7) +
    glint(39, -17, 0.9),
  () => cargo(-10, 14, 1.1, "blue", -10) + glint(26, 1, 1.1),
  () => chalice("roof", 1.35) + glint(-25, -14, 0.7) + glint(26, 12, 0.97),
  () => at(-51, -45, 0.52, glider()),
  () => at(-58, -43, 0.58, sub()),
  () => at(-51, -42, 0.52, camera()),
];
const library = new Map();
export function vignette(world, index) {
  const key = "habitat-" + world + "-" + index;
  if (!library.has(key)) {
    const kind =
      index === 0
        ? triptych[world]()
        : index === 1
          ? minor[world]()
          : world === 1 || world === 4 || world === 13
            ? splash(-6, 0) + glint(7, 6, 1.1) + glint(-22, -7, 0.65) + glint(19, -20, 0.63)
            : world === 9 || world === 10 || world === 12 || world === 14
              ? glint(-21, 4, 1.5) + glint(5, -17, 0.9) + glint(28, 12, 0.74)
              : world === 2 || world === 6
                ? icePine(0, 20, 0.9, world === 6) + stone(-18, 23, 0.62)
                : world === 8
                  ? plant(0, 0, 1.25, "snow")
                  : lamp(0, -8, 1.25) + glint(-27, 2, 0.8) + glint(22, -18, 0.57);
    library.set(
      key,
      '<svg viewBox="-65 -52 130 104" aria-hidden="true" focusable="false"><g stroke-linecap="round" stroke-linejoin="round">' +
        kind +
        "</g></svg>",
    );
  }
  return library.get(key);
}
export function landmark(name) {
  if (!library.has(name))
    library.set(
      name,
      `<svg viewBox="0 0 200 170" class="lx-toy lx-${name}" aria-hidden="true" focusable="false"><g stroke-linejoin="round" stroke-linecap="round">${makers[name]()}</g></svg>`,
    );
  return library.get(name);
}
export function lantern(on = true) {
  const body = on ? "light" : "#7b7398",
    caseColor = on ? "gold" : "#494462";
  const art =
    (on ? round("glow", 22, 27, 24, 24, 0) : "") +
    round("none", 22, 9, 6, 6, 2) +
    box(body, 10, 15, 24, 23, 6) +
    path(caseColor, "M6 17Q9 9 18 9V6H26V9Q36 10 38 17Z") +
    box(caseColor, 7, 36, 30, 6, 2) +
    (on
      ? path("#ff9141", "M22 35Q13 34 19 23Q21 26 23 19Q33 34 22 35Z", 0) +
        glint(23, 30, 0.43) +
        glint(35, 14, 0.6)
      : line("#b1a6c8", "M18 26H26", 3));
  return `<svg class="lx-light" viewBox="0 0 44 45" aria-hidden="true" focusable="false"><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
}
