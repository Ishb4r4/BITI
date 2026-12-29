import { returning, enter, skipLesson, checkStars } from "./returning.mjs";
// Exercise the actual one-file build in a browser. No network, permissions,
// server, models, sign-in, tracker, or external test services are needed.
import { chromium, firefox, webkit } from "playwright-core";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { ticketBook } from "../src/night-tickets.mjs";
import { campaign, solution, passenger } from "../src/night-cases.mjs";

const book=ticketBook();
const path=fileURLToPath(new URL("../index.html",import.meta.url));
const engine=process.env.BROWSER_ENGINE||"chromium";
const motor={chromium,firefox,webkit}[engine];
if(!motor)throw Error("Use chromium, firefox or webkit");
const browser=await motor.launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]||undefined});
const origin="https://night.test/";
const key="biti.midnight.1";
const errors=[],outside=[];
const options={locale:"en-US",hasTouch:true,viewport:{width:360,height:640},reducedMotion:"reduce"};
const context=await browser.newContext(options);
await context.route("**/*",r=>{
 const url=new URL(r.request().url());
 if(url.origin+"/"===origin&&url.pathname==="/")return r.fulfill({path});
 outside.push(url.origin+url.pathname);
 return r.abort();
});
await returning(context);
context.on("page",p=>{
 p.on("pageerror",e=>errors.push(e.message));
 p.setDefaultTimeout(10000);
});
const action=(p,id)=>p.locator('[data-act="'+id+'"]').first();
const tap=(p,id)=>action(p,id).tap();
async function tab(loc=""){
 const p=await context.newPage();
 await p.goto(origin+loc);
 await enter(p);
 await p.locator(".rider").first().waitFor();
 await p.evaluate(()=>document.fonts.ready);
 return p;
}
const checkpoint=async(p,label)=>{
 const result=await p.evaluate(()=>{
 const doc=document.documentElement;
 const list=Array.from(document.querySelectorAll("button:enabled"));
 const unnamed=list.filter(b=>b.offsetWidth&&!b.textContent.trim()&&!b.getAttribute("aria-label"));
 const horizontal=doc.scrollWidth-doc.clientWidth;
 const modal=document.querySelector("dialog[open]");
 return {horizontal,unnamed:unnamed.length,fit:!modal||modal.scrollWidth<=modal.clientWidth+1};
 });
 assert.deepEqual(result,{horizontal:0,unnamed:0,fit:true},label+" "+JSON.stringify(result));
};
async function navChecks(){
 const a=await tab("?lang=en#story"),b=await tab("?lang=en#case-2");
 assert.equal(await a.locator(".rider").count(),3);
 assert.ok((await action(a,"accuse").boundingBox()).y<596);
 assert.equal(await a.locator("h1").innerText(),"Who ate the cake?");
 await tap(a,"seat-0");
 assert.equal(await a.locator(".claim.wrong").count(),1);
 assert.ok(await action(a,"accuse").isEnabled());
 await tap(a,"accuse");
 assert.equal(await a.locator("#reveal").innerText(),"Rita");
 await tap(b,"lang");
 const stars=await b.evaluate(k=>JSON.parse(localStorage.getItem(k)).stars,key);
 assert.equal(stars[0][0],3,"another tab must not roll back a win");
 await b.close();
 await tap(a,"next");await tap(a,"lang");
 assert.equal(await a.locator("h1").innerText(),"Quem trocou de mala?");
 await a.goBack();
 await a.waitForFunction(()=>document.querySelector("h1").textContent==="Who ate the cake?");
 await a.goForward();
 await a.waitForFunction(()=>document.querySelector("h1").textContent==="Quem trocou de mala?");
 await a.locator(".photo").nth(1).focus();
 await a.keyboard.press("Space");
 assert.equal(await a.evaluate(()=>document.activeElement.classList.contains("photo")),true);
 await a.locator(".navmap").focus();
 await a.keyboard.press("Enter");await a.keyboard.press("Escape");
 assert.equal(await a.evaluate(()=>document.activeElement.classList.contains("navmap")),true);
 await a.goto(origin+"?lang=pt#story-1");
 await tap(a,"seat-2");await tap(a,"hint");
 assert.match(await a.locator(".coach-panel").innerText(),/2 das 3 estrelas/);
 await tap(a,"takehint");const hint=await a.locator("#advice").innerText();await tap(a,"accuse");
 assert.notEqual(await a.locator("#advice").innerText(),hint);
 assert.equal(await a.locator("#reveal").count(),0);
 await tap(a,"seat-0");await tap(a,"accuse");
 assert.equal(await a.locator(".award .won").count(),1);
 await checkStars(a.locator(".award .stars"),1,3);
 await a.close();
}
async function audience(){
 const p=await tab("?lang=en#story-1");
 await tap(p,"bluff");
 const bluff=key=>p.locator('[data-bluff="'+key+'"]').tap();
 await bluff("count-2");await bluff("limit-3");await bluff("start");
 const score=book.notes([0,2],11);
 for(const i of [0,4,10])score[i]=score[i]==="AA"?"CC":"AA";
 for(const note of score.join(""))await bluff("pick-"+note);
 assert.ok((await p.locator("#bluff-guess").innerText()).includes("Rita"));
 assert.equal(await p.locator(".bluff-wrong").count(),3);
 await checkpoint(p,"bluff");
 await bluff("play-truth");
 await p.locator(".bluff-beat").first().waitFor();
 await p.keyboard.press("m");
 await bluff("exit");
 await tap(p,"create");await tap(p,"count-2");await tap(p,"who-0");await tap(p,"who-2");
 for(const i of [0,1]){
 await tap(p,"edit-"+i);
 const note=book.notes([0,2])[i];
 await tap(p,"tone-"+(note==="AA"?"BB":"AA"));
 }
 await checkpoint(p,"creator");
 const link=new URL(await p.locator("#link").inputValue());
 const entry=book.read(link.hash.slice(1));
 assert.equal(entry.lies,2);assert.equal(entry.count,2);
 assert.equal(link.search,"?lang=en");
 await tap(p,"pass");
 assert.ok(await p.locator(".pass-panel").isVisible());
 assert.equal(await p.locator(".castpick").count(),0);
 await tap(p,"close");
 for(const id of [0,2])await tap(p,"seat-"+id);
 assert.equal(await p.locator(".beat.wrong").count(),2);
 await tap(p,"accuse");assert.ok(await p.locator("#reveal").isVisible());
 await tap(p,"share");assert.equal(new URL(await p.locator("#link").inputValue()).hash,link.hash);
 await tap(p,"close");await tap(p,"day");
 assert.match(new URL(p.url()).hash,/^#day-\d{8}$/);
 await checkpoint(p,"daily");
 await p.goto(origin+"?lang=en#trap-bad");
 assert.equal(await p.locator(".notice").count(),1);
 await p.close();
}
async function recover(){
 const p=await context.newPage();
 await p.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw Error("disabled")}}));
 await p.goto(origin+"?lang=pt#story-1");
 await enter(p);await skipLesson(p);
 await p.keyboard.press("1");await p.keyboard.press("Enter");
 assert.equal(await p.locator("#reveal").innerText(),"Rita");
 await p.close();
}
async function campaignChecks(){
 let total=0;
 for(const language of ["pt","en"]){
 const tr=(a,b)=>language==="pt"?a:b;
 const story=campaign(tr,book);
 for(const level of [0,1,2]){
 const p=await tab("?lang="+language+"#story-1");
 const width=language==="pt"?[360,390,320][level]:[1366,768,412][level];
 await p.setViewportSize({width,height:width===320?568:width===360?640:800});
 await tap(p,"level");await tap(p,"mode-"+level);
 assert.equal(await p.locator('[data-act="hint"]').count(),level===2?0:1);
 for(const [i,c] of story.entries()){
 const answer=solution(c,book);
 const label=engine+" "+language+" "+level+" "+(i+1);
 assert.equal(await p.locator("h1").textContent(),c.title,label);
 assert.equal(await p.locator(".rider").count(),c.cast.length);
 assert.ok(await action(p,"accuse").isDisabled());
 if(c.kind==="photo"&&level)await tap(p,"photo-1");
 for(const id of answer.ids)await tap(p,"seat-"+id);
 if(level===1&&i===0){
 const description=await p.locator("#advice").innerText();
 await tap(p,"hint");
 assert.match(await p.locator(".coach-panel").innerText(),/2 (das|of the) 4/);
 await p.locator('.coach-panel [data-act="close"]').first().tap();
 assert.equal(await p.locator("#advice").innerText(),description);
 }
 if(level&&c.kind!=="photo"){
 assert.ok(await action(p,"accuse").isDisabled(),label);
 for(const i of answer.wrong)await tap(p,"pin-"+i);
 }
 assert.ok(await action(p,"accuse").isEnabled(),label+" accuse");
 await checkpoint(p,label);
 await tap(p,"accuse");
 const title=await p.locator("#reveal").textContent();
 for(const id of answer.ids)assert.ok(title.includes(passenger(id,tr)),label+" suspect");
 assert.equal(await p.locator(".award .won").count(),3);
 await checkStars(p.locator(".award .stars"),3+level,3+level);
 assert.ok((await p.locator(".answer .explain").innerText()).includes(tr("Perfeito","Perfect")));
 await checkpoint(p,label+" solved");
 await tap(p,"review");await tap(p,"return");
 await tap(p,"next");total++;
 }
 await tap(p,level===1?"ending-stay":"ending-share");
 await checkpoint(p,"end");
 await p.locator('dialog [data-act="map"]').tap();
 const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.deepEqual(state.stars[level],Array(12).fill(3));
 await checkStars(p.locator(".station .stars").first(),language==="pt" ? 3+level : 5,5);
 await p.close();
 console.log(engine,language,level,"12/12,",12*(3+level),"stars");
 }
 }
 assert.equal(total,72);
}
try{
 await navChecks();await audience();await recover();await campaignChecks();
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
 console.log(engine,"passed 72 complete cases, two endings, daily, pass-and-play, three bluffs and navigation");
}finally{await browser.close()}
