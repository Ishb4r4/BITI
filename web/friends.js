import { icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import {
  btn,
  label,
  pressed,
  gifts,
  notice,
  disabled,
  twoWords,
  wrap,
  nowTime,
  esc,
  persona,
} from "./club-art.js";
import { accuracy } from "./clock-board.js";
import { outfitCode, decodeLook } from "../src/wardrobe.mjs";
import { leaders, pairs } from "../src/club.mjs";
import { finalTime, points, rankCompare, receipt } from "../src/clockwork.mjs";

export function relayUrl(code, lang) {
  const online = ["https:", "http:"].includes(location.protocol);
  if (!online) return code;
  const here = location.origin + location.pathname;
  const base = here === __PUBLIC_URL__ + "index.html" ? __PUBLIC_URL__ : here;
  return base + "?lang=" + lang + "#" + code;
}
export function linkBox(code, o) {
  const { lang, tr } = o;
  const offline = location.protocol === "file:";
  return `<section class="relay-box">
 <h4>${tr("Passe o bilhete", "Pass the ticket")}</h4>
 <input id="trip-url" aria-label="${tr("Convite", "Invitation")}" readonly value="${esc(relayUrl(code, lang))}"/>
 <div class="duet">${offline ? "" : btn("copyurl", icon("share") + tr("Copiar link", "Copy link"))}
 ${btn("copycode", icon("ticket") + (offline ? tr("Copiar código", "Copy code") : tr("Só código", "Copy code")))}
 ${code.startsWith("run-") ? btn("snapshot", icon("camera") + tr("Salvar cartão", "Save card"), "soft score-photo") : ""}</div>
 ${typeof navigator.share === "function" ? btn("sendurl", icon("duo") + tr("Compartilhar…", "Share…"), "wide soft") : ""}
 <small>${location.protocol === "file:" ? tr("Passe este código. No BITI 2.0, seu par abre Duelo e cola em “Recebeu um bilhete?”.", "Pass this code. In BITI 2.0, open Play and paste it under “Got a ticket?”.") : tr("Use o código em outra cópia do BITI 2.0. O link usa o site atual.", "Use the code in another copy of BITI 2.0. The link uses this site.")}</small>
 </section>`;
}
const playerPic = (p, mood) => portrait(p.avatar, mood, decodeLook(p.look));
function playerRow(x, tr, pos = 0, me = false) {
  return `<div class="record${me ? " current" : ""}">${pos ? `<b>${pos}</b>` : ""}
 <span class="player-badge">${playerPic(x, "idle")}</span>
 <span><b>${persona(x, tr)}${x.partner ? " + " + persona(x.partner, tr) : ""}</b><small>${finalTime(x.ms)} · ${accuracy(x.misses, tr)}</small></span>
 <strong>${points(x) * (x.partner ? 2 : 1)}<small> pts</small></strong></div>`;
}
const ruleNote = (tr) =>
  notice(
    "clock",
    tr(
      "3 relógios valem 3.000 pts. Cada erro tira 300 pontos. O bônus é de até 299 pts e cai 1 por segundo. Empate? Menos erros, depois menor tempo.",
      "3 watches earn 3,000 pts. Each miss costs 300 points. Up to 299 bonus points, dropping by one per second. Fewer misses then fastest time break ties.",
    ),
  );
export function leaderPage(o) {
  const { tr, p, cal, teamView } = o;
  const rows = teamView ? pairs(p, cal.day) : leaders(p, cal.day);
  const duet = (r, i) =>
    `<div class="record"><b>${i + 1}</b><div class="player-badge">${playerPic(r.a, "idle")}</div><span><b>${persona(r.a, tr)} + ${persona(r.b, tr)}</b><small>${finalTime(r.ms)} · ${accuracy(r.misses, tr)}</small></span><strong>${r.score}<small> pts</small></strong></div>`;
  return `<div class="score-table">
 <div class="duet">${btn("board:race", tr("Corridas", "Races"), "soft", pressed(!teamView))}${btn("board:pair", tr("Duplas", "Teams"), "soft", pressed(teamView))}</div>
 <div class="row-head"><h3>${teamView ? tr("Duplas de hoje", "Today’s teams") : tr("Corrida de hoje", "Today’s race")}</h3><small>UTC · ${nowTime(cal.day)}</small></div>
 <p>${teamView ? tr("Melhor soma de cada dupla nos bilhetes completados aqui. A sala ao vivo tem placar próprio.", "Best combined score per team on completed tickets here. Live rooms have separate standings.") : tr("Melhor resultado de cada detetive neste navegador. Inclui bilhetes de amigos. Sem bônus de VIP.", "Best score per detective in this browser, including friends’ tickets. No VIP bonus.")}</p>
 ${wrap(rows, teamView ? duet : (x, i) => playerRow(x, tr, i + 1, x.avatar === p.avatar && x.name === p.name)) || notice("ticket", tr("O primeiro lugar está livre.", "First place is open."))}
 ${teamView ? notice("duo", tr("Cada trecho vale 2.000 pontos mais até 299 de velocidade. Cada erro tira 300 pontos. Em empate, menos erros e depois menor tempo total.", "Each leg is 2,000 plus up to 299 for speed. Each miss costs 300 points. Fewer misses then fastest combined time break ties.")) : ruleNote(tr)}
 ${notice("ticket", tr("O placar é entre amigos. As marcas por bilhete usam o tempo de cada aparelho. A sala ao vivo tem classificação própria.", "A friendly scoreboard. Ticket times come from each device. Live rooms have their own rankings."))}
 <div class="duet">${btn(teamView ? "pair" : "race", teamView ? tr("Nova dupla", "New team") : tr("Correr", "Race"), "sun")}${btn("tasks", tr("Prêmios", "Rewards"))}</div>
 </div>`;
}
const needDifferent = (p, a) => p.name === a.name;
export function arenaPage(o) {
  const { p, tr, cal, liveAllowed } = o;
  const best = leaders(p, cal.day)[0];
  return `<div class="full-ticket compete"><div>
 <div class="overline">${tr("Duelo · Três relógios", "Race · Three watches")}</div>
 <h3>${tr("Por um segundo", "By a second")}</h3>
 <p>${best ? tr("Na frente · ", "Leading · ") + persona(best, tr) + " · " + points(best) + " pts" : tr("Faça seu tempo e convide alguém a bater seu recorde.", "Set a time, then dare a friend to beat it.")}</p>
 ${btn("race", tr("Correr", "Race") + icon("arrow"), "sun")}</div>
 <div class="eight-pair">${portrait(1, "suspect")}${portrait(0, "happy")}</div></div>
 <div class="duet">${btn("leaders", icon("crown") + tr("Ranking", "Rankings"))}${btn("identity", icon("duo") + persona(p, tr))}</div>
 <div class="arena-picks">
 ${btn("press", icon("camera") + twoWords(tr("Dá para jogar na própria imagem", "Playable in a single picture"), tr("Enigma de bolso", "Pocket puzzle")) + icon("arrow"), "update-card")}
 ${btn("pair", icon("duo") + twoWords(tr("Em dupla · Cada um no seu tempo", "Team up · Take turns"), tr("Correio partido", "Split mail")) + icon("arrow"), "update-card")}
 ${btn("live", icon("bolt") + twoWords(liveAllowed ? tr("Duelo ou dupla · 2 pessoas", "Race or team · 2 seats") : tr("Requer o servidor de salas", "Needs the room server"), tr("Sala ao vivo", "Live room")) + icon("arrow"), "update-card")}
 ${btn("forge", icon("quote") + twoWords(tr("Escolha 1 ou 2 mentiras", "Choose 1 or 2 lies"), tr("Inventar um caso", "Make a mystery")) + icon("arrow"), "update-card")}
 </div>
 <div class="ticket-entry"><label for="run-code">${tr("Recebeu um bilhete?", "Got a ticket?")}</label>
 <div class="insert-code"><input id="run-code" maxlength="256" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${tr("Cole o link ou código", "Paste link or code")}"/>${btn("import", tr("Abrir", "Open"), "sun")}</div></div>
 ${notice("calendar", tr("O circuito muda à meia-noite UTC. Um convite conserva o percurso daquele dia.", "The course changes at midnight UTC. An invite keeps that day’s course."))}`;
}
export function readyPage(s, o) {
  const { tr, p } = o,
    team = s.modeKey === "pair",
    a = s.invite?.a;
  return `<div class="prepare-run">
 <div class="two-portraits">${a ? playerPic(a, "idle") : portrait(team ? 2 : 1, "idle")}${icon(team ? "duo" : "bolt")}${playerPic(s, "happy")}</div>
 <div class="overline">${team ? tr("Em dupla", "Team") : tr("Duelo", "Race")} · ${nowTime(s.day)}</div>
 <h3>${team ? (a ? tr("A carta chegou!", "Mail’s here!") : tr("Correio partido", "Split mail")) : a ? tr("Bata esse tempo", "Beat this time") : tr("Corrida do dia", "Daily race")}</h3>
 ${a ? playerRow(a, tr) : ""}
 <p>${
   team
     ? a
       ? tr(
           "As duas respostas do seu par destrancam uma pista em cada um dos seus relógios. Abra os dois e juntem os pontos.",
           "Your partner’s two answers unlock a clue on each watch. Open both and pool your scores.",
         )
       : tr(
           "Ache os dois relógios. Cada um libera uma pista que seu par vai precisar para completar a entrega.",
           "Find two watches. Each releases a clue your partner needs to finish the delivery.",
         )
     : tr(
         "Ache o único relógio que deixa o número certo de pistas falsas. Três rodadas. Sem dicas, sem eliminação.",
         "Pick the one watch with the right number of false clues. Three rounds. No hints, no elimination.",
       )
 }</p>
 ${team ? notice("duo", tr("Cada trecho vale 2.000 pts, menos 300 por erro e até 299 extras pela velocidade. A pontuação é da dupla.", "Each leg is 2,000 pts minus 300 per miss, plus up to 299 for speed. Scores combine.")) : ruleNote(tr)}
 <div class="row-head"><b>${tr("Você joga como ", "Playing as ") + persona(s, tr)}</b>
 ${btn("rename", icon("retry") + tr("Trocar", "Switch"), "text-link")}</div>
 ${btn("go", icon("play") + tr("Começar agora", "Start now"), "sun wide")}
 <p class="footnote">${tr("O relógio só começa quando você tocar em começar.", "The clock only starts when you press start.")}</p>
 </div>`;
}
export function setupRun(mode, p, cal, invite = null) {
  const { a } = invite || {};
  const name = a && needDifferent(p, a) ? (p.name + 1) % 24 : p.name;
  return {
    avatar: p.avatar,
    name,
    look: outfitCode(p),
    invite,
    day: a?.day || cal.day,
    modeKey: mode,
    part: a && mode === "pair" ? 1 : 0,
  };
}
export function runResult(s, o) {
  const { p, tr } = o;
  const { a, b } = s,
    team = a.mode === "pair";
  const match = b && rankCompare(a, b);
  const winner = !match ? tr("Empate!", "A tie!") : persona(match < 0 ? a : b, tr) + tr(" venceu!", " wins!");
  const title = b
    ? team
      ? tr("Entrega completa!", "Delivered!")
      : winner
    : team
      ? tr("Pistas a caminho", "Clues on their way")
      : tr("Sua marca", "Your time");
  const reply = receipt(a, b);
  return `<div class="race-end"><div class="overline">${team ? tr("Em dupla", "Team") : tr("Duelo", "Race")} · ${nowTime(a.day)}</div>
 <h3>${title}</h3>${playerRow(a, tr, 0, !b)}${b ? playerRow(b, tr, 0, true) : ""}
 ${team && b ? `<div class="together">${icon("duo")} ${points(a) + points(b)} pts</div>` : ""}
 ${gifts(s.reward, tr)}
 <p>${
   b
     ? tr("Devolva o bilhete para compararem as duas marcas.", "Send the ticket back to compare both scores.")
     : team
       ? tr(
           "Passe o bilhete para alguém terminar a entrega. Um relógio seu abre uma pista no outro lado.",
           "Give a friend the ticket to finish the delivery. Each watch you found unlocks a clue on the other side.",
         )
       : tr(
           "Envie a corrida ou passe o celular para jogar na mesma pista.",
           "Send the race or pass the phone to play the exact same course.",
         )
 }</p>
 ${!b ? btn("handoff", icon("duo") + tr("Passar o celular", "Pass the phone"), "sun wide") : ""}
 ${linkBox(reply, o)}<div class="duet">${btn("arena", tr("Voltar", "Back"))}${btn(team ? "pair" : "leaders", team ? tr("Nova dupla", "New team") : tr("Ranking", "Rankings"))}</div>
 <p class="footnote">${tr("Comparação entre amigos. Os tempos de bilhetes vêm do aparelho de cada pessoa.", "Friendly scores. Ticket times come from each player’s own device.")}</p></div>`;
}
export function liveLobby({ tr, liveAllowed }, code = "") {
  if (!liveAllowed)
    return `<div class="brief"><h3>${tr("Jogo em tempo real", "Live play")}</h3><p>${tr("Esta cópia funciona sem servidor. Você ainda pode fazer uma corrida, jogar em dupla por bilhete ou passar o celular.", "This copy runs without a server. You can race, take turns with a partner by ticket or pass the phone.")}</p>
 ${btn("race", tr("Correr por bilhete", "Race by ticket"), "sun wide")}
 ${btn("pair", tr("Em dupla por bilhete", "Team up by ticket"), "soft wide")}
 <details class="odds"><summary>${tr("Como abrir uma sala", "Hosting a room")}</summary>
 <p>${tr("O código do BITI inclui um servidor de salas. Com Node.js 22.12+, abra a pasta do jogo e rode node scripts/serve.mjs. O arquivo HTML sozinho não conecta os jogadores.", "The BITI source includes a room server. With Node.js 22.12+, run node scripts/serve.mjs in the game folder. A standalone HTML file cannot connect players.")}</p></details></div>`;
  return `<div class="brief"><h3>${tr("Sala para dois", "Room for two")}</h3>
 <p>${tr("Duas pessoas com acesso a este servidor. Usem duas janelas ou dispositivos. A sala só começa quando os dois estiverem prontos.", "Two people with access to this server. Use separate windows or devices. Play starts when both are ready.")}</p>
 <div class="insert-code"><input id="join-code" maxlength="6" aria-label="${tr("Código da sala", "Room code")}" placeholder="BCD234" value="${esc(code)}" autocomplete="off" autocapitalize="characters" spellcheck="false"/>${btn("join", tr("Entrar", "Join"), "sun")}</div>
 <h4>${tr("Ou abra sua sala", "Or host a room")}</h4><div class="duet">${btn("host:race", icon("bolt") + tr("Duelo", "Race"))}
 ${btn("host:team", icon("duo") + tr("Cooperativo", "Co-op"))}</div>
 ${notice("ticket", tr("Quem tem o código pode ocupar a outra vaga. A sala expira após 15 min sem atividade ou uma hora no total. Placar temporário por codinome no servidor, sem chat ou cadastro.", "The room code opens one other seat. Rooms expire after 15 minutes idle or an hour total. Temporary server scores use codenames. No chat or account."))}</div>`;
}
export function waitingRoom(r, o) {
  const { tr } = o,
    me = r.players[r.me];
  return `<div class="waiting"><div class="overline">${r.team ? tr("Em dupla", "Team") : tr("Duelo", "Race")} · ${tr("Código da sala", "Room code")}</div>
 <h3 class="room-code">${r.code}</h3>
 <div class="duet">${wrap([0, 1], (i) => {
   const x = r.players[i];
   return `<div class="visitor">${x ? playerPic(x, x.ready ? "happy" : "idle") : icon("duo")}
  <b>${x ? persona(x, tr) + (r.me === i ? tr(" (você)", " (you)") : "") : tr("Vaga livre", "Empty seat")}</b>
  <small>${x ? (x.online ? (x.ready ? tr("Pronto", "Ready") : tr("Na sala", "Here")) : tr("Reconectando", "Reconnecting")) : ""}</small></div>`;
 })}</div>
 <p>${
   r.team
     ? tr(
         "Cada um recebe metade das pistas. Troquem as pistas e votem no mesmo relógio.",
         "Each player has half the clues. Swap clues and vote for the same watch.",
       )
     : tr(
         "3 relógios, as mesmas pistas. Mais pontos vence. Erros custam 300, o bônus de tempo é de até 299.",
         "3 watches, same clues. Highest score wins. A miss costs 300, speed adds at most 299.",
       )
 }</p>
 ${r.start ? `<strong class="countdown" id="countdown">${Math.ceil((r.start - r.now) / 1000)}</strong>` : btn("ready", me.ready ? tr("Aguardando a dupla…", "Waiting for a partner…") : tr("Estou pronto", "Ready"), "wide sun", disabled(me.ready))}
 ${r.players.length < 2 ? linkBox("room-" + r.code, o) : ""}</div>`;
}
export function liveFinish(r, o, reward) {
  const { tr } = o;
  const rows = r.players.map((x) => ({ ...x, mode: "race" })),
    [a, b] = rows;
  const ready = rows.every((x) => x.ms);
  const cmp = rankCompare(a, b);
  const title = !ready
    ? tr("Você chegou!", "You finished!")
    : r.team
      ? tr("Em sintonia!", "In sync!")
      : !cmp
        ? tr("Empate", "A tie")
        : persona(cmp < 0 ? a : b, tr) + tr(" venceu!", " wins!");
  return `<div class="score-table"><h3>${title}</h3>
 ${wrap(rows, (x, i) => (x.ms ? playerRow(x, tr, 0, i === r.me) : notice("clock", persona(x, tr) + " · " + x.stage + "/3")))}
 ${r.team && ready ? `<div class="together">${points(a) + points(b)} pts</div>` : ""}
 ${gifts(reward, tr)}
 ${
   ready
     ? `<h4>${tr("Hoje neste servidor", "Today on this server")} · ${r.team ? tr("Em dupla", "Team") : tr("Duelo", "Race")}</h4>
 ${wrap(r.ranking, (x, i) => playerRow(x, tr, i + 1))}`
     : `<p>${tr("O placar fecha quando os dois chegam.", "Both players must finish to close the results.")}</p>`
 }
 ${btn("leave", tr("Sair da sala", "Leave room"), "soft wide")}</div>`;
}
