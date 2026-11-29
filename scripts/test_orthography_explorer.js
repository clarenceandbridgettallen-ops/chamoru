'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../orthography-explorer.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function build(){
 const mount={innerHTML:''},calls={stop:0,practice:0};
 const ctx={document:{getElementById:id=>id==='app'?mount:null},
   stop:()=>calls.stop++,guideNav:()=>'<nav>Guide</nav>',
   guidedPractice:()=>calls.practice++,screen:'home'};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
 return {mount,calls,ctx,ui:ctx.CHOrthography};
}
test('new research-grounded written explorer is accessible on home and practice',()=>{
 assert.match(html,/onclick="orthographyExplorer\(\)">✎ Orthography Explorer/);
 assert.match(html,/Orthography Explorer','Four ungraded writing-system practice topics/);
 assert.match(html,/<script src="\.\/orthography-explorer\.js"><\/script>/);
});
test('four sourced written topics appear with Next and Back, not an audio play control',()=>{
 const h=build();h.ui.open();
 assert.match(h.mount.innerHTML,/Topic 1 of 4/);
 assert.match(h.mount.innerHTML,/CH and NG are letters/);
 assert.match(h.mount.innerHTML,/Kumisión i Fino/);
 assert.match(h.mount.innerHTML,/NEXT: Independent check/);
 assert.match(h.mount.innerHTML,/CHOrthography.back/);
 assert.doesNotMatch(h.mount.innerHTML,/▶ Hear|listen\.|Audio\.play/);
});
test('no answer key appears before learner submits independent response',()=>{
 const h=build();h.ui.open();h.ui.next();
 assert.match(h.mount.innerHTML,/Independent written check/);
 assert.doesNotMatch(h.mount.innerHTML,/Correct\./);
 h.ui.next();
 assert.equal(h.ui.getStatus().index,0);
 h.ui.choose(0);
 assert.doesNotMatch(h.mount.innerHTML,/Correct\./);
 h.ui.check();assert.match(h.mount.innerHTML,/Correct\./);
});
test('all four topics can be completed independently with feedback',()=>{
 const h=build();h.ui.open();
 for(let i=0;i<4;i++){
   if(i>0)assert.equal(h.ui.getStatus().phase,'learn');
   h.ui.next();h.ui.choose([0,1,1,1][i]);h.ui.check();h.ui.next();
 }
 assert.equal(h.ui.getStatus().phase,'summary');
 assert.match(h.mount.innerHTML,/4 \/ 4 correct/);
 assert.match(h.mount.innerHTML,/No XP or mastery record was changed/);
});
test('invalid choice cannot be submitted and previous question can be revisited',()=>{
 const h=build();h.ui.open();h.ui.next();h.ui.choose(100);
 assert.equal(h.ui.getStatus().answers[0],null);
 h.ui.check();assert.equal(h.ui.getStatus().phase,'quiz');
 h.ui.back();assert.equal(h.ui.getStatus().phase,'learn');
 h.ui.back();assert.equal(h.calls.practice,1);
});
test('explorer cannot alter local storage, rewards, existing curriculum or audio',()=>{
 assert.doesNotMatch(source,/\blocalStorage|indexedDB|db\.xp|db\.shells|Audio\(|speechSynthesis/);
 assert.match(html,/const FAMILY_KEY='chamoru-family-words-v40'/);
 assert.match(html,/function guidedPath\(/);
 assert.match(html,/function mediaHub\(/);
 assert.match(html,/function gamesHome\(/);
 assert.match(html,/function readerOpen\(/);
});
