// The little story is unlocked by play. These lines are for the first deal,
// never for remixes whose characters and clues change. The tenth scene of
// each place lives in its lantern. The album can retell it without a replay.
import { places } from "./lanterns.mjs";

const chapters = [
  [
    ["Só uma fatia! Rita, cadê o resto do bolo?", "Just a slice! Rita, where’s the rest of the cake?"],
    [
      "Noa atendeu a banana. Pediram doze lanternas pra praça!",
      "Noa picked up the banana. Someone ordered twelve lanterns for the square!",
    ],
    [
      "Uma caneca apagou as luzes do trem? Olívia ouviu um estalo.",
      "A mug put out the train lights? Olivia heard a click.",
    ],
    [
      "Olha o sorvete do Nino. Tem um bilhete na casquinha!",
      "Look at Nino’s ice cream. There’s a note in the cone!",
    ],
    [
      "Caju molhou o bilhete com suco. Surgiram letras!",
      "Caju spilled melon juice on the note. Letters appeared!",
    ],
    ["“Siga o foguete.” Um foguete dentro de um trem?", "“Follow the rocket.” A rocket inside a train?"],
    ["O foguete pousou… numa melancia! Ouvi um sino.", "The rocket landed… on a melon! I heard a bell."],
    [
      "O pato do Nino bicou a estrela. Dlim! De onde veio isso?",
      "Nino’s duck pecked the star. Ding! What was that?",
    ],
    ["O sino do Zeca esconde um prato com cadeado!", "Zeca’s bell was hiding a plate with a padlock!"],
  ],
  [
    ["O laço estava preso na janela do farol.", "The bow was tied to the lighthouse window."],
    ["Uma maçã rolou lá de dentro. Está cheia de glacê!", "An apple rolled out. It’s covered in icing!"],
    [
      "A lente perdeu uma joia. E quem trouxe uma banana?",
      "The lens is missing a gem. And who brought a banana?",
    ],
    ["Um sorvete deixou um rastro até o barco.", "A melting cone left a trail to the boat."],
    [
      "Sol ouviu um sino. O pato está com glacê no bico!",
      "Sol heard a bell. The duck has icing on its beak!",
    ],
    [
      "O farol piscou! Tem um presente boiando no cais.",
      "The beacon flashed! A gift is floating by the pier.",
    ],
    [
      "Dentro do presente, uma chave que toca como um sino.",
      "Inside the gift, a key that rings like a bell.",
    ],
    ["Dlim! O peixe do Pingo bateu no sino com a cauda.", "Ding! Pingo’s fish rang the bell with its tail."],
    ["A bola bateu na lente. A joia voltou pro lugar!", "The ball hit the lens. The gem is back in place!"],
  ],
  [
    ["Uma caneca presa a uma árvore. Dá para ouvir um eco!", "A mug on a tree. I can hear an echo!"],
    ["A bola rolou sozinha. Opa, pegadas na lama!", "The ball rolled away. Wait, tracks in the mud!"],
    [
      "Pegadas de pato. Será que o nosso aprendeu a andar?",
      "Duck tracks! Did our rubber duck learn to walk?",
    ],
    ["Tem um peixe na caneca. E ele está de chapéu!", "There’s a fish in the mug. It’s wearing a hat!"],
    [
      "Noa virou a caneca. Caiu uma chave coberta de glacê!",
      "Noa tipped the mug. Out fell a key covered in icing!",
    ],
    ["Uma trilha de migalhas de bolo leva até o rio.", "A trail of cake crumbs leads to the river."],
    ["O peixe me deu um presente. Está fazendo tique-taque!", "The fish gave me a present. It’s ticking!"],
    [
      "Um foguete, um presente e um bolo na ponte. Já vi isso!",
      "A rocket, a gift and a cake on the bridge. I know these!",
    ],
    [
      "Pendurei a caneca no laço. O eco respondeu “quá”!",
      "I hung the mug on the bow. The echo went “quack”!",
    ],
  ],
  [
    ["Achei só um nome na lista da padaria. É o meu!", "Just one name on the bakery list. Mine!"],
    [
      "Três patos com velas no bico. Lá vai nossa fila!",
      "Three ducks with candles in their beaks. A parade!",
    ],
    [
      "Duas caixas chegaram juntas. O selo diz de quem são.",
      "Two boxes arrived together. The stamp tells us whose.",
    ],
    ["Ops! A bola derrubou uma receita. Está rasgada!", "Whoops! A ball knocked down a recipe. It’s torn!"],
    [
      "Três bananas pro sorvete! Alguém pediu doze colheres.",
      "Three bananas for the ice cream! Who ordered twelve spoons?",
    ],
    [
      "A barraca da melancia mandou quatro maçãs. Pra quem?",
      "The melon stall sent four apples. Who are they for?",
    ],
    [
      "Zeca mandou cinco bananas. É sorvete pra muita gente!",
      "Zeca sent five bananas. That’s a lot of ice cream!",
    ],
    [
      "Quatro foguetes na encomenda. Tem areia na caixa!",
      "Four rockets in the order. There’s sand in the box!",
    ],
    [
      "Essa caneca está cheia de areia. E tem um papel dentro.",
      "This mug is full of sand. There’s a note inside.",
    ],
  ],
  [
    ["O diamante brilha debaixo da areia. Outra pista!", "A diamond shines under the sand. Another clue!"],
    ["Uma chave! A caverna tem uma porta?", "A key! Does the cave have a door?"],
    ["Uma rosquinha na fechadura. Agora estou com fome.", "A donut in the keyhole. Now I’m hungry."],
    ["Um peixe desenhou outra seta com a cauda.", "A fish drew another arrow with its tail."],
    ["O laço do farol! Quem embrulhou uma melancia?", "The bow from the lighthouse! Who wrapped a melon?"],
    ["Na rosquinha, uma bola de sorvete caiu do céu!", "A scoop of ice cream fell right onto the doughnut!"],
    ["O peixe voltou! Trouxe uma bola cheia de ar.", "The fish is back! It brought an inflatable ball."],
    [
      "Soprei na caneca e o vento respondeu cinco vezes!",
      "I blew across the mug and the wind answered five times!",
    ],
    ["Dentro da caixa, a caneca… com um fio amarrado!", "Inside the box, the mug… with a wire tied to it!"],
  ],
  [
    ["Uma lâmpada acendeu. O moinho deu um espirro!", "One light is on. The windmill sneezed!"],
    ["As pás se mexeram. O vento espalhou as peças.", "The blades moved. Parts flew everywhere."],
    [
      "Uma chave de melancia. A oficina tem gosto de quê?",
      "A melon key! What does this workshop taste like?",
    ],
    ["A chave virou. Uma estrela acendeu na janela!", "The key turned. A star lit up in the window!"],
    ["A luz bateu num presente. Tem um motor lá dentro?", "The light hit a gift. Is there an engine inside?"],
    [
      "A chave ligou o motor! Tem um rádio atrás das pás.",
      "The key started the motor! There’s a radio behind the blades.",
    ],
    ["O pato achou uma antena. Pato, devolve isso aqui!", "The duck found an antenna. Hey, give that back!"],
    ["O rádio pediu bolo de maçã. Sintonizei errado?", "The radio asked for apple cake. Wrong station?"],
    ["Três piscadas. Deve ser o começo de uma senha!", "Three flashes. That must be the start of a code!"],
  ],
  [
    ["Duas figuras. É assim que o pico manda recados!", "Two pictures. That's how the peak sends messages!"],
    ["O sinal da banana acordou o teleférico!", "The banana signal woke up the cable car!"],
    ["Um sorvete vale um bilhete com flor. Que frio!", "Ice cream buys a flower ticket. Brrr!"],
    ["Três sinais. Mais um pouco e chegamos ao topo.", "Three signals. Almost at the summit."],
    ["Uma chave no gelo! O sinal da banana voltou.", "A key in the ice! There’s that banana signal again."],
    [
      "Bolo! Lembrei o sinal e a porta abriu sozinha.",
      "Cake! We remembered the signal. The door swung open.",
    ],
    ["Um peixe na neve!? Ah, é uma fantasia!", "A fish in the snow?! Oh, it’s a costume!"],
    ["A tela piscou de novo. Ouvi aplausos!", "Another flash. I heard applause!"],
    ["Liguei o alto-falante. Alguém vai falar.", "The speaker is on. Someone’s about to speak."],
  ],
  [
    ["Pingo fechou a cortina assim que me viu.", "Pingo drew the curtain as soon as I arrived."],
    ["Pingo, esse glacê no seu bolso é de quem?", "Pingo, whose icing is in your pocket?"],
    ["Rita reconheceu o sinal. Vem de trás do palco.", "Rita knows that signal. It comes from backstage."],
    ["Sol me emprestou uma máscara. Estou disfarçado!", "Sol lent me a mask. I’m undercover!"],
    ["Caju me viu! Troquei de roupa e perdi meu laço.", "Caju saw me! I changed costumes and lost my bow."],
    ["Caju achou o laço dentro de uma cartola.", "Caju found the bow in a top hat."],
    ["Olívia trouxe a campainha. A plateia fez silêncio.", "Olivia rang the bell. The audience fell silent."],
    ["Nino me achou. Como ele viu por trás da máscara?", "Nino spotted me. How did he see through the mask?"],
    ["Lua apontou pra cortina. Escutei água correndo.", "Lua pointed to the curtain. I heard running water."],
  ],
  [
    ["O lago devolveu a banana. Até ele conhece o Noa!", "The pond sent the banana back. Even it knows Noa!"],
    ["Uma rosquinha no reflexo. A festa já começou?", "A donut in the reflection. Has the party started?"],
    ["Noa disse que o portão só abre pelo reflexo.", "Noa says only the reflection opens the gate."],
    ["O portão abriu. Tem uma ponte do outro lado!", "The gate opened. A bridge leads across!"],
    ["Achei o sorvete! Ah, era só o reflexo.", "I found the ice cream! Oh, just a reflection."],
    [
      "Uma banana apontou pro portão. Está trancado de novo!",
      "A banana points to the gate. It’s locked again!",
    ],
    [
      "Um foguete riscou o espelho. Deixou uma seta pra fonte!",
      "A rocket crossed the mirror. An arrow points to the fountain!",
    ],
    [
      "Sol viu um peixe brilhando. O fio da fonte está solto!",
      "Sol saw a glowing fish. The fountain has a loose wire!",
    ],
    [
      "A fonte acendeu. O lago virou um céu de estrelas!",
      "The fountain lit up. The pond turned into a starry sky!",
    ],
  ],
  [
    ["Uma rosquinha no céu! Quem desenhou esse mapa?", "A doughnut in the sky! Who drew this chart?"],
    ["A joia se encaixa no telescópio. Vamos espiar?", "The gem fits the telescope. Take a look!"],
    ["Seis luzes no céu. Juntas parecem um peixe!", "Six lights in the sky. Together they look like a fish!"],
    ["Duas estrelas no lugar. O telescópio se moveu!", "Two stars are in place. The telescope moved!"],
    ["Um presente voador passou na frente da lua.", "A flying present just passed in front of the moon."],
    ["O laço do pacote puxa uma faixa. O que diz?", "The bow on the box pulls a banner. What does it say?"],
    [
      "Zeca leu no espelho. A faixa começa com “BI…”",
      "Zeca read it in the mirror. The banner starts with “BI…”",
    ],
    ["Uma caixa brilha entre as nuvens.", "A box glitters among the clouds."],
    ["Uma chave sumiu atrás de uma sombra enorme!", "A key vanished behind a huge shadow!"],
  ],
  [
    [
      "O dirigível não decola com as caixas fora do lugar.",
      "The airship won’t take off until we sort the boxes.",
    ],
    ["Os pesos batem. As caixas começaram a cantar!", "The weights match. The boxes started singing!"],
    ["O piloto usa o mesmo mapa do observatório.", "The pilot uses the observatory chart."],
    [
      "Nino arregalou os olhos. Tem um peixe pilotando?",
      "Nino’s eyes went wide. Is a fish flying this thing?",
    ],
    ["O rádio do pico mandou a senha de voo.", "The radio on the peak sent us the flight code."],
    ["O dirigível saiu do chão. Não olhe para baixo!", "We’re off the ground. Don’t look down!"],
    ["Caju riu. Era o Noa com a fantasia de peixe!", "Caju laughed. It was Noa in that fish costume!"],
    [
      "Zeca amarrou a última caixa. Próxima parada, a praça!",
      "Zeca tied down the last box. Next stop, the square!",
    ],
    [
      "Na janela, vi uma faixa. Agora consigo ler “BITI”!",
      "In the window, I can finally read the banner. “BITI”!",
    ],
  ],
  [
    [
      "Dois esconderijos! Nino e Lua guardavam a entrada.",
      "Two hiding places! Nino and Lua guarded the entrance.",
    ],
    ["Nino e Zeca estavam escondendo uma escada.", "Nino and Zeca were hiding a ladder."],
    ["As luzes da praça revelaram um palco enorme.", "The square lit up. There’s a huge stage!"],
    ["Sol e Zeca juram que não tem ninguém lá. Sei…", "Sol and Zeca swear nobody’s there. Sure…"],
    [
      "O sinal do pico! Parece uma contagem regressiva.",
      "The signal from the peak! It sounds like a countdown.",
    ],
    [
      "Noa e Nino trocaram tudo! Até a maçã do trem!",
      "Noa and Nino switched everything! Even the train apple!",
    ],
    ["Caju e Pingo tocaram o sino. Já posso olhar?", "Caju and Pingo rang the bell. Can I peek yet?"],
    ["Nino e Pingo cobriram meus olhos com um laço. Ei!", "Nino and Pingo blindfolded me with a bow. Hey!"],
    [
      "Lua trouxe o bolo! Falta uma fatia. Lembra da Rita?",
      "Lua brought the cake! One slice is missing. Remember Rita?",
    ],
  ],
  [
    [
      "Um envelope pousou na minha fatia. Ainda bem que eu vi!",
      "An envelope landed on my slice. Good thing I saw it!",
    ],
    ["Duas cartas com o mesmo selo. Uma delas mia!", "Two letters share a stamp. One of them meows!"],
    ["Era a Noa! Ela veio escondida na bolsa do carteiro.", "It was Noa! She hid in the mailbag."],
    ["No fundo da bolsa havia um ingresso molhado.", "There was a soggy ticket in the bottom of the bag."],
    [
      "O outro ingresso tem o seu nome. Você vem comigo?",
      "The other ticket has your name on it. Coming with me?",
    ],
    ["Zeca soprou o papel e apareceu um mapa de sal.", "Zeca blew on the paper. A map of salt appeared."],
    [
      "Tem um X no meio do mar. Mas o mapa está secando!",
      "There’s an X in the sea. But the map is drying up!",
    ],
    [
      "Mergulhei o mapa no suco. Voltou! E ficou roxo.",
      "I dipped the map in juice. It came back! Now it’s purple.",
    ],
    [
      "Rita fez um avião de papel e pulou dentro. Segure firme!",
      "Rita made a paper plane and jumped in. Hang on!",
    ],
  ],
  [
    ["Pousamos na água. Alguma coisa piscou lá embaixo.", "Splashdown! Something flashed under the water."],
    [
      "Mergulhei. Minha lupa virou óculos de mergulho!",
      "I dived in. My magnifying glass makes great goggles!",
    ],
    [
      "Um caranguejo pediu nossos ingressos. Que lugar é esse?",
      "A crab asked for our tickets. Where are we?",
    ],
    [
      "É uma sala de cinema cheia de peixes. E sem filme!",
      "It’s a theater full of fish. But there’s no movie!",
    ],
    ["O polvo me deu oito abraços. Ele é o diretor!", "The octopus gave me eight hugs. He’s the director!"],
    ["Ele perdeu a última cópia quando espirrou.", "He sneezed and lost the last copy of his movie."],
    [
      "Segui as bolhas. Alguém está rindo dentro da concha.",
      "I followed the bubbles. Someone is giggling in that shell.",
    ],
    ["A risada é minha! Como ela foi parar ali?", "That’s my laugh! How did it get in there?"],
    [
      "A pérola brilha toda vez que a gente ri. Faz uma careta!",
      "The pearl glows when we laugh. Pull a funny face!",
    ],
  ],
  [
    [
      "Rita pendurou duas cenas no varal. Parecem familiares…",
      "Rita hung two scenes up to dry. They look familiar…",
    ],
    [
      "Uma cena mostra uma mala. A outra, uma fatia de bolo!",
      "One scene shows a bag. The other shows a slice of cake!",
    ],
    [
      "O polvo filmou a viagem inteira pela janela do trem.",
      "The octopus filmed the whole trip through a train window.",
    ],
    [
      "Na tela, o meu chapéu voou. Nem eu tinha visto isso!",
      "My hat flew off on screen. Even I missed that!",
    ],
    ["Volta um pouquinho. Tem alguém atrás de mim.", "Rewind a little. There’s someone behind me."],
    ["É uma mão apontando as pistas. Reconhece essa mão?", "A hand is pointing at the clues. Recognize it?"],
    [
      "A última cena está em branco. O diretor me deu um lápis.",
      "The last frame is blank. The director handed me a pencil.",
    ],
    [
      "Desenhei duas cadeiras. Uma pra mim e outra pra você.",
      "I drew two seats. One for me and one for you.",
    ],
    ["Apaguem as luzes! Vamos montar a nossa última cena.", "Lights out! Let’s put our last scene together."],
  ],
];
export const scenes = chapters.flatMap((row, i) => [...row, places[i].clue]);
export const sceneText = (id, tr) => tr(...scenes[id - 1]);
