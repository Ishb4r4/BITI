import { furnish } from "./habitats.js";
import { track } from "../src/paths.mjs";
import { getWorld, perWorld, total } from "../src/trail.mjs";
import { stars, starLabel, rules } from "./rewards.js";
import { nextStop, starCount, missingStar, canRemix } from "../src/fieldbook.mjs";
import { places, colors } from "../src/lanterns.mjs";
import { sceneText } from "../src/mystery.mjs";
import { icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { landmark, lantern } from "./miniatures.js";
import { panorama, walker } from "./landscape.js";

export const control = (id, body, cls = "", label = "", attr = "") =>
  `<button type="button" data-lx="${id}" class="${cls}" ${label ? 'aria-label="' + label + '"' : ""} ${attr}>${body}</button>`;
export const levelCount = (book, tr) => {
  const n = book.marks.length;
  return n + " " + (n === 1 ? tr("fase", "level") : tr("fases", "levels"));
};
const levelWord = (n, tr) => tr("Fase " + n, "Level " + n);
const countLamps = (book) => Math.floor(book.marks.length / perWorld);
const place = (i, tr) => tr(...places[i].name);
export const noMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const lock = `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V7a4 4 0 0 1 8 0v2" stroke="currentColor" stroke-width="2.5" fill="none"/><rect x="3" y="8" width="14" height="11" rx="3" fill="currentColor"/><path d="M10 12v3" stroke="#39294e" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
// Interpolate each pair with its own cubic segment, so both the painted
// road and Biti's feet follow the same line at any aspect ratio.
function bends(route) {
  return route.slice(1).map((b, i) => {
    const a = route[i],
      prior = route[i - 1] || a,
      next = route[i + 2] || b;
    const p = a.map((x, k) => x + (b[k] - prior[k]) * 0.19);
    const q = b.map((x, k) => x - (next[k] - a[k]) * 0.19);
    return {
      path: `M${a} C${p} ${q} ${b}`,
      at(t) {
        const s = 1 - t;
        return a.map(
          (v, j) => s * s * s * v + 3 * s * s * t * p[j] + 3 * s * t * t * q[j] + t * t * t * b[j],
        );
      },
    };
  });
}
const labelOf = (k, book, tr) => {
  const n = book.marks.length,
    mark = book.marks[k - 1];
  return (
    levelWord(k, tr) +
    ". " +
    (mark
      ? tr("Concluída. ", "Solved. ") + starLabel(Number(mark), tr)
      : k === n + 1
        ? tr("Jogar", "Play")
        : tr("Resolva a fase " + (k - 1) + " antes", "Solve level " + (k - 1) + " first"))
  );
};
function buttons(book, world, tr) {
  return repeat(perWorld, (i) => {
    const k = world * perWorld + i + 1;
    const mark = Number(book.marks[k - 1]) || 0;
    const status = mark === 3 ? "gold" : mark ? "solved" : k === book.marks.length + 1 ? "ready" : "locked";
    const symbol = mark ? stars(mark, tr) : status === "locked" ? lock : "";
    return control(
      "level-" + k,
      `<span>${k}</span>${symbol ? `<i>${symbol}</i>` : ""}${k % perWorld === 0 ? `<b class="dt-goal">${lantern(k <= book.marks.length)}</b>` : ""}`,
      "lx-stop " + status,
      labelOf(k, book, tr) + (k % perWorld === 0 ? tr(". Fase da lanterna", ". Lantern level") : ""),
      status === "locked"
        ? 'aria-disabled="true" tabindex="-1"'
        : status === "ready"
          ? 'aria-current="step"'
          : "",
    );
  });
}
export function atlas({ book, tr, world, report, inside, unavailable }) {
  const current = nextStop(book),
    end = book.marks.length === total,
    visiting = world !== getWorld(current);
  const arrived = report && report.id % perWorld === 0;
  const complete = book.marks.length >= (world + 1) * perWorld;
  const amount = Math.max(0, Math.min(perWorld, book.marks.length - world * perWorld));
  const text =
    unavailable && book.marks.length
      ? tr(
          "Não salvou aqui. Toque na lanterna para guardar.",
          "Not saved here. Tap the lantern to save a file.",
        )
      : visiting
        ? tr(...(complete ? places[world].clue : places[world].lead))
        : report
          ? report.note
          : end
            ? tr("Você acendeu as 15 lanternas!", "All 15 lanterns are lit!")
            : book.step
              ? tr(
                  "Guardei sua pista. Vamos continuar na parte " + (book.step + 1) + "?",
                  "I kept your clue. Ready for part " + (book.step + 1) + "?",
                )
              : amount
                ? sceneText(book.marks.length, tr)
                : tr(...places[world].lead);
  const badge =
    arrived && !visiting
      ? lantern(true)
      : report && !visiting && report.star
        ? stars(report.star, tr)
        : portrait(9, report ? "happy" : "idle");
  const feature = book.marks.length === 5 && !visiting && !inside && !unavailable;
  const primary = visiting
    ? tr("Voltar à fase ", "Back to level ") + current
    : end
      ? tr("Ver a festa", "See the party")
      : levelWord(current, tr);
  return `<div class="lx-map" data-lamp="${complete ? "lit" : "off"}" data-breeze="${amount > 1 ? "on" : "off"}" data-place="${world}" style="--sunrise:${amount / 10}">
  ${panorama(world, true)}
  <div class="lx-crown">
   ${control("album", lantern(true) + `<span>${countLamps(book)}/${places.length}</span>`, "lx-album-btn", tr("Álbum das lanternas", "Lantern album"))}
   <div class="lx-destination">
    ${control("previous", icon("back"), "lx-fringe", tr("Lugar anterior", "Previous place"), world === 0 ? "disabled" : "")}
    <div><small>${tr("Lugar", "Place")} ${world + 1} / ${places.length}</small><span class="dt-place-score">★ ${starCount(book, world)}/30</span><h1 class="lx-world-name" tabindex="-1">${place(world, tr)}</h1></div>
    ${control("following", icon("arrow"), "lx-fringe", tr("Próximo lugar", "Next place"), world === places.length - 1 ? "disabled" : "")}
   </div>
   ${control(inside ? "resume" : "sound", icon(inside ? "x" : "sound"), "lx-x", inside ? tr("Retomar enigma", "Resume puzzle") : tr("Desligar som", "Mute sound"))}
  </div>
  <div class="lx-terrain" role="group" aria-label="${place(world, tr)}">
    <div class="dt-scenery" aria-hidden="true"></div>
    <div class="lx-toys" aria-hidden="true">${landmark(places[world].mark)}${landmark(places[world].extra)}</div>
    <svg class="lx-road" aria-hidden="true"></svg>
    ${buttons(book, world, tr)}
    ${!visiting ? walker() : ""}
  </div>
  <div class="lx-launch">
    ${feature ? control("postcards", '<span class="lx-speaker">' + portrait(9, "happy") + '</span><span id="lx-caption">' + tr("Bônus · Figurinha fugitiva", "Bonus · The stowaway") + "</span>" + icon("play"), "lx-line pc-news") : `<div class="lx-line"><span class="lx-speaker">${badge}</span><span id="lx-caption">${text}</span></div>`}
    <div class="lx-go-row">
    ${control("short", icon("bolt") + "<span>" + tr("Rápida", "Quick play") + "</span>", "lx-side", tr("Viagem rápida de cinco rodadas", "Five quick rounds"))}
    ${control(visiting ? "home-map" : end ? "ending" : "play", primary + icon(visiting ? "map" : "play"), "lx-go")}
    ${control("story", icon("book") + "<span>" + tr("História", "Story") + "</span>", "lx-side", tr("Modo história do trem", "Train story mode"), document.readyState === "loading" ? "disabled" : "")}
    </div>
  </div>
 </div>`;
}
export function layAtlas(root, world, book, travel = false) {
  const layer = root.querySelector(".lx-terrain"),
    road = layer.querySelector(".lx-road");
  const token = layer.querySelector(".lx-traveller"),
    nodes = [...layer.querySelectorAll(".lx-stop")];
  let size = "",
    flight,
    play = travel;
  const point = (x, y) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  function layout() {
    if (!layer.isConnected) return;
    const { clientWidth: w, clientHeight: h } = layer;
    if (!w || !h || size === w + "x" + h) return;
    size = w + "x" + h;
    const { shape, flip, d, path, start } = track(w, h, world);
    layer.dataset.shape = shape;
    layer.dataset.mirror = String(flip);
    layer.style.setProperty("--pad", d + "px");
    const segments = bends([start, ...path]);
    furnish(layer, world, segments, path, d, w, h);
    const drawRoute = (d, color, width, style = "") =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${style}/>`;
    const route = segments.map((s) => s.path).join(" ");
    const here = nextStop(book) - world * perWorld - 1;
    const walking = !!(play && token && path[here] && !noMotion() && typeof token.animate === "function");
    const okay = segments
      .slice(0, Math.max(0, here + (walking ? 0 : 1)))
      .map((s) => s.path)
      .join(" ");
    const roadSize = d * 0.44;
    const golden = (path) =>
      path
        ? drawRoute(path, "#ffe78f", roadSize * 0.95) +
          drawRoute(path, "#ffa23e", roadSize * 0.6) +
          drawRoute(path, "#fff6c7", roadSize * 0.25, `stroke-dasharray="1 ${d * 0.197}"`)
        : "";
    const reveal = walking
      ? `<defs><mask id="lit-road" x="-100" y="-100" width="${w + 200}" height="${h + 200}" maskUnits="userSpaceOnUse">
    ${drawRoute(segments[here].path, "white", roadSize + 5, 'class="lx-sweep" pathLength="1" stroke-dasharray="1 1"')}
  </mask></defs><g mask="url(#lit-road)">${golden(segments[here].path)}</g>`
      : "";
    road.setAttribute("viewBox", `0 0 ${w} ${h}`);
    road.innerHTML =
      drawRoute(route, "#28133770", roadSize + 7, 'transform="translate(0 5)"') +
      drawRoute(route, "#512647", roadSize + 4) +
      drawRoute(route, "#d7865a", roadSize + 1) +
      drawRoute(route, "#ffefbd", roadSize * 0.89) +
      drawRoute(route, "#92666b", roadSize * 0.62) +
      drawRoute(route, "#fdd399", roadSize * 0.43, `stroke-dasharray="1 ${d * 0.186}"`) +
      golden(okay) +
      reveal;
    nodes.forEach((el, i) => {
      el.style.left = path[i][0] + "px";
      el.style.top = path[i][1] + "px";
    });
    if (!token || !path[here]) return;
    flight?.cancel();
    const [x, y] = path[here];
    token.style.transform = point(x, y);
    if (walking) {
      const segment = segments[here];
      // Keep the shadow on the track. Four equal beats give the feet
      // distinct landings and the magnifier a short, delayed swing.
      const frames = Array.from({ length: 41 }, (_, i) => {
        const t = i / 40;
        const [u, v] = segment.at(t * t * (3 - 2 * t));
        return { transform: point(u, v) };
      });
      const timing = { duration: here === 0 ? 1020 : 790, easing: "linear" };
      token.style.setProperty("--step", timing.duration / 4 + "ms");
      token.classList.add("walking");
      flight = token.animate(frames, timing);
      road
        .querySelector(".lx-sweep")
        ?.animate([{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }], timing);
      if (here === 0) lightLantern(root);
      const stop = () => token.classList.remove("walking");
      flight.addEventListener("finish", stop);
      flight.addEventListener("cancel", stop);
    }
    play = false;
  }
  layout();
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(layout) : null;
  observer?.observe(layer);
  window.addEventListener("resize", layout);
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", layout);
    flight?.cancel();
  };
}

