/*! QR Code Generator for JavaScript
Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
// Local printable evidence. Receives a case, never the player's answer.
import qrcode from "qrcode-generator";
import { passenger, statement } from "../src/night-cases.mjs";
import { scene, icon, seal, cake } from "./night-art.js";
import { portrait } from "./night-faces.js";

const ink = "#241a31",
  navy = "#121631",
  pink = "#ba1650",
  cream = "#fff1cc",
  gold = "#ffd27b",
  green = "#125b60";
export async function drawing(svg) {
  let source = svg.replaceAll("currentColor", ink);
  if (!source.includes("xmlns="))
    source = source.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  const [, w, h] = source.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  source = source.replace("<svg ", `<svg width="${w * 3}" height="${h * 3}" `);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  await img.decode();
  return img;
}
export function matrix(ctx, url, cx, cy, side) {
  const qr = qrcode(0, "M");
  qr.addData(url, "Byte");
  qr.make();
  const n = qr.getModuleCount(),
    s = Math.floor(side / (n + 8));
  const left = Math.round(cx - ((n + 8) * s) / 2),
    top = Math.round(cy - ((n + 8) * s) / 2);
  ctx.fillStyle = "#fff";
  ctx.fillRect(left, top, (n + 8) * s, (n + 8) * s);
  ctx.fillStyle = "#0e132a";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (qr.isDark(y, x)) ctx.fillRect(left + (x + 4) * s, top + (y + 4) * s, s, s);
}
export function round(ctx, x, y, w, h, r) {
  const a = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + a, y);
  ctx.arcTo(x + w, y, x + w, y + h, a);
  ctx.arcTo(x + w, y + h, x, y + h, a);
  ctx.arcTo(x, y + h, x, y, a);
  ctx.arcTo(x, y, x + w, y, a);
  ctx.closePath();
}
export async function drawTicket(c, book, tr, url, { wide = false } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = wide ? 630 : 1500;
  const g = canvas.getContext("2d");
  const name = (id) => passenger(id, tr);
  const [emblem, town, bit, arrow, slice, faces] = await Promise.all([
    drawing(seal),
    drawing(scene()),
    drawing(portrait(9, "happy")),
    drawing(icon("arrow")),
    drawing(cake),
    Promise.all(c.cast.map((id) => drawing(portrait(id)))),
  ]);
  const icons = new Map();
  if (c.kind === "photo")
    await Promise.all(
      [...new Set([...c.before, ...c.after])].map(async (k) => icons.set(k, await drawing(icon(k)))),
    );
  await document.fonts.ready;
  const fill = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const card = (x, y, w, h, r, background, edge, width = 2) => {
    round(g, x, y, w, h, r);
    g.fillStyle = background;
    g.fill();
    if (edge) {
      g.lineWidth = width;
      g.strokeStyle = edge;
      g.stroke();
    }
  };
  const font = (size, weight = 760, display = false) => {
    g.font =
      weight + " " + size + "px " + (display ? '"Fraunces",Georgia,serif' : '"Inter Tight",Arial,sans-serif');
  };
  function text(value, x, y, size, width, color, display = false, weight = 760, align = "center") {
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillStyle = color;
    font(size, weight, display);
    const ww = g.measureText(value).width;
    if (ww > width) font(Math.floor((size * width) / ww), weight, display);
    g.fillText(value, x, y, width);
  }
  function gradient(y1, y2, ...colors) {
    const bg = g.createLinearGradient(0, y1, 0, y2);
    colors.forEach((col, i) => bg.addColorStop(i / (colors.length - 1), col));
    return bg;
  }
  function mug(i, x, y, size) {
    const r = size * 0.2;
    card(x, y, size, size, r, gradient(y, y + size, "#ffe589", "#ff9c55", "#cf3c4d"), gold, 5);
    g.save();
    round(g, x, y, size, size, r);
    g.clip();
    g.drawImage(faces[i], x + size * 0.03, y + size * 0.06, size * 0.94, size * 0.94);
    g.restore();
  }
  function brand(x, y, size) {
    g.drawImage(emblem, x, y - size / 2, size, size);
    text("BITI", x + size * 1.13, y + 1, size * 0.82, 245, cream, true, 900, "left");
  }
  function brass(y) {
    fill(0, y, 1200, 18, "#692639");
    fill(0, y + 2, 1200, 5, gold);
    fill(0, y + 12, 1200, 2, "#ffb942");
  }
  fill(0, 0, 1200, canvas.height, navy);
  fill(0, 0, 1200, 415, gradient(0, 415, "#101739", "#333666", "#d77976"));
  g.drawImage(town, -90, 65, 1380, 350);
  if (wide) {
    fill(0, 0, 1200, 414, "#15143335");
    brand(65, 78, 78);
    text(tr("LINHA DA MEIA-NOITE", "THE MIDNIGHT LINE"), 1135, 81, 28, 596, gold, false, 780, "right");
    text(c.title, 600, 198, 90, 1050, cream, true, 860);
    text(c.hook, 600, 279, 34, 815, cream, false, 640);
    fill(0, 369, 1200, 261, gradient(369, 630, "#115760", "#11324a"));
    brass(354);
    brass(610);
    for (let i = 0; i < 3; i++) {
      const x = 310 + i * 290;
      mug(i, x - 105, 323, 210);
      card(x - 110, 516, 220, 58, 12, ink, gold, 3);
      text(name(c.cast[i]), x, 545, 35, 185, cream, true, 800);
    }
    return canvas;
  }
  brand(65, 74, 74);
  text(tr("LINHA DA MEIA-NOITE", "THE MIDNIGHT LINE"), 1132, 79, 30, 690, gold, false, 820, "right");
  text(c.title, 600, 191, 82, 1060, cream, true, 860);
  const rule = c.hook;
  if (rule.length > 55) {
    const words = rule.split(" ");
    let k = 1;
    while (k < words.length - 1 && words.slice(0, k).join(" ").length < rule.length * 0.45) k++;
    text(words.slice(0, k).join(" "), 600, 266, 35, 970, cream, false, 650);
    text(words.slice(k).join(" "), 600, 311, 35, 960, cream, false, 650);
  } else text(rule, 600, 277, 37, 940, cream, false, 680);
  const panel = 396;
  fill(0, panel, 1200, 734, gradient(panel, 1130, "#14565d", "#103649", "#12192f"));
  brass(panel - 14);
  if (c.kind === "talk") {
    if (c.cast.length === 3) {
      c.cast.forEach((id, i) => {
        const x = 248 + i * 352;
        mug(i, x - 130, 434, 260);
        card(x - 116, 673, 232, 67, 16, ink, gold, 4);
        text(name(id), x, 705, 42, 206, cream, true, 830);
      });
      card(70, 784, 1060, 322, 28, cream, gold, 5);
      c.claims.forEach((claim, i) => {
        const y = 846 + i * 100;
        if (i) fill(111, y - 53, 976, 2, "#cf9f72");
        text(name(claim[0]), 124, y, 43, 208, pink, true, 800, "left");
        text(statement(claim, tr, c.count), 383, y, 45, 690, ink, false, 675, "left");
      });
    } else {
      const step = 682 / c.cast.length;
      card(60, 422, 1080, 701, 25, cream, gold, 5);
      c.claims.forEach((claim, i) => {
        const y = 431 + (i + 0.5) * step,
          side = Math.min(114, step - 18);
        if (i) fill(96, y - step / 2, 1008, 2, "#cf9f72");
        mug(i, 91, y - side / 2, side);
        text(name(claim[0]), 228, y, 39, 165, pink, true, 780, "left");
        text(statement(claim, tr, c.count), 431, y, 42, 670, ink, false, 640, "left");
      });
    }
  } else {
    const photos = c.kind === "photo";
    const total = c.cast.length,
      cols = total > 4 ? 3 : 2,
      rows = Math.ceil(total / cols),
      step = 1024 / cols;
    const ht = (photos ? 598 : 481) / rows;
    if (photos) text(tr("ANTES   →   DEPOIS", "BEFORE   →   AFTER"), 600, 465, 34, 900, cream);
    c.cast.forEach((id, i) => {
      const x = 87 + (i % cols) * step,
        y = (photos ? 503 : 427) + Math.floor(i / cols) * ht;
      const size = Math.min(ht - 46, 110);
      card(x, y, step - 14, ht - 13, 20, cream);
      mug(i, x + 12, y + (ht - 13 - size) / 2, size);
      const cx = x + size + 23 + (step - size - 45) / 2,
        cy = y + ht / 2;
      text(name(id), cx, cy - 39, 35, step - size - 50, ink, true, 805);
      if (photos) {
        g.drawImage(icons.get(c.before[i]), cx - 84, cy, 55, 55);
        g.drawImage(arrow, cx - 18, cy + 9, 36, 36);
        g.drawImage(icons.get(c.after[i]), cx + 29, cy, 55, 55);
      } else
        text(book.notes([id], c.tape.length).join(""), cx, cy + 17, 33, step - size - 47, pink, false, 835);
    });
    if (!photos) {
      card(85, 932, 1027, 177, 25, "#fff1cc");
      text(tr("FITA", "TAPE"), 598, 975, 27, 850, green, false, 860);
      text(c.tape.join("   "), 598, 1045, 53, 962, ink, true, 860);
    }
  }
  brass(1152);
  matrix(g, url, 1006, 1335, 300);
  g.drawImage(bit, 37, 1227, 211, 211);
  if (c.prop === "cake") g.drawImage(slice, 174, 1355, 86, 79);
  const call =
    c.kind === "talk"
      ? tr("Quem está mentindo?", "Who’s lying?")
      : tr("Qual é seu palpite?", "What’s your guess?");
  text(call, 290, 1258, 49, 543, gold, true, 850, "left");
  text(
    tr("Abra o caso pelo QR ou jogue em", "Scan to solve, or play at"),
    290,
    1337,
    30,
    535,
    cream,
    false,
    620,
    "left",
  );
  text(new URL(url).host + new URL(url).pathname, 290, 1391, 32, 541, cream, false, 790, "left");
  return canvas;
}
export async function saveTicket(c, book, tr, url) {
  const result = await drawTicket(c, book, tr, url);
  return savePicture(result, "BITI-" + tr("caso", "case") + ".png");
}
export async function savePicture(result, filename) {
  const file = await new Promise((resolve) => result.toBlob(resolve, "image/png"));
  if (!file) throw Error("No file");
  const link = document.createElement("a");
  const href = URL.createObjectURL(file);
  link.href = href;
  link.download = filename;
  link.rel = "noopener";
  link.target = "_blank";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}
