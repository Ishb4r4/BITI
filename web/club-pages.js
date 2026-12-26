import { icon, cake } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { passenger } from "../src/night-cases.mjs";
import { chapterStars, thresholds, clockThemes } from "../src/clockwork.mjs";
import { updates, fragment, episode, special } from "../src/express-story.mjs";
import { textOf, gear, slots, closet, wearing, tones, nick, nicknames, trophies } from "../src/wardrobe.mjs";
import {
  edition,
  missions,
  levelInfo,
  spinGifts,
  odds,
  boxes,
  totalStars,
  nextStop,
  offer,
  unlocked,
  allLetters,
} from "../src/club.mjs";
import {
  btn,
  pressed,
  disabled,
  label,
  wrap,
  nowTime,
  diamond,
  starCount,
  vipIcon,
  face,
  persona,
  ruler,
  burst,
  gifts,
  twoWords,
  notice,
  luggage,
  dialArt,
  wheelArt,
  wheelAngle,
  esc,
} from "./club-art.js";
const more = () => icon("arrow");
const text = (x, tr) => textOf(x, tr);
export const chapterName = (tr) => tr("O Vagão 13", "Car 13");
export const introName = (tr) => tr("Linha da Meia-Noite", "The Midnight Line");
export const roleName = (p, tr) =>
  text(
    [
      "Aprendiz|Rookie",
      "Rastreador|Scout",
      "Investigador|Investigator",
      "Agente especial|Special agent",
      "Mestre das pistas|Clue master",
      "Lenda da linha|Rail legend",
    ][levelInfo(p).rank],
    tr,
  );
