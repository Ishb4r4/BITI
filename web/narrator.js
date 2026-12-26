// Text stays on screen. Only locally installed system voices are eligible.
// Original wordless character FX always work without a speech service.
export function narrator(audio, tr) {
  let active = null,
    button = null;
  // Some engines create the list asynchronously after the first call.
  try {
    window.speechSynthesis?.getVoices();
  } catch {}
  function mark(reading) {
    if (!button?.isConnected) return;
    button.setAttribute("aria-pressed", String(reading));
    const caption = button.querySelector("[data-listen]");
    if (caption) {
      caption.textContent = reading ? tr("Parar", "Stop") : tr("Ouvir", "Listen");
      button.setAttribute(
        "aria-label",
        reading ? tr("Parar leitura", "Stop reading") : tr("Ouvir esta página", "Listen to this page"),
      );
    }
  }
  function end() {
    mark(false);
    active = button = null;
    audio.duck(false);
  }
  function stop() {
    if (!active) return;
    end();
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  function read(text, index, el, report) {
    const again = button === el && !!active;
    stop();
    if (again) return;
    // Only an explicit press requests a reading. A player can listen to
    // the words without also turning the soundtrack and effects back on.
    const fail = () => {
      end();
      audio.cue("voice", index);
      report(
        tr(
          "Sem voz local neste idioma. A história continua na tela.",
          "No local voice for this language. Read along on screen.",
        ),
      );
    };
    try {
      const synth = window.speechSynthesis;
      const voices = synth
        .getVoices()
        .filter((x) => x.localService && x.lang.toLowerCase().startsWith(tr("pt", "en")));
      if (!voices.length) return fail();
      const item = new SpeechSynthesisUtterance(text);
      item.voice = voices[index % voices.length];
      item.lang = item.voice.lang;
      item.pitch = [1.15, 0.94, 1.42, 0.78, 0.89, 1.35][index];
      item.rate = [1, 1.11, 1.07, 0.93, 0.99, 0.88][index];
      item.onend = () => {
        if (active === item) end();
      };
      item.onerror = () => {
        if (active === item) fail();
      };
      active = item;
      button = el;
      mark(true);
      audio.duck(true);
      synth.speak(item);
    } catch {
      fail();
    }
  }
  return { read, stop };
}
