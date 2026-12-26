import { btn, face, gifts, notice, starCount } from "./club-art.js";
import { icon } from "./night-art.js";
import { blankTicket } from "../src/passport.mjs";
import { levelInfo, totalStars } from "../src/club.mjs";
import { nick } from "../src/wardrobe.mjs";
export function passportPage({ p, score, tr, pocket }, pack) {
  const canLoad = blankTicket(p, score);
  const caveat = !pocket.saved
    ? notice(
        "bell",
        tr(
          "Este navegador não guarda o progresso após fechar. Guarde uma cópia antes de sair.",
          "Storage is off. Make a copy before you leave.",
        ),
      )
    : "";
  if (pack && canLoad) {
    const { club, story } = pack;
    return `<section class="checkout">
  <div class="preview-item">${face(club)}</div><h3>${nick(club.name, tr)}</h3>
  <p>${tr("Nível ", "Level ") + levelInfo(club).level} · ${starCount(totalStars(club, story) + " / 100")}</p>
  ${gifts({ xp: club.xp, gems: club.gems, lenses: club.lenses }, tr)}
  <p>${tr("Trazer este detetive e suas conquistas para este navegador? Seu idioma e sua escolha de som continuam como estão.", "Bring this detective and their progress into this browser? Your language and sound preferences will stay as they are.")}</p>
  <div class="duet">${btn("decline", tr("Cancelar", "Cancel"))}${btn("collect", tr("Trazer", "Import"), "sun")}</div>${caveat}</section>`;
  }
  return `<section class="passport"><div class="nameplate"><span class="identity-face">${face(p, "idle")}</span>
 <div><div class="overline">BITI · ${tr("Passaporte pessoal", "Personal passport")}</div><h3>${nick(p.name, tr)}</h3><span>${p.xp} XP · ${starCount(totalStars(p, score) + " / 100")}</span></div></div>
 <h3>${tr("Levar para outro aparelho", "Play on another device")}</h3>
 <p>${tr("Guarde este arquivo só para você. Ele inclui casos, recompensas, visual e saldo. Placares e sugestões ficam de fora.", "Keep the file for yourself. It holds cases, rewards, outfits and balance. Standings and feedback stay here.")}</p>
 ${btn("pack", icon("download") + tr("Salvar passaporte", "Save passport"), "sun wide")}
 <h3>${tr("Trazer de outro aparelho", "Bring a save here")}</h3>
 <p>${tr("Abra uma cópia do BITI 2.0 sem progresso e escolha o arquivo BITI.json. Confira o detetive e confirme. Cada cópia segue seu próprio caminho depois.", "In a fresh copy of BITI 2.0, choose BITI.json. Check the detective and confirm. The copies progress independently after that.")}</p>
 ${canLoad ? `<input id="bring-file" type="file" accept="application/json,.json" aria-label="${tr("Escolher passaporte BITI", "Choose BITI passport")}">` : notice("key", tr("Já há conquistas aqui. Para manter tudo como está, a importação só está disponível em perfis novos.", "This profile has progress. To preserve it, import is only available for fresh profiles."))}
 ${caveat}</section>`;
}
