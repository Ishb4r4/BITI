// No additional collectible or currency. The album reads the same best
// scores used on the map, and can show a scene offline on any device.
import { places } from "../src/lanterns.mjs";
import { perWorld } from "../src/trail.mjs";
import { missingStar, starCount } from "../src/fieldbook.mjs";
import { outtakes } from "../src/outtakes.mjs";
import { control } from "./atlas.js";
import { icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { pin, pins } from "./luggage.js";
import { landmark } from "./miniatures.js";
import { panorama } from "./landscape.js";

const frosting = `<svg class="dt-frost" viewBox="0 0 80 35" fill="#fff5d7" stroke="#883b48" stroke-width="3"><path d="M40 10Q20-2 14 12T2 16Q7 42 40 26Q73 42 78 16Q72 24 66 12T40 10Z"/><path d="M14 22Q28 14 35 18M43 18Q61 14 64 22" stroke="#ffc198" fill="none"/></svg>`;

function still(index, end) {
  const [guest, before, after] = outtakes[index];
  const item = end ? after : before;
  const play = end ? "dt-curtain dt-rolling" : "dt-curtain";
  const mood = end ? "happy" : "suspect";
  const guestMood = end && (index === 8 || index === 6) ? "caught" : end ? "happy" : "idle";
  const prop = pin(item);
  return `<div class="${play}" data-shot="${index}" aria-hidden="true">
  ${panorama(index)}
  <div class="dt-city">${landmark(places[index].mark)}</div>
  <div class="dt-friend">${portrait(guest, guestMood)}</div>
  <div class="dt-detective">${portrait(9, mood)}${end && index === 11 ? frosting : ""}</div>
  <div class="dt-prop">${prop}</div>
  ${end ? '<div class="dt-confetti">' + Array.from({ length: 11 }, (_, i) => '<i style="--i:' + i + '">' + (index === 2 ? pin("bell") : icon("star")) + "</i>").join("") + "</div>" : ""}
  <div class="dt-wings"></div></div>`;
}
export function cinema(book, index, reveal, tr) {
  const count = Math.floor(book.marks.length / perWorld);
  if (!Number.isInteger(index) || index < 0 || index >= count) throw Error("Scene not earned");
  const n = starCount(book, index);
  const end = reveal && n === perWorld * 3;
  const [, , , line, action, payoff] = outtakes[index];
  const place = tr(...places[index].name);
  const open = missingStar(book, index);
  const bid = open
    ? tr("Tentar a fase ", "Try level ") + open
    : end
      ? tr("Ver de novo", "Watch again")
      : tr(...action);
  const words = tr(...(end ? payoff : line));
  const need = perWorld * 3 - n;
  const next = open
    ? need === 1
      ? tr("Falta só 1 estrela para o final da cena!", "Just 1 more star for the ending!")
      : tr(
          "Faltam " + need + " estrelas para ver o final.",
          "Earn " + need + " more stars to see the ending.",
        )
    : end
      ? tr("Cena completa!", "That’s a wrap!")
      : tr("Você liberou o final!", "You unlocked the ending!");
  const go = (step, ic, txt) =>
    count > 1 ? control(step, icon(ic), "lx-border dt-skip", txt) : "<span></span>";
  return (
    pins +
    `<section class="dt-theater">
    <div class="lx-bar">
      ${control("album", icon("back") + tr("Álbum", "Album"), "lx-leave")}
      <div class="dt-rollno">${tr("Cena", "Scene")} ${index + 1}/${count}</div>
      <div class="q-controls">${control("sound", "")}${control("language", tr("EN", "PT"), "", tr("Play in English", "Jogar em português"))}</div>
    </div>
    <div class="dt-marquee">${go("rewind", "back", tr("Cena anterior", "Previous scene"))}
     <h1 tabindex="-1">${place}</h1>
     ${go("forward", "arrow", tr("Próxima cena", "Next scene"))}</div>
    <div class="dt-projector">${still(index, end)}</div>
    <div class="dt-script">
      <p>${words}</p>
      <button type="button" data-lx="${open ? "practice" : "screening"}" class="lx-go">${icon(open ? "star" : end ? "back" : "play")}${bid}</button>
      <small><strong>★ ${n}/${perWorld * 3}</strong> ${next}</small>
    </div>
  </section>`
  );
}
