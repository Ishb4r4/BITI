// One carriage for the five-round sprint and the Lantern Trail.
import { things } from "../src/platform.mjs";
import { passenger } from "../src/night-cases.mjs";
import { icon, lamp, curtain } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { pin } from "./luggage.js";
export const tosses = Array.from(
  { length: 18 },
  (_, n) => `<i style="--turn:${n * 20}deg;--fly:${27 + ((n * 27) % 49)}px;--t:${(n % 4) * 26}ms"></i>`,
).join("");
export const train = `<section class="q-train" aria-describedby="q-sub">
      <div class="q-sky" aria-hidden="true"></div>
      <div class="q-coach" aria-hidden="true"><span class="q-roof"></span><span class="q-wainscot"></span></div>
      <div class="q-seats"></div>
      <div class="q-lamps" aria-hidden="true">${lamp}${lamp}</div>
    </section>`;

export function seats(tr, button) {
  const name = (id) => passenger(id, tr);
  const words = (items) => items.map((k) => tr(...things[k])).join(", ");
  function illustration(items, cls) {
    return `<span class="${cls}" aria-hidden="true"><span class="q-things">${items.map((k) => `<span class="q-item" data-pin="${k}">${pin(k)}</span>`).join("")}</span></span>`;
  }
  return function seatHTML(p, k) {
    const label = `${name(p.id)}. ${tr("Falou", "Said")} — ${words(p.said)}. ${tr("Na mala", "Packed")} — ${words(p.bag)}.`;
    return button(
      k,
      `${illustration(p.said, "q-bubble")}
    <span class="q-frame" aria-hidden="true"><span class="q-glass">${curtain}<span class="q-photo">${portrait(p.id)}</span></span>
    <span class="q-name">${name(p.id)}</span></span>
    ${illustration(p.bag, "q-bag")}<span class="q-mark" aria-hidden="true"></span>`,
      `class="q-seat" aria-label="${label}" aria-keyshortcuts="${k + 1}"`,
    );
  };
}
export function markSeat(b, p, state) {
  if (b.dataset.result === state) return;
  b.dataset.result = state;
  b.disabled = state !== "";
  if (!state) return;
  const mark = b.querySelector(".q-mark");
  if (state === "hit") {
    b.querySelectorAll(".q-things").forEach((node) => {
      p.said.forEach((item, index) => {
        if (item !== p.bag[index]) node.children[index].classList.add("q-found");
      });
    });
    mark.innerHTML = icon("check") + `<span class="q-burst">${tosses}</span>`;
  } else if (state === "same") {
    mark.innerHTML = "=";
  }
  if (state !== "other")
    b.querySelector(".q-photo").innerHTML = portrait(p.id, state === "hit" ? "caught" : "happy");
}
