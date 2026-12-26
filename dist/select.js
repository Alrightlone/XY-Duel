'use strict';
// Shared by the two independent character cursors. Only the chosen pair enters a match.
const SelectScreen=(()=>{
  const {roster,byId,stages}=XY;
  const $=id=>document.getElementById(id);
  const layer=$('versus').getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const directions=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
  const previous=['',''];
  const rolls=[null,null];
  const paintingClass=h=>['','second-page','third-page','fourth-page','fifth-page','sixth-page','seventh-page'][Math.floor(h.index/4)];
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
      root.innerHTML=`<div class="painting ${paintingClass(h)}${animate?' changing':''}"></div>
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
          <button class="shuffle" data-act="shuffle" data-val="${i}" aria-label="为${team}随机选择英雄">
            ${icon('die')}<span>随机</span><i class="fast" aria-hidden="true"></i>
          </button>
          <span class="roll-result" role="status"></span>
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
    const options=roster.filter(h=>h.id!==p.picks[i]&&
      (p.mode!==3||(h.id!==p.picks[1-i]&&h.id!==rolls[1-i]?.target)));
    return options[Math.floor(Math.random()*options.length)].id;
  }
  // A continuous circuit of neighbouring portraits in each layout. Rotate it
  // so the independently drawn hero is always the last stop.
  function route(faces,target,i){
    const cols=getComputedStyle(faces).gridTemplateColumns.split(' ').length;
    const path={
      4:[0,1,2,3,7,11,15,19,23,22,25,24,21,20,16,17,18,14,10,6,5,9,13,12,8,4],
      7:[0,1,2,3,4,5,6,13,20,19,12,11,10,9,8,15,16,17,18,25,24,23,22,21,14,7]
    }[cols];
    if(i)path.reverse();
    const cut=path.indexOf(byId[target].index)+1;
    return path.slice(cut).concat(path.slice(0,cut)).map(j=>roster[j]);
  }
  function buildReel(r,portrait,skillArt){
    const {i,path,classic}=r,last=path.at(-1),el=document.createElement('div');
    el.className='reel team'+i;
    el.setAttribute('aria-hidden','true');
    // Use the small portraits already visible on the grid. Fetch the final
    // banner and skills behind the opaque reel while the portraits are moving.
    const cards=[...path.slice(1,4).reverse(),...path,...path.slice(0,3)];
    el.innerHTML=`<div class="reel-art"><div class="painting ${paintingClass(last)}"></div>${skillArt(last,0)}</div>
      <div class="reel-window">
        <div class="reel-strip">${cards.map((h,j)=>`<div class="reel-card" style="transform:translateX(${(i?1:-1)*(j-3)*100}%)">
          ${portrait(h)}<span class="reel-name"><b>${h.id}</b>${h.name}</span>
        </div>`).join('')}</div>
        <div class="reel-sight"></div>
      </div><i class="reel-speed"></i>`;
    (classic?document.querySelector('#arena .stage'):$('banner'+i)).append(el);
    r.el=el;r.strip=el.querySelector('.reel-strip');
  }
  function shuffle(p,i,{portrait,skillArt,pickHero}){
    if(rolls[i])return;
    const pool=$('pool'+i),faces=pool.querySelector('.faces');
    const target=randomPick(p,i),path=route(faces,target,i);
    const r=rolls[i]={i,target,classic:p.classic,pool,faces,path,pickHero,
      button:pool.querySelector('.shuffle'),cells:path.map(h=>faces.children[h.index]),
      start:performance.now(),reduced:reduce.matches,at:-1};
    pool.querySelector('.roll-result').textContent='';
    pool.classList.add('rolling');
    r.button.setAttribute('aria-disabled','true');
    r.button.querySelector('span').textContent='抽取';
    if(!r.reduced){
      buildReel(r,portrait,skillArt);
      r.cursor=document.createElement('i');r.cursor.className='roll-cursor';
      faces.append(r.cursor);
      measure(r);
      r.observer=new ResizeObserver(()=>measure(r));r.observer.observe(faces);
    }
    slide(r,0);
  }
  function measure(r){
    r.positions=r.cells.map(el=>[el.offsetLeft,el.offsetTop]);
    r.cursor.style.width=r.cells[0].offsetWidth+'px';
    r.cursor.style.height=r.cells[0].offsetHeight+'px';
  }
  function slide(r,t){
    // Ease out over the last few faces. The strip, cursor and sound use one
    // clock so frames skipped on a slower phone never delay the reveal.
    const pos=(r.path.length-1)*(1-(1-t)**1.9);
    const index=r.reduced?Math.floor(t*4)*6:Math.round(pos);
    if(r.at!==index){
      r.cells[r.at]?.classList.remove('passing');
      r.at=index;
      r.cells[index].classList.add('passing');
      if(!r.reduced)Sound.play('roll',index);
    }
    if(r.reduced)return;
    r.strip.style.transform=`translate3d(${pos*100*(r.i?-1:1)}%,0,0)`;
    const j=Math.floor(pos),[x,y]=r.positions[j],[nx,ny]=r.positions[j+1]||r.positions[j];
    r.cursor.style.transform=`translate3d(${x+(nx-x)*(pos-j)}px,${y+(ny-y)*(pos-j)}px,0)`;
  }
  function cancel(i){
    const r=rolls[i];if(!r)return;
    rolls[i]=null;
    r.observer?.disconnect();r.cursor?.remove();r.el?.remove();
    r.cells[r.at]?.classList.remove('passing');
    r.pool.classList.remove('rolling');
    r.button.removeAttribute('aria-disabled');
    r.button.querySelector('span').textContent='随机';
  }
  function cancelAll(){cancel(0);cancel(1);}
  function override(p,i,id){
    cancel(i);
    if(p.mode===3&&(id===p.picks[1-i]||id===rolls[1-i]?.target))cancel(1-i);
  }
  function finish(i,reveal){
    const r=rolls[i];if(!r)return;
    cancel(i);
    r.pickHero(i,r.target,document.activeElement===r.button);
    const h=byId[r.target];
    r.pool.querySelector('.roll-result').textContent='抽中 '+h.id+' '+h.name;
    if(!reveal)return;
    Sound.play('lock-in');
    if(r.reduced)return;
    const face=r.cells.at(-1);
    face.animate([{transform:'scale(.93)'},{transform:'scale(1.09)',offset:.36},{transform:'scale(1)'}],270);
    const flare=document.createElement('i');
    flare.className='roll-flare team'+i;
    (r.classic?document.querySelector('#arena .stage'):$('banner'+i)).append(flare);
    flare.addEventListener('animationend',()=>flare.remove(),{once:true});
  }
  function updateRolls(now){
    for(const r of rolls){
      if(!r)continue;
      const t=Math.max(0,now-r.start)/(r.reduced?380:1580);
      if(t>=1)finish(r.i,true);else slide(r,t);
    }
  }
  function settle(){finish(0,false);finish(1,false);}
  function animate(t){if(!reduce.matches)versus(t);}
  return {paintingClass,draw,hints,animate,mapButton,navigate,shuffle,updateRolls,settle,override,cancelAll};
})();
