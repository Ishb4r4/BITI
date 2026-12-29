import { months, textOf } from "./wardrobe.mjs";
export function fragment(i, tr) {
  return tr("PARABÉNS", "SURPRISE")[i];
}
export function episode(i, tr, choice = 0) {
  const roof = choice === 1;
  const entries = [
    [
      0,
      "Uma porta na parede|A door in the wall",
      "O trem tem doze vagões. Rita acaba de sair do décimo terceiro com a boca cheia de papel picado.|The train has twelve cars. Rita just stepped out of car thirteen with a mouth full of confetti.",
      "“Achei que fosse granulado.” Ela cospe uma letra dourada. Tem mais sete escondidas nos relógios.|“I thought they were sprinkles.” She spits out a gold letter. Seven more are hidden in the clocks.",
    ],
    [
      3,
      "Um minuto de bigode|A minute with whiskers",
      "Caju põe um bigode no relógio. “É uma testemunha protegida.” Descubra em que hora ele escondeu a próxima letra.|Caju sticks a moustache on a clock. “Witness protection.” Find the hour hiding the next letter.",
      "O bigode espirra. Embaixo dele, uma letra cheira a vela de aniversário.|The moustache sneezes. Under it is a letter that smells of birthday candles.",
    ],
    [
      1,
      "O gato sem eco|The cat without an echo",
      "Nino mia no túnel. O eco responde “Psiu!”. Alguém lá dentro está ensaiando uma canção em segredo.|Nino meows into a tunnel. His echo whispers “Shhh!” Someone inside is rehearsing a secret song.",
      "Uma banda de grilos afina os violinos. Um deles toca tão baixo que precisa de uma escada.|A cricket orchestra tunes up. The smallest one uses a matchstick for a bow.",
    ],
    [
      2,
      "A lua no envelope|Moon mail",
      "Olívia carrega uma lua de papel num envelope grande demais. “O endereço fica por sua conta.”|Olivia carries a paper moon in a very large envelope. “I left the address up to you.”",
      "Dentro há um convite sem nome. Escolha onde a festa vai acontecer.|It’s an invitation with no name. You get to pick a party venue.",
    ],
    [
      4,
      roof ? "Arranha-céu|Sky high" : "A plataforma ronca|The snoring platform",
      roof
        ? "Lua subiu no teto. Joga uma rede nas estrelas e pesca um relógio cheio de cócegas.|Lua casts a net from the roof and catches a very ticklish watch among the stars."
        : "Lua encontrou a estação dormindo em pé. Qual despertador acorda a plataforma sem assustar o trem?|Lua found the station asleep on its feet. Which alarm will wake it without scaring the train?",
      roof
        ? "Um cometa assina o convite com a cauda. É o primeiro convidado!|A comet signs the invitation with its tail. Our first guest!"
        : "Os bancos se espreguiçam. O mais comprido aceita ser a mesa do bolo.|The benches stretch. The longest one offers to be the cake table.",
    ],
    [
      7,
      "Silêncio, maestro!|Quiet, maestro!",
      "Sol rege uma orquestra de colheres. Duas batem fora de hora e espalham pistas falsas.|Sol conducts a spoon orchestra. Two spoons miss a beat and send out false clues.",
      "Uma colher cai dentro do sino. Ele toca a risada do Biti. Por que todo mundo ficou quieto?|A spoon falls into the bell. It rings with Biti’s laugh. Why did everyone go quiet?",
    ],
    [
      8,
      "Quem apagou o céu?|Who switched off the sky?",
      "Noa apaga o céu com um interruptor minúsculo. “Preciso só de um minuto.” Ora, justamente o que sumiu!|Noa switches off the sky with a tiny switch. “I just need a minute.” The very one that went missing!",
      "Pela primeira vez, o Biti está de costas. Cole a última letra antes que ele se vire.|For once Biti is looking away. Get that last letter before he turns around.",
    ],
    [
      9,
      "A hora que não existia|The hour that never was",
      "O trem prende a respiração. O ponteiro avança um tiquinho. Há uma única hora em que a surpresa cabe.|The train holds its breath. The hand moves a tiny tick. Only one hour has room for the surprise.",
      roof
        ? "A lua de papel acende no teto do trem. O cometa pede a primeira fatia. Mas o bolo tem uma senha!|The paper moon lights up the roof. The comet asks for the first slice. But the cake has a passcode!"
        : "As malas cantam na plataforma. A estação toda faz um pedido. Mas o bolo tem uma senha!|The suitcases sing on the platform. The whole station makes a wish. But the cake has a passcode!",
    ],
  ];
  const [actor, title, open, end] = entries[i];
  return { actor, title: textOf(title, tr), open: textOf(open, tr), end: textOf(end, tr) };
}
export function special(month, tr, flash = false) {
  if (flash)
    return {
      actor: 7,
      title: tr("Correio-relâmpago", "Flash mail"),
      open: tr(
        "Sol pegou carona num raio. Descubra onde ele deixou a encomenda antes de voltar o trovão.",
        "Sol hitched a ride on a lightning bolt. Find the package before the thunder comes back.",
      ),
      end: tr(
        "A entrega chegou antes do próprio pedido. Tem um chapéu na caixa!",
        "It arrived before it was even ordered. There’s a hat inside!",
      ),
    };
  const tickets = [
    [
      "O mar comprou uma passagem para as montanhas. Onde o maquinista guardou as ondas?|The sea booked a trip to the mountains. Where did the driver pack the waves?",
      "Na concha de sorvete de Caju. Agora a praia tem sabor de manga.|Inside Caju’s ice cream cone. The beach tastes of mango now.",
    ],
    [
      "Um confete imenso escondeu o sol. Procure a máscara do primeiro folião.|A giant piece of confetti hid the sun. Find the first dancer’s mask.",
      "Era a lua de fantasia. Ganhou o concurso por unanimidade.|It was the moon in costume. A unanimous winner.",
    ],
    [
      "Alguém pendurou bilhetes nos galhos. Descubra qual deles está maduro.|Tickets are growing on the trees. Which one is ripe?",
      "Rita já fez uma torta. Sabor ida e volta.|Rita baked it into a pie. Round-trip flavour.",
    ],
    [
      "A chuva está caindo para cima. Qual relógio virou o céu do avesso?|It’s raining upwards. Which clock turned the sky inside out?",
      "Um guarda-chuva abriu do lado errado. Agora a nuvem está sequinha.|Someone opened an umbrella the wrong way. The cloud is perfectly dry.",
    ],
    [
      "O vagão brotou. Em qual relógio plantaram um pedido de desculpas?|The carriage is sprouting. Which watch grew from an apology?",
      "“Desculpe pela última fatia.” Floresceram oito bolinhos.|“Sorry about that last slice.” Eight cupcakes bloom.",
    ],
    [
      "Uma bandeirinha fugiu da festa. Ache o relógio que dança quadrilha.|A paper flag escaped the festival. Find the clock dancing in the square.",
      "Pingo achou seu par. O ponteiro de minutos era ótimo no arrasta-pé.|Pingo found a partner. The minute hand has excellent footwork.",
    ],
    [
      "Os flocos de neve chegaram de cachecol. Um deles congelou o horário de verão.|The snowflakes arrived wearing scarves. One froze the summer timetable.",
      "A geleira devolveu uma hora em cubinhos.|The glacier returned a whole hour in ice cubes.",
    ],
    [
      "A pipa da Lua puxou o trem para o alto. Encontre o carretel para pousar.|Lua’s kite lifted the train. Find the spool to land it.",
      "Descemos no andar de cima da estação. Nem sabíamos que existia.|We landed upstairs at the station. Nobody knew it had an upstairs.",
    ],
    [
      "As flores inventaram um perfume que atrasa relógios. Onde está o frasco?|The flowers made a perfume that slows down clocks. Find the bottle.",
      "Chama-se Cinco Minutinhos. Biti quer dois.|It’s called Five More Minutes. Biti wants two.",
    ],
    [
      "Um fantasma tem medo do escuro. Encontre o relógio que brilha de susto.|A ghost is afraid of the dark. Find the clock that glows when startled.",
      "Era um lençol com soluço. Agora assusta só às terças.|Just a sheet with hiccups. It only haunts on Tuesdays now.",
    ],
    [
      "As lanternas da estação saíram para ver os vaga-lumes. Ache a última acesa.|The station lamps went out to see the fireflies. Find the last one still lit.",
      "Os vaga-lumes aplaudiram piscando em código.|The fireflies blinked their applause in code.",
    ],
    [
      "Um presente pôs o Biti debaixo da árvore. Descubra o relógio que embrulhou o Natal ao contrário.|A present put Biti under the tree. Find the clock that wrapped Christmas backwards.",
      "Biti abre a fita. Dentro do presente, um trenó minúsculo perdeu o trem por um segundo.|Biti unties the ribbon. Inside it, a tiny sleigh missed its train by a second.",
    ],
  ];
  return {
    actor: [3, 0, 6, 1, 2, 6, 8, 4, 9, 8, 7, 9][month],
    title: textOf(months[month], tr),
    open: textOf(tickets[month][0], tr),
    end: textOf(tickets[month][1], tr),
  };
}
export const updates = [
  {
    version: "2.2",
    title: "Quem mentiu?|Who lied?",
    cards: [
      [
        "train",
        "Jogar uma partida rápida|Play a quick round",
        "Compare cada balão com a mala embaixo. Só um passageiro trocou um desenho. Toque nele!|Compare each bubble with the bag underneath. Just one passenger changed a picture. Tap them!",
        "platform",
      ],
    ],
  },
  {
    version: "2.1",
    title: "O Guia do Biti|Biti’s Guide",
    cards: [
      [
        "book",
        "Como a fatia sumiu?|Where did our cake go?",
        "Siga as cenas no seu ritmo. Quer voltar a uma pista? O Guia guarda a história e os treinos.|Turn the pages at your own pace. Want to revisit a clue? The Guide keeps your story and practice.",
        "notebook",
      ],
    ],
  },
  {
    version: "2.0",
    title: "O Vagão 13|Car 13",
    cards: [
      [
        "clock",
        "Uma porta a mais|One more door",
        "Ganhe uma estrela no trem. Oito casos de relógios, uma palavra escondida e uma festa sem endereço esperam por você.|Win one star on the train. Eight clock mysteries, a hidden word and a party without an address await.",
        "express",
      ],
      [
        "camera",
        "Enigma de bolso|Pocket puzzle",
        "Seu detetive esconde um minuto em uma imagem. Os amigos respondem com um número.|Hide a minute in a picture with your detective. Friends reply with a single number.",
        "press",
      ],
      [
        "duo",
        "Segundos contam|Every second counts",
        "Corra contra um amigo ou entregue metade da investigação para ele terminar. Uma pista muda de mãos.|Race a friend or pass them the second half of the investigation. A clue changes hands.",
        "arena",
      ],
      [
        "crown",
        "Seu detetive|Your detective",
        "Monte um visual, mude a voz e experimente uma lente extra. Toda moeda vem do jogo.|Dress up, change voices and try an extra lens. All currency comes from play.",
        "shop",
      ],
      [
        "calendar",
        "O que chega hoje?|What’s arriving today?",
        "Veja as missões, gire a roleta grátis e visite a estação do mês.|See your missions, spin the free wheel and visit the season stop.",
        "tasks",
      ],
    ],
  },
  {
    version: "1.0",
    title: "Linha da Meia-Noite|The Midnight Line",
    cards: [
      [
        "ticket",
        "O começo|Where it all began",
        "Doze casos, um bolo, dois finais e a chance de enganar o Biti com três mentiras.|Twelve cases, one cake, two endings and a chance to fool Biti with three lies.",
        "story",
      ],
    ],
  },
];
