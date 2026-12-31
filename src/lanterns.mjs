// Fifteen lanterns lead from a missing cake to the premiere of a mystery.
// The first line of each place is the reason to investigate it. The second
// is earned by finishing the location. No diary is required to keep playing.
export const places = [
  {
    name: ["Expresso da Lua", "Moon Express"],
    mark: "train",
    extra: "tower",
    lead: ["Meu bolo sumiu! A festa do trem era hoje.", "My cake is gone! Today was the train party."],
    clue: ["Sob o prato, um bilhete para o porto!", "Under the plate, a ticket to the harbor!"],
  },
  {
    name: ["Porto Pirilampo", "Firefly Harbor"],
    mark: "beacon",
    extra: "boat",
    lead: [
      "O farol apagou. De quem é essa sombra no cais?",
      "The light went out. What cast that shadow on the pier?",
    ],
    clue: [
      "O farol acendeu! Tem migalhas no caminho da mata.",
      "The beacon is back! Crumbs lead to the woods.",
    ],
  },
  {
    name: ["Bosque dos Ecos", "Echo Woods"],
    mark: "treehouse",
    extra: "fungi",
    lead: [
      "As marcas na trilha se repetem. Vamos segui-las?",
      "The marks on the path repeat. Let's follow them!",
    ],
    clue: ["As pegadas terminam numa cesta do mercado.", "The tracks end at a basket from the market."],
  },
  {
    name: ["Mercado do Sol", "Sunrise Market"],
    mark: "stall",
    extra: "balloon",
    lead: [
      "Alguém comprou velas. A lista de compras sumiu!",
      "Someone bought candles. The shopping list is missing!",
    ],
    clue: ["Na cesta há um mapa da Ilha das Marés.", "There's a map of Tide Island in the basket."],
  },
  {
    name: ["Ilha das Marés", "Tide Island"],
    mark: "island",
    extra: "boat",
    lead: ["Achei setas na areia. Aonde elas vão dar?", "Arrows in the sand! Where do they lead?"],
    clue: ["Um fio sai da areia e vai até a oficina.", "A wire runs through the sand to the workshop."],
  },
  {
    name: ["Oficina do Vento", "Wind Workshop"],
    mark: "windmill",
    extra: "wheel",
    lead: [
      "O vento virou os fios. Vamos ligar as luzes!",
      "The wind twisted the wires. Let's light them up!",
    ],
    clue: ["As luzes piscam como um recado vindo da neve.", "The lights blink a message from the snow."],
  },
  {
    name: ["Pico da Aurora", "Aurora Peak"],
    mark: "chalet",
    extra: "lift",
    lead: [
      "Cada desenho é um sinal enviado do alto do pico.",
      "Each picture is a signal sent from the summit.",
    ],
    clue: ["O recado diz que o teatro está lotado. Por quê?", "The message says the theater is full. Why?"],
  },
  {
    name: ["Teatro das Máscaras", "Mask Theater"],
    mark: "stage",
    extra: "balloon",
    lead: ["O elenco viu quem passou com o bolo!", "The actors saw who came by with the cake!"],
    clue: ["A cortina abriu. Há um jardim atrás do palco!", "The curtain opened. A garden behind the stage!"],
  },
  {
    name: ["Jardim dos Espelhos", "Mirror Garden"],
    mark: "pagoda",
    extra: "bridge",
    lead: ["O lago mostra tudo de trás para a frente.", "The pond shows everything in reverse order."],
    clue: ["Um reflexo mostrou a torre do observatório.", "A reflection revealed the observatory tower."],
  },
  {
    name: ["Vale das Estrelas", "Star Valley"],
    mark: "dome",
    extra: "dish",
    lead: ["Algumas estrelas sumiram da carta do céu.", "Some stars have vanished from the sky chart."],
    clue: ["As estrelas formam um dirigível. Lá vem ele!", "The stars form an airship. Here it comes!"],
  },
  {
    name: ["Cidade nas Nuvens", "Cloud City"],
    mark: "airship",
    extra: "balloon",
    lead: [
      "Só falta pesar as caixas para o voo da festa.",
      "We need to weigh the boxes for the party flight.",
    ],
    clue: ["São caixas de presentes. Todas para o Biti!", "They're gift boxes. All for Biti!"],
  },
  {
    name: ["Praça das Lanternas", "Lantern Square"],
    mark: "castle",
    extra: "wheel",
    lead: ["Meus amigos estão escondendo alguma coisa…", "My friends are hiding something…"],
    clue: ["Surpresa! O bolo era para a minha festa!", "Surprise! The cake was for my party!"],
  },
  {
    name: ["Correio do Céu", "Sky Post"],
    mark: "postoffice",
    extra: "glider",
    lead: ["Caiu uma carta no bolo! Quem mandou isso?", "A letter landed on the cake! Who sent it?"],
    clue: ["O convite diz “Procure o filme no recife”.", "The invitation says “Find the film on the reef.”"],
  },
  {
    name: ["Recife das Pérolas", "Pearl Reef"],
    mark: "shell",
    extra: "sub",
    lead: [
      "Uma pérola guarda o filme. As boias sabem onde!",
      "A pearl holds the film. The buoys know where!",
    ],
    clue: ["A pérola se abriu! O filme está todo picado.", "The pearl opened! The film is in pieces."],
  },
  {
    name: ["Cinema da Lua", "Moon Cinema"],
    mark: "cinema",
    extra: "camera",
    lead: [
      "A sessão já vai começar. Qual cena vem primeiro?",
      "It’s nearly showtime. Which scene goes first?",
    ],
    clue: ["Olha quem está na tela. Somos nós dois!", "Look who's on the screen. It's the two of us!"],
  },
];
// Top and bottom sky, far ridge, near ridge, sun, ground and shadows,
// luminous rim, foliage, and light. Shared by map and investigation screens.
export const colors = [
  ["27265c", "ffa373", "915178", "412e65", "ffe9af", "6f4a87", "332454", "fe996a", "345676", "ffcd66"],
  ["247cbc", "a0f6e1", "3a95ae", "1d6685", "fff0a5", "23b8c0", "15517e", "7ff7cd", "257f80", "ffda6a"],
  ["193b5c", "9cde96", "40867a", "1c5261", "fff092", "45a276", "124153", "adf78d", "157469", "d5fb7c"],
  ["f16958", "ffe697", "e9945a", "ab5058", "ffffcf", "e99947", "913c58", "ffe098", "72934d", "fff09a"],
  ["2e85ce", "88fff2", "338da0", "136785", "ffffb3", "30c0c1", "095981", "fff69a", "238572", "ffd54d"],
  ["794ba1", "ffbc8c", "ac6279", "603865", "ffeec5", "c36870", "582a5d", "ffb76e", "684679", "ffd786"],
  ["071d54", "3bbcb6", "38769e", "1b3f78", "c9f8ff", "81b1df", "29477f", "ecfbff", "1e6183", "aefce0"],
  ["27104b", "e5488f", "8a356f", "401856", "ffdda3", "9d3361", "3a184e", "ff8862", "59245c", "ffcc40"],
  ["6b328d", "ffb6c7", "c260a2", "793677", "fff9bb", "b5639a", "682a75", "ffb398", "7a4e95", "fff0a1"],
  ["130f47", "644ec0", "46369d", "211b67", "ffe8b9", "443681", "181344", "9780ec", "342770", "77f0ff"],
  ["4846a4", "ffa899", "9d78b5", "584195", "fff9bf", "9774cd", "483478", "ffe1bc", "524096", "ffe16d"],
  ["0c1745", "cb436a", "86265c", "391c55", "ffdc8e", "823355", "281642", "ff8d51", "1e4c67", "ffd342"],
  ["3657af", "ffd8ab", "af8cbc", "614d97", "fff3ae", "9c82cf", "453587", "ffd3ac", "7959a4", "ffe879"],
  ["052e69", "40d9da", "147499", "154077", "c2fbff", "1398ab", "0b315f", "72faea", "197b80", "ffe392"],
  ["0e1045", "af5092", "702d82", "351856", "ffefaf", "633883", "221444", "ef809a", "292059", "ffda69"],
].map((row) => row.map((hex) => "#" + hex));
