'use strict';
// Exploration keeps the arena's ground plane and sprite rig. The entire route
// is measured in fractions, so changing screen orientation preserves position.
const Walk=(()=>{
  const H=522,G=450,TAU=Math.PI*2;
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  const mod=(x,n)=>((x%n)+n)%n;
  const hash=n=>mod(Math.sin(n*135.23+78.4)*13576.13,1);
  const ink='#0b1027',wood='#824334',timber='#482539',honey='#e29956',light='#fff4ac',
    gold='#febb48',cyan='#78f7ff',steel='#7e92b9',shadow='#2b345a',red='#df323e';
  let session;
  function person(id,side){
    return {h:XY.byId[id]||XY.byId.L,w:XY.gear[0],x:0,y:G,move:0,vy:0,
      side,dir:side?-1:1,action:-1,anim:0,dash:0,safe:0,stun:0,flash:0,guard:false};
  }
  function sound(key){
    if(typeof Sound!=='undefined')Sound.play(key);
  }

  // A small shared palette of cut stone, dyed cloth, timber and brass. Props are
  // drawn relative to their contact point with the road. No external textures.
  function scenery(c,stage,weather){
    const cold=weather==='snow',wet=weather==='rain',dusk=weather==='night';
    const water=[0,5,7,9,10].includes(stage),indoor=stage===11;
    const sky=cold?'#bbdfff':wet?'#7ba6cf':stage===1?'#fe7440':dusk?'#6b76f4':'#ffcf83';
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
    const at=(x,y,s=1,r=0)=>{c.save();c.translate(Math.round(x),Math.round(y));if(r)c.rotate(r);c.scale(s,s);};
    const end=()=>c.restore();
    function path(pts){
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    }
    function line(col,w,...pts){path(pts);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
    function poly(col,pts,border=ink,w=4){
      path(pts);c.closePath();c.fillStyle=col;c.fill();
      if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke();}
    }
    function oval(x,y,w,h,col,border=null,d=3){
      c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill();
      if(border){c.strokeStyle=border;c.lineWidth=d;c.stroke();}
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g);
    }
    function spark(x,y,s,col){
      rect(x-s,y-1,s*2,3,col);rect(x-1,y-s,3,s*2,col);rect(x-1,y-1,3,3,'white');
    }
    function beam(x,y,w,h,col=wood,edge=honey){
      rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,col);
      rect(x+1,y+1,w-2,3,edge);rect(x,y,3,h,edge);rect(x+w-3,y+4,3,h-4,ink+'6d');
    }
    function lightBox(t,x,y,s){
      at(x,y,s,Math.sin(t*2+x)*.08);
      glow(0,22,62,'#ff872395');
      poly('#ea3b28',[-10,1,10,1,16,8,16,32,10,39,-10,39,-16,32,-16,8]);
      rect(-11,5,22,30,'#ff9a37');rect(-7,7,14,26,'#ffe784');
      rect(-3,10,6,19,'#ffffdb');
      for(const i of [0,37]){rect(-12,i-2,24,6,ink);rect(-9,i,18,2,gold);}
      line(gold,3,0,40,0,46);line(red,4,0,45,Math.sin(t*4)*4,58);
      glow(0,20,35,'#ffe18e70');end();
    }
    function post(t,street=false){
      beam(-32,-10,44,10,shadow,steel);
      beam(-21,-23,22,14,steel,'#d8deff');beam(-16,-135,12,114,timber,honey);
      beam(-22,-126,63,9,wood,gold);line(honey,4,-5,-102,14,-117);
      rect(-20,-140,20,8,ink);rect(-16,-142,13,4,gold);
      line(ink,3,23,-117,23,-107);lightBox(t,23,-106,street?.85:1.22);
    }
    function cloth(t,color=red){
      beam(-6,-143,10,140);beam(-16,-10,31,9,shadow,steel);
      poly(gold,[-7,-142,0,-158,7,-142],ink,3);
      const top=[],bottom=[],rim=[];
      for(let i=0;i<8;i++){
        const a=i/7,y=-129+a*(Math.sin(7*a-5*t)*7+3),x=a*84;
        top.push(x,y);bottom.unshift(x,y+(i===6?19:42));rim.push(x,y+6);
      }
      poly(color,[...top,...bottom]);line(gold,3,...rim);
      poly(light,[18,-106,30,-117,42,-106,30,-95],null);
      poly(color,[25,-106,30,-111,35,-106,30,-101],null);
      for(const y of [-132,-91,-30])rect(-7,y,13,5,gold);
    }
    function cog(r,t){
      at(0,0,r/42,t);
      for(let i=0;i<12;i++){
        c.rotate(TAU/12);beam(-7,-44,14,14,shadow,steel);
      }
      oval(0,0,35,35,steel,ink,5);oval(0,0,27,27,ink);
      for(let i=0;i<6;i++){c.rotate(TAU/6);rect(-3,-28,6,27,honey);}
      oval(0,0,13,13,honey,ink);oval(0,0,7,7,timber,ink);
      end();
    }
    function prop(kind,t){
      if(kind==='lamp')post(t);
      else if(kind==='flag')cloth(t);
      else if(kind==='crate'){
        beam(-34,-59,68,56,timber,honey);
        for(let i=0;i<5;i++)rect(-30+i*13,-53,10,47,wood);
        line(ink,12,-27,-50,28,-7);line(honey,7,-27,-50,28,-7);
        for(const i of [-60,-11])beam(-37,i,74,9);
        for(const x of [-33,20]){beam(x,-59,12,56,shadow,steel);for(const i of [-54,-15])rect(x+4,i,4,4,gold);}
      }else if(kind==='jamb'){
        // The same height marks reappear at the old house after the water recedes.
        beam(-24,-171,45,164,timber,honey);
        beam(-29,-178,81,17,wood,honey);
        beam(-34,-12,66,10,timber,honey);
        rect(-18,-159,33,146,'#91452c');
        for(const x of [-17,0,11])rect(x,-157,3,141,'#703626');
        for(const y of [61,72,81,89,98])rect(-18,-y,13,3,'#ffc479');
        for(const y of [110,118,126,131,135,139,144,148,151])rect(3,-y,13,2,'#ffe6a9');
        if(stage===7){
          rect(-12,-77,22,43,'#ffe7b7');
          for(const x of [-7,-2,3])rect(x,-71,2,19,'#99592f');
          oval(2,-43,4,4,red);
        }
        spark(10,-148,4+Math.sin(3*t)*1.7,light);
      }else if(kind==='letter'){
        beam(-8,-96,16,92);beam(-39,-105,78,64,timber,honey);
        for(const y of [-99,-84,-69])rect(-36,y,71,12,wood);
        poly('#57213c',[-27,-88,28,-91,31,-54,-26,-54]);
        poly('#ffe2a0',[-28,-90,27,-92,28,-56,-29,-56],ink,3);
        line('#965545',3,-27,-89,1,-67,26,-89);line('#b35c42',2,-28,-58,-10,-74);
        oval(0,-71,7,7,red,'#a84227');rect(-3,-74,5,5,'#ffac40');
      }else if(kind==='gate'){
        for(let j=-3;j<3;j++)beam(j*23,-122,23,119,timber,wood);
        for(const y of [-106,-35])beam(-70,y,138,11,shadow,steel);
        for(const d of [-1,1]){
          const x=d*72;
          beam(x-12,-142,24,133,'#af302a','#f87042');
          beam(x-19,-23,38,22,shadow,steel);beam(x-18,-136,36,14,gold,light);
          oval(d*16,-69,9,10,timber,gold,4);
          for(let j=0;j<3;j++)rect(d*(j*20+13)-2,-101,6,5,gold);
        }
        poly(shadow,[-107,-159,-72,-151,-21,-160,0,-172,21,-160,72,-151,107,-159,93,-135,-93,-135],ink,5);
        line(steel,5,-100,-155,-72,-148,-23,-156,0,-167,23,-156,72,-148,100,-155);
        beam(-99,-138,198,11,timber,honey);beam(-32,-149,64,26,ink,gold);
        for(let k=-1;k<=1;k++)poly(gold,[k*16-4,-135,k*16,-142,k*16+4,-135,k*16,-129],null);
        lightBox(t,-95,-124,.72);lightBox(t,95,-124,.72);
      }else if(kind==='boat'){
        for(let i=0;i<5;i++)oval(-72+i*39,-3+Math.sin(t*3+i)*2,31,4,'#5eeaff6e');
        at(0,-2+Math.sin(t*2.4)*2,1,Math.sin(t*1.7)*.025);
        line(ink,6,-79,-14,-18,-90,62,-18);line(gold,2,-79,-14,-18,-90,62,-18);
        beam(-22,-103,9,89);beam(-24,-90,60,6);
        poly('#efe0b6',[-12,-84,25,-84,40,-58,29,-33,-11,-36]);
        line('#bf6946',3,-11,-70,30,-70,-11,-68,-11,-52,33,-52);
        poly(red,[-13,-96,18,-92,11,-89,19,-85,-13,-87],ink,2);
        poly(wood,[-98,-48,-69,-31,61,-31,100,-51,83,-17,57,-2,-62,-2,-85,-22]);
        line(gold,5,-94,-43,-68,-27,66,-27,94,-44);
        line(timber,7,-80,-19,-60,-10,60,-10,81,-19);lightBox(t,59,-69,.68);
        line(ink,5,59,-69,59,-29);end();
      }else if(kind==='bell'){
        for(const d of [-1,1]){beam(d*53-7,-129,14,121);beam(d*53-15,-16,30,14,shadow,steel);}
        beam(-70,-133,140,12);oval(0,-108,10,12,timber,gold,5);
        poly('#ba6b2a',[-44,-43,-33,-58,-27,-99,-14,-108,14,-108,27,-99,33,-58,44,-43,44,-33,-44,-33]);
        rect(-21,-99,39,40,gold);rect(-13,-98,10,38,light);rect(-39,-44,79,7,gold);
        for(const y of [-91,-64])line('#794133',4,-25,y,25,y);
        poly(timber,[-13,-77,0,-89,13,-77,0,-65],ink,2);spark(0,-77,6,gold);
        line(gold,4,0,-31,Math.cos(t*2)*8,-20);oval(Math.cos(t*2)*8,-21,6,6,honey,ink);
      }else if(kind==='fire'){
        glow(0,-42,95+6*Math.cos(t*15),'#ff791497');
        for(let j=0;j<6;j++)oval(-37+14*j,-9+Math.sin(j*3)*4,12,8,shadow,ink,3);
        for(const d of [-1,1]){
          line(ink,16,d*30,-8,-d*29,-33);line(wood,11,d*30,-8,-d*29,-33);
          oval(d*30,-9,6,6,honey);
        }
        for(let j=0;j<6;j++){
          const x=(j%3-1)*16,base=j<3?24:18;
          const y=base+(j<3?44:25)+Math.sin(t*9+j*3)*11-8*Math.abs(j%3-1);
          poly(j<3?'#ff5127':j===4?light:gold,[x-12,-base,x-14,-base-15,x+Math.sin(t*10+j)*8,-y,x+11,-base-9,x+7,-base],null);
        }
        for(let i=0;i<10;i++){const p=mod(i*.43+t*.84,1);rect(Math.sin(i*24+t*4)*23+p*20,-32-p*76,3,3,i%2?gold:light);}
      }else if(kind==='winch'){
        beam(-59,-13,118,12);beam(-40,-76,80,62,shadow,steel);
        for(let i=0;i<9;i++)rect(-34+i*8,-65,5,41,honey);
        at(-33,-50);cog(39,t*.14);end();at(40,-50);cog(26,-t*.22);
        line(ink,11,0,0,22,-34,40,-34);line(gold,5,0,0,22,-34,40,-34);end();
      }else if(kind==='grave'){
        beam(-37,-11,74,9,shadow,steel);beam(-29,-23,58,13,steel,'#b7ddf3');
        poly(shadow,[-24,-25,-24,-85,-12,-100,14,-100,24,-85,24,-25]);
        poly(steel,[-19,-30,-19,-84,-10,-95,9,-95,18,-84,18,-30],null);
        for(let j=0;j<5;j++)rect(-5,-84+9*j,8+(j%3)*3,4,shadow);
        line('#354567',3,-19,-80,-8,-72,-17,-67,-9,-59);
        line('#459e55',4,-20,-12,-31,-33,-40,-45);
        for(const x of [-27,-41]){spark(x,x-3,9,'#fff6de');rect(x-2,x-5,5,5,gold);}
      }
    }


    function weatherLayer(w,cam,t){
      const n=Math.ceil(w/(wet?6:cold?12:26));
      for(let i=0;i<n;i++){
        const far=i%3,a=hash(i+312),b=hash(i+22),v=t*(1+far*.21);
        const y=mod(b*H+v*(wet?720:cold?38:weather==='ash'?-61:dusk?-15:31),H);
        const x=mod(w*a+(wet?-120:23)*v-cam*(.05+far*.13)+Math.sin(t*1.3+i)*7,w+30)-15;
        if(y>G+40)continue;
        if(wet){
          line(far?'#b1d3ff55':'#daf1ff96',far?1.5:2.5,x,y,x-3-far,y+14+far*6);
          if(y>G-47&&y<G){
            const f=(G-y)/47;
            line('#a9e6ff99',2,x-3-9*f,G+i%28,x+4+9*f,G+i%28);
            rect(x,G+i%28-6*f,2,3,'#d5edffbc');
          }
        }else if(cold){
          rect(x,y,far+2,far+2,far?'#effcffd1':'#85d7ff95');
        }else if(weather==='ash'){
          rect(x,y,far+2,far+4,far?'#ff9f5c':'#ffe599');
        }else if(dusk||stage===4){
          if(i%6===0)spark(x,y,3+Math.sin(t*3+i)*2,sky);
          else rect(x,y,3,3,'#fff2a0cb');
        }else{
          const k=stage===3?'#cdf370':stage===12?'#ffb63f':'#ffbbd7';
          rect(x,y,6,3,i%3?k:'#fff9ca');rect(x+4,y+2,4,2,k);
        }
      }
    }
    function farLayer(w,cam,t){
      if(indoor){
        for(let j=-1;j<4;j++){
          const x=j*495+mod(-cam*.41,495);
          line(ink+'90',7,x,0,x,118);at(x,149);c.globalAlpha=.43;cog(64,t*.19);end();
        }
      }else if(stage===5||stage===6||stage===9){
        for(let i=0;i<7;i++){
          const x=mod(hash(i+44)*(w+180)+t*(4+i)-cam*.12,w+180)-90;
          const y=330-mod(173*i+t*(8+i*.7),380);
          at(x,y,.25+(i%3)*.14);c.globalAlpha=.8;lightBox(t,0,0,1);end();
        }
      }else{
        // A small flock travels behind the roadside structures.
        for(let i=0;i<5;i++){
          const x=mod(t*42+i*29-cam*.09,2*w+160)-158,y=78+Math.abs(i-2)*10+Math.sin(t+i)*5;
          const flap=Math.sin(t*6+i)*5;
          line('#131b3db5',2.5,x-9,y-flap,x,y,x+9,y-flap);
        }
      }
      for(let j=0;j<3;j++){
        const x=mod(j*737+t*9-cam*.19,w+600)-300;
        at(x,235+j*36);c.scale(1,.14);glow(0,0,330,sky+'28');end();
      }
    }
    function grass(x,y,t,s,wheat){
      at(x,y,s);
      for(let j=-3;j<=3;j++){
        const h=25+Math.cos(3*j+x)*10+Math.abs(j)*4;
        const side=j*11+9*Math.sin(t*2+x*.015+j);
        line(wheat?'#83492f':ink,4,j*5,0,j*7,-h*.55,side,-h);
        if(wheat)line(j%2?'#ffa733':'#ffde70',5,side,-h,side+4,-h-11);
        else poly(j%2?'#243550':'#247875',[j*6,-2,side,-h,j*6-4,-14],null);
      }
      end();
    }
    function roadside(w,cam,t,nodes){
      for(let j=Math.floor(cam/304)-1;j<=(cam+w)/304+1;j++){
        const bx=j*304+64+hash(j+31)*64,x=bx-cam;
        if(x<-145||x>w+145||nodes.some(n=>Math.abs(n.x-bx)<142))continue;
        at(x,G-29,.69+hash(j+5)*.16);
        c.globalAlpha=.77;
        if(stage===8&&j%2===0){
          poly('#af5941',[-122,0,-23,-107,10,-118,136,-8,28,-5]);
          poly('#f3ac56',[-121,0,10,-118,-40,-9]);
          poly('#321e33',[-32,-6,9,-94,36,-6]);line(honey,6,0,-128,-1,0);
          line(gold,3,-140,0,0,-115,156,0);
        }else if(stage===12||stage===3){
          for(let k=-2;k<=2;k++)grass(25*k,0,t,1.43,stage===12);
        }else if(indoor){at(0,-38);cog(47,t*.25);end();}
        else if(water&&j%2!==0){
          for(const k of [-1,1]){
            beam(k*47-7,-58,14,56,timber,steel);
            beam(k*47-10,-63,20,8,shadow,steel);
            for(let n=0;n<3;n++)rect(k*47-9,-44+n*4,18,2,honey);
          }
          line(ink,6,-47,-39,-25,-29,0,-25,25,-29,47,-39);
          line(honey,2,-47,-40,-25,-30,0,-26,25,-30,47,-40);
        }
        else if(stage===1||stage===9||stage===10)cloth(t,j%2?'#b61d42':'#244d71');
        else if(water||j%3===0)post(t,true);
        else{
          for(const k of [-1,1])grass(k*12,0,t,1,false);
          poly(cold?'#7397c4':'#33345b',[-41,0,-34,-25,3,-38,32,-29,44,-8,50,0]);
          line(cold?'#c7f9ff':'#6763a3',4,-34,-24,2,-36,31,-27);
        }
        end();
      }
      // Freely scrolling joints, glints and cracks anchor the feet to the road.
      for(let j=Math.floor(cam/79)-1;j<(cam+w)/79+1;j++){
        const x=j*79-cam,y=G+hash(j*7)*35;
        rect(x,y,17+hash(j)*26,3,'#08091b45');
        rect(x+13,y-2,11,2,wet?'#98b6ecac':sky+'5d');
      }
    }
    function foreground(w,cam,t){
      for(let j=0;j<Math.ceil(w/462)+1;j++){
        const x=j*462-mod(cam*1.29,462);
        if(water||indoor){
          const col=indoor?'#171631':'#0c1832';
          line(col,7,x,H-29,x+120,H+6,x+344,H+5,x+462,H-29);
          rect(x-15,H-43,30,48,col);rect(x-20,H-46,40,8,'#10182b');
          rect(x-20,H-48,40,4,sky+'bc');
        }else grass(x,H+11,t,1.16,stage===12);
      }
    }
    function avatar(a,x,t,sz,player,paused){
      const color=player?cyan:a.h.tint;
      const r=44*sz*(1-Math.min(150,G-a.y)/275);
      oval(x,G+1,r,6,'#060820b8');
      if(player)oval(x,G+1,r,7,'#62edff13','#7be8ff92',2.4);
      at(x,a.y,sz);c.translate(-a.x,-a.y);
      Humans.draw(c,a,t,false,Art.weapon);end();
      if(player&&!paused){
        const y=a.y-sz*144+Math.sin(t*4)*3;
        poly(color,[x-11,y-5,x-4,y-5,x,y-1,x+4,y-5,x+11,y-5,x,y+7],ink,3);
      }
    }
    function sign(dir){
      beam(-6,-85,12,84);beam(-12,-9,24,9,shadow,steel);c.scale(dir,1);
      poly(wood,[-42,-91,24,-91,45,-71,24,-51,-42,-51]);
      line(honey,4,-38,-87,23,-87,38,-72);
      line(light,6,-20,-71,20,-71);line(light,5,10,-81,22,-71,10,-61);
      rect(-36,-71,5,5,gold);
    }
    function draw(view){
      const {w,player,cam,nodes,t,particles,mark,focus}=view;
      c.clearRect(0,0,w,H);c.imageSmoothingEnabled=false;c.lineJoin='bevel';
      farLayer(w,cam,t);roadside(w,cam,t,nodes);
      for(const node of nodes){
        const x=node.x-cam;
        if(x<-195||x>w+195)continue;
        const here=node===focus,paired=node.prop&&node.npc;
        if(here){
          at(x,G);c.scale(1,.23);glow(0,0,125,node.done?'#56f3cf96':'#ffca54a6');end();
        }
        if(node.exit){at(x,G);sign(node.exit);end();}
        if(node.prop){
          const px=x+(paired?60:0);
          oval(px,G,65,8,'#0509208f');
          at(px,G,paired?.87:1);prop(node.prop,t+node.i*.41);end();
        }
        if(node.npc){
          const nx=x-(paired?21:0);
          node.npc.dir=player.x-cam<nx?-1:1;
          avatar(node.npc,nx,t+node.i*.58,1.1,false);
        }
      }
      if(mark>0){
        const x=view.target-cam;
        oval(x,G,26,6,'#49ebff57',cyan,2);spark(x,G-14+Math.sin(t*6)*4,7,cyan);
      }
      avatar(player,player.x-cam,t,1.23,true,view.paused);
      for(const p of particles){
        const x=p.x-cam+p.dx*p.age;
        rect(x,G-3-p.dy*p.age+218*p.age*p.age,6-p.age*9,4,wet?'#baf9ffad':'#fff3cba4');
      }
      weatherLayer(w,cam,t);foreground(w,cam,t);
    }
    return draw;
  }


  function mount(container,options){
    stop();
    const {stage=0,hero='L',weather='clear',canBack=false}=options;
    const root=document.createElement('div');
    root.className='walk-stage';root.dataset.weather=weather;
    root.innerHTML='<div class="walk-back" aria-hidden="true"></div>'+
      '<canvas class="walk-field" aria-label="探索场景，点击地面行走，点击人物或物件互动"></canvas>'+
      '<div class="walk-pins"></div>'+
      '<button class="walk-way" type="button" hidden></button>'+
      '<div class="walk-hint"><kbd>A</kbd><kbd>D</kbd> 移动 <kbd>W</kbd> 跳跃 <kbd>E</kbd> 互动</div>'+
      '<div class="walk-controls"><div><button type="button" data-walk="left" aria-label="向左走">◀</button>'+
      '<button type="button" data-walk="right" aria-label="向右走">▶</button></div>'+
      '<div><button type="button" data-walk="jump" aria-label="跳跃">跳</button>'+
      '<button type="button" data-walk="act" aria-label="互动">互动</button></div></div>';
    container.replaceChildren(root);
    const find=s=>root.querySelector(s);
    const bg=find('.walk-back'),canvas=find('canvas'),ctx=canvas.getContext('2d');
    const pins=find('.walk-pins'),way=find('.walk-way'),act=find('[data-walk=act]');
    const pad=[...root.querySelectorAll('[data-walk]')];
    bg.classList.add('map'+stage);
    const player=person(hero,0),draw=scenery(ctx,stage,weather);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const keys=new Set(),fingers=new Map(),listeners=new AbortController();
    const on=(element,ev,fn,opts={})=>element.addEventListener(ev,fn,{...opts,signal:listeners.signal});
    const view={w:0,cam:0,nodes:[],t:0,focus:null,player,particles:[],mark:0,target:0};
    let position=clamp(Number(options.start??.13)),length=3600,bgRange=0;
    // Keep a margin for capes and boots, including at normalized x=0 and x=1.
    const margin=78;
    const worldX=u=>margin+u*(length-2*margin);
    const portion=x=>(x-margin)/(length-2*margin);
    let paused=false,live=true,auto=null,lead=0,dx=0,last=0,frame=0,landing=0,jumpBuffer=0;
    let right=!!options.canNext,wayTarget=null,footfall=0;
    const blocked=()=>paused||!live||document.hidden||!root.isConnected||root.closest('[hidden],[inert],[aria-hidden="true"]')||
      document.querySelector('#overlay:not([hidden]),dialog[open],[aria-modal="true"]:not([hidden]):not(#dialog)');
    function near(){
      let best=null,range=Infinity;
      for(const n of view.nodes){
        if(n.locked)continue;
        const d=Math.abs(player.x-n.x);
        if(d<range&&d<=Math.min(n.npc?219:155,view.w*.48)){best=n;range=d;}
      }
      return best;
    }
    function goal(){
      return view.nodes.find(n=>!n.exit&&!n.optional&&!n.locked&&!n.done)||
        view.nodes.find(n=>n.exit===1&&!n.locked)||
        view.nodes.find(n=>n.optional&&!n.locked&&!n.done);
    }
    function place(){
      view.focus=near();
      const current=auto?.node||goal();
      const w=view.w;
      for(const n of view.nodes){
        const x=n.x-view.cam,nearby=view.focus===n,marker=n.marker;
        marker.hidden=x<4||x>w-4;
        if(marker.hidden)continue;
        marker.classList.toggle('is-near',nearby);
        marker.classList.toggle('is-goal',n===current);
        marker.classList.toggle('is-leap',player.y<G-30&&Math.abs(n.x-player.x)<167);
        marker.style.setProperty('--anchor',(x/w*100).toFixed(2)+'%');
      }
      act.classList.toggle('ready',!!view.focus);
      const edge=current&&(current.x-view.cam<4||current.x-view.cam>w-4)?current:null;
      if(edge!==wayTarget){
        wayTarget=edge;way.hidden=!edge;
        if(edge){
          way.textContent=edge.label;way.classList.toggle('west',edge.x<view.cam);
          way.setAttribute('aria-label','前往'+edge.label);
        }
      }
      const shift=(length-view.w)>0?view.cam/(length-view.w):0;
      bg.style.transform='translate3d('+(-shift*bgRange).toFixed(2)+'px,0,0)';
    }
    function camera(){
      return clamp(player.x-view.w*.5+lead,0,Math.max(0,length-view.w));
    }
    function resize(){
      const rect=root.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const w=view.w=Math.round(rect.width*H/rect.height);
      bgRange=bg.offsetWidth-root.clientWidth;
      const destination=auto&&!auto.node?portion(auto.x):null;
      length=Math.max(3620,w*2.65);
      if(destination!==null)view.target=auto.x=worldX(destination);
      for(const n of view.nodes)n.x=worldX(n.u);
      player.x=worldX(position);
      view.cam=camera();
      const raster=clamp(Math.ceil(rect.height*devicePixelRatio/H),1,2);
      canvas.width=w*raster;canvas.height=H*raster;
      ctx.setTransform(raster,0,0,raster,0,0);
      place();draw(view);
    }
    function update(spots,canNext=right){
      right=!!canNext;
      const retained=auto?.node;
      const nodes=spots.map((s,i)=>({...s,i,npc:XY.byId[s.actor]?person(s.actor,i+1):null}));
      if(canBack)nodes.unshift({i:-1,x:.06,label:'返回',exit:-1,done:true});
      nodes.push({i:-2,x:.94,label:right?'前往下一处':'前路未通',exit:1,locked:!right});
      for(const n of nodes){
        n.u=clamp(n.x);n.x=worldX(n.u);
        const b=n.marker=document.createElement('button');
        b.type='button';b.className='walk-marker';
        b.classList.toggle('is-done',!!n.done);
        b.classList.toggle('is-exit',!!n.exit);
        b.style.setProperty('--edge','min(21cqw,'+(n.label.length/2+2.6)+'em)');
        if(n.prop==='gate')b.classList.add('is-high');
        b.disabled=!!n.locked;b.dataset.pin=n.i;
        b.setAttribute('aria-label',(n.locked?'未解锁':n.done?'已完成，重访':'前往')+' '+n.label);
        const icon=document.createElement('i'),title=document.createElement('span'),key=document.createElement('kbd');
        icon.textContent=n.exit?(n.exit<0?'◀':'▶'):n.locked?'◇':n.done?'✓':'!';
        key.textContent='E';title.textContent=n.label;
        b.append(icon,title,key);
      }
      view.nodes=nodes;
      pins.replaceChildren(...nodes.map(n=>n.marker));
      if(retained){
        const node=nodes.find(n=>n.i===retained.i&&!n.locked);
        auto=node?{node,dir:auto.dir}:null;
      }
      if(view.w)place();
    }
    function reset(){
      keys.clear();fingers.clear();auto=null;lead=0;dx=0;player.move=0;
      jumpBuffer=view.mark=0;
      for(const b of pad)b.classList.remove('held');
    }
    function activate(node){
      if(!node||node.locked||blocked())return;
      reset();player.dir=player.x<node.x?1:-1;
      sound('click');
      if(node.exit)options.onExit?.(node.exit);
      else options.onSpot?.(node.i);
    }
    function approach(index){
      const node=view.nodes.find(n=>n.i===index);
      if(!node||node.locked||blocked())return;
      reset();
      // Stand beside the person instead of covering their sprite and weapon.
      const clearance=node.npc?Math.min(151,view.w*.36):node.prop?62:0;
      if(near()===node&&player.y===G&&Math.abs(node.x-player.x)>=clearance){activate(node);return;}
      const dir=player.x<node.x?1:-1;
      auto={node,dir};player.dir=dir;
    }
    function press(action){
      if(blocked())return;
      if(action==='jump'){
        jumpBuffer=.13;
      }else if(action==='act'){
        const node=near()||goal();
        if(node)approach(node.i);
      }else{auto=null;view.mark=0;}
    }
    const binding={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'jump',ArrowUp:'jump',Space:'act',KeyE:'act'};
    on(document,'keydown',e=>{
      const what=binding[e.code];
      if(!what||e.repeat||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||blocked())return;
      if(e.target.closest?.('input,select,textarea,[contenteditable="true"]'))return;
      if(e.code==='Space'&&e.target.closest?.('button,a[href]'))return;
      e.preventDefault();keys.add(e.code);press(what);
    });
    on(document,'keyup',e=>keys.delete(e.code));
    on(window,'blur',reset);
    on(document,'visibilitychange',()=>{last=0;reset();});
    function finger(id,button){
      if(button)fingers.set(id,button);else fingers.delete(id);
      const touched=new Set(fingers.values());
      for(const b of pad)b.classList.toggle('held',touched.has(b));
    }
    on(root,'pointerdown',e=>{
      const b=e.target.closest('[data-walk]');
      if(!b||blocked()||e.button!==0)return;
      e.preventDefault();b.setPointerCapture?.(e.pointerId);
      finger(e.pointerId,b);press(b.dataset.walk);
    });
    on(root,'pointermove',e=>{
      const b=fingers.get(e.pointerId);
      if(!b||!['left','right'].includes(b.dataset.walk))return;
      const next=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-walk]');
      if(next&&next!==b&&root.contains(next)&&['left','right'].includes(next.dataset.walk))finger(e.pointerId,next);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      on(root,type,e=>{if(fingers.has(e.pointerId))finger(e.pointerId,null);});
    }
    on(root,'click',e=>{
      if(blocked())return;
      const label=e.target.closest('[data-pin]'),button=e.target.closest('[data-walk]');
      if(label){approach(Number(label.dataset.pin));return;}
      if(e.target===way&&wayTarget){approach(wayTarget.i);return;}
      if(button&&e.detail===0){press(button.dataset.walk);return;}
      if(e.target!==canvas)return;
      const bounds=canvas.getBoundingClientRect();
      const x=(e.clientX-bounds.left)*view.w/bounds.width+view.cam;
      const y=(e.clientY-bounds.top)*H/bounds.height;
      let node=null,dist=85;
      if(y>G-191&&y<G+33){
        for(const n of view.nodes){
          const d=Math.abs(x-n.x);
          if(d<dist&&!n.locked){node=n;dist=d;}
        }
      }
      if(node){approach(node.i);return;}
      if(y<G*.48)return;
      reset();
      auto={x:clamp(x,margin,length-margin)};
      view.target=auto.x;view.mark=1;
    });
    function dust(count){
      if(reduced)return;
      for(let i=0;i<count;i++){
        view.particles.push({x:player.x,age:0,dx:(Math.random()-.5)*182-player.dir*34,dy:45+68*Math.random()});
      }
    }
    function step(dt){
      const down=what=>{for(const k of keys)if(binding[k]===what)return 1;for(const b of fingers.values())if(b.dataset.walk===what)return 1;return 0;};
      const speed=length/8.6;
      let aim=down('right')-down('left'),destination;
      if(auto){
        const n=auto.node;
        const gap=n?Math.min(view.w*.43,n.npc?201:109):0;
        destination=n?clamp(n.x-auto.dir*gap,margin,length-margin):auto.x;
        aim=Math.sign(destination-player.x);
      }
      dx+=clamp(aim*speed-dx,-dt*speed*12,dt*speed*12);
      const before=player.x;
      let x=clamp(before+dx*dt,margin,length-margin);
      const reached=auto&&(Math.abs(destination-before)<3||(destination-before)*(destination-x)<=0);
      if(reached){x=destination;dx=0;}
      player.x=x;position=portion(x);
      player.move=Math.abs(before-x)>.12?Math.sign(x-before):0;
      if(player.move)player.dir=player.move;
      if(jumpBuffer>0&&player.y===G){
        player.vy=-706;jumpBuffer=0;sound('jump');dust(6);
      }else jumpBuffer=Math.max(0,jumpBuffer-dt);
      if(player.vy||player.y<G){
        player.vy+=2050*dt;player.y+=player.vy*dt;
        if(player.y>=G){player.y=G;player.vy=0;dust(10);landing=.08;}
      }else if(player.move){
        footfall+=dt;
        if(footfall>.16){footfall=0;dust(3);}
      }
      landing=Math.max(0,landing-dt);
      if(reached&&player.y===G&&!landing){
        const node=auto.node;auto=null;view.mark=0;
        if(node)activate(node);
      }
      if(!live)return;
      // Lead a deliberate approach by half the character spacing, with extra
      // room for the smoothing lag. This keeps both people visible on a phone.
      const targetLead=auto?.node?
        auto.dir*Math.min(view.w*.345,(auto.node.npc?99:54)+speed/9):
        player.move*view.w*.075;
      lead+=(targetLead-lead)*(1-Math.exp(-dt*6));
      view.cam+=(camera()-view.cam)*(1-Math.exp(-dt*8.5));
    }
    function tick(stamp){
      if(!live)return;
      const dt=Math.min(.05,last?(stamp-last)/1000:0);last=stamp;
      if(!root.isConnected){destroy();return;}
      if(!document.hidden&&view.w){
        if(!blocked())step(dt);
        else if(keys.size||fingers.size||auto||dx||jumpBuffer)reset();
        if(!live)return;
        view.t+=dt;
        for(const p of view.particles)p.age+=dt;
        if(view.particles.length)view.particles=view.particles.filter(p=>p.age<.24);
        if(!paused)place();
        draw(view);
      }
      frame=requestAnimationFrame(tick);
    }
    const observer=new ResizeObserver(resize);
    function destroy(){
      live=false;listeners.abort();observer.disconnect();cancelAnimationFrame(frame);root.remove();
      if(session?.destroy===destroy)session=null;
    }
    function setPaused(value){
      view.paused=paused=!!value;reset();last=0;
      root.classList.toggle('is-paused',paused);
      pins.inert=paused;
    }
    session={destroy,update,approach,setPaused,position:()=>position};
    update(options.spots||[]);resize();observer.observe(root);frame=requestAnimationFrame(tick);
  }
  function stop(){session?.destroy();session=null;}
  return {mount,stop,update:(...args)=>session?.update(...args),setPaused:p=>session?.setPaused(p),
    approach:i=>session?.approach(i),position:()=>session?.position()};
})();
