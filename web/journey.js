// Every view uses the same rails. The passing silhouettes move on two
// depth planes only during a station change. Nothing here gates input.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const terrain = `<path fill="#523c75" d="M-15 237L136 103L226 170L332 92L532 223L736 147L921 215L1026 113L1064 142L1138 84L1273 191L1385 127L1454 206V364H-15Z"/>
<path fill="#feceb4" opacity=".78" d="M72 159L136 103L190 145L148 129L132 143L120 130M260 147L332 92L416 147L366 131L349 146L318 120L296 139M1086 125L1138 84L1223 151L1157 118L1142 129L1119 115M1331 158L1385 127L1439 189L1388 153L1376 166L1369 145"/>
<path fill="#303061" d="M-15 196L44 132L153 220L300 169L451 227L810 214L1000 161L1122 228L1346 161L1455 195V340H-15Z"/>
<path fill="#292347" d="M0 218Q190 189 410 240L947 216L1311 184L1440 222V340H0Z"/>`;
function pines(seed) {
  return `<g class="pines" fill="#151a38">${repeat(58, (i) => {
    const x = ((i * 83 + seed) % 1510) - 32;
    const y = 232 + Math.round(36 * Math.sin(x / 100));
    const h = 0.4 + ((x * 71 + seed) % 57) / 100;
    return `<path transform="translate(${x} ${y})scale(${h})" d="M-30 76L-14 42L-24 48L-9 15L-18 20L0 -32L18 20L9 15L24 48L14 42L30 76H9V163H-9V76Z"/>`;
  })}</g>`;
}
const bridge = `<path d="M0 245Q130 241 211 117Q524 334 963 208Q1139 170 1240 90Q1341 222 1440 222M0 288H1440" stroke="#161630" fill="none" stroke-width="6"/>
${repeat(2, (i) => `<g transform="translate(${i ? 1240 : 211} ${i ? 82 : 109})"><path d="M-18 252V8L0 -20L18 8V252Z" fill="#12162d"/><path d="M-8 161V27H8V161M-27 14H27" stroke="#e99562" fill="none" stroke-width="5"/><circle cy="-19" r="6" fill="#ffdb6c" stroke="#f47c43" stroke-width="3"/></g>`)}
${repeat(15, (i) => `<path stroke="#181634" stroke-width="3" d="M${264 + i * 66} ${Math.round(151 + 104 * Math.sin((i + 0.2) * 0.213))}V290"/>`)}`;
const cityLights = `<g class="travel-lights">${repeat(18, (i) => `<g transform="translate(${(i * 331) % 1440} ${249 + Math.round(27 * Math.cos(i * 2))})"><circle r="11" fill="#fe763c" opacity=".14"/><circle r="4" fill="#ffca63"/></g>`)}</g>`;
const radio = `<g transform="translate(166 105) scale(.83)" fill="none" stroke-linejoin="round">
 <path d="M-63 239L0 15L63 239M-56 229L41 161L-22 102L13 64M56 229L-41 161L22 102L-13 64" stroke="#161333" stroke-width="8"/><path d="M0 11V239M-37 129H37M-18 70H18" stroke="#fcab71" stroke-width="3"/>
 <circle cy="15" r="7" stroke="#ff6060" stroke-width="5" fill="#fff3a9"/>
 <path d="M-25 -3Q-38 15 -25 33M25 -3Q38 15 25 33M-41 -12Q-60 15 -41 42M41 -12Q60 15 41 42" opacity=".77" stroke="#ffd99c" stroke-linecap="round" stroke-width="3"/>
</g>`;
const scope = `<g transform="translate(130 166)" fill="#231d49">
 <path d="M0 137V28A61 61 0 0 1 122 28V137Z" stroke="#a87086" stroke-width="3"/>
 <path d="M7 130V41H115V130M-12 24H135M-12 31H135" fill="#171d35" stroke="#efac79" stroke-width="4"/>
 <g transform="rotate(-32 66 11)"><path d="M55 -2H176V26H55Z" fill="#392352" stroke="#c68585" stroke-width="5"/><path d="M119 -10H181V34H119Z" fill="#32295d" stroke="#f7bd79" stroke-width="5"/><path d="M179 -9V33" stroke="#fffbb7" stroke-width="7"/></g>
 <path d="M22 80V57H31V80M55 80V57H64V80M88 80V57H97V80" fill="#ffc977"/>
