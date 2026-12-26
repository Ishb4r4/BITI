import { clockThemes, clockAnswer, liesAt, positions } from "../src/clockwork.mjs";
import { decodeLook, nick } from "../src/wardrobe.mjs";
import { portrait } from "./night-faces.js";
import { icon, scene } from "./night-art.js";
import { clueText, report, watchName, goal } from "./clock-board.js";
import { btn, wrap, pressed, label, dialArt, dialColour, disabled, gifts, notice } from "./club-art.js";
import { linkBox } from "./friends.js";
import { drawing, matrix, savePicture } from "./postcard.js";
import { printableLink, cardSheet } from "./club-card.js";

const who = (x) => portrait(x.avatar, "happy", decodeLook(x.look));
const title = (tr) => tr("Cadê o minuto?", "Where’s the minute?");
export function pocketCasePage(s, o) {
  const { tr } = o,
    { sender, pz, choice, composer, solved, code, wrong } = s;
  const answer = clockAnswer(pz),
    shown = solved || s.reveal,
    bad = shown ? liesAt(pz, answer) : [];
  const canPick = !composer && !solved;
  const legend = tr(
    "O número da etiqueta é a resposta. O círculo mostra a hora.",
    "Answer with the tag number. The circle shows the hour.",
  );
  const feedback = solved
    ? tr("Acertou!", "Got it!")
    : s.reveal
      ? tr("Só para você", "For your eyes only")
      : wrong
        ? tr("O minuto escapou. Tente outro.", "The minute got away. Try again.")
        : composer
          ? tr(
              "Uma imagem que se joga no papel ou nos comentários.",
              "A puzzle to play on paper or in the comments.",
            )
          : tr("Em qual relógio está o minuto?", "Which watch has the missing minute?");
  return `<div class="press-box">
 <div class="mini-mystery"><span>${who(sender)}</span><div><div class="overline">${nick(sender.name, tr)} · BITI</div><h3>${title(tr)}</h3></div></div>
 ${composer ? `<div class="trio press-buttons">${wrap([0, 1, 2], (i) => btn("severity:" + i, [tr("Sem mentira", "No lies"), tr("1 mentira", "1 lie"), tr("2 mentiras", "2 lies")][i], "soft", pressed(i === pz.lies)))}</div>` : ""}
 <div class="clock-table">
 <div class="panel-clocks tag-grid">${wrap(positions, (i) => {
   const v = pz.faces[i],
     cls =
       "watch-cell" + (shown && i === answer ? " match-beam" : "") + (wrong && choice === i ? " sealed" : "");
   const body =
     dialArt(clockThemes[pz.theme][Math.floor(v / 3)], (v % 3) + 1) + `<b class="ticket-number">${i + 1}</b>`;
   const name = label(i + 1 + " · " + watchName(pz, i, tr));
   return canPick
     ? btn("guessbox:" + i, body, cls, pressed(i === choice) + " " + name)
     : `<div class="${cls}" role="img" ${name}>${body}</div>`;
 })}</div>
 <div class="written">
 <div class="clock-goal">${icon("eye")}<strong>${report(pz.lies, tr)}</strong></div>
 <div class="clock-clues">${wrap(pz.rules, (r, i) => `<div class="rule${!shown ? "" : bad.includes(i) ? " off" : " ok"}"><b>${clueText(r, pz, tr)}</b>${shown ? icon(bad.includes(i) ? "x" : "check") : ""}</div>`)}</div>
 <p class="press-response" role="status" tabindex="-1">${feedback}${shown ? `<b>№ ${answer + 1} · ${watchName(pz, answer, tr)}</b><small>${bad.length ? (bad.length === 1 ? tr("Pista falsa", "False clue") : tr("Pistas falsas", "False clues")) + " · " + bad.map((i) => clueText(pz.rules[i], pz, tr)).join(" + ") : tr("Todas as pistas conferem.", "All clues match.")}</small>` : ""}</p>
 ${canPick ? btn("sendguess", choice >= 0 ? tr("Escolho o nº ", "Pick #") + (choice + 1) : tr("Escolha um relógio", "Pick a watch"), "sun wide", disabled(choice < 0 || wrong)) : ""}
 ${composer ? `<div class="duet">${btn("shuffle", icon("retry") + tr("Outro", "Remix"))}${btn("peek", s.reveal ? tr("Esconder", "Hide answer") : tr("Ver solução", "See answer"))}</div>` : ""}
 </div></div>
 ${
   composer
     ? `${btn("savepuzzle", icon("camera") + tr("Salvar imagem do enigma", "Save puzzle image"), "sun wide")}
 <small class="footnote">${tr("A solução nunca sai na imagem. Seus amigos respondem com um número.", "The picture never gives away the answer. Friends reply with one number.")}</small>
 ${btn("copyalt", icon("book") + tr("Copiar texto alternativo", "Copy alt text"), "soft wide")}
 ${linkBox(code, o)}`
     : solved
       ? `${gifts(s.prize, tr)}
 ${btn("press", tr("Minha vez de desafiar", "Make one in return") + icon("arrow"), "sun wide")}`
       : notice("ticket", legend)
 }
 </div>`;
}

