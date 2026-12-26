'use strict';
const Battle = (() => {
  const {byId,gear,stages,roster}=typeof module!=='undefined'?require('./data.js'):XY;
  const W=1280,H=522,GROUND=450,STEP=1/120,MAX_TIME=90;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const distance=(a,b)=>Math.abs(a.x-b.x);
  const beyond=(a,b)=>a.x<b.x?1:-1;
  const snapshot=a=>({x:a.x,y:a.y,vy:a.vy,hp:a.hp});
  const spacing={X:320,Y:560,V:140,T:200,A:520,F:485,R:202,S:495,C:450,M:490,P:418,K:302,B:90,D:370,H:510,Z:475,
    L:445,N:318,G:215,W:380,E:375,J:402,O:491,Q:390,U:235,I:300};
  const inPool=(a,b)=>a.pool&&distance(a.pool,b)<a.pool.r&&b.y>GROUND-88;
  const disarmed=a=>a.hp*5<=a.max*2;
  const newTide=dir=>({
    dir,x:dir===1?-64:W+64,wait:5,warning:1.8,speed:704,height:66,hit:[false,false]
  });
  const createInput=()=>({held:Array(8).fill(false),pressed:new Set()});
  function fighter(config,side,id=config.picks[side]){
    const h=byId[id], w=gear[config.equip[h.id]];
    const hp=Math.round(h.hp*w.hp*(side?config.story?.enemyHp??1:1));
    const a={h,w,side,hp,max:hp,energy:100,cd:[0,0,0,0],x:side?940:340,y:GROUND,dir:side?-1:1,
      power:side?config.story?.enemyDamage??1:1,regen:side?1:config.story?.energyRegen??1,
      vx:0,vy:0,guard:false,stun:0,shield:0,safe:0,flash:0,lock:0,anim:0,move:0,action:-1,dash:0,
      wet:0,root:0,parry:0,fury:0,punches:0,chain:0,clock:null,gates:null,turret:null,doll:null,
      souls:0,boat:null,wall:null,glide:0,echo:0,pool:null,solar:0,sunTime:0,armor:0,armorTime:0,
      illusion:0,captured:null,brand:0,stake:null,
      burn:0,burnNext:0,ice:0,mirror:0,chill:0,notes:0,dashV:0,dashHit:false,combo:0,comboTime:0,brain:{move:0,block:0,wait:.48,escape:0,escapeDir:0},shake:0,buffer:null};
    if(id==='C'){a.history=[snapshot(a)];a.sample=.05;}
    return a;
  }
  class Match{
    constructor(config,signal=()=>{},random=Math.random){
      this.config=config;this.signal=signal;this.random=random;this.mode=config.mode;this.level=config.level;
      this.rule=this.mode===0?config.story?.rule:null;
      this.rivals=roster.filter(h=>h.id!==config.picks[0]).map(h=>h.id);
      if(this.mode===3){
        const first=this.rivals.indexOf(config.picks[1]);
        if(first>0)this.rivals.unshift(...this.rivals.splice(first,1));
      }
      this.round=1;this.wins=[0,0];this.state='idle';this.paused=false;this.stats=[0,1].map(()=>({damage:0,hits:0,combo:0}));
      this.frames=0;this.time=0;this.winner=null;this.lastWinner=null;this.resetRound();
    }
    resetRound(){
      const tour=this.mode===3;
      this.stage=this.config.story?this.config.stage??0:((this.config.stage||0)+(tour?this.round-1:0))%stages.length;
      this.f=[fighter(this.config,0),fighter(this.config,1,tour?this.rivals[this.round-1]:this.config.picks[1])];
      this.inputs=[createInput(),createInput()];this.shots=[];this.zones=[];this.fx=[];this.pending=[];
      this.timer=this.rule==='hold'?35:MAX_TIME;
      this.tide=this.rule==='tide'?newTide(-1):null;
      this.slow=0;this.shake=0;this.healDelay=0;this.banner=0;
    }
    start(){this.state='count';this.left=2.4;this.signal('count');}
    setInput(i,key,down){
      if(this.paused||!['fight','count'].includes(this.state))return;
      const input=this.inputs[i];
      if(down&&!input.held[key])input.pressed.add(key);
      input.held[key]=down;
    }
    clear(){this.inputs=[createInput(),createInput()];for(const a of this.f)a.buffer=null;}
    pause(state){
      if(!['count','fight','break'].includes(this.state))return;
      this.paused=state;this.clear();
    }
    effect(type,x,y,duration,extra={}){
      this.fx.push({type,x,y,age:0,duration,...extra});
    }
    burst(x,y,color,size=1){this.effect('spark',x,y,.32,{color,size});}
    cpu(a,b,dt){
      const brain=a.brain,lv=this.level,i=this.inputs[a.side],d=distance(a,b),rand=this.random;
      const id=a.h.id,gap=spacing[id];
      brain.wait-=dt;brain.block-=dt;brain.escape-=dt;
      if(brain.wait<=0){
        const pause=[.48,.255,.136][lv];brain.wait=pause*(.82+rand()*.46);
        const danger=this.shots.some(s=>s.owner!==a&&Math.abs(s.x-a.x)<[135,245,340][lv]&&s.vx*(a.x-s.x)>0&&!s.hit);
        const imminent=this.zones.find(z=>z.owner!==a&&z.next-z.age<.65&&Math.abs(a.x-z.x)<z.radius+40);
        const can=k=>a.cd[k]<=0&&a.h.skills[k][2]<=a.energy;
        const inRange=k=>a.h.skills[k][4]+42>=d;
        const parry=id==='B'&&can(2)&&(danger||imminent&&imminent.next-imminent.age<.4||d<165&&b.anim>0);
        brain.move=d>gap+90?a.dir:d<gap-65?-a.dir:0;
        if(rand()<.23)brain.move=rand()>.5?1:-1;
        if(a.x<110&&brain.move<0||a.x>W-110&&brain.move>0)brain.move=a.dir;
        // Cornered ranged fighters can vault past a pursuer and shoot on the way down.
        const corner=(a.x<170&&a.dir===1)||(a.x>W-170&&a.dir===-1);
        if(lv>0&&corner&&d<165&&!a.stun&&a.y>=GROUND&&brain.escape<=0&&rand()<(lv===2?.91:.52)){
          brain.escape=.79;brain.escapeDir=a.dir;i.pressed.add(2);brain.block=0;
        }
        if(parry&&rand()<[.35,.7,.92][lv]){
          brain.block=0;i.pressed.add(6);
        }else if((danger||imminent)&&rand()<[.13,.46,.82][lv]){
          if(imminent&&rand()<.47&&lv!==2)brain.move=a.x<imminent.x?-1:1;
          else if(danger&&!imminent&&rand()<.5)i.pressed.add(2);
          else brain.block=imminent?.67:.41;
        }else if(rand()<[.018,.045,.065][lv])i.pressed.add(2);
        if(!i.pressed.has(6)&&brain.block<=0&&rand()<[.51,.81,.93][lv]){
          let action=-1;
          if(can(2)&&(
            id==='F'&&danger||id==='S'&&a.max-a.hp>=90||id==='A'&&d<180||id==='R'&&d<214&&rand()<.4||
            id==='C'&&(a.history[0].hp-a.hp>=60||imminent&&distance(a,a.history[0])>200)||
            id==='M'&&d<215||id==='P'&&(imminent||danger||corner&&d<200)||
            id==='K'&&(d<325||a.doll&&distance(a,a.doll)>=d)||
            id==='D'&&d<315||id==='H'&&a.max-a.hp>=70&&(a.cd[1]>2.8||a.hp<260)||
            id==='Z'&&(d<240||danger)||
            id==='L'&&a.max-a.hp>=90&&(a.souls>=2||a.hp<300)||
            id==='N'&&(a.boat&&distance(a,a.boat)>=d||d<280&&a.cd[1]>0)||
            id==='G'&&d<800&&(a.wall?a.wall.hits||a.wall.life<2:!can(1))||
            id==='W'&&a.y===GROUND&&(danger||can(3)||d<360)||
            id==='E'&&(danger||imminent||d<310)||
            id==='J'&&(inPool(a,b)||d<245||imminent)||
            id==='O'&&!a.armor&&(a.solar>=2||a.hp<300)&&(danger||imminent||a.hp<600)||
            id==='Q'&&d<245||id==='U'&&a.hp>65&&d<385&&(!can(1)||b.brand)||
            id==='I'&&(a.stake&&distance(a,a.stake)+73>=d||d<260&&!can(1))
          ))action=2;
          else if(a.h.id==='Y'&&lv>0&&can(2)&&!corner&&d<280&&a.y===GROUND)action=2;
          else if(can(0)&&inRange(0)&&(a.captured||a.echo))action=0;
          else if(id==='L'&&a.souls<2&&can(1))action=1;
          else if(can(3)&&inRange(3)&&(a.fury||b.root||rand()<[.2,.32,.45][lv]))action=3;
          else if(a.h.index<4&&can(2)&&rand()<.42&&(a.h.id==='Y'?d<340:a.h.id==='T'?d<550:d<555))action=2;
          else if(can(1)&&inRange(1)&&(id==='B'&&d>180||rand()<.55))action=1;
          else if(can(0)&&inRange(0))action=0;
          if(action>=0)i.pressed.add(action+4);
        }
        if(this.tide&&!this.tide.hit[a.side]&&a.y===GROUND){
          const wave=this.tide;
          const arrival=Math.max(0,wave.wait)+(a.x-wave.x)*wave.dir/wave.speed;
          if(arrival>.17&&arrival<.51&&rand()<[.18,.47,.81][lv]){
            brain.block=0;i.pressed.add(2);
          }
        }
      }
      if(brain.escape>0){brain.move=brain.escapeDir;brain.block=0;}
      i.held[0]=brain.move<0;i.held[1]=brain.move>0;i.held[3]=brain.block>0&&a.energy>8;
    }
    tickTide(dt){
      const wave=this.tide;
      if((wave.wait-=dt)>0)return;
      // Two seconds from one off-stage edge to the other. Resolve each fighter
      // independently so the wave can hit both without awarding either a combo.
      wave.x+=wave.dir*wave.speed*Math.min(dt,-wave.wait);
      for(const a of this.f){
        if(wave.hit[a.side]||!a.hp||distance(a,wave)>46||a.y<=GROUND-wave.height)continue;
        wave.hit[a.side]=true;
        const loss=this.hurt(a,32);
        a.dash=0;a.guard=false;a.vx=wave.dir*920;a.stun=Math.max(a.stun,.12);
        this.burst(a.x,a.y-20,'#62ebff',1.25);
        if(loss)this.effect('text',a.x,a.y-94,.62,{color:'#83f1ff',text:'浪 −'+loss});
        this.shake=Math.max(this.shake,3);this.signal('hit');
      }
      if(wave.wait<=-2)this.tide=newTide(-wave.dir);
    }
    step(dt=STEP){
      if(this.paused||this.state==='result')return;
      this.frames++;this.time+=dt;
      if(this.state==='idle')return;
      if(this.slow>0){this.slow-=dt;dt*=.22;}
      this.shake=Math.max(0,this.shake-42*dt);
      this.banner=Math.max(0,this.banner-dt);
      for(const e of this.fx)e.age+=dt;
      this.fx=this.fx.filter(e=>e.age<e.duration);
      if(this.state==='count'){
        const old=Math.ceil(this.left/.8);this.left-=dt;
        if(this.left<=0){this.state='fight';this.banner=.52;this.signal('go');}
        else if(Math.ceil(this.left/.8)!==old)this.signal('count');
        return;
      }
      if(this.state==='break'){
        // Let airborne fighters land during the result banner, without resolving more hits.
        for(const a of this.f){
          a.anim=Math.max(0,a.anim-dt);a.flash=Math.max(0,a.flash-dt);a.safe=Math.max(0,a.safe-dt);
          a.move=0;a.dash=0;a.guard=false;
          if(a.y<GROUND){
            a.vy=Math.max(0,a.vy)+2700*dt;
            a.y=Math.min(GROUND,a.y+a.vy*dt);
            if(a.y===GROUND){a.vy=0;this.effect('dust',a.x,a.y,.28);}
          }
        }
        this.left-=dt;
        if(this.left<=0){
          if(this.winner!==null){this.state='result';this.signal('end',this);}
          else{this.round++;this.resetRound();this.signal('round',this);this.start();}
        }
        return;
      }
      if(this.mode!==2)this.timer=Math.max(0,this.timer-dt);
      if(this.rule==='hold'&&this.timer<1e-8)this.timer=0;
      if(this.mode===0||this.mode===3)this.cpu(this.f[1],this.f[0],dt);
      for(const event of this.pending)if((event.delay-=dt)<=0)event.fire();
      this.pending=this.pending.filter(p=>p.delay>0);
      for(const a of this.f)this.tickFighter(a,this.f[1-a.side],dt);
      const [p,q]=this.f;
      if(distance(p,q)<73&&Math.abs(p.y-q.y)<72&& !p.dash&&!q.dash){
        const sign=beyond(p,q),diff=(73-distance(p,q))/2;
        p.x=clamp(p.x-sign*diff,48,W-48);q.x=clamp(q.x+sign*diff,48,W-48);
      }
      this.tickShots(dt);this.tickZones(dt);
      if(this.tide)this.tickTide(dt);
      if(this.mode===2){
        this.healDelay-=dt;
        if(q.hp<=0||this.healDelay<=0&&q.hp<q.max){
          this.effect('text',q.x,q.y-104,.72,{color:'#72ffad',text:'恢复'});q.hp=q.max;
        }
        return;
      }
      const stop=this.rule==='duel'&&(disarmed(p)||disarmed(q));
      if(!p.hp||!q.hp||!this.timer||stop){
        const diff=p.hp*q.max-q.hp*p.max;
        const held=this.rule==='hold'&&p.hp>0;
        const won=held?0:diff===0?-1:diff>0?0:1;this.lastWinner=won;
        if(won>=0)this.wins[won]++;
        if(this.mode===3){
          if(won!==0||this.round>=this.rivals.length)this.winner=won===0?0:1;
        }else if(this.mode===0&&this.config.story)this.winner=won;
        else if(this.wins.includes(2)||this.round>=3)this.winner=this.wins[0]===this.wins[1]?-1:this.wins[0]>this.wins[1]?0:1;
        this.state='break';this.left=2.05;this.clear();this.slow=0;this.signal(this.timer&&!stop?'ko':'time');
        this.shots=[];this.zones=[];this.pending=[];this.tide=null;
      }
    }
    tickFighter(a,b,dt){
      const input=this.inputs[a.side],held=input.held,press=input.pressed;
      for(const k of ['stun','shield','safe','flash','lock','anim','comboTime','mirror','chill','ice','wet','root','parry','fury','chain','brand'])a[k]=Math.max(0,a[k]-dt);
      if(a.burn>0){
        a.burnNext-=dt;
        if(a.burnNext<=0){
          a.burn--;a.burnNext+=.5;
          const n=this.hurt(a,Math.round(6*b.power));this.stats[b.side].damage+=n;
          if(n)this.effect('text',a.x+35,a.y-83,.47,{color:'#ff9858',text:'−'+n});
          this.healDelay=2.5;
        }
      }
      if(a.hp<=0)return;
      if(a.h.index>=8)this.tickCompanions(a,b,dt);
      if(a.comboTime<=0)a.combo=0;
      for(let i=0;i<4;i++)a.cd[i]=Math.max(0,a.cd[i]-dt);
      if(!a.dash&&!a.lock)a.dir=beyond(a,b);
      a.guard=held[3]&&!a.ice&&!a.stun&&!a.lock&&!a.dash&&a.y>=GROUND&&a.energy>0;
      if(!a.guard)a.energy=Math.min(100,a.energy+dt*10*a.w.regen*a.regen);
      if(this.mode===2)a.energy=100;
      const canMove=!a.ice&&!a.guard&&!a.stun&&!a.dash;
      if(canMove&&!a.root&&press.has(2)&&a.y>=GROUND){
        a.vy=-840;this.effect('dust',a.x,GROUND,.32);this.signal('jump');
      }
      if(a.buffer && (a.buffer.wait-=dt)<=0)a.buffer=null;
      for(let i=4;i<=7;i++)if(press.has(i))a.buffer={key:i-4,wait:.19};
      if(canMove&&!a.lock){
        if(a.buffer){
          const k=a.buffer.key;
          if(a.cd[k]<=0&&a.energy>=a.h.skills[k][2]){this.cast(a,b,k);a.buffer=null;}
          else if(!a.cd[k]&&a.energy<a.h.skills[k][2]){
            this.effect('text',a.x,a.y-115,.65,{color:'#ffdf6e',text:'能量不足'});a.buffer=null;
          }
        }else if(held[4]&&!a.cd[0])this.cast(a,b,0);
      }
      press.clear();
      a.move=canMove&&!a.dash&&!a.root?Number(held[1])-Number(held[0]):0;
      if(a.dash>0){
        const last=a.x;a.x=clamp(a.x+a.dashV*Math.min(a.dash,dt),48,W-48);a.dash=Math.max(0,a.dash-dt);
        if(this.frames%3===0)this.effect('trail',last,a.y,.19,{
          h:a.h,side:a.side,dir:a.dir,anim:a.anim,action:a.action,dash:a.dash,vy:a.vy
        });
        if(!a.dashHit&&!b.safe&&distance(a,b)<76&&Math.abs(a.y-b.y)<92){
          const tiger=a.h.id==='B';
          const hit=this.hit(a,b,a.h.skills[tiger?1:2][3]+(a.ferryDash?25:0),70,.14);a.dashHit=true;
          if(tiger)a.dash=0;
          if(hit&&a.h.id==='D')b.wet=3;
        }
      }else{
        const slowed=b.clock&&distance(a,b.clock)<b.clock.r;
        const speed=a.h.speed*a.w.speed*(slowed?.5:inPool(b,a)?.65:a.chill>0?.7:1)*(a.lock>0?.58:1)*(a.glide?1.3:1);
        a.x=clamp(a.x+(a.move*speed+a.vx)*dt,48,W-48);
        if(a.move&&a.y>=GROUND&&this.frames%20===0)this.effect('dust',a.x-20*a.move,a.y,.28);
      }
      a.vx*=Math.exp(-12*dt);
      if(a.y<GROUND||a.vy<0){
        a.vy+=2120*dt;if(a.glide)a.vy=Math.min(92,a.vy);a.y+=a.vy*dt;
        if(a.y<85){a.y=85;a.vy=Math.max(a.vy,0);}
        if(a.y>=GROUND){a.y=GROUND;a.vy=0;a.glide=0;this.effect('dust',a.x,a.y,.25);}
      }
      if(a.h.id==='O'){
        if(a.solar===3)a.sunTime=0;
        else if(!a.move&&!a.guard&&a.y===GROUND&&!a.stun&&(a.sunTime+=dt)>=1){a.sunTime-=1;a.solar++;}
      }
    }
    // Summons have their own launch points. They take aim once, when a shot is fired.
    remoteShot(a,type,x,y,tx,ty,speed,radius,dmg,dist){
      const dir=tx>=x?1:-1,angle=clamp((ty-y)/Math.max(Math.abs(tx-x),40),-1.7,1.7);
      this.shots.push({owner:a,extra:true,type,x,y,start:x,dir,vx:dir*speed,vy:angle*speed,
        radius,dist,dmg,kb:80,run:0,age:0,hit:false,dead:false});
    }
    tickCompanions(a,b,dt){
      if(a.history&&(a.sample-=dt)<=0){
        a.sample+=.05;a.history.push(snapshot(a));
        if(a.history.length>41)a.history.shift();
      }
      for(const key of ['clock','gates','doll','boat','wall','pool','stake'])if(a[key]&&(a[key].life-=dt)<=0)a[key]=null;
      for(const key of ['echo','glide','illusion','armorTime'])if(a[key])a[key]=Math.max(0,a[key]-dt);
      if(!a.armorTime)a.armor=0;
      if(!a.chain)a.punches=0;
      if(a.doll)a.doll.dir=beyond(a.doll,b);
      const t=a.turret;
      if(t){
        t.dir=beyond(t,b);
        if((t.next-=dt)<=0){
          this.remoteShot(a,'pellet',t.x,t.y,b.x,b.y-42,720,12,a.h.skills[1][3],a.h.skills[1][4]);
          this.burst(t.x+16*t.dir,t.y,'#ffb047',.55);
          t.next=.85;
          if(!--t.rounds)a.turret=null;
        }
      }
    }
    heal(a,amount){
      const delta=clamp(Math.round(amount),0,a.max-a.hp);
      if(!delta||a.hp<=0||this.rule==='duel'&&disarmed(a))return;
      a.hp+=delta;
      this.effect('text',a.x,a.y-112,.73,{color:'#95ffbe',text:'+'+delta});
    }
    teleport(a,x,y=a.y){
      this.effect('blink',a.x,a.y-44,.36,{extra:true,dx:x-a.x,dy:y-a.y,color:a.h.tint});
      a.x=x;a.y=y;a.vx=0;a.dash=0;
    }
    discharge(a){
      if(!a.stake?.charges)return;
      a.stake.charges--;
      this.zones.push({owner:a,extra:true,type:'sparkpost',x:a.stake.x,radius:115,
        age:0,start:.08,next:.08,n:1,interval:0,dmg:24});
    }
    harborCast(a,b,k,shot,zone,base){
      const id=a.h.id,dir=a.dir,[,,,dmg,range]=a.h.skills[k];
      const point=x=>clamp(x,48,W-48);
      switch(id){
        case 'L':
          if(!k)shot('firefly',846,18,base);
          if(k===1)zone('lantern',b.x,127,.38);
          if(k===2){
            this.heal(a,45+20*a.souls);a.souls=0;
            this.effect('homecoming',a.x,a.y-44,.65,{extra:true});
          }
          if(k===3){zone('lanterns',b.x,173,.5,3,.27,dmg+6*a.souls);a.souls=0;}
          break;
        case 'N':
          if(!k)shot('oar',870,27,base);
          if(k===1){
            a.boat={x:point(b.x+dir*89),dir,life:4};
            zone('landing',b.x,120,.33);
          }
          if(k===2){
            const dx=a.boat?a.boat.x-a.x:dir*range;
            a.dash=.25;a.dashV=dx/a.dash;a.safe=.15;a.dashHit=false;a.ferryDash=!!a.boat;
            if(dx)a.dir=Math.sign(dx);
          }
          if(k===3){
            const end=a.boat?.x??b.x;
            zone('river',(b.x+end)/2,155+Math.abs(end-b.x)/2,.48,3,.28);
          }
          break;
        case 'G':
          if(!k)shot('stone',760,27,base,range,295);
          if(k===1){
            a.wall={x:point(a.x+dir*157),hits:0,life:4};
            zone('rampart',a.wall.x,152,.22);
          }
          if(k===2){
            const wave=shot('wall',740,47,dmg+20*(a.wall?.hits||0),range,705);
            wave.loads=a.wall?.hits||0;
            if(a.wall)this.burst(a.wall.x,GROUND-46,a.h.tint,1.4);
            a.wall=null;
          }
          if(k===3)zone('monolith',b.x,180,.67);
          break;
        case 'W':
          if(!k){
            if(a.y===GROUND)shot('plume',970,20,base);
            else this.remoteShot(a,'plume',a.x,a.y-42,b.x,b.y-42,1050,24,base+12,range);
          }
          if(k===1)zone('updraft',b.x,124,.38);
          if(k===2){
            a.vy=-Math.min(813,Math.sqrt(Math.max(0,(a.y-190)*4240)));
            a.glide=1.5;a.safe=.24;this.effect('gust',a.x,a.y,.49,{extra:true});
          }
          if(k===3)zone('quills',b.x,166,.41,4,.22,dmg+(a.y<GROUND?8:0));
          break;
        case 'E':
          if(!k){
            shot('soundwave',801,25,base);
            if(a.echo){
              a.echo=0;
              this.pending.push({delay:.16,fire:()=>shot('soundwave',840,25,Math.round(base/2))});
            }
          }
          if(k===1){zone('gong',b.x,135,.37);a.echo=3;}
          if(k===2){a.shield=1.3;this.burst(a.x,a.y-44,'#ffc581');}
          if(k===3){
            zone('vespers',b.x,157,.45);
            this.pending.push({delay:.54,fire:()=>{zone('vespers',b.x,157,.44);a.echo=3;}});
          }
          break;
        case 'J':
        case 'I':{
          const ink=id==='J';
          if(!k)shot(ink?'inkdrop':'volt',ink?830:1030,20,base);
          if(k===1){
            if(ink)a.pool={x:b.x,r:150,life:3.5};
            else a.stake={x:b.x,life:4,charges:2};
            zone(ink?'inkpool':'post',b.x,ink?150:114,.31);
          }
          if(k===2){
            const start=a.x,anchor=ink?a.pool:a.stake;
            const x=point(anchor?anchor.x+dir*(ink?anchor.r:90):start+dir*range);
            this.effect(ink?'swallow':'flashcut',start,a.y-42,.3,{extra:true,dx:x-start});
            a.x=x;a.vx=0;a.safe=.18;
            if((b.x-start)*(b.x-x)<=0&&!b.safe&&Math.abs(b.y-a.y)<110)this.hit(a,b,dmg,80,.16);
            if(!ink)this.discharge(a);
          }
          if(k===3){
            if(ink)zone('scroll',b.x,169,.62);
            else zone('lightning',b.x,143,.46,3,.25);
          }
          break;
        }
        case 'O':
          if(!k)shot('sunring',870,23,base);
          if(k===1)zone('daylight',b.x,120,.36);
          if(k===2){a.armor=35+22*a.solar;a.armorTime=4;a.solar=0;}
          if(k===3){zone('dawn',b.x,167,.69,1,.2,dmg+18*a.solar);a.solar=0;}
          break;
        case 'Q':
          if(!k){
            shot('pearl',900,18,base);
            if(a.captured){
              const copy=a.captured;a.captured=null;
              this.pending.push({delay:.15,fire:()=>shot('reflection',860,copy.radius,copy.dmg,range)});
            }
          }
          if(k===1){shot('phantom',800,35);a.illusion=3;}
          if(k===2){zone('fan',a.x,range,.075);a.safe=.23;a.vx=-dir*2090;}
          if(k===3)zone('palace',b.x,162,.48,4,.23);
          break;
        case 'U':
          if(!k)shot('reap',870,31,base);
          if(k===1)shot('sickle',977,24);
          if(k===2){
            a.hp=Math.max(1,a.hp-36);a.dash=.23;a.dashV=dir*range/a.dash;a.safe=.17;a.dashHit=false;
          }
          if(k===3)zone('harvest',b.x,154,.62);
          break;
      }
    }
    cast(a,b,k){
      const id=a.h.id,s=a.h.skills[k],dir=a.dir,dmg=s[3],range=s[4];
      a.cd[k]=s[1]*(k?a.w.cd:1)*(this.mode===2&&k?.25:1);a.energy-=s[2];
      a.action=k;a.anim=k===3?.5:.29;a.lock=[.18,.26,.18,.33][k];
      this.signal(k===3?'ult':k===2?'dash':id==='Y'?'arrow':'swing',{id,k});
      if(k===3)this.effect('call',a.x,a.y-150,.78,{color:'#ffdf76',text:s[0],side:a.side});
      const shot=(type,speed,radius,power=dmg,dist=range,kb=185,dy=0)=>{
        const angle=a.y<GROUND-58?clamp((b.y-a.y)/Math.max(distance(a,b),130),-.42,.65):0;
        const missile={owner:a,extra:a.h.index>=8,x:a.x+dir*34,y:a.y-42+dy,vx:dir*speed,vy:speed*angle,
          start:a.x,type,radius,dmg:power,kb,dist,run:0,age:0,dir,hit:false,dead:false};
        this.shots.push(missile);return missile;
      };
      const zone=(type,x,radius,delay,n=1,interval=.2,power=dmg)=>this.zones.push({
        owner:a,extra:a.h.index>=8,type,x:clamp(x,45,W-45),age:0,start:delay,radius,n,interval,next:delay,dmg:power,dead:false
      });
      const base=Math.round(dmg*a.w.atk);
      if(a.h.index>=16)return this.harborCast(a,b,k,shot,zone,base);
      if(id==='C'){
        if(!k)shot('hand',860,16,base);
        if(k===1){a.clock={x:b.x,r:179,life:2.6};zone('clock',b.x,179,.32);}
        if(k===2){
          const past=a.history[0];
          this.teleport(a,past.x,past.y);a.vy=past.vy;a.safe=.22;
          this.heal(a,Math.min(85,past.hp-a.hp));a.history=[snapshot(a)];
          this.effect('rewind',a.x,a.y-45,.65,{extra:true});
        }
        if(k===3)zone('fracture',b.x,196,.8);
      }else if(id==='M'){
        if(!k)shot('shell',845,21,base);
        if(k===1)a.turret={x:clamp(a.x+dir*76,48,W-48),y:GROUND-49,dir,next:.29,rounds:4};
        if(k===2){
          zone('jet',a.x,range,.075);
          a.safe=.22;a.vy=a.y>GROUND-120?-723:-405;a.vx=-dir*2650;
        }
        if(k===3)zone('orbital',b.x,155,.58,3,.24);
      }else if(id==='P'){
        if(!k)shot('rift',855,23,base);
        if(k===1)a.gates={x:clamp(a.x+dir*86,48,W-48),exit:clamp(b.x+dir*185,48,W-48),life:3.6};
        if(k<2&&a.gates){
          const x=a.gates.exit;
          this.remoteShot(a,'rift',x,GROUND-54,b.x,b.y-42,820,20,k?dmg:Math.round(base/2),range);
          this.burst(x,GROUND-55,'#c595ff',.55);
        }
        if(k===2){
          if(!b.guard&&!b.shield&&!b.safe){
            const x=a.x;
            this.teleport(a,b.x);this.teleport(b,x);
            if(a.gates)[a.gates.x,a.gates.exit]=[a.gates.exit,a.gates.x];
          }
          a.safe=.28;this.burst(a.x,a.y-42,a.h.tint);
        }
        if(k===3){
          const tx=b.x,ty=b.y-42;
          for(let i=0;i<5;i++){
            const x=clamp(tx+dir*(i%2?-1:1)*(185+i*14),10,W-10),y=GROUND-62-(i%3)*50;
            const delay=.35+i*.19;
            this.effect('gate',x,y,delay+.11,{extra:true});
            this.pending.push({delay,fire:()=>this.remoteShot(a,'prism',x,y,tx,ty,910,23,dmg,540)});
          }
        }
      }else if(id==='K'){
        if(!k)shot('thread',870,22,base,range,105);
        if(k===1)a.doll={x:clamp(a.x+dir*152,48,W-48),dir,life:4};
        if(k<2&&a.doll){
          this.remoteShot(a,'thread',a.doll.x,GROUND-45,b.x,b.y-42,800,19,k?dmg:Math.round(base/2),range);
          this.burst(a.doll.x,GROUND-46,'#ff677a',.55);
        }
        if(k===2){
          const start=a.x,x=a.doll?a.doll.x:clamp(a.x+dir*Math.min(distance(a,b)+88,range),48,W-48);
          a.doll={x:start,dir,life:a.doll?.life??3};
          this.teleport(a,x);a.safe=.19;
          if((b.x-start)*(b.x-x)<=0&&!b.safe&&Math.abs(b.y-a.y)<108)this.hit(a,b,dmg,90,.15);
        }
        if(k===3)zone('strings',b.x,a.doll?228:148,.44,3,.26);
      }else if(id==='B'){
        if(!k)shot('jab',1230,25,base,range,73);
        if(k===1){a.dash=.235;a.dashV=dir*range/a.dash;a.safe=.15;a.dashHit=false;}
        if(k===2){a.parry=.48;a.lock=.42;}
        if(k===3){shot('tiger',912,67,dmg+(a.fury?55:0),range,840);a.fury=0;}
      }else if(id==='D'){
        if(!k)shot('trident',900,18,base);
        if(k===1)zone('eddy',b.x,121,.38);
        if(k===2){a.dash=.26;a.dashV=dir*range/a.dash;a.safe=.19;a.dashHit=false;}
        if(k===3)shot('tsunami',725,77,dmg,range,1040);
      }else if(id==='H'){
        if(!k)shot('leaf',849,19,base);
        if(k===1)zone('seed',b.x,137,1.35);
        if(k===2){
          this.heal(a,75);
          this.effect('bloom',a.x,a.y-43,.58,{extra:true});
          for(const z of this.zones)if(z.owner===a&&z.type==='seed'){z.next=0;a.cd[1]=0;}
        }
        if(k===3)zone('garden',b.x,163,.51,4,.28);
      }else if(id==='Z'){
        if(!k)shot('orb',730,23,base);
        if(k===1)zone('well',b.x,146,1.2);
        if(k===2){
          for(const s of this.shots)if(s.owner!==a&&distance(s,a)<range){s.dead=true;this.burst(s.x,s.y,a.h.tint);}
          zone('repel',a.x,range,.03);
        }
        if(k===3)zone('eclipse',b.x,185,.87);
      }else if(id==='A'){
        if(!k)shot('ember',775,21,Math.round(dmg*a.w.atk));
        if(k===1)zone('phoenix',b.x,112,.34);
        if(k===2){zone('wings',a.x,192,.10);a.vx=-dir*2720;a.safe=.24;a.vy=-315;}
        if(k===3)zone('sun',b.x,154,.71);
      }else if(id==='F'){
        if(!k)shot('icicle',915,16,Math.round(dmg*a.w.atk));
        if(k===1)zone('flake',b.x,98,.42);
        if(k===2){a.mirror=1.25;this.burst(a.x,a.y-40,'#92ffff',1.6);}
        if(k===3)zone('glacier',b.x,186,.61);
      }else if(id==='R'){
        if(!k)shot('lance',1050,23,Math.round(dmg*a.w.atk));
        if(k===1)shot('hook',1030,21,dmg,range,0);
        if(k===2){
          zone('rise',a.x+dir*136,147,.105);
          a.safe=.18;a.vy=-606;a.vx=dir*1170;
        }
        if(k===3)shot('dragon',865,69,dmg,range,785);
      }else if(id==='S'){
        if(!k)shot('note',836,18,Math.round(dmg*a.w.atk));
        if(k===1){
          shot('echo',890,34,dmg,range,90);
          for(const n of [1,2])this.pending.push({delay:.17*n,fire:()=>shot('echo',890,34,dmg,range,90)});
        }
        if(k===2){
          this.heal(a,90);
          a.burn=0;a.chill=0;a.vx=-dir*1770;
          this.effect('blossom',a.x,a.y-39,.8,{color:a.h.tint});
        }
        if(k===3)zone('harp',b.x,181,.43,4,.24);
      }else if(!k){
        const d=Math.round(dmg*a.w.atk*((id==='X'||id==='V')&&distance(a,b)<136?1.25:1));
        if(id==='X')shot('arc',890,30,d);
        if(id==='Y')shot('arrow',1150,14,d);
        if(id==='V')shot('knife',940,16,d,range,90);
        if(id==='T')shot('quake',645,42,d,range,380);
      }else if(k===1){
        if(id==='X')shot('wave',875,62,dmg,range,480);
        if(id==='Y'){
          shot('fire',1150,16,dmg,range,105,-16);
          for(const d of [1,2])this.pending.push({delay:.13*d,fire:()=>shot('fire',1150,16,dmg,range,105,(d-1)*14)});
        }
        if(id==='V')shot('star',835,23,dmg,range,120);
        if(id==='T')zone('bolt',b.x,92,.44);
      }else if(k===2){
        if(id==='Y'){
          shot('fire',1030,15);a.vx=-dir*2450;a.vy=-535;a.safe=.26;
          this.burst(a.x,a.y-45,'#ffac55',1.5);
        }else if(id==='T'){a.shield=1.65;this.burst(a.x,a.y-45,a.h.tint);}
        else{a.dash=.19;a.dashV=dir*range/.19;a.safe=.17;a.dashHit=false;}
      }else{
        if(id==='X')zone('sword',b.x,126,.68);
        if(id==='Y')zone('rain',b.x,172,.5,4,.22);
        if(id==='V')zone('storm',a.x,155,.13,4,.2);
        if(id==='T')zone('hammer',a.x+a.dir*195,205,.48);
      }
    }
    tickShots(dt){
      // Resolve wave interception before moving either projectile, independent of cast order.
      for(const wave of this.shots)if(!wave.dead&&wave.type==='tsunami'){
        for(const s of this.shots)if(s.owner!==wave.owner&&!s.dead&&distance(wave,s)<76&&Math.abs(wave.y-s.y)<103){
          s.dead=true;if(s.type==='tsunami')wave.dead=true;
          this.burst(s.x,s.y,'#a9f6ff');
          if(wave.dead)break;
        }
      }
      for(const s of this.shots){
        if(s.dead)continue;
        const a=s.owner,b=this.f[1-a.side];
        const step=b.clock&&distance(s,b.clock)<b.clock.r?dt*.2:dt;
        s.age+=step;s.x+=s.vx*step;s.y+=s.vy*step;s.run+=Math.abs(s.vx)*step;
        if(s.type==='quake')s.y=Math.min(GROUND-32,s.y+dt*470);
        if(s.type==='oar'&&!s.charged&&a.boat&&distance(a.boat,s)<62){
          s.charged=true;s.dist+=400;this.burst(s.x,s.y,a.h.tint);
        }
        if(s.type==='volt'&&!s.charged&&a.stake&&distance(a.stake,s)<69){
          s.charged=true;this.discharge(a);
        }
        if(s.type==='hand'&&!s.charged&&a.clock&&distance(s,a.clock)<a.clock.r){
          s.charged=true;s.vx*=1.45;s.vy*=1.45;s.dmg=Math.round(s.dmg*1.25);this.burst(s.x,s.y,a.h.tint,.65);
        }
        for(const z of this.zones){
          if(z.type==='seed'&&z.owner===a&&s.type==='leaf'&&distance(z,s)<80)z.next=0;
          if(z.type==='well'&&z.owner===a&&s.type==='orb'&&!s.charged&&distance(z,s)<z.radius){
            s.charged=true;s.dmg=Math.round(s.dmg*1.3);s.radius=35;this.burst(s.x,s.y,a.h.tint,.75);
          }
          if(z.type==='eclipse'&&z.owner===b&&distance(z,s)<z.radius+55){
            s.dead=true;z.fuel=Math.min(3,(z.fuel||0)+1);this.signal('swallow');
            this.effect('consume',s.x,s.y,.22,{extra:true,dx:z.x-s.x,dy:GROUND-154-s.y});
            break;
          }
        }
        if(s.dead)continue;
        if(!s.hit&&b.wall&&b.wall.hits<3&&distance(b.wall,s)<s.radius+20&&s.y>GROUND-118-s.radius){
          s.dead=true;b.wall.hits++;this.burst(s.x,s.y,'#ffcd77',1.15);this.signal('block');continue;
        }
        if(!s.hit&&b.illusion&&!b.captured&&distance(b,s)<s.radius+61&&Math.abs(s.y-b.y+42)<s.radius+68){
          s.dead=true;b.illusion=0;
          // Refiring a shot must not transfer its owner's summons or on-hit triggers.
          b.captured={dmg:Math.min(s.dmg,95),radius:Math.min(s.radius,42),color:a.h.tint};
          this.effect('text',b.x,b.y-115,.62,{text:'蜃影',color:'#ffbad4'});
          this.burst(s.x,s.y,'#ffabd8',1.3);this.signal('swallow');continue;
        }
        if(b.doll&&!s.hit&&distance(b.doll,s)<s.radius+24&&Math.abs(s.y-GROUND+45)<s.radius+42){
          s.dead=true;b.doll=null;this.burst(s.x,s.y,'#ff4866',1.5);
          this.effect('text',s.x,s.y-48,.5,{text:'替身',color:'#ffcca6'});continue;
        }
        if(!s.hit&&Math.abs(s.x-b.x)<s.radius+32&&Math.abs(s.y-b.y+42)<s.radius+36&&!b.safe){
          if(b.mirror>0&&!s.returningMirror){
            this.effect('text',b.x,b.y-112,.52,{color:'#aaffff',text:'反射'});
            this.burst(s.x,s.y,'#acffff',1.5);s.owner=b;s.vx*=-1;s.vy*=-1;s.dir*=-1;s.run=0;
            s.returningMirror=true;s.returning=false;s.dist=Math.max(s.dist,distance(a,b)+75);
            continue;
          }
          const uppercut=s.type==='jab'&&a.punches===2;
          const bonus=s.type==='ember'&&b.burn?12:s.type==='trident'&&b.wet?12:uppercut?32:0;
          const launch=uppercut||s.type==='tsunami'||s.type==='tiger';
          const stun=s.type==='hook'||launch?.27:.087;
          const success=this.hit(a,b,s.dmg+bonus,s.kb,stun,launch,s.type==='note'||s.type==='echo',s.dir);
          if(success){
            if(s.type==='firefly')a.souls=Math.min(3,a.souls+1);
            if(s.type==='inkdrop'&&inPool(a,b)){b.root=.3;b.dash=0;b.vx=0;}
            if(s.type==='sickle')b.brand=3;
            if(s.type==='icicle')b.chill=.7;
            if(s.type==='shell'&&a.turret)a.turret.next=Math.min(.08,a.turret.next);
            if(s.type==='jab'){a.chain=1.5;a.punches=uppercut?0:a.punches+1;if(uppercut)b.vy=-515;}
            if(s.type==='tsunami')b.wet=3;
            if(s.type==='hook'){
              b.vx=-beyond(a,b)*Math.min(6600,12*Math.max(0,distance(a,b)-110));
              this.effect('chain',a.x,a.y-42,.25,{target:b,owner:a});
            }
            if(s.type==='dragon'||launch){this.shake=9;this.slow=.07;this.signal('slam');}
          }
          s.hit=true;
          if(s.type!=='star')s.dead=true;
        }
        if(s.run>=s.dist||s.x<0||s.x>W||s.y>GROUND+15){
          if(s.type==='star'&&!s.returning){
            s.returning=true;s.vx*=-1;s.vy*=-1;s.dir*=-1;s.run=0;s.hit=false;
          }else s.dead=true;
        }
      }
      this.shots=this.shots.filter(s=>!s.dead);
    }
    tickZones(dt){
      for(const z of this.zones){
        z.age+=dt;
        const a=z.owner,b=this.f[1-a.side];
        if(z.type==='storm')z.x=a.x;
        if(z.type==='well'&&!b.guard&&!b.shield&&!b.dash&&!b.safe&&distance(b,z)<z.radius+80){
          b.x=clamp(b.x+clamp((z.x-b.x)*5,-208,208)*dt,48,W-48);
        }
        if(z.age<z.next)continue;
        const heavy=['sword','hammer','sun','glacier','rise','fracture','eclipse','monolith','dawn','scroll','harvest'].includes(z.type)||z.type==='orbital'&&z.n===1;
        if(z.type==='lightning')this.discharge(a);
        this.effect(z.type,z.x,GROUND,heavy?.61:.38,{extra:z.extra,color:a.h.tint,radius:z.radius,dir:a.dir,n:z.n});
        if(heavy||z.type==='bolt'){this.shake=heavy?11:6;this.signal('slam');}
        if(distance(z,b)<z.radius+22&&!b.safe&&(z.type!=='hammer'||b.y>GROUND-125)){
          const shatter=z.type==='sun'&&b.burn>0;
          const freeze=z.type==='flake'||z.type==='glacier';
          const force=freeze?0:z.type==='rise'?245:z.type==='repel'?2800:z.type==='fan'?1440:heavy?745:z.type==='bolt'?250:45;
          const wash=z.type==='scroll'&&inPool(a,b);
          const bonus=wash?42:z.type==='harvest'?8*Math.floor((b.max-b.hp)*10/b.max):shatter?55:0;
          const success=this.hit(a,b,z.dmg+bonus+(z.fuel||0)*20,force,heavy?.28:z.type==='bolt'?.26:.085,heavy&&!freeze,z.type==='harp');
          if(success){
            if(wash)a.pool=null;
            if(z.type==='lantern')a.souls=Math.min(3,a.souls+2);
            if(z.type==='daylight')a.solar=Math.min(3,a.solar+1);
            if(z.type==='updraft'){b.vy=-775;b.dash=0;}
            if(freeze){b.ice=z.type==='flake'?.65:.8;b.dash=0;b.vx=0;}
            if(z.type==='phoenix'||z.type==='wings'){b.burn=6;b.burnNext=.5;}
            if(shatter){b.burn=0;this.effect('text',b.x,b.y-140,.6,{text:'引爆',color:'#ffbd6b'});}
            if(z.type==='rise')b.vy=-710;
            if(z.type==='fracture')this.teleport(b,clamp(z.x,48,W-48));
            if(z.type==='eddy'){
              b.wet=3;b.vx=-beyond(a,b)*Math.min(3450,11*Math.max(0,distance(a,b)-125));
            }
            if(z.type==='seed'){b.root=.55;b.dash=0;b.vx=0;}
            if(z.type==='garden')this.heal(a,10);
          }
        }
        z.n--;z.next+=z.interval;
      }
      this.zones=this.zones.filter(z=>z.n>0);
    }
    hurt(b,incoming){
      const absorbed=Math.min(b.armor,incoming);
      b.armor-=absorbed;
      if(absorbed)this.effect('text',b.x,b.y-122,.56,{text:'吸收 '+absorbed,color:'#ffea9c'});
      // Even lethal damage and burn ticks stop short of killing a sparring partner.
      const limit=this.rule==='duel'?Math.max(0,b.hp-1):b.hp;
      const damage=Math.min(limit,incoming-absorbed);
      b.hp-=damage;return damage;
    }
    hit(a,b,amount,kick,stun,launch=false,note=false,impactDir=beyond(a,b)){
      if(b.hp<=0)return;
      if(b.parry>0){
        this.signal('counter');b.parry=0;b.fury=6;b.safe=.16;b.lock=.16;b.anim=.29;
        this.teleport(b,clamp(a.x+beyond(a,b)*79,48,W-48));
        b.dir=beyond(b,a);
        this.effect('counter',b.x,b.y-45,.45,{extra:true,dir:b.dir});
        this.effect('text',b.x,b.y-122,.62,{text:'反打',color:'#ffcd54'});
        this.hit(b,a,b.h.skills[2][3],330,.26);return false;
      }
      const block=b.guard||b.shield>0;
      if(!block&&note&&++b.notes>=3){
        b.notes=0;amount+=30;
        this.effect('text',b.x,b.y-138,.53,{text:'和鸣',color:'#ff9dde'});
        this.effect('blossom',b.x,b.y-40,.45,{color:'#ff6dc0'});
      }
      amount*=a.power;
      const incoming=Math.round(amount*(b.guard?.25:b.shield>0?.5:1));
      const damage=this.hurt(b,incoming);
      b.flash=.105;b.vx=impactDir*kick*(block?.22:1);
      if(a.h.id==='U'&&b.brand)this.heal(a,damage*.3);
      if(b.h.id==='E'&&b.shield){b.energy=Math.min(100,b.energy+8);b.echo=3;}
      if(b.guard&&!b.shield)b.energy=Math.max(0,b.energy-amount*.16);
      if(!block){b.stun=Math.max(b.stun,stun);if(launch)b.vy=-380;}
      if(b.guard&&!b.energy&&!b.shield){b.stun=.48;this.effect('text',b.x,b.y-135,.7,{text:'破防',color:'#ffd34c'});}
      this.burst(b.x,b.y-42,block?'#baefff':a.h.tint,launch?2:1);
      if(damage)this.effect('text',b.x+15*beyond(a,b),b.y-90,.58,{color:block?'#9cdfff':amount>=120?'#ffde51':'#fff',text:(block?'挡 ':'−')+damage});
      this.shake=Math.max(this.shake,block?1:launch?10:4);this.slow=launch?.075:block?.012:.028;
      this.signal(block?'block':'hit');
      a.combo++;a.comboTime=1.35;
      const rec=this.stats[a.side];rec.hits++;rec.damage+=damage;rec.combo=Math.max(a.combo,rec.combo);
      this.healDelay=2.5;return !block;
    }
  }
  return {Match,W,H,GROUND,STEP,MAX_TIME,clamp};
})();
if(typeof module!=='undefined')module.exports=Battle;
