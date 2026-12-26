// A personal, local 4:5 export. No upload, identity, private links or solutions.
// Reuse the game's character painter, typefaces and ticket press.
import { drawing, matrix, round, savePicture } from "./postcard.js";
import { portrait } from "./night-faces.js";
import { nick, decodeLook } from "../src/wardrobe.mjs";
import { scene, icon } from "./night-art.js";
import { rankCompare, points, finalTime, receipt } from "../src/clockwork.mjs";
import { nowTime } from "./club-art.js";

export function printableLink(invite, code) {
  return invite.startsWith("https://") &&
    invite.endsWith("#" + code) &&
    new URL(invite).origin === new URL(__PUBLIC_URL__).origin &&
    new URL(invite).pathname === new URL(__PUBLIC_URL__).pathname
    ? invite
    : code;
}
export function cardSheet(city) {
  const result = document.createElement("canvas");
  result.width = 1080;
  result.height = 1350;
  const ctx = result.getContext("2d"),
    ink = "#241933",
    red = "#a91750",
    cream = "#fff3d1",
    gold = "#ffce6d",
    teal = "#11605f";

  const paint = (x, y, w, h, r, bg, line, width = 4) => {
    round(ctx, x, y, w, h, r);
    ctx.fillStyle = bg;
    ctx.fill();
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  };
  const caption = (txt, x, y, w, px, fg, serif = false, weight = 820, align = "center") => {
    ctx.fillStyle = fg;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    const type = serif ? "Fraunces" : "Inter Tight";
    do {
      ctx.font = weight + " " + px-- + "px '" + type + "',sans-serif";
    } while (ctx.measureText(txt).width > w && px > 16);
    ctx.fillText(txt, x, y, w);
  };
  const disk = (img, x, y, r, tone) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(img, x - r, y - r + 10, r * 2, r * 2);
    ctx.restore();
  };
  const midway = (s, y, px, fill, serif) => caption(s, 540, y, 900, px, fill, serif);
  const sky = ctx.createLinearGradient(0, 0, 0, 1000);
  sky.addColorStop(0, "#0b1b3a");
  sky.addColorStop(0.5, "#562459");
  sky.addColorStop(1, "#c9375e");
  ctx.fillStyle = "#111731";
  ctx.fillRect(0, 0, 1080, 1350);
  paint(23, 24, 1034, 1302, 49, sky, gold, 4);
  ctx.save();
  round(ctx, 36, 37, 1008, 1276, 38);
  ctx.clip();
  ctx.drawImage(city, 0, 98, 1080, 612);
  const film = ctx.createLinearGradient(0, 70, 0, 612);
  film.addColorStop(0, "#040e2ad1");
  film.addColorStop(0.6, "#150f2682");
  film.addColorStop(1, "#40183816");
  ctx.fillStyle = film;
  ctx.fillRect(0, 40, 1080, 694);
  ctx.restore();
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = i % 3 ? "#d7fdf7" : "#ffeca7";
    ctx.beginPath();
    ctx.arc(72 + ((i * 223) % 931), 65 + ((i * 119) % 333), (i % 4) + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  return { ctx, result, caption, paint, disk, midway, ink, red, cream, gold, teal };
}
export async function scoreCard({ a, b }, tr, invite) {
  const code = receipt(a, b),
    web = printableLink(invite, code) !== code;
  const team = a.mode === "pair",
    player = (x) => drawing(portrait(x.avatar, "happy", decodeLook(x.look)));
  const [city, face, other, wing] = await Promise.all([
    drawing(scene()),
    player(a),
    b ? player(b) : player({ avatar: a.avatar === 9 ? 0 : 9 }),
    drawing(icon(team ? "duo" : "bolt")),
    document.fonts.ready,
  ]);
  const { ctx, result, caption, paint, disk, midway, ink, red, cream, gold, teal } = cardSheet(city);
  paint(86, 76, 199, 79, 26, gold);
  caption("BITI", 184, 121, 181, 62, ink, true, 900);
  caption(
    team ? tr("CORREIO PARTIDO", "SPLIT MAIL") : tr("POR UM SEGUNDO", "BY A SECOND"),
    979,
    96,
    606,
    35,
    gold,
    false,
    870,
    "right",
  );
  caption(nowTime(a.day) + "  ·  " + (team ? "CO-OP" : "PvP"), 979, 142, 568, 30, cream, false, 730, "right");
  const title = b
    ? team
      ? tr("Entrega completa!", "Delivered!")
      : rankCompare(a, b) === 0
        ? tr("Deu empate!", "A tie!")
        : nick((rankCompare(a, b) < 0 ? a : b).name, tr) + tr(" venceu!", " wins!")
    : team
      ? tr("Falta a sua metade.", "I need your half.")
      : tr("Bate meu tempo?", "Beat my time?");
  midway(title, 249, 92, cream, true);
  disk(face, 316, 494, 156, "#15686d");
  disk(other, 764, 494, 156, "#8b214d");
  paint(492, 443, 96, 96, 48, gold, ink);
  ctx.drawImage(wing, 508, 459, 64, 64);
  paint(62, 676, 956, 598, 32, cream, "#f0a358", 6);
  const badge = (x, cx) => {
    caption(nick(x.name, tr), cx, 746, 415, 57, red, true);
    caption(points(x) + " pts", cx, 821, 410, 56, ink);
    const count = x.misses + " " + tr(x.misses === 1 ? "erro" : "erros", x.misses === 1 ? "miss" : "misses");
    caption(finalTime(x.ms) + "  ·  " + count, cx, 881, 410, 35, teal);
  };
  badge(a, 301);
  if (b) badge(b, 779);
  else {
    caption(tr("Você", "You"), 779, 746, 409, 57, red, true);
    caption("?  ?  ?", 779, 821, 390, 55, ink);
    caption(
      team ? tr("Dois relógios", "Two watches") : tr("Três relógios", "Three watches"),
      779,
      881,
      400,
      35,
      teal,
    );
  }
  paint(538, 718, 4, 188, 2, "#ce9965");
  ctx.strokeStyle = "#b98d63";
  ctx.setLineDash([10, 13]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(87, 935);
  ctx.lineTo(992, 935);
  ctx.stroke();
  ctx.setLineDash([]);
  const line = b
    ? team
      ? points(a) + points(b) + tr(" pts em dupla", " team points")
      : tr("Placar do duelo", "Match result")
    : team
      ? tr("Abra a minha carta", "Open my letter")
      : tr("Sua vez de investigar", "Your turn to investigate");
  caption(line, 117, 1013, 551, 47, ink, true, 900, "left");
  const help = web
    ? tr("Aponte a câmera para o QR.", "Scan the QR with your camera.")
    : tr("BITI 2.0 → Duelo → Abrir", "BITI 2.0 → Play → Open");
  caption(help, 117, 1083, 552, 38, teal, false, 750, "left");
  caption(
    web ? "ishb4r4.github.io/BITI/" : tr("Cole o código do QR ou digite", "Paste the QR code or enter"),
    117,
    1147,
    548,
    32,
    ink,
    false,
    600,
    "left",
  );
  if (!web) {
    const lines = code.match(/.{1,31}/g);
    lines.forEach((s, i) => caption(s, 117, 1194 + i * 33, 552, 29, red, false, 765, "left"));
  }
  paint(693, 960, 292, 292, 24, "#fff");
  matrix(ctx, web ? invite : code, 839, 1106, 279);
  return result;
}
export async function saveScoreCard(s, tr, invite) {
  const canvas = await scoreCard(s, tr, invite);
  await savePicture(canvas, "BITI-" + (s.a.mode === "pair" ? "coop" : "duel") + ".png");
}