export const character = (id, tr) => (id === 9 ? "Biti" : passenger(id, tr));
export function identity(p, tr) {
  const info = levelInfo(p);
  return `<div class="nameplate">
 ${btn("shop", `<span class="identity-face">${face(p)}</span>`, "portrait-link", label(tr("Trocar visual", "Change outfit")))}
 <div><div class="overline">${roleName(p, tr)} · ${tr("Nível", "Level")} ${info.level} ${p.vip ? vipIcon() : ""}</div>
 <h3>${persona(p, tr)}${btn("identity", icon("down"), "edit-alias", label(tr("Mudar codinome", "Change codename")))}</h3>
 ${ruler(info.within, info.step, "XP")}<small>${p.xp} XP · ${info.step - info.within} XP ${tr("até subir", "to go")}</small>
 </div></div>`;
}
export function chapterCards({ p, score, cal, tr, stars }) {
  const total = totalStars(p, score),
    earned = chapterStars(p.chapter);
  const ids = earned.map((_, i) => i);
  const chosen = ids.find((i) => !earned[i]);
  const message =
    chosen === undefined
      ? tr("A festa está pronta.", "The party is ready.")
      : unlocked(p, score, chosen)
        ? tr("Tem uma carta esperando.", "There’s a letter waiting.")
        : tr("Mais ", "Earn ") +
          (thresholds[chosen] - total) +
          tr(" ★ para a próxima carta.", " ★ to open the next letter.");
  return `<div class="letter-stage"><div class="row-head"><h3>${chapterName(tr)}</h3><span>${starCount(total + " / 100")}</span></div>
 <p>${tr("Cada relógio esconde uma letra. De quem é a festa?", "One letter in each clock. Whose party is it?")}</p>
 <div class="letters">${wrap(ids, (i) => `<i class="${earned[i] ? "stamped" : ""}">${earned[i] ? fragment(i, tr) : "·"}</i>`)}</div>
 <div class="row-head"><small>${message}</small>${btn("story", icon("star") + tr("Ganhar estrelas", "Earn stars"), "text-link")}</div>
 ${allLetters(p) ? btn("party", icon("cake") + tr("Festa surpresa", "Surprise party") + more(), "sun wide") : ""}
 <div class="timetable">${wrap(ids, (i) => {
   const open = unlocked(p, score, i);
   return btn(
     "episode:" + i,
     `<span class="round-icon">${open ? icon(clockThemes[i][i % 3]) : icon("key")}</span>
   <span><small>${tr("Carta ", "Letter ")}${i + 1}</small><b>${episode(i, tr, p.choice).title}</b>
   ${open ? stars(earned[i]) : `<small>${thresholds[i] > total ? thresholds[i] + " ★ · " + tr("faltam ", "need ") + (thresholds[i] - total) : tr("Antes, a carta ", "First, letter ") + i}</small>`}</span>${open ? more() : ""}`,
     "stage-stop" + (chosen === i && open ? " next-stop" : ""),
     disabled(!open),
   );
 })}</div></div>`;
}
function suggestion({ p, score, tr, cases, levels }) {
  const { kind, index: i, target } = nextStop(p, score);
  const ticket = (tag, title, note, action, cta, art) => `<section class="full-ticket midnight"><div>
  <div class="overline">${tag}</div><h3>${title}</h3><p>${note}</p>
  ${btn(action, cta + more(), "sun", target ? `data-replay="${target - 3}"` : "")}</div><div class="fob">${art}</div></section>`;
  if (kind === "party")
    return ticket(
      chapterName(tr),
      tr("Festa surpresa", "Surprise party"),
      tr(
        "Já temos as oito letras. Falta tocar a senha do bolo.",
        "Eight letters found. Play the cake’s secret tune.",
      ),
      kind,
      tr("Tocar", "Play"),
      cake,
    );
  if (kind === "ending")
    return ticket(
      introName(tr),
      tr("O último minuto", "The last minute"),
      tr(
        "Você fechou os doze casos. O Biti espera a sua decisão.",
        "Twelve cases closed. Biti is waiting for your decision.",
      ),
      kind,
      tr("Escolher", "Choose"),
      burst("happy", 9),
    );
  if (kind === "press")
    return ticket(
      "100 / 100 ★",
      tr("Agora é sua vez", "Your turn"),
      tr(
        "Esconda um minuto. Desafie alguém a encontrá-lo numa imagem.",
        "Hide one minute. Challenge a friend to find it in a picture.",
      ),
      kind,
      tr("Criar enigma", "Make a puzzle"),
      face(p, "happy"),
    );
  const letter = kind === "episode";
  const label = letter
    ? chapterName(tr) + " · " + tr("Carta ", "Letter ") + (i + 1)
    : introName(tr) + " · " + tr("Caso ", "Case ") + String(i + 1).padStart(2, "0");
  const title = letter ? episode(i, tr, p.choice).title : cases[i].title;
  const art = letter
    ? dialArt(clockThemes[i][i % 3], 1 + (i % 3))
    : i === 0
      ? cake
      : burst("idle", cases[i].cast[0]);
  const action = kind + ":" + i;
  if (target) {
    const tip =
      tr("Tente no ", "Try ") +
      levels[target - 3] +
      tr(", sem erros nem dicas. Vale ", ", no mistakes or hints. Worth ") +
      target +
      " ★.";
    return ticket(label, title, tip, action, levels[target - 3], art);
  }
  const note = letter
    ? tr("Um relógio tem a letra que falta. Descubra qual.", "One watch holds a missing letter. Find it.")
    : i === 0
      ? tr("O bolo sumiu. Só um dos três está mentindo.", "The cake is gone. One of the three is lying.")
      : tr("Continue a investigação a bordo.", "Pick up your investigation.");
  return ticket(label, title, note, action, tr("Investigar", "Investigate"), art);
}
export function travel(o) {
  const { p, score, cal, tr } = o;
  const count = chapterStars(score.stars).filter(Boolean).length;
  return `${identity(p, tr)}
 ${suggestion(o)}
 <div class="trio">
 ${btn("story", icon("ticket") + twoWords(tr("História", "Story"), count + "/12"), "trip-card")}
 ${btn("day", icon("calendar") + twoWords(tr("Desafio", "Challenge"), tr("Do dia", "Daily")), "trip-card")}
 ${btn("arena", icon("duo") + twoWords(tr("Com amigos", "With friends"), tr("Jogar", "Play")), "trip-card")}
 </div>
 <div class="rail-actions">
 ${btn("tasks", icon("star") + tr("Missões", "Missions"), "text-link")}
 ${btn("wheel", icon("spark") + (p.spin < cal.day ? tr("Giro grátis", "Free spin") : tr("Roleta", "Wheel")), "text-link")}
 ${btn("mail", icon("bell") + (p.seen === edition ? tr("Novidades", "What’s new") : tr("Novo · ", "New · ") + edition), "text-link")}</div>
 ${chapterCards(o)}
 <div class="rail-actions">
 ${btn("bluff", icon("eye") + tr("Blefar", "Bluff"))}
 ${btn("forge", icon("ticket") + tr("Criar caso", "Create"))}
 ${btn("help", icon("question") + tr("Ajuda", "Help"))}</div>
 ${notice("spark", o.pocket.saved ? tr("Nada custa dinheiro. O jogo salva as conquistas neste navegador.", "No real money. This browser holds your achievements.") : tr("O navegador bloqueou o salvamento. Suas conquistas duram só nesta aba.", "Storage is blocked. Your achievements last for this tab only."))}`;
}
export const festivalBanner = (
  cal,
  tr,
  flash,
) => `<div class="full-ticket festival hue-${cal.monthIndex}" style="--festival:${tones[gear[flash ? "flash" + cal.flash.item : "season" + cal.monthIndex].tone][1]}">
 <div><span class="overline">${flash ? tr("Relâmpago · até ", "Flash · through ") + nowTime(cal.flash.end) : tr("Temporada · ", "Season · ") + cal.month.slice(4) + "/" + cal.month.slice(0, 4)}</span>
 <h3>${special(cal.monthIndex, tr, flash).title}</h3>
 ${btn(flash ? "flash" : "festival", tr("Abrir o caso", "Play case") + more(), "sun")}</div>
 <div class="fob">${portrait(special(cal.monthIndex, tr, flash).actor, "happy", { [flash ? "hat" : "coat"]: gear[flash ? "flash" + cal.flash.item : "season" + cal.monthIndex] })}</div></div>`;