</g>`;
const aurora = `<defs><linearGradient id="northern" x2="0" y2="1"><stop stop-color="#42ffdf" stop-opacity="0"/><stop offset="1" stop-color="#6dfec7" stop-opacity=".58"/></linearGradient></defs>
 <path class="northern" fill="url(#northern)" d="M-20 -28L1440 -28V127Q1352 157 1227 169Q938 112 782 166Q563 206 302 114Q98 71 -20 187Z"/>`;
const skyTrain = `<g transform="translate(119 138) rotate(-14)" fill="#231d3b" stroke="#ffca91" stroke-width="2">
 <path d="M0 56Q37 64 73 56L42 74H21Z" fill="#d44662"/>
 <path d="M-55 44L-34 26V1H85Q125 10 129 34Q101 58 14 46Z" fill="#a63a60"/><path d="M13 3L49 -19L78 -15L63 1M9 48L48 69L80 69L65 46" fill="#d75962"/>
 <path d="M-28 13H86L105 32H-32Z" fill="#1a2643"/>${repeat(7, (i) => `<circle r="3.1" cx="${i * 17 - 15}" cy="23" fill="#ffce71"/>`)}
 <path d="M-28 39H95" stroke-width="4"/>
 </g>`;
function clock() {
  return `<g class="zero-clock" transform="translate(1220 161)" fill="#281f46" stroke="#fbb569"><circle r="96" stroke-width="5"/>
 <circle r="85" stroke-width="2" fill="#3f2e5c"/>
 ${repeat(12, (i) => `<g transform="rotate(${i * 30})"><path stroke="#ffd27a" stroke-width="5" d="M0 -81V-68"/><circle r="2" cy="-61" fill="#f5a767"/></g>`)}
 <g stroke="#ffebae" stroke-linecap="round"><path class="minute-hand" d="M0 0V-59" stroke-width="7" transform="rotate(-6)"/><path class="hour-hand" d="M0 0V-39" stroke-width="10" transform="rotate(-1)"/></g><circle r="8" fill="#ef3769" stroke-width="3"/></g>`;
}
function meteors(seed) {
  return `<g class="meteors" stroke-linecap="round">${repeat(5, (i) => {
    const x = ((i * 137 + 113 + seed * 9) % 1470) + (i > 1 ? 573 : 0),
      y = 67 + (((i + seed) * 71) % 76);
    return `<g transform="translate(${x} ${y})"><path d="M0 0L123 -50" stroke="#ffd0ca" opacity=".3" stroke-width="3"/><circle r="3" fill="#fff8ba"/></g>`;
  })}</g>`;
}
const petals = `<g class="petals" fill="#ffd597">${repeat(37, (i) => `<path opacity=".78" transform="translate(${(i * 279) % 1440} ${64 + ((i * 57) % 240)})rotate(${i * 71})" d="M-7 3Q-4 -6 8 -2Q1 6 -7 3"/>`)}</g>`;
const rings = `<path stroke="#ffcca0" stroke-width="7" opacity=".83" d="M1166 128C1047 114 1241 226 1314 190C1329 181 1282 155 1276 151" fill="none"/>`;
const rain = `<g class="rain" stroke="#c8dedc" stroke-width="1.8" opacity=".37">
${repeat(176, (i) => `<path d="M${(i * 383) % 1490} ${((i * 217) % 396) - 80}l-12 20"/>`)}
</g>`;
const palette = [
  ["#0c1532", "#263164", "#734770", "#e77b72"],
  ["#111935", "#284d70", "#4d8386", "#ffc17d"],
  ["#131839", "#302467", "#78468b", "#e894ab"],
  ["#1c1733", "#50336e", "#b85b75", "#ffab66"],
  ["#0c203f", "#1c5673", "#ab6685", "#fcb789"],
  ["#19173a", "#412869", "#a33d78", "#ff6391"],
  ["#151535", "#2c3166", "#85599c", "#ff9669"],
  ["#0d122f", "#273e69", "#526296", "#63b8b0"],
  ["#100f34", "#213062", "#565398", "#c589dd"],
  ["#0c1231", "#323c77", "#376b85", "#9addbd"],
  ["#1b1235", "#492452", "#902d53", "#fd925a"],
  ["#0b1435", "#1d4376", "#836393", "#f6ab88"],
];
export function stationArt(i) {
  const p = palette[i],
    horizon = [0, 1, 3, 6, 10, 11].includes(i);
  const land = horizon
    ? null
    : terrain +
      (i === 4 ? bridge : i === 7 ? radio : i === 8 ? scope : i === 5 ? skyTrain : "") +
      pines(i * 217) +
      cityLights;
  const sky =
    [
      null,
      petals,
      meteors(i),
      skyTrain.replace("119 138", "235 115"),
      "",
      rings,
      petals,
      rain,
      aurora + rings + meteors(i),
      aurora + meteors(i),
      meteors(i),
      meteors(i),
    ][i] || "";
  const front = i === 11 ? clock() : i === 10 ? radio.replace("166 105", "292 129") : "";
  return { land, sky, front, colors: `linear-gradient(${p[0]},${p[1]} 39%,${p[2]} 69%,${p[3]})` };
}
