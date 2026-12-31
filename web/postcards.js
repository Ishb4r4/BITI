// A player can tap any occurrence. After a miss the missing cards react.
// The game only holds the current hand; no score, clock, profile or write.
import { places, colors } from "../src/lanterns.mjs";
import { nameOf } from "./clues.js";
import { shapes } from "./evidence.js";
import { control } from "./atlas.js";
import { icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { pin, pins } from "./luggage.js";
import { landmark } from "./miniatures.js";
import { panorama } from "./landscape.js";

export function postcards(game, tr) {
  const { windows, solved, round, wrong } = game;
  const last = wrong.at(-1);
  const finish = solved && round === 2;
  const towns = [
    [0, 1, 2],
    [3, 6, 8],
    [12, 13, 14],
  ][round];
  const caption = tr("Figurinha fugitiva", "The stowaway");
  const instruction = solved
    ? tr("Nos três cartões!", "On all three cards!")
    : tr("Toque na figura que aparece nos três cartões.", "Tap the picture that appears on all three cards.");
  const remark = solved
    ? finish
      ? tr("Três de três! O trem já pode partir.", "All three! All aboard!")
      : tr("Carimbei os três! Vamos de novo?", "All stamped! Ready for another?")
    : last
      ? tr("Veja onde faltou. Tente outra figura.", "See where it’s missing. Try another.")
      : [
          tr("Pode tocar em qualquer cartão.", "You can tap any card."),
          tr("Um cartão perdeu as cores. Compare as sombras.", "One card lost its colors. Check the shapes."),
          tr(
            "Viraram as figuras! Ache a que viajou nos três.",
            "The pictures turned! Find the one on all three.",
          ),
        ][round];
  const rows = windows
    .map((line, i) => {
      const town = towns[i],
        label = tr(...places[town].name),
        shade = round > 0 && i === 1;
      const absent = last && !solved && !line.includes(last);
      const badge = absent ? icon("x") : solved ? icon("check") : "";
      const art = line
        .map((item, k) => {
          const key = i * line.length + k;
          const hit = item === solved,
            miss = wrong.includes(item);
          const name = shade && !hit && !miss ? shapes([item], tr) : nameOf(item, tr);
          const cls = "pc-pin" + (hit ? " ok" : miss ? " off" : "");
          const transform = round === 2 ? ((i * 5 + k * 3 + game.seed) % 4) * 90 : 0;
          return control(
            "card-" + key,
            `<span class="pc-rotate" style="--tilt:${transform}deg">${pin(item)}</span>${hit ? icon("check") : miss ? icon("x") : ""}`,
            cls,
            label +
              ". " +
              name +
              (hit ? tr(". Encontrada", ". Matched") : miss ? tr(". Descartada", ". Ruled out") : ""),
            solved || miss ? "disabled" : i === 0 ? 'aria-keyshortcuts="' + (k + 1) + '"' : "",
          );
        })
        .join("");
      return `<section aria-label="${label}" class="pc-card${shade ? " shade" : ""}${absent ? " missing" : ""}" style="--paper:#${colors[town][0]};--shine:#${colors[town][1]};--step:${i}">
       <span class="pc-mark" aria-hidden="true">${landmark(places[town].mark)}${badge}</span>${art}
    </section>`;
    })
    .join("");
  const reward = solved
    ? control(
        "post-next",
        (finish ? tr("Jogar de novo", "Play again") : tr("Próxima", "Next")) + icon("arrow"),
        "lx-go",
      )
    : "";
  return (
    pins +
    `<section class="pc-scene" data-lamp="lit" data-round="${round}" data-hit="${!!solved}">
    ${panorama(towns[0])}
    <div class="lx-bar">
      ${control("post-back", icon("back") + tr("Voltar", "Back"), "lx-leave")}
      <span>${tr("Bônus", "Bonus")} ${round + 1}/3</span>
      <div class="q-controls">${control("sound", "")}${control("language", tr("EN", "PT"), "", tr("Play in English", "Jogar em português"))}</div>
    </div>
    <div class="pc-title"><h1 tabindex="-1">${solved ? (finish ? tr("Viagem completa!", "Round trip!") : tr("Peguei!", "Got it!")) : caption}</h1>
      <p>${instruction}</p></div>
    <div class="pc-stack" style="--num:${round + 3}">${rows}</div>
    <div class="pc-desk">${portrait(9, solved ? "happy" : last ? "suspect" : "idle")}<span>${remark}</span>${reward}</div>
  </section>`
  );
}
export function punch(root, entering) {
  if (!root.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (entering) {
    root.querySelectorAll(".pc-card").forEach((el, i) =>
      el.animate(
        [
          { translate: "0 14px", rotate: (i % 2 ? -3 : 3) + "deg", opacity: 0.45 },
          { translate: "0 0", rotate: "0deg", opacity: 1 },
        ],
        { duration: 290, delay: i * 60, fill: "backwards", id: "biti-postcards", easing: "ease-out" },
      ),
    );
    return;
  }
  root
    .querySelectorAll(".pc-pin.ok")
    .forEach((el, i) =>
      el.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.17) rotate(-8deg)", offset: 0.33 },
          { transform: "scale(.95) rotate(4deg)", offset: 0.7 },
          { transform: "scale(1)" },
        ],
        { duration: 340, delay: 105 * i, id: "biti-punch" },
      ),
    );
  root
    .querySelectorAll(".pc-card.missing .pc-mark")
    .forEach((el) =>
      el.animate([{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "9deg" }, { rotate: "0deg" }], {
        duration: 315,
        id: "biti-recheck",
      }),
    );
}
