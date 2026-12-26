import { headGear, shoulders } from "./atelier.js";
// Portraits for the last train. One square of 160 units per passenger.
// Each costume, face and accessory is drawn separately so that a change
// of expression can leave the printed identity of a ticket untouched.
const palettes = {
  ivory: "fffdea ffe3b5 d99080",
  gold: "fffda9 fcb442 bd542c",
  teal: "69e6ca 198987 17335e",
  rose: "ff9a7d db375d 6c1848",
  lilac: "e3a4f9 9852ae 432360",
  velvet: "596290 322f56 171027",
  flame: "ffe273 ff8533 b93435",
  moss: "efe686 989946 385146",
  cocoa: "ffc471 bf753e 6a3540",
  frost: "fffdf9 f1e4e7 a795cf",
  silver: "e6dfdb a5a3b7 645683",
  lime: "e8f986 8ad457 1b805f",
  scarlet: "ffb437 fd4844 a21c4c",
  blue: "6dddff 277eba 2d2e7d",
  night: "9e85cf 5c4693 2c215d",
  candy: "ffbbdc ff3992 a41779",
  sun: "fff586 ffc71f d96e15",
};
const ink = "241426",
  nose = "30172c",
  white = "fff8e3",
  edge = "451d37";
const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
const flip = (art) => group("translate(160 0) scale(-1 1)", art);
const pair = (art) => art + flip(art);
const at = (x, y, angle, art) => group(`translate(${x} ${y}) rotate(${angle})`, art);

