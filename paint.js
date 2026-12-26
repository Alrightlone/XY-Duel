'use strict';
const Art = (() => {
  const {W,H,GROUND:G,clamp}=Battle, PI=Math.PI, tau=PI*2;
  const ink='#071127', gold='#ffbd39', white='#fff9db';
  function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
  function circle(c,x,y,r,color,sx=1,sy=1){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r*sx,r*sy,0,0,tau);c.fill();
  }
  function line(c,points,color,width=3,close=false,fill=false){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(close)c.closePath();
    if(fill){c.fillStyle=color;c.fill();}
    else{c.lineWidth=width;c.strokeStyle=color;c.stroke();}
  }
  function poly(c,points,color,border=ink,width=3){
    line(c,points,color,0,true,true);if(border)line(c,points,border,width,true);
  }
  function glow(c,x,y,r,color,sy=1){
    c.save();c.translate(x,y);c.scale(1,sy);
    const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(c,-r,-r,r*2,r*2,g);c.restore();
  }
  function shine(c,x,y,size,color){
    box(c,x-1.5,y-size,3,2*size,color);box(c,x-size,y-1.5,size*2,3,color);
    box(c,x-3,y-3,6,6,'white');
  }
  function txt(c,text,x,y,size,color='#fff',font='Fusion',outline=4,align='center'){
    c.save();c.font=size+'px '+font+',monospace';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
    if(outline){c.lineWidth=outline;c.strokeStyle='#070d20';c.strokeText(text,x,y+1);}
    c.fillStyle=color;c.fillText(text,x,y);c.restore();
  }
  const magic=makeMagic({poly,box,line,circle,shine,glow,ink,gold,white});
  const extra=typeof makeExtra==='function'&&makeExtra({poly,box,line,circle,shine,glow,ink,gold,white});
  const glyph={
    L:['1111000000000','1111000000000','1111000000000','1111000000000','1111000000000','1111000000000','1111000000000','1111000000000','1111000000000','1111111111111','1111111111111','1111111111111'],
    N:['1111000000111','1111100000111','1111110000111','1111111000111','1110111100111','1110011110111','1110001111111','1110000111111','1110000011111','1110000001111','1110000000111','1110000000111'],
    G:['0011111111100','0111111111110','1111111111111','1111000000111','1111000000000','1111001111111','1111001111111','1111000001111','1111000001111','1111111111111','0111111111111','0011111111111'],
    W:['1110000000111','1110000000111','1110000000111','1110000000111','1110001000111','1110011100111','1110011100111','1110111110111','1111111111111','1111110111111','0111100011110','0111000001110'],
    E:['1111111111111','1111111111111','1111111111111','1111000000000','1111000000000','1111111111100','1111111111100','1111000000000','1111000000000','1111111111111','1111111111111','1111111111111'],
    J:['0011111111111','0011111111111','0011111111111','0000000111100','0000000111100','0000000111100','0000000111100','1110000111100','1111000111100','1111111111100','0111111111000','0011111110000'],
    O:['0011111111100','0111111111110','1111111111111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111111111111','0111111111110','0011111111100'],
    Q:['0011111111100','0111111111110','1111111111111','1111000001111','1111000001111','1111000001111','1111000001111','1111001101111','1111000111111','1111111111110','0111111111110','0011111100111'],
    U:['1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111','1111111111111','0111111111110','0011111111100'],
    I:['1111111111111','1111111111111','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','1111111111111','1111111111111'],
    C:['0011111111100','0111111111110','1111111111111','1111000001111','1111000000000','1111000000000','1111000000000','1111000000000','1111000001111','1111111111111','0111111111110','0011111111100'],
    M:['1111000001111','1111100011111','1111100011111','1111110111111','1111111111111','1110111110111','1110011100111','1110001000111','1110000000111','1110000000111','1110000000111','1110000000111'],
    P:['1111111111100','1111111111110','1111111111111','1111000001111','1111000001111','1111111111111','1111111111110','1111111111100','1111000000000','1111000000000','1111000000000','1111000000000'],
    K:['1111000001111','1111000011110','1111000111100','1111001111000','1111011110000','1111111100000','1111111100000','1111011110000','1111001111000','1111000111100','1111000011110','1111000001111'],
    B:['1111111111100','1111111111110','1111000001111','1111000001111','1111100011110','1111111111100','1111111111110','1111000001111','1111000001111','1111000001111','1111111111110','1111111111100'],
    D:['1111111111000','1111111111100','1111111111110','1111000011111','1111000001111','1111000001111','1111000001111','1111000001111','1111000011111','1111111111110','1111111111100','1111111111000'],
    H:['1111000001111','1111000001111','1111000001111','1111000001111','1111111111111','1111111111111','1111111111111','1111000001111','1111000001111','1111000001111','1111000001111','1111000001111'],
    Z:['1111111111111','1111111111111','1111111111111','0000000111110','0000001111100','0000011111000','0001111100000','0011111000000','0111110000000','1111111111111','1111111111111','1111111111111'],
    A:['0000111110000','0001111111000','0011110111100','0011100011100','0111100011110','0111000001110','0111111111110','1111111111111','1111111111111','1111000001111','1111000001111','1111000001111'],
    F:['1111111111111','1111111111111','1111111111111','1111000000000','1111000000000','1111111111100','1111111111100','1111111111100','1111000000000','1111000000000','1111000000000','1111000000000'],
    R:['1111111111100','1111111111110','1111111111111','1111000001111','1111000001111','1111111111110','1111111111100','1111111111000','1111001111100','1111000111100','1111000011110','1111000001111'],
    S:['0011111111110','0111111111111','1111111111111','1111000000000','1111100000000','0111111111100','0011111111110','0000000011111','0000000001111','1111111111111','1111111111110','0111111111100'],
    X:['1111000001111','1111100011111','0111100011110','0011110111100','0001111111000','0000111110000','0000111110000','0001111111000','0011110111100','0111100011110','1111100011111','1111000001111'],
    Y:['1111000001111','1111000001111','0111100011110','0111100011110','0011110111100','0001111111000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000'],
    V:['1111000001111','1111000001111','1111000001111','0111000001110','0111100011110','0111100011110','0011100011100','0011110111100','0001110111000','0001111111000','0000111110000','0000111110000'],
    T:['1111111111111','1111111111111','1111111111111','1111111111111','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000','0000111110000']
  };
  const caches={};
  const silhouettes=new WeakMap();
  const behindActor=e=>e.type==='trail'||e.type==='rewind'||e.type==='repel';
  function letter(h){
    if(caches[h.id])return caches[h.id];
    const sheet=document.createElement('canvas');sheet.width=102;sheet.height=102;
    const c=sheet.getContext('2d'),grid=glyph[h.id];
    const on=(x,y)=>grid[y]?.[x]==='1';
    const each=fn=>grid.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')fn(12+x*6,10+y*6,x,y);}));
    each((x,y)=>box(c,x-5,y-5,16,23,'#050b21'));
    each((x,y)=>box(c,x-2,y-2,10,15,h.dark));
    const g=c.createLinearGradient(0,10,0,82);
    g.addColorStop(0,h.light);g.addColorStop(.28,h.tint);g.addColorStop(.6,h.tint);g.addColorStop(1,h.dark);
    each((x,y,i,j)=>{
      box(c,x,y,6,6,g);
      if(!on(i,j-1))box(c,x,y,6,3,h.light);
      if(!on(i-1,j))box(c,x,y,2,6,h.light);
      if(!on(i+1,j))box(c,x+4,y,2,6,h.dark);
      if(!on(i,j+1))box(c,x,y+3,6,3,h.dark);
    });
    each((x,y,i,j)=>{if(!on(i,j-1)&&!on(i-1,j))box(c,x,y,5,5,'white');});
    caches[h.id]=sheet;return sheet;
  }
  // All weapons are drawn in local coordinates about the hand. The same art is used in the armory.
  function sword(c,color,trim=gold){
    const g=c.createLinearGradient(-9,0,9,0);g.addColorStop(0,color);g.addColorStop(.45,'#cefaff');g.addColorStop(.5,'white');g.addColorStop(.51,'#599ace');g.addColorStop(1,color);
    poly(c,[-5,15,-5,-13,-9,-19,-9,-71,-5,-76,-5,-80,0,-91,5,-80,5,-76,9,-71,9,-19,5,-13,5,15],g,ink,4);
    line(c,[-6,-22,-6,-67,0,-85],white,3);
    line(c,[1,-15,1,-68],color,3);box(c,-6,-7,12,27,ink);box(c,-3,-7,6,24,'#864631');
    for(let y=-6;y<17;y+=7)box(c,-3,y,6,3,trim);
    poly(c,[-22,-19,-14,-12,-6,-12,0,-20,6,-12,14,-12,22,-19,22,-9,14,-4,-14,-4,-22,-9],trim,ink,3);
    line(c,[-19,-14,-13,-9,-6,-9],white,3);
    poly(c,[0,-15,6,-9,0,-3,-6,-9],color,ink,2);
    poly(c,[-6,15,6,15,6,21,0,26,-6,21],trim,ink,3);
  }
  function bow(c,color,trim=gold,draw=0){
    const pts=[-10,-54,0,-42,13,-35,14,-28,26,-14,26,14,14,28,13,35,0,42,-10,54];
    line(c,[-8,-51,-15-draw,0,-8,51],ink,4);line(c,[-8,-51,-15-draw,0,-8,51],'#ffe7cd',2);
    line(c,pts,ink,13);line(c,pts,trim,7);line(c,pts,'#ffe574',3);
    for(const dir of [1,-1]){
      c.save();c.scale(1,dir);poly(c,[-15,56,-12,42,1,37,-4,52],color,ink,3);
      poly(c,[18,12,31,6,26,24,14,27],color,ink,3);box(c,19,17,6,4,white);c.restore();
    }
    line(c,[32,0,-27-draw,0],ink,8);line(c,[39,0,-32-draw,0],white,3);
    poly(c,[58-draw,0,34-draw,-10,39-draw,0,34-draw,10],color,ink,3);
    box(c,38-draw,-2,10,4,white);
    poly(c,[-23-draw,0,-34-draw,-8,-24-draw,-8,-15-draw,0,-24-draw,8,-34-draw,8],color,ink,2);
  }
  function hammer(c,color,trim=gold){
    box(c,-7,-50,14,76,ink);box(c,-4,-50,8,72,'#996148');
    for(let i=0;i<6;i++)box(c,-5,-40+i*11,10,4,trim);
    poly(c,[-38,-78,38,-78,38,-34,-38,-34],color,ink,5);
    box(c,-36,-74,72,8,'#fffeea');box(c,-36,-47,72,10,'#543e93');
    for(const x of [-40,27]){box(c,x-3,-81,18,50,ink);box(c,x,-78,12,44,trim);box(c,x,-75,6,32,white);}
    poly(c,[0,-80,20,-56,0,-33,-20,-56],trim,ink,4);
    poly(c,[0,-70,11,-56,0,-42,-11,-56],color,ink,3);box(c,-3,-62,6,6,'white');
  }
  function weapon(c,h,w,angle=0,pull=0){
    c.save();c.rotate(angle);c.lineJoin='miter';c.miterLimit=3;
    const color=w.color||h.tint,trim=w===XY.gear[2]?'#fff9a3':gold;
    if(h.index>=8){extra.arms(c,h,color,trim,XY.gear.indexOf(w));c.restore();return;}
    if(h.index>=4){
      magic.arms(c,h,color,trim,XY.gear.indexOf(w));c.restore();return;
    }
    if(h.id==='X'){
      sword(c,color,trim);
      if(w===XY.gear[1]){
        for(const d of [-1,1])poly(c,[d*4,-14,d*15,-39,d*15,-23,d*9,-13],'#eaffff','#256487',2);
        line(c,[0,-74,0,-22],'#63caef',3);
      }
      if(w===XY.gear[2]){
        poly(c,[-11,-14,-12,-56,0,-73,12,-56,11,-14,0,-9],gold,ink,3);
        for(let i=0;i<3;i++)line(c,[-8,-31-i*11,0,-40-i*11,8,-31-i*11],'#fff6aa',4);
      }
      if(w===XY.gear[3]){
        poly(c,[-10,-16,-15,-35,-11,-42,-14,-51,0,-95,14,-51,11,-42,15,-35,10,-16,0,-10],'#47356d',color,3);
        line(c,[0,-77,0,-50,-5,-42,3,-34,0,-21],color,3);
      }
    }
    if(h.id==='Y')bow(c,color,w.color||trim,pull);
    if(h.id==='T')hammer(c,color,w.color||trim);
    if(w!==XY.gear[0]&&h.id!=='X'){
      for(const d of [-1,1]){
        c.save();
        if(h.id==='Y')c.translate(13,28*d);
        if(h.id==='T')c.translate(34*d,-62);
        if(h.id==='V')c.translate(23*d,-36);
        poly(c,[0,8,9,0,0,-13,-9,0],color,ink,2);box(c,-2,-4,4,6,white);c.restore();
      }
    }
    if(h.id==='V'){
      for(let i=-1;i<=1;i+=2){c.save();c.translate(-11*i,4);c.rotate(i*.57);c.scale(.64,.67);sword(c,color,trim);c.restore();}
    }
    c.restore();
  }
  function drawItem(el,id,w){
    const c=el.getContext('2d'),h=XY.byId[id];c.clearRect(0,0,el.width,el.height);c.save();
    c.scale(el.width/174,el.height/150);glow(c,87,75,73,(w.color||h.tint)+'58');
    c.translate(h.id==='Y'?84:66,h.id==='Y'?76:99);c.scale(1.15,1.15);
    weapon(c,h,w,h.id==='Y'?-.72:.72);
    shine(c,42,-58,6,'#fff');shine(c,-36,-25,4,w.color||h.tint);c.restore();
  }
  function tag(c,x,y,label,color){
    const size=label==='CPU'?15:16;
    txt(c,label,x,y,size,color,'Press',6);
    line(c,[x-10,y+15,x+10,y+15,x,y+25],ink,6,true);
    poly(c,[x-9,y+15,x+9,y+15,x,y+24],color,null);
  }
  function actor(c,a,t,mode,classic,dead,human){
    const {h,x,y,dir}=a,step=Math.sin(t*18),bob=Math.round(a.move?Math.abs(step)*5:Math.sin(3*t+a.side)*2.6),air=G-y;
    const base=y-45+bob,alpha=a.safe>0?.65:1;
    c.save();
    if(!classic){
      glow(c,x,G-2,93,h.tint+'ac',.18);circle(c,x,G,Math.max(28,61-air*.18),'#04112dcc',1,.16);
      c.save();c.globalAlpha=.68;c.strokeStyle=h.tint;c.lineWidth=2;c.beginPath();c.ellipse(x,G-1,62,9,0,0,tau);c.stroke();c.restore();
    }
    if(human){
      glow(c,x,base-10,95,h.tint+'38');
      Humans.draw(c,a,t,dead,weapon);
    }
    c.globalAlpha=alpha;c.translate(Math.round(x),Math.round(base));
    if(dead&&!human){c.rotate(1.57*dir);c.scale(.9,.8);c.globalAlpha=.58;}
    if(classic){
      txt(c,h.id,0,2,74,h.tint,'Press',0);
      const rows=XY.glyphs(h.id,XY.gear.indexOf(a.w));
      c.save();c.scale(dir,1);
      rows.forEach((row,j)=>txt(c,row,42+a.anim*60,(j-1)*21,20,a.w.color||h.tint,'monospace',0,'left'));
      c.restore();
      if(a.guard||a.shield)txt(c,'[     ]',0,0,36,'#fff','monospace',0);
    }else if(human){
      if(!dead&&(a.guard||a.shield>0)){
        c.save();c.translate(0,-13);c.scale(1,1.14);
        glow(c,0,0,85,h.tint+'66');
        circle(c,0,0,64,'#80c8ff24');
        for(const [col,width] of [[h.tint,8],['#faffff',3]]){
          c.strokeStyle=col;c.lineWidth=width;c.beginPath();
          c.arc(0,0,65,(dir===1?0:PI)-1.24,(dir===1?0:PI)+1.24);c.stroke();
        }
        c.restore();
      }
    }else{
      if(a.guard||a.shield>0){
        glow(c,0,0,80,h.tint+'88');
        c.save();c.globalAlpha=.38+.22*Math.sin(t*9);circle(c,0,0,62,'#80c8ff45');
        c.strokeStyle='white';c.lineWidth=4;c.beginPath();c.arc(0,0,62,0,tau);c.stroke();c.restore();
      }
      if(!dead){
        glow(c,0,0,99,h.tint+'4a');
        // Paired fluttering streamers behind the original letter.
        c.save();c.scale(dir,1);
        for(let i=0;i<2;i++){
          const p=Math.sin(t*5+i*2)*6,r=i*10+7;
          poly(c,[-14,-20+r,-48,-20+r+p,-64,-30+r+p,-83-17*i,-26+r+p,-103+11*i,-33+r+p,-83+14*i,-15+r+p,-63,-16+r+p,-45,-7+r,-10,-11+r],i?h.dark:h.tint,ink,3);
        }
        c.restore();
      }
      c.save();
      if(a.guard)c.transform(1,0,-dir*.11,.84,0,8);
      else if(a.move)c.transform(1,0,-a.move*.12,1+step*.025,0,0);
      if(a.anim>0)c.rotate(Math.sin(a.anim*11)*dir*.09);
      if(a.flash>0)c.filter='brightness(2.7)';
      c.drawImage(letter(h),-51,-49);c.restore();
      c.save();c.scale(dir,1);const swing=a.anim>0?Math.sin(a.anim*10.8):0;
      if(h.id==='Y'){
        c.translate(55-swing*6,0);weapon(c,h,a.w,a.guard?-.25:0,swing*14);
      }else{
        c.translate(43+swing*8,19);weapon(c,h,a.w,a.guard?-.25:a.dash?1.54:.69+.045*Math.sin(t*3)+swing*1.48);
      }
      c.restore();
      if(!a.anim&&Math.cos(t*3)>.89)shine(c,dir*(h.id==='Y'?74:94),h.id==='Y'?-25:-39,Math.round((Math.cos(t*3)-.88)*88),white);
    }
    if(extra&&!dead)extra.aura(c,a,t);
    if(!classic)magic.aura(c,a,t);
    else if(a.mirror||a.burn||a.ice||a.chill||a.notes)txt(c,a.mirror?'REFLECT':a.burn?'FIRE':a.ice?'FROZEN':a.chill?'SLOW':'+'.repeat(a.notes),0,51,12,h.tint,'Press',0);
    c.restore();
    if(!dead){
      tag(c,x,human?y-163:base-89,a.side?(mode===2?'BOT':mode===1?'2P':'CPU'):'1P',a.side?'#ff827a':'#66eeff');
      if(a.combo>=2&&a.comboTime>0)txt(c,a.combo+' HIT',clamp(x,105,W-105),Math.max(104,human?y-203:base-132),17,'#ffe05e','Press',5);
    }
  }
  function vs(c,t){
    const paths=[[0,0,17,0,25,38,36,0,54,0,31,59,15,59],[104,0,101,14,72,14,68,18,69,23,94,25,100,32,97,47,85,59,45,59,49,45,77,45,81,40,80,36,55,34,50,27,55,11,67,0]];
    c.save();c.translate(640,355);c.transform(1.19,0,-.24,1.08,-55,-34);c.lineJoin='bevel';
    glow(c,54,30,122,'#10204985',.74);
    for(const side of [-1,1]){
      c.save();c.translate(52,30);c.scale(side,1);
      for(const [x,y,w] of [[65,-11,37],[69,0,75],[60,10,50]]){
        poly(c,[x,y,x+w,y-2,x,y+4],gold,ink,1);
      }
      c.restore();
    }
    const g=c.createLinearGradient(0,0,0,60);g.addColorStop(0,'#fffed0');g.addColorStop(.36,'#ffdf60');g.addColorStop(.52,'#ffc934');g.addColorStop(.53,'#ff9922');g.addColorStop(1,'#ff7927');
    for(const path of paths){c.save();c.translate(0,5);line(c,path,'#060c20',12,true);c.restore();line(c,path,ink,10,true);}
    for(const path of paths){poly(c,path,g,'#ffe7a2',2);}
    shine(c,102,1,Math.round(6+3*Math.sin(t*3)),white);c.restore();
  }
  function missile(c,s,classic){
    const color=s.owner.h.tint,k=s.type;
    c.save();c.translate(s.x,s.y);c.scale(s.dir,1);c.rotate(Math.atan2(s.vy,Math.abs(s.vx)));
    if(s.extra)extra.missile(c,s);
    else if(classic)txt(c,k==='arc'||k==='wave'?')))':'--->',0,0,33,color,'monospace',0);
    else{
      glow(c,0,0,s.radius+48,color+'be');
      for(let i=0;i<5;i++)box(c,-32-(i*41+Math.floor(s.age*370))%100,(i*23)%35-17,i*6+11,3,color);
      if(['ember','icicle','note','echo','dragon','hook','lance'].includes(k))magic.missile(c,s);
      else if(k==='arc'||k==='wave'){
        const r=k==='arc'?49:89;
        c.scale(r/60,r/60);
        poly(c,[-41,-65,0,-42,18,-15,18,15,0,42,-41,65,-22,35,-10,9,-10,-9,-22,-35],color,null);
        line(c,[-30,-58,0,-39,14,-10,14,10,0,39,-30,58],'#fff',6);
        line(c,[-30,-32,-18,0,-30,32],color,3);
      }else if(k==='star'){
        c.rotate(s.age*17);for(let i=0;i<4;i++){c.rotate(PI*.5);poly(c,[0,0,-10,-11,0,-32,6,-8],white,color,4);}
      }else if(k==='quake'){
        poly(c,[-63,31,-32,-32,-16,-4,-3,-59,23,30],color,'#fff',4);
      }else{
        if(k==='fire')glow(c,-14,0,87,'#ff7500cc',.38);
        poly(c,[-65,0,-4,-5,-10,-12,21,0,-10,12,-4,5],white,k==='fire'?'#ffbd34':color,3);
      }
    }
    c.restore();
  }
  function warning(c,z,classic){
    const {type,x,radius:r,start,age}=z,p=clamp(age/start,0,1);
    c.save();c.translate(x,G);
    if(z.extra){extra.windup(c,z,p);c.restore();return;}
    if(classic)txt(c,'!'.repeat(Math.round(r/5)),0,8,18,'#ff5555','monospace',0);
    else{
      circle(c,0,0,r,'#fc45474a',1,.16);
      c.strokeStyle='#ff6868';c.lineWidth=4;c.beginPath();c.ellipse(0,0,r,.16*r,0,0,tau);c.stroke();
      circle(c,0,0,r*p,'#ffc56769',1,.16);
      magic.windup(c,z,p);
      if(age<start&&type==='sword'){
        c.save();c.translate(0,-345+p*72);c.scale(2.1,2.1);c.rotate(PI);
        glow(c,0,-35,88,'#fff43dbb');sword(c,'#ffd654',gold);c.restore();
      }
      if(type==='hammer'){
        c.save();c.translate(0,-160);c.rotate((p-.4)*1.35);c.scale(2.4,2.4);hammer(c,'#9c60ff');c.restore();
      }
      if(type==='rain'||type==='bolt'){
        for(let i=-3;i<=3;i++)box(c,i*r*.27,-310+((age*640+i*841+1000)%160),4,55,type==='bolt'?'#ecbeff':'#ffaa55');
      }
    }
    c.restore();
  }
  function effect(c,e,classic,cast){
    const p=e.age/e.duration,k=e.type,f=1-p;
    c.save();c.translate(e.x,e.y);c.globalAlpha=clamp(f*2,0,1);
    if(e.extra){extra.effect(c,e,p);c.restore();return;}
    if(k==='text'||k==='call'){
      if(cast)c.translate(0,-35);
      txt(c,e.text,0,-p*52,k==='call'?32:25,e.color,'Fusion',5);
    }else if(k==='trail'){
      c.globalAlpha=f*.42;
      if(cast){
        // Snapshot each pose once. A mirror match can have two identical heroes
        // dashing past each other at the same time, in opposite directions.
        let stamp=silhouettes.get(e);
        if(!stamp){
          const a=cast.f[e.side]||cast.f.find(f=>f.h===e.h);
          stamp=document.createElement('canvas');stamp.width=368;stamp.height=300;
          const ctx=stamp.getContext('2d');ctx.translate(176,224-e.y);
          Humans.draw(ctx,{...a,...e,x:0,flash:0,safe:0},cast.time-e.age,false,weapon);
          silhouettes.set(e,stamp);
        }
        c.drawImage(stamp,-176,-224);
      }else if(!classic)c.drawImage(letter(e.h),-51,-90);
      else txt(c,e.h.id,0,-42,46,e.h.tint,'Press');
    }else if(k==='dust'||k==='spark'){
      const dust=k==='dust',size=e.size||1;
      for(let i=0;i<(dust?6:14);i++){
        const r=(.1+Math.sqrt(p))*(i%5*9+23)*size,a=i*2.4;
        box(c,Math.cos(a)*r,dust?-Math.abs(Math.sin(a))*r*.35:Math.sin(a)*r,3+f*6,f*6,i%2?e.color||'#bee6ff':'white');
      }
    }else if(classic){
      txt(c,k==='sword'?'===}::::::::::::::::>':'*** BOOM ***',0,-80,27,gold,'monospace');
    }else{
      if(['chain','blossom','glacier','flake','rise','harp','sun','phoenix','wings'].includes(k)){
        magic.effect(c,e,p);c.restore();return;
      }
      const col=k==='sword'||k==='rain'?'#ffd13c':e.color;
      glow(c,0,-45,192,col+'aa');
      if(k==='sword'){
        box(c,-24,-430,48,430,'#fff59786');c.save();c.scale(2.9,2.9);c.rotate(PI);c.translate(0,83);sword(c,'#ffe148');c.restore();
      }
      if(k==='hammer'){c.save();c.translate(0,-95);c.scale(2.1,2.1);c.rotate(PI);c.translate(0,36);hammer(c,col);c.restore();}
      if(k==='rain'){
        for(let i=-4;i<=4;i++){
          const x=i*36,y=-350+p*388+(i*181)%74;
          line(c,[x+50,y-130,x,y],gold,10);line(c,[x+50,y-130,x,y],'#fff',4);
          poly(c,[x-7,y+20,x-11,y-10,x+14,y],white,'#ff6421',3);
        }
      }
      if(k==='bolt'){
        let pts=[0,0];for(let i=1;i<=11;i++)pts.push(Math.sin(i*21+p*3)*35,-i*36);
        line(c,pts,col,17);line(c,pts,'white',6);
      }
      if(k==='storm'){
        for(let i=0;i<4;i++){
          c.strokeStyle=i%2?'white':col;c.lineWidth=7;c.beginPath();
          c.ellipse(0,-i*33-15,120+i*10,25,-.13,i*1.5+6*p,i*1.5+6*p+4.6);c.stroke();
        }
      }
      for(let i=0;i<15;i++){
        const x=Math.sin(i*43)*e.radius,y=(70+i%5*23)*Math.sin(PI*p);
        poly(c,[x*.6,3,x,-y,x*.7+11,3],i%2?col:white,null);
      }
    }
    c.restore();
  }
  function background(c,t,classic,m,options){
    if(classic){
      box(c,0,0,W,H,'#010104');
      const stars='*'.repeat(101);
      txt(c,stars,W/2,118,20,'#999','monospace',0);
      if(m.state==='idle'){
        txt(c,'* Gold:'+options.gold+'  Diamond:'+options.gem+' *',342,154,20,'#fff','monospace',0);
        txt(c,'* WELCOME!   '+options.name+'! *',922,154,20,'#fff','monospace',0);
        txt(c,stars,W/2,185,20,'#999','monospace',0);
      }
      txt(c,'-'.repeat(105),W/2,G+12,20,'#57d778','monospace',0);
      txt(c,stars,W/2,G+42,20,'#999','monospace',0);
      return;
    }
    if(m.stage>=7){
      const rain=m.stage===7||m.stage===10,forge=m.stage===11||m.stage===9;
      for(let i=0;i<(rain?118:47);i++){
        const x=(i*587+Math.sin(i+t)*12+t*(rain?-126:61)+W*24)%(W+44)-20;
        const phase=(i*431+t*(rain?520+i%8*27:18+i%5*8))%475;
        c.globalAlpha=.41+.24*Math.sin(t*2+i);
        if(rain)line(c,[x+2,phase-11,x,phase],i%2?'#b1e1ff':'#86a6b2',1.5);
        else if(forge)box(c,x,455-phase,3,5,i%3?'#ff913a':'#ffe8ac');
        else box(c,x,phase,5,2,'#fff5af');
      }
      c.globalAlpha=1;return;
    }
    if(m.stage===5||m.stage===6){
      const port=m.stage===5;
      for(let i=0;i<42;i++){
        const x=(i*947+t*(port?8:43)+Math.sin(i+t)*12)%1340-30;
        const y=415-(i*529+t*(port?9+i%5:32+i%7))%438;
        c.globalAlpha=.56+.32*Math.sin(t*2+i);
        if(port&&i%4===0){
          glow(c,x,y,23,'#ff943c8a');
          box(c,x-4,y-5,8,10,'#e57428');box(c,x-3,y-4,6,7,'#fff19d');
        }else if(port)shine(c,x,y,i%3+1,'#9ddfff');
        else line(c,[x-6,y+3,x,y],i%2?'#ffad4f':'#fff6a1',i%3+1);
      }
      c.globalAlpha=1;return;
    }
    if(m.stage===3||m.stage===4){
      const sky=m.stage===4;
      for(let i=0;i<58;i++){
        const x=(i*971+48*t+Math.cos(i+t)*17)%1340-30;
        const y=(i*503+t*(sky?12:27)+8*Math.sin(i+t))%445;
        c.globalAlpha=.52+.35*Math.sin(t*2+i);
        if(sky){
          if(i%7===0)line(c,[x-53,y-18,x,y],'#b785ff77',2);
          shine(c,x,y,i%5+2,i%2?'#f3ceff':'#badeff');
        }else{
          box(c,x,y,6,3,'#fff4a9');
          box(c,x-3,y+Math.round(Math.sin(i+t*3)*3),5,3,i%2?'#acfa70':'#ffbf40');
        }
      }
      c.globalAlpha=1;return;
    }
    if(m.stage===1||m.stage===2){
      const snow=m.stage===2;
      for(let i=0;i<91;i++){
        const x=(i*833+Math.sin(i+t*(i%3+.5))*13+t*(snow?15:32))%1330-20;
        const phase=(i*311+t*(21+i%8*7))%465;
        const y=snow?phase:460-phase;
        c.globalAlpha=.55+.35*Math.sin(i*11+t*2.5);
        box(c,x,y,2+i%4,snow?2+i%3:3+i%6,snow?'#caffff':i%2?'#ffd873':'#ff7646');
      }
      c.globalAlpha=1;
      for(const x of [68,W-68])glow(c,x,snow?203:236,75,'#ffa34c'+(56+Math.floor(15*Math.sin(t*8))).toString(16));
      return;
    }
    for(let i=0;i<42;i++){
      const x=(i*331+30*t+Math.sin(i+t)*15)%1320-20,y=22+(i*957+24*t+i%5*t*4)%436;
      const s=Math.round(2+2*Math.abs(Math.cos(t*1.5+i)));
      c.globalAlpha=.45+.33*Math.sin(i*19+t*2);
      box(c,x,y,s+2,3,i%4?'#ffb2d8':'#fff0c7');
      box(c,x+3,y-2,s-1,3,'#ff81a7');
    }
    c.globalAlpha=1;
    for(const x of [71,W-71])glow(c,x,200,65,'#ff762d'+(45+Math.round(Math.sin(t*3)*18)).toString(16));
    for(let i=0;i<18;i++){
      c.globalAlpha=.38+.32*Math.sin(t*2+i*3);
      if(c.globalAlpha>.5)shine(c,228+i*853%804,80+i*91%101,i%3+2,'#b9e7ff');
    }
    c.globalAlpha=1;
  }
  function tide(c,wave,player){
    if(wave.wait>wave.warning)return;
    const d=wave.dir,foam='#baffff',sea='#14bced';
    c.save();
    if(wave.wait>0){
      // Keep the countdown under the floor line, clear of fighters and health bars.
      const p=1-wave.wait/wave.warning,pulse=Math.sin(p*PI*5)**2;
      const x=d===1?0:W;
      glow(c,x,G-24,138,'#28eaffb8',.88);
      c.save();c.translate(x,G+33);c.scale(d,1);
      for(let i=0;i<3;i++){
        const u=19+i*32+pulse*12;
        line(c,[u,-20,u+18,0,u,20],ink,13);
        line(c,[u,-20,u+18,0,u,20],i===0?foam:gold,7);
      }
      c.restore();
      c.translate(W/2,G+34);
      poly(c,[-145,-25,145,-25,164,0,145,25,-145,25,-164,0],'#07132bee',foam,2);
      for(const x of [-129,107]){
        c.save();c.translate(x+11,0);c.scale(d,1);
        for(const u of [-12,2])line(c,[u,-10,u+9,0,u,10],gold,5);
        c.restore();
      }
      txt(c,'涨潮预警',0,-2,30,white,'Fusion',3);
      box(c,-141,20,282,5,'#134675');
      box(c,d===1?-141:141-282*p,20,282*p,5,p>.75?gold:sea);
    }else{
      c.translate(wave.x,G);c.scale(d,1);
      const phase=-wave.wait*13,y=-wave.height+3*Math.sin(phase);
      glow(c,0,-23,117,'#3cd6ffb8',.61);
      const water=c.createLinearGradient(0,y,0,5);
      water.addColorStop(0,foam);water.addColorStop(.46,sea);water.addColorStop(1,'#2440b6');
      const crest=[-118,2,-81,-9,-56,-26,-36,y+21,-17,y+4,1,y,26,y+4,41,y+18,
        46,y+34,34,y+29,26,y+36,17,y+27,4,y+26,-3,y+38,6,-14,39,-5,51,5];
      poly(c,crest,water,'#074d83',5);
      line(c,crest,foam,4);
      line(c,[-68,-4,-46,-17,-29,y+26,-12,y+12,13,y+10,29,y+17],white,3);
      line(c,[-44,2,-23,-24,-20,y+26,-18,-15,10,1],sea,3);
      for(let i=0;i<11;i++){
        const q=(i*.71-wave.wait*2.2)%1;
        circle(c,34+i%4*6-96*q,y+18-82*q+124*q*q,1+3*(1-q),foam);
      }
      line(c,[-43,9,43,9],foam,3);
    }
    c.restore();
    const arrival=Math.max(0,wave.wait)+(player.x-wave.x)*d/wave.speed;
    if(!wave.hit[0]&&player.y===G&&arrival>.08&&arrival<.52){
      // A jump is shorter than the crossing. Show the cue only near the player.
      c.save();c.translate(clamp(player.x,91,W-91),G+34);
      poly(c,[-78,-23,78,-23,87,0,78,23,-78,23,-87,0],'#10213b',gold,3);
      for(const x of [-57,57])line(c,[x-11,6,x,-6,x+11,6],gold,5);
      txt(c,'跳起',0,0,31,white,'Fusion',3);c.restore();
    }
  }
  function render(c,m,options){
    const t=m.time,classic=options.classic,human=!classic&&options.form==='human';
    c.clearRect(0,0,W,H);c.save();c.imageSmoothingEnabled=false;
    if(options.shake&&m.shake>0)c.translate(Math.round(m.shake*Math.sin(t*223)),Math.round(m.shake*.68*Math.sin(t*197)));
    background(c,t,classic,m,options);
    if(m.state==='idle'){
      if(classic)txt(c,'VS',640,350,42,'white','Press');
      else vs(c,t);
    }
    for(const z of m.zones)warning(c,z,classic);
    for(const e of m.fx)if(behindActor(e))effect(c,e,classic,human?m:null);
    for(const a of m.f)actor(c,a,t,m.mode,classic,a.hp<=0,human);
    for(const s of m.shots)missile(c,s,classic);
    for(const e of m.fx)if(!behindActor(e))effect(c,e,classic,human?m:null);
    c.restore();
    if(m.state==='fight'&&m.tide)tide(c,m.tide,m.f[0]);
    if(m.state==='count'||m.banner>0||m.state==='break'){
      const held=m.rule==='hold'&&m.lastWinner===0,spar=m.rule==='duel';
      const result=m.lastWinner<0?'DRAW':held?'CLEAR!':!m.timer?'TIME':spar?'HALT!':'K.O.';
      const which=m.state==='break'?result:m.state==='count'?String(Math.ceil(m.left/.8)):'FIGHT!';
      c.save();if(m.banner>0)c.globalAlpha=Math.min(1,m.banner*4);
      txt(c,which,W/2,H*.54,which.length>1?61:81,gold,'Press',12);
      if(m.state==='break'&&m.lastWinner>=0){
        const caption=held?(m.timer?'击退了对手':'守住了擂台'):spar?(m.lastWinner?'切磋结束 · 对手胜出':'切磋结束 · 你胜出'):
          (m.lastWinner?(m.mode===1?'2P':'CPU'):'1P')+' 拿下本局';
        txt(c,caption,W/2,H*.7,27,white,'Fusion',6);
      }
      c.restore();
    }
  }
  return {render,drawItem,letter,sword,actor,vs,weapon};
})();
