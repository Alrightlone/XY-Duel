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
        B:[214,52,'triangle'],D:[311,87,'sine'],H:[660,990,'triangle'],Z:[196,41,'sawtooth']
      }[skill.id];
      if(tone){
        const [a,b,wave]=tone,ult=skill.k===3;
        const reversed=skill.id==='C'&&skill.k===2;
        note(reversed?b:a,reversed?a:b,ult?.46:.22,.17,wave);
        note(b*1.5,b,ult?.36:.13,.15,'sine',.09);
        if(ult)note(120,36,.45,.43,'triangle',.12);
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
  function stop(){clearInterval(theme);theme=null;}
  function start(){
    if(theme||!enabled||!music||!ctx)return;
    const melody=[0,3,7,10,12,10,7,3,5,7,10,12,15,12,10,7,3,7,10,15,17,15,10,7,5,3,0,3,7,3,-2,3];
    theme=setInterval(()=>{
      const i=beat++%32,n=220*2**(melody[i]/12);
      if(i%4===0){const bass=[110,110,87.31,97.999,110,130.81,98,82.41][i/4];note(bass,bass,.68,.32,'triangle');note(150,36,.16,.28,'sine');}
      note(n,n,.24,.17,'triangle');if(i%4===2)note(n*2,n*2,.21,.04,'square');
    },152);
  }
  return {unlock,play,start,stop,configure(p){enabled=p.audio;music=p.music;if(!enabled||!music)stop();if(gain)gain.gain.value=enabled?.22:0;}};
})();