// Render the clues from the numbered board. A player's guess and the secret
// answer never enter this renderer, even if they are visible on screen.
export async function pocketPoster({ sender, pz, code }, tr, invite) {
  const list = clockThemes[pz.theme];
  const path = printableLink(invite, code);
  const [city, face, ...signs] = await Promise.all([
    drawing(scene()),
    drawing(who(sender)),
    ...list.map((id) => drawing(icon(id).replaceAll("currentColor", "#fff0af"))),
    document.fonts.ready,
  ]);
  const { ctx, result, caption, paint, disk, ink, red, cream, gold } = cardSheet(city);
  const write = (text, x, y, max, size, color = cream, serif = false) =>
    caption(text, x, y, max, size, color, serif, 830, "left");
  const circle = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  disk(face, 174, 161, 103, "#16726b");
  write("BITI  •  " + nick(sender.name, tr), 316, 101, 672, 44, gold);
  write(title(tr), 312, 188, 694, 83, cream, true);
  paint(54, 306, 972, 677, 38, cream, gold, 6);
  const hues = list.map(dialColour);
  for (const i of positions) {
    const f = pz.faces[i],
      j = Math.floor(f / 3);
    const x = 174 + (i % 3) * 191,
      y = 448 + 196 * Math.floor(i / 3);
    paint(x - 88, y - 95, 176, 177, 25, "#271c3b");
    circle(x, y - 11, 75, "#d98c4a");
    circle(x, y - 13, 72, "#ffdb88");
    circle(x, y - 13, 66, hues[j]);
    for (let t = 0; t < 12; t++)
      circle(
        x + Math.cos((t * Math.PI) / 6) * 57,
        y - 13 + Math.sin((t * Math.PI) / 6) * 57,
        t % 3 ? 2 : 3.4,
        gold,
      );
    ctx.drawImage(signs[j], x - 43, y - 56, 86, 86);
    paint(x - 91, y - 101, 57, 57, 15, red, cream, 4);
    caption(String(i + 1), x - 62, y - 70, 46, 43, "#fff", false, 900);
    paint(x - 45, y + 36, 91, 50, 21, gold, "#432045", 4);
    caption(1 + (f % 3) + "h", x, y + 64, 80, 40, ink, false, 920);
  }
  paint(659, 342, 335, 91, 21, red);
  caption(report(pz.lies, tr), 826, 388, 304, 42, "#fff", false, 895);
  const step = (934 - 465) / pz.rules.length;
  pz.rules.forEach((r, i) => {
    const cy = 458 + (i + 0.5) * step;
    paint(659, cy - 38, 335, 76, 17, i % 2 ? "#efd5ad" : "#f8deb2");
    caption(clueText(r, pz, tr), 826, cy + 1, 308, 43, ink);
  });
  paint(54, 1012, 972, 266, 34, "#10233e", gold, 3);
  write(goal(tr), 96, 1080, 611, 59, gold, true);
  write(tr("Use o número da etiqueta.", "Use the tag number."), 99, 1151, 623, 41);
  write(path === code ? "BITI  ·  " + code : "ishb4r4.github.io/BITI/", 99, 1223, 608, 34, "#92ffe5");
  paint(756, 1025, 243, 241, 19, "#fff");
  matrix(ctx, path, 877, 1146, 233);
  return result;
}
export async function savePocketPoster(s, tr, url) {
  const canvas = await pocketPoster(s, tr, url);
  await savePicture(canvas, "BITI-" + s.code + ".png");
}
