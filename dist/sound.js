'use strict';
const Sound=(()=>{
  let ctx,gain,theme=null,enabled=true,music=true,beat=0;
  function unlock(){
    if(!enabled)return;
    try{
      if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();gain=ctx.createGain();gain.gain.value=.22;gain.connect(ctx.destination);}
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function note(hz,end,duration,vol,type='square',wait=0){
    if(!ctx||!enabled||ctx.state!=='running')return;
    const t=ctx.currentTime+wait,o=ctx.createOscillator(),v=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(v);v.connect(gain);o.start(t);o.stop(t+duration+.01);
  }
  function play(name,skill){
    if(!enabled)return;
    if(name==='page'){note(720,395,.045,.065,'triangle');return;}
    if(name==='roll'){note(570+skill*34,320,.045,.145,'triangle');return;}
    if(name==='lock-in'){
      note(154,46,.18,.44,'triangle');
      [659,988,1318].forEach((f,j)=>note(f,f,.18,.115,'square',j*.043));
      return;
    }
    if(name==='counter'){note(1930,1260,.18,.13);note(295,84,.25,.63,'triangle');return;}
    if(name==='swallow'){note(400,49,.23,.31,'sine');return;}
    if(skill?.k>0){
      // Time, metal, gates, strings, fists, water, blossoms and gravity.
      // Short gestures leave room for the impact and guard cues.
      const tone={
        C:[1480,740,'square'],M:[161,47,'sawtooth'],P:[422,1296,'sine'],K:[880,340,'triangle'],
        B:[214,52,'triangle'],D:[311,87,'sine'],H:[660,990,'triangle'],Z:[196,41,'sawtooth'],
        L:[880,1320,'sine'],N:[294,98,'triangle'],G:[104,39,'sawtooth'],W:[430,1340,'triangle'],
        E:[554,551,'sine'],J:[760,150,'triangle'],O:[392,1568,'sine'],Q:[1047,1319,'sine'],
        U:[192,51,'triangle'],I:[1810,95,'sawtooth']
      }[skill.id];
      if(tone){
        const [a,b,wave]=tone,ult=skill.k===3;
        const reversed=skill.id==='C'&&skill.k===2;
        note(reversed?b:a,reversed?a:b,ult?.46:.22,.17,wave);
        note(b*1.5,b,ult?.36:.13,.15,'sine',.09);
        if(ult)note(120,36,.45,.43,'triangle',.12);
        if(skill.id==='E')for(const h of [1,2.02,2.8])note(277*h,275*h,.9,.19/h,'sine',.03);
        if(!ult)return;
      }
    }
    const sounds={click:[690,855,.078,.3],count:[460,440,.16,.52],go:[740,990,.42,.6],hit:[146,35,.23,.91,'sawtooth'],
      block:[1190,525,.17,.32],jump:[193,447,.21,.19],arrow:[1017,207,.12,.15,'sawtooth'],swing:[505,52,.13,.31,'triangle'],
      dash:[730,113,.23,.26,'sawtooth'],slam:[129,31,.48,.94,'sawtooth'],ult:[166,890,.54,.34],ko:[224,44,.75,.6],time:[600,300,.6,.4]};
    if(sounds[name])note(...sounds[name]);
    if(name==='hit'||name==='block')note(1200,300,.09,.19,'square');
    if(['buy','win','lose'].includes(name)){
      const scale=name==='lose'?[392,330,294,220]:name==='win'?[392,494,587,784,988,1174]:[784,988,1174];
      scale.forEach((f,i)=>note(f,f,.24,.27,'square',i*.095));
    }
  }
  // The same four-note figure is played on a plucked string at home, in
  // the bass on deck, and above the final sustained chord on the quay.
  let scoreBus=null, movement=-1;
  function stop(){
    clearInterval(theme);theme=null;movement=-1;
    if(scoreBus){
      const bus=scoreBus;scoreBus=null;
      bus.gain.setTargetAtTime(0,ctx.currentTime,.08);
      setTimeout(()=>bus.disconnect(),600);
    }
  }
  function score(chapter){
    if(!enabled||!music||!ctx||movement===chapter)return;
    stop();movement=chapter;
    // Home, salt road, court, storm, harvest, night vigil, gates, two codas.
    const mode=[0,4,1,5,2,3,4,2,3,5,6,0,7,8][chapter]??0;
    const period=[390,331,374,232,415,461,266,465,402][mode];
    const progressions=[
      [2,10,5,0,2,7,10,9],[7,2,10,5,0,7,9,9],[10,0,2,2,7,5,9,9],
      [2,2,10,0,7,7,9,9],[5,0,2,10,5,0,10,0],[2,2,7,7,10,0,9,9],
      [2,10,0,5,7,10,9,2],[10,0,2,2,10,5,7,9],[5,0,2,10,5,7,0,5]
    ];
    const tune=[[69,65,62,64],[65,62,60,57],[60,65,69,72],[67,64,62,60],
      [57,60,62,69],[70,69,65,62],[65,69,72,74],[76,72,69,64]];
    const hz=key=>440*2**((key-69)/12);
    const bus=scoreBus=ctx.createGain();bus.gain.value=.8;bus.connect(gain);
    function voice(key,attack,length,volume,timbre='sine',delay=0,detune=0){
      const t=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain();
      osc.type=timbre;osc.frequency.value=hz(key);osc.detune.value=detune;
      env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(volume,t+attack);
      env.gain.exponentialRampToValueAtTime(.0001,t+length);
      osc.connect(env);env.connect(bus);osc.start(t);osc.stop(t+length+.04);
    }
    let pulse=0;
    function strike(){
      if(ctx.state!=='running')return;
      const bar=Math.floor(pulse/8),beat=pulse%8,root=36+progressions[mode][bar%8];
      const force=mode===3||mode===6,slow=mode===5||mode===7;
      if(beat===0){
        const len=period*.011,third=[2,7,9].includes(root%12)?3:4;
        voice(root,.29,len,.29,'triangle');
        for(const n of [root+7,root+12,root+third+12]){
          voice(n,.75,len,.11);voice(n,.83,len+.12,.049,'triangle',.02,-6);
        }
      }
      if(force&&[0,3,4,6].includes(beat)){
        voice(root,.006,.57,beat===0?.41:.21,'triangle');
        voice(root+12,.018,.19,.135,'sine',.021);
      }
      const k=[0,2,3,6].indexOf(beat);
      if(k>=0&&bar%8!==7&&(!slow||k!==1)){
        const note=tune[(bar+(mode===0?0:mode*2))%8][k]+(mode===3?-12:0);
        voice(note,.013,1.72,.16,'triangle');
        voice(note+12,.009,.95,.055,'sine',0,4);
        voice(note,.03,1.43,.06,'sine',.29);
      }else if(beat===5&&bar%2===0)voice(root+31,.02,2,.085);
      pulse++;
    }
    strike();theme=setInterval(strike,period);
  }
  // Two short notes and a long reply, like the knocks at the harbor window.
  function tide(){
    if(theme||!enabled||!music||!ctx)return;
    const chords=[[50,57,65],[46,53,62],[41,48,60],[48,55,64],
      [43,50,58],[46,53,62],[45,52,61],[50,57,65]];
    const melody=[[69,72,74],[65,69,72],[60,65,69],[67,64,62],
      [62,65,70],[72,69,65],[64,67,73],[69,65,62]];
    const hz=k=>440*2**((k-69)/12);
    let beat=0;
    function pulse(){
      if(ctx.state!=='running')return;
      const bar=Math.floor(beat/8)%8,j=beat%8,c=chords[bar];
      if(j===0){
        for(const n of c)note(hz(n),hz(n)*.997,3.3,.16,'sine');
        note(hz(c[0]-12),hz(c[0]-12),3,.26,'triangle');
      }
      if(j%2===1){const f=hz(c[(j+1)%3]+12);note(f,f,1.5,.09,'sine');}
      if(j===0||j===1||j===3){
        const f=hz(melody[bar][j===3?2:j]);
        note(f,f*.999,j===3?2.45:.72,.21,'triangle');
        note(f*2.01,f*2,.81,.05,'sine');
      }
      beat++;
    }
    pulse();theme=setInterval(pulse,365);
  }
  function start(){
    if(theme||!enabled||!music||!ctx)return;
    const melody=[0,3,7,10,12,10,7,3,5,7,10,12,15,12,10,7,3,7,10,15,17,15,10,7,5,3,0,3,7,3,-2,3];
    theme=setInterval(()=>{
      const i=beat++%32,n=220*2**(melody[i]/12);
      if(i%4===0){const bass=[110,110,87.31,97.999,110,130.81,98,82.41][i/4];note(bass,bass,.68,.32,'triangle');note(150,36,.16,.28,'sine');}
      note(n,n,.24,.17,'triangle');if(i%4===2)note(n*2,n*2,.21,.04,'square');
    },152);
  }
  return {unlock,play,start,stop,tide,score,configure(p){enabled=p.audio;music=p.music;if(!enabled||!music)stop();if(gain)gain.gain.value=enabled?.22:0;}};
})();
