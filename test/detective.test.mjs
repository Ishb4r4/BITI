import test from "node:test";
import assert from "node:assert/strict";
import { ticketBook } from "../src/night-tickets.mjs";
import { campaign, combinations, solution } from "../src/night-cases.mjs";
import { accuse, best, bonus, freshScore, inspect, loadScore, mergeWins, newGuess, rating, readRoute, record, toggle, utcDay } from "../src/detective.mjs";

const book=ticketBook(),translate=(pt,en)=>en,story=campaign(translate,book);
test("A verdict needs the correct team, plus every false beat or line in the two advanced modes",()=>{
 for(const c of story){
 const expected=solution(c,book);
 const n=c.tape?.length||c.cast.length;
 for(const level of [0,1,2]){
 const manual=level>0&&c.kind!=="photo";
 assert.equal(rating(newGuess()),0);
 for(const ids of combinations(c.cast,c.count)){
 const pins=manual?combinations(Array.from({length:n},(_,i)=>i),c.lies):[[]];
 let wins=0;
 for(const marks of pins){
 const g={...newGuess(),ids,marks,seen:true};
 const v=inspect(c,book,g,level);
 assert.ok(v.ready);
 const next=accuse(c,book,g,level);
 if(next.solved){
 wins++;
 assert.deepEqual(ids,expected.ids);
 if(manual)assert.deepEqual(marks,expected.wrong);
 assert.equal(rating(next),3);
 assert.deepEqual(accuse(c,book,next,level),next);
 }else{
 assert.equal(next.misses,1);assert.equal(next.seen,false);
 assert.deepEqual(next.ids,level===2?[]:ids);
 assert.deepEqual(next.marks,level===2?[]:marks);
 }
 }
 assert.equal(wins,Number(expected.ids.join()==ids.join()));
 }
 const incomplete={...newGuess(),ids:manual?expected.ids:[]};
 assert.equal(accuse(c,book,incomplete,level),incomplete);
 }
 }
});
test("Changing a hunch is free and keeps the most recent members",()=>{
 assert.deepEqual(toggle([1,4],1,2),[4]);
 assert.deepEqual(toggle([1,4],8,2),[4,8]);
 assert.deepEqual(toggle([7],2,1),[2]);
 assert.equal(rating({...newGuess(),solved:true,hints:2,misses:1}),1);
 assert.equal(rating({...newGuess(),solved:true,misses:2}),2);
});
test("Corrupt saves cannot make a case invalid or add arbitrary names and levels",()=>{
 const base=freshScore();
 for(const bad of ["", "null", "{}","[" , "1",'{"stars": {"1": [42]}, "language":"XX", "level":8, "last":-2, "end":"no"}'])assert.deepEqual(loadScore(bad),base);
 const copy=freshScore();
 record(copy,readRoute("case-4",book),3);
 record(copy,readRoute("case-4",book),1);
 assert.equal(copy.stars[0][3],3);
 assert.equal(copy.last,4);
 assert.deepEqual(loadScore(JSON.stringify(copy)),copy);
 const other=freshScore();
 other.level=2;
 record(other,readRoute("case-3",book),2);
 assert.deepEqual(best(mergeWins(copy,other)).slice(0,4),[0,0,2,3]);
 assert.equal(copy.level,0);
 assert.deepEqual(best(mergeWins(other,copy)),best(copy));
 assert.equal(other.level,2);
});
test("Dates and invitations stay separate from the story and descriptive text",()=>{
 assert.equal(utcDay(new Date("2026-12-31T23:45:00-02:00")),"20270101");
 assert.equal(readRoute("",book,5).index,5);
 assert.equal(readRoute("#case-1",book,5).index,0);
 for(const bad of ["#case-13","#day-20260229","#case-0","#case-3.2","#trip","#", "#trap-2-cccccc","##day-20270101"]){
 const route=readRoute(bad,book);
 assert.equal(route.index,0);
 if(bad!=="#")assert.equal(route.invalid,true);
 }
 const challenge=readRoute("#"+book.invite([2,7],{0:"AA",1:"CC"}),book);
 const score=freshScore();
 record(score,challenge,3);
 assert.deepEqual(score,freshScore());
 const c=bonus(challenge,translate);
 assert.deepEqual(solution(c,book).ids,[2,7]);
 assert.deepEqual(solution(c,book).wrong,[0,1]);
 const leapDay=readRoute("#day-20280229",book);
 const snapshot=bonus(leapDay,translate);
 assert.ok(solution(snapshot,book).ids.length);
 record(score,leapDay,3,"20280301");assert.equal(score.daily,0);
 record(score,leapDay,2,"20280229");assert.equal(score.daily,2);
 record(score,leapDay,1,"20280229");assert.equal(score.daily,2);
 record(score,readRoute("#day-20280301",book),1,"20280301");assert.equal(score.daily,1);
 assert.equal(score.last,0);
});