export function tasksPage(o) {
  const { p, tr, cal } = o;
  const t = missions(p, cal, tr);
  const labels = {
    d: tr("Hoje", "Today"),
    w: tr("Nesta semana", "This week"),
    m: tr("Neste mês", "This month"),
    f: tr("Parada surpresa", "Surprise stop"),
  };
  return `${btn("wheel", icon("spark") + twoWords(p.spin < cal.day ? tr("Um giro grátis", "One free spin") : tr("Volta às 00h UTC", "Back at 00:00 UTC"), tr("Roleta do Biti", "Biti’s wheel")) + more(), "roll-call")}
 ${cal.flash.active ? festivalBanner(cal, tr, true) : ""}
 ${wrap(["f", "d", "w", "m"], (period) => {
   const group = t.filter((x) => x.period === period);
   if (!group.length) return "";
   return `<div class="quest-section">${period === "m" ? festivalBanner(cal, tr, false) : ""}<div class="row-head"><h3>${labels[period]}</h3><small>${group.filter((x) => x.claimed).length}/${group.length}</small></div>
 ${wrap(
   group,
   (x) => `<article class="objective">
 <div><b>${x.title}</b><small>${x.have}/${x.target} ${ruler(x.have, x.target, x.title)}</small>
 ${gifts(x.reward, tr)}</div>
 ${x.claimed ? `<span class="taken">${icon("check")}${tr("Feito", "Done")}</span>` : x.have >= x.target ? btn("claim:" + x.key, tr("Resgatar", "Claim"), "sun") : btn(x.action, tr("Jogar", "Play") + more(), "soft")}
 </article>`,
 )}</div>`;
 })}
 ${notice("calendar", tr("A virada é às 00h UTC. A semana começa na segunda. Cada caso conta uma vez ao dia. A cada 15 dias, uma parada surpresa dura 2 ou 3 dias.", "Resets at midnight UTC, weeks start on Monday. Each case counts once a day. A surprise stop lasts 2 or 3 days every 15 days."))}`;
}
export function wheelPage({ p, cal, tr }) {
  const done = p.spin >= cal.day;
  return `<div class="wheel-stage"><div class="overline">${tr("Uma vez ao dia · grátis", "Once a day · free")}</div>
 <h3>${tr("Próxima parada…", "Next stop…")}</h3>
 ${wheelArt().replace('class="roulette"', `class="roulette" style="transform:rotate(${done ? wheelAngle(p.spinSlot) : 0}deg)"`)}
 <div class="spin-gift" aria-live="polite">${done ? gifts(spinGifts[p.spinSlot], tr) : btn("spin", tr("Girar a roleta", "Spin the wheel") + icon("spark"), "sun")}</div>
 <p>${done ? tr("Giro recebido. Volte depois das 00h UTC.", "Collected. Come back after midnight UTC.") : tr("Um prêmio garantido. Pode pular um dia sem perder nada.", "One guaranteed prize. Skipping a day costs nothing.")}</p>
 ${btn("tasks", icon("back") + tr("Ver missões", "See missions"), "soft")}
 <details class="odds"><summary>${tr("Prêmios e chances", "Prizes and odds")}</summary>
 ${wrap(spinGifts, (r, i) => `<div class="row-head"><strong>${odds[i]}%</strong>${gifts(r, tr)}</div>`)}</details></div>`;
}
const collection = (tr) => [
  tr("Casacos", "Coats"),
  tr("Chapéus", "Hats"),
  tr("Óculos", "Glasses"),
  tr("Pescoço", "Neck"),
  tr("Vozes", "Voices"),
];
function rankRewards(p, tr) {
  const next = trophies.find((t) => t.level && !p.owned.includes(t.id));
  const head = next
    ? tr("Nível ", "Level ") + next.level + " · " + text(next.label, tr)
    : tr("Coleção de nível completa", "All level rewards earned");
  return `<details class="odds badges"><summary>${icon("crown")} ${head}</summary>
 ${wrap(
   trophies.filter((t) => t.level),
   (t) =>
     `<div class="row-head"><span>${tr("Nível ", "Level ")}${t.level}</span><b>${text(t.label, tr)} ${p.owned.includes(t.id) ? icon("check") : ""}</b></div>`,
 )}</details>`;
}
const earnedHow = (item, tr) =>
  item.level
    ? tr("Nível ", "Level ") + item.level
    : item.concert
      ? tr("Festa", "Party")
      : item.vip
        ? "VIP"
        : tr("Evento", "Event");
