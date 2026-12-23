'use strict';
// Shared battle/film effects. Drawn from world positions and effect ages, with no separate clock.
function makeMagic({poly,box,line,circle,shine,glow,ink,gold,white}) {
  const pi=Math.PI, tau=pi*2, aqua='#88ffff', pink='#ff77c3';
  const turn=(c,n,fn)=>{c.save();for(let i=0;i<n;i++){fn(i);c.rotate(tau/n);}c.restore();};
  const gradient=(c,y1,y2,colors)=>{
    const g=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  };
  function note(c,x,y,scale,angle,color){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    poly(c,[-12,5,-5,1,2,1,2,-23,9,-23,19,-15,16,-7,9,-12,9,8,4,15,-9,15,-13,11],color,'#600954',3);
    box(c,-6,5,8,4,white);box(c,4,-19,3,14,white);c.restore();
  }
  function lyre(c,col,trim){
    for(let x=-15;x<=15;x+=6)line(c,[x,-29,x*.75,20],x%2?white:gold,2.5);
    for(const d of [1,-1]){
      c.save();c.scale(d,1);
      const arm=[0,22,11,20,20,12,21,-6,17,-26,26,-35,36,-33,37,-25,31,-22];
      line(c,arm,ink,14);line(c,arm,trim,8);line(c,arm,'#ffefa6',3);
      poly(c,[16,22,20,-4,33,-8,26,16],col,ink,3);c.restore();
    }
    line(c,[-21,-27,21,-27],ink,10);line(c,[-21,-27,21,-27],trim,5);
    for(const y of [-27,22]){
      poly(c,[0,y-12,10,y,0,y+13,-10,y],col,ink,3);box(c,-4,y-4,6,5,white);
    }
  }
  function crystal(c,x,bottom,w,h,angle,col=aqua){
    c.save();c.translate(x,bottom);c.rotate(angle);
    const g=gradient(c,-h,0,['#fff',col,'#3689fa','#3434af']);
    poly(c,[-w*.62,0,-w,-h*.61,0,-h,w,-h*.68,w*.6,0],g,'#dfffff',2);
    poly(c,[0,-h,w,-h*.68,w*.6,0,0,-h*.6],'#3430b989',null);
    poly(c,[-w,-h*.61,0,-h,-w*.38,-h*.56,0,-h*.12],'#efffff',null);
    line(c,[-w,-h*.61,-w*.13,-h*.46,w,-h*.68],aqua,2);
    c.restore();
  }
  function flame(c,x,y,r,phase=0){
    c.save();c.translate(x,y);c.scale(r/32,r/32);
    const sway=4*Math.sin(phase);
    glow(c,0,-27,61,'#ff7519d6');
    poly(c,[-26,-3,-33,-24,-22,-51,-18,-28,-8,-46,-13,-60,8+sway,-84,7,-51,17,-30,24,-52,32,-17,24,-2,10,8,-12,9],
      gradient(c,-73,10,['#ff4910','#ff6313','#ffe443']),'#f54720',2);
    poly(c,[-18,0,-21,-28,-10,-15,4+sway,-50,9,-26,17,-11,12,2,0,6],'#fffdaa',null);
    poly(c,[-9,1,2,-24,9,-2,0,5],'white',null);c.restore();
  }
  function arms(c,h,col,trim,variant){
    if(h.id==='A'){
      box(c,-6,-50,12,78,ink);box(c,-3,-52,6,77,trim);
      for(const y of [-22,-12,-2,8,18])box(c,-5,y,10,4,'#924025');
      for(const d of [-1,1]){c.save();c.scale(d,1);
        poly(c,[0,-26,18,-39,23,-62,11,-51,0,-46,-5,-32],trim,ink,3);c.restore();}
      flame(c,0,-41,20);
      poly(c,[0,-48,12,-37,0,-21,-12,-37],col,ink,3);
      shine(c,0,-38,5,white);
    }else if(h.id==='F'){
      glow(c,0,-27,55,'#87fbffd0');
      c.save();c.rotate(-.48);crystal(c,-7,17,11,47,-.54,col);crystal(c,10,17,11,48,.46,col);
      crystal(c,0,11,15,80,0,col);
      line(c,[-22,14,0,27,22,14],ink,7);line(c,[-22,14,0,27,22,14],trim,4);shine(c,0,-37,6,white);c.restore();
    }else if(h.id==='R'){
      box(c,-5,-65,10,103,ink);box(c,-2,-65,5,103,trim);
      poly(c,[-18,-56,0,-111,18,-56,5,-65,0,-51,-5,-65],col,ink,3);
      poly(c,[0,-105,0,-60,-10,-67],white,null);
      line(c,[0,-51,-23,-32,-33,-8,-47,-10],'#042e34',10);line(c,[0,-51,-23,-32,-33,-8,-47,-10],'#17cb84',5);
      for(const y of [25,-52])poly(c,[-8,y,0,y-11,8,y,0,y+10],trim,ink,3);
      box(c,-4,-56,8,8,'#00bc7a');
    }else if(h.id==='S'){
      c.translate(6,-20);c.rotate(-.65);lyre(c,col,trim);note(c,29,-51,.55,.2,col);
    }
    if(variant){
      c.save();c.translate(0,h.id==='S'?-1:-17);turn(c,variant,i=>shine(c,28,7,4,col));c.restore();
    }
  }
  function dragon(c,time,scale=1){
    c.save();c.scale(scale,scale);const spine=[];
    for(let j=0;j<35;j++)spine.push(-j*9,-11+Math.sin(j*.27-time*14)*(17+j*.85));
    line(c,spine,'#f9991f',42);line(c,spine,'#fff789',34);line(c,spine,'#ffb827',24);line(c,spine,'#fff59e',7);
    for(let j=1;j<34;j+=2){
      const y=spine[2*j+1],x=-j*9;
      poly(c,[x+6,y-16,x-24,y-42,x-16,y-10],'#ffff9a','#fd9e20',2);
      line(c,[x,y-10,x+6,y,x-5,y+12],'#be5e16',3);
    }
    glow(c,1,-4,133,'#ffc400ca');
    poly(c,[-52,-30,-105,-62,-59,-53,-91,-81,-19,-52,-6,-66,16,-27,55,-17,65,-3,49,9,26,5,1,13,35,32,52,24,46,44,9,51,-41,32,-82,38,-58,9,-95,-1],gradient(c,-70,46,['#ffffaf','#fec632','#ed740d','#ffec7b']),'#fff697',4);
    poly(c,[-35,1,34,4,0,14,37,32,-9,31],'#a33723',null);
    poly(c,[13,6,29,4,23,19,19,11,10,16],white,null);
    poly(c,[-53,-36,14,-20,-9,-2,-33,-9],'#3b1f04',null);
    poly(c,[-35,-25,4,-18,-14,-11],'#70ffff',null);shine(c,-13,-17,7,aqua);
    line(c,[40,-8,68,-27,78,-16,75,-9],white,3);line(c,[34,-1,63,28,59,54,36,66,4,62],'#ffda6b',3);
    c.restore();
  }
  function chain(c,x0,y0,x1,y1){
    c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0));const len=Math.hypot(x1-x0,y1-y0);
    for(let x=0;x<len;x+=18){box(c,x,-6,22,12,ink);box(c,x+1,-4,20,8,gold);box(c,x+5,-2,11,4,ink);}
    c.restore();
  }
  function missile(c,s){
    const t=s.age;
    switch(s.type){
      case 'ember':c.rotate(-pi/2);flame(c,0,-15,23,t*25);break;
      case 'icicle':crystal(c,-36,0,14,66,pi/2);shine(c,12,-5,9,'white');break;
      case 'dragon':dragon(c,t);break;
      case 'lance':poly(c,[-130,0,-24,-13,54,0,-24,13],gold,white,3);break;
      case 'hook':
        chain(c,(s.owner.x-s.x)*s.dir,s.owner.y-42-s.y,-13,0);
        poly(c,[-27,-16,32,0,-12,25,-5,6,-22,3],gold,ink,3);line(c,[-22,-11,25,0,-3,16],white,3);break;
      case 'note':note(c,0,0,1.32,.2+Math.sin(t*16)*.2,pink);break;
      case 'echo':
        for(let i=0;i<3;i++){c.beginPath();c.arc(-10-i*24,0,40-i*6,-1.18,1.18);c.lineWidth=8-i;c.strokeStyle=i?pink:white;c.stroke();}
        break;
    }
  }
  function frost(c,size,a){
    c.save();c.rotate(a);c.scale(size/50,size/50);
    turn(c,6,()=>{line(c,[0,0,0,-53],white,4);line(c,[-11,-40,0,-29,11,-40],aqua,4);box(c,-3,-53,6,6,white);});c.restore();
  }
  function aura(c,a,t){
    if(a.burn)for(let j=-1;j<=1;j++)flame(c,j*32+5,41,9+Math.sin(t*15+j*1.5)*3,t*26+j);
    if(a.ice){
      c.save();c.globalAlpha=.75;
      for(let i=-1;i<=1;i++)crystal(c,i*29,47,23,i?90:115,i*.23);
      c.restore();frost(c,26,0);
    }else if(a.chill)frost(c,14,t*2);
    if(a.mirror){
      glow(c,0,0,88,'#30bfffff');
      c.save();c.rotate(t*.8);
      turn(c,6,()=>{line(c,[-33,-57,33,-57],aqua,5);shine(c,-33,-57,9,white);});
      c.restore();
    }
    for(let n=0;n<a.notes;n++)note(c,-32+n*24,-58,.5,.3,pink);
  }
  function windup(c,z,p){
    const t=z.age;
    if(z.type==='sun'){
      const y=-338+207*p**4;
      glow(c,0,y,170,'#ff7d13d1');
      c.save();c.translate(0,y);c.rotate(t*2.6);
      turn(c,15,i=>{poly(c,[-15,-62,-7,-93-14*Math.cos(i*2.7+t*25),9,-65],gold,null);});
      circle(c,0,0,75,'#ffe530');circle(c,0,0,69,'#ff751f');circle(c,-6,7,57,'#ffad19');
      circle(c,-9,12,43,'#ffffbb');shine(c,-33,16,23,white);c.restore();
    }
    if(z.type==='flake'||z.type==='glacier'){glow(c,0,-80,114,'#35f2ffcc');frost(c,34+p*43,t*2);}
    if(z.type==='harp'){
      c.save();c.translate(0,-216+15*Math.sin(9*t));glow(c,0,0,110,'#f758cba1');c.scale(1.65,1.65);lyre(c,pink,gold);c.restore();
      for(let j=0;j<9;j++){const a=t*4+j*tau/9;note(c,130*Math.cos(a),-73+Math.sin(a)*51,1,a*.16,pink);}
    }
    if(z.type==='phoenix')for(let j=-1;j<=1;j++)flame(c,j*47,0,14*p+3,t*27+j);
  }
  function effect(c,e,p){
    const k=e.type,r=e.radius,burst=Math.sin(pi*Math.pow(p,.55));
    if(k==='chain'){chain(c,0,0,e.target.x-e.x,e.target.y-42-e.y);return;}
    if(k==='blossom'){
      glow(c,0,0,110,'#ff459d9c');c.rotate(1.35*p);
      turn(c,10,i=>{const y=-(i%2?82:52)*Math.sqrt(p);poly(c,[0,y+11,11,y-1,5,y-18,0,y-14,-6,y-18,-11,y-1],i%2?pink:'#ffe7f6',null);});return;
    }
    if(k==='glacier'||k==='flake'){
      glow(c,0,-30,r+50,'#20deffbe');
      if(k==='glacier'){
        for(let j=-5;j<=5;j++)crystal(c,j*29,4,29,(172+52*Math.cos(j*4)-9*Math.abs(j))*burst,j*.072);
      }else frost(c,94*burst,p*1.8);
      for(let j=0;j<15;j++){
        const a=pi*j/15;shine(c,Math.cos(a)*r*p,-Math.sin(a)*r*p-15,5,aqua);
      }return;
    }
    if(k==='rise'){
      c.scale(e.dir,1);c.translate(0,-230*p);c.rotate(-1.31);dragon(c,p,.78);return;
    }
    if(k==='harp'){
      glow(c,0,-60,r+20,'#ed48ccc7');
      for(let i=0;i<5;i++){
        const wave=[];
        for(let x=-r;x<=r;x+=6)wave.push(x,-65+42*Math.cos(x*.02+6*p)+i*9-130*p);
        line(c,wave,i%2?white:pink,3);
      }
      for(let n=0;n<10;n++)note(c,Math.sin(n*2.3)*r,-(n%4*32+90)*p,.88,-.2+p,pink);
      return;
    }
    if(k==='sun'||k==='phoenix'||k==='wings'){
      glow(c,0,-50,240,'#ff7522ef');
      for(let i=-6;i<=6;i++){
        const h=burst*(k==='sun'?88:54)*(1-Math.abs(i)*.052+.25*Math.cos(i*2));
        flame(c,i*r*.137,0,h,p*14+i);
      }
      if(k!=='sun')for(let d of [-1,1]){
        c.save();c.scale(d,1);c.translate(0,-70-117*p);
        for(let j=0;j<6;j++)poly(c,[0,15,60,-12+j*11,135-j*6,-94+j*25,45,28+j*6],j%2?gold:'#fff396','#ff8c18',2);
        c.restore();
      }
      return;
    }
  }
  return {arms,missile,aura,windup,effect};
}
