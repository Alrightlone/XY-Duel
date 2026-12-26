'use strict';
(()=>{
  const $=id=>document.getElementById(id), $$=sel=>Array.from(document.querySelectorAll(sel));
  const {roster,byId,gear,keys,labels,levels,modes}=XY;
  const saveKey='xy-duel/pascal/v1';
  const canvas=$('scene'),c=canvas.getContext('2d'),format=n=>n.toLocaleString('en-US');
  let p=XY.defaults(),stored=true;
  try{
    const old=JSON.parse(localStorage.getItem(saveKey));
    p=XY.restore(old);
    if(old&&Array.isArray(old.unlocked)&&old.unlocked.length!==roster.length){
      localStorage.setItem(saveKey,JSON.stringify(p));
    }
  }catch{stored=false;}
  let page='arena',modal='',prevFocus=null,menu='',match,selected=p.picks[0],shopItem=p.equip[selected],side=0,purchase=null;
  let toastTimer=0,acc=0,last=0,prevState='',lastHud=0,pausedByModal=false;
  const pointerKeys=new Map();
  let trial=null,storyBattle=null;
  function notice(text){$('notice').hidden=false;$('notice').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notice').hidden=true,2300);}
  function save(){
    try{localStorage.setItem(saveKey,JSON.stringify(trial?{...p,...trial}:p));stored=true;}catch{stored=false;notice('浏览器不允许存档，本次进度仅在当前页面有效');}
    wallet();
  }
  function wallet(){
    $('coins').textContent=format(p.gold);$('gems').textContent=format(p.gem);
    $('audio').innerHTML=icon(p.audio?'audio':'mute');$('audio').title=p.audio?'静音':'开启声音';
    $('audio').setAttribute('aria-pressed',String(p.audio));Sound.configure(p);
    document.body.classList.toggle('classic',p.classic);
    syncForm();
    $('classic').querySelector('span').textContent=p.classic?'像素模式':'经典模式';
    $('classic').setAttribute('aria-pressed',String(p.classic));
  }
  function keyName(code){return ({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'})[code]||code.replace('Key','');}
  const keyboard=i=>p.mode===1?(i?keys.right:keys.left):keys.solo;
  const player=i=>i?(p.mode===1?'2P':p.mode===2?'BOT':'CPU'):'1P';
  function portrait(h){
    const cols=h.index>=24?2:h.index>=8?4:2, x=h.index%cols/(cols-1)*100, y=Math.floor(h.index/cols)%2*100;
    return `<span class="portrait${h.index>=24?' twins':h.index>=16?' fleet':h.index>=8?' recruits':h.index>=4?' new-set':''}" style="--px:${x}%;--py:${y}%"><em>${h.id}</em></span>`;
  }
  const skillArt=(h,k)=>`<span class="art${['',' new-set',' rift-set',' nova-set',' tide-set',' sun-set',' bolt-set'][Math.floor(h.index/4)]}" style="--ix:${[.6,33.5,66.4,99.4][k]}%;--iy:${h.index>=24?(h.index-24)*99.4:(h.index>=4?[.8,33.5,66.4,99.2]:[.5,32.5,64.4,99.1])[h.index%4]}%"></span>`;
  const formButton=()=>`<button data-act="form" class="shape" title="人形 / 字母 · Q" aria-keyshortcuts="Q"><span>人形</span>${icon('swap')}<span>字母</span></button>`;
  function syncForm(){
    const human=!p.classic&&p.form==='human';
    for(const b of $$('.shape')){
      b.dataset.form=human?'human':'letter';
      b.setAttribute('aria-label',human?'人形 · 切换为字母':'字母 · 切换为人形');
    }
  }
  function switchForm(){
    if(p.classic)SelectScreen.settle();
    p.form=p.classic||p.form==='letter'?'human':'letter';
    p.classic=false;
    save();
    if(playing())Art.render(c,match,p);
    else if(page==='arena')SelectScreen.draw(p,{player,portrait,skillArt});
  }
  const coin=(currency,n)=>`${icon(currency==='gold'?'coin':'diamond')} ${format(n)}`;
  const closeBtn='<button class="x" aria-label="关闭" data-act="close">'+icon('close')+'</button>';
  const playing=()=>match&&match.state!=='idle'&&match.state!=='result';
  function maps(){
    open('maps','选择擂台',`<div class="places">${XY.stages.map((name,i)=>`<button class="place map${i}" data-act="place" data-val="${i}" aria-pressed="${p.stage===i}"><span>${name} ${p.stage===i?icon('check'):''}</span></button>`).join('')}</div>`);
  }
  function hud(){
    const stage=match.stage;
    $('scene').parentElement.dataset.map=stage;
    const fighterHud=(a,i)=>`<div class="status side${i}">
      <button class="avatar" data-act="choose" data-val="${i}" aria-label="更换${player(i)}英雄" title="更换${player(i)}英雄" ${playing()?'disabled':''}>${portrait(a.h)}<span class="swap">${icon('swap')}</span></button>
      <div class="vitals">
        <div class="names"><b><strong>${a.h.id}</strong> ${a.h.name}</b><span id="life${i}"></span></div>
        <div class="bar hp"><span class="delay" id="lag${i}"></span><span id="hp${i}"></span></div>
        <div class="bar mana" id="mana${i}"><span id="mp${i}"></span></div>
      </div>
    </div>`;
    $('hud').innerHTML=fighterHud(match.f[0],0)+`<div class="clock"><div class="timer" id="timer"></div><div id="round"></div></div>`+fighterHud(match.f[1],1);
    const stageEl=canvas.parentElement;
    stageEl.dataset.rule=storyBattle?.rule||'';
    stageEl.querySelector('.entrances')?.remove();
    if(match.state!=='idle'&&p.mode!==2&&(match.round===1||p.mode===3)){
      const [a,b]=match.f.map(f=>f.h.id);
      const lines=storyBattle?.exchange||[Epic.entrances[a],a===b?'这招，我也会。':Epic.entrances[b]];
      const row=document.createElement('div');row.className='entrances';
      for(const [i,line] of lines.entries()){
        const label=document.createElement('span');
        label.style.setProperty('--accent',match.f[i].h.tint);label.textContent=line;
        row.append(label);
      }
      stageEl.append(row);
    }
    updateHUD();
  }
  function updateHUD(){
    const text=p.mode===2?'∞':String(Math.ceil(match.timer)).padStart(2,'0');
    if($('timer').textContent!==text)$('timer').textContent=text;
    $('timer').classList.toggle('urgent',match.timer<11);
    const round=storyBattle?({hold:'坚守',duel:'缴械',tide:'涨潮'}[storyBattle.rule]||'STORY'):p.mode===2?'TRAINING':p.mode===3?'STAGE '+match.round:'ROUND '+match.round;
    if($('round').textContent!==round)$('round').textContent=round;
    for(const [i,a] of match.f.entries()){
      const life=a.hp+' / '+a.max;
      if($('life'+i).textContent!==life)$('life'+i).textContent=life;
      for(const id of ['hp','lag'])$(id+i).style.transform='scaleX('+a.hp/a.max+')';
      $('mp'+i).style.transform='scaleX('+a.energy/100+')';
      $('mana'+i).title='能量 '+Math.floor(a.energy)+' / 100';
      if(!$('cd'+i+'0'))continue;
      for(let k=0;k<4;k++){
        const cd=$('cd'+i+k),time=a.cd[k],s=a.h.skills[k];
        const wait=time>0&&k>0,low=a.energy<s[2];
        const val=wait?(time>1?Math.ceil(time):time.toFixed(1)):low?'缺能':'';
        cd.hidden=!wait&&!low;
        if(cd.textContent!==val)cd.textContent=val;
        cd.parentElement.classList.toggle('firing',a.anim>0&&a.action===k);
      }
    }
    if($('points')){
      const score=p.mode===3?match.round+' / '+match.rivals.length:match.wins.join('  :  ');
      if($('points').textContent!==score)$('points').textContent=score;
    }
    if($('damage'))$('damage').textContent=match.stats[0].damage;
  }
  function skills(){
    for(let i=0;i<2;i++){
      const a=match.f[i],h=a.h,active=!i||p.mode===1;
      $('skills'+i).innerHTML=h.skills.map((s,k)=>{
        const key=keyName(keyboard(i)[k+4]);
        return `<button data-act="skill" data-val="${i}${k}" class="ability" aria-label="${player(i)} ${s[0]} ${active?key:''}">
          <span class="tile">${skillArt(h,k)}<span class="cool" id="cd${i}${k}" hidden></span>${active?' <kbd>'+key+'</kbd>':''}</span>
          <span class="sname">${s[0]}</span></button>`;
      }).join('');
    }
  }
  function selector(type,opts,value){
    const show=menu===type,mode=type==='mode',ic=mode?(p.mode===1?'person':'cpu'):'level';
    return `<div class="selector"><button class="select" data-act="menu" data-val="${type}" aria-expanded="${show}">${icon(ic)}${opts[value]}${icon('down')}</button>
      ${show?`<div class="choices">${opts.map((s,i)=>`<button data-act="${type}" data-val="${i}" class="${i===value?'chosen':''}">${s}${i===value?icon('check'):''}</button>`).join('')}</div>`:''}</div>`;
  }
  function controls(){
    if(playing()){
      $('controls').innerHTML=`<div class="live-count">${p.mode===2?'累计伤害 <b id="damage">0</b>':'<span>1P</span><b id="points"></b><span>'+player(1)+'</span>'}</div>
        <button class="pixel-btn compact" data-act="pause">${icon('pause')} 暂停<span class="esc">ESC</span></button>${formButton()}`;
    }else{
      $('controls').innerHTML=`${SelectScreen.mapButton(p)}${formButton()}<div class="selects">${selector('mode',modes,p.mode)}
        ${p.mode===0||p.mode===3?selector('level',levels,p.level):'<span class="modehint">'+(p.mode===1?'三局两胜':'自由练习')+'</span>'}</div>
        <button class="pixel-btn primary" data-act="start" title="按 Enter 开始">${icon('play')}${p.mode===2?'开始练习':p.mode===3?'开始闯关':'开始对决'}</button>`;
    }
    syncForm();
  }
  function shortcuts(i){
    const key=k=>'<kbd>'+keyName(keyboard(i)[k])+'</kbd>';
    const bind=(l,idx)=>`<span class="bind">${idx.map(key).join('')}<span>${l}</span></span>`;
    return `<div class="shortcuts">${p.mode===1?'<b>'+player(i)+'</b>':''}${bind('移动',[0,1])}${bind('跳跃',[2])}${bind('格挡',[3])}${bind('普攻',[4])}${bind('技能',[5,6,7])}</div>`;
  }
  function guide(){
    if(!playing()){
      $('guide').innerHTML=SelectScreen.hints(player);
      return;
    }
    $('guide').innerHTML=shortcuts(0)+(p.mode===1?shortcuts(1):'');
    for(const i of [0,1]){
      $('stick'+i).innerHTML=`<b>${player(i)}</b>`+['◀','▶','跳','挡'].map((key,k)=>
        `<span class="dir d${k}">${key}</span>`).join('')+'<i></i>';
      $('stick'+i).setAttribute('aria-label',player(i)+' 方向盘，向上跳跃，向下格挡');
    }
  }
  function launchStory(options){
    go('arena');
    trial={picks:p.picks,mode:p.mode,level:p.level,stage:p.stage};
    storyBattle=options;
    p.picks=[options.hero||p.picks[0],options.opponent];p.mode=0;p.stage=options.stage;p.level=options.level;
    start();
  }
  function init(start=false){
    SelectScreen.cancelAll();
    if(!start&&trial){Object.assign(p,trial);trial=null;storyBattle=null;}
    Sound.stop();menu='';prevState='';releaseAll();
    XY.normalizePicks(p);
    match=new Battle.Match(storyBattle?{...p,story:storyBattle}:p,signal);
    $('arena').classList.toggle('selecting',!start);
    if(!start)SelectScreen.draw(p,{player,portrait,skillArt});
    if(start){match.start();Sound.start();}
    document.body.classList.toggle('playing',start);
    document.body.classList.toggle('duo',p.mode===1);
    $('skills1').classList.toggle('human',p.mode===1);
    controls();skills();guide();hud();acc=0;last=0;
    if(start||p.classic)Art.render(c,match,p);
  }
  function pickHero(team,id,fromKeys=false){
    if(playing()||page!=='arena')return;
    SelectScreen.override(p,team,id);
    if(!XY.selectHero(p,team,id))return;
    const cursor=document.activeElement?.closest('#pool'+team+' .face');
    save();
    match=new Battle.Match(storyBattle?{...p,story:storyBattle}:p,signal);
    SelectScreen.draw(p,{player,portrait,skillArt});
    skills();hud();
    if(p.classic)Art.render(c,match,p);
    if(fromKeys||cursor)$('pool'+team).querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }
  function start(){
    if(page!=='arena')go('arena');
    SelectScreen.settle();
    if(!playing()){Sound.unlock();init(true);document.activeElement?.blur();window.scrollTo(0,0);}
  }
  function signal(event,m){
    if(event==='go')canvas.parentElement.querySelector('.entrances')?.remove();
    if(event==='round'){releaseAll();skills();hud();return;}
    if(event==='end'){finish(m);return;}
    Sound.play(event,m);
  }
  function frame(now){
    const elapsed=last?Math.min((now-last)/1000,.08):0;last=now;
    if(page==='arena'&&!document.hidden&&modal!=='film'&&!match.paused&&match.state!=='result'){
      if(match.state==='idle')SelectScreen.updateRolls(now);
      if(match.state==='idle'&&!p.classic){
        if(now-lastHud>=1000/24){SelectScreen.animate(now/1000);lastHud=now;}
        requestAnimationFrame(frame);
        return;
      }
      acc+=elapsed;
      while(acc>=Battle.STEP){match.step();acc-=Battle.STEP;}
      if(now-lastHud>=33||prevState!==match.state){
        updateHUD();lastHud=now;
      }
      prevState=match.state;
      Art.render(c,match,p);
    }
    requestAnimationFrame(frame);
  }
  function go(where,finished=null){
    if(playing()&&where!==page){pause();return;}
    if(page==='story'&&where!==page){Story.leave();Sound.stop();}
    if(page!==where){SelectScreen.cancelAll();page=where;menu='';window.scrollTo(0,0);}
    $('arena').hidden=page!=='arena';$('story').hidden=page!=='story';$('book').hidden=!['heroes','shop'].includes(page);
    for(const nav of $$('nav button')){
      if(nav.dataset.val===page)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');
    }
    if(page==='story'){
      if(finished)return Story.finish(finished);
      Story.show();
    }else if(page!=='arena')renderBook();else if(!playing())init();
  }
  function open(type,title,body,opts={}){
    SelectScreen.cancelAll();
    if(!modal)prevFocus=document.activeElement;
    if(playing()&&!match.paused){releaseAll();match.pause(true);Sound.stop();pausedByModal=true;}
    modal=type;$('dialog').className=type;
    $('overlay').hidden=false;
    $('dialog').innerHTML=`<div class="dialog-title"><h2 id="title">${title}</h2>${opts.fixed?'':closeBtn}</div>${body}`;
    $('dialog').scrollTop=0;
    const focus=$('dialog').querySelector('[autofocus]')||$('dialog').querySelector('button');
    if(focus)focus.focus({preventScroll:true});
  }
  function close(resume=true){
    if(modal==='result'&&resume){dismiss();init();return;}
    dismiss();
    if(resume&&playing()&&pausedByModal){match.pause(false);Sound.start();last=0;}
    pausedByModal=false;
  }
  async function watch(){
    open('film','那一剑', '<div id="projector"></div>');
    const projector=$('projector');
    const video=$('cinema').content.firstElementChild.cloneNode(true);
    if(Offline.hasFilm()){
      const url=await Offline.filmSource();
      if(!projector.isConnected){if(url)URL.revokeObjectURL(url);return;}
      if(url)video.src=url;
    }
    video.addEventListener('error',()=>{
      if(!projector.isConnected)return;
      projector.textContent='暂时无法播放宣传片。可以联网后重试，或从主屏幕打开游戏，在设置里保存宣传片。';
    },{once:true});
    projector.appendChild(video);
    video.muted=!p.audio;
    video.play().catch(()=>{ /* native controls allow a second gesture */ });
  }
  function dismiss(){
    if(modal==='film'){
      const video=$('projector')?.querySelector('video');
      video?.pause();
      if(video?.src.startsWith('blob:')){
        const url=video.src;
        video.removeAttribute('src');video.load();
        URL.revokeObjectURL(url);
      }
    }
    $('overlay').hidden=true;modal='';$('dialog').innerHTML='';
    if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});prevFocus=null;
  }
  function pause(){
    if(!playing()||modal)return;
    open('pause','对战暂停',`<div class="summary">${storyBattle?'剧情模式':modes[p.mode]} · ${storyBattle?byId[storyBattle.opponent].name:p.mode===2?'自由练习':'第 '+match.round+' 局'}</div>
      <div class="stack"><button class="pixel-btn primary" data-act="close" autofocus>${icon('play')}继续对战</button>
      <button class="button" data-act="restart">重新开始</button><button class="button" data-act="leave">${storyBattle?"返回剧情":"退出对战"}</button></div>`);
  }
  function finish(m){
    Sound.stop();document.body.classList.remove('playing');
    const draw=m.winner<0,won=m.winner===0,both=p.mode===1;
    releaseAll();
    if(storyBattle){
      Sound.play(won?'win':'lose');
      p.played[m.f[0].h.id]++;
      p.best=Math.max(p.best,m.stats[0].combo);
      init();
      const loot=go('story',m);
      p.gold+=loot.gold;p.gem+=loot.gem;save();
      return;
    }
    if(p.mode===3){
      const count=m.wins[0],gold=40+count*110+(won?350:0),gem=count+(won?6:0);
      p.record=Math.max(p.record,count);p.gold+=gold;p.gem+=gem;p.played[m.f[0].h.id]++;
      p.best=Math.max(p.best,m.stats[0].combo);save();
      Sound.play(won?'win':'lose');
      const trail=m.rivals.map((id,i)=>`<div class="${i<count?'passed':i===count?'failed':''}">${portrait(byId[id])}<small>${i<count?'胜':i===count?'止步':id}</small></div>`).join('');
      open('result',won?'二十五连擂主':'擂台战报',`<div class="summary">${m.f[0].h.name} · 通过 ${count} / ${m.rivals.length} 关　最高纪录 ${p.record} 关</div>
        <div class="trail">${trail}</div><div class="reward">本次奖励 <b>${coin('gold',gold)}</b> <b>${coin('gem',gem)}</b></div>
        <div class="dialog-buttons"><button class="button" data-act="leave">返回竞技场</button><button class="pixel-btn primary" data-act="restart" autofocus>再闯一次</button></div>`,{fixed:true});
      return;
    }
    const title=draw?'平局':both?player(m.winner)+' 获胜':won?'对决胜利':'对决落败';
    Sound.play(draw||won||both?'win':'lose');
    const gold=both?120:draw?90:won?[110,180,280][p.level]:50;
    const gem=both?1:won?p.level+1:0;
    p.gold+=gold;p.gem+=gem;
    p.played[m.f[0].h.id]++;if(both)p.played[m.f[1].h.id]++;
    if(!both){if(draw)p.draws++;else if(won)p.wins++;else p.losses++;}
    p.best=Math.max(p.best,m.stats[0].combo,both?m.stats[1].combo:0);save();
    const report=i=>`<div class="result-side">${portrait(m.f[i].h)}<b>${player(i)} · ${m.f[i].h.name}</b><span>伤害 ${m.stats[i].damage}</span><span>最高连击 ${m.stats[i].combo}</span></div>`;
    open('result',title,`<div class="report">${report(0)}<strong>${m.wins.join(' : ')}</strong>${report(1)}</div>
      <div class="reward">本场奖励 <b>${coin('gold',gold)}</b>${gem?'<b>'+coin('gem',gem)+'</b>':''}</div>
      <div class="dialog-buttons"><button data-act="leave" class="button">返回竞技场</button>
      <button data-act="restart" class="pixel-btn primary" autofocus>再来一局</button></div>`,{fixed:true});
  }
  function skillDesc(h,k){
    const [name,cd,cost,damage,range,desc]=h.skills[k];
    const n=h.skills[k][6]??(['Y','S'].includes(h.id)&&k===1?3:['Y','V','S'].includes(h.id)&&k===3?4:h.id==='V'&&k===1?2:1);
    const w=gear[p.equip[h.id]];
    const d=k?damage:Math.round(damage*w.atk);
    const seconds=+(cd*(k?w.cd:1)).toFixed(2);
    return `<div class="skill-info">${skillArt(h,k)}<div><b>${name}</b><div class="meta">${d?'伤害 '+d+(n>1?' × '+n:'')+' · ':''}冷却 ${seconds}s · 能量 ${cost}</div><p>${desc}</p></div></div>`;
  }
  function showAbility(i,k){
    side=i;const h=match.f[i].h;
    open('details',h.id+' '+h.name+' · '+labels[k+4],skillDesc(h,k)+`<button class="button wide" data-act="seeHero" data-val="${h.id}">查看英雄图鉴</button>`);
  }
  function showHelp(){
    const controlsTable=[0,...(p.mode===1?[1]:[])].map(i=>`<div class="rowhead">${player(i)} · ${byId[p.picks[i]].name}</div>${shortcuts(i)}
    <div class="keylist">${byId[p.picks[i]].skills.map((s,k)=>`<span><kbd>${keyName(keyboard(i)[k+4])}</kbd> ${s[0]}</span>`).join('')}</div>`).join('');
    open('help','操作说明',`<p class="draft-guide">开局前，点击两侧头像即可换人，也可用 WASD 选择左侧、方向键选择右侧，按 Enter 开战。</p>`+controlsTable+`<div class="instructions"><p>${p.mode===2?'练习不限时。靶子脱离战斗 2.5 秒后回满生命。你的能量无限，技能冷却缩至四分之一。':p.mode===3?'右边选择首位对手，用同一位英雄依次击败其余二十五位。每关一局，恢复生命并切换场景。每局 90 秒，超时比较生命比例，落败或平局即止步。':'三局两胜，每局 90 秒。击倒对手获胜，超时比较剩余生命比例。三局后胜局相同则平局。'}</p>
    <p>自动面向对手，按住普攻可连发。跳跃能越过剑气，看到地面红圈就离开落点。</p>
    <p>上方是生命条，下方金色条是能量。技能消耗能量，松开格挡可恢复。格挡减伤 75%，耗尽能量会破防。</p>
    <p>点击立绘下方的名字进入图鉴，点击招式图标查看说明。对战中触按图标可直接施放。按 Q 切换人形和字母，按 Esc 暂停或继续。</p><p>手机上左手滑方向盘，向上跳、向下挡，斜上方可以边跑边跳。右手点招式，按住普攻可以连发。</p></div>`);
  }
  function settings(){
    const toggle=(k,label)=>`<button class="option" data-act="toggle" data-val="${k}" aria-pressed="${p[k]}">${label}<span>${p[k]?'开':'关'}</span></button>`;
    open('settings','游戏设置',`<label class="name-row">玩家昵称 <input id="name" autocomplete="off" maxlength="14" aria-label="玩家昵称"></label>
      <div class="career">人机战绩　${p.wins} 胜　${p.losses} 负　${p.draws} 平<br>最高连击　${p.best}　 ·　二十五连擂台　${p.record}/${roster.length-1}</div>
      ${toggle('audio','游戏声音')}${toggle('music','战斗音乐')}${toggle('shake','命中震动')}${toggle('classic','经典字符模式')}
      ${Offline.setting()}
      <p class="savehint">${stored?'进度自动保存在当前设备':'当前浏览器无法保存进度'}</p>
      <button data-act="close" class="pixel-btn primary wide">完成</button>`);
    $('name').value=p.name;
  }

  function asciiWeapon(id,w){
    const lines=XY.glyphs(id,w).map(x=>x.replaceAll('<','&lt;')).join('\n');
    return '<pre class="ascii" style="color:'+(gear[w].color||byId[id].tint)+'">'+lines+'</pre>';
  }
  function heroPicker(h){
    return `<button class="hero-pick ${selected===h.id?'current':''}" data-act="hero" data-val="${h.id}" style="--accent:${h.tint}">${p.classic?asciiWeapon(h.id,0):portrait(h)}
      <span>${h.id} ${h.name}<small>${p.classic?'read '+(XY.classicOrder.indexOf(h.id)+1):page==='shop'?h.kind:h.en}</small></span></button>`;
  }
  function buyButtons(item){
    const product=gear[item];
    const buy=cur=>`<button class="button buy" data-act="buy" data-val="${cur}">${coin(cur,product[cur])} 购买</button>`;
    return `<div class="actions">${buy('gold')}${buy('gem')}</div>`;
  }
  function heroDetails(h){
    const pick=i=>`<button class="${i===side?'pixel-btn primary':'button'}" data-act="assign" data-val="${i}">${p.picks[i]===h.id?player(i)+' 已选':'设为 '+player(i)}</button>`;
    return `<div class="large-hero">
        <div class="profile">${portrait(h)}<div><h2><span>${h.id}</span> ${h.name}</h2><small>${h.en}</small><p>${h.blurb}</p></div></div>
        <div class="metrics"><span>生命 <b>${Math.round(h.hp*gear[p.equip[h.id]].hp)}</b></span><span>出场 <b>${p.played[h.id]}</b> 次</span><span>全员免费</span></div>
        <div class="stats">${h.stats.map((n,i)=>`<div class="stat" style="--col:${['#63df91','#ff6571','#44dfea','#da7dff'][i]}"><span>${['生存能力','攻击伤害','技能效果','操作难度'][i]}</span><div><i style="width:${n}%"></i></div><b>${n}%</b></div>`).join('')}</div>
        <button class="current-weapon" data-act="toShop"><canvas width="140" height="120" data-weapon="${p.equip[h.id]}"></canvas><span>装备武器　<b>${gear[p.equip[h.id]].prefix+h.kind}</b></span>${icon('swap')}</button>
        <div class="actions">${pick(0)}${pick(1)}</div>
        <button class="try" data-act="try">${icon('play')} 练习招式</button>
      </div><div class="all-skills"><h3>技能一览</h3>${h.skills.map((s,k)=>skillDesc(h,k)).join('')}</div>`;
  }
  function shopDetails(h){
    const w=gear[shopItem],have=!shopItem||p.bag.includes(h.id+shopItem),using=p.equip[h.id]===shopItem;
    const item=(it,i)=>`<button class="shop-item ${i===shopItem?'current':''}" data-act="item" data-val="${i}">
       ${p.classic?asciiWeapon(h.id,i):'<canvas width="348" height="300" data-weapon="'+i+'"></canvas>'}<b>${it.prefix+h.kind}</b>
       <small>${i===p.equip[h.id]?'已装备':!i||p.bag.includes(h.id+i)?'已拥有':coin('gold',it.gold)+'　'+coin('gem',it.gem)}</small></button>`;
    return `<div class="inventory">${gear.map(item).join('')}</div>
      <div class="inspect"><div class="weapon-display"><canvas width="348" height="300" data-weapon="${shopItem}"></canvas>${asciiWeapon(h.id,shopItem)}</div>
        <h2>${w.prefix+h.kind}</h2><small>${h.id} · ${h.name}专用</small><p>${w.desc}</p><div class="perk">${w.effect}</div>
        ${have?`<button class="pixel-btn primary wide" data-act="equip" ${using?'disabled':''}>${using?'已装备':'装备武器'}</button>`:buyButtons(shopItem)}
      </div>`;
  }
  function renderBook(){
    const h=byId[selected],shop=page==='shop';
    $('book').innerHTML=`<div class="book-head"><h1>${icon(shop?'shop':'hero')} ${shop?'武器商店':'英雄图鉴'}</h1><button class="button back" data-act="page" data-val="arena">返回竞技场</button></div>
      <div class="book-panel ${shop?'shopview':''}" style="--theme:${h.tint}">
      <aside>${(p.classic?XY.classicOrder.map(id=>byId[id]):roster).map(heroPicker).join('')}${p.classic?'<span class="read">* read: '+(XY.classicOrder.indexOf(selected)+1)+' _ *</span>':''}</aside>
      ${shop?shopDetails(h):heroDetails(h)}</div>`;
    for(const el of $$('[data-weapon]'))Art.drawItem(el,h.id,gear[Number(el.dataset.weapon)]);
  }
  function chooseCurrency(cur){
    if(page!=='shop'||!shopItem)return;
    const item=shopItem,h=byId[selected],prod=gear[item];
    const amount=prod[cur];
    if(p[cur]<amount){notice('余额不足，完成对战可获得奖励');return;}
    purchase={item,id:h.id,cur};
    const title='购买并装备';
    open('buy',title,`<p class="ask">花费 <b>${coin(cur,amount)}</b> ${title} <em>${prod.prefix+h.kind}</em>？</p>
      <div class="dialog-buttons"><button class="button" data-act="close">取消</button><button class="pixel-btn primary" data-act="pay">确认</button></div>`);
  }
  function confirmPay(){
    if(!purchase)return;
    const {item,id,cur}=purchase;purchase=null;
    const paid=XY.purchase(p,id,item,cur);
    close();
    if(paid){Sound.play('buy');save();renderBook();notice('购买成功，武器已装备');}
    else notice('无法购买，请检查余额和已拥有的物品');
  }
  function full(){
    if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return;}
    const fallback=()=>{document.body.classList.toggle('expanded');$('full').title=document.body.classList.contains('expanded')?'退出全屏':'全屏';};
    if(document.body.classList.contains('expanded')){fallback();return;}
    if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(fallback);
    else fallback();
  }
  // Menu actions are locked while a match runs. Opening help/settings suspends the simulation.
  document.addEventListener('click',e=>{
    if(e.target===$('overlay')&&modal!=='result'){close();return;}
    const button=e.target.closest('button[data-act]');
    const act=button?.dataset.act,val=button?.dataset.val,n=Number(val);
    if(menu&&act!=='menu'){menu='';if(!playing())controls();}
    if(!button||button.disabled)return;
    if(modal&&!$('dialog').contains(button))return;
    Sound.unlock();if(!['skill','move','audio','film','shuffle'].includes(act)&&modal!=='film')Sound.play('click');
    switch(act){
      case 'page':
        if(playing()){pause();break;}
        if(page==='arena'||page==='story'){selected=p.picks[0];side=0;}
        if(val==='shop')shopItem=p.equip[selected];
        go(val);break;
      case 'menu':menu=menu===val?'':val;controls();break;
      case 'try':
        trial={picks:p.picks,mode:p.mode};p.picks=[selected,selected==='Y'?'X':'Y'];p.mode=2;
        page='arena';$('book').hidden=true;$('arena').hidden=false;
        for(const btn of $$('nav button')){if(btn.dataset.val===page)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');}
        window.scrollTo(0,0);start();break;
      case 'pick':pickHero(+button.dataset.side,val);break;
      case 'shuffle':
        if(e.detail)button.blur();
        SelectScreen.shuffle(p,n,{portrait,skillArt,pickHero});break;
      case 'cycle':
        p.stage=(p.stage+XY.stages.length+n)%XY.stages.length;
        save();controls();hud();
        if(e.detail===0)$('controls').querySelector('[data-act="cycle"][data-val="'+val+'"]').focus();
        break;
      case 'map':maps();break;
      case 'place':p.stage=n;save();close();init();break;
      case 'mode':case 'level':p[act]=n;XY.normalizePicks(p);save();init();break;
      case 'start':start();break;
      case 'close':close();break;
      case 'pause':pause();break;
      case 'restart':close(false);init(true);break;
      case 'leave':{const story=!!storyBattle;close(false);init();if(story)go('story');break;}
      case 'settings':settings();break;
      case 'offline':Offline.panel();break;
      case 'offlineRetry':Offline.prepare();break;
      case 'filmSave':Offline.saveFilm();break;
      case 'film':watch();break;
      case 'help':showHelp();break;
      case 'form':switchForm();break;
      case 'classic':SelectScreen.settle();p.classic=!p.classic;save();Art.render(c,match,p);break;
      case 'fullscreen':full();break;
      case 'audio':case 'toggle':{
        const k=act==='audio'?'audio':val;
        p[k]=!p[k];save();Sound.unlock();if(playing()&&!match.paused)Sound.start();
        if(page==='story')Story.resume();
        if(act==='toggle'){
          button.querySelector('span').textContent=p[k]?'开':'关';button.setAttribute('aria-pressed',String(p[k]));
          if(k==='classic'){Art.render(c,match,p);if(page==='heroes'||page==='shop')renderBook();}
        }
        Sound.play('click');break;
      }
      case 'skill':{
        const i=+val[0],k=+val[1];
        if(playing()){if(i&&p.mode!==1){open('details',player(i)+' · '+match.f[i].h.name,skillDesc(match.f[i].h,k));break;}if(!e.detail&&(!i||p.mode===1)){match.setInput(i,k+4,true);match.setInput(i,k+4,false);}break;}
        showAbility(i,k);break;
      }
      case 'seeHero':close();selected=val;go('heroes');break;
      case 'choose':side=n;selected=p.picks[n];go('heroes');break;
      case 'hero':selected=val;shopItem=p.equip[selected];renderBook();break;
      case 'assign':
        if(XY.selectHero(p,n,selected)){save();go('arena');}
        break;
      case 'toShop':shopItem=p.equip[selected];go('shop');break;
      case 'item':shopItem=n;renderBook();break;
      case 'buy':chooseCurrency(val);break;
      case 'pay':confirmPay();break;
      case 'equip':
        if(!shopItem||p.bag.includes(selected+shopItem)){p.equip[selected]=shopItem;save();renderBook();notice('已装备 '+gear[shopItem].prefix+byId[selected].kind);}
        break;
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='name'){p.name=e.target.value.trim()||'Coke';save();}
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='KeyQ'&&page==='arena'&&!modal){if(!e.repeat)switchForm();e.preventDefault();return;}
    if(e.code==='Escape'){
      e.preventDefault();if(e.repeat)return;
      if(modal)close();else if(menu){menu='';controls();}else if(playing())pause();else if(page==='story')Story.escape();else if(page!=='arena')go('arena');else document.body.classList.remove('expanded');return;
    }
    if(modal){
      if(e.code==='Tab'){
        const list=$$('#dialog button:not(:disabled),#dialog input,#dialog video');
        if(!list.length)return;
        const first=list[0],last=list[list.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
      return;
    }
    if(page==='story')return;
    if(page!=='arena'){
      if(p.classic&&(/^Digit[1-8]$/.test(e.code)||/^Key[A-Z]$/.test(e.code))){
        selected=e.code.startsWith('Key')?e.code.slice(3):XY.classicOrder[Number(e.code.slice(5))-1+(e.shiftKey?8:0)];shopItem=p.equip[selected];renderBook();Sound.play('click');e.preventDefault();
      }
      return;
    }
    if(!playing()){
      if(menu)return;
      const move=SelectScreen.navigate(p,e.code);
      if(move){
        e.preventDefault();
        if(e.repeat)return;
        Sound.unlock();Sound.play('click');pickHero(...move,true);
        return;
      }
      const focus=document.activeElement;
      const action=focus?.dataset?.act;
      if((e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space')&&
         (focus?.tagName!=='BUTTON'||['pick','cycle','form','start'].includes(action))){
        e.preventDefault();if(!e.repeat)start();
      }
      return;
    }
    if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return;}
    for(let i=0;i<(p.mode===1?2:1);i++){
      const k=keyboard(i).indexOf(e.code);
      if(k!==-1){e.preventDefault();if(!e.repeat)match.setInput(i,k,true);}
    }
  });
  document.addEventListener('keyup',e=>{
    if(!playing())return;
    for(let i=0;i<(p.mode===1?2:1);i++){
      const k=keyboard(i).indexOf(e.code);if(k!==-1)match.setInput(i,k,false);
    }
  });
  // Each contact owns its own held inputs. Sliding across a diagonal keeps
  // movement live while jump fires once, independently of the attacking thumb.
  function steer(input,e){
    const {i,btn,held}=input,box=btn.getBoundingClientRect();
    const dx=(e.clientX-box.left)/box.width*2-1,dy=(e.clientY-box.top)/box.height*2-1;
    const r=Math.max(1,Math.hypot(dx,dy));
    const horizontal=Math.max(.17,Math.abs(dy)*.44);
    const vertical=Math.max(.21,Math.abs(dx)*.55);
    const next=[dx< -horizontal,dx>horizontal,dy< -vertical,dy>vertical];
    next.forEach((on,k)=>{
      if(on===held[k])return;
      btn.querySelector('.d'+k).classList.toggle('held',on);
      match.setInput(i,k,on);held[k]=on;
    });
    btn.style.setProperty('--dx',dx/r*62+'%');
    btn.style.setProperty('--dy',dy/r*62+'%');
  }
  // A finger lifted after a modal opens can synthesize a tap on the new
  // surface (including the exit button). These controls already use Pointer Events.
  $('arena').addEventListener('touchstart',e=>{
    if(playing()&&!modal&&e.cancelable&&e.target.closest('.stick,.ability')&&
       (p.mode===1||!e.target.closest('#skills1')))e.preventDefault();
  },{passive:false});
  document.addEventListener('pointerdown',e=>{
    Sound.unlock();
    const btn=e.target.closest('[data-act="skill"],[data-pad]');
    if(!btn||!playing()||modal||e.button>0)return;
    const pad=btn.hasAttribute('data-pad'),i=pad?Number(btn.dataset.pad):Number(btn.dataset.val[0]);
    if(i&&p.mode!==1)return;
    e.preventDefault();
    if([...pointerKeys.values()].some(key=>key.btn===btn))return;
    btn.setPointerCapture?.(e.pointerId);btn.classList.add('held');
    const input={i,btn,held:[false,false,false,false]};
    pointerKeys.set(e.pointerId,input);
    if(pad)steer(input,e);
    else{input.k=Number(btn.dataset.val[1])+4;match.setInput(i,input.k,true);}
  });
  document.addEventListener('pointermove',e=>{
    const key=pointerKeys.get(e.pointerId);
    if(key&&key.k===undefined)steer(key,e);
  });
  function release(e){
    const key=pointerKeys.get(e.pointerId);if(!key)return;
    const {btn,i,held,k}=key;
    btn.classList.remove('held');pointerKeys.delete(e.pointerId);
    if(k!==undefined){match.setInput(i,k,false);return;}
    held.forEach((on,j)=>{if(on)match.setInput(i,j,false);});
    btn.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
    btn.style.removeProperty('--dx');btn.style.removeProperty('--dy');
  }
  function releaseAll(){for(const pointerId of pointerKeys.keys())release({pointerId});}
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,release);
  document.addEventListener('contextmenu',e=>{if(playing()&&e.target.closest('.deck'))e.preventDefault();});
  function away(){if(playing()&&!modal)pause();Sound.stop();}
  window.addEventListener('blur',away);
  function resumeStory(){if(page==='story'&&!document.hidden)Story.resume();}
  window.addEventListener('focus',resumeStory);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else resumeStory();last=0;});
  document.addEventListener('fullscreenchange',()=>{$('full').title=document.fullscreenElement?'退出全屏':'全屏';});
  for(const el of $$('[data-ico]'))el.innerHTML=icon(el.dataset.ico);
  Story.init({root:$('story'),portrait,icon,play:launchStory,exit:()=>go('arena'),notify:notice,hero:()=>byId[p.picks[0]]});
  wallet();init();requestAnimationFrame(frame);
  if(new URLSearchParams(location.search).get('story')==='city')go('story');
  Offline.init(open);
  if(!stored)notice('无法读取本地存档，已使用初始设置');
})();