export function profilePage({ p, tr }) {
  return `${identity(p, tr)}
 ${btn("press", icon("camera") + tr("Criar enigma de bolso", "Create a pocket puzzle") + more(), "text-link")}
 ${btn("passport", icon("ticket") + tr("Levar meu progresso", "Transfer progress") + more(), "text-link")}
 ${rankRewards(p, tr)}
 <h3>${tr("Escolha seu detetive", "Pick your detective")}</h3>
 <div class="head-select">${wrap([9, 0, 1, 2, 3, 4, 5, 6, 7, 8], (id) => btn("face:" + id, face(p, "idle", id) + `<span>${character(id, tr)}</span>`, "passenger", pressed(id === p.avatar)))}</div>
 <h3>${tr("Seu codinome", "Your codename")}</h3>
 <div class="aliases">${wrap(nicknames, (_, j) => btn("alias:" + j, nick(j, tr), "small-choice", pressed(j === p.name)))}</div>
 ${notice("duo", tr("Cada detetive guarda seu visual. Nas partidas aparecem seu codinome e o personagem, sem nomes reais.", "Each detective keeps an outfit. Games use your codename and character, no real names."))}
 ${btn("shop", tr("Abrir ateliê", "Open wardrobe") + more(), "sun wide")}`;
}
export function shopPage({ p, tr, tab, pick }) {
  const worn = wearing(p);
  const slot = slots[tab] || "coat",
    current = worn[slot];
  const sample = gear[pick]?.slot === slot ? gear[pick] : current;
  const owned = p.owned.includes(sample.id);
  const gearPreview = { ...worn, [slot]: sample };
  const color = tones[sample.tone];
  const action =
    sample.id === current.id
      ? `<span class="taken">${icon("check")}${tr("Em uso", "Equipped")}</span>`
      : owned
        ? btn("equip:" + sample.id, tr("Usar", "Equip") + icon("check"), "sun")
        : sample.gift
          ? btn(
              sample.vip ? "offer:vip" : sample.level ? "identity" : sample.concert ? "express" : "tasks",
              earnedHow(sample, tr) + more(),
              "soft",
            )
          : btn("offer:" + sample.id, tr("Comprar", "Get") + diamond(sample.cost), "sun");
  return `<div class="dressing">
 <div class="fitting" style="--cloth:${color[1]}">
 ${btn("identity", portrait(p.avatar, "idle", gearPreview), "fitted", label(tr("Trocar detetive", "Switch detective")))}
 <div><small>${character(p.avatar, tr)} · ${persona(p, tr)}</small>
 <h3>${text(sample.label, tr)}</h3>
 <div class="try-on">${slot === "voice" ? btn("voice:" + sample.i, icon("sound"), "soft", label(tr("Ouvir uma amostra", "Voice preview"))) : ""}
 ${action}</div>
 ${btn("identity", tr("Mudar detetive", "Switch detective") + icon("arrow"), "text-link")}</div></div>
 <div class="rack" aria-label="${tr("Escolher acessório", "Accessory type")}">${wrap(collection(tr), (title, i) => btn("rack:" + i, title, "", pressed(tab === i)))}</div>
 </div>
 <div class="stock" data-choice="${slot}">
 ${wrap(
   closet.filter((x) => x.slot === slot),
   (item) => {
     const active = p.owned.includes(item.id);
     const isWorn = current.id === item.id;
     const preview =
       item.slot === "voice" ? icon("soundwave") : portrait(p.avatar, "idle", { ...worn, [slot]: item });
     return btn(
       "try:" + item.id,
       `<span class="swatch" style="--cloth:${tones[item.tone][1]}">${preview}</span>
  <b>${text(item.label, tr)}</b>
  ${isWorn ? `<span class="taken">${icon("check")}${tr("Em uso", "On")}</span>` : active ? `<small>${tr("Seu", "Owned")}</small>` : item.gift ? `<small>${icon(item.level ? "star" : item.vip ? "crown" : item.concert ? "cake" : "calendar")}${earnedHow(item, tr)}</small>` : diamond(item.cost)}`,
       "garment",
       pressed(sample.id === item.id),
     );
   },
 )}</div>
 ${slot === "voice" ? notice("sound", tr("O personagem ganha um som próprio. A leitura usa uma voz local, quando disponível no idioma.", "Your character gets a signature sound. Reading uses a local voice if one is available for your language.")) : ""}
 ${btn("store", icon("gem") + tr("Malas, lentes e VIP", "Cases, lenses and VIP") + more(), "shop-door")}
 <small class="footnote">${tr("Experimente à vontade. Os diamantes só vêm do jogo.", "Try anything on. Diamonds come from play only.")}</small>`;
}
export function shopCounter({ p, tr }) {
  return `<div class="wallet-line">${diamond(p.gems)}<span>·</span><span>${icon("search")} ${p.vip ? "∞" : p.lenses} ${tr("lentes", "lenses")}</span>
 ${btn("shop", tr("Ateliê", "Wardrobe") + more(), "text-link")}</div>
 <div class="full-ticket vip-cloth"><div><div class="overline">${tr("Permanente neste navegador", "Permanent in this browser")}</div>
 <h3>${icon("crown")} VIP</h3><p>${tr("Coroa exclusiva e uma lente grátis por caso no Guiado e no Detetive. Sem bônus na disputa.", "Exclusive crown and one free lens per case in Guided and Detective. No competitive boost.")}</p>
 ${p.vip ? `<span class="taken">${icon("check")}${tr("Ativo", "Active")}</span>` : btn("offer:vip", tr("Quero VIP", "Get VIP") + diamond(75), "sun")}
 </div><div class="fob">${portrait(p.avatar, "happy", { ...wearing(p), hat: gear.royal })}</div></div>
 <div class="objective"><div><b>${tr("Três lentes extras", "Three extra lenses")}</b><p>${tr("Risque suspeitos ou relógios errados. Conta como dica. As dicas normais seguem grátis.", "Cross out suspects or watches. Counts as a hint. Ordinary hints stay free.")}</p></div>
 ${p.vip ? vipIcon() : btn("offer:lens", diamond(8), "soft")}</div>
 <div class="row-head"><h3>${tr("Malas de vitrine", "Window cases")}</h3></div>
 <p>${tr("Cada mala traz exatamente o que aparece abaixo. Nenhuma peça repetida.", "Each case contains exactly what you see below. No duplicate items.")}</p>
 <div class="box-stock">${wrap(
   boxes(p),
   (
     box,
     i,
   ) => `<article>${luggage(i)}<h4>${[tr("Carteiro", "Courier"), tr("Expresso", "Express"), tr("Primeira classe", "First class")][i]}</h4>
 ${box ? gifts(box.reward, tr) + btn("offer:" + box.id, tr("Ver", "View") + diamond(box.cost), "soft") : `<small>${tr("Coleção completa", "Collection complete")}</small>`}</article>`,
 )}</div>
 ${notice("gem", tr("Ganhe diamantes nos casos, nas missões e no giro grátis. Sem dinheiro real, assinatura ou troca por dinheiro.", "Earn diamonds from cases, missions and free spins. No real money, subscriptions or cash-outs."))}
 ${btn("tasks", tr("Ganhar diamantes", "Earn diamonds") + more(), "sun wide")}`;
}
export function confirmPage({ p, tr, product }) {
  const deal = offer(p, product);
  if (!deal)
    return (
      notice("bell", tr("Essa oferta mudou. Volte à loja.", "Offer changed. Please return to the shop.")) +
      btn("store", tr("Ver loja", "View shop"))
    );
  const box = deal.index != null;
  const item = gear[deal.reward.item];
  const image = box
    ? luggage(deal.index)
    : item
      ? portrait(p.avatar, "happy", { ...wearing(p), [item.slot]: item })
      : icon(product === "vip" ? "crown" : "search");
  const balance = p.gems - deal.cost + (deal.reward.gems || 0);
  const enough = p.gems >= deal.cost;
  return `<div class="checkout"><div class="preview-item">${image}</div>
 <h3>${product === "vip" ? tr("Passe VIP permanente", "Permanent VIP pass") : box ? tr("Abrir a mala?", "Open the case?") : tr("Confirmar troca?", "Confirm exchange?")}</h3>
 <p>${product === "vip" ? tr("Uma lente grátis por caso no Guiado e no Detetive. Conta como dica. Sem renovação.", "One free lens per case in Guided and Detective. Counts as a hint. No renewal.") : tr("Você vai receber", "You will get")}</p>
 ${product === "vip" ? vipIcon() : ""}${gifts(deal.reward, tr)}
 <div class="bill"><div>${tr("Seu saldo", "Balance")} ${diamond(p.gems)}</div><div>${tr("Preço", "Price")} ${diamond("−" + deal.cost)}</div>
 ${enough ? `<div>${tr("Saldo final", "After exchange")} ${diamond(balance)}</div>` : `<div>${tr("Faltam", "Still need")} ${diamond(deal.cost - p.gems)}</div>`}</div>
 <div class="duet">${btn("back", tr("Voltar", "Back"))}
 ${enough ? btn("buy:" + deal.id, tr("Confirmar", "Confirm") + diamond(deal.cost), "sun") : btn("tasks", tr("Ganhar mais", "Earn more"), "sun")}</div>
 <p class="footnote">${tr("Só diamantes ganhos no jogo.", "Only diamonds earned in play.")}</p></div>`;
}
export function haulPage({ p, tr, haul }) {
  if (!haul) return shopCounter({ p, tr });
  const { reward: r, box } = haul;
  const item = gear[r.item];
  return `<div class="checkout parcel">${box != null ? luggage(box, true) : ""}
 <div class="preview-item">${portrait(p.avatar, "happy", { ...wearing(p), ...(item ? { [item.slot]: item } : {}) })}</div>
 <h3>${tr("Entrega especial!", "Special delivery!")}</h3>${gifts(r, tr)}
 <div class="duet">${btn("store", tr("Loja", "Store"))}${item ? btn("equip:" + item.id, tr("Usar agora", "Equip now"), "sun") : btn("travel", tr("Investigar", "Investigate"), "sun")}</div></div>`;
}
export function newsPage({ tr }) {
  return `<div class="duet">${btn("opening", icon("play") + tr("Rever abertura", "Replay opening"))}${btn("suggest", icon("quote") + tr("Sugestões", "Feedback"), "sun")}</div>
 ${wrap(
   updates,
   (
     row,
   ) => `<div class="release"><div class="row-head"><h3>${text(row.title, tr)}</h3><span class="version">v${row.version}</span></div>
 ${wrap(row.cards, ([pic, title, detail, action]) => btn(action, icon(pic) + `<span><b>${text(title, tr)}</b><small>${text(detail, tr)}</small></span>` + more(), "update-card"))}</div>`,
 )}
 ${notice("heart", tr("Personagens, trilha e ilustrações feitos para o BITI. A aventura continua no seu dispositivo.", "Characters, score and illustrations made for BITI. Your adventure stays on this device."))}
 ${btn("help", icon("question") + tr("Como jogar", "How to play"), "wide soft")}`;
}
export function feedbackPage({ tr, draft, type }) {
  return `<div class="mailbox">
 <div class="friendly">${burst("happy", 2)}<p>${tr("Olívia anota. O que faria você chamar alguém para jogar?", "Olivia’s listening. What would make you invite someone to play?")}</p></div>
 <div class="trio">${wrap([tr("Ideia", "Idea"), tr("Crítica", "Feedback"), "Bug"], (text, i) => btn("kind:" + i, text, "soft", pressed(i === type)))}</div>
 <label for="message">${tr("Mensagem", "Message")}</label>
 <textarea maxlength="800" id="message" rows="6" placeholder="${type === 2 ? tr("O que você fez? O que aconteceu?", "What did you do? What happened?") : tr("Escreva aqui…", "Write here…")}">${esc(draft)}</textarea>
 <div class="row-head"><small>${tr("Deixe dados pessoais de fora.", "Leave personal details out.")}</small><small id="length">${draft.length}/800</small></div>
 <div class="duet">${btn("copyfeedback", icon("book") + tr("Copiar", "Copy"), "sun", disabled(!draft.trim()))}
 ${btn("savefeedback", icon("download") + tr("Salvar texto", "Save note"), "soft", disabled(!draft.trim()))}</div>
 <p>${tr("Copie a mensagem e cole no GitHub se quiser enviá-la. O rascunho fica nesta janela e o jogo não envia nada por conta própria.", "Copy and paste your note into GitHub if you wish to send it. Your draft stays in this window. Nothing is sent automatically.")}</p>
 <a class="soft" href="https://github.com/Ishb4r4/BITI/issues/new" target="_blank" rel="noopener noreferrer">${tr("Abrir página no GitHub", "Open GitHub")} ↗</a></div>`;
}
