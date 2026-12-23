/* The original X sheet and wallet are transcribed from the Pascal screenshots. */
'use strict';
const XY = (() => {
  const roster = [
    {id:'X', name:'剑士', en:'SWORDSMAN', blurb:'剑气开路，突入近身。看准落点，召唤巨剑。', tint:'#56e8ff', dark:'#1365ed', light:'#e3ffff',
      hp:1000, speed:296, stats:[30,40,90,10], kind:'长剑', ascii:'===}--------',
      skills:[
        ['剑气',0.46,0,40,560,'挥剑送出一道剑气。贴身命中时伤害提高 25%。'],
        ['弧光斩',3.2,20,90,940,'释放宽大的弧形剑光，击退沿途的对手。'],
        ['突刺',4.5,18,68,270,'向前疾冲，穿过敌人并造成伤害。冲刺前段可以躲开攻击。'],
        ['天降巨剑',12,45,195,1250,'锁定对手脚下，短暂蓄力后巨剑落地，震飞范围内的敌人。']
      ]},
    {id:'Y',name:'弓手',en:'RANGER',blurb:'在远处连续放箭，后跃拉开距离，用箭雨封住退路。',tint:'#ff6966',dark:'#d61e40',light:'#fff1c0',
      hp:900,speed:314,stats:[25,75,65,35],kind:'战弓',ascii:'+}- - - - >',
      skills:[
        ['穿云箭',0.56,0,38,910,'向前射出一支快箭。在空中可以向下瞄准。'],
        ['三连射',3.6,22,33,980,'连续射出三支火箭，每支箭都能单独命中。'],
        ['飞羽步',4.8,16,54,780,'射出一箭并向后翻跃，起跳瞬间可闪避攻击。'],
        ['流星雨',12,45,46,1250,'标记对手所在的区域，降下四轮燃烧的箭雨。']
      ]},
    {id:'V',name:'影忍',en:'SHINOBI',blurb:'用飞镖牵制对手，闪身到背后，以快速连击取胜。',tint:'#6dffae',dark:'#00855a',light:'#efffd5',
      hp:940,speed:346,stats:[35,80,60,80],kind:'双刃',ascii:'<>  <>',
      skills:[
        ['双刃',0.35,0,43,265,'投出短程利刃，贴身命中时伤害提高 25%。'],
        ['回旋镖',3.5,18,50,710,'飞镖到达最远处后折返，去程和回程可各命中一次。'],
        ['影袭',4.2,20,70,385,'快速穿行，斩击路径上的敌人。起手时能避开攻击。'],
        ['刃风暴',11,42,52,440,'卷起跟随自身移动的刀刃风暴，连续攻击身边的敌人四次。']
      ]},
    {id:'T',name:'雷卫',en:'VANGUARD',blurb:'重甲抵挡攻势，落雷追击远敌，近身挥锤震飞对手。',tint:'#c28bff',dark:'#7132bf',light:'#fff1ff',
      hp:1200,speed:246,stats:[90,65,70,40],kind:'重锤',ascii:'------|[]|',
      skills:[
        ['震地锤',0.7,0,72,385,'重锤激起一道沿地面前进的冲击波。'],
        ['引雷',3.8,22,85,1250,'在敌人所在位置引下一道落雷，命中会短暂击晕。'],
        ['雷盾',6,20,0,0,'展开持续 2.2 秒的雷盾，期间受到的伤害降低 75%。'],
        ['撼天锤',11,44,210,420,'在前方召唤一柄巨锤，砸击大范围地面。']
      ]},
    {id:'A',name:'炎术师',en:'PYROMANCER',blurb:'先用火柱点燃对手，再让陨日落在火种上，引发第二次爆炸。',tint:'#ff993d',dark:'#da3020',light:'#fff7a7',
      hp:920,speed:282,stats:[30,70,95,45],kind:'炎杖',
      skills:[
        ['火球',.57,0,43,825,'发射一团燃烧的火球。灼烧中的对手额外受到 12 点伤害。'],
        ['凤焰',3.9,21,65,1250,'在对手脚下引爆火柱。命中后灼烧 3 秒，每 0.5 秒扣 6 点生命。'],
        ['火翼',5,16,56,270,'向后闪避，在原处留下火圈，命中后附加灼烧。'],
        ['陨日',12,46,178,1250,'召唤一颗太阳砸向目标。若对手正在灼烧，引爆火种并额外造成 55 点伤害。']
      ]},
    {id:'F',name:'霜灵',en:'FROST',blurb:'用寒气减缓脚步。镜盾可以把迎面飞来的攻击原路送回。',tint:'#8dfff9',dark:'#248be8',light:'#f3ffff',
      hp:950,speed:290,stats:[55,45,85,65],kind:'冰晶',
      skills:[
        ['冰棱',.52,0,36,820,'射出一枚冰棱，命中后使对手减速 30%，持续 0.7 秒。'],
        ['霜印',4.4,21,67,1250,'在目标位置结成雪花，命中后冻结对手 0.65 秒。'],
        ['镜盾',5.6,19,0,0,'展开持续 1.25 秒的冰镜，反弹来袭的飞行物。地面范围技无法反弹。'],
        ['万丈冰封',11.8,44,175,1250,'一排冰刺从地底刺出。命中后冻结 0.8 秒，适合接上冰棱。']
      ]},
    {id:'R',name:'龙骑',en:'DRAGOON',blurb:'锁链把远处的弓手拖回枪下，挑飞后趁势打出贯穿全场的龙魂。',tint:'#ffdb50',dark:'#e07b14',light:'#ffffcd',
      hp:1090,speed:296,stats:[75,85,65,55],kind:'龙枪',
      skills:[
        ['枪芒',.51,0,54,360,'刺出一段金色枪芒，擅长贴身压制。'],
        ['锁龙钩',4,21,55,860,'甩出钩锁，命中未格挡的对手时将其拉到身前。'],
        ['升龙',4.8,18,78,275,'挺枪跃起，挑飞前方的敌人，起手瞬间可闪避。'],
        ['金龙破阵',12.2,48,194,1280,'唤出向前翻腾的金龙，重击并击退敌人。可以跳过或格挡。']
      ]},
    {id:'S',name:'琴师',en:'SONATA',blurb:'用琴声叠加音符，在第三次命中时引发和鸣。花音能为自己疗伤。',tint:'#ff85cc',dark:'#bc2978',light:'#fff0f4',
      hp:910,speed:312,stats:[60,50,90,70],kind:'灵琴',
      skills:[
        ['弦音',.48,0,29,760,'发射一个音符。每 3 次未被格挡的音符攻击触发和鸣，额外造成 30 点伤害。'],
        ['叠奏',3.75,22,27,880,'连续弹出三道音波，每次命中都能叠加音符。'],
        ['花音',8,28,0,0,'回复自身 90 点生命，解除灼烧和减速，并向后滑步。'],
        ['千弦齐鸣',12,45,35,1250,'在对手脚下奏响四段音浪。每段都能叠加音符并触发和鸣。']
      ]}
  ];
  const byId = Object.fromEntries(roster.map((h,i)=>[h.id, Object.assign(h,{index:i})]));
  const gear = [
    {name:'初行',prefix:'初行',gold:0,gem:0,desc:'攻守均衡，没有额外加成。',effect:'基础属性',color:'',atk:1,cd:1,regen:1,hp:1,speed:1},
    {name:'白银',prefix:'霜月',gold:150,gem:1,desc:'以霜银强化，适合连续进攻。',effect:'普攻伤害 +12%  ·  生命 −5%',color:'#b5eaff',atk:1.12,cd:1,regen:1,hp:.95,speed:1},
    {name:'黄金',prefix:'流金',gold:70,gem:1,desc:'轻巧的金色武器，适合追击和闪避。',effect:'移动速度 +10%  ·  普攻伤害 −6%',color:'#ffd559',atk:.94,cd:1,regen:1,hp:1,speed:1.10},
    {name:'黑曜',prefix:'星陨',gold:150,gem:1,desc:'以星陨石铸造，适合频繁释放技能。',effect:'技能冷却 −15%  ·  能量恢复 −10%',color:'#bc92ff',atk:1,cd:.85,regen:.9,hp:1,speed:1}
  ];
  const classicOrder=['V','Y','T','X','A','F','R','S'];
  const stages=['月下擂台','赤焰王城','极光冰湖'];
  function glyphs(id,w=0){
    const slash=String.fromCharCode(92);
    const blade=['-------','--------','>>>>>','*******'][w];
    const handle=['===','===','**','+++'][w];
    if(id==='X')return ['   ]',handle+']'+blade,'   ]'];
    if(id==='Y')return ['  '+slash,'-+'+(w===3?'*':')')+'- - - >','  /'];
    if(id==='T')return ['       /--'+slash,blade.slice(0,6).padEnd(6,'-')+'|  |','       '+slash+'--/'];
    const edge=['=','+','*','#'][w];
    if(id==='A')return ['       /'+slash,handle+'====('+edge+')','       '+slash+'/'];
    if(id==='F')return ['   /'+slash,'--<'+edge+edge+'>--','   '+slash+'/'];
    if(id==='R')return ['        /',handle+'=====>','        '+slash];
    if(id==='S')return [' /'+edge.repeat(4)+slash,' |IIII|',' '+slash+'____/'];
    return [edge.repeat(3),'|A'+edge+'=/'+slash+'  /'+slash,'|V'+edge+'='+slash+'/  '+slash+'/',edge.repeat(3)];
  }
  const modes=['人机对战','本地双人','练习模式','七连擂台'], levels=['简单','普通','困难'];
  const keys={
    solo:['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyI'],
    left:['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH','KeyT'],
    right:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL','KeyI']
  };
  const labels=['移动','移动','跳跃','格挡','普攻','技能一','技能二','终极技'];
  const emptySlots=()=>Object.fromEntries(roster.map(h=>[h.id,0]));
  const defaults=()=>({name:'Coke', gold:13888,gem:588,unlocked:roster.map(h=>h.id),bag:[],equip:emptySlots(),picks:['X','Y'],mode:0,level:1,stage:0,record:0,
    audio:true,music:true,shake:true,classic:false,wins:0,losses:0,draws:0,best:0,played:emptySlots()});
  function restore(raw){
    const p=defaults();
    if(!raw || typeof raw!=='object')return p;
    for(const k of ['gold','gem','wins','losses','draws','best'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0)p[k]=raw[k];
    for(const k of ['audio','music','shake','classic'])if(typeof raw[k]==='boolean')p[k]=raw[k];
    if(modes[raw.mode]&&Number.isInteger(raw.mode))p.mode=raw.mode;
    for(const k of ['stage','level'])if([0,1,2].includes(raw[k]))p[k]=raw[k];
    if(Number.isInteger(raw.record)&&raw.record>=0&&raw.record<=7)p.record=raw.record;
    if(typeof raw.name==='string'&&raw.name.trim())p.name=raw.name.trim().slice(0,14);
    for(const h of roster){
      const id=h.id;
      for(let w=1;w<4;w++)if(raw.bag?.includes?.(id+w))p.bag.push(id+w);
      if(p.bag.includes(id+raw.equip?.[id]))p.equip[id]=Number(raw.equip[id]);
      if(Number.isSafeInteger(raw.played?.[id])&&raw.played[id]>0)p.played[id]=raw.played[id];
    }
    for(let i=0;i<2;i++)if(p.unlocked.includes(raw.picks?.[i]))p.picks[i]=raw.picks[i];
    normalizePicks(p);
    return p;
  }
  // All eight are playable, even in saves with an old partial unlock list.
  // Only the gauntlet requires two different heroes.
  function normalizePicks(p){
    if(p.mode===3&&p.picks[0]===p.picks[1]){
      p.picks[1]=roster[(byId[p.picks[0]].index+1)%roster.length].id;
    }
  }
  function selectHero(p,side,id){
    if((side!==0&&side!==1)||!Object.hasOwn(byId,id))return false;
    if(p.mode===3&&p.picks[1-side]===id)p.picks[1-side]=p.picks[side];
    p.picks[side]=id;
    return true;
  }
  function purchase(p,id,w,currency){
    if(!Object.hasOwn(byId,id)||!Number.isInteger(w)||w<1||!gear[w])return false;
    if(!['gold','gem'].includes(currency)||p.bag.includes(id+w)||p[currency]<gear[w][currency])return false;
    p[currency]-=gear[w][currency];
    p.bag.push(id+w);
    p.equip[id]=w;
    return true;
  }
  return {roster,byId,gear,classicOrder,glyphs,stages,modes,levels,keys,labels,defaults,restore,normalizePicks,selectHero,purchase};
})();
if(typeof module!=='undefined')module.exports=XY;
