// The last four taps bring back the four-note phrase from the train.
// The score is playable as light, text or sound. No timing test or penalty.
import { cake, icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { btn, disabled, gifts, label, wrap } from "./club-art.js";
import { wearing, gear, nick } from "../src/wardrobe.mjs";

export const call = "ACBA";
export const newParty = () => ({ cursor: 0, wrong: false, playing: false, finish: false, reward: null });
export function answerNote(jam, i) {
  if (jam.playing || jam.finish || !Number.isInteger(i) || i < 0 || i > 2) return;
  jam.wrong = "ABC"[i] !== call[jam.cursor];
  if (!jam.wrong) jam.cursor++;
  jam.finish = jam.cursor === call.length;
}
const notes = ["moon", "star", "heart"];
const accent = ["#56f2df", "#ffd278", "#ff879d"];
const confetti = () =>
  wrap(
    Array.from({ length: 29 }, (_, i) => i),
    (i) =>
      `<i style="--rot:${i * 67}deg;--x:${(i * 43) % 101}%;--y:${(i * 19) % 87}%;--dot:${accent[i % 3]};--late:${(i % 6) * 0.12}s"></i>`,
  );
export function partyScene(jam, { p, tr }) {
  const roof = p.choice === 1,
    done = jam.finish;
  const stage = roof ? tr("No teto do trem", "On the train roof") : tr("Na plataforma", "On the platform");
  const guest = p.avatar === 9 ? 2 : p.avatar;
  const sound = tr(
    "Siga as luzes e toque a senha do bolo. Não precisa correr.",
    "Follow the lights and play the cake code. Take your time.",
  );
  const caps = [tr("Lua", "Moon"), tr("Estrela", "Star"), tr("Coração", "Heart")];
  const help = jam.playing
    ? tr("Observe os quatro sinais…", "Watch for four signs…")
    : jam.wrong
      ? tr("Essa foi uma nota de soluço! Tente a luz acesa.", "A musical hiccup! Try the one that’s lit.")
      : tr("Toque em ", "Tap ") + caps["ABC".indexOf(call[jam.cursor])] + " · " + (jam.cursor + 1) + "/4";
  const special = done ? { ...wearing(p, 9), hat: gear.maestro } : wearing(p, 9);
  return `<div class="concert ${roof ? "rooftop" : "platform"}${done ? " candles" : ""}">
 <div class="overline">${stage} · ${done ? "00:00" : "23:59"}</div>
 <h3>${done ? tr("Um minuto só pra você", "One minute just for you") : tr("A senha do bolo", "The cake code")}</h3>
 <div class="party-stage" aria-hidden="true">
 <div class="stage-moon"></div><div class="party-skyline"></div>
 <div class="bunting">${wrap(Array.from({ length: 13 }), (_, i) => `<b style="background:${accent[i % 3]};transform:translateY(${10 - (i - 6) ** 2 * 0.49}px) rotate(${12 - 2 * i}deg)"></b>`)}</div>
 <div class="applause">${done ? confetti() : ""}</div>
 <div class="choir">
 ${portrait(guest, "happy", wearing(p, guest))}
 ${portrait(9, done ? "happy" : "caught", special)}
 ${portrait(guest === 0 ? 3 : 0, "happy", wearing(p, guest === 0 ? 3 : 0))}
 </div><div class="banquet"></div><div class="big-cake">${cake}</div></div>
 ${
   done
     ? `<p class="narration">${tr("“", "“") + nick(p.name, tr) + tr(", eu achei o minuto. Estava guardado pra gente!” Biti te dá a última fatia. Tem um garfo a mais.", ", I found the minute. They saved it for us!” Biti gives you the last slice. It comes with two forks.")}</p>
 ${gifts(jam.reward, tr)}
 <div class="duet">${btn("againparty", icon("retry") + tr("Bis!", "Encore!"))}${btn("equip:maestro", tr("Usar cartola", "Wear top hat"), "sun")}</div>
 ${btn("express", icon("book") + tr("Ver álbum", "See album"), "text-link")}${btn("arena", icon("duo") + tr("Jogar em dupla", "Team up"), "text-link")}`
     : `<p>${sound}</p>
 <div class="cake-melody" role="img" aria-label="${[...call].map((n) => caps["ABC".indexOf(n)]).join(", ")}">
 ${wrap([...call], (n, i) => `<i class="${i < jam.cursor ? "done" : i === jam.cursor && !jam.playing ? "lit" : ""}" style="--dot:${accent["ABC".indexOf(n)]}">${icon(notes["ABC".indexOf(n)])}</i>`)}</div>
 <div class="conduct" role="status">${help}</div>
 <div class="trio keys">${wrap(caps, (title, i) => btn("piano:" + i, icon(notes[i]) + title, "soft", `style="--dot:${accent[i]}" ${disabled(jam.playing)}`))}</div>
 ${btn("listen", icon(jam.playing ? "stop" : "sound") + (jam.playing ? tr("Parar", "Stop") : tr("Ver e ouvir", "Watch and listen")), "sun wide")}
 <small class="footnote">${tr("Também dá para tocar com as teclas 1, 2 e 3.", "You can also play with keys 1, 2 and 3.")}</small>`
 }
 </div>`;
}
