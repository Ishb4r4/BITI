import { icon, seal, scene } from "../web/night-art.js";
import { portrait } from "../web/night-faces.js";

// The browser can save the game directly. No second copy of the game to keep in sync.
export function makeDownload(fonts, bytes) {
  const size = Math.round(bytes / 1000);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#10142e">
<meta name="referrer" content="no-referrer">
<title>BITI · Offline</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(seal)}">
<script>
if (location.protocol === "file:") document.documentElement.dataset.file = "yes";
const preference = new URLSearchParams(location.search).get("lang");
if (preference === "pt" || (preference !== "en" && navigator.language.toLowerCase().startsWith("pt"))) {
  document.documentElement.lang = "pt-BR";
  document.title = "BITI · Jogar sem internet";
}
</script>
<style>
${fonts.join("\n")}
:root{--dark:#141635;--paper:#ffefcd;--gold:#ffc980;--rose:#bc1248;--display:"Fraunces",serif}
*{box-sizing:border-box}
html{background:#10142e;color:var(--paper);font:550 17px/1.4 "Inter Tight",sans-serif}
html:lang(en) [lang=pt],html:lang(pt) [lang=en],html[data-file] [data-remote],html[data-file] footer,html:not([data-file]) [data-local]{display:none}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;position:relative;isolation:isolate;overflow-x:hidden;background:radial-gradient(ellipse at 50% 80%,#8d4161 0%,#382049 41%,transparent 77%)}
.sky{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.world{position:absolute;width:max(724px,100%);height:auto;aspect-ratio:1440/334;bottom:0;right:min(0px,calc(15.28% - 110.6px))}
a{color:inherit;text-underline-offset:4px}
a:focus-visible{outline:4px solid #00a2b8;outline-offset:4px}
main{width:min(470px,calc(100% - 32px));margin:clamp(16px,4vh,58px) auto}
nav,.brand,.btn,.actions,.stamp,footer{display:flex;align-items:center;justify-content:space-between}
nav{margin:0 2px 20px}
.brand{font:900 34px/1 var(--display);letter-spacing:.04em;text-decoration:none;gap:9px}
.seal{width:40px;height:40px}
.switch{display:inline-grid;place-items:center;text-align:center;width:52px;height:44px;font-weight:780;text-decoration:none;border:1px solid #ffffff60;border-radius:15px;background:#262845}
.ticket{border:4px double #d19455;border-radius:26px;box-shadow:0 5px 0 #9c503d,0 18px 44px #07082172;background:var(--paper);color:#30172c;position:relative}
.top,.stub{padding:25px 28px}
.top{position:relative;padding-right:162px;min-height:154px;background:linear-gradient(120deg,#fff5dc,#ffdda9);overflow:hidden;border-radius:22px 22px 0 0}
.nt-face{width:149px;position:absolute;right:7px;bottom:-3px;filter:drop-shadow(0 3px 4px #5e0d3430)}
.stamp{color:#931945;justify-content:start;gap:7px;font-weight:860;text-transform:uppercase;letter-spacing:.12em;font-size:12px}
.ic{width:1.25em;height:1.25em;flex:none}
h1{font:900 clamp(32px,8vw,42px)/1.03 var(--display);letter-spacing:-.04em;margin:11px 0 0;max-width:7em;text-wrap:balance}
.stub{border-top:2px dashed #b97b5f}
p{margin:0 0 18px}
.btn{min-height:58px;gap:10px;justify-content:center;background:var(--rose);color:white;text-decoration:none;border-radius:15px;padding:12px;box-shadow:0 4px #721538;font-weight:820;font-size:19px}
.btn:hover{background:#a50943}.btn:active{transform:translateY(2px);box-shadow:0 2px #721538}
.actions{gap:10px;flex-wrap:wrap;justify-content:space-between;font-size:14px;margin:12px 2px 18px;color:#644153}
.small{font-size:15px;color:#533449;border-top:1px solid #bf9369;margin:0;padding-top:16px}
.small a{font-weight:740;color:#8d1340}
footer{justify-content:center;margin-top:23px}
footer a{display:inline-flex;align-items:center;justify-content:center;text-align:center;gap:8px;background:#111331e8;border:1px solid #b9a1c780;border-radius:22px;font-weight:750;padding:10px 18px;min-height:48px;text-decoration:none}
footer a:hover,.switch:hover{background:#443357}
@media(max-width:480px){.top,.stub{padding:21px}.top{padding-right:calc(34% + 5px);min-height:134px}.nt-face{width:34%;right:2px}h1{font-size:clamp(30px,8.3vw,36px)}.stamp{font-size:11px;letter-spacing:.08em}nav{margin-bottom:15px}.btn{font-size:18px}}
@media(max-width:360px){.top,.stub{padding:18px}.top{padding-right:calc(34% + 4px)}.stamp{font-size:10px}.actions{font-size:13px}p{font-size:16px}.nt-face{right:0}}
</style>
</head>
<body>
<div class="sky">${scene().replace(/[ \t]+$/gm, "")}</div>
<main>
<nav>
<a class="brand" href="index.html" aria-label="BITI">${seal}BITI</a>
<a lang="en" hreflang="pt" class="switch" href="?lang=pt" aria-label="Português">PT</a>
<a lang="pt" hreflang="en" class="switch" href="?lang=en" aria-label="English">EN</a>
</nav>
<article class="ticket">
<div class="top">
<div class="stamp">${icon("moon")}<span lang="pt">As 15 lanternas</span><span lang="en">The 15 lanterns</span></div>
<h1><span lang="pt">Leve o Biti com você</span><span lang="en">Take Biti with you</span></h1>
${portrait(9, "happy")}
</div>
<div class="stub">
<p lang="pt" data-local>Você já tem o jogo. Toque na mala com um desenho trocado. A história também funciona offline.</p>
<p lang="en" data-local>You already have the game. Tap the bag that doesn’t match its bubble. The story works offline too.</p>
<a class="btn" data-local href="index.html?lang=pt" lang="pt">${icon("play")}Abrir o jogo</a>
<a class="btn" data-local href="index.html?lang=en" lang="en">${icon("play")}Play offline</a>
<p data-remote lang="pt">Sem sinal no trem? Abra <strong>BITI.html</strong> no navegador. Leve as 150 fases, a partida rápida, a história e a música com você.</p>
<p data-remote lang="en">No signal on the train? Open <strong>BITI.html</strong> in your browser. Take all 150 levels, quick play, the story and the music with you.</p>
<a data-remote class="btn" id="save" href="index.html?offline=1" download="BITI.html">${icon("download")}<span lang="pt">Baixar o jogo</span><span lang="en">Download the game</span></a>
<div class="actions"><b data-remote>BITI.html</b><b data-local>index.html</b><span>${size} KB · <span lang="pt">PT e EN</span><span lang="en">EN &amp; PT</span></span></div>
<p class="small" data-local lang="pt">Quer levar só o jogo? Copie o arquivo <strong>index.html</strong> desta pasta. Guarde a trilha na lanterna do mapa e o passaporte da história no Ateliê.</p>
<p class="small" data-local lang="en">To take just the game, copy <strong>index.html</strong> from this folder. Save the trail from the lantern on the map, and the story passport from the Wardrobe.</p>
<p class="small" data-remote lang="pt">Se o jogo abrir em outra aba, use <strong>Salvar como</strong>. Você também pode <a href="https://github.com/Ishb4r4/BITI/archive/refs/heads/main.zip">baixar o ZIP</a>, extrair a pasta e abrir <strong>index.html</strong>.</p>
<p class="small" data-remote lang="en">If the game opens in a tab, choose <strong>Save as</strong>. You can also <a href="https://github.com/Ishb4r4/BITI/archive/refs/heads/main.zip">download the ZIP</a>, extract the folder and open <strong>index.html</strong>.</p>
</div>
</article>
<footer>
<a href="index.html?lang=pt#case-1" lang="pt">${icon("play")}Jogar agora no navegador</a>
<a href="index.html?lang=en#case-1" lang="en">${icon("play")}Play in your browser</a>
</footer>
</main>
<script>
document.querySelector(".brand").href="index.html?lang="+document.documentElement.lang.slice(0,2);
</script>
</body></html>`;
}
