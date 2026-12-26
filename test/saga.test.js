'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {join}=require('node:path');
const {byId}=require('../dist/data.js');
const text=file=>fs.readFileSync(join(__dirname,'../dist',file),'utf8');
const saga=vm.runInNewContext(text('saga.js')+'\nSaga;');
const files=vm.runInNewContext(text('offline-files.js')+'\nself.XY_OFFLINE.files;',{self:{}});
const places=saga.chapters.flatMap(ch=>ch.spots);
const questions=places.filter(s=>s.choice).map(s=>s.choice);

test('The thirteen-city campaign has a traversable route, valid actors and offline art',()=>{
  assert.equal(saga.chapters.length,12);
  assert.equal(places.length,48);
  assert.equal(places.filter(s=>s.fight).length,11);
  assert.equal(places.filter(s=>s.optional).length,12);
  assert.equal(new Set(questions.map(s=>s.key)).size,3);
  for(const page of [...saga.chapters,...saga.endings])assert.ok(files['assets/folio'+page.art+'.webp']);
  for(const ch of saga.chapters){
    assert.ok(byId[ch.hero]);
    if(ch.stage>=7)assert.ok(files['assets/road'+ch.stage+'.webp']);
    let last=.06;
    for(const s of ch.spots){
      assert.ok(s.x>last&&s.x<.94);last=s.x;
      if(s.actor)assert.ok(byId[s.actor]);
      if(s.fight){
        assert.ok(byId[s.fight.id]);
        assert.ok(['hold','duel','tide'].includes(s.fight.rule));
        assert.equal(s.fight.exchange.length,2);
      }
    }
  }
});
test('Every combination of decisions gives readable scenes, three later assists and a reachable ending',()=>{
  const routes=[0,0];
  for(let bits=0;bits<8;bits++){
    const picks=Object.fromEntries(questions.map((q,i)=>[q.key,(bits>>i)&1]));
    const ending=saga.ending(picks);
    routes[ending]++;
    let assists=0;
    const check=pages=>{for(const line of pages){
      const str=typeof line==='function'?line(picks):line;
      assert.ok(str.trim()&&!str.includes('undefined'));
    }};
    for(const [c,ch] of saga.chapters.entries()){
      check(ch.intro);check(ch.outro);
      for(const s of ch.spots){
        check(s.pages);if(s.after)check(s.after);
        if(s.choice)check([s.choice.options[picks[s.choice.key]].reply]);
        if(s.fight){
          const tuned=saga.encounter(c,s.fight,picks);
          assert.ok(tuned.damage>0&&tuned.damage<=s.fight.damage&&tuned.regen>=s.fight.regen);
          assists+=tuned.tip.split('\n').length-1;
        }
      }
    }
    check(saga.endings[ending].pages);assert.equal(assists,3);
  }
  assert.deepEqual(routes,[4,4]);
});
