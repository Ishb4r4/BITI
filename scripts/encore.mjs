import { returning, enter } from "./returning.mjs";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
import {chromium,firefox,webkit} from "playwright-core";
import {ticketBook} from "../src/night-tickets.mjs";
import {campaign,solution} from "../src/night-cases.mjs";
import {readMystery} from "../src/whodunit.mjs";
const book=ticketBook();
const engine=process.env.BROWSER_ENGINE||"chromium";
const browser=await ({chromium,firefox,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]||undefined});
const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true,reducedMotion:"reduce"});
await returning(page);
const file=fileURLToPath(new URL("../index.html",import.meta.url));
await page.route("**/*",r=>r.fulfill({path:file}));
page.setDefaultTimeout(8000);
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
const act=a=>page.locator('[data-act="'+a+'"]').last().tap();
const hit=a=>page.locator('[data-repair="'+a+'"]').tap();
const phase=async goal=>page.locator('.repair-play[data-phase="'+goal+'"]').waitFor();
// One 500 ms poll plus the input latency can miss a 525 ms beat.
// Watch for the actual visible, accessible highlight on each animation frame.
const litBeat = (beat) =>
  page.waitForFunction(
    (index) => {
      const view = document.querySelector('.repair-play[data-phase="playing"]');
      if (view?.dataset.current !== String(index)) return false;
      const slots = view.querySelectorAll('.repair-lit[aria-current="step"]');
      if (slots.length !== 1 || slots[0].dataset.slot !== String(index)) return false;
      const rect = slots[0].getBoundingClientRect();
      return getComputedStyle(slots[0]).visibility === "visible" && rect.width > 0 && rect.height > 0;
    },
    beat,
    { polling: "raf", timeout: 8000 },
  );
const fit=async()=>{
 const width=await page.locator("#sheet").evaluate(el=>el.scrollWidth-el.clientWidth);
 assert.ok(width<2,"repair overflows by "+width);
};
try{
 const cases=campaign((pt,en)=>pt,book);
 await page.goto("https://game.test/?lang=pt#case-3");
 await enter(page);
 for(const i of [2,5,7,10,11]){
  const c=cases[i],truth=solution(c,book);
  const pass=book.notes(truth.ids,c.tape.length);
  await page.goto("https://game.test/?lang=pt#case-"+(i+1));
  await page.waitForFunction(n=>document.body.dataset.place===String(n),i);
  for(const id of truth.ids)await act("seat-"+id);
  await act("accuse");await act("repair");
  await phase("ready");await fit();
  if(i===2){
   await hit("start");
   await litBeat(0);
   await page.keyboard.press("Space");
   await phase("miss");
   await hit("retry");
   await litBeat(1);
   await page.keyboard.press("Space");
   await phase("won");await hit("again");
  }
  await hit("untimed");await phase("untimed");await fit();
  for(const k of truth.wrong){
   await hit("note-"+c.tape[k]);
   await phase("untimed");
   await hit("note-"+pass[k]);
  }
  await phase("won");await fit();await hit("listen");
  await hit("back");
  assert.equal(await page.locator("dialog[open]").count(),0);
  await act("review");assert.equal(await page.locator(".wrong").count(),c.lies);
  await act("return");
 }
 const wins=await page.evaluate(()=>JSON.parse(localStorage.getItem("biti.midnight.1")).repaired);
 assert.deepEqual(wins,[2,5,7,10,11]);
 await page.reload();await act("map");assert.equal(await page.locator(".station .i-reel").count(),5);
 let last="";
 for(let i=0;i<4;i++){
 await act("surprise");
 const code=new URL(page.url()).hash.slice(1);
 assert.notEqual(code,last);
 const c=readMystery(code);assert.ok(c);
 const truth=solution(c,book);
 for(const id of truth.ids)await act("seat-"+id);
 await act("accuse");assert.equal(await page.locator(".award .won").count(),3);
 last=code;
 }
 assert.deepEqual(errors,[]);
 console.log(engine,"5 tapes repaired, deliberate miss and recovery, no double credit, 4 surprise cases");
}finally{await browser.close()}