let sequence = 0;
export function portrait(id, mood = "idle", outfit = null) {
  if (!Number.isInteger(id) || id < 0 || id > 9) throw RangeError("Unknown passenger");
  const newHat = outfit?.hat?.i,
    newEyes = outfit?.eyes?.i;
  const joy = mood === "happy",
    gasp = mood === "caught",
    doubt = mood === "suspect";
  const uid = "ntp" + (++sequence).toString(36) + "-";
  const refs = new Map();
  function paint(c) {
    if (!Object.hasOwn(palettes, c)) return c === "none" ? c : "#" + c;
    if (!refs.has(c)) {
      const [shine, mid, shade] = palettes[c].split(" ");
      refs.set(
        c,
        `<radialGradient id="${uid + c}" cx=".24" cy=".12" r=".96"><stop stop-color="#${shine}"/><stop offset=".52" stop-color="#${mid}"/><stop offset="1" stop-color="#${shade}"/></radialGradient>`,
      );
    }
    return `url(#${uid + c})`;
  }
  const style = (color, stroke, width, opacity) =>
    ` fill="${paint(color)}"` +
    (stroke ? ` stroke="${paint(stroke)}" stroke-width="${width}"` : "") +
    (opacity ? ` opacity="${opacity}"` : "");
  const p = (color, d, stroke, width = 2, opacity) =>
    `<path d="${d}"${style(color, stroke, width, opacity)}/>`;
  const line = (color, d, width = 2, opacity) => p("none", d, color, width, opacity);
  const o = (color, x, y, rx, ry = rx, stroke, width = 2, opacity) =>
    rx === ry
      ? `<circle cx="${x}" cy="${y}" r="${rx}"${style(color, stroke, width, opacity)}/>`
      : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${style(color, stroke, width, opacity)}/>`;
  const glint = (x, y, s = 1) =>
    group(`translate(${x} ${y}) scale(${s})`, p("fffed9", "M0-8Q1-1 6 0Q1 1 0 7Q-1 1-6 0Q-1-1 0-8"));
  const gem = (x, y, r, color) =>
    o("gold", x, y, r, r, edge, 1.6) +
    o(color, x, y, r * 0.7) +
    o("fff9db", x - r * 0.25, y - r * 0.35, r * 0.19);
  // All faces share a key light from the left. Eyelines and brows follow
  // the pose, never the correct answer.
  function pose(angle, art, offset = 0) {
    const tilt = gasp ? 0 : doubt ? -angle : joy ? angle / 2 : angle;
    const lift = offset + (doubt ? 4 : joy ? 2 : 0);
    return group(`translate(0 ${lift}) rotate(${tilt} 80 85)`, art + headGear(outfit, id));
  }
  function eye(x, y, scale, color, side, style = "round", look = 0) {
    const lashes = style === "lash";
    const aspect = style === "lazy" ? 0.73 : lashes ? 0.89 : 1.04;
    const iris = gasp ? 7.7 : 11.5;
    const move = (doubt ? 2.4 : look) - side * 1.1;
    const lid = doubt ? -7.8 : -10;
    const tilt = doubt ? side * -16 : side * (lashes ? -11 : -3);
    let art;
    if (joy) {
      art = line(ink, "M-13 4Q-1-12 13 4", 4.5) + line(white, "M-10 9Q0 1 10 9", 1.8, 0.7);
    } else {
      art =
        o("ivory", 0, 0, 14, 14, ink, 2.7) +
        o(color, move, 0.4, iris, iris + 1, ink, 1.6) +
        o(ink, move, -1, style === "cat" && !gasp ? 5 : iris * 0.71, iris * 0.86) +
        o("fffef4", move - 3.5, doubt ? -2.1 : -5.2, gasp ? 2.9 : doubt ? 3.2 : 3.6) +
        o("fff9c1", move + 4, 3.8, 1.5) +
        (gasp || style === "cat"
          ? ""
          : group(`translate(${move} 0)`, line("fff4bc", "M-5 10Q1 13 6 9", 1.3, 0.71)));
      if (doubt || (style === "lazy" && !gasp)) {
        art += p(ink, `M-15 ${lid}Q-1-28 15 ${lid}Q4 ${lid + 3.7} -15 ${lid + 1}`);
      }
      if (lashes)
        art += p(
          ink,
          side > 0
            ? "M-9-11Q7-17 21-12L14-4 20-5 13 3Q11-10-9-11"
            : "M9-11Q-7-17-21-12L-14-4-20-5-13 3Q-11-10 9-11",
        );
    }
    return group(
      `translate(${x} ${y}) rotate(${tilt}) scale(${scale} ${Number((aspect * scale).toFixed(2))})`,
      joy ? art : `<g class="eyelids">${art}</g>`,
    );
  }
  function brows(x, y, gap, c = ink, angle = 0, w = 1) {
    return [-1, 1]
      .map((side) => {
        const offset = gasp ? -4 : doubt && side === 1 ? -4 : joy ? 1 : 0;
        const tilt = side * (angle + (gasp ? 21 : doubt ? -23 : 4));
        return group(
          `translate(${x + gap * side} ${y + offset}) rotate(${tilt}) scale(${side * w} ${w})`,
          p(c, "M-11 1Q-2-8 10-2L13 1Q3-2-9 5Q-13 6-11 1"),
        );
      })
      .join("");
  }
  function smile(x, y, s = 1, teeth = "") {
    let art;
    if (gasp) {
      art = o("552039", 0, 5, 7.5, 8.4, ink, 2) + p("ff827e", "M-6 8Q-2 4 5 9Q-1 16-6 8");
    } else if (joy) {
      art =
        p("611e36", "M-17-1Q0 4 17-2C14 19-10 21-17-1", ink, 2.5) + p("ff847e", "M-10 9Q-1 1 10 9Q0 19-10 9");
    } else {
      art = line(ink, doubt ? "M-10 5Q-1-1 10 4" : "M-13-1Q-3 7 13-2", 2.8);
    }
    return group(`translate(${x} ${y}) scale(${s})`, art + (gasp ? "" : teeth));
  }
  const snout = (x, y, c = nose, r = 1) =>
    group(
      `translate(${x} ${y}) scale(${r})`,
      p(c, "M-11-2C-12-9 12-9 11-2Q10 4 1 7Q-5 6-11-2", ink, 2) +
        p("fff7bf", "M-8-3Q-6-7 2-4Q-3-4-6-1Z", null, null, 0.8),
    );
  const blush = (x, y, w = 1) =>
    group(`translate(${x} ${y}) scale(${w})`, o("ff6b6a", 0, 0, 9, 4.5, null, null, 0.46));
  function jacket(c, lapel, shirt = "ivory") {
    return (
      p(c, "M12 164Q14 131 53 121L105 118Q144 127 148 164", ink, 3) +
      p(shirt, "M45 124H114L94 162H65Z") +
      pair(
        p(lapel, "M52 118 28 131 44 135 35 142 63 163 77 163Z", ink, 1.8) +
          line("ffdb95", "M48 121 34 130 49 134 41 141 61 158", 1.5, 0.74),
      )
    );
  }
  const bow = (x, y, c, s = 1, angle = 0) =>
    group(
      `translate(${x} ${y}) rotate(${angle}) scale(${s})`,
      p(c, "M0-4Q-27-24-26-9L-24 10Q-22 19 0 3Q26 19 25 8L26-10Q25-21 0-4", edge, 2.6) +
        p("572140", "M-5 3-18-1-8-3H6L17-5 6 3Z") +
        o(c, 0, 0, 7, 8, edge, 2) +
        line("ffecba", "M-4-2Q-3-6 1-5", 1.8),
    );

  // Rita, a travelling cabaret singer with an embroidered teal cape.
  function fox() {
    const clothes =
      jacket("teal", "174462", "166771") +
      p("469c9a", "M44 119 77 159 117 116 101 143 80 162 66 157Z") +
      Array.from({ length: 11 }, (_, i) =>
        o("ivory", 45 + i * 7, Math.round(131 + 15 * Math.sin((i * Math.PI) / 10)), 3.6, 3.6, "803d42", 0.9),
      ).join("") +
      gem(80, 149, 8, "teal");
    const ears = pair(
      p("velvet", "M22 74Q6 28 17 9C38 8 56 25 69 44L42 77Z", ink, 3) +
        p("flame", "M21 72Q13 49 18 26L23 31 25 23Q42 30 57 52Z") +
        p("873044", "M27 56Q22 41 25 32Q45 40 48 55Z") +
        p("ivory", "M25 61 27 47 33 54 34 47 42 63Z"),
    );
    const head =
      ears +
      p(
        "flame",
        "M80 35Q73 25 63 27Q67 31 65 36C39 37 31 48 22 66L12 78 18 78 5 92 17 92 13 103Q35 101 51 119C70 138 94 138 110 118Q127 102 148 105L144 96 155 95 143 79 149 79Q134 62 133 58Q115 30 87 35L89 29Z",
        ink,
        3,
      ) +
      p("b93734", "M12 89Q28 72 39 73L35 67Q54 63 70 81L57 96Z") +
      p("923147", "M84 88Q106 56 129 68L125 73Q136 71 148 89L132 87 120 105 94 105Z") +
      p(
        "ivory",
        "M11 91Q28 78 41 80L37 75Q53 77 64 92Q75 88 89 92Q107 77 121 78L118 82Q129 80 146 91L133 91 142 99Q124 97 106 117Q82 140 54 119Q28 94 18 100L24 92Z",
      ) +
      p("ffbc65", "M23 73Q24 61 37 54L32 61 42 58 30 66Z") +
      line("ffefba", "M54 40 62 39M48 45 55 42", 2) +
      p("ffbf62", "M77 94Q72 82 76 70L80 76 85 65 85 94Z") +
      p("fff1c3", "M15 75Q30 42 53 42L41 50 47 49Q22 67 15 75") +
      eye(53, 75, 0.96, "teal", -1, "lash", 1.6) +
      eye(104, 75, 0.96, "teal", 1, "lash", 1.6) +
      brows(78, 55, 28, "661e36", 2, 1.05) +
      blush(44, 94) +
      blush(115, 94) +
      p("fff2cf", "M55 107Q64 89 78 96Q94 88 104 105Q93 114 76 111Q62 113 55 107") +
      line(ink, "M78 100 78 106", 2.3) +
      smile(78, 108, 0.98) +
      snout(78, 97, ink, 1.03) +
      o("ab574d", 57, 100, 1.4) +
      o("ab574d", 62, 103, 1.3) +
      o("ab574d", 98, 102, 1.6) +
      o("gold", 122, 116, 4) +
      p("teal", "M122 119Q134 132 121 135Q110 132 122 119", edge, 1.7) +
      p("teal", "M111 46Q111 23 93 15Q90 28 103 39L104 35 111 46", edge, 1.7) +
      p("teal", "M111 43Q125 18 112 5Q102 17 107 31L110 27Z", edge, 1.6) +
      line("ffea97", "M111 39 113 14M109 41 96 20", 1.3) +
      gem(111, 42, 8, "rose") +
      glint(106, 38, 0.62);
    return clothes + pose(-5, head, 1);
  }

  function cat() {
    const jacketAndBow = jacket("velvet", "334569", "ivory") + bow(80, 144, "rose", 1.06, 6);
    const ears =
      p(
        "velvet",
        "M20 76Q11 32 19 12Q30 11 57 40L102 38Q119 14 139 10Q145 24 144 35L139 40 144 43 139 74Z",
        ink,
        3,
      ) + pair(p("cd6271", "M25 57Q20 34 24 21L48 48Z") + p("823348", "M27 53 24 24 36 47Z"));
    const face =
      ears +
      p(
        "velvet",
        "M68 36Q74 28 90 28L86 34C111 33 131 46 138 66Q148 87 146 94L139 92 144 106 134 103C126 120 101 133 76 132Q45 131 27 106L16 107 21 98 13 98Q16 59 40 45Q52 38 68 36",
        ink,
        3,
      ) +
      line("9a93c3", "M26 62Q31 51 44 50M20 38Q18 24 20 16", 2.5) +
      p("191533", "M39 51Q64 38 112 52Q79 52 92 70L81 92 40 87Q47 77 39 51") +
      p(
        "ivory",
        "M75 64Q79 82 64 90Q52 96 37 94L41 98 30 98Q50 129 79 129Q114 128 129 98L118 99 122 92Q109 97 90 88Q83 80 83 63L79 71Z",
      ) +
      brows(79, 53, 27, "f0ba81", 1, 0.9) +
      eye(49, 76, 1.16, "gold", -1, "cat", -1) +
      eye(109, 76, 1.16, "gold", 1, "cat", -1) +
      pair(line("fff2bf", "M48 99 10 92M49 104 6 105M53 108 18 118", 1.95)) +
      p("fff1c9", "M56 99Q58 91 76 91Q97 88 103 100Q96 110 79 105Q59 111 56 99") +
      smile(79, 108, 0.9, joy ? "" : p(white, "M4 2 11 0 9 8Z", ink, 1.1)) +
      line(ink, "M65 101Q70 107 79 101Q88 107 93 101", 2.4) +
      snout(79, 96, "e66f75", 0.87) +
      pair(p("965347", "M54 98a1.4 1.4 0 1 0 .1 0M59 102a1.4 1.4 0 1 0 .1 0"));
    const cap = at(
      67,
      25,
      -11,
      p("blue", "M-44 6Q-51-18 -5-20Q32-23 46-8Q47-2 35 11L-30 14Z", ink, 2.7) +
        p("17203c", "M-32 3Q-6-6 35 3L39 12 -33 16Z") +
        p("velvet", "M-32 12Q-17 7 37 10Q34 23 8 23Q-28 24-32 12", ink, 2.5) +
        line("ffda77", "M-38 4Q-11-7 36 4M-28 14Q-6 26 30 15", 2) +
        o("gold", 2, 0, 9, 9, edge, 1.7) +
        p("9e4f34", "M2-6 7 0 2 6-3 0Z") +
        o("fffec1", 2, 0, 2),
    );
    return jacketAndBow + pose(3, face + (newHat ? "" : cap), 1);
  }

  function owl() {
    const shawl =
      p("lilac", "M20 163Q20 133 39 116L121 116Q141 131 143 163", ink, 3) +
      p("rose", "M39 110Q72 141 125 111L132 123Q113 144 91 146L83 164H64L65 149Q42 143 28 128Z", edge, 2.2) +
      line("ffd385", "M32 127Q66 159 126 126M68 161 72 148", 2.6) +
      gem(84, 145, 9, "lilac");
    const face =
      p(
        "moss",
        "M17 33Q34 44 48 34Q80 22 114 34Q127 39 144 31L138 54Q155 100 130 117L132 122 111 123Q80 140 51 124L29 122 32 116Q6 94 21 55Z",
        ink,
        3,
      ) +
      p("ivory", "M24 88Q36 133 79 130Q128 129 136 89L82 80Z") +
      pair(p("756236", "M33 48Q63 40 79 74Q67 112 42 111C16 104 10 62 33 48")) +
      pair(p("ivory", "M21 36Q64 42 80 63L80 102Q41 130 21 85Q18 68 32 56L27 56 33 52Z")) +
      pair(p("653337", "M22 49Q59 43 78 69L69 91Q55 109 33 93Q19 75 31 61Z")) +
      pair(line("fff2c3", "M33 58Q43 53 52 55", 2.4, 0.85)) +
      pair(p("ce8464", "M45 111 54 114 53 120ZM55 119 67 118 65 126Z")) +
      eye(49, 78, 1.38, "gold", -1, "lash", -1.5) +
      eye(111, 78, 1.38, "gold", 1, "lash", -1.5) +
      brows(80, 53, 33, "54312f", 2, 1.1) +
      p(ink, gasp ? "M67 93Q66 111 80 119Q94 109 93 93" : "M68 93Q66 105 80 111Q93 105 92 93") +
      (gasp || joy
        ? p("ff7c6c", gasp ? "M73 109Q80 102 86 109L80 116Z" : "M72 105Q80 100 88 105L80 109Z")
        : "") +
      p(
        "gold",
        doubt
          ? "M69 96Q82 75 93 95L77 106Z"
          : joy
            ? "M66 98Q79 77 94 98L81 103Z"
            : "M68 95Q80 77 92 95L80 107Z",
        edge,
        1.8,
      );
    const glasses =
      pair(o("none", 47, 80, 28, 27, "743247", 5.7)) +
      pair(o("none", 47, 79, 28, 27, "gold", 3.7)) +
      line("f8cc72", "M75 82Q80 77 85 82M15 74 19 75M141 75 146 74", 4) +
      line("fff8bf", "M22 67Q31 49 53 52M87 69Q94 50 117 52", 2.2) +
      glint(26, 61, 0.86) +
      (doubt
        ? pair(
            p("542335", "M31 55Q49 50 67 63L64 71Q48 59 31 55", ink, 1.7) +
              line("ffb967", "M34 54Q49 51 65 61", 2),
          )
        : "");
    const hat = at(
      91,
      26,
      10,
      p("lilac", "M-39 8Q-42-20-8-22Q30-23 32 6Z", ink, 2.7) +
        p("593269", "M-40 1Q-10-6 32 0L35 11-41 13Z") +
        p("lilac", "M-56 14Q-42 2-14 4Q30 0 54 13Q42 21 11 18Q-18 14-56 21Z", ink, 2.6) +
        line("ffbc91", "M-50 13Q-30 7-5 8", 1.8) +
        p("rose", "M-41 11C-63-2-33-22-34-5Q-19-14-21-3Q-17 6-28 8Q-25 17-36 17Z", edge, 1.5) +
        gem(-35, 4, 6, "gold"),
    );
    return (
      shawl +
      pose(
        -3,
        face +
          (newEyes ? "" : doubt ? group("rotate(7 80 70) translate(0 3)", glasses) : glasses) +
          (newHat ? "" : hat),
        1,
      )
    );
  }

  function capybara() {
    const suit =
      jacket("moss", "416664", "ivory") +
      p("flame", "M64 127H95L85 141 93 164H66L76 141Z", ink, 2) +
      line("ffd783", "M75 141H86M75 152 87 146M71 162 90 152", 2.3);
    const ears = pair(p("cocoa", "M37 53C-4 13 51-2 57 39Z", ink, 3) + p(edge, "M35 42C18 22 41 17 46 38Z"));
    const head =
      ears +
      p(
        "cocoa",
        "M72 26Q80 17 93 17L88 24Q98 18 105 23L100 28Q132 35 132 75C146 98 132 129 106 132Q72 140 46 129C22 125 14 101 23 79Q21 29 72 26",
        ink,
        3,
      ) +
      p("ffe292", "M27 68Q28 34 61 31L53 38 64 36Q35 46 27 68") +
      p("f6bd70", "M58 37 72 30 69 34 84 31 68 40 71 36Z") +
      p("804238", "M103 34Q125 37 131 68L127 84 115 85Q126 63 103 34", null, null, 0.54) +
      brows(75, 47, 26, "5a2e31", -6, 0.99) +
      eye(46, 65, 0.95, "gold", -1, "lazy", 2) +
      eye(104, 65, 0.95, "gold", 1, "lazy", 2) +
      blush(35, 81, 0.9) +
      blush(116, 81, 0.9) +
      p("aa5b39", "M29 95Q36 79 57 76Q76 73 96 81Q116 95 107 115Q96 132 68 132C40 133 23 119 29 95") +
      p("d79453", "M32 96C35 66 100 71 106 96Q94 111 75 109L67 114Q53 110 46 109Q25 105 32 96") +
      p("694038", "M34 86Q44 73 69 74Q94 73 100 86Q105 103 85 103L66 108 48 103Q29 102 34 86") +
      p("392234", "M40 93Q38 84 46 82Q53 81 55 90Q45 84 40 93M80 90Q82 80 90 82Q97 84 95 94Q89 84 80 90") +
      line("ffbe74", "M43 81Q56 75 73 77", 2.3) +
      p(
        "74353c",
        "M39 100a1.5 1.5 0 1 0 .1 0M44 104a1.6 1.6 0 1 0 .1 0M96 100a1.5 1.5 0 1 0 .1 0M91 104a1.6 1.6 0 1 0 .1 0",
      ) +
      line("401c2e", "M67 101V111", 2) +
      smile(
        67,
        112,
        0.96,
        doubt ? "" : p("ivory", "M-6 2H6V7Q0 10-6 8Z", ink, 1.4) + line(edge, "M0 3V9", 0.9),
      ) +
      line("ffd084", "M31 98 16 94M31 103 19 104M99 99 114 97M99 104 116 109", 1.5);
    const monocle =
      line(edge, "M129 64C150 94 130 128 115 147", 4) +
      line("ffc24d", "M129 64C150 94 130 128 115 147", 2) +
      gem(115, 146, 4, "rose") +
      o("none", 105, 66, 22, 22, edge, 5.5) +
      o("none", 105, 66, 22, 22, "gold", 3.7) +
      line("fffddb", "M86 56Q95 40 114 46", 2.3) +
      glint(91, 49, 1.1) +
      o("gold", 129, 65, 4, 4, edge, 1);
    return suit + pose(4, head + (newEyes ? "" : monocle));
  }

  function rabbit() {
    const pinafore =
      p("frost", "M18 162Q23 125 74 116Q137 119 143 162", ink, 3) +
      pair(p("blue", "M28 163Q28 140 48 122L61 122Q49 139 54 163Z", ink, 2) + gem(42, 147, 4.8, "gold")) +
      bow(79, 147, "teal", 1.03, -3);
    const ears =
      p(
        "frost",
        "M48 79C39 66 13 23 32 6Q43-2 58 17Q72 35 69 65L95 59C96 17 119-2 135 12Q158 34 128 66L123 39 113 79Z",
        ink,
        3,
      ) +
      p("rose", "M50 62C43 46 26 12 38 13Q51 12 62 59L55 53ZM104 60Q104 21 126 20Q119 39 115 65Z") +
      p("frost", "M113 18Q132-1 143 19Q152 36 137 59Q125 72 119 58Q114 39 132 24Q125 13 113 18", ink, 2.5) +
      p("fffdfd", "M122 56Q117 40 135 29Q130 44 122 56");
    const head =
      ears +
      p(
        "frost",
        "M50 52Q61 45 75 45L70 39Q83 37 90 45L99 41 97 48Q126 54 126 90Q142 109 121 123L127 123Q103 136 80 135Q42 137 29 119L34 120Q20 104 32 90Q32 65 50 52",
        ink,
        3,
      ) +
      p("fffdf9", "M36 80Q36 57 63 52L60 56 69 54Q44 70 36 80") +
      p("fffdfc", "M39 90Q32 91 30 105L36 101 35 108 45 99Z") +
      p("b294c3", "M113 59Q125 71 121 91Q133 104 123 117L118 117Q126 105 115 99Q123 78 113 59") +
      blush(41, 102, 1.2) +
      blush(117, 102, 1.2) +
      eye(55, 86, 1.04, "blue", -1, "lash", -0.8) +
      eye(103, 86, 1.04, "blue", 1, "lash", -0.8) +
      brows(79, 67, 26, "56304a", 1, 0.94) +
      pair(line("704063", "M47 105 19 99M45 109 22 114", 1.7)) +
      p("fff8ee", "M56 108Q58 94 80 100Q100 93 103 108Q99 117 81 112Q61 119 56 108") +
      smile(80, 112, 0.98, p("frost", "M-7 1 7 1 6 9Q0 11-6 9Z", edge, 1.3) + line("93597c", "M0 3V9", 1)) +
      line(ink, "M68 107Q71 112 80 107Q87 112 92 107M80 107V103", 2.2) +
      snout(80, 101, "ff7c85", 0.76) +
      bow(53, 51, "teal", 0.87, -17) +
      gem(53, 51, 6, "rose");
    return pinafore + pose(-4, head);
  }

  function raccoon() {
    const coat =
      jacket("cocoa", "69384d", "velvet") +
      p("lilac", "M119 119Q117 136 64 139L70 162H112L100 147Q117 150 125 135L125 124Z", ink, 2.1) +
      p("lilac", "M26 114Q67 130 122 120Q132 135 103 141L67 154 34 144Q25 131 26 114Z", ink, 2.4) +
      line("ffbd9d", "M31 131Q52 143 74 139L46 146M116 135 98 142M79 156 94 147", 2.1);
    const ears = pair(
      p("silver", "M24 68Q8 49 11 21Q30 7 62 37L43 68Z", ink, 3.2) +
        p("velvet", "M27 60Q16 36 19 26Q27 20 46 39L35 38 37 44Z") +
        p("cc788b", "M26 51 22 29 36 42 31 40Z"),
    );
    const head =
      ears +
      p(
        "silver",
        "M19 63Q34 33 63 31L56 22Q67 18 83 25Q92 14 108 17L100 28 111 27 107 32Q130 38 141 65L152 80 144 80 156 99 142 99 145 108Q128 106 107 123Q78 147 48 121L20 107 23 101 5 98 14 82 8 82Z",
        ink,
        3,
      ) +
      p(
        "frost",
        "M10 96 33 80 31 67 20 68Q33 47 63 51L78 75 82 75 101 48Q119 47 139 65L128 64Q137 86 150 95L138 95 138 104Q112 102 100 121Q79 140 59 121L19 105 26 101Z",
      ) +
      pair(p("241b33", "M13 87Q24 78 32 67L28 66Q52 53 67 69Q79 84 64 99Q44 103 20 92L26 89Z")) +
      p("fff3ce", "M41 45Q57 31 70 34L52 40 56 42ZM70 29 63 24 76 29Z") +
      p("342e4c", "M64 33 78 43 93 29 88 44 99 36 88 58 81 86 73 54Z") +
      eye(52, 79, 0.98, "lime", -1, "round", 1.4) +
      eye(109, 79, 0.98, "lime", 1, "round", 1.4) +
      brows(80, 55, 32, "2b203d", 3, 1.15) +
      p("fff7d9", "M54 109Q54 92 80 94Q103 90 109 109Q97 115 81 112Q62 118 54 109") +
      pair(line("40304c", "M43 100 19 96M44 105 26 110", 1.7)) +
      line(ink, "M80 103V111", 2.3) +
      smile(81, 111, 0.95) +
      snout(80, 99, ink, 1.1) +
      o("f3948b", 46, 99, 6, 2.3) +
      o("f3948b", 114, 99, 6, 2.3);
    const tail =
      p("silver", "M40 161Q4 149 4 127Q7 112 20 119Q37 126 47 162Z", ink, 2.4) +
      p(
        "velvet",
        "M5 131Q3 110 19 119L25 124Q15 118 5 131M10 140Q20 128 30 130L37 140Q25 136 17 148ZM27 154Q32 147 41 149L46 164H33Z",
      );
    return coat + pose(3, head) + tail;
  }

  function frog() {
    const shirt =
      p("blue", "M18 163Q28 118 78 120Q130 124 143 163", ink, 3) +
      p("ivory", "M42 122 79 154 117 122Z") +
      p("velvet", "M35 116Q80 162 126 115L132 140 83 157 73 157 25 139Z", ink, 2.4) +
      line("ffebbf", "M31 135 73 152M88 152 126 136", 2.3) +
      p("rose", "M72 142Q80 139 89 142L86 151 102 164H80L81 155 73 163H64L76 151Z", ink, 2);
    const head =
      p(
        "lime",
        "M22 67C15 33 49 18 74 40Q80 43 87 40C113 13 143 39 138 67Q162 82 144 105Q127 132 80 134Q29 133 14 102Q0 84 22 67",
        ink,
        3,
      ) +
      pair(p("558d54", "M28 69C17 38 58 28 68 54C70 74 44 80 28 69")) +
      p("ivory", "M14 85Q30 101 81 98Q132 99 148 87Q143 128 80 131Q20 130 14 85") +
      p("acd952", "M16 84Q33 63 61 68Q80 59 106 67Q132 65 146 87Q128 107 85 101Q31 101 16 84") +
      line("ffffa3", "M17 81Q19 75 24 72M25 64Q22 47 34 41M87 44Q91 38 101 35", 2.4) +
      pair(
        o("5eaa51", 26, 78, 3.2) +
          o("5eaa51", 36, 80, 2.2) +
          o("5eaa51", 32, 73, 1.7) +
          o("376042", 73, 80, 1.9, 2.9),
      ) +
      eye(46, 60, 1.21, "gold", -1, "round", 1.5) +
      eye(114, 60, 1.21, "gold", 1, "round", 1.5) +
      brows(80, 38, 34, "365035", 7, 0.98) +
      pair(blush(31, 87, 1.15));
    const mouth = gasp
      ? smile(79, 96, 1.44)
      : joy
        ? p("6b1d3b", "M37 92Q80 107 123 92Q86 149 37 92", ink, 3) +
          p("ff777f", "M59 112Q81 98 101 112Q83 127 59 112")
        : line(ink, doubt ? "M33 101Q81 87 124 101" : "M27 90Q73 113 132 89", 3) +
          pair(line(ink, doubt ? "M30 99 36 103" : "M25 93 30 88", 2.7));
    const cap = at(
      65,
      24,
      -7,
      p("frost", "M-29-10Q-14-2 29-11L24 7Q0 14-28 4Z", ink, 2.5) +
        p("fff8d8", "M-33-1Q1 5 34-6L31 5Q4 15-30 9Z", ink, 2.5) +
        p("velvet", "M-31 7Q0 10 32 3L31 9Q1 16-31 10Z") +
        gem(4, 6, 7, "blue") +
        line("ffffc3", "M4 3V9M1 6Q4 12 7 6", 1.35),
    );
    return shirt + pose(-2, head + mouth + (newHat ? "" : cap));
  }

  function macaw() {
    const wings =
      p("scarlet", "M17 163Q16 123 68 113Q140 103 144 163", ink, 3) +
      pair(
        p("blue", "M14 163Q20 117 61 120Q59 144 53 162Z", ink, 2) +
          p("sun", "M17 148Q26 125 61 119L54 143 46 136 39 146 35 141 25 152 23 148Z", edge, 1.9),
      ) +
      line("fff7bc", "M36 128Q73 168 120 126", 3) +
      p("gold", "M78 145Q63 132 65 147Q69 155 78 159Q95 147 88 141Q83 137 78 145", edge, 1.6) +
      glint(69, 143, 0.8);
    const head =
      p(
        "scarlet",
        "M27 60Q31 33 64 31Q47 27 54 17Q65 9 83 21C75 7 88 2 99 14L109 23Q130 12 138 25L120 33Q143 46 142 78L149 88 141 87 146 104 139 100Q139 116 105 129Q65 141 37 117Q19 96 27 60",
        ink,
        3.2,
      ) +
      p(
        "fff0c5",
        "M31 66Q31 47 58 49Q75 50 79 61Q98 36 125 55Q145 74 114 98L92 101 71 120 54 105 34 101Z",
        edge,
        2.3,
      ) +
      p("bf1d4a", "M107 116Q132 107 132 90L134 99 140 96 136 105 140 106 127 113 130 107Z") +
      p(
        "ffc974",
        "M38 46Q56 28 77 34L66 36 74 39Q53 39 38 46M65 20Q70 17 83 26L74 24ZM92 13Q100 16 104 25Z",
      ) +
      line("d17a73", "M102 92Q119 88 127 78M109 94Q124 90 127 85M41 81 35 77", 1.8) +
      eye(54, 69, 0.9, "teal", -1, "lash", -1.7) +
      eye(102, 69, 1.1, "teal", 1, "lash", -2.2) +
      brows(78, 48, 26, "70223d", 2, 1.1) +
      gem(128, 110, 7, "teal") +
      p("gold", "M128 116Q140 126 128 134Q115 128 128 116", edge, 1.6);
    const beak =
      p(
        "velvet",
        gasp
          ? "M42 96 90 91Q78 137 44 117Z"
          : joy
            ? "M48 96 95 89Q75 131 45 119Z"
            : "M44 94 96 91Q70 126 49 112Z",
        ink,
        2.8,
      ) +
      (joy || gasp ? p("ff7181", "M56 116Q64 103 77 107Q67 118 56 116") : "") +
      p(
        "gold",
        doubt ? "M90 101Q64 91 40 112C19 69 74 65 90 101" : "M94 91Q56 83 40 114C21 70 72 63 94 91",
        ink,
        2.6,
      ) +
      p("fff08c", "M40 96Q39 81 60 80Q46 85 40 96") +
      o("592235", 64, 82, 2.8, 1.7);
    return wings + pose(4, head + beak);
  }

  function bat() {
    const cape =
      jacket("night", "velvet", "frost") +
      pair(
        p("velvet", "M12 163Q20 136 12 104Q47 102 55 120L67 143 74 165Q39 154 12 163", ink, 2.8) +
          p("lilac", "M18 116 50 122 68 157Q48 133 39 140L36 132Q28 131 23 138Z") +
          line("ed977c", "M22 132 18 116 45 121", 1.7),
      ) +
      bow(80, 143, "velvet", 1.2) +
      gem(80, 144, 8, "rose");
    const ears = pair(
      p("night", "M52 83Q18 80 9 21Q8 10 17 11Q41 11 62 44Z", ink, 3.2) +
        p("rose", "M41 68Q20 59 16 18Q40 23 54 55Z", edge, 2) +
        line("ffc579", "M12 21Q10 12 23 14", 2.1) +
        p("ffc18f", "M30 54Q23 36 21 26L34 36 27 34Z") +
        p("night", "M40 72 22 42 35 48 29 38 53 53Z"),
    );
    const face =
      ears +
      p(
        "night",
        "M23 80Q24 44 61 36L51 23Q65 23 75 31L85 18 90 29 104 26 100 36Q141 47 136 87L147 101 135 99 138 111 126 110Q111 133 81 133Q53 134 34 111L21 112 25 102 14 103Z",
        ink,
        3,
      ) +
      p(
        "b79cde",
        "M36 73Q32 53 62 49Q74 50 80 64Q90 42 118 52Q139 64 124 89Q133 113 96 125L81 130 66 125Q24 111 36 73",
      ) +
      p("e9c3e2", "M38 90Q52 99 80 92Q111 99 122 90L117 103 122 102Q100 120 81 128Q52 120 39 103L44 104Z") +
      p("d4beec", "M33 63Q37 42 68 41L57 45 68 46Q44 47 33 63") +
      eye(53, 78, 1.09, "candy", -1, "round", -1.3) +
      eye(106, 78, 1.09, "candy", 1, "round", -1.3) +
      brows(79, 54, 28, "2a1642", 4, 1.07) +
      blush(46, 100, 1.18) +
      blush(114, 100, 1.18) +
      smile(80, 107, 1.1, doubt ? "" : p(white, "M-13 0-6 2-10 9ZM6 2 13 0 10 9Z", ink, 1.1)) +
      snout(80, 96, "da618d", 0.94) +
      pair(p("702744", "M73 95Q76 93 78 98Q75 98 73 95")) +
      gem(132, 52, 4.4, "gold") +
      gem(138, 43, 3.4, "rose");
    return cape + pose(-3, face);
  }
  // Biti keeps the yellow breast and pink headphones of the original DJ.
  function biti() {
    const coat =
      jacket("cocoa", "cocoa", "sun") +
      pair(p("velvet", "M7 163Q6 132 38 129L27 145 37 146 26 151 33 156 27 163", ink, 2.5)) +
      line("fca361", "M18 143Q20 137 31 134M36 145 45 143 40 150", 1.8) +
      p("sun", "M46 120 56 145 60 138 79 156 99 136 101 146 115 120Z");
    const headband =
      p("candy", "M13 78C13 5 147 3 148 79H139C136 16 28 19 23 78Z", edge, 2.2) +
      line("ffecdf", "M18 63Q21 43 46 33M138 51Q142 58 143 63", 1.9);
    const face =
      p("velvet", "M21 85Q24 32 80 31Q135 28 140 83Q146 122 97 138Q76 154 44 128Q20 115 21 85", ink, 3.1) +
      p(
        "ivory",
        "M20 86Q23 54 49 56L46 51Q66 53 80 63Q98 52 115 51L110 56Q131 51 140 80L116 70 117 73 88 76 80 80 74 77 45 71 45 74Z",
      ) +
      p(
        "sun",
        "M24 103L79 90 135 101Q130 128 99 136L102 138Q98 141 85 141L79 145 74 141 64 142 66 138Q32 131 24 103",
      ) +
      p(
        "ivory",
        "M24 103Q44 96 60 97L55 94Q73 91 81 96Q97 89 107 95L100 97Q125 96 135 103L133 114 123 108 125 114Q109 106 93 122L87 130 83 125 80 134Q74 117 51 111L44 115 46 110 29 117Z",
      ) +
      eye(55, 85, 0.99, "gold", -1, "round", 0.5) +
      eye(105, 85, 0.99, "gold", 1, "round", 0.5) +
      brows(80, 65, 27, "2a1631", 4, 1.03) +
      blush(45, 106) +
      blush(115, 106);
    const beak =
      p(
        "54112b",
        doubt
          ? "M63 102Q80 121 98 102Z"
          : gasp
            ? "M64 101Q67 128 82 132Q95 129 97 101Z"
            : "M60 100Q72 121 83 124Q94 118 101 100Z",
        ink,
        2.5,
      ) +
      (doubt ? "" : p("ff6685", gasp ? "M73 124Q77 106 91 123L83 130Z" : "M71 113Q79 102 91 115L83 122Z")) +
      p(
        "velvet",
        "M60 100Q67 97 73 90Q82 83 89 91L102 100Q98 104 91 102Q80 99 69 103Q62 105 60 100",
        ink,
        2,
      ) +
      line("fce5cd", "M72 95Q76 89 82 90", 1.8);
    const phones = pair(
      o("candy", 20, 89, 16, 26, ink, 2.8) +
        o("candy", 24, 89, 9, 29, edge, 2.3) +
        line("ffecc8", "M8 91Q8 71 19 66M20 78Q20 68 24 65", 2.3) +
        line("9f165c", "M12 101Q11 94 12 87M16 109Q14 105 13 100", 1.7),
    );
    const hat = at(
      83,
      27,
      -7,
      p("cocoa", "M-40 14Q-39-19-4-19Q30-20 41 13Z", ink, 2.7) +
        line("7b3232", "M-23-13-32 13M-10-17-16 13M5-18 3 11M19-14 22 12M-35-4 33-5M-39 5 37 4", 3, 0.62) +
        line("ffe194", "M-33-3Q-25-18-6-16M7-16Q22-15 31 6", 1.7) +
        p("cocoa", "M-42 5Q-18 7 6-1Q17 9 42 10L43 17-34 18Z", edge, 2) +
        p("cocoa", "M-48 17Q-30 2 0 8Q25 5 48 18C43 29 26 24 7 19Q-28 15-38 24Z", ink, 2.7) +
        line("ffe8a8", "M-37 15Q-25 10 7 13Q29 15 39 20", 2) +
        gem(-4, -19, 5, "gold"),
    );
    const tuft = p(
      "sun",
      "M47 56Q37 49 33 53L40 47 28 47Q33 39 48 40L41 34Q58 33 65 50L55 46 59 52Z",
      edge,
      1.6,
    );
    return coat + pose(-3, headband + face + beak + phones + (newHat ? "" : hat) + tuft + glint(14, 71, 1));
  }

  const art = [fox, cat, owl, capybara, rabbit, raccoon, frog, macaw, bat, biti][id]() + shoulders(outfit);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" class="nt-face" aria-hidden="true" focusable="false"><defs>${[...refs.values()].join("")}</defs><g stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
}
