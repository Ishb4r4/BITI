# BITI · Linha da Meia-Noite

**[Jogar agora](https://ishb4r4.github.io/BITI/?lang=pt)** · [Play in English](https://ishb4r4.github.io/BITI/?lang=en) · [Baixar o jogo offline](https://github.com/Ishb4r4/BITI/releases/latest/download/BITI.html) · [English guide](README.md)

[![Rita, Nino e Olívia nas janelas do trem. Quem comeu o bolo?](assets/cover.jpg)](https://ishb4r4.github.io/BITI/?lang=pt#case-1)

Só uma das três falas é mentira.

- Rita diz “Foi Nino.”
- Nino diz “Foi Rita.”
- Olívia diz “Nino é inocente.”

[Quem comeu o bolo?](https://ishb4r4.github.io/BITI/?lang=pt#case-1) Toque em um dos passageiros. Dá para trocar de ideia quantas vezes você quiser. Só vale a resposta que você confirmar.

## Uma viagem de doze casos

O relógio parou às 23h59. Biti tem uma noite para encontrar o minuto que falta. Compare as etiquetas das malas, descubra quem mente e conserte as gravações da viagem. Cada nota também aparece como uma letra. Na última estação, você escolhe o final.

**Guiado** mostra quais pistas combinam com a sua escolha. Em **Detetive**, marque também cada mentira. Em **Perito**, um erro limpa a seleção e não há dicas. Ganhe uma estrela por resolver, outra se não errar e outra se dispensar as dicas. O mapa guarda a melhor pontuação de cada caso. Veja as estrelas por nível no menu de dificuldade.

## Jogue com alguém

| Para… | Faça assim |
| --- | --- |
| Enganar o Biti | Toque em [Engane o Biti](https://ishb4r4.github.io/BITI/?lang=pt#bluff) e pense em um ou dois passageiros. Escolha o limite de uma, duas ou três mentiras. Em cada rodada, toque uma vez por passageiro. Se os dois estiverem no mesmo grupo, toque nele duas vezes. Biti vai tentar adivinhar quem você escolheu e quando mentiu. |
| Inventar uma história | Em [Desafiar alguém → Invente um caso](https://ishb4r4.github.io/BITI/?lang=pt#write), escolha um ou dois culpados e uma ou duas pessoas que vão mentir. Um inocente pode mentir. Um culpado pode dizer a verdade. |
| Mexer na gravação | Em **Desafiar alguém → Mude a fita**, troque uma ou duas batidas. Um acorde com duas letras vale uma só batida. |
| Consertar uma fita | Resolva a [Cabine 03](https://ishb4r4.github.io/BITI/?lang=pt#case-3) e escolha **Consertar a fita**. Toque na hora certa ou junte as letras com calma em **Sem pressa**. É um bônus. |
| Fazer mais uma partida | Abra [o caso do dia](https://ishb4r4.github.io/BITI/?lang=pt#today) ou escolha **Casos → Caso surpresa**. O caso diário muda à meia-noite UTC. O link copiado mantém a data original. |

Passe o celular, copie o link ou salve um cartão com as pistas. Quem receber o cartão pode resolver no papel ou escanear o QR para abrir a mesma partida. O jogo não envia as respostas para um servidor.

## Para jogar sem internet

Baixe o [HTML](https://github.com/Ishb4r4/BITI/releases/latest/download/BITI.html) e abra no navegador. Se preferir o [ZIP do código](https://github.com/Ishb4r4/BITI/archive/refs/heads/main.zip), extraia a pasta e abra `index.html`. Música, ilustrações e fontes já estão no arquivo. O progresso fica no navegador. Se o armazenamento estiver bloqueado, os pontos duram enquanto a aba estiver aberta. Para entrar pelo link ou pelo QR, quem receber precisa acessar a página pública.

No teclado, escolha os assentos com **1 a 9**, selecione controles com **Tab** e **Enter**, mude o som com **M** e feche janelas com **Esc**. No blefe, use **A**, **B**, **C** e **Backspace**. O jogo respeita a opção de reduzir movimento do aparelho.

## Por dentro do jogo

Nos depoimentos, cada pessoa diz que ninguém ou exatamente uma pessoa de um grupo participou. O [gerador de histórias](src/whodunit.mjs) verifica se sobrou uma única explicação. Os convites registram as falas, os passageiros e as regras, sem campo de gabarito.

No [baralho musical](src/night-tickets.mjs), cada passageiro tem uma melodia. Em duplas, AB e BA formam o mesmo acorde. Para tolerar uma, duas ou três mentiras, o blefe usa 4, 7 ou 10 rodadas individuais e 7, 9 ou 11 rodadas em dupla. Se você passar do limite, Biti pode errar. Use **Conferir** para comparar sua escolha com o palpite dele.

### Executar e testar

Com Node.js 22.12 ou superior e npm, rode os comandos abaixo.

```sh
npm ci
npm run build
npm test
npm start
```

Abra [o jogo na porta 4400](http://127.0.0.1:4400/). Para os testes de navegador, instale o Chromium do Playwright ou informe o caminho do executável em `CHROMIUM_PATH`.

```sh
npx playwright-core install chromium
npm run check
npm run cover
node scripts/build.mjs --check
```

Para repetir com Firefox ou WebKit, veja as variáveis no [guia técnico](README.md#build-and-test). O HTML inclui as licenças de Fraunces, Inter Tight e do gerador de QR de Kazuhiko Arase.
