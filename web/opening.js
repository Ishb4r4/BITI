import { portrait } from "./night-faces.js";
import { icon } from "./night-art.js";
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const cross = "M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z";

export function watchFace() {
  const notches = many(
    60,
    (i) =>
      `<path transform="rotate(${i * 6})" d="M0 -169v${i % 5 ? 7 : 16}" stroke="${i % 5 ? "#e8a965" : "#fff1ab"}" stroke-width="${i % 5 ? 2.1 : 5}" stroke-linecap="round"/>`,
  );
  return `<svg class="stopwatch" viewBox="-212 -235 424 448" aria-hidden="true">
 <defs>
 <linearGradient id="bbrass" x1="0.1" y1="0" x2=".68" y2="1"><stop stop-color="#fff4a5"/><stop offset=".23" stop-color="#ffba4f"/><stop offset=".32" stop-color="#fff3b2"/><stop offset=".58" stop-color="#ba5a24"/><stop offset=".76" stop-color="#ffc45f"/><stop offset="1" stop-color="#763435"/></linearGradient>
 <radialGradient id="bdial"><stop stop-color="#80ffdc"/><stop offset=".7" stop-color="#168797"/><stop offset="1" stop-color="#081540"/></radialGradient>
 </defs>
 <g stroke="#481f30" stroke-width="6"><circle cy="-196" r="29" fill="none" stroke="url(#bbrass)" stroke-width="12"/>
 <rect x="-24" y="-210" rx="8" width="48" height="30" fill="url(#bbrass)"/>
 <circle r="196" fill="url(#bbrass)"/><circle r="180" fill="#132446"/>
 <circle r="146" fill="url(#bdial)" stroke="#efb452" stroke-width="3"/></g>
 <circle r="188" fill="none" stroke="#fff6ba" stroke-opacity=".74" stroke-width="2"/>
 <circle r="174" fill="none" stroke="#9f5a38" stroke-width="2"/>${notches}
 <g opacity=".26" fill="#fff6b2">${many(18, (i) => `<path transform="rotate(${i * 20})" d="M0 0L-11-142H11Z"/>`)}</g>
 <g class="tick-minute"><path d="M-3 12L-6-121 0-170 6-121 3 12Z" fill="#fa4276" stroke="#7f1a49" stroke-width="3"/><circle cy="-133" r="8" fill="#ffd272"/></g>
 <g fill="#fff5c7">${many(6, (i) => `<path d="${cross}" transform="rotate(${i * 60 + 30}) translate(0 -133) scale(.75)"/>`)}</g>
 </svg>`;
}
export const cherry = `<svg viewBox="0 0 84 96" aria-hidden="true"><path d="M34 64Q55 48 54 8" fill="none" stroke="#42182e" stroke-width="10" stroke-linecap="round"/><path d="M34 64Q55 48 54 8" fill="none" stroke="#acf25c" stroke-width="5" stroke-linecap="round"/><path d="M53 26Q18 30 7 6Q32 0 53 26Z" fill="#66d572" stroke="#342031" stroke-width="4"/><path d="M40 48C67 39 78 65 64 82C49 101 10 88 10 66Q10 41 40 48Z" fill="#f11852" stroke="#401732" stroke-width="5"/><ellipse cx="28" cy="59" rx="10" ry="5" transform="rotate(-31 28 59)" fill="#fff0bf"/><path d="M28 79Q48 86 59 66" fill="none" stroke="#a12a44" stroke-linecap="round" stroke-width="5"/></svg>`;

