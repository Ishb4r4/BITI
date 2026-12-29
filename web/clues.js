// Keep the question steady when a child makes a mistake. Only the little
// detective's sentence changes. Both hints are opt-in and never gate a level.
import { things, different } from "../src/platform.mjs";
import { passenger } from "../src/night-cases.mjs";
import { sceneText } from "../src/mystery.mjs";
import { target, levels, total } from "../src/trail.mjs";

export const nameOf = (item, tr) => tr(...things[item]);
export const list = (items, tr) => items.map((k) => nameOf(k, tr)).join(", ");
export const direction = (d, tr) =>
  tr(["cima", "direita", "baixo", "esquerda"][d], ["up", "right", "down", "left"][d]);
export const spot = (k, n, tr) =>
  tr(
    "Linha " + (1 + Math.floor(k / n)) + ", coluna " + (1 + (k % n)),
    "Row " + (1 + Math.floor(k / n)) + ", column " + (1 + (k % n)),
  );
export const lastPart = (p) => levels[p.id - 1].length === p.part + 1;
const pairing = (p, k, tr) => {
  const row = p.rows[k],
    i = different(row);
  return tr(
    "Falou “" + nameOf(row.said[i], tr) + "”, mas levou " + nameOf(row.bag[i], tr) + "!",
    "Said “" + nameOf(row.said[i], tr) + "” but packed " + nameOf(row.bag[i], tr) + "!",
  );
};
export const matchingPassenger = (p, s) =>
  p.rows.findIndex((row, k) => different(row) < 0 && !s.misses.includes(k));
