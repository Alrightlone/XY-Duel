'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const XY=require('../dist/data.js');
const {Match,STEP,GROUND}=require('../dist/arena.js');
function rng(seed=17){return ()=>{seed=seed*16807%2147483647;return seed/2147483647;};}
function play(seconds,m){for(let i=0;i<Math.ceil(seconds/STEP);i++)m.step();}
function battle(first='X',second='Y',mode=1,events=[]){
  const m=new Match({...XY.defaults(),picks:[first,second],mode},s=>events.push(s),rng());
  m.start();play(2.5,m);assert.equal(m.state,'fight');return m;
}
function tap(m,k,i=0){m.setInput(i,k,true);m.setInput(i,k,false);}
test('everyone is playable on both sides, with or without currency and previous unlocks',()=>{
  const roster=XY.roster.map(h=>h.id);
  assert.equal(roster.length,8);
  for(const p of [XY.defaults(),XY.restore({unlocked:['X','Y'],gold:0,gem:0})]){
    assert.deepEqual(p.unlocked,roster);
    const {gold,gem}=p;
    for(const mode of [0,1,2]){
      p.mode=mode;
      for(const left of roster)for(const right of roster){
        assert.ok(XY.selectHero(p,0,left));
        assert.ok(XY.selectHero(p,1,right));
        assert.deepEqual(new Match(p).f.map(a=>a.h.id),[left,right]);
        assert.equal(p.gold,gold);assert.equal(p.gem,gem);
      }
    }
    assert.equal(XY.selectHero(p,0,'unlisted'),false);
    assert.equal(XY.purchase(p,'V',null,'gold'),false);
    assert.equal(XY.purchase(p,'T',null,'gem'),false);
    assert.equal(p.gold,gold);assert.equal(p.gem,gem);
  }
});
test('Pascal values, equipment purchases, and save validation',()=>{
  const p=XY.defaults();
  assert.deepEqual(XY.byId.X.stats,[30,40,90,10]);assert.equal(p.name,'Coke');assert.equal(p.gold,13888);
  assert.ok(XY.purchase(p,'X',1,'gem'));assert.equal(p.gem,587);
  assert.ok(!XY.purchase(p,'X',1,'gold'));assert.equal(p.gold,13888);
  assert.ok(XY.purchase(p,'T',2,'gold'));assert.equal(p.gold,13818);
  assert.ok(XY.purchase(p,'V',3,'gold'));assert.equal(p.gold,13668);
  p.picks=['V','X'];
  const restored=XY.restore(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(restored.equip,p.equip);
  assert.deepEqual(restored.bag.sort(),p.bag.sort());
  const m=new Match(restored);assert.equal(m.f[1].max,950);
  assert.equal(XY.restore({gold:-1,picks:['T',null],level:4,equip:{X:1337}}).picks[0],'T');
  assert.equal(XY.purchase({...p,gold:0},'R',1,'gold'),false);
});
test('starting opponent in a gauntlet is selectable without skipping a rival',()=>{
  const p=XY.restore({mode:3,picks:['S','S']});
  assert.notEqual(p.picks[0],p.picks[1]);
  for(const h of XY.roster){
    XY.selectHero(p,1,h.id);const m=new Match(p);
    assert.equal(m.f[1].h.id,h.id);assert.equal(m.rivals[0],h.id);
    assert.equal(new Set(m.rivals).size,7);assert.ok(!m.rivals.includes(p.picks[0]));
  }
});
test('held basic attack, jump, finite range and blocking',()=>{
  const m=battle();m.setInput(0,4,true);play(1.25,m);
  assert.equal(m.stats[0].hits,2);assert.equal(m.f[1].hp,820);
  const far=battle();far.f[1].x=1180;tap(far,4);play(1,far);assert.equal(far.stats[0].hits,0);
  const guard=battle();guard.setInput(1,3,true);tap(guard,4);play(1,guard);
  assert.equal(guard.f[1].hp,890);assert.ok(guard.f[1].energy<100);
  const jump=battle();tap(jump,4);play(.24,jump);tap(jump,2,1);play(.45,jump);
  assert.ok(jump.f[1].y<GROUND);assert.equal(jump.f[1].hp,900);
  play(.6,jump);assert.equal(jump.f[1].y,GROUND);
});
test('all eight kits can attack, heal or defend and obey resource limits',()=>{
  for(const h of XY.roster)for(let k=0;k<4;k++){
    const m=battle(h.id),a=m.f[0];m.f[1].x=509;
    tap(m,4+k);m.step();assert.ok(a.cd[k]>0);assert.equal(a.energy,100-h.skills[k][2]);play(1.55,m);
    if(h.id==='F'&&k===2)assert.ok(!a.mirror&&a.cd[k]>0);
    else if(h.id==='S'&&k===2)assert.ok(a.x<340);
    else if(h.id==='T'&&k===2)assert.ok(a.shield>0);
    else assert.ok(m.stats[0].damage>0,h.id+' action '+k);
    if(k===2&&h.id==='Y')assert.ok(a.x<340);
  }
  const m=battle();m.f[0].energy=2;tap(m,7);m.step();assert.equal(m.f[0].cd[3],0);
});
test('telegraphed ultimates can be escaped, and pause freezes every player',()=>{
  const m=battle();tap(m,7);play(.18,m);const before=JSON.stringify(m.f),time=m.timer;
  m.pause(true);play(2,m);assert.equal(m.timer,time);assert.equal(JSON.stringify(m.f),before);
  m.pause(false);m.setInput(1,1,true);play(1.0,m);assert.equal(m.f[1].hp,900);
  const ko=battle();tap(ko,7);play(1,ko);assert.equal(ko.f[1].hp,705);
});
test('practice restores the dummy and never pays out',()=>{
  const m=battle('X','Y',2);tap(m,7);play(1,m);assert.ok(m.f[1].hp<900);play(4,m);
  assert.equal(m.f[1].hp,900);assert.equal(m.timer,90);assert.equal(m.f[0].energy,100);
});
test('best of three recovers after a split, times out by health ratio and signals once',()=>{
  const ev=[],m=battle('X','Y',1,ev);
  m.f[1].hp=0;play(4.6,m);assert.deepEqual(m.wins,[1,0]);
  m.f[0].hp=0;play(4.6,m);assert.deepEqual(m.wins,[1,1]);
  m.f[0].hp=555;m.f[1].hp=530;m.timer=.003;play(3,m);
  assert.equal(m.state,'result');assert.equal(m.winner,1);assert.deepEqual(m.wins,[1,2]);
  play(30,m);assert.equal(ev.filter(e=>e==='end').length,1);
});
test('three ties, including simultaneous KOs, yield a draw',()=>{
  const m=battle();
  for(let r=0;r<3;r++){m.f[0].hp=m.f[1].hp=0;play(4.6,m);}
  assert.equal(m.winner,-1);assert.equal(m.state,'result');
});
test('CPU can autonomously finish a match with each hero on each level',()=>{
  for(const hero of XY.roster)for(let level=0;level<3;level++){
    const m=battle('X',hero.id,0);m.level=level;play(160,m);
    assert.equal(m.winner,1,hero.id+':'+level);
    assert.ok(m.stats[1].damage>=2000);
  }
});
test('mixed input across all 64 matchups is deterministic, bounded and finite',()=>{
  for(const h of XY.roster)for(const opp of XY.roster){
    const m=battle(h.id,opp.id,0),rand=rng(2026);
    for(let i=0;i<12000&&m.state!=='result';i++){
      if(i%25===0){const key=Math.floor(rand()*8);m.setInput(0,key,rand()>.3);if(key>=4){m.setInput(0,key,false);}}
      m.step();
      for(const a of m.f){
        assert.ok(a.x>=48&&a.x<=1232&&a.y>0&&a.y<=GROUND);
        assert.ok(a.hp>=0&&a.hp<=a.max&&a.energy>=0&&a.energy<=100);
      }
    }
    assert.equal(m.state,'result',h.id+opp.id);
  }
});
test('old profiles keep balances, gear, stats and picks with all eight heroes available',()=>{
  const legacy={name:'Coke',gold:11000,gem:587,unlocked:['X','Y','V'],bag:['X1'],picks:['V','X'],played:{V:6},equip:{X:1}};
  const p=XY.restore(legacy);
  assert.deepEqual(p.picks,legacy.picks);assert.deepEqual(p.unlocked,XY.roster.map(h=>h.id));assert.equal(p.gold,11000);assert.equal(p.gem,587);
  assert.equal(p.equip.X,1);assert.equal(p.played.V,6);assert.equal(p.equip.S,0);
  assert.deepEqual(XY.restore(p),p);
});
test('ice mirror redirects projectiles once, freeze halts movement, burn detonates and music heals',()=>{
  const reflect=battle('X','F');tap(reflect,4);tap(reflect,6,1);play(1.68,reflect);
  assert.equal(reflect.f[1].hp,950);assert.equal(reflect.f[0].hp,960);
  const frost=battle('F','A');tap(frost,5);play(.51,frost);const target=frost.f[1];
  assert.ok(target.ice>0);const before=target.x;frost.setInput(1,0,true);play(.3,frost);assert.equal(target.x,before);
  const burn=battle('A','T');tap(burn,5);play(.55,burn);assert.ok(burn.f[1].burn>0);
  tap(burn,7);play(1,burn);assert.equal(burn.f[1].burn,0);assert.ok(burn.stats[0].damage>=65+178+55);
  const song=battle('S','V');song.f[0].hp-=140;tap(song,6);play(.3,song);assert.equal(song.f[0].hp,860);
  tap(song,5);play(1.8,song);assert.equal(song.stats[0].damage,111);
});
test('hook pulls only when the opponent does not guard',()=>{
  const m=battle('R');tap(m,5);play(.96,m);assert.ok(m.f[1].x<500);
  const defended=battle('R');defended.setInput(1,3,true);tap(defended,5);play(1,defended);assert.equal(defended.f[1].x,940);
});
test('seven rivals have unique identities, refill life, rotate stages and finish exactly once',()=>{
  for(const h of XY.roster){
    const events=[],m=battle(h.id,'X',3,events),visited=new Set();
    for(let i=0;i<7;i++){
      assert.equal(m.stage,i%3);assert.equal(m.f[0].hp,m.f[0].max);assert.equal(m.state,'fight');
      assert.notEqual(m.f[1].h.id,h.id);visited.add(m.f[1].h.id);
      m.f[0].hp=100;m.f[1].hp=0;play(4.51,m);
    }
    assert.equal(visited.size,7);assert.equal(m.state,'result');assert.equal(m.winner,0);
    assert.equal(events.filter(e=>e==='end').length,1);
  }
  const loss=battle('X','Y',3);loss.f[0].hp=0;play(3,loss);assert.equal(loss.state,'result');assert.equal(loss.winner,1);
});
