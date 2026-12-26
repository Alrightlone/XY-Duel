'use strict';
// Each drawing in Xiaoman’s notebook has a front (challenge) and a back (aftermath).
const Story = (() => {
  const chapters = [
    {title:'门缝里的作业本', stage:0, fights:[
      {id:'Y', title:'会动的铅笔画', hp:.76, damage:.7,
        before:'暑假还剩最后一个晚上。小满从门缝底下塞进来一本数学作业本。我刚翻开，一支铅笔画的箭就扎进了电脑屏幕。',
        line:'哎，帮我把弓也递进来！还在纸上呢。',
        after:'我捏住弓梢，往屏幕里一送。弓手接过弓，射掉了封皮上的「数学」两个字。底下是我俩的游戏名，《诸大侠大战怪兽》。',
        reply:'她说你写程序，她画人。今晚得让你把大伙儿都认全。',
        tip:'迎着弓手的箭格挡，等她射完三箭再靠近。'},
      {id:'V', title:'白纸上的脚印', hp:.84, damage:.8,
        before:'整个暑假，小满都坐在我右手边，陪我试游戏。我上百度查 Free Pascal 的语法，她就趴在桌上画画。可这页怎么是空的？',
        line:'别拿橡皮擦！我就剩这一行脚印了。',
        after:'我把台灯拉近。纸上密密麻麻全是擦过的刀痕。小满画了二十七遍，才弄明白影忍从人背后跳出来时，哪只脚应该先着地。',
        reply:'第二十六遍也行。就是鞋穿反了。',
        tip:'回旋镖会飞回来。影忍贴身开大时，先拉开距离。'},
      {id:'T', title:'第三下敲门声', hp:.82, damage:.77,
        before:'咚，咚。我以为小满吃完饭了，跑去开门，楼道里一个人也没有。回到桌前，雷卫正举着锤子往屏幕上瞄。',
        line:'借你一根手指头，帮我按住这页。我要抡圆了！',
        after:'第三锤砸开了两页粘在一起的纸。中间夹着张战绩表。诸大侠胜四十二场，怪兽胜零场。怪兽那一栏，有人用红笔打了个问号。',
        reply:'一场都没赢过？那她还天天来找你玩？',
        tip:'雷盾亮起时先攒能量。护盾消失后再放绝招。'}
    ]},
    {title:'一场也没赢', stage:1, fights:[
      {id:'A', title:'烧焦的按键', hp:.91, damage:.92,
        before:'我找出最早那版纯文字游戏。按 X，诸大侠出剑。按 Y，怪兽挥爪。按 Z……我还没按，炎术师先把 Z 键点着了。',
        line:'你自己念念，这一招要花多少法力？',
        after:'「怪兽绝招，消耗一百二十点。」我往上翻了几行。怪兽的法力上限是一百。怪不得小满老说我家键盘坏了。',
        reply:'别光笑，改呀。还想让我再烧一个键？',
        tip:'身上有火时留意脚下。被陨日击中会触发额外爆炸。'},
      {id:'B', title:'轮到我出拳', hp:.9, damage:.87, regen:1.5,
        before:'我把法力消耗改成六十。怪兽终于喷出一大团火。诸大侠挨了一下，立刻连砍三剑，游戏结束。纸边冒出两只小拳头。',
        line:'凭什么你能连出三招，我挨完打才轮得到我？',
        after:'我俩重新定了规矩。谁都可以随时出手，也可以挡。我架起胳膊挡了拳豪一拳，震得桌边的玻璃弹珠滚进了抽屉。',
        reply:'这下好了。再输我就能怪自己手慢了。',
        tip:'拳豪摆好招架姿势时先停手，等他收拳再反击。'},
      {id:'M', title:'抽屉里的零件', hp:1.08, damage:.94,
        before:'我去捡弹珠，摸出一截弹簧、两只瓶盖，还有半块橡皮。小满管这堆东西叫「二号怪兽」。我写作业的时候，就由它陪她试招。',
        line:'别捡那颗弹珠！那是我最后一发炮弹。',
        after:'机匠钻回抽屉，推出一张折得方方正正的纸。上面画了两排头像。左边一排是大侠、剑士、弓手……右边只画了一只怪兽。',
        reply:'她叫我给右边也装个能选人的开关。你看，装哪儿？',
        tip:'别在炮台前停太久。机匠忙着架炮时，抢先近身。'}
    ]},
    {title:'镜子里的二号玩家', stage:2, fights:[
      {id:'F', title:'把纸翻过来', hp:.98, damage:.97,
        before:'我把选人图对折，举到台灯前，隔着纸把左边的头像描到右边。一边八个，连剑士头盔上的小缺口都一模一样。',
        line:'看好了，你打过来的东西，我也会原样还给你。',
        after:'最后一颗冰棱砸碎了镜面。碎片里有个扎马尾的女孩，两手抱着膝盖，盯着我调进度条的颜色。我记得那天下午。',
        reply:'你看了进度条一下午。她也看了你一下午。',
        tip:'镜盾能弹回飞行物。用地面范围技，或等冰镜消失。'},
      {id:'S', title:'九十格的歌', hp:1.1, damage:1.05, regen:1.5,
        before:'那天我想让剑士的技能效果一格一格涨到 90%。每多亮一格，小满就拿铅笔敲一下桌面。我嫌吵，叫她别敲了。',
        line:'你没听出来？从第十七格开始，她在敲你们的下课铃。',
        after:'琴师把那段曲子弹完。最后两个音挨得特别近，小满每回都在这里抢拍。纸上用拼音写着「赢了以后放这首」。',
        reply:'我排练好了。怪兽赢的时候，记得叫我。',
        tip:'格挡可以阻止音符叠加，尤其要防住连续三道音波。'},
      {id:'C', title:'倒回那天下午', hp:1.14, damage:1.04,
        before:'时旅把沙漏倒过来。进度条退到零格，桌上多了一杯冒冷气的汽水。小满刚推开门，手里捏着那张选人图。',
        line:'只能倒回去一次。这次，你想先看哪边？',
        after:'我往右看。小满正把图递给那天下午的我。坐在电脑前的男孩头也没抬，说了句「等一下」。她就把图折好，放进了抽屉。',
        reply:'后来她在这儿坐了多久？沙子漏光了，我也没数完。',
        tip:'留一招追击。等时旅回到旧位置，马上跟上。'}
    ]},
    {title:'右边那排头像', stage:3, fights:[
      {id:'H', title:'长出叶子的角', hp:1.08, damage:1.05, regen:1.35,
        before:'我擦掉刚描的八个头像。这才发现，右边那只怪兽的两只角上，各有一个小小的芽。我滴了点杯子外面的水珠上去。',
        line:'往后让让。上回发芽，差点把她的文具盒撑破。',
        after:'藤蔓爬满了右半页。每朵花里都睡着一只小怪兽。有的背着琴，有的举着炮，还有一只正把自己的尾巴拧干。',
        reply:'她给我们每个都画了两套衣服。你猜哪套是校服？',
        tip:'看清种子落点，别站在一簇花中间等它们绽放。'},
      {id:'D', title:'洗不掉的蓝墨水', hp:1, damage:1.01,
        before:'那条尾巴一甩，蓝墨水漫过了我的手腕。我认出这片海了。上星期小满打翻钢笔水，急得拿两张卷子来吸。',
        line:'我好不容易才攒出这么一片海。你可别也拿卷子来！',
        after:'潮水退下去，露出八个名字。花灵、潮汐、机匠……原来我在本子里遇到的好些人，都是她画给怪兽那边的。',
        reply:'海是我要求加的。要不然，你让我拿着叉子去干吗？',
        tip:'跳过那道巨浪。身上还滴着水的时候，挨一发水矛可疼了。'},
      {id:'K', title:'拆线', hp:1.07, damage:1.03,
        before:'我把八个名字敲进电脑，试了试方向键。左边的光标往上，右边的也往上。左边的剑士一抬手，右边的怪兽就跟着抬手。',
        line:'你把他俩拴在一根线上了。要不要剪开？',
        after:'偃师剪断提线。我把键盘当中那道铅笔印擦干净，在右边给小满单独分了一套键。光标终于能各走各的了。',
        reply:'这根线头送你。后面掉了两页，正好拿它缝回去。',
        tip:'看清牵线的位置，别把绝招浪费在替身上。'}
    ]},
    {title:'等你来按开始', stage:4, fights:[
      {id:'P', title:'通往隔壁的门', hp:1.03, damage:1.06, regen:1.5,
        before:'作业本只剩下一张封底。我趴到床底找掉下来的纸。床底亮起一扇紫色的小门，门那头传来哗啦哗啦的翻书声。',
        line:'你找她的最后两页？巧了，她正找你的第一页。',
        after:'门后是小满的书桌。她把我丢进废纸篓的第一张草稿摊得平平的。上面只有两个字母。X 拿着剑，Y 背着弓。',
        reply:'你扔掉那张纸的时候，她还问我，剑画得挺好的呀？',
        tip:'别只盯着界使。看准另一扇门的位置，提前避开出口。'},
      {id:'R', title:'那把大宝剑', hp:1, damage:1,
        before:'草稿背面画着一把从天而降的大宝剑。那会儿我连剑往哪儿落都算不对。小满拿红笔圈住落点，画了只举枪的龙。',
        line:'她老说这把剑有三层楼高。今天总算能量一量了。',
        after:'龙骑把枪往地上一插，缠在枪尾的两页纸飘了下来。第一页上，小满画了十六个人物。第二页，密密麻麻全是星星。',
        reply:'一局画一颗。你看看，一共有多少场？',
        tip:'格挡锁龙钩，别让龙骑把你拉回枪下。金龙可以跳过。'},
      {id:'Z', title:'第四十三颗星', hp:1.27, damage:1.14, regen:1.3,
        before:'四十二颗星，全涂黑了。最底下还有一颗，只勾了个轮廓。笔尖刚碰到它，那四十二颗星就一起滚进了屏幕。',
        line:'等一等。最后这颗，她说要留着自己涂。',
        after:'我用偃师的线缝好最后两页。叩，叩，叩。这回门外真是小满。她嘴角还沾着一粒米，眼睛已经瞄到了屏幕上的两个光标。',
        reply:'哎，这回，我也能选人啦？',
        speaker:'小满',
        tip:'黑星会把你拉向中心。把位移留到引力出现时再用。'}
    ]}
  ];

  const endings = [
    {choice:'这回我当怪兽', title:'怪兽的第一胜',
      before:'我把左边的位置让给小满，自己坐到右边。她刚喊完「天降大宝剑」，怪兽的火球就到了。音箱里响起了跑调的下课铃。',
      line:'不算不算，我还没看完出招表呢！',
      after:'小满给第四十三颗星涂上了红色，又往旁边挤了颗小小的空星星。我把键盘往她那边推了推。'},
    {choice:'咱俩都选怪兽', title:'两只怪兽',
      before:'两个光标停在同一张脸上。我俩选了两只一模一样的怪兽。开打没多久，小满忽然停了手。她一直以为挨打的那只是我。',
      line:'你等会儿，给我的那只扎个马尾。',
      after:'我在她那只怪兽头上多打了两个斜杠。小满笑得连按错了三回键。那天晚上，谁也没想起要给最后那颗星星涂色。'}
  ];

  const key = 'xy-duel/story/v1';
  const missions = chapters.flatMap((chapter, ch) => chapter.fights.map(fight => ({...fight,ch})));
  const finalIndex = missions.length - 1;
  const numerals = ['一','二','三','四','五','六'];
  const pad = n => String(n).padStart(2,'0');
  const painting = h => `<div class="painting ${SelectScreen.paintingClass(h)}" style="--hx:${h.index%2*100}%;--hy:${Math.floor(h.index%4/2)*100}%"></div>`;
  const book = '<svg class="ico" viewBox="0 0 24 22" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 2h3V0h6v2h2v2h2V2h2V0h6v2h3v16h-8v2h-2v2h-4v-2H8v-2H0zM2 4v11h6v2h2V6H8V4zm20 0h-6v2h-2v11h2v-2h6z"/></svg>';
  const lock = '<svg class="ico" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5 0h6v2h2v5h2v11H1V7h2V2h2zm0 7h6V3H5zm2 3v5h2v-5z"/></svg>';

  let api, root, icon, index, level, best, seen;
  let inFight = false, result = null, ending = null;
  let sea, city, active, dialog;

  // best is a contiguous list of cleared missions. Difficulty can change between rounds.
  function restore(){
    let old;
    try { old = JSON.parse(localStorage.getItem(key)); } catch {}
    const valid = n => Number.isInteger(n) && n >= 0 && n < XY.levels.length;
    level = valid(old?.level) ? old.level : 1;
    best = [];
    for(const n of Array.isArray(old?.best) ? old.best : []){
      if(!valid(n) || best.length >= missions.length) break;
      best.push(n);
    }
    seen = endings.map((_,i) => best.length === missions.length && old?.seen?.[i] === true);
    index = Math.min(best.length, finalIndex);
  }

  function save(){
    try { localStorage.setItem(key, JSON.stringify({level,best,seen})); }
    catch { api.notify('当前浏览器无法存档，剧情进度仅在本页有效'); }
  }

  function init(options){
    api = options;
    ({root,icon} = options);
    restore();
    if(typeof Epic!=='undefined') sea=voyage();
    if(typeof Saga!=='undefined') city=chronicle();
    active=city||sea;
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', e=>{
      if(!root.hidden && !dialog && document.getElementById('overlay')?.hidden !== false) active?.keydown(e);
    });
  }

  function show(){
    root.setAttribute('aria-label','剧情模式 · '+(!active?'暑假的最后一局':active===city?Saga.title:Epic.title));
    if(active){if(active===sea)Sound.tide();return active.show();}
    Sound.stop();
    // Also called when a paused duel is abandoned. Keep the chosen page for a retry.
    if(!inFight && result?.won && index < finalIndex) index++;
    inFight = false;
    openPage(index);
  }

  function openPage(i){
    index = i;
    result = null;
    ending = null;
    render();
  }

  function stageOf(ch){
    const stage = chapters[ch].stage;
    return XY.stages[stage] ? stage : stage % XY.stages.length;
  }

  function start(){
    if(inFight || index > best.length) return;
    const f = missions[index];
    inFight = true;
    result = null;
    api.play({
      opponent:f.id, stage:stageOf(f.ch), level,
      enemyHp:f.hp * [1,1,1.08][level],
      enemyDamage:f.damage * [.9,1,1.04][level],
      energyRegen:f.regen || 1
    });
  }

  function reward(){
    if(index < best.length) return {gold:25, gem:0};
    const boss = index%3 === 2;
    return {gold:(boss ? 160 : 80) + missions[index].ch * 20, gem:boss ? 3 : 1};
  }

  function finish(m){
    if(active){if(active===sea)Sound.tide();return active.finish(m);}
    if(!inFight) return {gold:0,gem:0};
    inFight = false;
    const won = m.winner === 0;
    const loot = won ? reward() : {gold:0,gem:0};
    result = {won, draw:m.winner === -1, stats:m.stats[0], loot, level};
    if(won){
      best[index] = Math.max(best[index] ?? -1,level);
      save();
    }
    render();
    return loot;
  }

  function escape(){
    if(dialog)return dismiss();
    if(active) return active.escape();
    if(ending !== null){ ending = null; render(); }
    else if(result) openPage(index);
    else api.exit();
  }

  function onClick(e){
    if(e.target.closest('.city-words[data-paged]'))return root.querySelector('[data-city="next"]')?.click();
    const button = e.target.closest('button[data-story],button[data-sea],button[data-city]');
    if(!button || button.disabled || inFight || root.hidden) return;
    Sound.unlock();
    Sound.play(['next','tap','prev'].includes(button.dataset.sea||button.dataset.city)?'page':'click');
    const {story, n} = button.dataset;
    if(story==='dismiss')return dismiss();
    if(story==='switch')return shelf();
    if(story==='open'){
      Sound.stop();
      leave();active=[city,sea,null][Number(n)];show();return;
    }
    if(active) return active.click(button.dataset,e.detail===0);
    const i = Number(n);
    switch(story){
      case 'exit': api.exit(); return;
      case 'chapter': {
        const first = i*3;
        openPage(best.length >= first + 3 ? first : best.length);
        break;
      }
      case 'page': openPage(i); break;
      case 'level':
        level = i;
        save();
        root.querySelectorAll('[data-story="level"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===i)));
        return;
      case 'battle': start(); return;
      case 'next': openPage(index+1); break;
      case 'read':
        if(index >= best.length) return;
        result = {won:true, reading:true};
        render();
        break;
      case 'ending':
        if(index !== finalIndex || best.length !== missions.length) return;
        ending = i;
        seen[i] = true;
        save();
        render();
        break;
      case 'back': escape(); break;
    }
    if(e.detail === 0){
      const next = root.querySelector('.tale-action') || root.querySelector('[data-story="ending"]');
      next?.focus({preventScroll:true});
    }
  }

  function leave(){
    dismiss(false);
    active?.leave?.();
  }
  function dismiss(resume=true){
    if(!dialog)return;
    dialog.close();dialog.remove();dialog=null;
    if(resume)active?.pause?.(false);
  }
  function popup(title,body,kind=''){
    active?.pause?.(true);
    dialog=document.createElement('dialog');
    dialog.className='city-modal '+kind;
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML=`<div class="city-top"><h2>${title}</h2>
      <button data-story="dismiss" aria-label="关闭" autofocus>${icon('close')}</button></div>${body}`;
    dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
    dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss();});
    root.append(dialog);dialog.showModal();
  }
  function shelf(){
    if(!city){active=active?null:sea;show();return;}
    popup('选择故事',`<div class="city-shelf">${[
      [Saga.title,'主线 · 漫画与探索','folio1'],[Epic.title,'旧篇 · 角色对话','map5'],['暑假的最后一局','旧篇 · 作业本里的对决','city-summer']
    ].map(([title,label,bg],n)=>`<button class="${bg}" data-story="open" data-n="${n}" aria-pressed="${[city,sea,null][n]===active}">
      <span><small>${label}</small><strong>${title}</strong></span>${icon([city,sea,null][n]===active?'check':'next')}</button>`).join('')}</div>`);
  }

  function header(){
    return `<div class="tale-header tale-legacy">
      <h1>${book}暑假的最后一局</h1>
      ${sea?`<button class="sea-switch" data-story="switch">${icon('swap')}${city?'换篇':'沉星海'}</button>`:''}
      <div class="tale-progress" aria-label="已通过 ${best.length} 关，共 ${missions.length} 关">
        <span aria-hidden="true">${missions.map((_,i)=>`<i class="${i<best.length?'done':''}"></i>`).join('')}</span>
        <b>${pad(best.length)}<small>/${missions.length}</small></b>
      </div>
      <div class="tale-level" role="group" aria-label="剧情难度">
        <span>${icon('level')}难度</span>
        ${XY.levels.map((name,i)=>`<button data-story="level" data-n="${i}" aria-pressed="${i===level}">${name}</button>`).join('')}
      </div>
    </div>`;
  }

  function chapterMenu(ch){
    return `<div class="tale-chapters" role="group" aria-label="章节">
      ${chapters.map(({title},i)=>{
        const locked = best.length < i*3;
        const cleared = Math.min(3,Math.max(0,best.length-i*3));
        const status = locked ? '未解锁' : '已通过 '+cleared+' 关';
        return `<button data-story="chapter" data-n="${i}" class="map${stageOf(i)}" ${locked?'disabled':''}
          aria-pressed="${i===ch}" aria-label="第${numerals[i]}章，${title}，${status}" title="${title} · ${status}">
          <span><b>CH.${pad(i+1)}</b><em>第${numerals[i]}章</em>${locked ? lock : cleared===3 ? icon('check') : ''}</span>
          <strong>${title}</strong>
        </button>`;
      }).join('')}
    </div>`;
  }

  function pages(ch){
    return `<div class="tale-pages" role="group" aria-label="第${numerals[ch]}章 · ${chapters[ch].title}">
      ${chapters[ch].fights.map(({id,title},j)=>{
        const i = ch*3+j;
        const h = XY.byId[id];
        const locked = best.length < i;
        const info = locked ? '请先通关上一关' : best.length > i ? '已通关 · '+XY.levels[best[i]] : '待挑战';
        return `<button data-story="page" data-n="${i}" ${locked?'disabled':''} style="--theme:${h.tint}"
          title="${title} · ${info}" aria-label="第 ${i+1} 关，${h.name}，${title}，${info}" aria-pressed="${i===index}">
          ${api.portrait(h)}<span><b>${h.id}</b> ${h.name}</span>${locked ? lock : best.length > i ? icon('check') : ''}
        </button>`;
      }).join('')}
    </div>`;
  }

  function artwork(f,h){
    const last = index===finalIndex && result?.won;
    const first = index===0 && !result;
    const scene = first ? 'tale-home' : last ? 'tale-friends' : 'map'+stageOf(f.ch);
    const status = ending !== null ? '结局 '+(ending+1)+' / 2' : result?.reading ? '剧情回顾' :
      result?.won ? (last?'全篇通关':index%3===2?'章节完成':'挑战成功') :
      result?.draw ? '平局' : result ? '挑战失败' : '';
    const title = ending !== null ? endings[ending].title : f.title;
    const layer = first || last
      ? `<div class="tale-crt">${last?'X　 VS　 Y':'WELCOME!<br>Coke!'}<i>_</i></div>`
      : painting(h);
    return `<div class="tale-art ${scene}">
      <div class="tale-layer">${layer}</div>
      <div class="tale-dust" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="tale-heading">
        <strong>${status || `第${numerals[f.ch]}章 · ${chapters[f.ch].title}`}</strong>
        <h2>${title}</h2>
        <p>${ending!==null?'THE END':`<b>${pad(index+1)}</b>${XY.stages[stageOf(f.ch)]}`}</p>
      </div>
    </div>`;
  }

  function narrative(f,h){
    const lost = result && !result.won;
    const end = endings[ending];
    const text = end ? end.before : lost ? '我把差点翻过去的那页按了回来。纸上多了一行小满的字。' :
      result ? f.after : f.before;
    const line = end ? end.line : lost ? f.tip : result ? f.reply : f.line;
    const friend = lost || (result && f.speaker);
    const speaker = friend ? '小满' : h.name;
    let action = '';
    if(index<best.length && !result) action = `<button data-story="read">${book}${index===finalIndex?'查看结局':'回看后续'}</button>`;
    else if(result) action = `<button data-story="back">${icon('prev')}${end?'另一个选择':'返回关卡'}</button>`;
    return `<div class="tale-lines">
      <p>${text}</p>
      <div class="tale-quote"><b style="color:${friend?'var(--gold)':h.tint}">${speaker}</b><p>${line}</p>${action}</div>
      ${end?`<p class="tale-postscript">${end.after}</p>`:''}
    </div>`;
  }

  function footer(f){
    const hero = api.hero();
    const won = result?.won;
    const done = won && index===finalIndex;
    const {gold,gem} = result?.loot || reward();
    const stats = result?.stats;
    const description = stats ?
      `<span>${XY.levels[result.level]} · 伤害 ${Math.round(stats.damage)} · 最高 ${stats.combo} 连击</span>` :
      f.regen ? `<span class="tale-bonus">能量恢复 +${Math.round(100*(f.regen-1))}%</span>` :
      index < best.length ? `<span>已通关 · ${XY.levels[best[index]]}</span>` :
      `<span>${index%3===2?'章末对决':'单局决胜'}</span>`;
    const rewards = !result || (won && !result.reading && ending===null)
      ? `<span class="tale-loot">${won?'获得':index<best.length?'重玩':'首胜'} ${icon('coin')}<b>${gold}</b> ${gem?icon('diamond')+'<b>'+gem+'</b>':''}</span>` : '';
    const button = done ? 'exit' : won ? 'next' : 'battle';
    const label = done ? '返回选人' : won ? (index%3===2?'下一章':'下一关') : result ? '再试一次' : index<best.length ? '重新挑战' : '开始挑战';
    const choices = done && ending===null;
    return `<div class="tale-footer ${choices?'tale-choices':''}">
      ${done
        ? `<div class="tale-end-count">${book}<span>已读结局 ${seen.filter(Boolean).length}/2</span></div>`
        : `<button class="tale-hero" data-story="exit" title="回到竞技场更换左侧英雄" style="--theme:${hero.tint}">
          ${api.portrait(hero)}<span><small>出战英雄</small>${hero.id} ${hero.name} ${icon('swap')}</span>
        </button>`}
      <div class="tale-recap">${done?'':description}${rewards}</div>
      ${choices
        ? endings.map(({choice},i)=>`<button class="button" data-story="ending" data-n="${i}">${seen[i]?icon('check'):''}${choice}</button>`).join('')
        : `<button data-story="${button}" class="tale-action pixel-btn primary">${icon(won?'next':'play')}${label}</button>`}
    </div>`;
  }

  function render(){
    const f = missions[index], h = XY.byId[f.id];
    root.innerHTML = `${header()}
      <div class="tale-book cabinet">
        ${chapterMenu(f.ch)}
        <div class="tale-scene" aria-live="polite">
          ${artwork(f,h)}
          ${pages(f.ch)}
          ${narrative(f,h)}
        </div>
        ${footer(f)}
        <i class="stud tl"></i><i class="stud tr"></i><i class="stud bl"></i><i class="stud br"></i>
      </div>`;
  }

  // 沉星海 has its own bookmark, medals, choices and ending gallery.
  function voyage(){
    const {chapters, choices, endings} = Epic;
    const names = {L:'阿照',N:'阿洄'};
    const fights = chapters.flatMap((ch,c)=>ch.fights.map(f=>({...f,c,stage:ch.stage})));
    const last = fights.length-1, key = 'xy-duel/epic/v1';
    const medal = n => Number.isInteger(n) && !!XY.levels[n];
    const star = '<svg class="ico" viewBox="0 0 28 28" aria-hidden="true" fill="currentColor"><path d="M13 0h2v5h2v4h2v2h4v2h5v2h-5v2h-4v2h-2v4h-2v5h-2v-5h-2v-4H9v-2H5v-2H0v-2h5v-2h4V9h2V5h2zM3 3h3v3H3zm19 19h3v3h-3zM4 22h2v2H4zM22 4h2v2h-2z"/><path fill="#204267" d="M13 10h2v2h2v4h-2v2h-2v-2h-2v-4h2z"/></svg>';
    let saved;
    try{saved = JSON.parse(localStorage.getItem(key));}catch{}
    let level = medal(saved?.level) ? saved.level : 1;
    const best = [];
    for(const n of Array.isArray(saved?.best) ? saved.best : []){
      if(!medal(n) || best.length===fights.length)break;
      best.push(n);
    }
    const picks = choices.map(({at},i)=>at<best.length && [0,1].includes(saved?.picks?.[i]) ? saved.picks[i] : null);
    const seen = endings.map((_,i)=>best.length>last && saved?.seen?.[i]===true);
    const available = ()=>Math.min(last,best.length,choices.find((c,i)=>picks[i]===null)?.at ?? last);
    const branch = ()=>Number(picks.filter(n=>n===1).length>=2);
    let at = Number.isInteger(saved?.at) && saved.at>=0 && saved.at<=available() ? saved.at : available();
    const choice = ()=>choices.findIndex(c=>c.at===at);
    let phase='before', line=0, end=branch(), panel='', chapter=fights[at].c, report=null, playing=false;
    if(at<best.length){
      const openChoice=choice()>=0 && picks[choice()]===null;
      if(['after','choice','reply'].includes(saved?.phase)) phase=saved.phase;
      if(phase==='choice'||phase==='reply') phase=choice()<0?'after':openChoice?'choice':phase;
      if(at===last && picks.every(n=>n!==null) && ['ending','credits'].includes(saved?.phase)){
        end=seen[saved.end] && Number.isInteger(saved.end)?saved.end:branch();
        phase=saved.phase;
      }
    }
    if(phase===saved?.phase && Number.isInteger(saved.line) && saved.line>=0 && saved.line<lines().length) line=saved.line;

    function save(){
      try{localStorage.setItem(key,JSON.stringify({level,best,picks,seen,at,phase,line,end}));}
      catch{api.notify('浏览器无法存档，剧情进度仅在本页有效');}
    }
    function lines(){
      const f=fights[at];
      switch(phase){
        case 'choice': return [['',choices[choice()].question]];
        case 'reply': return choices[choice()].options[picks[choice()]].reply;
        case 'ending': return endings[end].lines;
        case 'credits': return [['',`已完成 ${chapters.length} 章、${best.length} 场对决。已读结局 ${seen.filter(Boolean).length} / ${endings.length}。`]];
        case 'ready': case 'loss': return [['',f.tip]];
        default: return f[phase];
      }
    }
    function turn(next,i=at,n=0){
      phase=next; at=i; panel=''; chapter=fights[at].c;
      line=n<0?lines().length-1:n;
      if(next==='before') report=null;
      if(next==='credits')seen[end]=true;
      save(); render();
    }
    function battle(){
      const f=fights[at];
      if(playing || at>available())return;
      playing=true;
      api.play({hero:f.hero,opponent:f.id,stage:f.stage,level,exchange:Epic.exchanges[at],
        enemyHp:(f.hp??1)*(level===2?1.08:1),enemyDamage:(f.damage??1)*[.9,1,1.04][level],energyRegen:f.regen??1});
    }
    const reward=()=>at<best.length?{gold:25,gem:0}:{gold:(at%3===2?160:80)+20*fights[at].c,gem:at%3===2?3:1};
    function finish(m){
      if(!playing)return {gold:0,gem:0};
      playing=false;
      const won=m.winner===0, loot=won?reward():{gold:0,gem:0};
      report={won,draw:m.winner<0,loot};
      if(won)best[at]=Math.max(best[at]??-1,level);
      turn(won?'after':'loss');
      return loot;
    }
    function advance(skip=false){
      if(!skip && line+1<lines().length){turn(phase,at,line+1);return;}
      switch(phase){
        case 'before': turn('ready'); break;
        case 'ready': case 'loss': battle(); break;
        case 'choice': break;
        case 'after': case 'reply':
          if(phase==='after' && choice()>=0){turn('choice');break;}
          if(at<last)turn('before',at+1);
          else{end=branch();turn('ending');}
          break;
        case 'ending':turn('credits');break;
        case 'credits':panel='log';render();break;
      }
    }
    function prev(){
      if(line>0)turn(phase,at,line-1);
      else if(phase==='ready')turn('before',at,-1);
      else if(phase==='choice')turn('after',at,-1);
      else if(phase==='reply')turn('choice');
      else if(phase==='credits')turn('ending',at,-1);
    }
    function escape(){
      if(panel){panel='';render();}
      else api.exit();
    }
    function click({sea,n},keyboard=false){
      if(playing)return;
      const i=Number(n);
      switch(sea){
        case 'level':
          level=i; save();
          root.querySelectorAll('[data-sea="level"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===level)));
          return;
        case 'chapters':panel=panel?'':'chapters';chapter=fights[at].c;render();break;
        case 'log':panel=panel==='log'?'chapters':'log';render();break;
        case 'chapter':chapter=i;render();break;
        case 'before':case 'after':
          report=null;turn(sea,i);break;
        case 'tap':case 'next':advance();break;
        case 'skip':advance(true);break;
        case 'prev':prev();break;
        case 'battle':battle();break;
        case 'choose':picks[choice()]=i;turn('reply');break;
        case 'change':picks[Math.floor(i/2)]=i%2;save();render();break;
        case 'ending':end=i;report=null;turn('ending',last);break;
      }
      if(keyboard&&!playing)root.querySelector('[data-sea="choose"],.sea-forward,.sea-menu button:not(:disabled)')?.focus({preventScroll:true});
    }
    function keydown(e){
      if(playing || panel || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)return;
      if(!['Space','ArrowRight','ArrowLeft'].includes(e.code))return;
      if(phase==='choice' && e.code!=='ArrowLeft')return;
      e.preventDefault();
      if(!e.repeat)root.querySelector(e.code==='ArrowLeft'?'[data-sea="prev"]':'.sea-forward')?.click();
    }

    function header(){
      return `<div class="tale-header sea-head">
        <h1>${star}${Epic.title}</h1>
        <button class="sea-switch" data-sea="chapters" aria-expanded="${!!panel}">${icon(panel?'prev':'down')}${panel?'返回剧情':`章节 <b>${pad(best.length)}/${fights.length}</b>`}</button>
        <button class="sea-switch" data-story="switch" title="选择故事">${icon('swap')}${city?'换篇':'旧篇'}</button>
        <div class="tale-level" role="group" aria-label="剧情难度">
          <span>${icon('level')}难度</span>
          ${XY.levels.map((name,i)=>`<button data-sea="level" data-n="${i}" aria-pressed="${i===level}">${name}</button>`).join('')}
        </div>
      </div>`;
    }
    function menu(){
      const log=panel==='log';
      return `<div class="sea-menu">
        <div class="sea-tabs"><h2>${book}${log?'抉择与结局':'章节目录'}</h2>
          <button class="sea-switch" data-sea="log">${log?'选择章节':'抉择与结局'}${icon('next')}</button></div>
        ${log?journal():`<div class="sea-cards">${chapters.map(({title,stage},c)=>`<button class="map${stage}" data-sea="chapter" data-n="${c}" aria-pressed="${c===chapter}" ${c*3>available()?'disabled':''}>
          <small>CH. ${pad(c+1)}</small> <strong>${title}</strong>
          ${c*3>available()?lock:best.length>=(c+1)*3?icon('check'):''}</button>`).join('')}</div>
        <div class="sea-rows">${chapters[chapter].fights.map((f,j)=>{
          const i=chapter*3+j, cleared=i<best.length;
          return `<div><button data-sea="before" data-n="${i}" ${i>available()?'disabled':''}>
            <b>${pad(i+1)}</b>${api.portrait(XY.byId[f.hero])} <span>${f.title}</span>
            <small>${cleared?'已通关 · '+XY.levels[best[i]]:i>available()?'未解锁':'待挑战'}</small>${i>available()?lock:icon('next')}
          </button>${cleared?`<button data-sea="after" data-n="${i}">战后回顾</button>`:''}</div>`;
        }).join('')}</div>`}
      </div>`;
    }
    function journal(){
      const done=best.length===fights.length && picks.every(n=>n!==null);
      return `<div class="sea-log">${choices.map(({at,question,options},i)=>`<div>
        <p><b>${pad(at+1)}</b>${picks[i]===null?'通关本节后作出选择':question}</p>
        ${picks[i]===null?lock:options.map(({label},j)=>`<button data-sea="change" data-n="${i*2+j}" aria-pressed="${picks[i]===j}" ${done?'':'disabled'}>${label}</button>`).join('')}
      </div>`).join('')}</div>
      <p class="sea-note">${done?'调整以上选择，即可观看另一种结局。':'通关全篇后可改选，已读结局会一直保留。'}</p>
      <div class="sea-endings">${endings.map(({title},i)=>{
        const active=done&&i===branch();
        return `<button class="button" data-sea="ending" data-n="${i}" ${active||seen[i]?'':'disabled'}>
          ${active?icon('play'):seen[i]?icon('check'):lock}${active&&seen[i]?'当前':active?'当前结局':seen[i]?'回看':'未解锁'}${seen[i]?' · '+title:''}</button>`;
      }).join('')}</div>`;
    }

    // Retain screen direction when a third character enters a conversation.
    function actors(f,script,speaker){
      const voices=[...new Set(script.map(row=>row[0]).filter(Boolean))].slice(0,2);
      const pair=voices.length===2?voices:[f.hero,f.id];
      if(pair[1]===f.hero||pair[0]===f.id)pair.reverse();
      let side=-1;
      for(const [id] of script.slice(0,line+1)){
        if(!id)continue;
        if(!pair.includes(id))pair[id===f.hero?0:id===f.id?1:side===1?0:1]=id;
        side=pair.indexOf(id);
      }
      return pair.map((id,i)=>{
        const h=XY.byId[id];
        return `<div class="sea-cast sea-side${i} ${speaker===id?'speaking':speaker?'listening':''}" style="--theme:${h.tint}">
          ${painting(h)}<span>${speaker===id?'◆ ':''}${h.name}</span>
        </div>`;
      }).join('');
    }
    function scene(){
      const f=fights[at], script=lines(), [speaker,text]=script[line], h=XY.byId[speaker];
      const name=names[speaker]?names[speaker]+' · '+h.name:h?.name;
      const finale=phase==='ending'||phase==='credits', ask=phase==='choice', loss=phase==='loss';
      const aside=loss?'对战提示':phase==='ready'?XY.byId[f.hero].name+' 对阵 '+XY.byId[f.id].name:ask?'你的抉择':phase==='credits'?'全篇通关':'旁白';
      const heading=finale?`终章 · ${end+1} / ${endings.length}`:`第${numerals[f.c]}章 · ${chapters[f.c].title}`;
      const status=loss?report?.draw?'平局':'挑战失败':phase==='after'?report?'挑战成功':'战后回顾':phase==='before'?'战前':'';
      const actions=ask?choices[choice()].options.map(({label},i)=>`<button class="button" data-sea="choose" data-n="${i}">${label}</button>`).join(''):'';
      return `<div class="sea-play" style="--voice:${h?.tint||'#ffd77a'}">
        <div class="sea-image map${f.stage} ${finale?'sea-final':''}">
          ${finale?`<div class="painting seventh-page" style="--hx:${end*100}%;--hy:100%"></div>`:actors(f,script,speaker)}
          <div class="sea-dust" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="sea-caption">
            <strong>${heading}</strong><h2>${finale?endings[end].title:f.title}</h2>
            <span>${finale?'THE END':`${status?status+' · ':''}${XY.stages[f.stage]}`}</span>
          </div>
        </div>
        <div class="sea-script" aria-live="polite">
          <div class="sea-avatar">${h?api.portrait(h):star}</div>
          <div class="sea-lines">
            <div><b>${name||aside}</b><i></i>${script.length>1?`<small>${pad(line+1)} / ${pad(script.length)}</small>`:''}</div>
            <p>${text}</p>
          </div>
        </div>
        ${ask?`<div class="sea-choice">${actions}</div>`:phase==='ready'||loss?'':'<button class="sea-touch" data-sea="tap" aria-label="继续阅读" tabindex="-1"></button>'}
      </div>${controls()}`;
    }
    function controls(){
      const f=fights[at], won=report?.won, ready=phase==='ready', loss=phase==='loss', ask=phase==='choice';
      const pre=phase==='before', credits=phase==='credits', isLast=line>=lines().length-1;
      const first=line===0&&!['choice','ready','reply','credits'].includes(phase);
      const extra=won&&['after','choice','reply'].includes(phase);
      const gold=extra?report.loot:reward();
      const prize=`<span class="tale-loot">${extra?'获得':at<best.length?'重玩':'首胜'}${icon('coin')}<b>${gold.gold}</b>${gold.gem?icon('diamond')+'<b>'+gold.gem+'</b>':''}</span>`;
      const next=credits?'抉择与结局':!isLast?'继续':pre?'战前准备':phase==='after'&&choice()>=0?'作出选择':
        phase==='ending'?'终幕':at===last?'进入结局':at%3===2?'下一章':'下一战';
      const battleBtn=`<button data-sea="battle" title="${XY.byId[f.hero].name} 对阵 ${XY.byId[f.id].name}" class="${pre?'sea-direct':'sea-forward pixel-btn primary'}">${icon('arena')}${pre?'直接开战':loss?'再试一次':'开始挑战'}</button>`;
      return `<div class="sea-controls">
        ${loss?`<button data-sea="before" data-n="${at}">${icon('prev')}回到战前</button>`:
          `<button data-sea="prev" ${first?'disabled':''}>${icon('prev')}${credits?'重温终幕':'上一句'}</button>`}
        ${!isLast&&!ask?`<button data-sea="skip" title="跳过本段对白">${icon('next')}${icon('next')}跳过</button>`:''}
        <div class="sea-summary">
          ${ready||pre||loss?`<span>${XY.byId[f.hero].name} <b>VS</b> ${XY.byId[f.id].name}</span>`:''}
          ${extra||ready?prize:''}
        </div>
        ${pre||loss||ready?battleBtn:''}
        ${!loss&&!ready&&!ask?`<button class="sea-forward pixel-btn primary" data-sea="next" aria-keyshortcuts="Space ArrowRight" title="空格或 → 继续">${next}${icon('next')}</button>`:''}
      </div>`;
    }
    function render(){
      root.innerHTML=header()+`<div class="cabinet sea-book">${panel?menu():scene()}
        <i class="stud tl"></i><i class="stud tr"></i><i class="stud bl"></i><i class="stud br"></i></div>`;
    }
    return {show(){playing=false;render();},finish,click,escape,keydown};
  }


  // A chapter has one fixed comic and one persistent exploration scene.
  function chronicle(){
    const {chapters,endings}=Saga, last=chapters.length-1, key='xy-duel/saga/v1';
    const choices=chapters.flatMap((ch,c)=>ch.spots.flatMap((s,i)=>s.choice?[{...s.choice,c,i}]:[]));
    const grid=fn=>chapters.map((ch,c)=>ch.spots.map((s,i)=>fn(s,c,i)));
    const validLevel=n=>Number.isInteger(n)&&!!XY.levels[n];
    let old;
    try{old=JSON.parse(localStorage.getItem(key));}catch{}
    const done=grid((s,c,i)=>old?.done?.[c]?.[i]===true);
    const medals=grid((s,c,i)=>validLevel(old?.medals?.[c]?.[i])?old.medals[c][i]:-1);
    const picks={};
    for(const q of choices){
      const v=old?.picks?.[q.key];
      if([0,1].includes(v))picks[q.key]=v;
      else done[q.c][q.i]=false;
    }
    const complete=c=>chapters[c].spots.every((s,i)=>s.optional||done[c][i]);
    const unlocked=()=>{const c=chapters.findIndex((_,n)=>!complete(n));return c<0?last:c;};
    const cleared=()=>unlocked()===last&&complete(last);
    const seen=endings.map((_,i)=>cleared()&&old?.seen?.[i]===true);
    const routes=endings.map((_,i)=>seen[i]?old?.routes?.[i]:null);
    let level=validLevel(old?.level)?old.level:1;
    let c=Number.isInteger(old?.c)&&old.c>=0&&old.c<=unlocked()?old.c:unlocked();
    let n=Number.isInteger(old?.n)&&chapters[c].spots[old.n]?old.n:0;
    let end=old?.end===1?1:0, page=0, step='intro', pos=Number.isFinite(old?.pos)?old.pos:.13;
    let mounted=false, pending=false, report=null;
    const ch=()=>chapters[c], spot=()=>ch().spots[n];
    const encounter=()=>Saga.encounter(c,spot().fight,picks);
    const nextTask=()=>ch().spots.findIndex((s,i)=>!s.optional&&!done[c][i]);
    const locked=(s,i)=>!s.optional&&!done[c][i]&&i!==nextTask();
    const data=()=>ch().spots.map((s,i)=>({...s,done:done[c][i],locked:locked(s,i)}));
    const chapterNumber=()=>`第 ${pad(c+1)} 章`;
    const comic=()=>['intro','ending','credits'].includes(step);
    const finale=()=>step==='ending'||step==='credits';
    const read=t=>typeof t==='function'?t(finale()&&branch()!==end&&routes[end]?routes[end]:picks):t;
    const branch=()=>Saga.ending({...picks});
    const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const paragraphs=t=>escapeText(read(t)).split(/\n+/).filter(Boolean).map(p=>
      `<p>${p.replace(/「[^」]+」/g,s=>'<strong>'+s+'</strong>')}</p>`).join('');
    function script(){
      switch(step){
        case 'intro':case 'outro':return ch()[step];
        case 'ending':return endings[end].pages;
        case 'credits':return [`你已经走过全部 ${chapters.length} 章，读完了 ${seen.filter(Boolean).length} 个结局。\n在「抉择与结局」中改选，可以重读另一段旅程。`];
        case 'spot':return spot().pages;
        case 'ready':case 'loss':return [encounter().tip];
        case 'after':return spot().after?.length?spot().after:['战斗结束，继续探索。'];
        case 'choice':return [spot().choice.question];
        case 'reply':return [spot().choice.options[picks[spot().choice.key]].reply];
      }
    }
    if(old?.c===c){
      if(['intro','walk'].includes(old.step))step=old.step;
      if(old.step==='outro'&&ch().outro?.length&&complete(c))step='outro';
      if(cleared()&&['ending','credits'].includes(old.step))step=old.step;
      if(spot()&&!locked(spot(),n)){
        if(old.step==='spot'&&spot().pages?.length)step='spot';
        if(spot().fight&&['ready','loss'].includes(old.step))step='ready';
        if(old.step==='after'&&(!spot().fight||medals[c][n]>=0))step='after';
        if(spot().choice&&old.step==='choice')step='choice';
        if(spot().choice&&old.step==='reply'&&spot().choice.key in picks)step='reply';
      }
      if(step===old.step&&Number.isInteger(old.page)&&old.page>=0&&old.page<script()?.length)page=old.page;
    }
    function save(){
      if(mounted)pos=Walk.position();
      try{localStorage.setItem(key,JSON.stringify({level,c,n,step,pos,page,end,done,medals,picks,seen,routes}));}
      catch{api.notify('浏览器无法存档，剧情进度仅在本页有效');}
    }
    function stop(){
      if(mounted){Walk.stop();mounted=false;}
    }
    function leave(){measure.disconnect();save();stop();}
    function pause(on){if(mounted)Walk.setPaused(on||step!=='walk');}
    window.addEventListener('pagehide',()=>{if(mounted)save();});
    function go(next,at=0){
      step=next;page=at;
      if(next==='credits'){
        seen[end]=true;
        if(branch()===end)routes[end]={...picks};
      }
      save();render();
    }
    function enter(i,back=false){
      if(i<0||i>unlocked())return;
      stop();c=i;n=0;pos=back ? .87 : .13;report=null;
      go(back?'walk':'intro');
    }
    function depart(dir){
      if(step!=='walk'||dialog)return;
      if(dir<0)return enter(c-1,true);
      if(!complete(c))return;
      if(ch().outro?.length)go('outro');else nextChapter();
    }
    function nextChapter(){
      if(c===last){end=branch();go('ending');}
      else enter(c+1);
    }
    function visit(i){
      if(step!=='walk'||dialog||!mounted||!ch().spots[i]||locked(ch().spots[i],i))return;
      report=null;n=i;Walk.setPaused(true);
      if(spot().pages?.length)go('spot');else event();
    }
    function event(){
      if(spot().fight)go('ready');
      else aftermath();
    }
    function aftermath(){
      if(spot().after?.length||report?.won)go('after');
      else resolve();
    }
    function resolve(){
      const opt=spot().choice;
      if(opt)go(opt.key in picks?'reply':'choice');
      else completeSpot();
    }
    function completeSpot(){
      done[c][n]=true;report=null;go('walk');
    }
    function advance(){
      const words=root.querySelector('.city-words.more');
      if(words&&words.scrollTop+words.clientHeight<words.scrollHeight-3){
        words.scrollTop+=Math.max(25,words.clientHeight-parseFloat(getComputedStyle(words).lineHeight));
        checkText();
        return;
      }
      if(page<script().length-1)return go(step,page+1);
      switch(step){
        case 'intro': go('walk');break;
        case 'outro': nextChapter();break;
        case 'spot': event();break;
        case 'after': resolve();break;
        case 'reply': completeSpot();break;
        case 'ready':case 'loss': battle();break;
        case 'ending': go('credits');break;
        case 'credits': journal();break;
      }
    }
    function battle(){
      if(pending||!spot().fight)return;
      const f=encounter();
      pending=true;
      api.play({hero:ch().hero,opponent:f.id,rule:f.rule||'',exchange:f.exchange,stage:f.stage??ch().stage,level,
        enemyHp:(f.hp??1)*(level===2?1.08:1),enemyDamage:(f.damage??1)*[.9,1,1.04][level],energyRegen:f.regen??1});
    }
    function reward(){
      return medals[c][n]>=0?{gold:25,gem:0}:{gold:110+c*15,gem:spot().fight.rule?3:2};
    }
    function finish(m){
      if(!pending)return {gold:0,gem:0};
      pending=false;
      const won=m.winner===0,loot=won?reward():{gold:0,gem:0};
      report={won,draw:m.winner<0,loot};
      if(won){medals[c][n]=Math.max(medals[c][n],level);aftermath();}
      else go('loss');
      return loot;
    }
    function escape(){
      if(comic()||step==='walk')api.exit();
      else if(step==='reply')completeSpot();
      else if(step==='after')resolve();
      else go('walk');
    }
    function keydown(e){
      if(pending||step==='walk'||step==='choice'||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
      if(!['ArrowLeft','ArrowRight','Space'].includes(e.code))return;
      e.preventDefault();
      if(!e.repeat)root.querySelector(e.code==='ArrowLeft'?'[data-city="prev"]':'[data-city="next"]')?.click();
    }

    function header(){
      return `<div class="tale-header sea-head city-head">
        <h1>${book}${Saga.title}</h1>
        <button class="sea-switch" data-city="chapters">${icon('down')}章节 <b>${pad(c+1)}/${chapters.length}</b></button>
        <button class="sea-switch" data-story="switch">${icon('swap')}旧篇</button>
        <div class="tale-level" role="group" aria-label="剧情难度">
          <span>${icon('level')}难度</span>
          ${XY.levels.map((name,i)=>`<button data-city="level" data-n="${i}" aria-pressed="${i===level}">${name}</button>`).join('')}
        </div>
      </div>`;
    }
    function chapterShelf(){
      popup('章节目录',`<div class="city-list">
        ${chapters.map((chapter,i)=>{
          const allowed=i<=unlocked();
          return `<button class="${allowed?'map'+chapter.stage:''}" data-city="open" data-n="${i}" aria-pressed="${c===i&&!finale()}" ${allowed?'':'disabled'}>
            <small>${pad(i+1)} ${!allowed?lock:complete(i)?icon('check'):''}</small>
            <strong>${chapter.title}</strong>
          </button>`;
        }).join('')}</div>
        <div class="city-list-end">
          <button class="sea-switch" data-city="journal">抉择与结局 ${icon('next')}</button>
          <button class="sea-switch" data-story="dismiss">返回当前进度</button>
        </div>`);
    }
    function journal(){
      const all=seen.some(Boolean);
      popup('抉择与结局',`<div class="city-log"><div class="sea-log">
        ${choices.map((q,i)=>`<div><p><b>${pad(q.c+1)}</b>${q.key in picks?read(q.question):'尚未抵达'}</p>
          ${q.key in picks?q.options.map((o,j)=>`<button data-city="change" data-n="${2*i+j}" aria-pressed="${picks[q.key]===j}" ${all?'':'disabled'}>${o.label}</button>`).join(''):lock}</div>`).join('')}</div>
        <p class="sea-note">${all?'改选后可以查看新的结局。已读结局会保留。':'通关后可以改选，回看每个结局。'}</p>
        <div class="sea-endings">${endings.map((e,i)=>{
          const current=all&&branch()===i;
          return `<button class="button" data-city="ending" data-n="${i}" ${current||seen[i]?'':'disabled'}>
            ${current?icon('play'):seen[i]?icon('check'):lock}${seen[i]?(current?'当前 · ':'回看 · ')+e.title:current?'当前结局':'未解锁'}</button>`;
        }).join('')}</div></div>`);
    }
    function zoom(){
      const frame=finale()?endings[end]:ch();
      popup(frame.title,`<div class="city-pan"><div class="city-poster folio${frame.art}"></div></div>
        <div class="city-tools">
          <button data-city="scale" data-n="-1" aria-label="缩小">−</button><output></output>
          <button data-city="scale" data-n="1" aria-label="放大">＋</button>
          <button data-city="scale" data-n="0">适应屏幕</button>
        </div>`,'city-zoom');
      const pan=dialog.querySelector('.city-pan');
      scale(pan.clientWidth<640||pan.clientHeight<470?2:0);
      let drag;
      pan.onpointerdown=e=>{
        if(e.pointerType!=='mouse')return;
        pan.setPointerCapture(e.pointerId);drag=[e.clientX+pan.scrollLeft,e.clientY+pan.scrollTop];
      };
      pan.onpointermove=e=>{if(drag){pan.scrollLeft=drag[0]-e.clientX;pan.scrollTop=drag[1]-e.clientY;}};
      pan.onlostpointercapture=()=>{drag=null;};
    }
    function scale(i){
      const pan=dialog.querySelector('.city-pan'), poster=pan.firstElementChild;
      const old=Number(pan.dataset.scale)||1, k=i?Math.min(4,Math.max(1,old+i*.5)):1;
      const x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth,y=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight;
      pan.dataset.scale=k;poster.style.setProperty('--zoom',k);
      dialog.querySelector('output').value=k*100+'%';
      if(i!==2){pan.scrollLeft=pan.scrollWidth*x-pan.clientWidth/2;pan.scrollTop=pan.scrollHeight*y-pan.clientHeight/2;}
    }

    function click({city,n:value}){
      if(pending)return;
      const i=Number(value);
      switch(city){
        case 'level':
          level=i;save();
          root.querySelectorAll('[data-city="level"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===level)));
          break;
        case 'chapters':chapterShelf();break;
        case 'open':dismiss(false);enter(i);break;
        case 'journal':dismiss(false);journal();break;
        case 'change':
          if(!seen.some(Boolean))return;
          picks[choices[Math.floor(i/2)].key]=i%2;
          save();dismiss(false);journal();break;
        case 'ending':
          if(!seen.some(Boolean)||!(seen[i]||i===branch()))return;
          dismiss(false);end=i;go('ending');break;
        case 'zoom':zoom();break;
        case 'scale':scale(i);break;
        case 'prev':if(page>0)go(step,page-1);break;
        case 'next':advance();break;
        case 'return':escape();break;
        case 'choose':
          picks[spot().choice.key]=i;
          go('reply');break;
        case 'review':report=null;aftermath();break;
        case 'approach':Walk.approach(i);break;
        case 'depart':depart(1);break;
        case 'revisit':go('intro');break;
      }
    }
    function label(){
      if(page+1<script().length)return step==='spot'&&spot().actions?.[page]||'下一页';
      if(step==='intro')return '进入探索';
      if(step==='ready')return medals[c][n]>=0?'重新挑战':'开始战斗';
      if(step==='loss')return '再试一次';
      if(step==='outro')return c===last?'翻至终章':'下一章';
      if(step==='ending')return '终幕';
      if(step==='credits')return '抉择与结局';
      if(step==='spot'&&spot().fight)return '战前准备';
      if(step==='spot'&&spot().after?.length)return '继续';
      if(step!=='reply'&&spot().choice)return '继续';
      return '继续探索';
    }
    function reading(){
      const story=script(), total=story.length;
      const about=step==='ready'||step==='loss', scene=comic();
      const heading=scene?(finale()?endings[end].title:ch().title):
        step==='outro'?ch().title:step==='loss'?report?.draw?'平局':'挑战失败':
        about?XY.byId[ch().hero].name+' 对阵 '+XY.byId[spot().fight.id].name:spot().label;
      const mode=scene?(step==='credits'?'全篇通关':finale()?`结局 ${pad(end+1)}`:chapterNumber()):
        about?({hold:'坚守 35 秒',duel:'缴械',tide:'涨潮'}[spot().fight.rule]||'单局决胜'):
        step==='outro'?'章末':step==='choice'?'抉择':step==='reply'?'回应':report?.won?'胜利':ch().place;
      const loot=about?reward():step==='after'?report?.loot:null;
      const close=scene||step==='outro'?'':`<button data-city="return" aria-label="返回场景">${icon('close')}</button>`;
      return `<div class="city-label"><span>${mode}</span>
        <small>${pad(page+1)} / ${pad(total)}</small>${close}</div>
        <h2>${heading}</h2>
        <div class="city-words" aria-live="polite" ${page+1<total?'data-paged':''}>${paragraphs(story[page])}</div>
        <div class="city-actions">
          ${step==='choice'?spot().choice.options.map(({label},j)=>`<button class="button" data-city="choose" data-n="${j}">${label}</button>`).join(''):
          `${page?`<button data-city="prev">${icon('prev')}上一页</button>`:
              step==='credits'?`<button data-city="chapters">${book}目录</button>`:
              about&&medals[c][n]>=0?`<button data-city="review">战后回顾</button>`:''}
           ${loot&&page===0?`<span class="city-loot">${about?(medals[c][n]>=0?'重玩':'首胜'):'获得'} ${icon('coin')}${loot.gold} ${loot.gem?icon('diamond')+loot.gem:''}</span>`:''}
           <button class="pixel-btn primary" data-city="next" aria-keyshortcuts="Space ArrowRight">${label()} ${icon(about?'arena':'next')}</button>`}
        </div>`;
    }
    function comicView(){
      const item=finale()?endings[end]:ch();
      return `<div class="city-comic cabinet">
        <button class="city-plate" data-city="zoom" aria-label="放大查看《${item.title}》漫画">
          <span class="city-art folio${item.art}" role="img" aria-label="${item.title}"></span>
          <span class="city-caption"><span>${finale()?Saga.title:ch().place} <i>${finale()?'终章':ch().time}</i></span>
            <b>${icon('full')} 放大</b></span>
        </button>
        <article class="city-reader"></article>
      </div>`;
    }
    function street(){
      return `<div class="city-journey cabinet">
        <div class="city-route">
          <button data-city="revisit" title="回看本章漫画">${book}${chapterNumber()} · ${ch().title}</button>
          <span>${ch().place} <small>${ch().time}</small></span></div>
        <div class="city-field"><div class="city-walk"></div><article class="city-reader"></article></div>
        <div class="city-tasks"></div>
      </div>`;
    }
    function tasks(){
      const required=ch().spots.filter(s=>!s.optional).length;
      const count=ch().spots.filter((s,i)=>!s.optional&&done[c][i]).length;
      return `<b>探索 ${count}/${required}</b>
        ${data().map((s,i)=>`<button class="${s.done?'visited':s.optional?'optional':''}" data-city="approach" data-n="${i}" title="${s.locked?'请先完成上一项':'前往'+s.label}" ${s.locked?'disabled':''}>
          ${s.locked?lock:s.done?icon('check'):s.fight?icon('arena'):'◆'} ${s.label}${s.optional?'<small>支线</small>':''}
        </button>`).join('')}
        ${complete(c)?`<button class="city-exit" data-city="depart">${c===last?'终章':'下一章'} ${icon('next')}</button>`:''}`;
    }
    function checkText(){
      const words=root.querySelector('.city-words'), next=root.querySelector('[data-city="next"]');
      if(!words||!next)return;
      const more=words.scrollTop+words.clientHeight<words.scrollHeight-3;
      if(words.classList.contains('more')===more)return;
      words.classList.toggle('more',more);
      next.innerHTML=more?'继续阅读 '+icon('down'):label()+' '+icon(['ready','loss'].includes(step)?'arena':'next');
    }
    const measure=new ResizeObserver(checkText);
    function render(){
      Sound.score(finale()?12+end:c);
      const frame=(comic()?'art'+(finale()?endings[end].art:ch().art):'street')+'-'+c;
      // Preserve the illustration or animated world while only replacing the prose.
      if(root.firstElementChild?.dataset.frame!==frame){
        stop();
        root.innerHTML=header()+(comic()?comicView():street());
        root.firstElementChild.dataset.frame=frame;
      }
      const reader=root.querySelector('.city-reader');
      measure.disconnect();
      reader.hidden=step==='walk';
      if(!reader.hidden)reader.innerHTML=reading();
      if(!comic()){
        const bar=root.querySelector('.city-tasks');
        if(step==='walk')bar.innerHTML=tasks();
        else bar.replaceChildren(reader.querySelector('.city-actions'));
        if(!mounted){
          Walk.mount(root.querySelector('.city-walk'),{stage:ch().stage,hero:ch().hero,weather:ch().weather,
            spots:data(),start:pos,onSpot:visit,onExit:depart,canBack:c>0,canNext:complete(c)});
          mounted=true;
        }else if(step==='walk')Walk.update(data(),complete(c));
        pause(false);
      }
      if(!reader.hidden){
        const words=reader.querySelector('.city-words');
        words.onscroll=checkText;measure.observe(words);checkText();
      }
    }
    return {resume(){Sound.score(finale()?12+end:c);},show(){pending=false;render();},finish,click,escape,keydown,pause,leave};
  }

  function resume(){if(active===city)city.resume();else if(active===sea)Sound.tide();}
  return {init, show, finish, escape, leave, resume};
})();