const levelOne = [
  ["Meu bolo sumiu! Compare cada balão com a mala embaixo.", "My cake is gone! Check each bubble and bag."],
  ["A Rita só tinha uma fatia. Cadê o resto do bolo?", "Rita had just one slice. Where's the rest?"],
  ["Quem escondeu uma pista na mala?", "Who hid a clue in their bag?"],
  ["Agora são dois desenhos. Olhe um de cada vez.", "Two pictures now. Check one at a time."],
  ["Em uma mala, um dos desenhos foi trocado.", "Just one picture in a bag has changed."],
];
function question(p, s, tr) {
  const first = p.rank === 1;
  const seq = p.answers?.length,
    step = s.hits.length;
  switch (p.kind) {
    case "bag":
      return [
        tr("Quem mentiu?", "Who lied?"),
        tr("Toque na mala com um desenho trocado.", "Tap the bag that doesn’t match its bubble."),
        !p.variant && p.id <= 5
          ? tr(...levelOne[p.id - 1])
          : p.rank === 3
            ? tr(
                "Três desenhos por mala. Só um é diferente.",
                "Three pictures per bag. Just one is different.",
              )
            : tr("Compare cada balão com a mala logo abaixo.", "Compare each bubble with the bag below."),
        matchingPassenger(p, s) === -1
          ? tr("Só uma mala sobrou. Toque nela!", "Only one bag left. Tap it!")
          : tr("Veja o par marcado. ", "See the marked pair. ") +
            passenger(p.rows[matchingPassenger(p, s)].id, tr) +
            tr(" falou a verdade.", " told the truth."),
      ];
    case "lost":
      return [
        tr("O que sumiu?", "What’s missing?"),
        tr("Toque no desenho que desapareceu.", "Tap the picture that disappeared."),
        p.rank >= 3
          ? tr(
              "Mudaram de lugar! Procure cada desenho na segunda fila.",
              "They moved! Find each picture in the second row.",
            )
          : tr(
              "Um desenho estava na fila de cima e sumiu da de baixo.",
              "One picture from the top row is missing below.",
            ),
        tr("Marquei as duplas. Qual ficou sem par?", "I marked the pairs. Which one has no match?"),
      ];
    case "shade":
      return [
        p.wanted.length === 1
          ? tr("De quem é a sombra?", "Whose shadow?")
          : tr("Olhe as sombras", "Look at the shadows"),
        p.wanted.length === 1
          ? tr("Toque no desenho que faz essa sombra.", "Tap the picture that casts this shadow.")
          : tr("Escolha a fila na mesma ordem.", "Choose the row in the same order."),
        first
          ? tr(
              "O farol apagou! Olhe o formato, mesmo sem as cores.",
              "The light went out! Check the shape without the colors.",
            )
          : tr("Compare os contornos da esquerda para a direita.", "Match the outlines from left to right."),
        tr("Agora compare as sombras de cima e de baixo.", "Now compare the shadows above and below."),
      ];
    case "pattern":
      return [
        p.rank < 3 ? tr("O que vem agora?", "What comes next?") : tr("O que falta?", "What’s missing?"),
        p.rank < 3
          ? tr("Toque na próxima figura da fila.", "Tap the next picture in the row.")
          : tr("Escolha o desenho que completa a fila.", "Pick the picture that fills the gap."),
        first
          ? tr("Um, outro, um, outro… Os dois se revezam!", "One, then the other… They take turns!")
          : tr(
              "O grupo de " + p.period + " desenhos se repete. Leia da esquerda para a direita.",
              "The group of " + p.period + " repeats. Read from left to right.",
            ),
        tr("Destaquei a mesma casa no grupo anterior.", "I marked the same spot in the previous group."),
      ];
    case "count":
      return [
        tr("Quantos você vê?", "How many?"),
        p.wanted.length === 1
          ? tr("Conte as cópias do desenho em destaque.", "Count matches for the picture at the top.")
          : tr("Conte os dois tipos juntos.", "Count both kinds together."),
        first
          ? tr(
              "Vamos conferir a compra. Conte só os desenhos na caixa.",
              "Let's check the order. Only count pictures in the box.",
            )
          : tr(
              "Conte uma fila de cada vez. Depois toque no total.",
              "Count one row at a time. Then tap the total.",
            ),
        tr("Os que valem estão marcados. Conte só esses.", "I marked the ones to count. How many?"),
      ];
    case "walk":
      return [
        tr("Onde vou parar?", "Where will I land?"),
        first
          ? tr("Siga a seta e toque onde o Biti chega.", "Follow the arrow. Tap where Biti lands.")
          : tr("Siga as setas. Toque só no fim.", "Follow the arrows. Tap only the last spot."),
        first
          ? tr("Comece em mim. Uma seta vale um passo.", "Start with me. Each arrow is one step.")
          : tr(
              "Saia do Biti. Leia as setas da esquerda para a direita.",
              "Start at Biti. Read the arrows from left to right.",
            ),
        tr("Último passo para ", "One last step ") + direction(p.moves.at(-1), tr) + ".",
      ];
    case "wire":
      return [
        tr("Acenda a luz!", "Light it up!"),
        p.editable.length === 1
          ? tr("Toque na peça dourada para girar.", "Tap the gold tile to turn it.")
          : tr("Gire as peças douradas para ligar o fio.", "Turn the gold tiles to join the wire."),
        first
          ? tr(
              "Ligue o raio à lâmpada. Cada toque gira uma peça.",
              "Connect the bolt to the bulb. Each tap turns a piece.",
            )
          : tr(
              "Siga o fio aceso a partir do raio. Os pontos precisam se tocar.",
              "Follow the glow from the bolt. Make the ends meet.",
            ),
        tr(
          "Gire a peça marcada. Faça o fio seguir a linha pontilhada.",
          "Turn the marked tile. Follow the dotted path.",
        ),
      ];
    case "echo":
      return [
        s.preview ? tr("Guarde a ordem", "Remember these") : tr("Repita o sinal", "Repeat the signal"),
        s.preview
          ? tr("Veja a fila. Quando souber, toque em Pronto.", "Study the row. When you’re ready, tap Ready.")
          : tr("Toque nos desenhos na mesma ordem.", "Tap the pictures in the same order."),
        s.preview
          ? tr(
              "Desta vez vou esconder a fila. Pode olhar sem pressa.",
              "This time I’ll hide the row. Take all the time you need.",
            )
          : step
            ? tr(`Já temos ${step} de ${seq}. Qual vem agora?`, `${step} of ${seq} done. Which comes next?`)
            : p.rank >= 3
              ? tr("A fila sumiu. Se esquecer, use Rever.", "The row is hidden. Use Peek if you forget.")
              : tr(
                  "Comece pela esquerda. Um toque para cada figura.",
                  "Start on the left. One tap per picture.",
                ),
        tr("O próximo sinal é ", "The next signal is ") + nameOf(p.options[target(p, s)], tr) + ".",
      ];
    case "alibi":
      return [
        tr("Quem eu procuro?", "Who am I after?"),
        p.avoid.length
          ? tr("Ache quem tem tudo do ✓ e nada do ✕.", "Find all the ✓ items and no ✕ items.")
          : p.want.length > 1
            ? tr("Encontre quem tem os dois desenhos.", "Find who has both pictures.")
            : tr("Toque em quem tem esse desenho.", "Tap the one with this picture."),
        p.avoid.length
          ? tr(
              "O ✓ diz o que precisa ter. O ✕ diz o que não pode ter.",
              "✓ means they need it. ✕ means they can’t have it.",
            )
          : tr("Olhe o que cada um trouxe para o teatro.", "Check what everyone brought to the theater."),
        p.avoid.length
          ? tr("Descarte quem tem ", "Rule out anyone with ") + list(p.avoid, tr) + "."
          : tr("Procure na mala de cada um por ", "Check each bag for ") + list(p.want, tr) + ".",
      ];
    case "mirror":
      return [
        tr("Tudo ao contrário", "In reverse"),
        tr("Toque na fila que vai do fim para o início.", "Tap the row in reverse order."),
        tr(
          "No reflexo, o último vira o primeiro. E o primeiro vira o último!",
          "In the reflection, the last comes first. The first goes last!",
        ),
        tr("Leia a fila de cima começando pela direita.", "Read the top row starting from the right."),
      ];
    case "grid":
      return [
        tr("O mapa do céu", "The star chart"),
        tr("Complete a fila do ? sem repetir desenhos.", "Fill the ? row without repeating a picture."),
        step
          ? tr("Isso! Agora veja a próxima fila marcada.", "That's it! Now look at the next marked row.")
          : tr(
              "Cada desenho aparece uma vez por fila. Qual falta na fila marcada?",
              "Each picture appears once per row. What’s missing from the marked row?",
            ),
        tr("Risquei as opções que já estão nessa fila.", "I crossed out the choices already in this row."),
      ];
    case "scale":
      return [
        tr("Quanto pesa?", "How heavy?"),
        tr("Some os pesos dos objetos na balança.", "Add up the weights on the scale."),
        first
          ? tr(
              "Em cima, o peso de um só. Quanto pesam dois juntos?",
              "The top shows one item's weight. What do two weigh together?",
            )
          : tr(
              "Veja quanto vale cada um. Conte os repetidos também!",
              "Check what each weighs. Count the repeats too!",
            ),
        tr("Agora é só somar ", "Now add ") + p.basket.map((k) => p.weights[k]).join(" + ") + ".",
      ];
    case "double":
      return [
        step ? tr("Falta mais um!", "One more!") : tr("Quem mentiu?", "Who lied?"),
        tr("Toque nas duas malas com desenhos trocados.", "Tap the two bags with mismatched pictures."),
        step
          ? tr("Você já achou um. Procure a outra troca.", "You found one. Find the other swap.")
          : tr(
              "Desta vez dois mentiram! Compare o balão e a mala de cada um.",
              "Two liars this time! Compare each bubble to its bag.",
            ),
        matchingPassenger(p, s) < 0
          ? tr("Quem sobrou trocou um desenho.", "Everyone left switched a picture.")
          : passenger(p.rows[matchingPassenger(p, s)].id, tr) +
            tr(" falou a verdade. Compare os outros.", " told the truth. Check the others."),
      ];
  }
}
function explanation(p, s, tr) {
  const k = p.answers?.[0];
  const answer = p.options?.[k];
  switch (p.kind) {
    case "bag":
      return [passenger(p.rows[k].id, tr) + tr(" mentiu!", " lied!"), pairing(p, k, tr)];
    case "lost":
      return [
        tr("Achou!", "Found it!"),
        tr("Sumiu só este desenho", "Just one went missing") + " — " + nameOf(answer, tr) + ".",
      ];
    case "shade":
      return [
        tr("É essa!", "That’s it!"),
        tr("A sombra combina com ", "The shadow matches ") + list(p.wanted, tr) + ".",
      ];
    case "pattern":
      return [
        tr("Completou!", "A match!"),
        tr(
          "O grupo se repete a cada " + p.period + " figuras.",
          "The pattern repeats every " + p.period + " pictures.",
        ),
      ];
    case "count":
      return [
        tr("Boa conta!", "Good count!"),
        tr("Você achou ", "You found ") + answer + tr(" na caixa!", " in the box!"),
      ];
    case "walk":
      return [
        tr("Cheguei!", "I made it!"),
        tr("Parei aqui", "I landed here") + " — " + nameOf(p.cells[k], tr) + ".",
      ];
    case "wire":
      return [tr("Acendeu!", "It’s lit!"), tr("A luz chegou até a lâmpada.", "The power reached the bulb.")];
    case "echo":
      return [
        tr("Sinal recebido!", "Signal received!"),
        tr("Você repetiu toda a fila na ordem certa.", "You repeated the whole row in order."),
      ];
    case "alibi":
      return [passenger(answer.id, tr) + "!", tr("Todas as pistas combinam.", "All the clues match.")];
    case "mirror":
      return [
        tr("Isso mesmo!", "That’s right!"),
        tr("O último virou o primeiro.", "The last picture became the first."),
      ];
    case "grid":
      return [
        tr("Céu completo!", "Sky complete!"),
        tr("Nenhuma figura se repete na mesma fila.", "Each picture appears only once per row."),
      ];
    case "scale":
      return [
        tr("Peso certo!", "Perfect weight!"),
        p.basket.map((k) => p.weights[k]).join(" + ") + " = " + answer,
      ];
    case "double":
      return [
        tr("Peguei os dois!", "Got them both!"),
        p.answers.map((i) => passenger(p.rows[i].id, tr)).join(tr(" e ", " and ")) +
          tr(" trocaram desenhos.", " changed pictures."),
      ];
  }
}
function tryAgain(p, s, tr) {
  const k = s.last;
  if (p.rows)
    return (
      passenger(p.rows[k].id, tr) +
      tr(" disse a verdade. Os desenhos são iguais.", " told the truth. The pictures match.")
    );
  switch (p.kind) {
    case "lost":
      return tr("Ainda está lá embaixo. Qual sumiu?", "That one is still below. Which is gone?");
    case "shade":
      return tr("A borda é diferente. Compare os formatos.", "The outline is different. Check the shapes.");
    case "pattern":
      return tr(
        "Volte " + p.period + " casas a partir do ponto de interrogação.",
        "Count back " + p.period + " spots from the question mark.",
      );
    case "count":
      return p.options[k] < p.options[p.answers[0]]
        ? tr("Tem mais! Confira até o fim da caixa.", "There are more! Count to the end.")
        : tr("Tem menos. Conte só os que combinam.", "Too many! Count just the matches.");
    case "walk":
      return tr("Volte ao Biti. Um passo por seta.", "Back to Biti. One step per arrow.");
    case "echo":
      return tr("Essa não. Continue do mesmo ponto!", "Not this one. Try the same spot again!");
    case "alibi":
      return p.avoid.some((x) => p.options[k].items.includes(x))
        ? tr("Tem um desenho proibido pelo ✕.", "This one has an item marked ✕.")
        : tr("Falta um dos desenhos com ✓.", "A picture marked ✓ is missing.");
    case "mirror":
      return tr("Comece pelo último e volte um de cada vez.", "Start at the end and go back one by one.");
    case "grid":
      return tr(
        "Esse já está na fila. Qual está faltando?",
        "That one is in this row already. What’s missing?",
      );
    case "scale":
      return tr("Veja o peso de cada objeto lá em cima.", "Check the weight of each item at the top.");
  }
}
export function promptFor({ p, s }, tr) {
  if (s.solved) {
    const [title, sub] = explanation(p, s, tr);
    const note = !lastPart(p)
      ? tr("Vamos para a próxima pista.", "On to the next clue.")
      : p.id === total
        ? tr("Vamos descobrir o segredo da praça!", "Let’s find the secret of the square!")
        : !p.variant
          ? sceneText(p.id, tr)
          : tr("Boa! Você resolveu a nova versão.", "You solved the new version!");
    return { title, sub, note };
  }
  const [title, sub, start, hint] = question(p, s, tr);
  if (s.preview) return { title, sub, note: start };
  if (s.help === 2 && p.rows) {
    const name = passenger(p.rows[target(p, s)].id, tr);
    return {
      title,
      sub,
      note:
        p.kind === "double"
          ? tr(
              "Toque em " + name + ". Os desenhos não combinam.",
              "Tap " + name + ". The pictures don't match.",
            )
          : tr(
              "Toque na mala de " + name + ". Os desenhos não combinam.",
              "Tap " + name + "’s bag. The pictures don't match.",
            ),
    };
  }
  const missed = s.misses.includes(s.last);
  const note =
    s.help === 2
      ? tr("Mostrei onde tocar. Procure a marca dourada.", "Tap the spot with the gold ring.")
      : missed
        ? tryAgain(p, s, tr)
        : s.help === 1
          ? hint
          : start;
  return { title, sub, note };
}
