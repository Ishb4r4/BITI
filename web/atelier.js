// Small pieces are cut in the same 160-unit space as the actors. Accessories
// follow the head pose, while coats sit over the shoulders, below the chin.
import { tones } from "../src/wardrobe.mjs";
const ink = "#26152c",
  cream = "#fff1c0";
const shape = (fill, d, stroke = ink, w = 2.5) =>
  `<path fill="${fill}" stroke="${stroke}" stroke-width="${w}" d="${d}"/>`;
const line = (stroke, d, w = 2) => shape("none", d, stroke, w);
const dot = (fill, x, y, r, edge = ink, w = 2) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`;
const group = (t, d) => `<g transform="${t}">${d}</g>`;
const double = (art) => art + group("translate(160 0) scale(-1 1)", art);
const star = "M0 -11 3 -3 11 -3 5 2 7 10 0 6 -7 10 -5 2 -11 -3 -3 -3Z";
const jewel = (x, y, c, s = 1) =>
  group(`translate(${x} ${y}) scale(${s})`, shape(c, star, ink, 1.9) + line(cream, "M-6-1-2-2 0-7", 1.4));
const badge = (x, y, c) => dot(c, x, y, 6) + dot(cream, x - 1, y - 2, 2, cream, 0);
const anchors = [
  [53, 104, 75],
  [49, 109, 76],
  [49, 111, 78],
  [46, 104, 65],
  [55, 103, 86],
  [52, 109, 79],
  [46, 114, 60],
  [54, 102, 69],
  [53, 106, 78],
  [55, 105, 85],
];
function specs(item, id) {
  if (!item?.i) return "";
  const [a, b, c] = tones[item.tone],
    i = item.i;
  const [l, r, y] = anchors[id],
    d = (r - l) / 2;
  const frame = [
    "M-21 0A21 21 0 1 0 21 0A21 21 0 1 0 -21 0",
    "M0 21C-42 0-20-35 0-15C20-35 42 0 0 21Z",
    "M0-24 8-13 24-11 19 3 20 17 6 18 0 23-8 19-22 17-18 3-24-11-8-14Z",
    "M-20 0A20 20 0 1 0 20 0A20 20 0 1 0 -20 0",
    "M-22-9Q-20-18 0-19Q23-19 21-4C19 20 9 25-9 16Q-25 9-22-9Z",
    "M-26-21Q9-19 20-10Q23 16 3 17Q-20 20-26-21Z",
    "M-24-20L-13-13-9-24 4-17Q27-17 21 4C15 25-23 24-24-20Z",
    "M-24-19Q-10-28 16-11Q29 6 11 15Q-19 29-24-19Z",
    "M-16-16Q-24-14-23 4Q-21 17-12 17H15Q23 17 22-6Q21-16 16-16Z",
    "M-25-12H21L16 13H-17Z",
    "M-24-13Q-1-20 21-10Q17 19 1 16Q-19 20-24-13Z",
    "M-21-4L-14-17H13L22-5V10L12 18H-11L-21 9Z",
  ][i - 1];
  const sx = Math.min(1.08, (d - 2) / 22);
  const lens = (x, flip) =>
    group(
      `translate(${x} ${y}) scale(${flip * sx} ${id === 2 ? 1.15 : 1})`,
      shape("none", frame, ink, 7) +
        shape(i === 11 ? "#101536ab" : a + "21", frame, a, 3.5) +
        line(cream, "M-15-8L-10-12M-14-3-5-11", 2),
    );
  if (i === 4)
    return (
      line(b, `M${r + 18} ${y}q22 38 0 59`, 4) +
      line(c, `M${r + 18} ${y}q22 38 0 59`) +
      lens(r, 1) +
      jewel(r + 18, y + 58, a, 0.73)
    );
  return (
    line(ink, `M${l + 17} ${y}Q${l + d} ${y - 10} ${r - 17} ${y}`, 7) +
    line(c, `M${l + 17} ${y}Q${l + d} ${y - 10} ${r - 17} ${y}`, 3) +
    lens(l, 1) +
    lens(r, -1)
  );
}
function hat(item, id) {
  if (!item?.i) return "";
  const [a, b, c] = tones[item.tone],
    i = item.i;
  const hatBase =
    shape(a, "M39 38Q41 8 79 8Q118 9 121 40Z") +
    shape(b, "M37 30Q81 25 122 30L126 41Q79 33 34 41Z") +
    line(cream, "M49 24Q58 12 78 13");
  const bow =
    double(shape(a, "M80 29Q36-9 44 24Q37 54 80 29Z") + line(b, "M73 28L55 23", 3)) + badge(80, 29, c);
  const art = () => {
    switch (i) {
      case 25:
        return (
          hatBase +
          double(
            dot(c, 61, 28, 17) + dot("#276378", 61, 28, 12) + line(cream, "M54 25L64 19M56 30L67 23", 2.6),
          ) +
          shape(b, "M75 26H85V32H75Z")
        );
      case 26:
        return (
          shape(a, "M29 36V15H85V36H91V22H133V36Z") +
          shape(b, "M32 35H130V41H32Z") +
          double(dot(c, 48, 41, 8) + dot(c, 70, 41, 8)) +
          shape(c, "M64 23H75V31H64ZM99 26H108V32H99ZM115 26H124V32H115Z") +
          dot(c, 40, 26, 7) +
          shape(b, "M45 17H54L58 6H41Z")
        );
      case 27:
        return (
          shape(b, "M49 41L45 9Q79 2 115 9L110 41Z") +
          shape(a, "M46 22H113V36H46Z") +
          shape("#ffd883", "M22 39Q80 32 137 39Q148 47 102 45H56Q11 46 22 39Z") +
          jewel(80, 22, cream) +
          double(dot("#ed2d65", 49, 10, 6))
        );
      case 28:
        return (
          shape(a, "M36 38Q25 7 46 17L63 24 81 6 98 24 113 15Q135 10 122 38Z") +
          shape(b, "M37 31Q80 22 123 31L121 43Q80 35 39 43Z") +
          double(jewel(51, 29, cream, 0.62)) +
          jewel(81, 22, "#de285c", 1.3) +
          line(cream, "M60 35H72M89 33H110")
        );
      case 1:
        return (
          shape(a, "M41 29C33 12 70 3 97 9Q135 17 121 33L56 43Z") +
          shape(b, "M46 32Q91 35 116 28L119 37 52 44Z") +
          badge(77, 9, c) +
          jewel(104, 29, c, 0.8)
        );
      case 2:
        return (
          shape("#fff3d1", "M43 43Q25 38 52 29Q45 16 73 20Q79 8 96 20Q126 18 112 32Q140 44 106 44Z") +
          dot("#e92057", 81, 19, 13) +
          line("#3b803e", "M80 10Q90-1 101 9", 3) +
          shape("#82d765", "M88 6Q101 0 108 13Q96 14 88 6Z") +
          dot("#fff0b2", 77, 15, 3, "none")
        );
      case 3:
        return (
          shape(b, "M53 39L47 9Q78 2 113 9L107 41Z") +
          shape(a, "M51 24H109V34H52Z") +
          shape(b, "M30 38Q76 27 130 38Q135 46 80 44Q27 47 30 38Z") +
          jewel(82, 24, c)
        );
      case 4:
        return (
          shape(a, "M41 39 33 12 59 23 79 5 97 23 126 12 119 39Z") +
          shape(b, "M40 31Q78 27 120 31V42Q83 37 40 42Z") +
          badge(80, 29, c) +
          double(badge(36, 13, "#ff4f7b"))
        );
      case 5:
        return (
          shape(a, "M42 34Q12 18 72 7Q82 4 107 12Q145 22 115 35Z") +
          shape(b, "M44 29H118Q116 48 60 43L39 37Z") +
          jewel(79, 22, c)
        );
      case 6:
        return (
          shape(a, "M79 37Q19 45 37 12Q64 4 79 37Z") +
          shape("#81be42", "M76 32Q77-2 121 10Q117 39 76 32Z") +
          line(b, "M44 18L76 34 107 15M78 31V48", 3)
        );
      case 7:
        return hatBase + shape(a, "M67 34Q131 26 137 42Q85 40 70 46Z") + line(cream, "M92 35H123");
      case 8:
        return group("translate(5 -4) rotate(-10 80 24)", bow) + double(dot(c, 53, 18, 3, "none"));
      case 9:
        return hatBase + double(dot(a, 42, 29, 13) + dot(cream, 43, 29, 6, b)) + badge(80, 9, c);
      case 10:
        return (
          double(shape(a, "M80 41Q34 42 22 10L45 19 40 10Q74 10 80 41Z") + line(b, "M42 22Q51 32 73 35")) +
          jewel(80, 33, c)
        );
      case 11:
        return (
          shape(b, "M39 42Q40 7 90 6Q117 5 134 22L102 18 113 42Z") +
          jewel(132, 28, c) +
          jewel(74, 28, c, 0.7) +
          line(a, "M47 34L107 31", 5)
        );
      case 12:
        return hatBase + shape(c, "M67 39V15H95V39Z") + dot(a, 81, 27, 9) + dot(cream, 78, 23, 4, "none");
      default: {
        const k = i - 13;
        const motif = [
          star,
          "M-11-2Q-4-12 0-5Q5-12 11-2Q10 4 0 10Q-10 4-11-2Z",
          "M-10-5H10L8 7H-8Z",
          "M-12 1Q0-17 12 1H0V10",
          "M-8-7Q0-13 2-6Q10-9 9 1Q12 9 0 9Q-11 10-8-7",
          "M-9 1 0-12 10 1 0 12Z",
          "M0-12V12M-10 6L10-6M-10-6 10 6",
          "M0-11 9 0 0 11-9 0Z",
          "M-10 10Q-14-12 10-10Q15 7-10 10Z",
          "M-13-7-3-4 0-10 3-4 13-7 10 4 0 10-10 4Z",
          "M-7-10H7L10 4 0 11-10 4Z",
          "M-11-3H11V10H-11ZM0-10V10",
        ][k];
        return (
          (k === 11
            ? shape(a, "M38 34Q72-8 127 18L125 33 102 20 110 38Z") +
              dot(cream, 125, 33, 10) +
              shape(cream, "M39 30H113L117 43H36Z")
            : hatBase) + group("translate(81 22)", shape(c, motif, "#562d39", 2))
        );
      }
    }
  };
  const dy = [0, 0, 0, 0, 5, 0, -2, 0, 7, 0][id];
  return group(`translate(0 ${dy}) rotate(${i % 2 ? -7 : 5} 80 30)`, art());
}
function jacket(item) {
  if (!item?.i) return "";
  const [a, b, c] = tones[item.tone],
    i = item.i;
  if (i === 25)
    return (
      shape(b, "M9 166Q4 126 45 116L79 148 115 116Q156 128 151 166Z") +
      double(shape(a, "M43 110L78 150 61 146 47 166 42 142 20 155Z") + line(c, "M23 152L44 130", 3)) +
      jewel(80, 149, c, 0.87)
    );
  if (i === 26)
    return (
      shape(b, "M9 166L27 132L78 142 135 125 154 166Z") +
      double(shape(a, "M14 158Q33 123 62 138L79 161 51 140 46 155Z") + jewel(38, 149, c, 0.66)) +
      jewel(80, 150, a)
    );
  const shapeOf = [
    "M11 164Q12 133 41 127L80 147 119 127Q149 134 149 164Z",
    "M5 166L19 138 43 129 80 148 118 129 142 138 155 166Z",
    "M11 165Q2 129 41 130L81 145 122 130Q156 130 149 165Z",
  ][i % 3];
  return (
    shape(b, shapeOf) +
    double(
      shape(a, i % 2 ? "M23 134 47 126 74 164H53L44 149H28L35 141Z" : "M28 135 47 127 76 164H60Z") +
        line(c, "M20 142L15 154M26 141L22 152", 2.4),
    ) +
    (i <= 12 ? badge(80, 152, c) : jewel(80, 151, c, 0.9)) +
    double(i % 3 ? line(c, "M38 152L47 161", 3) : badge(35, 148, c))
  );
}
function collar(item) {
  if (!item?.i) return "";
  const [a, b, c] = tones[item.tone],
    i = item.i;
  if (i === 13)
    return (
      double(line(c, "M47 126L79 150", 5)) +
      group(
        "rotate(-10 80 149)",
        shape(a, "M58 140H100V159H58Z") + line(b, "M87 141V159M65 149H80", 3) + jewel(69, 149, cream, 0.49),
      )
    );
  if (i === 14)
    return (
      double(line(a, "M27 124Q51 152 80 149", 3) + jewel(49, 139, cream, 0.6) + jewel(67, 146, c, 0.7)) +
      jewel(80, 149, "#ffab69")
    );
  if ([2, 4, 9].includes(i))
    return (
      double(
        shape(a, i === 4 ? "M80 141Q37 113 45 149L47 160 80 149Z" : "M80 143Q37 117 53 147Q42 171 80 149Z") +
          line(b, "M76 146L56 143", 3),
      ) + badge(80, 146, c)
    );
  if (i === 8)
    return Array.from({ length: 9 }, (_, n) =>
      badge(28 + 13 * n, 150 - 1.4 * (n - 4) ** 2, n % 2 ? a : c),
    ).join("");
  if (i === 11) return shape(a, "M67 138H93L86 149 97 162H63L74 149Z") + line(b, "M78 151L74 159");
  if (i === 12 || i === 3)
    return (
      double(line(c, "M43 126L80 152", 4)) +
      dot(a, 80, 147, 12) +
      dot(c, 80, 147, 9, b, 1.5) +
      (i === 12 ? line(b, "M80 140V147L86 149", 2.5) : jewel(80, 147, b, 0.65))
    );
  if (i === 6)
    return (
      double(shape(a, "M80 145Q78 125 43 136Q61 158 80 145Z") + line(b, "M52 138L78 145")) + badge(80, 145, c)
    );
  return (
    shape(a, "M36 126Q80 149 124 126L118 144Q78 165 40 143Z") +
    line(c, "M44 137Q80 155 115 137", 3) +
    (i === 7 || i === 5
      ? shape(b, "M48 135L81 162 113 135Q79 153 48 135Z")
      : shape(b, "M40 138L26 160 52 156 61 143Z") + badge(52, 142, c))
  );
}
export const headGear = (outfit, id) => (outfit ? hat(outfit.hat, id) + specs(outfit.eyes, id) : "");
export const shoulders = (outfit) => (outfit ? jacket(outfit.coat) + collar(outfit.neck) : "");