export function panorama() {
  const city = many(88, (i) => {
    const h = 12 + ((i * i * 19) % 85);
    return `<g transform="translate(${i * 23 - 10} ${262 - h})"><path d="M0 112V0L12-10 26 0V112Z" fill="#281c49"/>${many(Math.floor(h / 16), (k) => `<path d="M5 ${7 + k * 15}h5m4 0h4" stroke="${(k + i) % 4 ? "#ffcf82" : "#8f5784"}" stroke-width="5"/>`)}</g>`;
  });
  const train = `<g stroke="#241732" stroke-width="3">
 ${many(
   5,
   (
     i,
   ) => `<g transform="translate(${-i * 125} 0)"><rect y="22" width="121" height="43" rx="7" fill="${i % 2 ? "#a92d4e" : "#197279"}"/>
 <path d="M-2 24Q-1 16 7 16H114Q122 16 124 24Z" fill="#262440"/>
 <path d="M3 54H118" stroke="#f3b553" stroke-width="4"/>
 ${many(6, (k) => `<rect x="${9 + 18 * k}" y="31" width="13" height="15" rx="5" fill="${(k + i) % 4 ? "#ffde91" : "#ff9f61"}"/>`)}
 <circle cx="19" cy="67" r="7" fill="#3a2044"/><circle cx="101" cy="67" r="7" fill="#3a2044"/></g>`,
 )}
 <path d="M121 58H138" stroke-width="9"/><rect x="131" y="20" width="60" height="45" fill="#d83e52"/>
 <path d="M125 22Q135 9 162 12Q182 8 197 22Z" fill="#30243f"/>
 <rect x="143" y="29" width="30" height="20" rx="6" fill="#ffdc7a"/>
 <path d="M188 34H245Q271 35 261 62H188Z" fill="#056878"/>
 <path d="M236 34V23L228 13V7H257V13L249 23V34Z" fill="#282345"/>
 <path d="M130 58H265L278 70H144Z" fill="#c1344e"/>
 <path d="M256 35L540-34V95L256 46Z" fill="#ffe788" opacity=".18" stroke="none"/>
 <circle cx="260" cy="42" r="9" fill="#ffeea8"/>
 ${many(3, (i) => `<circle cx="${163 + i * 37}" cy="62" r="13" fill="#bf4241" stroke="#ffbd5b"/><circle cx="${163 + i * 37}" cy="62" r="4" fill="#fff1c9"/>`)}
 <path d="M163 62H237" stroke="#ffdb83" stroke-width="3"/>
 <g fill="#fedfbc" fill-opacity=".43" stroke="none">${many(9, (i) => `<circle cx="${233 - 25 * i}" cy="${-3 - i * 9}" r="${8 + i * 2}" opacity="${1 - i / 11}"/>`)}</g>
 </g>`;
  return `<svg class="departure-country" viewBox="0 0 2000 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <path d="M0 228L196 77 255 116 322 100 518 244 682 142 719 152 869 37 982 141 1025 122 1212 234 1533 85 1625 131 1722 83 1885 189 2000 108V420H0Z" fill="#562e60" opacity=".74"/>
 <path d="M102 151L196 77 255 116 193 103 167 129 164 112ZM779 108L869 37 942 108 864 70 851 99 836 84ZM1468 117L1533 85 1594 117 1535 99 1490 126Z" fill="#ffbcaa" opacity=".69"/>
 <path d="M0 238Q170 115 366 192T788 189T1297 213T1655 180T2000 229V420H0Z" fill="#452355"/>
 <g fill="#3f2155">${city}</g><rect y="258" width="2000" height="162" fill="#1d203f"/>
 <g transform="translate(0 171)"><g class="sleeper-train">${train}</g></g>
 <path d="M0 247H2000" stroke="#ffb55c" stroke-width="7"/><rect y="253" width="2000" height="15" fill="#130f31"/>
 ${many(17, (i) => `<path transform="translate(${i * 127 - 85} 266)" fill="#11112b" d="M0 154V0H127V154H113V75C113 0 14 0 14 75V154Z"/>`)}
 </svg>`;
}
export function openCurtain({ tr, mute, setMute, onEnter, onLanguage, special, manual = false }) {
  const panel = document.createElement("dialog");
  panel.className = "departure";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = manual || special ? 3800 : 6400;
  panel.style.setProperty("--arrival", duration + "ms");
  const soundText = () =>
    mute ? icon("mute") + tr("Sem som", "Muted") : icon("sound") + tr("Som ligado", "Sound on");
  panel.innerHTML = `<div class="arrival-scene">
 <div class="constellation" aria-hidden="true">${many(58, (i) => `<i style="left:${(i * 47 + 8) % 100}%;top:${(i * i * 13 + i * 5) % 86}%;--s:${i % 7 ? (i % 3) + 1 : 6}px;--t:-${(i % 10) / 4}s"></i>`)}</div>
 ${panorama()}<div class="departure-fog"></div>
 <div class="departure-cap"><button id="firstSound" type="button" aria-pressed="${!mute}"></button><button type="button" id="openingLang"></button><button id="waitHere" type="button"></button></div>
 <div class="arrival-contents">
 <div class="departure-hero">${watchFace()}<div class="watch-actor">${portrait(9)}</div>
 <div class="watch-label"><span>23</span><i>∶</i><span>59</span></div>
 <button class="fugitive" type="button">${cherry}</button></div>
 <div class="departure-copy">
 <div class="the-title" aria-label="BITI">BITI</div><div class="sub-ribbon"></div>
 <p id="story-line" role="status"></p>
 <button type="button" class="board-now" autofocus></button>
 <div class="dep-meta"></div>
 </div></div><div class="departure-track"><i></i></div></div>`;
  document.body.append(panel);
  const find = (x) => panel.querySelector(x);
  let timer,
    held = false,
    finished = false,
    remaining = duration,
    startedAt = null;
  function leave(gesture) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    document.removeEventListener("keydown", keys, true);
    document.removeEventListener("visibilitychange", visibility);
    panel.close();
    panel.remove();
    onEnter(gesture);
  }
  function hold(paused) {
    if (startedAt !== null) remaining = Math.max(0, remaining - (performance.now() - startedAt));
    startedAt = paused ? null : performance.now();
    held = paused;
    clearTimeout(timer);
    panel.classList.toggle("holding", held);
    const btn = find("#waitHere");
    btn.innerHTML = icon(held ? "play" : "pause");
    btn.setAttribute(
      "aria-label",
      held ? tr("Retomar abertura", "Resume opening") : tr("Pausar abertura", "Pause opening"),
    );
    if (!held) timer = setTimeout(() => leave(false), remaining);
  }
  const toggle = () => {
    mute = !mute;
    setMute(mute);
    find("#firstSound").innerHTML = soundText();
    find("#firstSound").setAttribute("aria-pressed", String(!mute));
  };
  const keys = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if (e.key === "Tab") hold(true);
    if (/^[1-9]$/.test(e.key)) return leave(true);
    if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      e.stopImmediatePropagation();
      toggle();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      leave(true);
    }
  };
  const visibility = () => {
    if (document.hidden) hold(true);
  };
  function words() {
    panel.setAttribute("aria-label", tr("Abertura de BITI", "BITI opening"));
    const lang = find("#openingLang");
    lang.textContent = tr("EN", "PT");
    lang.setAttribute("aria-label", tr("Play in English", "Jogar em português"));
    find("#firstSound").innerHTML = soundText();
    find(".fugitive").setAttribute("aria-label", tr("Pegar a cereja", "Catch the cherry"));
    find(".sub-ribbon").innerHTML = "<i></i>" + tr("O Vagão 13", "Car 13") + "<i></i>";
    find("#story-line").innerHTML = find(".fugitive").hidden
      ? tr(
          "Pegou a cereja!<br>Agora só faltam o bolo e um minuto.",
          "You caught the cherry!<br>Just a cake and a minute to go.",
        )
      : tr(
          "Roubaram um minuto do relógio.<br>E o meu bolo.",
          "Someone stole a minute from the clock.<br>And my cake.",
        );
    const start = manual
      ? tr("Voltar ao jogo", "Back to the game")
      : special
        ? tr("Abrir bilhete", "Open ticket")
        : tr("Jogar", "Play");
    find(".board-now").innerHTML = start + icon("arrow");
    find(".dep-meta").textContent =
      manual || special
        ? tr("Um mistério na Linha da Meia-Noite", "A Midnight Line mystery")
        : tr("Você é o detetive. Sem limite de tempo.", "You’re the detective. No time limit.");
  }
  words();
  find("#openingLang").onclick = () => {
    onLanguage();
    words();
    hold(true);
  };
  find("#firstSound").onclick = toggle;
  find("#waitHere").onclick = () => hold(!held);
  find(".board-now").onclick = () => leave(true);
  find(".fugitive").onclick = (e) => {
    e.currentTarget.hidden = true;
    find(".watch-actor").innerHTML = portrait(9, "caught");
    words();
    find(".board-now").focus();
    hold(true);
    if (!mute) setMute(false);
  };
  panel.addEventListener("cancel", (e) => {
    e.preventDefault();
    leave(true);
  });
  document.addEventListener("keydown", keys, true);
  document.addEventListener("visibilitychange", visibility);
  panel.showModal();
  hold(manual || document.hidden);
  if (reduced) panel.classList.add("still");
  return () => leave(false);
}
