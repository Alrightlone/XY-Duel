'use strict';
const Battle = (() => {
  const {byId,gear}=typeof module!=='undefined'?require('./data.js'):XY;
  const W=1280,H=522,GROUND=450,STEP=1/120,MAX_TIME=90;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const distance=(a,b)=>Math.abs(a.x-b.x);
  const beyond=(a,b)=>a.x<b.x?1:-1;
  const createInput=()=>({held:Array(8).fill(false),pressed:new Set()});
  function fighter(config,side,id=config.picks[side]){
    const h=byId[id], w=gear[config.equip[h.id]];
    const hp=Math.round(h.hp*w.hp);
    return {h,w,side,hp,max:hp,energy:100,cd:[0,0,0,0],x:side?940:340,y:GROUND,dir:side?-1:1,
      vx:0,vy:0,guard:false,stun:0,shield:0,safe:0,flash:0,lock:0,anim:0,move:0,action:-1,dash:0,
      burn:0,burnNext:0,ice:0,mirror:0,chill:0,notes:0,dashV:0,dashHit:false,combo:0,comboTime:0,brain:{move:0,block:0,wait:.48,escape:0,escapeDir:0},shake:0,buffer:null};
  }
  class Match{
    constructor(config,signal=()=>{},random=Math.random){
      this.config=config;this.signal=signal;this.random=random;this.mode=config.mode;this.level=config.level;
      this.rivals=['Y','V','A','T','S','F','R','X'].filter(id=>id!==config.picks[0]);
      if(this.mode===3){
        const first=this.rivals.indexOf(config.picks[1]);
        if(first>0)this.rivals.unshift(...this.rivals.splice(first,1));
      }
      this.round=1;this.wins=[0,0];this.state='idle';this.paused=false;this.stats=[0,1].map(()=>({damage:0,hits:0,combo:0}));
      this.frames=0;this.time=0;this.winner=null;this.lastWinner=null;this.resetRound();
    }
    resetRound(){
      const tour=this.mode===3;
      this.stage=((this.config.stage||0)+(tour?this.round-1:0))%3;
      if(tour)this.level=this.round<3?0:this.round<6?1:2;
      this.f=[fighter(this.config,0),fighter(this.config,1,tour?this.rivals[this.round-1]:this.config.picks[1])];
      this.inputs=[createInput(),createInput()];this.shots=[];this.zones=[];this.fx=[];this.pending=[];
      this.timer=MAX_TIME;this.slow=0;this.shake=0;this.healDelay=0;this.banner=0;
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
      const brain=a.brain,lv=this.level,i=this.inputs[1],d=distance(a,b),rand=this.random;
      const prefs={X:320,Y:560,V:140,T:200,A:520,F:485,R:202,S:495},gap=prefs[a.h.id];
      brain.wait-=dt;brain.block-=dt;brain.escape-=dt;
      if(brain.wait<=0){
        const pause=[.48,.255,.136][lv];brain.wait=pause*(.82+rand()*.46);
        let danger=this.shots.some(s=>s.owner!==a&&Math.abs(s.x-a.x)<[135,245,340][lv]&&s.vx*(a.x-s.x)>0&&!s.hit);
        const imminent=this.zones.find(z=>z.owner!==a&&z.start-z.age<.65&&Math.abs(a.x-z.x)<z.radius+40);
        brain.move=d>gap+90?a.dir:d<gap-65?-a.dir:0;
        if(rand()<.23)brain.move=rand()>.5?1:-1;
        if(a.x<110&&brain.move<0||a.x>W-110&&brain.move>0)brain.move=a.dir;
        // Cornered ranged fighters can vault past a pursuer and shoot on the way down.
        const corner=(a.x<170&&a.dir===1)||(a.x>W-170&&a.dir===-1);
        if(lv>0&&corner&&d<165&&!a.stun&&a.y>=GROUND&&brain.escape<=0&&rand()<(lv===2?.91:.52)){
          brain.escape=.79;brain.escapeDir=a.dir;i.pressed.add(2);brain.block=0;
        }
        if((danger||imminent)&&rand()<[.13,.46,.82][lv]){
          if(imminent&&rand()<.47&&lv!==2)brain.move=a.x<imminent.x?-1:1;
          else if(danger&&!imminent&&rand()<.5)i.pressed.add(2);
          else brain.block=imminent?.67:.41;
        }else if(rand()<[.018,.045,.065][lv])i.pressed.add(2);
        if(brain.block<=0&&rand()<[.51,.81,.93][lv]){
          const can=k=>a.cd[k]<=0&&a.h.skills[k][2]<=a.energy;
          const inRange=k=>a.h.skills[k][4]+42>=d;
          let action=-1;
          if(can(2)&&((a.h.id==='F'&&danger)||(a.h.id==='S'&&a.max-a.hp>=90)||(a.h.id==='A'&&d<180)||(a.h.id==='R'&&d<214&&rand()<.4)))action=2;
          else if(a.h.id==='Y'&&lv>0&&can(2)&&!corner&&d<280&&a.y===GROUND)action=2;
          else if(can(3)&&inRange(3)&&rand()<[.2,.32,.45][lv])action=3;
          else if(a.h.index<4&&can(2)&&rand()<.42&&(a.h.id==='Y'?d<340:a.h.id==='T'?d<550:d<555))action=2;
          else if(can(1)&&inRange(1)&&rand()<.55)action=1;
          else if(can(0)&&inRange(0))action=0;
          if(action>=0)i.pressed.add(action+4);
        }
      }
      if(brain.escape>0){brain.move=brain.escapeDir;brain.block=0;}
      i.held[0]=brain.move<0;i.held[1]=brain.move>0;i.held[3]=brain.block>0&&a.energy>8;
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
        this.left-=dt;
        if(this.left<=0){
          if(this.winner!==null){this.state='result';this.signal('end',this);}
          else{this.round++;this.resetRound();this.signal('round',this);this.start();}
        }
        return;
      }
      if(this.mode!==2)this.timer=Math.max(0,this.timer-dt);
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
      if(this.mode===2){
        this.healDelay-=dt;
        if(q.hp<=0||this.healDelay<=0&&q.hp<q.max){
          this.effect('text',q.x,q.y-104,.72,{color:'#72ffad',text:'恢复'});q.hp=q.max;
        }
        return;
      }
      if(!p.hp||!q.hp||!this.timer){
        const diff=p.hp*q.max-q.hp*p.max;
        const won=diff===0?-1:diff>0?0:1;this.lastWinner=won;
        if(won>=0)this.wins[won]++;
        if(this.mode===3){
          if(won!==0||this.round>=this.rivals.length)this.winner=won===0?0:1;
        }else if(this.wins.includes(2)||this.round>=3)this.winner=this.wins[0]===this.wins[1]?-1:this.wins[0]>this.wins[1]?0:1;
        this.state='break';this.left=2.05;this.clear();this.slow=0;this.signal(this.timer?'ko':'time');
        this.shots=[];this.zones=[];this.pending=[];
      }
    }
    tickFighter(a,b,dt){
      const input=this.inputs[a.side],held=input.held,press=input.pressed;
      for(const k of ['stun','shield','safe','flash','lock','anim','comboTime','mirror','chill','ice'])a[k]=Math.max(0,a[k]-dt);
      if(a.burn>0){
        a.burnNext-=dt;
        if(a.burnNext<=0){
          a.burn--;a.burnNext+=.5;
          const n=Math.min(a.hp,6);a.hp-=n;this.stats[b.side].damage+=n;
          this.effect('text',a.x+35,a.y-83,.47,{color:'#ff9858',text:'−'+n});
          this.healDelay=2.5;
        }
      }
      if(a.hp<=0)return;
      if(a.comboTime<=0)a.combo=0;
      for(let i=0;i<4;i++)a.cd[i]=Math.max(0,a.cd[i]-dt);
      if(!a.dash&&!a.lock)a.dir=beyond(a,b);
      a.guard=held[3]&&!a.ice&&!a.stun&&!a.lock&&!a.dash&&a.y>=GROUND&&a.energy>0;
      if(!a.guard)a.energy=Math.min(100,a.energy+dt*10*a.w.regen);
      if(this.mode===2)a.energy=100;
      const canMove=!a.ice&&!a.guard&&!a.stun&&!a.dash;
      if(canMove&&press.has(2)&&a.y>=GROUND){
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
      a.move=canMove&&!a.dash?Number(held[1])-Number(held[0]):0;
      if(a.dash>0){
        const last=a.x;a.x=clamp(a.x+a.dashV*dt,48,W-48);a.dash=Math.max(0,a.dash-dt);
        if(this.frames%3===0)this.effect('trail',last,a.y,.19,{h:a.h});
        if(!a.dashHit&&distance(a,b)<76&&Math.abs(a.y-b.y)<92){
          this.hit(a,b,a.h.skills[2][3],70,.14);a.dashHit=true;
        }
      }else{
        const speed=a.h.speed*a.w.speed*(a.chill>0?.7:1)*(a.lock>0?.58:1);
        a.x=clamp(a.x+(a.move*speed+a.vx)*dt,48,W-48);
        if(a.move&&a.y>=GROUND&&this.frames%20===0)this.effect('dust',a.x-20*a.move,a.y,.28);
      }
      a.vx*=Math.exp(-12*dt);
      if(a.y<GROUND||a.vy<0){
        a.vy+=2120*dt;a.y+=a.vy*dt;
        if(a.y>=GROUND){a.y=GROUND;a.vy=0;this.effect('dust',a.x,a.y,.25);}
      }
    }
    cast(a,b,k){
      const id=a.h.id,s=a.h.skills[k],dir=a.dir,dmg=s[3],range=s[4];
      a.cd[k]=s[1]*(k?a.w.cd:1)*(this.mode===2&&k?.25:1);a.energy-=s[2];
      a.action=k;a.anim=k===3?.5:.29;a.lock=[.18,.26,.18,.33][k];
      this.signal(k===3?'ult':k===2?'dash':id==='Y'?'arrow':'swing');
      if(k===3)this.effect('call',a.x,a.y-150,.78,{color:'#ffdf76',text:s[0],side:a.side});
      const shot=(type,speed,radius,power=dmg,dist=range,kb=185,dy=0)=>{
        const angle=a.y<GROUND-58?clamp((b.y-a.y)/Math.max(distance(a,b),130),-.42,.65):0;
        this.shots.push({owner:a,x:a.x+dir*34,y:a.y-42+dy,vx:dir*speed,vy:speed*angle,
          start:a.x,type,radius,dmg:power,kb,dist,run:0,age:0,dir,hit:false,dead:false});
      };
      const zone=(type,x,radius,delay,n=1,interval=.2)=>this.zones.push({
        owner:a,type,x:clamp(x,45,W-45),age:0,start:delay,radius,n,interval,next:delay,dmg,dead:false
      });
      if(id==='A'){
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
          const heal=Math.min(90,a.max-a.hp);a.hp+=heal;
          a.burn=0;a.chill=0;a.vx=-dir*1770;
          this.effect('blossom',a.x,a.y-39,.8,{color:a.h.tint});
          this.effect('text',a.x,a.y-95,.77,{color:'#95ffbe',text:'+'+heal});
        }
        if(k===3)zone('harp',b.x,181,.43,4,.24);
      }else if(!k){
        const d=Math.round(dmg*a.w.atk*((id==='X'||id==='V')&&distance(a,b)<136?1.25:1));
        if(id==='X')shot('arc',890,30,d);
        if(id==='Y')shot('arrow',940,11,d);
        if(id==='V')shot('knife',940,16,d,range,90);
        if(id==='T')shot('quake',645,42,d,range,380);
      }else if(k===1){
        if(id==='X')shot('wave',875,62,dmg,range,480);
        if(id==='Y'){
          shot('fire',990,15,dmg,range,105,-16);
          for(const d of [1,2])this.pending.push({delay:.13*d,fire:()=>shot('fire',990,15,dmg,range,105,(d-1)*14)});
        }
        if(id==='V')shot('star',835,23,dmg,range,120);
        if(id==='T')zone('bolt',b.x,92,.38);
      }else if(k===2){
        if(id==='Y'){
          shot('fire',1030,15);a.vx=-dir*2450;a.vy=-535;a.safe=.26;
          this.burst(a.x,a.y-45,'#ffac55',1.5);
        }else if(id==='T'){a.shield=2.2;this.burst(a.x,a.y-45,a.h.tint);}
        else{a.dash=.19;a.dashV=dir*range/.19;a.safe=.17;a.dashHit=false;}
      }else{
        if(id==='X')zone('sword',b.x,126,.68);
        if(id==='Y')zone('rain',b.x,172,.5,4,.22);
        if(id==='V')zone('storm',a.x,155,.13,4,.2);
        if(id==='T')zone('hammer',a.x+a.dir*195,205,.48);
      }
    }
    tickShots(dt){
      for(const s of this.shots){
        const a=s.owner,b=this.f[1-a.side];
        s.age+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.run+=Math.abs(s.vx)*dt;
        if(s.type==='quake')s.y=Math.min(GROUND-32,s.y+dt*470);
        if(!s.hit&&Math.abs(s.x-b.x)<s.radius+32&&Math.abs(s.y-b.y+42)<s.radius+36&&!b.safe){
          if(b.mirror>0&&!s.returningMirror){
            this.effect('text',b.x,b.y-112,.52,{color:'#aaffff',text:'反射'});
            this.burst(s.x,s.y,'#acffff',1.5);s.owner=b;s.vx*=-1;s.vy*=-1;s.dir*=-1;s.run=0;
            s.returningMirror=true;s.returning=false;s.dist=Math.max(s.dist,distance(a,b)+75);
            continue;
          }
          const bonus=s.type==='ember'&&b.burn?12:0;
          const success=this.hit(a,b,s.dmg+bonus,s.kb,s.type==='hook'?.27:.087,false,s.type==='note'||s.type==='echo');
          if(success){
            if(s.type==='icicle')b.chill=.7;
            if(s.type==='hook'){
              b.vx=-beyond(a,b)*Math.min(6600,12*Math.max(0,distance(a,b)-110));
              this.effect('chain',a.x,a.y-42,.25,{target:b,owner:a});
            }
            if(s.type==='dragon'){this.shake=9;this.slow=.07;this.signal('slam');}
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
        if(z.age<z.next)continue;
        const heavy=['sword','hammer','sun','glacier','rise'].includes(z.type);
        this.effect(z.type,z.x,GROUND,heavy?.61:.38,{color:a.h.tint,radius:z.radius,dir:a.dir});
        if(heavy||z.type==='bolt'){this.shake=heavy?11:6;this.signal('slam');}
        if(distance(z,b)<z.radius+22&&!b.safe&&(z.type!=='hammer'||b.y>GROUND-125)){
          const shatter=z.type==='sun'&&b.burn>0;
          const freeze=z.type==='flake'||z.type==='glacier';
          const force=freeze?0:z.type==='rise'?245:heavy?745:z.type==='bolt'?250:45;
          const success=this.hit(a,b,z.dmg+(shatter?55:0),force,heavy?.28:z.type==='bolt'?.36:.085,heavy&&!freeze,z.type==='harp');
          if(success){
            if(freeze){b.ice=z.type==='flake'?.65:.8;b.dash=0;b.vx=0;}
            if(z.type==='phoenix'||z.type==='wings'){b.burn=6;b.burnNext=.5;}
            if(shatter){b.burn=0;this.effect('text',b.x,b.y-140,.6,{text:'引爆',color:'#ffbd6b'});}
            if(z.type==='rise')b.vy=-710;
          }
        }
        z.n--;z.next+=z.interval;
      }
      this.zones=this.zones.filter(z=>z.n>0);
    }
    hit(a,b,amount,kick,stun,launch=false,note=false){
      if(b.hp<=0)return;
      const block=b.guard||b.shield>0;
      if(!block&&note&&++b.notes>=3){
        b.notes=0;amount+=30;
        this.effect('text',b.x,b.y-138,.53,{text:'和鸣',color:'#ff9dde'});
        this.effect('blossom',b.x,b.y-40,.45,{color:'#ff6dc0'});
      }
      const damage=Math.min(b.hp,Math.round(amount*(block?.25:1)));
      b.hp-=damage;b.flash=.105;b.vx=beyond(a,b)*kick*(block?.22:1);
      if(b.guard&&!b.shield)b.energy=Math.max(0,b.energy-amount*.16);
      if(!block){b.stun=Math.max(b.stun,stun);if(launch)b.vy=-380;}
      if(b.guard&&!b.energy&&!b.shield){b.stun=.48;this.effect('text',b.x,b.y-135,.7,{text:'破防',color:'#ffd34c'});}
      this.burst(b.x,b.y-42,block?'#baefff':a.h.tint,launch?2:1);
      this.effect('text',b.x+15*beyond(a,b),b.y-90,.58,{color:block?'#9cdfff':amount>=120?'#ffde51':'#fff',text:(block?'挡 ':'−')+damage});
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
