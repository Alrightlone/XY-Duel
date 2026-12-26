'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const XY=require('../dist/data.js');
const {Match,STEP,GROUND}=require('../dist/arena.js');
function rng(seed=17){return ()=>{seed=seed*16807%2147483647;return seed/2147483647;};}
function play(seconds,m){for(let i=0;i<Math.ceil(seconds/STEP);i++)m.step();}
function battle(first='X',second='Y',mode=1,events=[],config={}){
  const m=new Match({...XY.defaults(),picks:[first,second],mode,...config},s=>events.push(s),rng());
  m.start();play(2.5,m);assert.equal(m.state,'fight');return m;
}
function tap(m,k,i=0){m.setInput(i,k,true);m.setInput(i,k,false);}
test('everyone is playable on both sides, with or without currency and previous unlocks',()=>{
  const roster=XY.roster.map(h=>h.id);
  assert.equal(roster.join(''),'XYVTAFRSCMPKBDHZLNGWEJOQUI');
  assert.equal([...roster].sort().join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.deepEqual([...XY.classicOrder].sort(),[...roster].sort());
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
    assert.equal(new Set(m.rivals).size,25);assert.ok(!m.rivals.includes(p.picks[0]));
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
test('all 104 actions attack, heal, reposition or defend and obey resource limits',()=>{
  for(const h of XY.roster)for(let k=0;k<4;k++){
    const m=battle(h.id),a=m.f[0];m.f[1].x=509;
    if(k===2&&['C','H','L'].includes(h.id))a.hp-=100;
    tap(m,4+k);m.step();assert.ok(a.cd[k]>0);assert.equal(a.energy,100-h.skills[k][2]);
    if(k===2&&h.id==='B')assert.ok(a.parry>0);
    if(k===2&&h.id==='E')assert.ok(a.shield>0);
    play(1.55,m);
    if(h.id==='F'&&k===2)assert.ok(!a.mirror&&a.cd[k]>0);
    else if(h.id==='S'&&k===2)assert.ok(a.x<340);
    else if(h.id==='T'&&k===2)assert.ok(a.shield>0);
    else if(h.id==='B'&&k===2)assert.equal(a.parry,0);
    else if(h.id==='C'&&k===2)assert.equal(a.hp,a.max-15);
    else if(h.id==='H'&&k===2)assert.equal(a.hp,a.max-25);
    else if(h.id==='P'&&k===2)assert.deepEqual(m.f.map(f=>f.x),[509,340]);
    else if(h.id==='L'&&k===2)assert.equal(a.hp,a.max-55);
    else if(h.id==='W'&&k===2)assert.ok(a.y<GROUND);
    else if(h.id==='E'&&k===2)assert.equal(a.shield,0);
    else if(h.id==='O'&&k===2)assert.equal(a.armor,35);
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
    const m=battle('X',hero.id,0,[],{level});play(160,m);
    assert.equal(m.winner,1,hero.id+':'+level);
    assert.ok(m.stats[1].damage>=2000);
  }
});
test('seeded mixed input across all 676 matchups stays bounded and finite',()=>{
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
test('old profiles keep balances, gear, stats, record and picks with the full roster available',()=>{
  const legacy={name:'Coke',gold:11000,gem:587,unlocked:['X','Y','V'],bag:['X1'],picks:['V','X'],played:{V:6},equip:{X:1},record:7};
  const p=XY.restore(legacy);
  assert.deepEqual(p.picks,legacy.picks);assert.deepEqual(p.unlocked,XY.roster.map(h=>h.id));assert.equal(p.gold,11000);assert.equal(p.gem,587);
  assert.equal(p.equip.X,1);assert.equal(p.played.V,6);assert.equal(p.equip.S,0);
  assert.equal(p.record,7);assert.equal(p.form,'human');assert.equal(p.equip.Z,0);
  assert.deepEqual(XY.restore(p),p);
});
test('form, stage, gauntlet record and difficulty persist independently',()=>{
  assert.equal(XY.stages.length,7);assert.deepEqual(XY.stages.slice(5),['沉星港','天灯塔']);
  for(const [stage,record,picks] of [[4,15,['M','Z']],[6,25,['L','N']]]){
    const p={...XY.defaults(),form:'letter',mode:3,stage,level:0,record,picks};
    assert.ok(XY.purchase(p,picks[1],3,'gem'));
    assert.deepEqual(XY.restore(JSON.parse(JSON.stringify(p))),p);
  }
  const bad=XY.restore({form:'bad',stage:7,level:3,record:26});
  assert.deepEqual([bad.form,bad.stage,bad.level,bad.record],['human',0,1,0]);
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
test('25 unique rivals refill life and cycle seven stages without overriding difficulty',()=>{
  for(const h of XY.roster)for(let level=0;level<3;level++){
    const events=[],m=battle(h.id,h.id==='X'?'Y':'X',3,events,{level,stage:6}),visited=new Set();
    for(let i=0;i<25;i++){
      assert.equal(m.stage,(6+i)%7);assert.equal(m.level,level);assert.equal(m.round,i+1);
      assert.equal(m.f[0].hp,m.f[0].max);assert.equal(m.state,'fight');
      assert.notEqual(m.f[1].h.id,h.id);visited.add(m.f[1].h.id);
      m.f[0].hp=100;m.f[1].hp=0;play(4.51,m);
    }
    assert.equal(visited.size,25);assert.equal(m.state,'result');assert.equal(m.winner,0);
    assert.equal(events.filter(e=>e==='end').length,1);
  }
  const loss=battle('X','Y',3);loss.f[0].hp=0;play(3,loss);assert.equal(loss.state,'result');assert.equal(loss.winner,1);
});
test('story modifiers target only their designated fighter and end after one round',()=>{
  const events=[],story={enemyHp:1.2,enemyDamage:1.5,energyRegen:1.75};
  const m=battle('X','Y',0,events,{story,stage:4});
  const [a,b]=m.f;b.brain.wait=100; // Keep the CPU still for measured attacks.
  assert.equal(a.max,1000);assert.equal(b.max,1080);assert.equal(m.stage,4);
  a.energy=b.energy=0;play(1,m);
  assert.ok(Math.abs(a.energy-17.5)<.01);assert.ok(Math.abs(b.energy-10)<.01);
  tap(m,4);tap(m,4,1);play(1,m);
  assert.equal(a.hp,a.max-57);assert.equal(b.hp,b.max-40);
  b.hp=0;play(5,m);assert.equal(m.winner,0);assert.equal(m.round,1);assert.equal(m.state,'result');
  assert.equal(events.filter(e=>e==='end').length,1);
  const draw=battle('X','Y',0,[],{story:{}});draw.timer=.001;play(3,draw);
  assert.equal(draw.winner,-1);assert.equal(draw.round,1);
  const normal=battle('X','Y',0);
  assert.equal(normal.f[1].max,900);normal.f[0].hp=0;play(4.6,normal);assert.equal(normal.round,2);
});
function duel(id,gap=300,opponent='Y'){
  const m=battle(id,opponent);m.f[1].x=m.f[0].x+gap;return m;
}
test('C rewinds recent position and damage, slows enemy arrows and empowers clock hands',()=>{
  const m=duel('C'),a=m.f[0];
  m.setInput(0,0,true);play(.45,m);m.setInput(0,0,false);assert.ok(a.x<240);
  a.hp-=155;tap(m,6);m.step();
  assert.equal(a.hp,a.max-70);assert.equal(a.x,340);
  play(.4,m);tap(m,5);play(.38,m);tap(m,4);play(.6,m);
  assert.equal(m.stats[0].damage,72+48);
  const slow=duel('C');tap(slow,5);tap(slow,4,1);play(.27,slow);
  const arrow=slow.shots[0],flightTime=Math.ceil(.27/STEP)*STEP;
  assert.ok(Math.abs(arrow.run-Math.abs(arrow.vx)*flightTime*.2)<1e-6);
  assert.equal(slow.stats[1].damage,0);
});
test('M turret fires exactly four shots and basic hits advance the next shot',()=>{
  const m=duel('M');tap(m,5);play(.27,m);tap(m,4);play(.46,m);
  assert.equal(m.f[0].turret.rounds,2);
  play(3,m);assert.equal(m.f[0].turret,null);
  assert.equal(m.stats[0].hits,5);assert.equal(m.stats[0].damage,4*25+48);
});
test('P duplicates a crescent through the exit, swaps with the opponent and respects guard',()=>{
  const m=duel('P'),[a,b]=m.f;
  tap(m,5);play(.45,m);tap(m,4);play(.45,m);
  assert.equal(m.stats[0].damage,61+40+20);
  const x=a.x,y=b.x,entry=a.gates.x;tap(m,6);m.step();
  assert.equal(a.gates.exit,entry);assert.equal(b.x,x);assert.equal(a.x,y);
  const guarded=duel('P');guarded.setInput(1,3,true);play(.1,guarded);
  tap(guarded,6);play(.3,guarded);assert.equal(guarded.f[0].x,340);
});
test('K doll absorbs a projectile once and a blink leaves a replacement behind',()=>{
  const m=duel('K'),[a,b]=m.f;
  tap(m,5);tap(m,4,1);play(.7,m);
  assert.equal(a.hp,a.max);assert.equal(a.doll,null);
  const x=a.x;tap(m,6);play(.4,m);
  assert.ok(a.x>b.x);assert.equal(a.doll.x,x);assert.equal(m.stats[0].damage,50+62);
});
test('B converts a successful parry into one stronger tiger and launches on the third jab',()=>{
  const m=duel('B'),a=m.f[0];
  tap(m,6);tap(m,4,1);play(.6,m);
  assert.equal(m.stats[0].damage,70);assert.equal(a.hp,a.max);assert.ok(a.fury);
  tap(m,7);play(.5,m);assert.equal(m.stats[0].damage,70+178+55);assert.equal(a.fury,0);
  const combo=duel('B',100,'T');combo.setInput(0,4,true);play(.91,combo);
  assert.equal(combo.stats[0].damage,40*3+32);assert.ok(combo.f[1].vy<0);
});
test('D pulls and soaks a rival, deals bonus damage and sweeps away incoming arrows',()=>{
  const m=duel('D'),b=m.f[1],x=b.x;
  tap(m,5);play(.5,m);assert.ok(b.wet);assert.ok(b.x<x);
  tap(m,4);play(.5,m);assert.equal(m.stats[0].damage,65+40+12);
  const wave=duel('D');tap(wave,7);tap(wave,4,1);play(1,wave);
  assert.ok(wave.f[1].wet);assert.equal(wave.stats[1].damage,0);
});
test('H leaf germinates a seed early, healing with a live seed resets the planting cooldown',()=>{
  const m=duel('H');tap(m,5);play(.29,m);tap(m,4);play(.45,m);
  assert.ok(m.f[1].root);assert.equal(m.stats[0].damage,77+39);
  const bloom=duel('H'),a=bloom.f[0];a.hp-=170;
  tap(bloom,5);play(.29,bloom);tap(bloom,6);bloom.step();
  assert.equal(a.cd[1],0);assert.equal(a.hp,a.max-95);
  play(.3,bloom);tap(bloom,5);play(2,bloom);assert.equal(bloom.stats[0].damage,154);
});
test('Z gravity well charges an orb and the eclipse consumes three arrows for extra damage',()=>{
  const m=duel('Z');tap(m,5);play(.29,m);tap(m,4);play(1.3,m);
  assert.equal(m.stats[0].damage,77+57);
  const eclipse=duel('Z');tap(eclipse,7);tap(eclipse,5,1);play(1.05,eclipse);
  assert.equal(eclipse.stats[1].damage,0);assert.equal(eclipse.stats[0].damage,172+60);
});

test('Thunder shield halves hits while active guarding still blocks three quarters',()=>{
  const m=battle('T','X'),[tank,rival]=m.f;
  tap(m,6);play(.3,m);
  assert.ok(tank.shield>1);
  m.hit(rival,tank,100,0,.1);assert.equal(tank.hp,tank.max-50);assert.equal(tank.stun,0);
  m.setInput(0,3,true);play(.05,m);m.hit(rival,tank,100,0,.1);
  assert.equal(tank.hp,tank.max-75);
  m.setInput(0,3,false);play(1.45,m);
  assert.equal(tank.shield,0);m.hit(rival,tank,100,0,.1);assert.equal(tank.hp,tank.max-175);
});

test('Mirror dashes leave separate snapshots and airborne KOs settle on the stage',()=>{
  const m=battle('X','X');
  tap(m,6,0);tap(m,6,1);play(.08,m);
  const trails=m.fx.filter(e=>e.type==='trail');
  assert.ok(trails.length>=2);
  assert.deepEqual([...new Set(trails.map(e=>e.side))],[0,1]);
  assert.ok(trails.every(e=>e.dir===(e.side===0?1:-1)&&e.dash>0));
  m.f[1].hp=0;m.f[1].y=GROUND-130;m.f[1].vy=-100;
  play(.5,m);assert.equal(m.state,'break');assert.equal(m.f[1].y,GROUND);
  assert.equal(m.f[1].hp,0);assert.equal(m.lastWinner,0);
});

test('all heroes have four abilities, profile ratings and distinct classic weapon art',()=>{
  const glyphs=new Set();
  for(const h of XY.roster){
    assert.ok(h.kind&&h.name&&h.en&&h.blurb);
    assert.equal(h.skills.length,4);assert.ok(h.skills.every(skill=>skill[0]&&skill[5]));
    assert.equal(h.stats.length,4);assert.ok(h.stats.every(v=>v>=0&&v<=100));
    for(let i=0;i<4;i++){
      const rows=XY.glyphs(h.id,i);
      assert.ok(rows.length>=3&&rows.every(row=>/^[ -~]+$/.test(row)));
      if(i===0)glyphs.add(rows.join('|'));
    }
  }
  assert.equal(glyphs.size,26);
});
test('L stores three souls and can choose between healing and stronger lanterns',()=>{
  for(const key of [6,7]){
    const m=duel('L'),a=m.f[0];a.hp-=130;
    tap(m,5);play(.5,m);tap(m,4);play(.5,m);assert.equal(a.souls,3);
    tap(m,key);play(1.5,m);assert.equal(a.souls,0);
    if(key===6)assert.equal(a.hp,a.max-25);
    else assert.equal(m.stats[0].damage,78+39+3*(54+18));
  }
  const guard=duel('L');guard.setInput(1,3,true);tap(guard,5);play(.5,guard);assert.equal(guard.f[0].souls,0);
});
test('N ferry extends a slash and takes the ferryman beyond normal dash range',()=>{
  const m=duel('N',640),[a,b]=m.f;
  tap(m,5);play(.5,m);const berth=a.boat.x;
  tap(m,6);play(.4,m);assert.ok(a.x>b.x);assert.equal(Math.round(a.x),berth);
  assert.equal(m.stats[0].damage,71+85);
  const far=duel('N',320);tap(far,5);play(.45,far);far.f[1].x=1160;
  tap(far,4);play(1.2,far);assert.equal(far.stats[0].damage,71+42);
});
test('G wall stores a volley and consumes all three hits in its shield wave',()=>{
  const m=duel('G',530);tap(m,5);tap(m,5,1);play(.95,m);
  assert.equal(m.f[0].wall.hits,3);assert.equal(m.stats[1].damage,0);
  tap(m,6);play(1,m);assert.equal(m.f[0].wall,null);assert.equal(m.stats[0].damage,62+60);
});
test('W glides at altitude, aims the feather down and boosts the aerial ultimate',()=>{
  const m=duel('W'),a=m.f[0];tap(m,6);play(.4,m);assert.ok(a.y<GROUND-120);
  tap(m,4);play(.4,m);assert.equal(m.stats[0].damage,51);
  tap(m,7);play(2.3,m);assert.equal(m.stats[0].damage,51+52*4);
  assert.equal(a.glide,0);assert.equal(a.y,GROUND);
});
test('E shield restores energy and leaves one echo on the next sound wave',()=>{
  const m=duel('E'),a=m.f[0];tap(m,6);tap(m,4,1);play(.46,m);
  assert.equal(a.hp,a.max-19);assert.ok(a.energy>92&&a.echo>0);
  tap(m,4);play(.65,m);assert.equal(m.stats[0].damage,39+20);assert.equal(a.echo,0);
  tap(m,4);play(.6,m);assert.equal(m.stats[0].hits,3);
});
test('J ink pool binds a hit and is consumed for bonus damage by the finishing stroke',()=>{
  const m=duel('J');tap(m,5);play(.42,m);tap(m,4);play(.39,m);
  assert.ok(m.f[1].root>0);tap(m,7);play(.9,m);
  assert.equal(m.stats[0].damage,70+39+176+42);assert.equal(m.f[0].pool,null);
});
test('O saves sunlight only while idle and spends it on armor or damage',()=>{
  const m=duel('O'),a=m.f[0];m.setInput(0,3,true);play(1.4,m);assert.equal(a.solar,0);
  m.setInput(0,3,false);play(3.2,m);assert.equal(a.solar,3);
  tap(m,6);tap(m,4,1);play(.5,m);
  assert.equal(a.armor,35+3*22-38);assert.equal(a.hp,a.max);assert.equal(a.solar,0);
  play(4,m);assert.equal(a.armor,0);tap(m,7);play(.9,m);
  assert.equal(m.stats[0].damage,171+3*18);
  const fire=duel('O',300,'A'),sun=fire.f[0];
  tap(fire,5,1);play(.5,fire);assert.ok(sun.burn>0);
  const hp=sun.hp;tap(fire,6);play(.55,fire);
  assert.equal(sun.hp,hp);assert.equal(sun.armor,35-6);
});
test('Q stores one projectile and releases it only with a new basic attack',()=>{
  const m=duel('Q',400,'R'),a=m.f[0];
  tap(m,5);tap(m,7,1);play(.9,m);
  assert.equal(m.stats[1].damage,0);assert.equal(a.captured.dmg,95);
  assert.equal(m.stats[0].damage,56);tap(m,4);play(1,m);
  assert.equal(m.stats[0].damage,56+38+95);assert.equal(a.captured,null);
});
test('U drains a branded opponent, cannot self-KO and scales with missing health',()=>{
  const m=duel('U'),[a,b]=m.f;tap(m,5);play(.52,m);
  assert.ok(b.brand>0);tap(m,6);play(.45,m);assert.equal(a.hp,a.max-36+25);
  const low=duel('U',550);low.f[0].hp=5;tap(low,6);play(.5,low);assert.equal(low.f[0].hp,1);
  low.f[1].hp=450;tap(low,7);play(.85,low);assert.equal(low.stats[0].damage,160+8*5);
});
test('I stake releases exactly two discharges across a slash, a blink and a storm',()=>{
  const m=duel('I'),a=m.f[0];tap(m,5);play(.43,m);tap(m,4);play(.53,m);
  assert.equal(a.stake.charges,1);tap(m,6);play(.29,m);assert.equal(a.stake.charges,0);
  tap(m,7);play(1.25,m);assert.equal(m.stats[0].damage,61+38+62+24*2+60*3);
});

function objective(rule,events=[]){
  const m=new Match({...XY.defaults(),story:{rule}},event=>events.push(event),rng());
  m.start();play(2.4,m);if(m.state==='count')m.step();
  assert.equal(m.state,'fight');m.f[1].brain.wait=100;
  return m;
}
test('hold counts 35 seconds of combat, rewards survival at low life and accepts an early KO',()=>{
  const events=[],m=objective('hold',events);assert.equal(m.timer,35);
  m.f[0].hp=1;play(34,m);assert.equal(m.state,'fight');
  m.pause(true);const before=m.timer;play(2,m);assert.equal(m.timer,before);
  m.pause(false);play(1,m);
  assert.equal(m.timer,0);assert.equal(m.state,'break');assert.equal(m.lastWinner,0);
  play(3,m);assert.equal(m.state,'result');assert.deepEqual(m.wins,[1,0]);
  assert.equal(events.filter(e=>e==='end').length,1);
  const fast=objective('hold');fast.f[1].hp=0;fast.step();
  assert.equal(fast.winner,0);assert.ok(fast.timer>30);
  const loss=objective('hold');loss.f[0].hp=0;loss.step();assert.equal(loss.winner,1);
});
test('duel stops at 40 percent, prevents lethal hits and resolves simultaneous crossings by ratio',()=>{
  const m=objective('duel'),[a,b]=m.f;
  b.hp=361;m.step();assert.equal(m.state,'fight');
  m.hit(a,b,1,0,0);m.step();assert.equal(m.winner,0);assert.equal(b.hp,360);
  const lethal=objective('duel'),[p,q]=lethal.f;
  lethal.hit(q,p,2400,0,0);lethal.step();
  assert.equal(p.hp,1);assert.equal(lethal.winner,1);assert.equal(lethal.stats[1].damage,999);
  const both=objective('duel');both.f[0].hp=350;both.f[1].hp=324;both.step();
  assert.equal(both.winner,1); // 35% against 36%, despite higher absolute HP.
  const tie=objective('duel');tie.f[0].hp=390;tie.f[1].hp=351;tie.step();
  assert.equal(tie.winner,-1);
});
test('duel does not let same-frame healing undo a disarm or burn kill a fighter',()=>{
  const m=objective('duel'),[a,b]=m.f;
  a.hp=401;a.burn=1;a.burnNext=0;m.step();assert.equal(a.hp,395);assert.equal(m.winner,1);
  const trade=objective('duel'),[p,q]=trade.f;
  trade.hit(p,q,600,0,0);trade.heal(q,160);trade.step();
  assert.equal(q.hp,300);assert.equal(trade.winner,0);
  assert.equal(m.hurt(b,9999),b.max-1);assert.equal(b.hp,1);
});
test('tide telegraphs before entering, freezes on pause and alternates sides every seven seconds',()=>{
  const m=objective('tide'),[a,b]=m.f;
  play(3.5,m);assert.ok(m.tide.wait>0&&m.tide.wait<m.tide.warning);
  assert.ok(m.tide.x>1280);assert.equal(m.tide.dir,-1);
  const frozen={...m.tide,hit:[...m.tide.hit]};m.pause(true);play(2,m);
  assert.deepEqual(m.tide,frozen);m.pause(false);
  m.setInput(0,3,true);play(3.5,m);
  assert.equal(m.tide.dir,1);assert.ok(m.tide.x<0);
  assert.equal(a.hp,a.max-32);assert.equal(b.hp,b.max-32);
  assert.ok(a.x<340&&b.x<940);assert.deepEqual(m.stats.map(s=>s.damage),[0,0]);
  const left=a.x;play(7,m);assert.equal(m.tide.dir,-1);
  assert.ok(a.x>left);assert.equal(a.hp,a.max-64);assert.equal(b.hp,b.max-64);
});
test('jumping clears the tide, both sides can evade, and an unavoided wave can finish the fight',()=>{
  const m=objective('tide'),[a,b]=m.f;
  play(5.23,m);tap(m,2,1);play(.8,m);tap(m,2);play(1,m);
  assert.equal(a.hp,a.max);assert.equal(b.hp,b.max);
  const loss=objective('tide');loss.f[0].hp=20;play(7,loss);
  assert.equal(loss.winner,1);assert.equal(loss.tide,null);
});
test('normal rounds, regular story and practice do not acquire special encounter rules',()=>{
  for(const mode of [0,1,2,3]){
    const m=battle('X','Y',mode,[],mode===0?{story:{}}:{});
    m.f[1].brain.wait=100;m.f[0].hp=200;play(7,m);
    assert.equal(m.tide,null);assert.equal(m.f[0].hp,200);assert.equal(m.state,'fight');
    assert.ok(m.timer>82);
  }
});