// Each completed place sends a small flame into the album. No click or
// animation event is required to bank it or start the next investigation.
function lightLantern(root) {
  const album = root.querySelector(".lx-album-btn");
  const coast = root.querySelector(".lx-toys .lx-toy");
  if (!album || !coast) return;
  const a = album.getBoundingClientRect(),
    c = coast.getBoundingClientRect();
  const x = c.x + c.width / 2 - a.x - a.width / 2,
    y = c.y + c.height / 2 - a.y - a.height / 2;
  const lamp = document.createElement("span");
  lamp.className = "lx-flying-lamp";
  lamp.setAttribute("aria-hidden", "true");
  lamp.innerHTML = lantern(true);
  album.append(lamp);
  const flight = lamp.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 },
      { transform: `translate(${x}px,${y}px) scale(1.55)`, opacity: 1, offset: 0.26 },
      { transform: `translate(${x * 0.58}px,${y * 0.38}px) scale(1.2)`, opacity: 1, offset: 0.7 },
      { transform: "translate(0,0) scale(.7)", opacity: 0 },
    ],
    { duration: 990, easing: "ease-out" },
  );
  flight.addEventListener("finish", () => lamp.remove(), { once: true });
  album
    .querySelector("span")
    .animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], {
      delay: 700,
      duration: 440,
    });
}

