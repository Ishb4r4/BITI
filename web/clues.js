// Keep the question steady when a child makes a mistake. Only the little
// detective's sentence changes. Both hints are opt-in and never gate a level.
import { things, different } from "../src/platform.mjs";
import { passenger } from "../src/night-cases.mjs";
import { sceneText } from "../src/mystery.mjs";
import { stepsApart } from "../src/afterparty.mjs";
import { target, levels, total } from "../src/trail.mjs";

export const nameOf = (item, tr) => tr(...things[item]);
export const markName = (value, tr) => (typeof value === "number" ? String(value) : nameOf(value, tr));
export const list = (items, tr) => items.map((k) => nameOf(k, tr)).join(", ");
export const direction = (d, tr) =>
  tr(["cima", "direita", "baixo", "esquerda"][d], ["up", "right", "down", "left"][d]);
export const spot = (k, n, tr) =>
  tr(
    "Linha " + (1 + Math.floor(k / n)) + ", coluna " + (1 + (k % n)),
    "Row " + (1 + Math.floor(k / n)) + ", column " + (1 + (k % n)),
  );
export const lastPart = (p) => levels[p.id - 1].length === p.part + 1;
const capitalized = (value) => value.charAt(0).toUpperCase() + value.slice(1);
const pairing = (p, k, tr) => {
  const row = p.rows[k],
    i = different(row);
  if (p.swap) {
    const a = nameOf(row.said[i], tr),
      b = nameOf(row.bag[i], tr);
    return tr(
      capitalized(a) + " e " + b + " trocaram de lugar!",
      "The " + a + " and " + b + " switched places!",
    );
  }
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
  ["Agora são dois desenhos. Compare um de cada vez.", "Two pictures now. Check one at a time."],
  ["Os mesmos desenhos, na ordem errada!", "Same two pictures, wrong order!"],
  ["São três por mala. Algum desenho mudou?", "Three per bag. Did a picture change?"],
];
// Keep the noun next to its picture, including irregular plurals.
const quantities = {
  cake: ["os bolos", "cakes"],
  apple: ["as maçãs", "apples"],
  ice: ["os sorvetes", "ice creams"],
  fish: ["os peixes", "fish"],
  banana: ["as bananas", "bananas"],
  donut: ["as rosquinhas", "doughnuts"],
  key: ["as chaves", "keys"],
  bell: ["os sinos", "bells"],
  flower: ["as flores", "flowers"],
  duck: ["os patos", "ducks"],
  rocket: ["os foguetes", "rockets"],
  star: ["as estrelas", "stars"],
  melon: ["as melancias", "watermelons"],
  mug: ["as canecas", "mugs"],
  bow: ["os laços", "bows"],
  gem: ["os diamantes", "diamonds"],
  ball: ["as bolas", "balls"],
  gift: ["os presentes", "gifts"],
};
function question(p, s, tr) {
  if (p.twoLost) {
    const half = s.hits.length > 0;
    return [
      half ? tr("Falta mais um!", "One more!") : tr("Dois sumiram!", "Two are missing!"),
      p.link
        ? tr("Compare Antes com a fila do selo.", "Compare Before with the stamped row.")
        : tr("Compare Antes e Depois.", "Compare Before and After."),
      half
        ? tr("Um já voltou. Toque no outro que sumiu.", "One is back. Tap the other missing picture.")
        : tr(
            "Toque nos dois que sumiram. Pode ser em qualquer ordem.",
            "Tap both missing pictures in any order.",
          ),
      tr(
        "Deixei os pares mais claros. Veja o que sobrou.",
        "I dimmed the pairs. Look at what’s left on top.",
      ),
    ];
  }
  if (p.beam) {
    const step = s.hits.length;
    return [
      p.id === 16 ? tr("Acenda o farol!", "Light the beacon!") : tr("Ligue as luzes!", "Lights on!"),
      p.link
        ? tr("Siga as sombras do selo, em ordem.", "Follow the stamped shadows in order.")
        : tr("Toque nas figuras na ordem das sombras.", "Match the shadows from left to right."),
      step === 0
        ? p.link
          ? tr(
              "Ache a fila com seu selo. Qual é a primeira sombra?",
              "Find your stamped row. What’s the first shadow?",
            )
          : tr(
              "Comece pela primeira sombra. Qual desenho encaixa?",
              "Start with the first shadow. Which picture fits?",
            )
        : step === 1
          ? tr("Uma acesa! Agora a sombra do meio.", "One lit! Match the middle shadow.")
          : tr("Só falta a última sombra!", "Just the last shadow to go!"),
      tr("Compare o contorno da casa dourada.", "Match the outline in the gold frame."),
    ];
  }
  if (p.link && p.kind !== "alibi") {
    const mark = markName(p.link.key, tr);
    const instruction = tr("Use a fila com “" + mark + "”.", "Use the “" + mark + "” row.");
    const title = tr("Siga o selo", "Follow the stamp");
    const focus = tr("Separei a fila com seu selo.", "I marked the row with your stamp.");
    switch (p.kind) {
      case "lost":
        return [
          tr("O que sumiu?", "What’s missing?"),
          tr("Compare Antes com a fila do selo.", "Compare Before with the stamped row."),
          p.id === 8
            ? tr("Achamos este selo na mala. Veja a fila marcada!", "The bag gave us a stamp. Check its row!")
            : tr(
                "Falta um desenho na fila com “" + mark + "”.",
                "One picture is missing from the " + mark + " row.",
              ),
          tr("Um desenho de cima ficou sem par.", "One picture above has no match."),
        ];
      case "pattern":
        return [
          tr("Qual falta?", "What fits?"),
          tr("Complete a fila do selo.", "Complete the stamped pattern."),
          instruction + " " + tr("O grupo se repete.", "Watch the group repeat."),
          tr("Volte " + p.period + " casas a partir do ?.", "Go back " + p.period + " spots from the ?."),
        ];
      case "walk":
        return [
          tr("Aonde vou?", "Where to?"),
          tr("Siga as setas do selo. Toque no fim.", "Follow the stamped arrows. Tap the end."),
          instruction + " " + tr("Comece no Biti.", "Start at Biti."),
          tr("A última seta aponta para ", "The last arrow points ") + direction(p.moves.at(-1), tr) + ".",
        ];
      case "shade":
        return [
          title,
          tr("Ache as sombras da fila do selo.", "Match the stamped silhouettes."),
          instruction + " " + tr("Compare a ordem.", "Check the order."),
          focus,
        ];
      case "mirror":
        return [
          tr("De trás pra frente", "In reverse"),
          tr("Inverta a fila do selo.", "Reverse the stamped row."),
          instruction + " " + tr("Comece no fim.", "Read from the end."),
          tr("Leia os números em ordem.", "Follow the little numbers."),
        ];
      case "count": {
        const [pt, en] = quantities[p.wanted[0]];
        return [
          tr("Conte " + pt, "Count the " + en),
          tr("Só nas caixas com este selo.", "Only boxes with this stamp."),
          p.id === 33
            ? tr(
                "O selo fica à esquerda. Some as duas caixas marcadas.",
                "Stamps are on the left. Add the two marked boxes.",
              )
            : tr(
                "Veja o selo à esquerda. Use as duas caixas com “" + mark + "”.",
                "Look left. Use both boxes with the “" + mark + "” stamp.",
              ),
          tr("Some os desenhos que marquei.", "Add up the marked pictures."),
        ];
      }
      case "scale":
        return [
          tr("Quanto pesa?", "How heavy?"),
          tr("Some só a fila do selo.", "Weigh only the stamped row."),
          p.pair
            ? tr(
                "O segundo peso é o do par. Tire o primeiro para achar o outro.",
                "The pair is weighed together. Subtract the first weight.",
              )
            : instruction + " " + tr("Some os pesos.", "Add the weights."),
          tr("Some ", "Add ") + p.basket.map((k) => p.weights[k]).join(" + ") + ".",
        ];
    }
  }
  if (p.id === 35 && p.part === 0)
    return [
      tr("Qual é a barraca?", "Which stall?"),
      tr("Ache o selo pela sombra.", "Match the stamp to its shadow."),
      tr(
        "A receita rasgou! Só sobrou o contorno do selo.",
        "The recipe tore! Only the stamp’s outline is left.",
      ),
      tr("Compare os contornos.", "Compare the outlines."),
    ];
  if (p.id === 35 && p.part === 1)
    return [
      tr("Qual ingrediente?", "Which ingredient?"),
      tr("Complete a receita que se repete.", "Fill the gap in the repeating recipe."),
      tr(
        "A receita repete um trio. Qual é o desenho que falta?",
        "Three pictures repeat. Which went missing?",
      ),
      tr("Conte três casas para trás.", "Count back three places."),
    ];
  const first = p.rank === 1;
  const seq = p.answers?.length,
    step = s.hits.length;
  switch (p.kind) {
    case "mail":
      return [
        tr("Qual selo se repete?", "Which stamp repeats?"),
        tr("Toque no desenho que está em todas as cartas.", "Tap the picture on every letter."),
        first
          ? tr(
              "Olhe a primeira carta. Qual selo também está na outra?",
              "Look at the first letter. Which stamp is on both?",
            )
          : tr("Faltou em uma carta? Tente outro selo.", "Missing from a letter? Try another stamp."),
        tr("Comece pelos selos da carta de cima.", "Start with the stamps on the top letter."),
      ];
    case "sonar": {
      const one = p.buoys.length === 1;
      return [
        tr("Cadê a pérola?", "Where’s the pearl?"),
        first
          ? tr("Toque na concha a 1 passo da boia.", "Tap the shell 1 step from the buoy.")
          : one
            ? tr("Ache a concha a 2 passos da boia.", "Find the shell 2 steps from the buoy.")
            : tr(
                "Cada boia mostra quantos passos até a concha.",
                "Each buoy shows how many steps to the shell.",
              ),
        first
          ? tr(
              "Comece na boia. Ande uma casa, sem ir na diagonal.",
              "Start at the buoy. Move one square. No diagonals.",
            )
          : one
            ? tr(
                "Um passo para o lado e outro para cima ou para baixo.",
                "One step sideways, then one up or down.",
              )
            : tr(
                "Sem diagonais! Conte o caminho mais curto de cada boia.",
                "No diagonals! Count the shortest path from each buoy.",
              ),
        one
          ? tr("Conte as casas. A boia é o zero.", "Count squares. The buoy is zero.")
          : tr(
              "Marquei as conchas que servem para a primeira boia.",
              "I marked shells that fit the first buoy.",
            ),
      ];
    }
    case "film": {
      const previous = step ? nameOf(p.options[s.hits.at(-1)], tr) : "";
      return [
        tr("Monte o filme!", "Make the movie!"),
        first
          ? tr(
              "Toque nas duas figuras na ordem da seta.",
              "Tap the two pictures in the order shown by the arrow.",
            )
          : tr("Toque nas cenas em ordem. Siga as setas.", "Tap the pictures in order. Follow the arrows."),
        step
          ? tr("Depois de " + previous + ", qual vem?", "What comes after " + previous + "?")
          : first
            ? tr(
                "Veja o par lá em cima. Toque primeiro na figura antes da seta.",
                "Look at the pair above. Tap the picture before the arrow first.",
              )
            : tr(
                "Comece pela cena que nunca vem depois de outra.",
                "Start with the picture that never follows another.",
              ),
        step
          ? tr(
              "Veja a seta que sai de " + previous + ".",
              "Follow the arrow that starts at " + previous + ".",
            )
          : tr(
              "Qual desenho só aparece à esquerda das setas?",
              "Which picture only appears to the left of arrows?",
            ),
      ];
    }
    case "bag":
      return [
        p.swap ? tr("Quem inverteu?", "Spot the swap!") : tr("Quem mentiu?", "Who lied?"),
        p.swap
          ? tr("Toque na mala com a ordem trocada.", "Tap the bag with a different order.")
          : tr("Toque na mala com um desenho trocado.", "Tap the bag that doesn’t match."),
        !p.variant && p.id <= 5
          ? tr(...levelOne[p.id - 1])
          : p.swap
            ? tr(
                "Duas figuras trocaram de lugar. Compare com o balão.",
                "Two pictures traded places. Check each bubble.",
              )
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
        p.id === 12
          ? tr(
              "Confira as duas sombras. Só a primeira não basta!",
              "Check both shadows. The first one isn’t enough!",
            )
          : first
            ? tr(
                "O farol apagou! Olhe o formato, mesmo sem as cores.",
                "The light went out! Check the shape without the colors.",
              )
            : tr(
                "Compare os contornos da esquerda para a direita.",
                "Match the outlines from left to right.",
              ),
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
          ? s.assisted
            ? tr(
                "A fila voltou! Você pode continuar de onde parou.",
                "There it is! Keep going where you left off.",
              )
            : tr(
                "Desta vez vou esconder a fila. Pode olhar sem pressa.",
                "This time I’ll hide the row. Take all the time you need.",
              )
          : step
            ? tr(`Já temos ${step} de ${seq}. Qual vem agora?`, `${step} of ${seq} done. Which comes next?`)
            : p.rank >= 3
              ? tr("Rever mostra a fila e vale como dica.", "Peek shows the row and counts as a hint.")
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
      if (p.rank === 4 && !step)
        return [
          tr("Olhe a coluna", "Look down"),
          tr("Qual falta de cima para baixo?", "Which picture is missing in the column?"),
          tr(
            "Faltam dois na fila. Olhe só a coluna marcada.",
            "Two gaps in the row! Read the marked column.",
          ),
          tr("Risquei os que já estão nessa coluna.", "I crossed out the ones in the column."),
        ];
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
      if (p.pair)
        return [
          tr("Pese o par", "Weigh the pair"),
          tr("Ache o peso de cada um e some.", "Find each weight, then add."),
          tr(
            "O par pesa " +
              (p.weights[0] + p.weights[1]) +
              ". Tire " +
              p.weights[0] +
              " para achar o outro peso.",
            "Subtract the known weight from the pair.",
          ),
          tr("Some ", "Add ") + p.basket.map((k) => p.weights[k]).join(" + ") + ".",
        ];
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
        p.rank >= 3
          ? tr("A ordem conta! Toque nas duas malas.", "Order matters! Tap both wrong bags.")
          : tr("Toque nas duas malas com desenhos trocados.", "Tap the two bags with mismatched pictures."),
        step
          ? tr("Você já achou um. Procure a outra troca.", "You found one. Find the other swap.")
          : p.rank >= 3
            ? tr(
                "Procure um desenho novo ou dois que trocaram de lugar.",
                "Look for a new picture or two that swapped places.",
              )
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
    case "mail":
      return [
        tr("Correio entregue!", "Mail delivered!"),
        tr(
          "O selo de " + nameOf(answer, tr) + " aparece em todas!",
          "Every letter has the " + nameOf(answer, tr) + " stamp!",
        ),
      ];
    case "sonar":
      return [
        tr("Achou a pérola!", "Found the pearl!"),
        p.buoys.length === 1
          ? tr("A pérola estava bem nessa concha.", "The pearl was inside that shell.")
          : tr("Todas as distâncias batem.", "Every distance fits."),
      ];
    case "film":
      return [
        tr("Luz, câmera, ação!", "Lights, camera, action!"),
        tr("Cada cena encaixou na próxima.", "Each picture leads to the next."),
      ];
    case "bag":
      return [
        passenger(p.rows[k].id, tr) + (p.swap ? tr(" trocou!", " did it!") : tr(" mentiu!", " lied!")),
        pairing(p, k, tr),
      ];
    case "lost":
      if (p.twoLost)
        return [
          tr("Achou os dois!", "Found both!"),
          capitalized(
            p.before
              .filter((x) => !p.after.includes(x))
              .map((x) => nameOf(x, tr))
              .join(tr(" e ", " and ")),
          ) + tr(" estão de volta!", " are back!"),
        ];
      return [
        tr("Achou!", "Found it!"),
        tr("Sumiu só este desenho", "Just one went missing") + " — " + nameOf(answer, tr) + ".",
      ];
    case "shade":
      if (p.beam)
        return [
          tr("Tudo aceso!", "All lit up!"),
          tr("Você acendeu as três luzes.", "You lit all three lights."),
        ];
      return [
        tr("É essa!", "That’s it!"),
        (p.wanted.length === 1
          ? tr("A sombra combina com ", "The shadow matches ")
          : tr("Você alinhou ", "You matched ")) +
          list(p.wanted, tr) +
          ".",
      ];
    case "pattern":
      return [
        tr("Completou!", "A match!"),
        tr(
          "O grupo se repete a cada " + p.period + " figuras.",
          "The pattern repeats every " + p.period + " pictures.",
        ),
      ];
    case "count": {
      const heading = tr("Boa conta!", "Good count!");
      if (p.link?.bins) {
        const terms = p.link.bins
          .filter((row) => row.mark === p.link.key)
          .map((row) => row.items.filter((item) => item === p.wanted[0]).length);
        const name = tr(...quantities[p.wanted[0]]).replace(/^[oa]s /, "");
        return [heading, terms.join(" + ") + " = " + answer + " " + name + "."];
      }
      return [heading, tr("Você achou ", "You found ") + answer + tr(" na caixa!", " in the box!")];
    }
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
        p.rank === 4
          ? tr("Sem repetir nas filas nem nas colunas!", "No repeats across or down!")
          : tr("Nenhuma figura se repete na mesma fila.", "Each picture appears only once per row."),
      ];
    case "scale":
      return [
        tr("Peso certo!", "Perfect weight!"),
        p.basket.map((k) => p.weights[k]).join(" + ") + " = " + answer,
      ];
    case "double":
      return [
        tr("Peguei os dois!", "Got them both!"),
        p.rank >= 3
          ? tr("Veja as trocas em destaque.", "See the highlighted changes.")
          : p.answers.map((i) => passenger(p.rows[i].id, tr)).join(tr(" e ", " and ")) +
            tr(" trocaram desenhos.", " changed pictures."),
      ];
  }
}
function tryAgain(p, s, tr) {
  const k = s.last;
  if (p.link?.bins) {
    const v = p.options[k],
      other = p.link.bins.find((row) => row.mark !== p.link.key).mark;
    if (v === p.link.all)
      return tr(
        "A caixa com " + markName(other, tr) + " é de outra barraca.",
        "The " + markName(other, tr) + " box belongs to another stall.",
      );
    if (v === p.link.bulk)
      return tr(
        "Você contou outro desenho junto. Confira o pedido.",
        "A different picture slipped in. Check the order.",
      );
    return tr("Tem outra caixa com o mesmo selo!", "Look for a second box with that stamp!");
  }
  if (p.link?.rows && s.misses.length === 1) {
    const other = p.link.rows.find((x) => x.mark !== p.link.key);
    if (other && p.options) {
      const { line } = other;
      const response = p.options[k];
      const choseOther =
        p.kind === "lost"
          ? !line.includes(response)
          : p.kind === "shade"
            ? p.beam
              ? !s.hits.length && line[0] === response
              : line.every((v, i) => v === response[i])
            : p.kind === "mirror"
              ? line.every((v, i) => v === response.at(-1 - i))
              : p.kind === "scale"
                ? line.reduce((s, x) => s + p.weights[x], 0) === response
                : p.kind === "pattern" && line[p.missing - p.period] === response;
      if (choseOther)
        return tr(
          "Essa resposta vale na outra fila! Veja a que marquei.",
          "That works on the other row! Try the one I marked.",
        );
    }
  }
  if (p.rows)
    return (
      passenger(p.rows[k].id, tr) +
      tr(" disse a verdade. Os desenhos são iguais.", " told the truth. The pictures match.")
    );
  switch (p.kind) {
    case "mail": {
      const i = p.letters.findIndex((row) => !row.includes(p.options[k])) + 1;
      return tr(
        "Faltou esse selo na carta " + i + ". Compare de novo.",
        "That stamp is missing from letter " + i + ". Look again.",
      );
    }
    case "sonar": {
      const b = p.buoys.find(({ at, distance }) => stepsApart(at, k, p.n) !== distance);
      const d = stepsApart(b.at, k, p.n);
      return tr(
        "Da boia marcada até aí " +
          (d === 1 ? "é 1 passo" : "são " + d + " passos") +
          ". Precisa dar " +
          b.distance +
          ".",
        "That’s " +
          d +
          (d === 1 ? " step" : " steps") +
          " from the marked buoy. You need " +
          b.distance +
          ".",
      );
    }
    case "film":
      return !s.hits.length
        ? tr(
            "Outra cena vem antes dessa. Veja as setas.",
            "Something comes before that one. Check the arrows.",
          )
        : tr(
            "Veja a última cena que você pôs. Para onde vai a seta?",
            "Look at your last picture. Where does its arrow go?",
          );
    case "lost":
      return tr("Ainda está lá embaixo. Qual sumiu?", "That one is still below. Which is gone?");
    case "shade":
      if (p.beam)
        return p.wanted.includes(p.options[k])
          ? tr(
              "Essa figura vem depois. Veja a ordem das sombras.",
              "Save that one for later. Check the shadow order.",
            )
          : tr("Compare a forma com a próxima sombra.", "Compare the outline with the next shadow.");
      if (p.wanted.length === 2)
        return p.wanted[0] === p.options[k][0]
          ? tr("A primeira bate. Confira a segunda sombra.", "The first matches. Check the second shadow.")
          : p.wanted[1] === p.options[k][1]
            ? tr("A segunda bate. Confira a primeira sombra.", "The second matches. Check the first shadow.")
            : tr("Compare as duas sombras, na mesma ordem.", "Compare both shadows in order.");
      return p.wanted.every((x) => p.options[k].includes(x))
        ? tr("Os desenhos são esses! Agora confira a ordem.", "Right shapes! Check their order.")
        : tr("A borda é diferente. Compare os formatos.", "The outline is different. Check the shapes.");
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
      if (p.rank === 4 && !s.hits.length)
        return tr("Esse já está na coluna.", "That one is already in this column.");
      return tr(
        "Esse já está na fila. Qual está faltando?",
        "That one is in this row already. What’s missing?",
      );
    case "scale":
      return p.pair
        ? tr("Desconte o primeiro peso do par.", "Subtract the first weight from the pair.")
        : tr("Veja o peso de cada objeto lá em cima.", "Check the weight of each item at the top.");
  }
}
export function sendsMark(p) {
  return Boolean(levels[p.id - 1][p.part + 1]?.linked || p.save);
}
function carry(p, tr) {
  const mark = markName(p.find, tr);
  if (p.id === 35 && p.part === 0)
    return tr(
      "Barraca de " + mark + "! Agora falta o ingrediente.",
      "The " + mark + " stall! Now find the ingredient.",
    );
  if (p.id === 35 && p.part === 1)
    return tr(
      "O pedido leva " + mark + ". Vamos conferir as caixas.",
      "We need " + mark + ". Let’s check the boxes.",
    );
  if (p.id === 150 && p.part === 3)
    return tr("O trem partiu! Agora, a carta no bolo.", "The train is off! Next, the letter on the cake.");
  if (p.id === 150 && p.part === 7)
    return tr("Já temos os ingressos. Vamos ao recife!", "We have our tickets. On to the reef!");
  if (p.id === 150 && p.part === 11)
    return tr("Pegamos o filme! Vamos para o cinema.", "We have the film! Let’s go to the cinema.");
  if (p.id === 120 && p.part === 3)
    return tr("Quatro luzes! Vamos subir ao pico.", "Four lights! Next stop, the peak.");
  if (p.id === 120 && p.part === 7)
    return tr("Oito luzes! Só falta abrir a praça.", "Eight lights! Let’s unlock the square.");
  const next = levels[p.id - 1][p.part + 1];
  if (p.id === 8)
    return tr("Esse desenho virou selo! Ache a fila com ele.", "We have a stamp! Find its row next.");
  if (next.linked) {
    if (next.kind === "alibi")
      return tr("Procure quem levou " + mark + ".", "Look for whoever packed " + mark + ".");
    if (next.kind === "count")
      return p.part
        ? tr(
            "Vamos contar " + quantities[p.find][0] + " da nossa entrega!",
            "Let’s count the " + quantities[p.find][1] + " in our order!",
          )
        : tr("Este selo marca as caixas que vamos abrir.", "This stamp marks the boxes we need to open.");
    return tr(
      "Seu selo é “" + mark + "”. Ache a fila com ele!",
      "Your stamp is “" + mark + "”. Find its row!",
    );
  }
  if (p.save === "order")
    return tr(
      "Guardei o selo da loja. Falta saber o que comprar.",
      "I saved the stall stamp. What should we buy?",
    );
  if (p.save === "alibi")
    return tr(
      "Primeira pista da mala! Vamos buscar a segunda.",
      "One clue for the bag! Let’s find the other.",
    );
  const follow = {
    mail: ["Chegou uma carta! Vamos conferir os selos.", "Mail time! Let’s check the stamps."],
    sonar: ["O mar está brilhando. Onde está a pérola?", "The sea is glowing. Where’s the pearl?"],
    film: ["Ué, misturaram as cenas. Vamos pôr em ordem!", "The scenes got mixed up. Let’s sort them out!"],
    bag: ["Quem escondeu a próxima pista na mala?", "Who hid our next clue in a bag?"],
    lost: ["Espera… tem um desenho sumindo!", "Wait… a picture is disappearing!"],
    shade: ["Olha aquela sombra! O que será?", "Wait, what’s that shadow?"],
    pattern: ["Ouvi um código se repetindo. Vamos decifrar?", "I hear a repeating code. Can we crack it?"],
    count: ["A entrega chegou. Vamos conferir a caixa?", "Our delivery is here. Let’s check the box."],
    walk: ["Pegadas! Vamos seguir as setas.", "Footprints! Let’s follow the arrows."],
    wire: ["A luz piscou! Tem um fio solto por aqui.", "The light flickered! There’s a loose wire."],
    echo: ["Uma mensagem! Você consegue repetir o sinal?", "A message! Can you repeat the signal?"],
    alibi: ["Alguém passou por aqui com a próxima pista.", "Someone walked by with the next clue."],
    mirror: [
      "O lago está mostrando um recado de trás pra frente.",
      "The pond is showing a message backwards.",
    ],
    grid: ["Olhe para o céu. Faltam estrelas no mapa!", "Look up. There are stars missing from the chart!"],
    scale: ["Uma encomenda pro Biti! Quanto será que pesa?", "A package for Biti! How much does it weigh?"],
    double: ["Duas malas suspeitas. Vamos abrir as duas?", "Two suspicious bags. Let’s check them both."],
  };
  return tr(...follow[next.kind]);
}
export function promptFor({ p, s }, tr) {
  if (s.solved) {
    const [title, sub] = explanation(p, s, tr);
    const note = !lastPart(p)
      ? carry(p, tr)
      : p.id === total
        ? tr("Lá vem a nossa cena! Vamos ver?", "Here comes our scene. Shall we watch?")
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
      note: p.swap
        ? tr("Toque na mala de " + name + ". A ordem mudou.", "Tap " + name + "’s bag. The order changed.")
        : p.kind === "double"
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
