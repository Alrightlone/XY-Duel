'use strict';
// The extended cast shares the painter's palette and coordinates. All animation is
// driven by match time so a pause freezes summons and telegraphs with the actors.
function makeExtra({poly,box,line,circle,shine,glow,ink,gold,white}){
  const tau=Math.PI*2,teal='#63ffec',violet='#c597ff',coral='#ff526a',sea='#47cdff',
    rose='#ff9bcb',leaf='#99ff98',ruby='#ff4645',orange='#ff922e',indigo='#7f5aff';
  function radial(c,n,angle,draw){
    c.save();c.rotate(angle);
    for(let i=0;i<n;i++){draw(i);c.rotate(tau/n);}
    c.restore();
  }
  function ring(c,x,y,r,col,w=2,ratio=1){
    c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function fade(c,y0,y1,...colors){
    const g=c.createLinearGradient(0,y0,0,y1);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function gem(c,x,y,r,col,edge=ink){
    poly(c,[x,y-r*1.35,x+r,y,x,y+r*1.35,x-r,y],col,edge,2);
    poly(c,[x,y-r*1.14,x,y,x-r*.74,y],white,null);
  }
  function staff(c,trim){
    box(c,-5,-55,10,80,ink);box(c,-2,-53,5,75,trim);
    box(c,-4,-16,8,24,'#77353d');
    for(let y=-17;y<10;y+=8)box(c,-4,y,8,3,trim);
    gem(c,0,22,5,trim);
  }
  function dial(c,x,y,r,t){
    c.save();c.translate(x,y);c.scale(r/50,r/50);
    glow(c,0,0,72,'#25dbc2ab');circle(c,0,0,50,'#07304dc0');
    ring(c,0,0,50,gold,4);ring(c,0,0,45,teal);
    radial(c,12,0,i=>box(c,-2,-43,4,i%3?6:11,i%3?teal:white));
    c.rotate(t);line(c,[0,9,0,-38],white,4);c.rotate(1.7-t*.85);
    line(c,[0,5,0,-23],gold,6);circle(c,0,0,6,teal);c.restore();
  }
  function gate(c,x,y,r,t,col=violet){
    c.save();c.translate(x,y);c.scale(r/50,r/50);
    glow(c,0,0,67,col+'a0');c.scale(.38,1);
    circle(c,0,0,49,'#140534d9');ring(c,0,0,52,col,7);ring(c,0,0,45,white,3);
    radial(c,3,t*4,()=>poly(c,[0,-40,26,-28,38,-8,34,14,29,-9,12,-26],col,null));
    c.restore();
  }
  function flower(c,x,y,r,t,col=rose){
    c.save();c.translate(x,y);c.scale(r/26,r/26);
    radial(c,5,t,()=>poly(c,[0,1,-11,-12,-10,-22,-3,-26,0,-21,5,-26,12,-20,11,-12],
      fade(c,-26,-3,white,col,'#d4377f'),'#870f60',1.5));
    circle(c,0,0,8,gold);shine(c,0,0,6,white);c.restore();
  }
  function singularity(c,x,y,r,t){
    c.save();c.translate(x,y);c.scale(r/38,r/38);
    glow(c,0,0,96,'#8139ffed');
    c.rotate(-.31);
    ring(c,0,0,68,'#ef48df',4,.25);
    circle(c,0,0,38,'#090522');ring(c,0,0,38,'#ff398a',5);ring(c,0,0,34,'#ffb3bd',2);
    radial(c,3,t*4,()=>poly(c,[0,-44,32,-34,47,-7,35,-21,13,-38],violet,null));
    line(c,[-65,-5,-55,6,-19,14,24,14,54,7,67,-2],white,3);
    shine(c,48,10,8,'#ff46ab');c.restore();
  }
  function claw(c,col,trim){
    poly(c,[-19,7,-23,-21,-13,-38,9,-42,23,-28,22,-5,11,11],col,ink,4);
    for(let i=-1;i<=1;i++){
      const x=i*12,y=Math.abs(i)*5;
      poly(c,[x-6,y-18,x-6,y-36,x,y-52,x+6,y-34,x+5,y-22],trim,ink,2.5);
      box(c,x-3,y-36,4,9,white);
    }
    poly(c,[-20,-19,0,-9,21,-20,15,-5,0,4,-16,-4],trim,ink,3);
    box(c,-14,6,29,10,ink);box(c,-12,8,25,5,col);
  }
  function lamp(c,x,y,s,col=gold){
    c.save();c.translate(x,y);c.scale(s,s);
    glow(c,0,1,48,'#ffbe369c');
    poly(c,[-10,-18,10,-18,17,-8,16,9,9,17,-9,17,-16,9,-17,-8],
      fade(c,-17,18,'#da5726',col,'#fffba7',col,'#e35223'),'#5c261e',2);
    for(const d of [-1,1]){
      line(c,[d*6,-16,d*10,0,d*6,16],'#ac4c2c',1.5);
      box(c,-11,d*17-2,22,5,ink);box(c,-9,d*17-1,18,2,gold);
    }
    gem(c,0,1,6,white,col);line(c,[0,20,0,31],ruby,4);c.restore();
  }
  function bell(c,x,y,s,col=gold){
    c.save();c.translate(x,y);c.scale(s,s);
    ring(c,0,-21,8,col,5);
    poly(c,[-23,17,-17,10,-15,-10,-8,-20,8,-20,15,-10,17,10,23,17,23,22,-23,22],
      fade(c,-19,19,white,col,'#974b41',col),ink,3);
    for(const z of [-9,13])box(c,-16,z,32,3,white);
    gem(c,0,2,7,'#704567',col);circle(c,0,24,5,col);c.restore();
  }
  function corona(c,x,y,r,col,t){
    c.save();c.translate(x,y);c.scale(r/30,r/30);
    glow(c,0,0,48,'#ffe4609c');
    radial(c,12,t,i=>poly(c,[-4,-23,0,i%3?-33:-39,5,-23],col,ink,1.7));
    ring(c,0,0,24,ink,10);ring(c,0,0,24,col,7);ring(c,0,0,22,white);
    gem(c,0,0,10,col,white);c.restore();
  }
  function fan(c,col,trim){
    c.save();c.rotate(-1.04);
    for(let i=0;i<8;i++){
      poly(c,[0,0,-3,-51,5,-56,15,-53],i%2?col:'#ffccd0',ink,1.9);
      line(c,[0,0,0,-45],trim,2);circle(c,6,-45,3,white);c.rotate(.26);
    }
    c.restore();circle(c,0,-2,9,ink);circle(c,0,-2,6,white);box(c,-2,6,4,13,col);
  }
  function scythe(c,col,trim){
    staff(c,trim);box(c,-5,-93,10,45,ink);box(c,-2,-92,4,44,col);
    poly(c,[-18,-76,-7,-101,5,-90,30,-86,53,-68,61,-41,39,-63,11,-67,-8,-61],
      fade(c,-90,-50,col,'#124552',col),ink,3);
    line(c,[60,-43,37,-66,13,-70,-8,-64],white,4);
    gem(c,0,-79,9,col);line(c,[0,-52,-18,-39,-12,-21],col,3);
  }
  function arms(c,h,col,trim,variant){
    const id=h.id;
    if('CPDHZ'.includes(id))staff(c,trim);
    if(id==='C'){
      c.save();c.translate(0,-51);c.rotate(-.7);
      radial(c,8,0,()=>poly(c,[-5,-20,-5,-30,5,-30,5,-20],trim,ink,2));
      dial(c,0,0,24,-.4);c.restore();
      gem(c,0,-20,7,col);
    }
    if(id==='M'){
      poly(c,[-13,12,-19,-15,-13,-48,-16,-64,12,-64,17,-45,23,-41,21,-3,9,12],col,ink,4);
      box(c,-11,-49,21,19,'#4b3852');box(c,-8,-47,6,13,white);
      poly(c,[-18,-64,-13,-70,14,-70,18,-64,18,-52,-18,-52],trim,ink);
      box(c,-13,-66,26,3,white);
      for(let i=0;i<3;i++)line(c,[-7,-27+i*7,7,-32+i*7],ink,4);
      circle(c,11,-4,11,ink);circle(c,11,-4,7,teal);shine(c,11,-4,4,white);
    }
    if(id==='P'){
      c.save();c.translate(0,-59);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        poly(c,[0,30,16,6,17,-13,27,-26,27,4,19,19,0,35],col,ink);
        gem(c,22,-8,4,trim);c.restore();
      }
      gate(c,0,0,23,.5,col);gem(c,0,28,8,trim);c.restore();
    }
    if(id==='K'){
      c.save();c.rotate(-.68);
      for(const a of [-.27,.27]){
        c.save();c.translate(0,-25);c.rotate(a);
        line(c,[-33,0,33,0],ink,12);line(c,[-33,0,33,0],col,6);
        for(const d of [-1,1]){
          gem(c,d*33,0,5,trim);line(c,[d*33,3,d*26,31,d*33,47],coral,2);
        }
        c.restore();
      }
      gem(c,0,-26,9,coral);c.restore();
    }
    if(id==='B')claw(c,col,trim);
    if(id==='D'){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        poly(c,[0,-31,20,-44,19,-55,12,-52,24,-78,31,-52,26,-55,26,-39,0,-23],col,ink);
        line(c,[4,-31,23,-42,23,-57],white,2);c.restore();
      }
      poly(c,[-5,-37,-6,-62,-13,-57,0,-99,13,-57,6,-62,5,-37],col,ink,3);
      line(c,[0,-87,0,-45],white,3);gem(c,0,-34,9,trim);
    }
    if(id==='H'){
      const vine=[0,19,-5,12,6,-7,-8,-19,10,-39,-3,-58];
      line(c,vine,ink,9);line(c,vine,'#56c388',5);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);poly(c,[0,-23,7,-43,29,-46,19,-28],leaf,ink);
        line(c,[2,-27,23,-43],'#329771',3);c.restore();
      }
      flower(c,0,-58,24,-.4,col);
    }
    if(id==='Z'){
      poly(c,[-27,-63,-15,-36,0,-28,15,-36,27,-63,25,-29,0,-14,-25,-29],col,ink);
      singularity(c,0,-56,20,0);gem(c,0,-23,6,trim);
    }
    if(id==='L'){
      staff(c,trim);
      line(c,[0,-51,0,-63,29,-63],ink,9);line(c,[0,-51,0,-63,29,-63],trim,4);
      gem(c,0,-63,6,col);line(c,[20,-63,20,-48],ink,3);lamp(c,20,-40,.84,col);
    }
    if(id==='N'){
      staff(c,trim);
      poly(c,[-4,-28,-14,-46,-14,-74,-6,-98,14,-78,13,-46,4,-28],col,ink,4);
      poly(c,[-4,-36,-10,-70,-5,-89,7,-73,9,-51,1,-56],'#2c3e92',null);
      line(c,[-4,-92,-7,-65,0,-51,-2,-37],teal,3);gem(c,0,-29,6,trim);
    }
    if(id==='G'){
      c.save();c.rotate(-.5);
      poly(c,[-23,-45,0,-54,24,-45,26,10,0,32,-26,10],col,ink,4);
      poly(c,[-17,-38,0,-47,17,-38,19,7,0,24,-19,7],'#5f3540',ink,2);
      for(const d of [-1,1]){
        line(c,[0,-35,d*14,-22,d*14,-5,0,14],trim,3);
        line(c,[d*18,-40,d*17,4,0,21],white,2);
      }
      gem(c,0,-11,10,col,white);c.restore();
    }
    if(id==='W'){
      for(let i=0;i<3;i++){
        const x=-i*8,y=i*9;
        poly(c,[4,7,x-9,-21,x-6,-43+y,x+9,-65+y,x+5,-42+y,11,-9],col,ink,2.5);
        line(c,[3,-10,x,-29+y*.46,x+5,-52+y],white,2.5);
      }
      gem(c,1,-6,7,trim);
    }
    if(id==='E'){box(c,-4,-14,8,27,ink);bell(c,0,-27,.98,col);gem(c,0,3,5,trim);}
    if(id==='J'){
      staff(c,trim);
      poly(c,[-8,-45,-14,-56,-10,-75,8,-96,7,-79,14,-63,8,-45],white,ink,4);
      poly(c,[-10,-68,8,-95,6,-79,12,-66,4,-71,-2,-61],ink,null);
      line(c,[-6,-59,-5,-71,3,-81],col,3);box(c,-10,-49,20,7,col);gem(c,0,-37,5,trim);
    }
    if(id==='O'){corona(c,0,-34,29,col,0);gem(c,0,-4,7,trim);}
    if(id==='Q')fan(c,col,trim);
    if(id==='U')scythe(c,col,trim);
    if(id==='I'){
      poly(c,[-5,20,-6,-55,-2,-82,9,-102,5,-68,5,-13,5,20],col,ink,3);
      line(c,[4,-19,3,-68,7,-92],white,3);
      box(c,-6,-11,12,34,ink);for(let j=0;j<4;j++)line(c,[-4,-9+j*8,4,-4+j*8],col,3);
      poly(c,[-19,-23,0,-13,19,-23,17,-12,0,-8,-16,-12],trim,ink,3);
      gem(c,0,-15,6,col);
    }
    if(variant)radial(c,variant,0,()=>shine(c,27,-18,4,col));
  }
  function tiger(c,t){
    // The mane stretches away from the face in alternating flame ribbons.
    for(let j=0;j<9;j++){
      const y=(j-4)*14,dx=-105-(j*47)%107+Math.sin(t*31+j)*23;
      poly(c,[0,y-16,-78,y-10,dx,y+Math.sin(t*23+j)*18,-61,y+6,0,y+15],j%2?orange:ruby,null);
    }
    c.save();c.translate(-10,-4+4*Math.sin(t*22));
    const pelt=fade(c,-65,59,'#fff896',orange,ruby);
    poly(c,[-75,-54,-50,-49,-44,-73,-11,-48,20,-47,38,-23,67,-14,62,8,35,8,11,29,48,34,53,48,30,60,-33,44,-72,52,-45,19,-89,16,-56,-5,-98,-31,-54,-27],pelt,'#ffed81',4);
    poly(c,[-32,-21,4,-15,28,-20,12,-4,-11,-6],'#71183e',null);
    poly(c,[-11,-16,21,-18,9,-9],white,null);shine(c,12,-14,8,gold);
    poly(c,[26,7,51,7,41,28,37,14,29,23],white,'#b82a27',2);
    poly(c,[29,-47,17,-36,-7,-32,9,-45],'#92203e',null);
    for(let i=0;i<3;i++)poly(c,[-57+i*8,-18+i*18,-18+i*7,3+i*12,-40+i*8,2+i*17],'#a82439',null);
    c.restore();
  }
  function wave(c,t){
    const swell=7*Math.sin(t*17);
    const surface=[-206,46,-128,11,-86,-51,-58,-75,-23,-89+swell,13,-88+swell,
      48,-68,70,-31,46,-42,42,-24,19,-37,1,-30,-4,-6,19,24,71,42];
    poly(c,surface,fade(c,-81,49,'#b4ffff','#279ef6','#3543d5'),'#e5ffff',5);
    for(let i=0;i<3;i++){
      const dx=-102+25*i;
      line(c,[dx-70,37,dx-17,-5,dx+31,-63+i*11,dx+70,-77+i*11],i%2?'#82faff':'#edffff',4);
    }
    for(let i=0;i<13;i++){
      const p=(i*.413+t*1.8)%1,x=22+i%5*18-p*48,y=-55+151*p*p-110*p;
      circle(c,x,y,1+(1-p)*6,'#dfffff');
    }
  }
  function feather(c,x,y,s,t){
    c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);
    poly(c,[28,0,-6,-14,-26,-10,-16,-5,-36,-4,-47,4,-26,3,-38,12,-15,11],teal,'#13495c',2);
    line(c,[-45,6,24,0],white,3);c.restore();
  }
  function boulder(c,x,y,s,col){
    c.save();c.translate(x,y);c.scale(s,s);
    poly(c,[-20,-14,3,-24,19,-11,22,7,0,22,-21,10],'#985546',ink);
    poly(c,[-17,-12,3,-21,16,-11,-5,-3],col,null);
    poly(c,[-5,-1,16,-9,15,3,-5,16],'#d57944',null);
    line(c,[-16,-13,2,-21,11,-16],white,2.5);c.restore();
  }
  function masonry(c,hits){
    for(let j=0;j<3;j++){
      const y=-20-j*35;
      poly(c,[-22,y+17,-22,y-13,21,y-20,24,y+16],'#743732',ink);
      poly(c,[-11,y+11,-16,y-12,16,y-14,13,y+11],'#cd7537',gold,2);
      gem(c,1,y-1,8,j<hits?white:'#793141',j<hits?gold:ink);
    }
    poly(c,[-29,-104,-18,-122,-12,-115,2,-125,14,-115,25,-122,28,-104],gold,ink);
  }
  function bolt(c,x,y,h,phase,w=7){
    const pts=[x,y-h];
    for(let i=1;i<7;i++)pts.push(x+Math.sin(i*459+phase)*17,y-h+i*h/7);
    pts.push(x,y);line(c,pts,'#3966ef',w*2.2);line(c,pts,'#8befff',w);line(c,pts,white,w*.44);
  }
  function pearl(c,x,y,r,col){
    glow(c,x,y,r*2.7,col+'bc');circle(c,x,y,r,col);ring(c,x,y,r,white,2);
    circle(c,x-r*.35,y-r*.39,r*.32,white);circle(c,x+r*.33,y+r*.46,r*.14,'#fff1cc');
  }
  function wisp(c,x,y,r,t,col){
    c.save();c.translate(x,y);c.scale(r/17,r/17);
    glow(c,0,0,39,col+'be');
    poly(c,[-14,5,-17,-21,-8,-16,5+Math.sin(t*11)*6,-39,14,-16,12,3,0,15],col,'#fff1b3',2);
    circle(c,0,0,8,white);c.restore();
  }
  function missile(c,s){
    const t=s.age,k=s.type;
    const col=s.owner.h.tint;
    glow(c,0,0,35+s.radius,col+'82');
    if(k==='firefly'){
      for(let i=0;i<4;i++)shine(c,-16-i*13,Math.sin(i+t*24)*10,5-i,gold);
      c.rotate(-1.57);wisp(c,0,0,16,t,gold);
    }
    if(k==='oar'){
      for(let i=0;i<3;i++){
        const y=(i-1)*18+Math.sin(t*21+i)*5;
        line(c,[-82,y+4,-50,y-6,-28,y+3,5,y],i%2?teal:sea,4);
      }
      poly(c,[-43,-36,1,-29,27,0,1,28,-43,36,-19,16,-4,-1,-19,-18],sea,white,2);
      wisp(c,-19,0,10,t,teal);
    }
    if(k==='reap'){
      for(let i=0;i<3;i++){
        c.save();c.translate(-19*i,0);c.scale(1,1-i*.21);
        poly(c,[-32,-46,12,-26,25,0,12,26,-32,46,-11,29,5,0,-11,-29],i?'#083934':leaf,i?leaf:white,2);
        c.restore();
      }
    }
    if(k==='stone'){c.rotate(t*11);boulder(c,0,0,1.08,gold);}
    if(k==='wall'){c.save();c.translate(0,53);c.scale(.91,.92);masonry(c,s.loads);c.restore();}
    if(k==='plume')feather(c,0,0,1.2,Math.sin(t*32)*.16);
    if(k==='soundwave'){
      for(let i=0;i<3;i++)ring(c,9-i*23,0,9+i*6,i%2?'#efaa86':white,3,2.55);
      line(c,[-73,0,-45,0,-38,-8,-31,12,-19,-20,-9,18,1,0,21,0],gold,3);
    }
    if(k==='inkdrop'){
      poly(c,[-59,0,-2,-19,16,-10,20,4,6,18,-8,17],ink,teal,3);
      for(let i=0;i<5;i++)circle(c,-i*13,17*Math.sin(i+t*31),6-i,ink);
      line(c,[-20,-7,5,-12,13,-6],white,3);
    }
    if(k==='sunring')corona(c,0,0,22,gold,t*7);
    if(k==='pearl'||k==='phantom'||k==='reflection'){
      pearl(c,0,0,s.radius*.83,k==='reflection'?violet:rose);
      if(k!=='pearl')radial(c,5,t*5,()=>gem(c,0,-s.radius,5,white,coral));
      for(let j=1;j<5;j++)circle(c,-17*j,Math.sin(t*21+j)*15,7-j,white);
    }
    if(k==='sickle'){
      c.rotate(t*16);c.scale(.57,.57);c.translate(-14,48);scythe(c,leaf,teal);
    }
    if(k==='volt'){
      poly(c,[-97,0,-20,-7,-8,-17,31,0,-8,17,-20,7],sea,white,2);
      c.rotate(Math.PI/2);bolt(c,0,85,107,t*30,4);
    }
    if(k==='hand'){
      const col=s.charged?gold:teal;
      poly(c,[-95,0,-15,-6,1,-11,29,0,1,11,-15,6],col,'#116a85',3);
      line(c,[-70,0,22,0],white,3);dial(c,-18,0,13,t*16);
    }
    if(k==='pellet'||k==='shell'){
      if(k==='pellet')c.scale(.64,.64);
      poly(c,[-16,-13,-63,-6,-45,-2,-94,2,-24,11,1,11],ruby,orange);
      poly(c,[-21,-7,-73,2,-21,6],white,null);
      poly(c,[-24,-17,4,-17,22,-5,22,5,4,17,-24,17],orange,'#843049',3);
      box(c,-19,-16,6,32,gold);line(c,[-8,-11,3,-11,16,-3],white,5);
    }
    if(k==='rift'){
      for(let i=0;i<2;i++){
        c.save();c.translate(-i*21,0);c.scale(1,1-.25*i);
        poly(c,[-22,-44,12,-24,28,0,12,25,-22,44,-3,15,4,0,-4,-18],i?indigo:violet,i?'#ecc8ff':white,2.5);
        c.restore();
      }
    }
    if(k==='prism'){
      line(c,[-103,0,3,0],indigo,11);line(c,[-104,0,3,0],white,4);
      poly(c,[-50,-15,35,0,-50,15,-22,0],violet,white);
      gem(c,-23,0,7,'#5929d8',white);
    }
    if(k==='thread'){
      for(let i=-1;i<=1;i++){
        const pts=[-92,28*i,-41,8*i,12,-17*i,29,-27*i];
        line(c,pts,coral,7);line(c,pts,white,2);
      }
      c.rotate(t*18);gem(c,0,0,13,'#b0093a',white);
    }
    if(k==='jab'){
      c.rotate(Math.PI/2);claw(c,ruby,gold);
      line(c,[-27,-13,-23,-53,2,-68,25,-56,32,-17],white,4);
    }
    if(k==='tiger')tiger(c,t);
    if(k==='trident'){
      line(c,[-113,0,21,0],sea,8);
      for(let i=-1;i<=1;i++){
        const x=i?8:31,y=15*i;
        line(c,[-49,0,-39,y,x,y],white,3);
        poly(c,[x,y,x-18,y-6,x-14,y,x-18,y+6],'#47f6ff',white,2);
      }
    }
    if(k==='tsunami')wave(c,t);
    if(k==='leaf'){
      c.rotate(t*14);
      radial(c,3,0,()=>{poly(c,[0,0,-8,-12,2,-29,10,-14],leaf,white,2);line(c,[0,0,2,-21],'#108c75',2);});
      flower(c,0,0,10,0);
    }
    if(k==='orb')singularity(c,0,0,s.radius*.9,t*3);
  }
  function turret(c,t,gun){
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      line(c,[0,21,16,27,22,43],ink,10);box(c,15,42,15,6,ink);
      line(c,[0,21,16,27,22,43],orange,4);c.restore();
    }
    c.translate(0,-1+2*Math.sin(t*8));
    poly(c,[-22,-14,17,-14,25,-1,18,21,-16,21,-24,8],orange,ink,4);
    box(c,-17,-6,33,12,ink);box(c,-12,-3,19,5,teal);
    const recoil=-Math.max(0,gun.next-.68)*27;
    box(c,12+recoil,-9,27,21,ink);box(c,16+recoil,-5,18,12,gold);
    box(c,33+recoil,-7,4,14,'#d3e6ff');box(c,-17,-26,4,14,ink);
    circle(c,-15,-27,4,ruby);shine(c,-15,-27,4,white);
    for(let i=0;i<4;i++)box(c,-12+i*7,12,5,4,i<gun.rounds?white:'#794139');
  }
  function doll(c,t){
    c.translate(0,4*Math.sin(t*6));
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      line(c,[0,-18,19,-6,28,-16],ink,10);line(c,[0,-18,19,-6,28,-16],'#ffeac9',5);
      line(c,[28,-16,18,-86],coral,1.8);
      gem(c,19,-6,4,gold);c.restore();
    }
    poly(c,[-12,-18,11,-20,20,21,3,16,-4,26,-17,17],coral,ink);
    poly(c,[-15,-29,-18,-52,-6,-45,11,-48,23,-57,18,-26,4,-16],white,ink);
    line(c,[-11,-37,-3,-32,1,-32],'#a81639',3);line(c,[8,-33,15,-37],'#a81639',3);
    gem(c,3,-41,4,coral);line(c,[-26,-86,26,-86],ink,8);line(c,[-26,-86,26,-86],gold,4);
  }
  function anchor(c,x,y,t){
    c.save();c.translate(x,y+Math.sin(t*4)*3);
    ring(c,0,-4,86,sea,2,.12);
    poly(c,[-87,-36,-61,-25,58,-25,86,-43,65,-14,49,-5,-59,-5],'#22256e',ink);
    line(c,[-85,-35,-61,-24,58,-24,86,-42],teal,3);
    line(c,[-52,-23,-52,-73,-28,-73],gold,3);lamp(c,-29,-54,.55,sea);
    for(let i=-1;i<=1;i++)wisp(c,i*27+15,-31,8+i*2,t+i,sea);
    c.restore();
  }
  function aureole(c,n,col,t){
    for(let i=0;i<n;i++){
      const angle=t*3+i*tau/n;
      wisp(c,Math.cos(angle)*61,Math.sin(angle)*16+19,8,t,col);
    }
  }
  function aura(c,a,t){
    const ground=450-a.y+45;
    if(a.souls)aureole(c,a.souls,gold,t);
    if(a.boat)anchor(c,a.boat.x-a.x,ground,t);
    if(a.wall){
      c.save();c.translate(a.wall.x-a.x,ground);c.globalAlpha*=Math.min(.93,a.wall.life*3);
      masonry(c,a.wall.hits);c.restore();
    }
    if(a.glide){
      for(const d of [-1,1])for(let i=0;i<3;i++){
        const x=d*(61+i*14),y=32+Math.sin(t*9+i)*5;
        feather(c,x,y,.61,d<0?3.8:-.7);
      }
      ring(c,0,43,79,teal,2,.1);
    }
    if(a.echo)for(let j=0;j<2;j++)ring(c,0,12+j*11,57,gold,2,.22);
    if(a.shield&&a.h.id==='E'){
      c.save();c.globalAlpha*=.36;bell(c,0,-18,2.88,gold);c.restore();
    }
    if(a.pool){
      const x=a.pool.x-a.x;
      circle(c,x,ground,a.pool.r,'#080e23c9',1,.115);
      ring(c,x,ground,a.pool.r,teal,2,.115);
      for(let j=0;j<7;j++){
        const p=(t+j*.39)%1;
        circle(c,x+Math.sin(t*2+j*4)*143,ground-p*44,5*(1-p),teal);
      }
    }
    if(a.solar){
      for(let i=0;i<a.solar;i++)gem(c,(i-1)*19,-68+Math.sin(i+t*5)*5,7,gold,white);
    }
    if(a.armor){
      ring(c,0,-14,73,gold,3);ring(c,0,-14,69,'#fffbaf',1);
      radial(c,6,t*2,()=>gem(c,0,-65,5,gold,white));
    }
    if(a.illusion||a.captured){
      const x=61*a.dir;
      ring(c,x,0,25,rose,3,1.83);
      if(a.captured)pearl(c,x,0,18,a.captured.color);
      else for(let j=0;j<3;j++)circle(c,x+Math.cos(t*4+j)*18,Math.sin(t*4+j)*27,5,white);
    }
    if(a.brand){
      line(c,[-31,9,-24,33,0,42,26,33,34,9],leaf,3);
      gem(c,0,38,10,ink,leaf);shine(c,0,38,5,leaf);
    }
    if(a.stake){
      const x=a.stake.x-a.x;
      poly(c,[x,ground,x-7,ground-88,x,ground-108,x+7,ground-88],'#304498',white,2);
      box(c,x-18,ground-72,36,5,sea);
      for(let i=0;i<a.stake.charges;i++)gem(c,x,ground-46+i*21,6,white,sea);
      if(a.stake.charges)bolt(c,x,ground,92,t*24,2);
    }
    if(a.dash&&(a.h.id==='N'||a.h.id==='U')){
      for(let i=0;i<5;i++)wisp(c,-i*27*a.dir,25+Math.sin(i*3+t*11)*9,13-i,t,a.h.tint);
    }
    if(a.history&&!a.cd[2]){
      const past=a.history[0],dx=past.x-a.x,dy=past.y-a.y;
      if(Math.abs(dx)+Math.abs(dy)>105){
        c.save();c.translate(dx,dy);c.globalAlpha*=.65;
        ring(c,0,45,38,teal,2,.2);
        dial(c,0,11+Math.sin(t*5)*3,16,-t*2);c.restore();
      }
    }
    if(a.clock){
      const x=a.clock.x-a.x,r=a.clock.r;
      c.save();c.globalAlpha*=Math.min(1,a.clock.life*3);
      c.translate(x,ground);c.scale(1,.17);c.globalAlpha*=.63;
      dial(c,0,0,r,t);c.restore();
      for(let i=0;i<7;i++){
        const u=(i*.413+t*.65)%1;
        box(c,x+Math.sin(i*12+t)*r,ground-u*123,3,9,'#74fffcac');
      }
    }
    if(a.turret){
      const b=a.turret;c.save();c.translate(b.x-a.x,ground-49);c.scale(b.dir,1);
      turret(c,t,b);c.restore();
    }
    if(a.gates){
      c.save();c.globalAlpha*=Math.min(.87,a.gates.life*3);
      const x=a.gates.x-a.x,span=a.gates.exit-a.gates.x;
      for(let i=0;i<7;i++){
        const u=(i/7+t*.7)%1;
        gem(c,x+span*u,ground+Math.sin(u*Math.PI)*14,3,white,violet);
      }
      gate(c,a.gates.x-a.x,ground-57,56,t);gate(c,a.gates.exit-a.x,ground-57,56,-t,'#f691ff');c.restore();
    }
    if(a.doll){
      c.save();c.globalAlpha*=Math.min(.9,a.doll.life*2);
      line(c,[0,-24,(a.doll.x-a.x)*.45,-9,a.doll.x-a.x,ground-117],'#ff486a9a',2);
      c.translate(a.doll.x-a.x,ground-31);c.scale(a.doll.dir,1);doll(c,t);c.restore();
    }
    if(a.parry){
      ring(c,0,0,63,gold,4);ring(c,0,0,55,ruby,2);
      radial(c,4,t*4,()=>gem(c,0,-59,7,ruby,white));
    }
    if(a.fury){
      glow(c,0,13,76,'#ff560096');
      radial(c,5,-t*2,()=>shine(c,0,-51,5,gold));
    }
    if(a.punches)for(let i=0;i<a.punches;i++)gem(c,-7+i*14,-58,5,gold);
    if(a.dash&&a.h.id==='D'){
      c.save();c.scale(a.dir*.63,.63);c.translate(-12,24);wave(c,t);c.restore();
    }
    if(a.dash&&a.h.id==='B'){
      c.save();c.scale(a.dir,1);
      for(let i=-1;i<=1;i++)line(c,[-122,i*32,25,i*28,66,i*17],i?orange:white,5);
      c.restore();
    }
    if(a.wet){
      for(let i=0;i<5;i++){
        const p=(t*1.45+i*.61)%1,x=45*Math.sin(i*5+t*2);
        poly(c,[x,-50+p*90,x+4,-41+p*90,x,-36+p*90,x-4,-41+p*90],sea,'#e6fffc',1);
      }
    }
    if(a.root){
      for(let i=-1;i<=1;i++){
        line(c,[i*49,45,i*19,32,i*46,15,-i*38,4],'#0c6a49',7);
        line(c,[i*49,45,i*19,32,i*46,15,-i*38,4],leaf,3);
        flower(c,i*39,9,11,t);
      }
    }
  }
  function tendril(c,x,h,t,col){
    const dx=Math.sin(t)*21,stem=[x,0,x-dx,-h*.3,x+dx*.6,-h*.61,x-dx,-h];
    line(c,stem,'#19614e',11);line(c,stem,leaf,5);
    for(let j=0;j<4;j++){
      const side=j%2?-1:1,y=-h*(.15+j*.15);
      poly(c,[x,y,x+side*22,y-18,x+side*29,y-14,x+side*9,y+3],leaf,'#285947',2);
    }
    flower(c,x-dx,-h,Math.min(35,5+h*.18),t,col);
  }
  function windup(c,z,p){
    const r=z.radius,t=z.age,k=z.type,col=z.owner.h.tint;
    // Identical footprint, even when the effect above it spirals or retracts.
    circle(c,0,0,r,'#fd3f5952',1,.15);
    circle(c,0,0,r*p,col+'58',1,.15);
    ring(c,0,0,r,'#ff8274',3,.15);
    for(const d of [-1,1])poly(c,[d*r,-14,d*(r-10),-26,d*(r+10),-26],white,'#dc4544',2);
    if(k==='lantern'||k==='lanterns'){
      const n=k==='lantern'?0:2;
      for(let i=-n;i<=n;i++)lamp(c,i*69,-125-50*p-30*Math.cos(i*3+t),i?.7:1.1);
    }
    if(k==='landing'||k==='river'){
      for(let i=0;i<7;i++)wisp(c,r*(i-3)*.3,-8-p*(i%2?45:24),7+p*4,i+t,sea);
    }
    if(k==='monolith'){
      for(let i=-3;i<=3;i++)boulder(c,i*51,-10-27*p+Math.sin(t*14+i)*12,.32+p*.38,gold);
    }
    if(k==='updraft'||k==='quills'){
      for(let i=0;i<6;i++)feather(c,Math.cos(i+t*8)*r*.77,-57-i*26,.51,.77);
    }
    if(k==='gong'||k==='vespers')bell(c,Math.sin(t*9)*16,-226+p*64,k==='gong'?1.42:2.05);
    if(k==='scroll'){
      c.save();c.translate(0,-153);c.rotate(t*8);
      radial(c,7,0,()=>poly(c,[-7,-87,9,-131,15,-91,56,-62,68,-35],ink,teal,2));
      c.restore();
    }
    if(k==='daylight'||k==='dawn')corona(c,0,-227+37*p,k==='dawn'?63:35,gold,t*2);
    if(k==='palace')for(let i=-2;i<=2;i++)pearl(c,62*i,-124+32*Math.sin(i+t*7),14,rose);
    if(k==='harvest'){
      c.save();c.translate(-42,-99);c.rotate(-.77+t);c.scale(2.24,2.24);
      scythe(c,leaf,gold);c.restore();
    }
    if(k==='lightning'||k==='post'){
      for(const d of [-1,1])bolt(c,d*r*.55,-160,123,t*32+d,3);
    }
    if(k==='fracture'){
      c.save();c.globalAlpha*=.72;dial(c,0,-154,58+p*56,t*8);c.restore();
      for(const d of [-1,1])line(c,[d*r,-8,d*r*.72,-94,d*r*.45,-158],teal,2);
    }
    if(k==='orbital'){
      box(c,-3,-450,6,450,'#ffad347c');
      for(const d of [-1,1]){
        line(c,[d*(r-18),-440,d*(r-18),-5],'#ff7b286a',2);
        line(c,[d*r,-62,d*r,-19,d*(r-52),-19],gold,5);
      }
      ring(c,0,-188,35+(1-p)*72,orange,4);
      ring(c,0,-188,34,gold);
      for(const d of [-1,1])box(c,d*28-17,-190,34,4,white);
    }
    if(k==='strings'){
      for(const d of [-1,1]){
        gem(c,d*r,-168*p,10,coral);
        line(c,[d*r,-2,d*r,-168*p,-d*r,-9],coral,2);
        line(c,[d*r,-166*p,0,-191*p],white,1.5);
      }
    }
    if(k==='eddy'||k==='well'){
      c.save();c.scale(1,.24);
      radial(c,3,t*(k==='eddy'?12:7),()=>{
        poly(c,[0,-r,r*.6,-r*.76,r*.82,-r*.2,r*.66,r*.23,r*.5,-r*.16,r*.35,-r*.52],
          k==='eddy'?sea:indigo,white,2);
      });
      c.restore();
      if(k==='well')singularity(c,0,-42,16+p*19,t);
    }
    if(k==='seed'||k==='garden'){
      for(let i=k==='seed'?0:-1;i<=(k==='seed'?0:1);i++){
        const x=i*r*.75,h=8+p*30;
        glow(c,x,-h,47,'#8dff88aa');
        line(c,[x,0,x,-h],leaf,5);gem(c,x,-h,9,rose);
        poly(c,[x,-10,x-25,-26,x-19,-10,x,-4,x+21,-13,x+24,-28],leaf,'#22634e',2);
      }
    }
    if(k==='eclipse'){
      c.translate(0,-154);singularity(c,0,0,25+43*p+(z.fuel||0)*6,t);
      radial(c,10,-t*2,i=>{
        const v=1-(i*.73+t*1.6)%1;
        line(c,[0,-65-v*105,17,-55-v*80],i%2?coral:violet,3);
        gem(c,0,-65-v*105,3+v*3,white);
      });
      for(let i=0;i<(z.fuel||0);i++)gem(c,(i-1)*18,-99,6,coral,white);
    }
  }
  function effect(c,e,p){
    const k=e.type,t=e.age,f=1-p,r=e.radius,col=e.color,spread=Math.sqrt(p);
    if(k==='homecoming'){
      radial(c,8,p*2,()=>wisp(c,0,-103*f,12,t,gold));
      glow(c,0,0,93,'#ffcd54e3');ring(c,0,0,72*spread,gold,3);return;
    }
    if(k==='gust'){
      for(let j=0;j<4;j++)ring(c,0,-p*(70+j*27),88*(1-p*.5),j%2?white:teal,4,.2);
      return;
    }
    if(k==='swallow'||k==='flashcut'){
      const dx=e.dx;
      if(k==='swallow'){
        for(let i=0;i<9;i++)circle(c,dx*i/9,Math.sin(i)*15,(9-i)*1.55,ink);
        c.translate(dx*spread,-27*Math.sin(tau*p*.5));c.scale(Math.sign(dx)||1,1);
        poly(c,[-59,-15,-16,0,-36,-37,-10,-29,8,-9,28,-12,8,0,-2,28,-28,37,-14,7,-58,18,-34,1],ink,teal,2);
      }else{
        line(c,[0,18,dx,-19],sea,13*f);line(c,[0,18,dx,-19],white,6*f);
        shine(c,dx*spread,12-26*spread,14,white);
      }
      return;
    }
    if(k==='gate'){gate(c,0,0,Math.min(1,p*4)*33,t);return;}
    if(k==='consume'){
      c.translate(e.dx*spread,e.dy*spread);singularity(c,0,0,17*f,t);return;
    }
    if(k==='blink'){
      line(c,[0,0,e.dx,e.dy],col+'8f',6);line(c,[0,0,e.dx,e.dy],white,2);
      for(let i=0;i<7;i++){
        const q=(i*.57+p)%1;
        gem(c,e.dx*q,e.dy*q+Math.sin(7*q+i)*22,4*f,col,white);
      }
      gate(c,0,0,f*52,t,col);gate(c,e.dx,e.dy,spread*54,-t,col);return;
    }
    if(k==='counter'){
      c.scale(e.dir,1);c.translate(p*83,0);claw(c,ruby,gold);
      for(let i=-1;i<=1;i++)line(c,[-71,i*42,25,i*25,50,i*14],i?orange:white,5);
      return;
    }
    if(k==='rewind'){
      c.globalAlpha*=f;dial(c,0,0,35+45*spread,-p*12);return;
    }
    if(k==='bloom'){
      radial(c,7,p*.8,i=>flower(c,0,30+spread*48,6+f*10,i));return;
    }
    // Ground effects begin at the radius shown by the warning.
    glow(c,0,-15,r*1.32,col+'ad',.24);
    ring(c,0,-4,r*(.6+.5*spread),col,5*f,.15);
    if(k==='lantern'||k==='lanterns'){
      const many=k==='lanterns';
      for(let i=-3;i<=3;i++){
        const x=i*r*.3,y=-spread*((many?231:113)+53*Math.sin(i*9+e.n));
        line(c,[x*.88,-8,x,y],'#ffb93680',4);
        if(many)lamp(c,x,y,.97-.12*Math.abs(i));
        else wisp(c,x,y,19,t+i,orange);
        shine(c,x-10,y+27,7,gold);
      }
    }
    if(k==='landing'||k==='river'){
      const n=Math.ceil(r/29);
      for(let i=-n;i<=n;i++){
        const x=i*r/n,h=(93+(k==='river'?51:0)+40*Math.sin(i*3+p*6))*f;
        poly(c,[x-25,0,x-12,-h*.55,x+25,-h,x+33,-h*.45,x+16,0],
          fade(c,-h,0,'#beffff','#286de6','#372378'),'#82eaff',2);
        wisp(c,x+24,-h,11,t+i,sea);
      }
    }
    if(k==='rampart'||k==='monolith'){
      if(k==='monolith')for(let i=-1;i<=1;i++){
        const x=i*107,h=(i?161:234)*Math.min(1,p*5);
        poly(c,[x-52,0,x-44,-h+24,x+22,-h,x+48,-h+49,x+48,0],fade(c,-h,0,'#f5b658','#a6563a','#432537'),ink,4);
        poly(c,[x+5,0,x-12,-h+39,x+22,-h,x+35,-h+58,x+43,0],'#5b3042',null);
        line(c,[x-37,-h+39,x+7,-h+75,x-13,-h+111,x+14,-h+147],gold,4);
      }
      for(let i=0;i<14;i++)boulder(c,Math.sin(i*76)*r*spread,-Math.sin(Math.PI*p)*(87+i*8),.3+i*.025,gold);
    }
    if(k==='updraft'||k==='quills'){
      for(let i=0;i<11;i++){
        const q=(i*.09+p)%1;
        if(k==='updraft'){
          ring(c,0,-225*q,28+q*98,i%2?teal:white,3,.2);
          feather(c,Math.cos(i+p*6)*(28+q*98),-225*q,.5,-1.3);
        }else feather(c,Math.sin(i*15+e.n)*r,-q*245,.82,1.32);
      }
    }
    if(k==='gong'||k==='vespers'){
      bell(c,0,-117+spread*40,1.7+f,gold);
      for(let i=0;i<5;i++)ring(c,0,-92,(.4+spread)*r*(1-i*.14),i%2?white:gold,4*f,.68);
      if(k==='vespers'){
        c.translate(0,-93);
        radial(c,8,t*2,()=>bell(c,0,-r*.82,.56,white));
      }
    }
    if(k==='inkpool'||k==='scroll'){
      for(let j=0;j<19;j++){
        const x=r*Math.sin(j*70)*spread,y=-Math.sin(Math.PI*p)*(j*8+21);
        circle(c,x,y,j%4*4+3,ink);circle(c,x-4,y-4,2,teal);
      }
      if(k==='scroll'){
        // The four brush strokes of 水, written from the hook outwards.
        c.translate(0,-111);c.scale(1.13,1.13);
        const strokes=[[0,-84,6,64,-4,79,-33,61],[-75,-25,-21,-31,-40,17,-76,46],[68,-55,39,-26,17,-16],[7,-35,27,6,58,34,84,41]];
        strokes.forEach((pts,i)=>{
          if(p*15<i)return;
          line(c,pts,teal,23);line(c,pts,ink,17);line(c,pts,'#273548',5);
        });
      }
    }
    if(k==='daylight'||k==='dawn'){
      const sun=k==='dawn';
      const w=(sun?105:45)*f;
      box(c,-w,-445,w*2,445,'#ffcb4088');box(c,-w*.4,-445,w*.8,445,'#fffbd6e5');
      c.translate(0,-56-spread*(sun?147:48));corona(c,0,0,sun?83:48,gold,t*3);
      radial(c,12,t*3,()=>poly(c,[0,-54,-8,-75,0,-spread*r*1.3,8,-75],white,null));
    }
    if(k==='fan'||k==='palace'){
      const wide=k==='palace';
      if(wide){
        const d=e.n%2?1:-1;
        for(let j=0;j<3;j++){
          const x=d*(r-51*j),h=105+40*j;
          box(c,x-19,-h,38,h,'#733982b8');
          poly(c,[x-37,-h,x,-h-37,x+37,-h],rose,white,2);
          gem(c,x,-h+28,9,gold,white);
        }
      }else{
        c.save();c.scale(e.dir*2.65,2.65);c.rotate(spread*1.7-.45);fan(c,rose,gold);c.restore();
      }
      for(let i=0;i<9;i++)pearl(c,Math.sin(i*2.37)*r*spread,-Math.sin(p*Math.PI)*(48+i*19),5+i,rose);
    }
    if(k==='harvest'){
      c.save();c.translate(0,-65);c.scale(e.dir*2.6,2.6);c.rotate(spread*2.6-1);
      scythe(c,leaf,teal);c.restore();
      poly(c,[-r,-133,-42,-76,22,-72,r,-126,32,-38,-47,-34],leaf,white,4);
      for(let i=0;i<5;i++)wisp(c,(i-2)*40,-p*(124+30*Math.sin(i*7))-12,12,t,leaf);
    }
    if(k==='post'||k==='sparkpost'||k==='lightning'){
      const small=k==='sparkpost';
      if(!small)bolt(c,0,-8,411,p*16,13*f);
      for(let i=-1;i<=1;i+=2)bolt(c,i*r*spread*.7,0,small?80:195,p*29+i,4);
      glow(c,0,-46,124,'#a4faffcd');shine(c,0,-39,51*f,white);
    }
    if(k==='clock'||k==='fracture'){
      c.translate(0,-79);c.globalAlpha*=.86;
      radial(c,k==='clock'?8:16,t*1.4,i=>{
        const d=31+spread*(r*.76+i%4*18);
        poly(c,[-5,-d,7,-d+8,4,-d+53],i%2?teal:gold,white,1.5);
      });
      dial(c,0,0,r*.64*f,-p*9);
    }
    if(k==='jet'){
      for(let i=-4;i<=4;i++){
        const x=i*r*.21,h=(155-Math.abs(i)*22)*(1-p*.55);
        poly(c,[x-19,0,x*.6,-h*.36,x*.4,-h,x+11,-h*.27,x+25,0],fade(c,-h,0,gold,orange,ruby),white,2);
      }
    }
    if(k==='orbital'){
      const w=(e.n===1?103:69)*f;
      box(c,-w,-450,w*2,450,'#ff7416a9');
      box(c,-w*.63,-450,w*1.26,450,'#ffdc47');
      box(c,-w*.3,-450,w*.6,450,white);
      for(let i=-5;i<=5;i++){
        const x=i*r*.18,y=-(i*i*77+350*p)%375;
        box(c,x,y,4,65,i%2?gold:white);
      }
      ring(c,0,-395*p,r*.72,white,5,.2);glow(c,0,-10,r*1.46,'#fff9a9ee',.39);
    }
    if(k==='strings'){
      const w=r*(1-p*.91),dy=(e.n-2)*13;
      for(const d of [-1,1]){
        for(let i=0;i<5;i++){
          const y=-15-i*46+dy;
          const strand=[d*w,y,-d*w,-205+i*38-dy];
          line(c,strand,'#fa124dc2',6);line(c,strand,white,1.6);
          gem(c,d*w,y,5,coral);
        }
      }
      glow(c,0,-91,118,'#ff32559a');
    }
    if(k==='eddy'){
      for(let i=0;i<7;i++){
        const q=(i*.17+p)%1,y=-13-q*140,x=Math.sin(q*5+17*t)*25;
        ring(c,x,y,r*(1-q*.7),i%2?'#c4fffe':sea,8*(1-q)+.5,.2);
        shine(c,x+Math.sin(i*2)*r*.72,y,6,white);
      }
    }
    if(k==='seed'||k==='garden'){
      const offset=k==='garden'?(e.n%2?1:-1):0;
      for(let i=-2;i<=2;i++){
        const h=(k==='garden'?164:110)+37*Math.cos(i*3+offset);
        tendril(c,r*i*.39,h*Math.min(1,p*6),i+offset+t*2,i%2?rose:'#ff69ae');
      }
    }
    if(k==='well'||k==='repel'||k==='eclipse'){
      c.translate(0,k==='eclipse'?-124:-56);
      const scale=k==='repel'?.56:.91;
      c.scale(1,scale);glow(c,0,0,r*1.36,'#a425ffc2');
      radial(c,14,t,i=>{
        const d=r*(spread*.74+(i%3)*.12);
        poly(c,[-8,-d,1,-d-35,7,-d,0,-d+43],i%2?indigo:coral,white,1.4);
      });
      ring(c,0,0,r*spread,white,5*f);
      if(k!=='repel')singularity(c,0,0,r*.55*f,-t*2);
    }
  }
  return {arms,missile,aura,windup,effect};
}
