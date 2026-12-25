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
  const numerals = ['一','二','三','四','五'];
  const pad = n => String(n).padStart(2,'0');
  const atlas = ['', 'second-page', 'third-page', 'fourth-page'];
  const book = '<svg class="ico" viewBox="0 0 24 22" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 2h3V0h6v2h2v2h2V2h2V0h6v2h3v16h-8v2h-2v2h-4v-2H8v-2H0zM2 4v11h6v2h2V6H8V4zm20 0h-6v2h-2v11h2v-2h6z"/></svg>';
  const lock = '<svg class="ico" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5 0h6v2h2v5h2v11H1V7h2V2h2zm0 7h6V3H5zm2 3v5h2v-5z"/></svg>';

  let api, root, icon, index, level, best, seen;
  let inFight = false, result = null, ending = null;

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
    root.setAttribute('aria-label','剧情模式 · 暑假的最后一局');
    root.addEventListener('click', onClick);
  }

  function show(){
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
    if(ending !== null){ ending = null; render(); }
    else if(result) openPage(index);
    else api.exit();
  }

  function onClick(e){
    const button = e.target.closest('button[data-story]');
    if(!button || button.disabled || inFight || root.hidden) return;
    Sound.unlock();
    Sound.play('click');
    const {story, n} = button.dataset;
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

  function header(){
    return `<div class="tale-header">
      <h1>${book}暑假的最后一局</h1>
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
    const slot = h.index%4;
    const layer = first || last
      ? `<div class="tale-crt">${last?'X　 VS　 Y':'WELCOME!<br>Coke!'}<i>_</i></div>`
      : `<div class="painting ${atlas[Math.floor(h.index/4)]}" style="--hx:${slot%2*100}%;--hy:${Math.floor(slot/2)*100}%"></div>`;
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
  return {init, show, finish, escape};
})();
