import { returning, enter } from "./returning.mjs";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
import {chromium,firefox,webkit} from "playwright-core";
import {readMystery} from "../src/whodunit.mjs";
import {ticketBook} from "../src/night-tickets.mjs";
import {solution} from "../src/night-cases.mjs";

const engine=process.env.BROWSER_ENGINE||"chromium";
const path=fileURLToPath(new URL("../index.html",import.meta.url));
const browser=await ({chromium,firefox,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]||undefined});
const book=ticketBook(), errors=[];
try{
 for(const [lang,width,height] of [["pt",360,640],["en",390,844]]){
 const ctx=await browser.newContext({hasTouch:true,viewport:{width,height},reducedMotion:"reduce",acceptDownloads:true});
 await returning(ctx);
 await ctx.route("**/*",r=>r.fulfill({path}));
 ctx.on("page",p=>p.on("pageerror",e=>errors.push(e.message)));
 const p=await ctx.newPage();
 p.setDefaultTimeout(10000);
 await p.goto("https://game.test/?lang="+lang+"#story-1");
 await enter(p);
 const tap=(id,page=p)=>page.locator('[data-act="'+id+'"]').last().tap();
 await tap("create");await tap("maker-ink");
 for(let topic=0;topic<4;topic++){
 await tap("topic-"+topic);
 const cast=await p.locator(".ink-cast").first().locator("button").evaluateAll(list=>list.map(el=>+el.dataset.act.split("-")[1]));
 const guilty=cast.slice(0,1+(topic>>1)),liars=cast.slice(1,2+(topic%2));
 for(const id of guilty)await tap("culprit-"+id);
 for(const id of liars)await tap("liar-"+id);
 const link=await p.locator("#link").inputValue();
 const url=new URL(link);
 assert.equal(url.protocol,"https:");assert.equal(url.search,"?lang="+lang);
 const c=readMystery(url.hash.slice(1));
 assert.ok(c);
 const verdict=solution(c,book);
 assert.deepEqual(verdict.ids,guilty);
 assert.deepEqual(verdict.wrong.map(i=>c.claims[i][0]),liars);
 if(topic===3){
 const loaded=p.waitForEvent("download");
 await tap("print");
 const file=await loaded;
 assert.match(file.suggestedFilename(),/^BITI-.*\.png$/);
 assert.equal(await file.failure(),null);
 }
 const friend=await ctx.newPage();
 await friend.goto(link);
 await enter(friend);
 assert.equal(await friend.locator(".claim").count(),6);
 assert.equal(await friend.locator(".rider[aria-pressed=true]").count(),0);
 assert.equal(await friend.locator(".ink-form").count(),0);
 for(const id of guilty)await tap("seat-"+id,friend);
 assert.equal(await friend.locator(".claim.wrong").count(),liars.length);
 await tap("accuse",friend);
 assert.equal(await friend.locator(".award .won").count(),3);
 await tap("share",friend);
 assert.equal(await friend.locator("#link").inputValue(),link);
 await friend.close();
 }
 await tap("pass");await tap("close");
 assert.equal(await p.locator(".ink-form").count(),0);
 assert.equal(await p.locator(".rider[aria-pressed=true]").count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 await ctx.close();
 console.log(engine,lang,"four story types shared and restored, PNG and hand-off OK");
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