function stamps(book, tr) {
  return places
    .map((site, i) => {
      const count = Math.min(10, Math.max(0, book.marks.length - i * 10)),
        lit = count === 10;
      const earned = starCount(book, i);
      const words = lit ? tr(...site.clue) : tr(...site.lead);
      const note = `<span class="lx-tag">${lit ? lantern(true) : ""}${count}/10</span>${earned ? `<span class="dt-small-score">★ ${earned}/30</span>` : ""}`;
      return control(
        "place-" + i,
        `<span class="lx-thumbnail" data-lamp="${lit ? "lit" : "off"}" data-breeze="${count > 1 ? "on" : "off"}" style="--tint:${colors[i][0]};--sky:${colors[i][1]}">${landmark(site.mark)}${note}</span>
     <span class="lx-inscription">${place(i, tr)}</span>`,
        "lx-post " + (lit ? "lit" : "") + (earned === 30 ? " dt-full" : ""),
        place(i, tr) + ". " + count + " / 10. " + starLabel(earned, tr) + ". " + words,
        i === getWorld(nextStop(book)) ? 'aria-current="location"' : "",
      );
    })
    .join("");
}
function notebook(book, tr) {
  const n = book.marks.length;
  if (!n) return "";
  const areas = Math.ceil(n / perWorld);
  return `<details class="lx-notebook">
  <summary>${icon("book")} ${tr("Reler as pistas do Biti", "Read Biti’s clues again")} · ${n}</summary>
  ${repeat(areas, (j) => {
    const i = areas - 1 - j,
      first = i * perWorld + 1,
      last = Math.min(n, first + perWorld - 1);
    return `<details ${j === 0 ? "open" : ""}>
     <summary>${place(i, tr)} · ${first}–${last}</summary>
     <ol start="${first}">${repeat(last - first + 1, (k) => `<li>${sceneText(first + k, tr)}</li>`)}</ol>
    </details>`;
  })}</details>`;
}
export function album({ book, tr, status = "", pending = null, saved = true, previous = null }) {
  const missing = missingStar(book);
  const lit = countLamps(book);
  const complete = places.filter((_, i) => starCount(book, i) === perWorld * 3).length;
  const reel =
    lit && !pending
      ? control(
          "cinema",
          icon("play") +
            "<b>" +
            tr("Cenas do Biti", "Biti’s outtakes") +
            "</b><small>" +
            tr("Finais liberados", "Endings unlocked") +
            " " +
            complete +
            "/" +
            places.length +
            "</small>",
          "dt-cinema-link",
        )
      : "";
  const practice =
    canRemix(book) && !pending
      ? '<section class="dt-remix">' +
        control("bonus", icon("spark") + tr("Enigma surpresa", "Surprise puzzle"), "lx-border") +
        "<p>" +
        (missing
          ? tr(
              "Busque uma estrela que faltou. As melhores ficam com você.",
              "Try for a missing star. Keep your best score.",
            )
          : tr(
              "Jogue uma fase resolvida com outras pistas. Sua viagem fica salva.",
              "Try a solved level with new clues. Your trip stays saved.",
            )) +
        "</p></section>"
      : "";
  return `<div class="lx-collection">
   <div class="lx-page">
   <div class="lx-bar">${control("unfold", icon("back") + tr("Mapa", "Map"), "lx-leave")}<span>${starCount(book)}/${total * 3} ${icon("star")}</span><div class="q-controls">${control("sound", "")}${control("language", tr("EN", "PT"), "", tr("Play in English", "Jogar em português"))}</div></div>
   <h1 tabindex="-1">${tr("As 15 lanternas", "The 15 lanterns")}</h1>
   <p>${book.marks.length}/${total} ${tr("fases resolvidas", "levels solved")}. ${tr("Acenda uma luz a cada 10 fases.", "Light a lantern every 10 levels.")}</p>
   <p class="lx-guide">${tr("Uma estrela já abre a próxima fase. Vale sempre seu melhor resultado.", "One star opens the next level. Your best score always counts.")}</p>
   ${rules(tr)}
   ${missing && !pending ? control("chase", tr("Buscar estrelas na fase ", "Try for stars on level ") + missing, "lx-border dt-chase") : ""}
   ${reel}
   ${book.marks.length >= 5 && !pending ? control("postcards", portrait(9, "suspect") + "<span>" + tr("Figurinha fugitiva", "The stowaway") + "<small>" + tr("Bônus · Uma figura em três cartões", "Bonus · One sticker on three cards") + "</small></span>" + icon("play"), "pc-invite") : ""}
   ${practice}
   ${notebook(book, tr)}
   <div class="lx-stamps">${stamps(book, tr)}</div>
   ${
     previous
       ? `<details class="lx-backup lx-archive">
    <summary>${icon("star")} ${tr("Trilha anterior", "Previous trail")} · ${starCount(previous)} ★</summary>
    <p>${tr("Os enigmas mudaram. Sua nova aventura começa na fase 1. Na trilha anterior você resolveu ", "The puzzles have changed. Your new adventure starts at level 1. On the previous trail you solved ")}${levelCount(previous, tr)}.</p>
    <div>${control("save-history", tr("Baixar recorde anterior", "Save previous record"), "lx-border")}</div>
   </details>`
       : ""
   }
   <details class="lx-backup" ${pending || status || !saved ? "open" : ""}>
    <summary>${icon("download")} ${tr("Levar a trilha para outro aparelho", "Move the trail to another device")}</summary>
    <p>${saved ? tr("O jogo salva aqui. Guarde as fases e estrelas num arquivo para jogar em outro lugar.", "Your progress is kept here. Save your levels and stars to a file to play elsewhere.") : tr("Neste navegador, guarde o arquivo antes de sair para não perder as fases.", "Save this file before you leave. This browser cannot keep progress.")}</p>
    <div>${control("save-trip", tr("Guardar arquivo", "Save file"), "lx-border", "", "" + (book.marks.length ? "" : "disabled"))}
    <label class="lx-border">${tr("Abrir arquivo", "Open file")}<input type="file" accept="application/json,.json" id="lx-import"></label></div>
    <p id="lx-feedback" role="status">${status}</p>
    ${
      pending
        ? `<div class="lx-confirm"><p>${tr("Este arquivo tem ", "This file has ") + levelCount(pending, tr) + tr(". Juntar com o que você já tem? Você mantém suas melhores estrelas.", ". Add this progress here? You keep your best stars.")}</p>
    ${control("decline", tr("Cancelar", "Cancel"), "lx-border")}${control("accept", tr("Juntar", "Add progress"), "lx-border")}</div>`
        : ""
    }
   </details></div>
 </div>`;
}
export function celebration({ book, tr, saved = true }) {
  return `<div class="lx-celebrate">
   ${panorama(places.length - 1)}
   <div class="lx-showers" aria-hidden="true">${repeat(4, (j) => `<div style="--s:${j}">${repeat(14, (i) => `<i style="--angle:${(i * 360) / 14}deg"></i>`)}</div>`)}</div>
   <div class="lx-ending">
    <div class="lx-candles" aria-hidden="true">${repeat(places.length, () => lantern(true))}</div>
    <h1 tabindex="-1">${tr("A estrela é você!", "You’re the star!")}</h1>
    <div class="lx-crew" aria-hidden="true">${[4, 1, 9, 0, 2].map((id) => portrait(id, "happy")).join("")}</div>
    <div class="lx-party-cake" aria-hidden="true"><svg viewBox="0 0 150 106"><g stroke="#4a1c45" stroke-width="3" stroke-linejoin="round">
    <ellipse fill="url(#lite-gold)" cx="75" cy="91" rx="71" ry="12"/><path fill="url(#lite-wood)" d="M15 45H135V84Q95 103 15 84Z"/>
    <path fill="url(#lite-pink)" d="M15 64Q78 82 135 64V76Q85 93 15 76Z"/><path fill="url(#lite-snow)" d="M13 54V40C13 17 137 17 137 40V54Q135 64 126 58Q109 51 103 65Q91 69 86 59Q79 54 72 66Q66 74 54 60Q49 56 43 62Q29 66 26 55Z"/>
    ${repeat(5, (i) => `<g transform="translate(${37 + i * 19} 28)"><rect y="-9" width="7" height="22" fill="url(#lite-roof)"/><path fill="url(#lite-gold)" d="M3-10Q-7-15 4-26Q15-14 3-10Z" stroke-width="2"/></g>`)}
    </g></svg></div>
    <p>${tr("Biti apontou para a tela. “Era a sua mão! Você resolveu o caso comigo. Guardei a última fatia pra você.”", "Biti pointed to the screen. “That was your hand! You solved the case with me. I saved you the last slice.”")}</p>
    <strong>${total} ${tr("fases", "levels")} · ${places.length} ${tr("luzes", "lights")} · ${starCount(book)} ★</strong>
    ${control("bonus", icon("spark") + tr("Enigma surpresa", "Surprise puzzle"), "lx-go")}
    ${control("album", saved ? tr("Álbum e cenas do Biti", "Album and outtakes") : tr("Não salvou aqui. Guardar arquivo", "Not saved here. Save a file"), "lx-border")}
   </div>
 </div>`;
}
