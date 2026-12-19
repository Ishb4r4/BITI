import {test} from "node:test";
import assert from "node:assert/strict";
import {ticketBook} from "../src/night-tickets.mjs";
import {campaign, solution, statement, names, passenger, stamps, theories} from "../src/night-cases.mjs";
const book=ticketBook(), en=(a,b)=>b, pt=(a,b)=>a;
const answers=[[0],[3],[4],[5],[7,8],[1],[4,5],[6],[2,6],[7,8],[1,3],[2,8]];
for(const tr of [en,pt])test(tr("As 12 paradas em português","All 12 stops in English")+" · one solution using only visible information",()=>{
 const list=campaign(tr,book);
 assert.equal(list.length,12);
 assert.equal(new Set(list.map(c=>c.station)).size,12);
 list.forEach((c,i)=>{
   assert.equal(c.cast.length,new Set(c.cast).size);
   assert.ok(c.cast.every(x=>names[x]));
   assert.ok(c.cast.length>=3&&c.cast.length<=9);
   for(const s of [c.title,c.station,c.hook,c.confession,c.next])assert.ok(s&&s.length>3&&!s.includes("undefined"));
   const found=[];
   const choices=c.count===1?c.cast.map(a=>[a]):c.cast.flatMap(a=>c.cast.filter(b=>b>a).map(b=>[a,b]));
   assert.equal(choices.length,c.count===1?c.cast.length:c.cast.length*(c.cast.length-1)/2);
   const options=theories(c,book);
   for(const ids of choices){
    const errors=[];
    if(c.kind==="talk"){
     assert.deepEqual(c.claims.map(a=>a[0]),c.cast);
     for(const [speaker,pool,n] of c.claims){
      assert.ok(pool.every(a=>a!==speaker&&c.cast.includes(a)&&statement([speaker,pool,n],tr).includes(passenger(a,tr))));
      if(ids.filter(id=>pool.includes(id)).length!==n)errors.push(c.cast.indexOf(speaker));
     }
    }else if(c.kind==="tape"){
     c.tape.forEach((note,k)=>{
      const truth=ids.map(id=>book.solo[id][k]).sort().join("");
      if(note!==truth)errors.push(k);
     });
    }else{
     assert.equal(c.kind,"photo");
     assert.equal(c.before.length,c.cast.length);
     assert.equal(c.after.length,c.cast.length);
     assert.ok([...c.before,...c.after].every(s=>stamps.includes(s)));
     for(let j=0;j<c.cast.length;j++)if((c.before[j]!==c.after[j])!==ids.includes(c.cast[j]))errors.push(j);
    }
    const candidate=options.find(option=>option.ids.length===ids.length&&option.ids.every(x=>ids.includes(x)));
    if(c.kind!=="photo")assert.deepEqual(candidate.wrong, errors);
    assert.equal(candidate.accepted,errors.length===c.lies);
    if(errors.length<=c.lies){
     assert.equal(errors.length,c.lies);
     found.push(ids);
    }
   }
   assert.deepEqual(found,[answers[i]],"case "+(i+1));
   assert.deepEqual(solution(c,book).ids.slice().sort(),answers[i]);
 });
});
