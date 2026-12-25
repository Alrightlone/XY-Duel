'use strict';
// Shared by the two independent character cursors. Only the chosen pair enters a match.
const SelectScreen=(()=>{
  const {roster,byId,stages}=XY;
  const $=id=>document.getElementById(id);
  const layer=$('versus').getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const directions=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
  const previous=['',''];
  let ratio=1;
  const observer=new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    if(!height)return;
    ratio=width/height*428/1600;versus(0);
  });
  observer.observe(layer.canvas);
  const randomWithSeed=n=>{const k=Math.sin(n*46.931+38.4)*562.254;return k-Math.floor(k);};
  // The seam matches the sloped clip on the two paintings.
  function versus(t) {
    const c=layer;
    c.clearRect(0,0,1600,428);
    c.save();
    c.translate(800,214);
    c.transform(1,0,-96/428,1,0,0);
    const ribbon=c.createLinearGradient(-116,0,116,0);
    ribbon.addColorStop(0,'#08163100');
    ribbon.addColorStop(.38,'#02071eda');
    ribbon.addColorStop(.5,'#060718');
    ribbon.addColorStop(.62,'#02071eda');
    ribbon.addColorStop(1,'#16071e00');
    c.fillStyle=ribbon;c.fillRect(-116,-214,232,428);
    c.fillStyle='#05081b';c.fillRect(-9,-214,18,428);
    c.shadowBlur=22;c.shadowColor='#ffc056';c.fillStyle='#ffc856';c.fillRect(-3,-214,6,428);
    c.fillStyle='#fff9b0';c.fillRect(-1,-214,2,428);c.shadowBlur=0;
    for(let i=0;i<38;i++){
      const p=(randomWithSeed(i)+t*(.43+randomWithSeed(i+31)*.54))%1;
      c.globalAlpha=Math.sin(Math.PI*p)*.95;
      const sign=i%2?1:-1;
      c.fillStyle=i%3===0?'#fff6ba':'#ffbe54';
      c.fillRect(Math.round((p*112+9)*sign),Math.round((randomWithSeed(i*5)-.5)*473-p*80),3+(i%3),4+(i%4));
    }
    c.restore();
    const size=ratio<.8?1.87:1.54;
    c.save();c.translate(800,215);c.scale(size,size*ratio);c.translate(-640,-355);
    Art.vs(c,t);c.restore();
  }

  function banner(h,i,player,skillArt,animate) {
    const root=$('banner'+i),slot=h.index%4;
    // Each atlas contains four equal 2:1 landscapes. All heroes look toward center.
    if(root.dataset.hero!==h.id){
      root.dataset.hero=h.id;
      root.style.setProperty('--hx',slot%2*100+'%');
      root.style.setProperty('--hy',Math.floor(slot/2)*100+'%');
      root.style.setProperty('--mhx',slot%2?'85%':'12%');
      root.innerHTML=`<div class="painting ${['','second-page','third-page','fourth-page'][Math.floor(h.index/4)]}${animate?' changing':''}"></div>
        <div class="banner-shade"></div>
        <div class="identity">
          <button class="hero-name" data-act="choose" data-val="${i}" title="查看${h.name}图鉴">
            <canvas width="102" height="102" aria-hidden="true"></canvas>
            <span class="name-copy"><b>${h.name}</b><small>${h.en}</small></span>
          </button>
          <div class="loadout">${h.skills.map((s,k)=>`<button data-act="skill" data-val="${i}${k}" title="${s[0]} · 点击查看招式" aria-label="${h.name} · ${s[0]}">${skillArt(h,k)}</button>`).join('')}</div>
        </div>`;
      root.querySelector('canvas').getContext('2d').drawImage(Art.letter(h),0,0);
    }
    root.querySelector('.hero-name').setAttribute('aria-label',player(i)+' · '+h.id+' '+h.name+' · 查看图鉴');
  }

  function rosterPanel(p,i,player,portrait){
    const team=player(i),root=$('pool'+i);
    const label=!i?'选择英雄':p.mode===3?'首位对手':p.mode===1?'选择英雄':p.mode===2?'练习对手':'选择对手';
    if(root.dataset.mode!==String(p.mode)){
      root.dataset.mode=String(p.mode);
      root.innerHTML=`<div class="pool-header">
          <h2 id="role${i}"><b>${team}</b>${label}</h2>
          <span class="rule"></span>
          <button class="shuffle" data-act="shuffle" data-val="${i}" aria-label="为${team}随机选择英雄">${icon('die')}随机</button>
        </div>
        <div class="faces" role="group" aria-labelledby="role${i}">
          ${roster.map(h=>`<button class="face" data-act="pick" data-side="${i}" data-val="${h.id}" aria-label="${team} · ${h.id} ${h.name}" title="${h.id} · ${h.name}">
            ${portrait(h)}<span class="badge">${h.id}</span>
            <span class="corners"></span>
          </button>`).join('')}
        </div>`;
    }
    const selected=p.picks[i];
    for(const b of root.querySelectorAll('.face')){
      const on=b.dataset.val===selected;
      b.setAttribute('aria-pressed',String(on));
      b.tabIndex=on?0:-1;
    }
  }

  function draw(p,{player,portrait,skillArt}){
    for(let i=0;i<2;i++){
      const h=byId[p.picks[i]];
      banner(h,i,player,skillArt,!!previous[i]&&previous[i]!==h.id);
      rosterPanel(p,i,player,portrait);
      previous[i]=h.id;
    }
    versus(0);
  }

  function mapButton(p) {
    return `<div class="map-preview map${p.stage}">
      <button data-act="cycle" data-val="-1" aria-label="上一座擂台" title="上一座擂台">${icon('prev')}</button>
      <button data-act="map" id="map" title="切换擂台" aria-label="当前擂台 ${stages[p.stage]}，点击切换"><span>${stages[p.stage]}</span></button>
      <button data-act="cycle" data-val="1" aria-label="下一座擂台" title="下一座擂台">${icon('next')}</button>
    </div>`;
  }
  function hints(player){
    return `<div class="select-hints">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <b>1P</b> 选人</span>
      <span><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> <b>${player(1)}</b> 选人</span>
      <span><kbd>Enter</kbd> 开始</span>
    </div>`;
  }

  function navigate(p,code){
    for(let i=0;i<2;i++){
      const key=directions[i].indexOf(code);
      if(key===-1)continue;
      const at=byId[p.picks[i]].index;
      const faces=$('pool'+i).querySelector('.faces');
      const cols=getComputedStyle(faces).gridTemplateColumns.split(' ').length;
      const jump=key===0||key===2?-1:1;
      const row=at-at%cols,len=Math.min(roster.length-row,cols);
      let next=row+(at%cols+len+jump)%len;
      if(key>=2){
        next=at+cols*jump;
        if(next>=roster.length)next=at%cols;
        if(next<0)next=at+Math.floor((roster.length-1-at)/cols)*cols;
      }
      return [i,roster[next].id];
    }
  }
  function randomPick(p,i){
    const options=roster.filter(h=>h.id!==p.picks[i]&&(p.mode!==3||h.id!==p.picks[1-i]));
    return options[Math.floor(Math.random()*options.length)].id;
  }
  function animate(t){if(!reduce.matches)versus(t);}
  return {draw,hints,animate,mapButton,navigate,randomPick};
})();
