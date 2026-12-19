# BITI · The Midnight Line

**[Play in English](https://ishb4r4.github.io/BITI/?lang=en)** · [Jogar em português](https://ishb4r4.github.io/BITI/?lang=pt) · [Leia em português](LEIA-ME.md) · [Download the offline game](https://ishb4r4.github.io/BITI/download.html?lang=en)

[![Rita, Nino and Olivia look out of a night train. Who ate the cake?](assets/cover.jpg)](https://ishb4r4.github.io/BITI/?lang=en#case-1)

Exactly one passenger is lying.

- Rita says “It was Nino.”
- Nino says “It was Rita.”
- Olivia says “Nino is innocent.”

[Try your hunch](https://ishb4r4.github.io/BITI/?lang=en#case-1). Tap a passenger and watch the statements change. You can switch suspects for free. Only a verdict counts as an attempt.

## A ticket for one or two

The clock on the Midnight Line has stopped at 11:59 PM. Join Biti for 12 short investigations. Compare luggage tags, catch contradictory witnesses, and listen for a forged train pass. You can read every sound as a letter. Pick an ending at the last station.

**Guided** flags the evidence that conflicts with your hunch. **Detective** asks you to mark each lie yourself. **Expert** clears a wrong selection and takes away the hints. Get a star for solving each case, another for no misses and another for no hints. The map keeps your best result for each stop. Each difficulty also has its own record.

| If you want to… | Try this |
| --- | --- |
| Fool a bird | [Bluff Biti](https://ishb4r4.github.io/BITI/?lang=en#bluff). Think of one or two passengers. Choose a limit of one, two or three lies. Tap one group per passenger each round, even when both are together. Biti names your pick and the rounds you lied in. |
| Make a mystery | [Challenge a friend → Write a case](https://ishb4r4.github.io/BITI/?lang=en#write). Choose one or two culprits, then one or two liars. An innocent passenger can lie. Someone guilty can tell the truth. |
| Make a musical puzzle | **Challenge a friend → Change a tape**. Replace one or two beats and pass the phone or copy the link. A pair of notes counts as a single beat. |
| Catch a beat | Solve [Cabin 03](https://ishb4r4.github.io/BITI/?lang=en#case-3) and open **Fix the tape**. Tap on the broken beats or repair them one at a time without a timer. |
| Play another round | Open [the daily case](https://ishb4r4.github.io/BITI/?lang=en#today) or **Cases → Surprise case**. The daily changes at midnight UTC. The link you copy keeps its original date. |

Save a puzzle card with a QR code. It includes the evidence so friends can play on paper. The link opens that same case. A guest needs no account. Nothing is uploaded by the game.

## Keep a copy

Get [BITI.html](https://ishb4r4.github.io/BITI/download.html?lang=en) and open it in your browser. You can also download [the source ZIP](https://github.com/Ishb4r4/BITI/archive/refs/heads/main.zip), extract it and open `index.html`. The game, music, illustrations and fonts are inside the file. Local progress depends on your browser’s storage settings. If saving is blocked, play continues in the open tab. To share links or scan a QR code, the recipient needs access to the hosted game.

Use number keys **1–9** to select seats, **Tab** and **Enter** to choose controls, **M** for sound and **Esc** to close a panel. In Bluff Biti, **A**, **B**, **C** and **Backspace** work too. Reduced motion follows your system setting.

## How the mysteries work

- [Cases](src/night-cases.mjs) contain observations. The game tries every legal solo or pair against them. A witness claims that zero or exactly one of the people they name took part.
- [The testimony generator](src/whodunit.mjs) uses the relationship between the culprits and the liars. It rejects a ticket if a second explanation fits the lie budget. Shared cases contain the statements, cast and rules, without an answer field.
- [The ticket book](src/night-tickets.mjs) gives each passenger a tune. For pairs, AB and BA are the same chord. Distinct valid tunes differ in at least 3, 5 or 7 places for the selected limit of 1, 2 or 3 lies. Solo games take 4, 7 or 10 rounds. Pairs take 7, 9 or 11. Go over the limit and Biti may guess wrong. Use **Check pick** to see what happened.
- [The soundtrack](web/night-audio.js) is synthesized locally. Music responds to progress and the choice of suspects. It steps aside when you play evidence. [Portraits](web/night-faces.js) and [scenery](web/journey.js) are drawn in code.

## Build and test

Use Node.js 22.12+ and npm. To run locally, install the locked dependencies and start the server.

```sh
npm ci
npm run build
npm test
npm start
```

Open [localhost on port 4400](http://127.0.0.1:4400/). Browser tests use Playwright Core. Install its browser once or point `CHROMIUM_PATH` to your existing executable.

```sh
npx playwright-core install chromium
npm run check
npm run cover
node scripts/build.mjs --check
```

Set `BROWSER_ENGINE=firefox` or `BROWSER_ENGINE=webkit` for the same UI, social and encore checks. The matching executable variables are `FIREFOX_PATH` and `WEBKIT_PATH`. The tests serve the built HTML from a local browser fixture. They send no messages and call no external APIs.

The build embeds the license notices for Fraunces and Inter Tight (SIL Open Font License) and the QR Code Generator for JavaScript by Kazuhiko Arase (MIT).
