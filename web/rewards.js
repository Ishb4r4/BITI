// Same three stars on the case, the map, and in the album. Filled and
// hollow silhouettes keep the result legible without color or animation.
export const starLabel = (n, tr) =>
  tr(n === 1 ? "1 estrela" : n + " estrelas", n === 1 ? "1 star" : n + " stars");
function star(index, n) {
  const body = "M12 1L15.6 8.15L23.2 9.47L17.65 15.06L18.92 23L12 19.28L5.08 23L6.35 15.06L.8 9.47L8.4 8.15Z";
  return `<svg class="dt-star ${index < n ? "earned" : "empty"}" viewBox="-1 -1 26 26" aria-hidden="true" focusable="false" style="--i:${index}"><path d="${body}" stroke-linejoin="round" stroke-width="1.6"/>${index < n ? '<path d="M12 4L14 9L20 10L13 12L6 17L7 14L4 10L10 9Z" fill="#fff4a6" opacity=".7"/>' : ""}</svg>`;
}
export const stars = (n, tr) =>
  `<span class="dt-stars" role="img" aria-label="${starLabel(n, tr)}">${star(0, n)}${star(1, n)}${star(2, n)}</span>`;
export function improve(n, best, tr) {
  if (best > n) return tr("Seu recorde é de ", "Your best is still ") + starLabel(best, tr) + ".";
  if (n === 1) return tr("Ganhe 2 estrelas sem usar Mostrar.", "Skip Show to earn 2 stars.");
  if (n === 2) return tr("Ganhe 3 se acertar tudo sem ajuda.", "For 3, get it all right without help.");
  return "";
}
export function rules(tr) {
  const text = [
    tr("Conclua a fase, mesmo com Mostrar.", "Finish the level, even with Show."),
    tr(
      "Resolva sem Mostrar. Pode errar e pedir Dica ou Rever.",
      "Skip Show. Mistakes, Hint and Peek are OK.",
    ),
    tr("Acerte tudo sem errar e sem ajuda.", "Get every answer right without help."),
  ];
  return `<div class="dt-rules">${text.map((line, i) => `<p>${stars(i + 1, tr)}<span>${line}</span></p>`).join("")}</div>`;
}
