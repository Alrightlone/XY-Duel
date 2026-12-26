'use strict';
// Articulated fighters. Poses are solved in game units relative to a grounded heel.
// The smaller drawing surface gives the character layers a common pixel grid.
const Humans=(()=>{
  const PI=Math.PI, TAU=2*PI, floor=450, grid=.75, ink='#070c24', snow='#fffce5',
    gold='#ffbb37', pale='#fff48d', bronze='#a25329', steel='#a2bcdf', sky='#ccfaff';
  // Textile, shadow, plate, bevel, undercoat, trim. Each character also uses their
  // roster tint for ability light, visors and silhouette accents.
  const tones={
    X:['#2364ef','#19348e','#a9c8ed','#edfeff','#375395','#39e8ff'],
    Y:['#e22c44','#7d112f','#b33235','#ff8e66','#560f27','#ffba39'],
    V:['#13c77a','#08736a','#355370','#7492a6','#12263d','#77ff84'],
    T:['#8542d6','#4b238e','#985eda','#dfadff','#462876','#ffbf37'],
    A:['#ee4021','#99142a','#8f3545','#ff8852','#421d36','#ffd74e'],
    F:['#3387f5','#3744a7','#8edfff','#efffff','#345782','#8afff5'],
    R:['#039e72','#005857','#ffa51a','#fff789','#b86313','#44f49e'],
    S:['#e3267a','#81176e','#c43a83','#ffa7db','#632352','#ffd466'],
    C:['#10b5c7','#14558c','#bb7146','#ffd975','#713c2e','#ffda71'],
    M:['#ff8415','#a2371e','#ef7016','#ffe085','#873a31','#80f7fa'],
    P:['#673fbc','#311864','#9762ea','#edd0ff','#412593','#ed8fff'],
    K:['#dc2436','#851736','#eee0c6','#fffceb','#755658','#ef344b'],
    B:['#e13324','#891a22','#e23c26','#ffab43','#8d2635','#ffd452'],
    D:['#1c83df','#203c95','#209ad1','#9ffff9','#134289','#ffd467'],
    H:['#63c43b','#0c7771','#35b586','#b9ff79','#145850','#ff78b9'],
    Z:['#68208e','#281454','#444683','#a689f1','#23234d','#ff4166'],
    L:['#fff8cc','#e9b972','#ff7730','#ffffd9','#a44628','#ff511e'],
    N:['#1955a7','#152344','#186b9f','#97f2ff','#16234b','#3ee8ff'],
    G:['#bc762d','#69352a','#ac6531','#ffc359','#56313a','#fff56c'],
    W:['#39d69f','#097d81','#d5fff8','#ffffff','#166687','#fff599'],
    E:['#944ddd','#441e76','#f4b037','#ffffce','#703039','#ffc539'],
    J:['#f0fff0','#297e82','#93e6cf','#ffffff','#153949','#1bccc5'],
    O:['#fff9d4','#c96826','#fff5c4','#ffffff','#955635','#ffae17'],
    Q:['#ff86a1','#a62d70','#6eefdf','#ffefed','#61215c','#5dfff4'],
    U:['#29223f','#110f2b','#737683','#fff4cb','#37234c','#6dff95'],
    I:['#246bdf','#28296a','#3870ed','#acf9ff','#232153','#4bf7ff']
  };
  const heavy='XTRMZGOI', caster='AFSPKHLNEJQU';
  let board, pen;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const mix=(a,b,f)=>a+(b-a)*f;
  const ease=x=>{const n=clamp(x);return n*n*(3-2*n)};
  function poly(fill,pts,edge=ink,width=3.4){
    const c=pen;
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke();}
  }
  function shape(col,...pts){poly(col,pts,null);}
  function line(col,width,...pts){
    const c=pen;c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }
  function box(x,y,w,h,col){pen.fillStyle=col;pen.fillRect(x,y,w,h);}
  function disc(x,y,r,col,edge=ink,w=2.8){
    const c=pen;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  function gem(x,y,r,color,edge=ink){
    poly(color,[x-r,y,x,y-r*1.28,x+r,y,x,y+r*1.28],edge,2.4);
    shape(snow,x-r*.65,y,x,y-r*.93,x+.5,y-.1);
  }
  function local(x,y,angle=0){
    pen.save();pen.translate(x,y);if(angle)pen.rotate(angle);
  }
  function end(){pen.restore();}
  function glitter(x,y,r,color){
    shape(color,x-r,y,x-1.8,y-1.8,x,y-r*1.25,x+1.8,y-1.8,x+r,y,x+1.8,y+1.8,x,y+r*1.25,x-1.8,y+1.8);
    box(x-1,y-1,2.4,2.4,snow);
  }
  // For each grip or ankle solve the two limb bones with the given bend sign.
  // Short reaches tuck the joint in toward the body.
  function joint(p,q,l,facing){
    const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.max(.1,Math.hypot(dx,dy));
    const bend=Math.sqrt(Math.max(0,l*l-d*d/4))*facing/Math.max(d,l*.52);
    return [(p[0]+q[0])/2+dy*bend,(p[1]+q[1])/2-dx*bend];
  }
  function bone(p,q,r,col,light){
    const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.max(3,Math.hypot(dx,dy));
    local(p[0],p[1],Math.atan2(-dx,dy));
    poly(col,[-r,-2,r,-2,r*.76,d+2,-r*.76,d+2]);
    shape(light,-r*.68,0,r*.3,0,-r*.12,d*.63,-r*.56,d-1);
    end();
  }
  // Palm and weapon targets relative to the chest, followed by wrist rotation.
  // The last ten fighters use these both for anticipation and for the follow-through.
  const stance={
    L:[30,12,-14,16,.14,.88], N:[26,15,1,25,.95,.85],
    G:[35,22,-22,19,.08,.9], W:[31,14,-30,11,.91,.79],
    E:[31,18,-8,4,.37,.94], J:[26,13,-19,19,.81,.86],
    O:[33,10,-22,12,.6,.84], Q:[34,17,-18,12,.67,.86],
    U:[34,12,-10,23,.46,.87], I:[24,18,-18,22,1.27,.85]
  };
  function flourish(id,k,u,cast,cut,wind){
    const beat=Math.sin(PI*u),flick=Math.sin(TAU*u),swing=ease(u/.4);
    // Large motions change the leading hand; quiet spells use the other palm.
    switch(id){
      case 'L':
        if(k===0)return [30+11*cast,12-14*cast,-25,14,.1+.48*cut];
        if(k===1)return [31,8-29*cast,-17,11,.06+1.24*swing];
        if(k===2)return [19,15,12+6*cast,17,.19*cast];
        return [31,6-35*cast,-23,-18*cast,.19-.29*cast];
      case 'N':
        if(k===1)return [33,9-31*cast,-8,16,.92-.79*cast];
        if(k===2)return [31,15,2,22,1.22];
        return [22+19*beat,19-28*flick,-7+13*cut,15,.28+(k===3?1.77:1.49)*swing];
      case 'G':
        if(k===0)return [28+21*cut,17,-28,13,.17+.14*wind];
        if(k===2)return [32+16*cast,14,17,21,-.13-.22*cast];
        return [37,-16+44*swing,k===3?-32:0,12+9*swing,-.5+.61*swing];
      case 'W':
        if(k===1)return [27+12*beat,23-40*swing,-30,17,1.98-2.31*swing];
        if(k===2)return [34,-4-14*cut,-34,-13*cut,.82-.48*cut];
        return [21+19*cut,-11+23*swing,-31,9-22*cut,.08+1.72*swing];
      case 'E':
        if(k===0)return [18,26,4+36*cut,15-19*cut,.84];
        if(k===2)return [24,22,22,8,.08];
        return [35,12-(k===3?38:27)*cast,-11+30*beat,8-11*beat,.29+flick*.65];
      case 'J':
        if(k===2)return [-24,15,-30,3,-1.12];
        if(k===3)return [31+7*Math.sin(4*PI*u),6+16*Math.cos(4*PI*u),-29,11,.83+.58*Math.sin(6*PI*u)];
        return [23+18*beat,9-15*flick,-31,14,k===1?1.96-1.65*swing:-.23+2.27*swing];
      case 'O':
        if(k===0)return [26+18*cut,17-18*cut,-26,5,1.42*cut];
        if(k===2)return [30,13,-22,4,.97+1.47*flick];
        return [30-3*cast,7-40*cast,k===3?-5:-27,k===3?-31*cast:-4,.81-.72*cast];
      case 'Q':
        if(k===2)return [34,14,-28,4,1.7-1.27*cut];
        if(k===1)return [28,7-15*cast,-7,19,.66-.44*cast];
        return [31+9*cut,5-13*flick,-29,9+14*flick,.14+(k===3?1.21:.86)*swing+.39*flick];
      case 'U':
        if(k===1)return [28+19*cut,16-10*cut,-28,16,.4+1.05*cut];
        return [23+19*beat,-22+37*swing,-17,17,-.61+(k===3?2.23:1.84)*swing];
      case 'I':
        if(k===1)return [35,14-25*beat,-23,22,1.04+1.04*swing];
        if(k===3)return [31,6-34*cast,12,3,.88-.81*cast];
        return [10+32*cut,20-25*cut,-20,21,2.04-(k===2?.9:1.45)*swing];
    }
  }
  // Time remaining on the gameplay action is the animation clock. Hit stop,
  // pause and training replays therefore hold the same pose as the collision.
  function pose(a,t,dead){
    const id=a.h.id,bulk=heavy.includes(id),robe=caster.includes(id);
    const knocked=(a.flash>0||a.stun>0)&&!a.guard&&!a.shield;
    const run=!!a.move && a.y>=floor-1&&!a.guard&&!dead&&!knocked;
    const fly=a.y<floor-1||a.vy<0;
    const dir=a.move*a.dir,phase=t*(id==='V'?18:bulk?13:15);
    const breath=Math.sin(t*3.35+a.side*1.7),stride=Math.sin(phase);
    const fidget=Math.max(0,Math.sin(t*1.26+a.h.index*2.9+a.side*3))**6;
    const action=a.anim>0&&!knocked&&!dead&&!a.guard?a.action:-1;
    const elapsed=action<0?0:clamp(1-a.anim/(action===3?.5:.29));
    const power=action===3,ready=action>=0;
    const cut=ready?ease(elapsed/.29)*(1-ease((elapsed-.43)/.57)):0;
    const wind=ready?(1-ease(elapsed/.26)):0;
    const cast=ready?ease(elapsed/.14)*(1-ease((elapsed-.53)/.47)):0;
    const fall=clamp((a.vy+230)/650),bounce=run?Math.abs(stride):0;
    let hip=[0,-45+breath*1.55],tilt=.11+breath*.018,spin=0;
    let front=[24,-5],back=[-22,-5],scale=1;
    if(bulk){front[0]+=3;back[0]-=2;hip[1]+=1;}
    if(id==='V'){hip[1]+=6;tilt=.31;front[0]+=3;back[0]-=6;}
    if(robe){front[0]-=6;back[0]+=6;tilt=.02;}
    if(id==='B'){hip[1]+=3;back[0]-=5;tilt=.19+Math.sin(t*6)*.08;hip[0]+=Math.sin(t*6)*3;}
    if(id==='T'||id==='Z')scale=1.09;
    if(id==='M'||id==='C'||id==='H')scale=.94;
    if(id==='L')scale=.92;
    if(id==='G'){scale=1.14;hip[1]+=4;front[0]+=3;back[0]-=7;}
    if(id==='W'||id==='I'){hip[1]+=3;tilt=.19;back[0]-=6;}
    if(id==='N'||id==='E'||id==='U'){scale=1.05;front[0]+=5;back[0]-=6;}
    if(id==='Q'){hip[0]+=breath*3;tilt=-.13;front[0]+=6;}
    if(run){
      hip[1]=-43-bounce*5;hip[0]=dir*2;tilt=.18+dir*(id==='V'?.49:.26);
      const foot=(s,cos)=>[s*27*dir-2*dir,-5-23*Math.max(0,cos)];
      front=foot(stride,Math.cos(phase));back=foot(-stride,-Math.cos(phase));
    }
    if(fly){
      hip=[0,-40+4*fall];tilt=.22-.34*fall+dir*.18;
      front=[14+12*fall,-24+15*fall];back=[-22+9*fall,-8-11*fall];
      if(a.glide){
        tilt=.62;front=[17,-16];back=[-34,-9];hip[1]=-40+breath*4;
      }
    }
    if(ready){
      const weight=robe?.45:1;
      tilt+=weight*(cut*.34-wind*.35);hip[0]+=weight*(cut*8-wind*4);hip[1]+=weight*(cut*4+wind*1.5);
      if(power){hip[1]-=7*cast;tilt-=.35*cast;}
      if(!fly&&!run){front[0]+=5*cut;back[0]-=3*cut;}
    }
    if(ready&&action===2){
      if(id==='Y')spin=-TAU*ease(elapsed/.96);
      if(id==='R')tilt-=.62*cut;
      if(id==='M'||id==='A')tilt-=.5*cast;
      if(id==='K'||id==='P')tilt+=.32*cut;
    }
    if(ready&&action===1&&'THPD'.includes(id))tilt-=.4*cut;
    if(ready&&id==='G'&&(action===1||power)){hip[1]+=12*cut;tilt+=.18*cut;}
    if(ready&&id==='I'&&action===2){hip[1]+=9*cut;tilt+=.46*cut;}
    if(ready&&id==='Q'&&action===2)tilt-=.39*cut;
    if(ready&&id==='W'&&power)tilt+=.58*cast;
    if(ready&&id==='O'&&power)tilt-=.09*cast;
    if(a.guard||a.parry>0){hip=[-2,-34];tilt=.33;front=[21,-5];back=[-24,-5];}
    if(knocked){tilt=-.42;hip=[-5,-39];front=[21,-6];back=[-22,fly?-16:-5];}
    if(a.dash>0){
      tilt=.79;hip=[-3,-31];front=[22,-5];back=[-46,-6];
      if(id==='V')spin=TAU*ease(elapsed/.85);
      if(id==='D'){tilt=.22;hip=[0,-38];front=[26,-9];back=[-30,-6];}
      if(id==='N'){tilt=.14;hip=[2,-39];front=[26,-8];back=[-31,-6];}
    }
    // Defeat drops the shoulder and helmet onto the floor.
    if(dead){hip=[-4,-16];tilt=-1.45;front=[39,-7];back=[17,-6];}
    const chest=[hip[0]+Math.sin(tilt)*23,hip[1]-Math.cos(tilt)*23];
    const head=[chest[0]+Math.sin(tilt)*18+3,chest[1]-Math.cos(tilt)*20-3+(id==='T'?2:0)];
    const lean=dead?-.87:a.guard?.26:knocked?-.39:tilt*.42+breath*.018;
    // Off hand and leading hand positions are chest-relative. The blade, bow
    // or spell focus is attached to the solved wrist in the same local space.
    let grip=[29,16],off=[-16,20],angle=.7+breath*.05,weaponScale=.72,pull=0;
    if(id==='Y'){grip=[42,12];off=[11,8];angle=.39;weaponScale=.8;}
    if(id==='V'){grip=[31,14];off=[-32,15];angle=1.00;}
    if(id==='T'){grip=[31,20];off=[13,25];angle=1.06;weaponScale=.8;}
    if(id==='R'||id==='D'){grip=[26,14];off=[-4,22];angle=1.1;weaponScale=.81;}
    if(id==='A'||id==='P'){grip=[34,16];off=[-17,13];angle=.49;weaponScale=.82;}
    if(id==='F'||id==='H'){grip=[36,11+3*breath];off=[-22,17];angle=(id==='F'?1.14:.69)+.12*breath;}
    if(id==='S'){grip=[30,24];off=[12,10];angle=.72;weaponScale=.77;}
    if(id==='K'){grip=[37,10+2*breath];off=[-20,7];angle=.84;}
    if(id==='B'){grip=[30,-3+2*breath];off=[4,-3-2*breath];angle=.11;}
    if(id==='C'){grip=[30,10];off=[-18,18];angle=.68;}
    if(id==='M'){grip=[31,10];off=[13,18];angle=1.28;}
    if(id==='Z'){grip=[33,4-4*breath];off=[-25,21];angle=.62;}
    if(stance[id]){
      const [gx,gy,ox,oy,rot,s]=stance[id];
      grip=[gx,gy];off=[ox,oy];angle=rot;weaponScale=s;
    }
    // Short idle cycles are offset so mirror matches do not move in lockstep.
    if(!run&&!fly){
      grip[1]+=breath*1.5;
      off[1]-=breath*1.5;
      if('XTRD'.includes(id)){angle-=fidget*.32;grip[1]-=fidget*5;}
      if(id==='Y'){angle+=fidget*.32;grip[1]+=fidget*6;}
      if(id==='C'||id==='M'){angle-=fidget*.39;grip[1]-=fidget*9;}
      if(id==='B'){off[0]+=6*fidget;grip[1]-=fidget*6;}
      if('PAFHZ'.includes(id)){angle+=breath*.12;off[0]-=fidget*10;off[1]-=fidget*14;}
      if(id==='S'){off[0]+=fidget*18;off[1]-=Math.sin(t*13)*fidget*6;}
      if(id==='K'){off[0]-=fidget*8;angle+=Math.sin(t*7)*.14;}
      if(id==='V'){angle+=fidget*1.18;off[1]-=fidget*9;}
      if('LWQO'.includes(id)){angle+=breath*.13;grip[1]-=fidget*8;}
      if('NIJU'.includes(id)){angle-=fidget*.26;off[0]-=fidget*6;}
      if(id==='E'){off[1]-=fidget*11;angle+=.23*breath;}
      if(id==='G'){grip[0]+=fidget*6;off[1]-=fidget*8;}
    }
    if(run){
      grip[0]+=stride*8;grip[1]+=stride*7;
      off=[-10-stride*24,16-stride*7];angle+=stride*.18;
      if(id==='V'){off=[-33,7];grip=[-13+stride*12,24];angle=-1.9;}
      if(id==='X'){angle=1.17+stride*.22;}
      if(id==='W')off=[-31,13+stride*8];
      if(id==='I'){grip=[2+stride*7,26];angle=-1.8;off=[-26,9];}
    }
    if(fly){off=[-27,-5+fall*20];grip=[35,-4+fall*20];angle+=fall*.58-.06;}
    if(a.glide){off=[-33,1+breath*7];grip=[39,11];angle=1.67+breath*.18;}
    if(ready){
      const restGrip=grip,restOff=off,restAngle=angle;
      const reverse=!!(a.combo%2)&&action===0;
      const reach=power?cast:cut;
      if(stance[id]){
        const [gx,gy,ox,oy,rot]=flourish(id,action,elapsed,cast,cut,wind);
        grip=[gx,gy];off=[ox,oy];angle=rot;
      }else if(id==='Y'){
        const shot=power?-.8*cast:fly?.32:0;
        angle=shot+.15*(1-cast);pull=action===1?11*(1+Math.cos(elapsed*PI*5)):15*wind+3*cut;
        grip=[33+11*cast,-2+shot*30];off=[grip[0]-31-pull*.8,grip[1]-shot*30];
      }else if(id==='X'||id==='T'){
        const up=reverse||power;
        const sweep=ease(elapsed/.29);
        angle=up?1.97+wind*.37-2.08*sweep:-.36-wind*.36+(id==='T'?2.15:2.48)*sweep;
        grip=[27+15*Math.sin(elapsed*PI),up?22-35*sweep:-20+38*sweep];
        if(id==='T'&&action>0){angle=.94-.78*cast;grip=[34,15-(action===2?10:42)*cast];}
        off=id==='T'?[grip[0]-12,grip[1]+8]:[-9-20*cut,18-5*cut];
      }else if(id==='R'||id==='D'){
        angle=1.45+(action===2?-1.75*cut:power?-.34*cast:0);
        grip=[21+22*reach-12*wind,13-11*reach-(action===2?19*reach:0)];
        if(action===1){angle+=wind*.48-cut*.66;grip=[42-18*cut,7+9*cut];}
        off=[grip[0]-25*Math.sin(angle),grip[1]+25*Math.cos(angle)];
      }else if(id==='V'){
        grip=[22+18*cut,13-26*cut];off=[-12-22*cut,15];
        angle=.45+cut*1.38;
        if(action===1){angle+=TAU*elapsed;off=[-23,12-27*cast];}
        if(power){angle=elapsed*TAU;off=[-35,-11];grip=[35,-7];}
      }else if(id==='M'){
        grip=[34-6*wind+5*cast,4-7*cast];off=[11,13];angle=1.58-wind*.32;
        if(action===1){off=[-25,-13*cast];angle+=.54*cast;}
        if(action===2){grip=[28,18];off=[-26,-9*cast];angle+=1.04*cast;}
        if(power){off=[-24,-18*cast];grip=[37,7-23*cast];angle-=.98*cast;}
      }else if(id==='B'){
        const left=power?Math.max(0,Math.sin(elapsed*PI*5))*cast:reverse?cut:0;
        const right=power?Math.max(0,-Math.sin(elapsed*PI*5))*cast:reverse?0:cut;
        const upper=a.punches===2?22:3;
        grip=[25+23*right-12*left,5-upper*right];off=[1+39*left,-3-upper*left];
        angle=-.55*right;
      }else if(id==='S'){
        angle=.75+.35*wind-.1*cast;grip=[33+6*cast,23-10*cast];
        const pluck=elapsed*TAU*(action===1?3:power?4:1);
        off=[20-13*Math.cos(pluck),9+8*Math.sin(pluck)];
      }else{
        grip=[32-3*wind+10*cast,10-27*wind-8*cast];
        off=[-20-5*cast,15+10*wind];
        angle=.37+.94*cast;
        if(action===1){grip=[34,9-25*cast];off=[-22+31*cast,10];angle=.92-.58*cast;}
        if(action===2){grip=[30+12*cast,8];off=[-17-21*cast,-4];angle=.4+1.31*cast;}
        if(power){grip=[32,12-35*cast];off=[-29,-17*cast];angle=.73-.5*cast;}
        if(id==='F')angle+=.53;
        if(id==='C')angle-=action===2?TAU*elapsed:0;
        if(id==='K'){
          const tug=Math.sin(elapsed*(power?6:2)*PI);
          off=[-25+16*cast,-2+tug*9];grip=[39,-1-cast*8-tug*10];angle=.79+tug*.37;
        }
      }
      // Follow-through settles into the current gait or landing rather than a
      // fixed final stance. A full turn is retained on spinning weapon attacks.
      const recover=ease((elapsed-.55)/.45);
      for(let k=0;k<2;k++){
        grip[k]=mix(grip[k],restGrip[k],recover);
        off[k]=mix(off[k],restOff[k],recover);
      }
      const turns=(id==='V'&&(power||action===1))?1:(id==='C'&&action===2)?-1:0;
      angle=mix(angle,restAngle+turns*TAU,recover);
      pull*=1-recover;
    }
    if(a.dash>0){off=[-36,-4];grip=[31,8];angle=1.62;}
    if(a.dash>0&&id==='N'){off=[-2,21];grip=[27,13];angle=1.25;}
    if(a.dash>0&&id==='U'){grip=[-6,23];angle=-1.31;}
    if(a.parry>0){grip=[25,-7];off=[29,13];angle=-.84;}
    if(a.guard){
      grip=[32,4];off=[18,-8];angle=.12;weaponScale*=.84;
      if('FTMSK'.includes(id))angle+=.45;
      if(id==='G'){grip=[36,13];weaponScale=1.03;}
    }
    if(knocked){grip=[25,24];off=[-25,0];angle=id==='U'?1.22:1.51;}
    if(id==='G'){
      // The tower shield artwork is tilted about the handle. Keep its toe
      // above the stone floor even when the carrier kneels to drive it down.
      angle+=.46;
      if(!fly)grip[1]=Math.min(grip[1],-chest[1]-28*weaponScale);
    }
    if(dead){
      grip=[11,5];off=[-5,6];angle=1.59;weaponScale*=.88;
      if(id==='Y'){grip=[22,-8];angle=1.57;}
      if(id==='T'){grip=[14,-9];angle=1.57;}
      if(id==='V')off=[-10,-5];
      if(id==='G'){grip=[19,-5];weaponScale=.61;}
      if(id==='L'||id==='O'||id==='Q'){grip=[16,-8];angle=1.21;}
      if(id==='U'){grip=[13,3];angle=1.54;}
    }
    return {id,bulk,robe,run,fly,hip,chest,head,lean,tilt,spin,front,back,scale,grip,off,angle,weaponScale,pull,
      phase,breath,cut,wind,cast,action,ready,power,knocked,dead};
  }

  // Ribbon sections share vertices, with a slower and larger wave at the tip.
  function ribbon(x,y,len,width,height,t,mid,dark,edge,beat=0){
    const up=[],inside=[],rim=[],lower=[];
    for(let i=0;i<=7;i++){
      const u=i/7,n=width*(1-.65*u+.14*Math.sin(u*7));
      const z=y-height*u+u*(Math.sin(5.3*t-8*u+beat)*6+Math.cos(t*3+u*4)*4);
      const dx=x-u*len;
      up.push(dx,z-n);rim.push(dx,z-n*.25);inside.push(dx,z+n*.2);lower.push(dx,z+n);
    }
    const flip=p=>{const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i],p[i+1]);return q};
    poly(dark,[...up,...flip(lower)],ink,3);
    poly(mid,[...up,...flip(inside)],null);
    line(edge,1.7,...up);
    if(width>=8)line(dark,1.6,...rim.slice(4,12));
  }
  function mantle(o,t){
    const {id,chest,head,coat,deep,accent,light,tint,run,dead}=o;
    const [x,y]=chest,[hx,hy]=head;
    const lift=dead?-3:o.fly?16:run?14:o.cast*14;
    if('XYTRAPDKZLNUO'.includes(id)){
      local(x,y+4,dead?1.44:(o.fly||run?.2:0));
      const flap=5*Math.sin(t*5+1),length=(id==='T'?52:44)+flap+lift*.85;
      poly(deep,[-6,-8,6,25,-13,45,-29,49-lift,-24,40-lift,-length,48-lift,-length+3,40-lift,-length-11,36-lift,-33,13-lift*.5,-20,-3]);
      shape(coat,-13,-5,-19,16,-length-4,34-lift,-length+12,32-lift,-26,24-lift*.55,-18,7,-21,32,-11,15);
      line(accent,2.5,-14,-6,-27,3,-34,15-lift*.55,-length-7,35-lift);
      if(id==='T'||id==='K'||id==='P'||id==='D'){
        line(light,2,-length+6,41-lift,-27,34-lift*.8,-22,42-lift,-9,39);
      }
      end();
    }
    if(id==='X'){
      ribbon(hx-2,hy-15,52+lift,9,1+lift*.3,t,'#17c6ff','#0666d0','#8fffff',1);
      ribbon(hx-1,hy-16,39+lift,5,9+lift*.25,t,'#25edff','#0b9bee',sky,1.7);
      ribbon(x-5,y-4,73+lift,6,1+lift*.23,t,coat,deep,tint,3);
    }
    if(id==='V'||id==='B'){
      ribbon(hx-8,hy-5,69+lift,4.2,7+lift*.4,t,coat,deep,tint,1);
      ribbon(hx-8,hy-4,57+lift,3.5,-15+lift*.4,t,deep,ink,coat,3.2);
    }
    if(id==='Y'){
      local(x-14,y+2,-.55);
      for(let j=-1;j<=1;j++){
        const off=j*6;
        box(off-1,-33+j*2,3,35,bronze);
        poly('#fff5c7',[off-3,-22+j*2,off-4,-39+j*2,off+4,-31+j*2,off+2,-17+j*2],ink,2);
      }
      poly('#7b2740',[-9,-6,9,-6,8,27,-8,27]);box(-10,-5,20,5,gold);end();
      ribbon(x-9,y-3,68+lift,7,6+lift*.5,t,'#e71830','#720829','#ff8763');
    }
    if('FMSHKC'.includes(id)){
      const [a,b,d]=id==='F'?['#dcf5ff','#7594dc',snow]:id==='M'?['#ffcc48','#d65b26','#fff8b1']:id==='H'?['#7fed8f','#137b66','#daff81']:id==='K'?['#292456','#0e1029','#767da5']:id==='C'?[coat,deep,tint]:['#ef327f','#71116c','#ffaad3'];
      const pony=id==='M'||id==='K';
      if(pony){disc(hx-19,hy-16,8,a);disc(hx-13,hy-15,4,accent);}
      const count=pony?2:3;
      for(let i=0;i<count;i++)ribbon(hx-10,hy-(pony?15:1)+i*5,39+i*7+lift,10-i*1.5,dead?8:-27-i*5+lift,t,a,b,d,1.9+i);
      if(id==='M')box(hx-20,hy-18,7,9,'#f13d28');
      if(id==='K'){
        disc(hx-15,hy-18,9,a);
        line(gold,3,hx-30,hy-24,hx-7,hy-17);
        line(accent,2,hx-29,hy-23,hx-32,hy-9+3*Math.sin(t*5));
      }
      if(id==='S')ribbon(x-2,y-6,80+lift,4,8+lift*.35,t,coat,deep,light,3.5);
    }
    if(id==='P'||id==='D'||id==='Z'){
      ribbon(hx-7,hy-5,64+lift,7,0+lift*.55,t,coat,deep,tint,1);
      ribbon(hx-7,hy-5,57+lift,4.5,14+lift*.55,t,deep,ink,tint,3);
      if(id==='D')ribbon(hx-9,hy,42+lift,6,-10+lift*.4,t,'#135ac1',deep,'#63e9ff',2);
    }
    if('LINOQJ'.includes(id)){
      const [hair,low,hi]=locks[id],tie=id==='L'||id==='I';
      const root=hy-(tie?15:4),length=tie?55:39;
      if(tie)disc(hx-18,root,9,hair);
      for(let i=0;i<(tie?2:3);i++){
        const curl=(id==='O'||id==='Q')?7*Math.cos(t*5+i):0;
        const delay=t+(id==='O'||id==='Q'?i*.17:0);
        ribbon(hx-10,root+i*6,length+i*6+lift,10-i*1.6,dead?9:-28-i*7+lift+curl,delay,hair,low,hi,i*1.8);
      }
      if(tie)box(hx-18,root-6,5,11,'#f83541');
    }
    if(id==='L'){
      ribbon(x-8,y-6,61+lift,5,2+lift*.3,t,'#ff5327','#b52136','#ffc547');
      ribbon(x-8,y-6,46+lift,4,-10+lift*.3,t,'#ee2d29','#bc172d','#ffd04c',1.7);
    }
    if(id==='I'){
      ribbon(hx-11,hy-6,69+lift,4,5+lift*.4,t,'#ff193a','#910932','#ff8125');
      ribbon(hx-11,hy-5,56+lift,3,17+lift*.45,t,'#e21546','#890d49','#ff6245',2);
      // Lacquered saya, linked to the hip rather than the striking wrist.
      local(...o.hip,.29+o.tilt*.23);
      poly('#182652',[-67,-4,8,-4,8,4,-67,4],ink,2.5);
      box(-66,-4,6,8,gold);box(-41,-3,3,6,'#28e6ff');box(-12,-5,8,10,gold);end();
    }
    if(id==='W'){
      local(x-10,y,Math.sin(t*(o.fly?15:6))*(o.fly?.37:.13)+o.cut*.31);
      for(let j=0;j<4;j++){
        const length=50-j*5+(o.fly?18:0);
        local(-2,6,.86-j*.36);
        poly(j%2?sky:snow,[0,-4,-length*.68,-6,-length,-12,-length+6,0,-length*.6,9,-6,11],ink,2.5);
        shape('#64d6c8',-length+6,-3,-5,4,-12,9,-length*.65,6);
        end();
      }
      end();
    }
    if(id==='J'||id==='Q'||id==='E'){
      for(let j=0;j<2;j++)ribbon(x-8,dead?y:y+20,47+j*14+lift,4+j*2,dead?2:-20+j*16+lift*.4,t,
        j?coat:deep,deep,j?accent:light,j*3);
      if(id==='J')ribbon(hx-9,hy-17,54+lift,4,-8+lift*.4,t,deep,ink,accent);
    }
    if(id==='G'){
      ribbon(x-10,y-3,66+lift,7,9+lift*.35,t,'#eb2c23','#8b1025','#ff7451');
      ribbon(x-12,y+3,57+lift,5,-15+lift*.35,t,'#c51523','#6f0f1d','#ff5840',2);
      local(x-8,y+(dead?-7:6),dead?.27:o.tilt);
      poly(o.trim,[-15,-24,-26,-16,-30,8,-20,22,2,27,8,-20]);
      for(let j=0;j<3;j++){
        local(-13-j*5,-12+j*11,-.8-j*.24);
        poly(o.metal,[-10,6,-10,-9,1,-23,9,-14,8,7]);
        shape(light,-8,-9,1,-21,0,-11,-3,-1);
        line(accent,2,3,-15,0,-7,4,-2);end();
      }
      end();
    }
    if(id==='U'){
      for(let i=0;i<3;i++)ribbon(x-9,y+11+i*6,52+i*7+lift,5,-12+i*14+lift*.4,t,coat,deep,accent,i);
    }
    if(id==='C'){
      local(x-17,y+4,-.23);
      poly(bronze,[-14,-10,11,-10,13,19,-15,21]);box(-13,-8,6,24,gold);box(-10,-12,14,5,accent);
      disc(-6,4,12,gold);disc(-6,4,8,ink);line(tint,2.6,-6,-2,-6,4,-1,6);end();
    }
    if(id==='M'){
      local(x-18,y,-.33);poly(o.trim,[-10,-13,9,-13,13,24,-13,24]);
      box(-9,-8,11,22,coat);box(-8,-9,12,4,accent);box(-14,-13,5,29,ink);
      box(-8,-20,7,8,steel);box(-12,-21,14,4,ink);box(-11,-2,7,6,tint);
      if(o.action===2){
        const jet=o.cast*(26+7*Math.sin(48*t));
        shape('#fc482c',-11,25,-14,28+jet*.72,-6,24+jet*.6,1,29+jet,8,25);
        shape(pale,-7,25,-9,26+jet*.48,-3,25+jet*.34,1,27+jet*.67,4,25);
        box(-6,24,9,5,sky);
      }
      end();
    }
    if(!dead&&(id==='Z'||id==='P')){
      local(hx-6,hy+12,t*(id==='Z'?1:-.73));
      const n=id==='Z'?6:4,r=id==='Z'?37:31;
      for(let j=0;j<n;j++){pen.rotate(TAU/n);gem(0,-r,3.9,id==='Z'?accent:light,deep);}
      end();
    }
  }

  function legs(o,forward){
    const {id,hip,bulk,mass,deep,metal,light,trim,coat,accent}=o;
    const d=forward?1:-1,r=(bulk?7.2:5.8)*mass,h=[hip[0]+d*6,hip[1]+1];
    const foot=forward?o.front:o.back;
    const knee=joint(h,foot,23.7,1);
    if(!o.fly)knee[1]=Math.min(knee[1],-9);
    bone(h,knee,r+1,forward?deep:'#111938',forward?coat:deep);
    // Knee cup, articulated greave and articulated toe.
    const dx=foot[0]-knee[0],dy=foot[1]-knee[1];
    const len=Math.max(6,Math.hypot(dx,dy));
    local(knee[0],knee[1],Math.atan2(-dx,dy));
    const greave=bulk?metal:id==='B'?'#a64931':id==='Y'||id==='C'?'#78363a':deep;
    poly(forward?greave:trim,[-r-1,1,r+1,1,r*.64,len,-r*.73,len]);
    shape(forward?light:metal,-r*.65,3,1,4,-r*.24,len-2,-r*.72,len-2);
    box(-r,3,r*2,3,forward?accent:deep);
    box(-r*.85,len-6,r*1.7,2,forward?trim:ink);
    poly(forward?metal:trim,[-r,-1,0,-6,r+2,-3,r,3,1,7,-r,4],ink,2.4);
    if(forward)line(light,2,-r+1,0,0,-3,r,-2);end();
    local(foot[0],foot[1],o.fly?.42:0);
    poly(forward?trim:'#151b37',[-7,-6,5,-6,9,-2,14,0,15,4,-8,4],ink,3);
    shape(forward?metal:deep,-5,-4,4,-4,12,0,2,1,-6,-1);
    if(forward)box(6,-2,5,2,light);
    end();
  }

  function tunic(o,t){
    const {id,hip,bulk,robe,coat,deep,tint,accent,trim,light,metal}=o;
    local(...hip,o.tilt);
    const w=id==='G'?21:bulk?16:12;
    // Outer robe, front and rear tails move apart as the knees rise.
    if(robe||'CDYOW'.includes(id)){
      const hem=robe?36:21,wind=o.run?17:o.fly?14:0;
      const tail=9+Math.sin(t*5)*4+wind;
      poly(deep,[-w,0,w,0,w+3,hem-8,6,hem+1,-4,hem-4,-w-tail,hem-5-wind,-w-6,9]);
      shape(coat,-w+1,3,-1,2,-12,hem-8,-w-tail+4,hem-7-wind,-w-4,10);
      line(accent,2,-w-tail+5,hem-7-wind,-9,hem-4,0,hem-12);
      poly(id==='F'||id==='K'?light:coat,[1,0,w+1,-1,w+6,hem-7,10,hem-2],ink,2.6);
      line(accent,2,7,3,10,hem-6,15,hem-8);
      if(id==='P'||id==='F'||id==='S')gem(1,hem-7,3,tint);
      if(id==='S')bloom(-12,hem-16,4.2);
      if(id==='H')bloom(-9,hem-13,4);
      if(id==='L')star(-11,hem-15,5);
      if(id==='Q')for(let i=0;i<4;i++)disc(-15+i*8,hem-10+Math.sin(i)*3,2.4,snow,trim,1.3);
      if(id==='U')shape(ink,-w,hem-8,-w+3,hem-17,-w+6,hem-5,-2,hem-12,-4,hem-3);
      if(id==='J'){
        for(let j=0;j<4;j++)disc(-13+5*j,hem-10-j*3,4-j*.6,j===1?trim:ink,null);
      }
      if(id==='K'){
        shape(light,-11,4,-4,2,-12,hem-7,-w-tail+8,hem-7-wind);
        line(accent,2,-11,5,-15,hem-8);
      }
    }
    poly(trim,[-w,-29,-4,-33,8,-32,w,-25,w-3,-4,w,4,0,8,-w-3,3,-w,-11,-w-4,-20]);
    if(bulk){
      poly(metal,[-w,-25,w,-25,w+2,-13,3,-6,-w+1,-11],ink,2);
      shape(light,-w+2,-22,2,-26,w-3,-22,0,-18,-6,-12);
      shape(trim,1,-17,w-2,-20,w,-13,3,-9);
      line(accent,2.5,-12,-11,2,-6,13,-13);
      if(id==='G'){
        line(ink,5,-16,-22,-5,-19,-9,-13,-1,-8,7,-16,11,-13,18,-22);
        line(accent,2.5,-16,-22,-5,-19,-9,-13,-1,-8,7,-16,11,-13,18,-22);
      }
      for(const k of [-1,1]){
        local(k*10,2,-k*.27);
        poly(metal,[-8,-3,7,-3,7,8,0,12,-8,8],ink,2.5);
        shape(trim,-7,3,7,2,6,8,0,10,-7,7);
        line(accent,2,-6,3,0,6,6,3);
        end();
      }
    }else{
      poly(coat,[-w-1,-27,w,-25,w-1,-9,0,-2,-w,-7],ink,2);
      shape(deep,-w,-17,w,-21,5,-3,-6,-4);
      line(id==='B'?'#ffe5ab':accent,3.4,-w,-23,2,-9,w,-18);
      if(id==='Y'||id==='C')line('#7a392c',5,-w,-3,w,-25);
      if(id==='K'||id==='F')shape(light,-10,-24,8,-23,-1,-12);
    }
    box(-w,-5,2*w,8,ink);box(-w,-4,w*2,3,bulk?gold:accent);
    gem(3,0,4.8,accent);gem(3,-18,4.5,tint);
    // Scarf or fur collar anchors the animated fabric behind the shoulders.
    if(id==='L'||id==='G'){
      poly(id==='G'?'#ce2421':accent,[-18,-32,17,-32,15,-25,2,-16,-18,-26]);
      line(id==='G'?'#ff6d3e':'#ffbd42',3,-13,-28,3,-24,11,-28);
    }else if(id==='E'){
      for(let i=0;i<7;i++){
        const x=i*5.4-15,y=-25+16*Math.sin(PI*i/6);
        disc(x,y,3.8,gold,ink,1.7);disc(x-1,y-1,1.4,snow,null);
      }
    }else if('TFS'.includes(id)){
      poly(id==='T'?'#f7ddff':'#fff6df',[-20,-28,-14,-34,-7,-30,-3,-33,5,-31,13,-34,18,-30,14,-23,8,-26,5,-20,0,-24,-7,-21,-14,-25,-19,-22],ink,2.8);
    }else{
      poly(coat,[-16,-31,12,-32,15,-26,7,-22,-7,-23,-17,-25]);
      shape(tint,-15,-29,6,-30,13,-28,-8,-26);
    }
    end();
  }


  function bloom(x,y,w){
    local(x,y,.2);
    for(let i=0;i<5;i++){pen.rotate(TAU/5);disc(0,-w*.69,w*.54,'#ff7cbe','#af2364',1.3);}
    disc(0,0,w*.48,pale,'#ff4662',1.2);end();
  }
  function helm(o){
    const {id,metal,light,accent,trim,tint}=o;
    const edge=id==='Z'?accent:id==='X'?tint:gold;
    const mask=id==='R'?'#692c12':id==='X'?'#143572':trim;
    if(id==='T'){
      poly(gold,[7,-12,20,-23,24,-34,29,-22,22,-10,16,-3]);
    }
    if(id==='R'||id==='Z'){
      for(const k of [7,-11]){
        local(k,-12,.16);
        poly(mask,[-6,4,-14,-18,-25,-23,-9,-22,7,-1]);
        shape(light,-23,-22,-10,-20,4,-2,-11,-14);
        end();
      }
    }
    if(id==='X'){
      poly('#2383f4',[-14,-16,-22,-20,-10,-29,5,-28,16,-13,4,-8]);
      shape('#64f8ff',-18,-20,-8,-27,4,-26,12,-16,2,-20);
    }
    poly(mask,[-19,-10,-10,-19,6,-21,17,-13,21,-3,16,1,17,10,7,17,-6,14,-17,6]);
    poly(metal,[-18,-10,-10,-19,6,-21,16,-13,21,-4,4,-6,-6,-4,-9,9,-19,3]);
    shape(light,-15,-12,-8,-17,4,-19,12,-13,-1,-15,-6,-7,-16,-5);
    shape(ink,-9,-7,20,-6,16,3,18,10,6,15,-7,8);
    shape(mask,-19,-5,-7,-11,-10,8,-16,5);
    const bottom=id==='R'?26:19;
    poly(metal,[-8,0,6,6,bottom,1,bottom-3,11,7,17,-8,10],ink,2.6);
    shape(light,-5,4,6,8,bottom-1,3,bottom-3,8,6,11);
    shape(mask,-8,3,5,9,6,15,-6,10);
    line(edge,3,-11,-8,5,-5,18,-7);
    shape(id==='T'?tint:edge,-4,-4,8,-1,17,-4,14,1,6,4,-4,0);
    box(6,0,7,2,snow);
    if(id==='X'){
      poly(metal,[-6,-8,10,-24,18,-7,9,-5],trim,2.2);
      shape(sky,10,-22,16,-8,10,-7);
      for(let i=0;i<3;i++)line(ink,2,-3+i*4,7+i,-3+i*4,10+i);
      disc(-12,-1,5,trim);disc(-12,-1,2,light,null);
    }else if(id==='T'){
      poly(gold,[-13,0,-25,-6,-33,-19,-31,-32,-21,-18,-10,-13,-6,-6]);
      shape(pale,-31,-30,-23,-17,-11,-11,-22,-11,-28,-16);
      shape(bronze,-26,-11,-10,-5,-13,-2);
      gem(7,-11,5,accent,bronze);
      for(let i=-1;i<=2;i++)line(ink,2.4,1+i*5,6+i%2,1+i*5,10+i%2);
      line(light,2.5,9,7,8,14);
    }else if(id==='R'){
      poly(gold,[-9,6,-26,1,-18,-3,-34,-16,-16,-12,-6,-7]);
      shape(light,-31,-14,-18,-11,-8,-5,-14,-4);
      line(pale,2,-18,-12,-13,-2,-11,3);gem(6,-11,5.5,accent,bronze);
      line(ink,2.6,10,10,16,8,21,8);
    }else{
      poly(metal,[-6,-5,-14,8,-23,-1,-33,-24,-17,-11,-14,-23]);
      shape(light,-31,-20,-15,-7,-12,-1,-19,-4);
      poly(ink,[1,-6,-1,-20,5,-30,10,-15,7,-6],trim,2);
      glitter(5,-13,7,accent);
      glitter(5,-13,3,snow);
      line(accent,2,-18,-3,-14,3,-9,-5);
    }
  }
  function hood(o,t){
    const {id,coat,light,deep,tint,accent}=o;
    const portal=id==='P';
    poly(deep,[-24,-3,-27,-15,-19,-13,-20,-24,-9,-20,4,-23,19,-12,23,-2,19,7,16,14,-3,14,-19,9]);
    shape(coat,-24,-12,-16,-9,-18,-21,-10,-17,4,-21,18,-11,21,-3,11,-7,1,-5,-12,7,-18,4);
    poly('#080921',[-10,5,2,-7,12,-11,20,-4,17,10,7,16,-8,9],ink,2);
    line(accent,3,-17,8,-2,-6,11,-12,19,-7);
    shape(light,-16,-13,-5,-16,2,-19,10,-13,-2,-11,-14,-4,-7,-13);
    if(portal){
      shape(tint,-4,-3,7,2,5,4,1,4);
      glitter(13,1,5.1,light);glitter(4,3,2.4,snow);gem(10,-12,4,accent);
      for(let i=0;i<3;i++)glitter(-12+6*i,-10+Math.cos(t*3+i)*4,2,sky);
    }else{
      shape('#ffde57',-3,-3,8,1,17,-3,16,2,8,4,1,2);
      poly(coat,[-11,2,3,5,19,3,17,11,8,16,-5,13],ink,2);
      shape(deep,-10,4,11,9,16,7,8,14,-4,11);
      line(light,2,2,6,13,6);
    }
  }
  function mask(o){
    const {id,accent,deep,coat}=o;
    const fox=id==='S',red=fox?'#e51566':'#cb1639';
    poly(fox?deep:'#1b193d',[-19,-5,-12,-17,1,-20,16,-15,18,2,-1,13,-16,10]);
    shape(fox?coat:'#423962',-17,-4,-11,-15,1,-19,13,-14,2,-13,-9,-6);
    if(fox){
      poly('#fffbd9',[8,-11,19,-26,18,-5,5,3]);
      shape(red,11,-10,17,-21,16,-8);
    }else{
      line(red,4,-19,-13,-13,-16,-11,-20);
      line(gold,2,-15,-9,-11,-15,-9,-18);
    }
    poly('#fff6dc',[-13,-8,-6,-16,5,-16,18,-11,20,-3,17,2,22,8,10,16,-1,13,-11,5]);
    shape('#b2879f',-11,-7,-3,4,8,13,1,12,-9,4);
    shape(ink,-6,-5,7,0,9,3,0,2);
    shape(red,-7,-10,6,-5,9,-1,-1,-5);
    shape(red,12,-2,17,-7,17,-3);
    shape(ink,19,5,14,7,17,9,21,8);
    line(red,2.4,2,8,8,7,11,11);
    gem(10,-10,3.5,red,'#fd925b');
    if(fox){
      poly('#fff8f1',[-16,-3,-23,-24,-4,-14,-5,-6],ink,2.5);
      shape(red,-15,-7,-20,-20,-7,-11);
      bloom(-15,-5,6.5);bloom(-19,3,4.3);
    }else{
      line(red,2.7,-7,2,-4,7,1,10);
      line(gold,2,-13,-3,-17,10,-13,18);
      gem(-13,15,3,accent);
    }
  }
  // Shadow and highlight colours for hair, brows, eyes.
  const hair={
    V:['#a4bed8','#455e89','#efffff','#67ff92'],
    A:['#ff5723','#ab1028','#ffe256','#ffdd46'],
    F:['#d0f7ff','#658bcf','#ffffff','#0b82c2'],
    C:['#a25029','#4e2239','#ffaf4e','#47305f'],
    M:['#ffd352','#c67a20','#fffaca','#11808a'],
    B:['#242750','#100f2c','#565080','#5d0a2c'],
    D:['#1a8dff','#272983','#8afcff','#3648b1'],
    H:['#52db86','#118473','#befe81','#176d4c']
  };
  function face(o,t){
    const {id,accent,coat,deep,tint}=o,[mid,dark,high,iris]=hair[id];
    const masked=id==='V'||id==='A',child=id==='C'||id==='M';
    const base=id==='B'?'#e48754':id==='F'?'#fff5e1':'#ffd19f';
    const shade=id==='B'?'#a83d32':id==='F'?'#e8a7a5':'#ce6b56';
    poly(dark,[-20,-5,-16,-15,-1,-20,12,-16,18,-10,13,6,2,10,-20,10,-16,5,-24,6]);
    poly(masked?ink:shade,[-13,-8,0,-14,15,-10,17,0,20,4,16,6,15,12,6,15,-6,12,-14,3]);
    if(!masked){
      shape(base,-7,-7,14,-8,15,0,18,4,15,5,14,11,6,13,-3,8);
      shape(shade,-6,-7,16,-7,16,-3,10,-3,4,1,3,-4,-2,1,-2,8);
      // A short blink, timed independently on opposing faces.
      if(o.dead||o.knocked||(t+o.phase*.06)%4.1<.085)line(ink,2.6,5,1,11,2);
      else{
        box(5,-1,8,6,snow);box(8,-1,5,6,iris);box(9,-1,4,2,ink);
        box(8,0,2,2,snow);
      }
      line(ink,2.5,3,-3,8,-1,13,-1);
      line('#7e3042',2,10,8,14,8);
    }else{
      shape(iris,-5,-4,8,-1,16,-4,15,0,7,3,0,1);
      box(6,0,6,1.7,snow);
      poly(deep,[-13,2,4,6,18,3,16,12,8,16,-8,11],ink,2);
      shape(coat,-12,4,4,8,16,4,11,10,0,11);
    }
    if(id==='A'){
      const fire=Math.sin(t*12)*4;
      poly(mid,[-11,5,-26,-3,-31,-23+fire,-18,-14,-23,-37+fire,-8,-24,0,-35-fire,13,-19,23,-23+fire,15,-6,3,-8,-3,-5],dark,4);
      shape(high,-13,-4,-24,-14,-12,-9,-18,-25,-5,-15,0,-28,12,-14,18,-16,12,-9,1,-12,-8,-6);
      poly(bronze,[-14,0,-18,-11,7,-7,18,-13,16,-6,5,-4,-9,4]);
      line(gold,2.5,-16,-10,5,-6,17,-11);gem(4,-8,4.6,accent);
      return;
    }
    if(id==='H'||id==='M'||id==='F'){
      poly(mid,[-16,12,-19,-3,-14,-16,-4,-20,8,-19,18,-12,18,-3,12,-6,10,-3,4,-9,0,1,-3,-5,-7,7,-6,17,-15,11],ink,2.8);
      shape(dark,-17,-1,-12,-9,-9,1,-8,14,-14,10);
      shape(high,-12,-10,-3,-18,9,-17,14,-11,1,-14,-4,-9,-6,-13);
    }else{
      poly(mid,[-13,10,-20,4,-14,3,-27,-2,-17,-5,-28,-16,-12,-13,-18,-25,-4,-20,3,-28,7,-19,21,-20,14,-14,24,-12,14,-6,10,-8,8,-4,1,-8,-6,4,-7,0],ink,3);
      shape(dark,-20,-13,-6,-10,4,-16,12,-17,6,-8,-3,-4,-8,1,-10,-3,-14,4,-19,-1,-13,-5);
      shape(high,-14,-22,-3,-17,1,-23,4,-16,15,-18,4,-12,-4,-12);
    }
    if(id==='V'||id==='B'){
      poly(coat,[-18,-7,5,-9,19,-8,16,-4,-1,-4,-18,-1],ink,2.2);
      line(tint,2,-16,-6,2,-8,15,-7);
      if(id==='V')gem(0,-6,4,accent,deep);
      else line(ink,2.4,-7,-4,-2,-3,4,-7);
    }
    if(child){
      line(ink,6,-17,-5,0,-11,14,-9);
      for(let j=0;j<2;j++){
        const x=j*13-2;
        disc(x,-11,7.2,id==='M'?bronze:gold);
        disc(x,-11,4.8,id==='M'?'#d45409':'#1f4565',ink,1.6);
        line(id==='M'?pale:tint,2.5,x-2,-9,x+1,-13);
      }
      if(id==='M')disc(-14,0,6,coat);
    }
    if(id==='F'||id==='D'){
      const metal=id==='F'?steel:gold,shine=id==='F'?snow:pale;
      if(id==='F'){
        line(sky,3,-17,-10,-22,-22,-20,-27);
        line(sky,3,-22,-19,-29,-21,-31,-26);
        line(sky,3,14,-19,16,-25,14,-29);
      }
      poly(metal,[-17,-6,-23,-20,-7,-13,1,-29,7,-18,17,-23,13,-12,0,-6],ink,2.4);
      line(shine,2,-19,-16,-6,-10,2,-25,6,-15,14,-19);
      gem(2,-14,5,coat);gem(-11,8,3.6,accent);
    }
    if(id==='H'){
      poly('#ffc190',[-6,3,-26,-2,-18,7,-8,10],ink,2.1);
      line('#b6554e',1.8,-21,1,-10,7);
      gem(-14,11,3.6,tint,deep);
      bloom(-12,-11,7.4);bloom(-5,-18,5.2);bloom(-17,-4,4.2);
    }
  }
  function star(x,y,r){
    const pts=[];
    for(let j=0;j<10;j++){
      const a=PI*j/5,d=j%2?r*.47:r;
      pts.push(x+Math.sin(a)*d,y-Math.cos(a)*d);
    }
    poly(gold,pts,bronze,1.6);
    glitter(x,y,r*.48,pale);
  }
  // Flowing strands use the same swatches as the sculpted fringe.
  const locks={
    L:['#743727','#331c2b','#b96c42','#a44721'],
    N:['#212044','#0c1129','#446499','#5fffff'],
    W:['#63ebbb','#087e7c','#dbffce','#126d6c'],
    J:['#222941','#0d1025','#495772','#292943'],
    O:['#fff6dc','#bf8776','#ffffff','#fcac15'],
    Q:['#ff6b87','#bc3063','#ffceaf','#109a90'],
    I:['#dadbff','#7f77bb','#ffffff','#d56011']
  };
  function rock(o){
    const {metal,light,trim,accent}=o;
    poly(trim,[-23,-7,-15,-19,4,-21,17,-15,23,-6,18,2,18,12,9,18,-7,15,-19,8]);
    poly(metal,[-21,-8,-14,-19,5,-21,17,-15,22,-6,5,-4,-11,2,-21,-1],ink,2);
    shape(light,-17,-11,-12,-17,4,-19,17,-12,6,-14,-7,-8);
    shape(ink,-7,-8,11,-4,20,-6,18,3,11,8,-6,3);
    line(accent,3,-11,-16,-6,-12,-9,-6,-4,-3);
    line(gold,2,9,-16,6,-10,12,-5);
    poly(metal,[-15,0,-4,0,8,4,18,2,17,10,9,15,-10,10],ink,2.6);
    line(ink,7,-4,-4,11,0,10,13);line(accent,3,-4,-4,11,0,10,13);
    line(trim,3,-6,0,-6,10);line(trim,2,0,4,0,10);
    shape('#96b645',-20,-8,-16,-16,-9,-18,-6,-14,-14,-13,-14,-8);
  }
  function veiled(o,t){
    const {id,coat,deep,accent,light}=o;
    const ghost=id==='U';
    poly(deep,[-27,0,-17,-17,-20,-24,-1,-22,10,-19,22,-4,17,12,7,17,-20,14]);
    shape(coat,-23,0,-15,-15,-18,-21,-2,-20,10,-16,18,-7,9,-11,-9,-2,-18,10);
    shape(ink,-14,7,-3,-7,10,-13,18,-6,16,10,4,16);
    line(ghost?'#e7c3ac':'#ffcb71',2.6,-17,8,-4,-8,9,-14,17,-8);
    if(ghost)line('#dbc0a2',2,-14,4,-19,-7,-10,-2,-12,-14,-5,-9,-4,-18,1,-11);
    else line('#ffd998',1.9,-13,-5,-9,-12,-4,-13,-5,-9,2,-17,6,-16);
    if(ghost){
      poly(light,[-8,-2,-1,-10,11,-12,19,-7,20,1,16,5,15,13,9,17,1,13,0,8,-6,6]);
      shape('#bf9b83',-6,0,3,4,9,13,2,11,1,7,-4,5);
      shape(ink,-4,-4,7,0,6,5,0,4);
      shape(ink,13,0,18,-4,17,2,13,4);
      shape(ink,9,3,8,8,13,7);line(ink,2,5,10,12,12,16,10);
      line(accent,2.8,-1,-1,4,2);
      for(let k=0;k<3;k++){
        const y=-6-k*4+Math.sin(t*10+k)*3;
        shape(k===1?snow:accent,-2,0,-10,y+6,-14-k*5,y,-11-k*3,y-6,-8,y,0,-2,2,2);
      }
    }else{
      shape('#262343',-11,6,-6,-6,10,-11,18,-7,15,-3,13,-7,9,-4,7,-8,0,0,0,-5);
      shape(accent,1,-4,10,-1,14,-4,11,2,5,2);
      box(6,-1,4,2,snow);
      poly('#194080',[-11,0,5,4,18,1,16,11,7,16,-8,12],ink,2.2);
      line('#498de7',2.4,-8,3,6,7,16,4);
      star(-13,5,4);
    }
  }
  function monk(o){
    disc(-1,-2,18,'#b26141');
    shape('#e58f54',-13,-11,-6,-17,3,-18,13,-11,17,2,6,12,-4,7);
    disc(-7,-12,3.5,'#ffce80',null);
    disc(-14,2,6,'#cd7250',ink,2.3);disc(-15,7,4,gold);
    gem(8,-9,3.1,'#d53149',gold);
    line(ink,3,0,-1,9,1);line(snow,4,-7,-8,-1,-5,8,-2);
    poly('#dcd9ff',[-3,8,7,5,17,6,19,10,14,9,12,16,7,21,0,16,2,13,-5,12],ink,2.5);
    shape(snow,-2,10,9,6,17,8,8,9,3,14,1,11);
    line(snow,3,10,11,8,16,6,18);
  }
  function unmasked(o,t){
    const {id,accent}=o,[mid,dark,high,iris]=locks[id];
    const sun=id==='O',scholar=id==='J',short=id==='W';
    const skin=sun?'#af5838':'#ffd8ad',shade=sun?'#702c27':'#e7765b';
    if(scholar){
      disc(-9,-21,10,mid);disc(-10,-23,5,dark,null);
      line(gold,2.4,-24,-18,5,-23);line('#45efbd',4,-16,-13,-2,-17);
      gem(-10,-20,4,'#41ffcd',bronze);
    }
    if(sun){
      for(let j=-3;j<=3;j++){
        local(0,-4,j*.42);
        poly(gold,[-6,-11,0,j%2?-25:-32,6,-11],bronze,2);
        shape(snow,-2,-15,0,j%2?-22:-28,2,-15);end();
      }
    }
    poly(dark,[-18,-9,-13,-17,1,-20,13,-15,17,-5,11,5,-4,12,-19,10,-16,4,-22,4]);
    poly(shade,[-12,-6,11,-12,16,-4,16,0,20,4,16,6,15,12,6,15,-5,9,-12,5]);
    shape(skin,-6,-6,14,-7,15,1,18,4,15,5,14,11,6,13,-3,7);
    const blink=o.knocked||o.dead||(t*1.2+id.charCodeAt(0))%4<.11;
    if(blink)line(ink,2,6,1,12,2);
    else{
      box(5,-1,8,6,snow);box(8,-1,5,6,iris);box(8,0,2.5,2.5,snow);
    }
    line(ink,2.6,3,-4,8,-2,14,-3);
    line(sun?'#651831':'#a2433a',1.8,10,9,14,id==='L'?7:9);
    if(short){
      poly(mid,[-18,9,-21,2,-16,2,-23,-5,-16,-5,-21,-14,-11,-12,-16,-20,-2,-17,9,-24,10,-17,21,-12,15,-10,21,-6,12,-5,5,-11,4,-4,-2,4,-3,-3,-9,9,-8,15]);
    }else{
      poly(mid,[-17,8,-20,-4,-15,-13,-6,-18,5,-18,15,-13,19,-6,13,-5,6,-10,-1,-3,-5,7,-3,13,-10,11,-15,16],ink,2.8);
      shape(dark,-17,0,-11,-10,-7,-4,-9,11,-14,14);
    }
    shape(high,-13,-10,-8,-15,2,-16,10,-14,3,-12,-3,-7,0,-12,-10,-8);
    if(id==='L'){
      line(gold,2,-19,-16,-3,-7);star(-13,-11,8);
      line(pale,2,-15,-5,-16,2);gem(-16,5,3,gold);
    }else if(id==='I'){
      line(gold,3,-18,-18,-13,-21,-9,-17);
      poly('#ef1a40',[-18,-11,16,-11,17,-6,-4,-7,-18,-4],ink,2.1);
      line('#ff9541',2,-17,-10,5,-10);gem(2,-9,3,accent);
      shape(high,-8,-17,-3,-13,-6,1,-10,-11);
    }else if(short){
      line('#008870',4,-16,-9,2,-6,16,-11);gem(5,-8,4,accent);
      poly(snow,[-7,1,-20,7,-17,3,-28,2,-23,-2,-32,-12,-15,-8],ink,2.2);
      line('#79cedb',2,-26,-8,-14,0);gem(-9,1,4,'#1ddfaa');
    }else if(sun){
      poly(gold,[-18,-12,-7,-13,5,-20,17,-14,6,-7,-13,-7],bronze,2);
      line(snow,2,-15,-10,-6,-11,5,-17,15,-13);gem(5,-11,5,'#e8531c',bronze);
      disc(-10,7,5,gold);disc(-9,7,2,snow,null);
      line(snow,3.5,-9,-11,-13,-7,-10,-2,-17,1,-14,6);
    }else if(id==='Q'){
      for(let j=-2;j<=2;j++){
        local(-7,-10,j*.46);poly('#45c6bf',[-4,1,-5,-11,0,-17,5,-13,5,2],ink,1.5);
        line(snow,2,0,-14,0,-4);end();
      }
      disc(-8,-6,5,snow);line(gold,1.8,-9,-1,-12,7);gem(-12,9,3.6,accent);
      disc(2,-11,3.5,snow,'#166284',1.5);disc(9,-11,3.3,snow,'#166284',1.5);
    }else if(scholar){
      line('#19a898',3,-17,-10,7,-14,14,-11);
      shape(dark,-1,-13,5,-15,3,-7,-1,-3);
    }
  }
  function head(o,t){
    local(...o.head,o.lean);
    if(o.id==='G')rock(o);
    else if(o.id==='U'||o.id==='N')veiled(o,t);
    else if(o.id==='E')monk(o);
    else if(locks[o.id])unmasked(o,t);
    else if('XTRZ'.includes(o.id))helm(o);
    else if(o.id==='P'||o.id==='Y')hood(o,t);
    else if(o.id==='S'||o.id==='K')mask(o);
    else face(o,t);
    end();
  }


  function arm(o,lead){
    const {bulk,robe,chest,id,coat,deep,metal,light,trim,accent,tint}=o;
    const d=lead?1:-1,r=(bulk?6.7:5)*o.mass;
    const shoulder=[chest[0]+d*(bulk?12:10),chest[1]+1];
    const grip=lead?o.grip:o.off;
    const wrist=[chest[0]+grip[0],chest[1]+grip[1]];
    const elbow=joint(shoulder,wrist,17.4,lead||grip[0]>-13?-1:1);
    const elbowColor=id==='B'?'#de673b':deep;
    bone(shoulder,elbow,r+1.7,elbowColor,id==='B'?'#ffc178':coat);
    const dx=wrist[0]-elbow[0],dy=wrist[1]-elbow[1],len=Math.max(Math.hypot(dx,dy),6);
    local(...elbow,Math.atan2(-dx,dy));
    if(robe){
      poly(deep,[-r,0,r,0,r+7,len,-r-5,len-1]);
      shape(id==='F'||id==='K'?light:coat,-r,2,1,3,r+2,len-2,-r-2,len-3);
      if(id==='K')line(light,4,-r-1,3,-r-3,len-5);
      line(accent,3,-r-4,len-4,r+4,len-3);
    }else{
      poly(trim,[-r-1,-1,r,0,r+2,len-4,0,len+1,-r,len-3]);
      shape(metal,-r,0,2,1,r,len-5,-r+1,len-3);
      line(light,2.1,-r+1,2,-r+2,len-6);
      box(-r-1,len-6,r*2+2,3,accent);
    }
    end();
    if(bulk){
      local(...shoulder,o.tilt);
      const spike=id==='R'||id==='Z'||id==='T';
      const sz=id==='G'?1.32:id==='T'?1.28:id==='Z'?1.24:1;
      pen.scale(sz,sz);
      if(spike)poly(metal,[-9,2,-18,-15,-2,-7,0,4]);
      poly(metal,[-14,6,-11,-6,-2,-10,8,-7,11,3,2,10,-5,8]);
      shape(light,-10,0,-8,-5,-1,-8,7,-5,-2,-4,-4,-1);
      shape(trim,-12,5,1,3,8,-3,9,3,2,8);
      line(id==='I'?gold:accent,2.8,-12,4,0,7,8,3);
      if(!lead)gem(-2,1,3.8,id==='Z'?accent:tint);
      if(id==='G')line(accent,2.6,-9,-1,-3,-6,1,-1,-1,3);
      end();
    }else if(!lead){
      disc(...shoulder,r+2.8,id==='B'?coat:deep);
      gem(...shoulder,r*.84,id==='H'?tint:accent,trim);
      if(id==='U'){
        local(...shoulder);
        poly('#fdeacc',[-7,0,-6,-6,-2,-8,4,-7,7,-2,6,3,3,4,3,8,-4,7,-4,4],ink,1.8);
        box(-4,-1,3,3,ink);box(1,-1,3,3,ink);end();
      }
    }
  }
  function fist(o,a,t,lead){
    const {id,bulk,metal,deep,trim,light,accent,tint}=o;
    if(id==='B'){
      const col=a.w.color||gold;
      pen.rotate(lead?o.angle:-.22);
      if(a.fury>0||o.power){
        for(let j=0;j<4;j++)glitter(14*Math.cos(t*9+1.57*j),14*Math.sin(t*9+1.57*j),5,col);
      }
      poly(deep,[-12,-7,-2,-12,10,-10,15,-4,14,5,8,12,-4,10,-13,5]);
      shape(metal,-10,-4,-1,-10,10,-8,13,-3,9,6,1,8,-9,3);
      line(light,3,-9,-4,-2,-9,9,-7);
      line(col,4,-7,-3,-4,4,6,7);
      for(let j=-1;j<=1;j++)poly(col,[9,5*j-2,17+3*(1-Math.abs(j)),6*j-3,10,5*j+3],ink,1.7);
      shape(ink,2,-9,4,-2,8,-6);
      shape(ink,5,4,8,1,14,1);
      for(let j=-1;j<=1;j++)box(9,4*j,5,2,col);
    }else if(id==='E'&&!lead){
      local(0,0,o.action===0?.24:0);
      poly('#cc7746',[-6,-4,-4,-10,1,-14,5,-13,5,-4,9,-1,7,5,0,8,-6,5]);
      line('#fdc887',2.5,-2,-3,1,-10,4,-11);
      box(-7,2,14,4,gold);end();
    }else{
      const skin='FSMCKDHLJWQ'.includes(id)&&!bulk;
      poly(skin?'#ffad82':trim,[-6,-4,-2,-7,5,-6,8,-1,6,5,0,8,-6,4],ink,2.8);
      shape(skin?'#ffe4aa':metal,-5,-3,-2,-6,4,-5,6,-1,3,2,-4,1);
      if(bulk)line(light,2.6,-4,-3,1,-5,4,-4);
      if(!lead&&o.ready&&(o.robe||'CMZ'.includes(id))){
        local(-2,-5,t*6);
        const r=6+o.cast*9;
        for(let j=0;j<3;j++){pen.rotate(TAU/3);glitter(0,-r,3.4+o.cast*1.7,tint);}
        gem(0,-6,5,accent,deep);end();
      }
    }
  }
  function hands(o,a,t,lead,weapon){
    const {id,angle,tint,grip,off,action,ready,cut}=o;
    const g=lead?grip:off;
    local(o.chest[0]+g[0],o.chest[1]+g[1]);
    if(id==='V'){
      local(0,0,lead?angle:o.dead?-1.82:o.power?angle+PI:-2.23+o.cast*.63);
      const steel=a.w.color||tint;
      if(ready){
        pen.save();pen.globalAlpha*=o.cast*.63;
        shape(tint,0,-44,-20,-40,-32,-24,-41,-4,-24,-28,-10,-29,0,-31);
        end();
      }
      poly(steel,[-4,9,-4,-9,-9,-22,0,-46,8,-21,4,-10,4,10]);
      shape(snow,-5,-19,0,-42,0,-15);
      poly(gold,[-13,-14,0,-10,13,-14,10,-6,-10,-6],ink,2);
      gem(0,11,4,steel);end();
    }else if(!lead&&id==='W'){
      const rot=o.dead?-1.55:o.fly?-.91:o.action===1?-2.08:-1.78+o.cast*.8+o.breath*.13;
      local(0,0,rot);pen.scale(-o.weaponScale,o.weaponScale);
      weapon(pen,a.h,a.w,0,0);end();
    }else if(lead&&id!=='B'){
      if(('XT'.includes(id)||('IUJNW'.includes(id)&&action!==2))&&ready&&cut>.08){
        const r=id==='X'?59:id==='T'?54:id==='W'?42:id==='J'?58:72;
        const rising=id==='I'?action===0:id==='W'||id==='J'?action===1:
          'XT'.includes(id)&&(action===3||action===0&&a.combo%2);
        // A tapered trail follows the blade rather than the direction of travel.
        local(0,0,angle);pen.scale(rising?-1:1,1);
        if(stance[id])pen.scale(.65+.35*o.cast,1);
        pen.globalAlpha*=cut*.73;
        shape(id==='J'?ink:tint,-r*1.1,18,-r,-r*.45,-r*.55,-r*.93,1,-r*1.12,0,-r*.7,-r*.6,-r*.59,-r*.92,-r*.21);
        line(id==='J'?tint:snow,2,-r*.95,-r*.43,-r*.55,-r*.91,0,-r*1.04);
        end();
      }
      local(0,0,angle);
      pen.scale(o.weaponScale,o.weaponScale);
      if(id==='Y')pen.translate(-25,0);
      if(id==='R'||id==='U'&&o.dead)pen.scale(-1,1);
      if(id==='K'){
        line(ink,6,0,4,-16,-20);
        line(gold,3,0,4,-16,-20);
        // Fine red threads tighten between the crossbar and the free hand.
        if(!o.dead){
          const x=(off[0]-grip[0])/o.weaponScale,y=(off[1]-grip[1])/o.weaponScale;
          const px=x*Math.cos(angle)+y*Math.sin(angle),py=y*Math.cos(angle)-x*Math.sin(angle);
          line('#ff516d',2,px,py,-33,31-o.cast*29,-41,1);
          line('#ff3853',2,px,py,-4,44-o.cast*36,9,-39);
        }
      }
      weapon(pen,a.h,a.w,0,o.pull);
      if(!o.dead&&stance[id])weaponSpark(o,t);
      if(id==='M'&&action===0&&o.cut>.18){
        const reach=68+o.cut*34;
        shape('#ff6324',-14,-71,-22,-reach+9,-5,-reach+16,3,-reach-8,9,-reach+19,19,-reach+4,12,-71);
        shape(pale,-9,-71,-5,-reach+16,2,-reach+5,8,-71);
      }
      if(id==='H'&&!o.dead){
        for(let j=0;j<3;j++){
          const p=t*2+j*TAU/3,r=31+o.cast*10;
          local(r*Math.cos(p),-58+r*Math.sin(p),p);
          shape(j===1?sky:tint,-3,0,1,-6,4,-2,0,6);end();
        }
      }
      if(id==='C'&&!o.dead){
        local(0,-51,t*(action===2?-9:1.3));
        line(pale,3,0,4,0,-20);disc(0,0,3,tint,null);end();
      }
      end();
    }
    // The shield's carrying hand stays on the inside, behind the front plate.
    if(id!=='G'||!lead)fist(o,a,t,lead);
    end();
  }
  function weaponSpark(o,t){
    const {id,tint,cast,ready}=o;
    if(id==='L'||id==='O'){
      const sun=id==='O',n=sun?4:3;
      local(sun?0:20,sun?-34:-40,t*1.8);
      for(let j=0;j<n;j++){
        pen.rotate(TAU/n);
        glitter(0,(sun?28:21)+cast*11+3*Math.sin(t*6+j),3.4+cast*1.8,sun?pale:tint);
      }
      end();
    }
    if(id==='N'||id==='U'){
      local(id==='N'?-6:0,id==='N'?-84:-86);
      const fire=id==='N'?'#20d6fd':'#64ff9f';
      for(let i=0;i<3;i++){
        const u=(2.25*t+i/3)%1;
        const x=-12*Math.sin(2*u+i),y=-u*(30+cast*15);
        shape(fire,x-5+5*u,y,x-2,y-10+6*u,x+4-4*u,y,x,y+5-5*u);
      }
      end();
    }
    if(id==='J'&&ready){
      for(let i=0;i<5;i++){
        const r=(4*t+i*.2)%1;
        disc(9-r*43,-88+Math.cos(9*r)*13,4*(1-r),ink,'#269396',1.6);
      }
    }
    if(id==='I'&&(ready||Math.cos(t*4)>.5)){
      const s=Math.sin(t*39)*4;
      line('#0774fe',5,3,-20,-8,-33,4,-48,-2+s,-58,8,-81,11,-95);
      line(sky,2.5,3,-20,-8,-33,4,-48,-2+s,-58,8,-81,11,-95);
      glitter(9,-93,4+cast*5,sky);
    }
    if(id==='Q'&&ready){
      for(let j=-2;j<=2;j++)glitter(j*21,-61+6*j*j+Math.sin(t*12+j)*5,3+cast*1.7,'#87fff5');
    }
  }
  function draw(c,a,t,dead,weapon){
    if(!board){
      board=document.createElement('canvas');
      board.width=368*grid;board.height=300*grid;
      pen=board.getContext('2d');
      pen.lineJoin='bevel';pen.lineCap='round';
    }
    const o=pose(a,t,dead);
    [o.coat,o.deep,o.metal,o.light,o.trim,o.accent]=tones[o.id];
    o.tint=a.h.tint;
    o.mass=o.id==='G'?1.28:'TZ'.includes(o.id)?1.16:o.bulk?1:'BY'.includes(o.id)?1.1:.95;
    pen.clearRect(0,0,board.width,board.height);
    pen.save();
    pen.setTransform(grid*o.scale,0,0,grid*o.scale,176*grid,224*grid);
    if(o.spin){
      pen.translate(0,-55-Math.abs(Math.sin(o.spin*.5))*30);
      pen.rotate(o.spin);pen.translate(0,55);
    }
    mantle(o,t);legs(o,false);legs(o,true);
    arm(o,true);
    tunic(o,t);
    hands(o,a,t,true,weapon);
    head(o,t);
    arm(o,false);
    hands(o,a,t,false,weapon);
    pen.restore();
    c.save();
    c.imageSmoothingEnabled=false;
    c.translate(Math.round(a.x),Math.round(a.y));
    c.scale(a.dir,1);
    if(dead)c.globalAlpha*=.75;
    else if(a.safe>0)c.globalAlpha*=.75+.14*Math.sin(t*43);
    else if(a.flash>0)c.filter='brightness(2.2)';
    c.drawImage(board,-176,-224,368,300);
    c.restore();
  }
  return {draw};
})();
