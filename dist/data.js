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
        ['穿云箭',0.48,0,38,910,'向前射出一支快箭。在空中可以向下瞄准。'],
        ['三连射',3.5,22,37,980,'连续射出三支火箭，每支箭都能单独命中。'],
        ['飞羽步',4.5,16,63,780,'射出一箭并向后翻跃，起跳瞬间可闪避攻击。'],
        ['流星雨',12,45,46,1250,'标记对手所在的区域，降下四轮燃烧的箭雨。']
      ]},
    {id:'V',name:'影忍',en:'SHINOBI',blurb:'用飞镖牵制对手，闪身到背后，以快速连击取胜。',tint:'#6dffae',dark:'#00855a',light:'#efffd5',
      hp:940,speed:346,stats:[35,80,60,80],kind:'双刃',ascii:'<>  <>',
      skills:[
        ['双刃',0.35,0,46,265,'投出短程利刃，贴身命中时伤害提高 25%。'],
        ['回旋镖',3.5,18,50,710,'飞镖到达最远处后折返，去程和回程可各命中一次。'],
        ['影袭',4.2,20,79,385,'快速穿行，斩击路径上的敌人。起手时能避开攻击。'],
        ['刃风暴',11,42,52,440,'卷起跟随自身移动的刀刃风暴，连续攻击身边的敌人四次。']
      ]},
    {id:'T',name:'雷卫',en:'VANGUARD',blurb:'重甲抵挡攻势，落雷追击远敌，近身挥锤震飞对手。',tint:'#c28bff',dark:'#7132bf',light:'#fff1ff',
      hp:1120,speed:246,stats:[90,65,70,40],kind:'重锤',ascii:'------|[]|',
      skills:[
        ['震地锤',0.7,0,66,364,'重锤激起一道沿地面前进的冲击波。'],
        ['引雷',4.2,22,78,1250,'在敌人所在位置引下一道落雷，命中会短暂击晕。'],
        ['雷盾',6.8,20,0,0,'展开持续 1.65 秒的雷盾，减伤 50%，抵抗击晕和击飞。主动格挡仍减伤 75%。'],
        ['撼天锤',11,44,192,420,'在前方召唤一柄巨锤，砸击大范围地面。']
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
      ]},
    {id:'C',name:'时旅',en:'CHRONOS',blurb:'让飞来的箭慢下来。挨了一记重击？把自己拨回两秒前。',tint:'#51f6da',dark:'#087888',light:'#ffefb2',
      hp:945,speed:301,stats:[55,45,90,75],kind:'时砂盘',
      skills:[
        ['飞秒',.48,0,38,780,'射出一枚时针。时针穿过迟滞领域时加速，伤害提高 25%。'],
        ['迟滞',4.7,22,72,1250,'在对手脚下展开时钟，持续 2.6 秒。领域内对手移速减半，敌方飞行物减速 80%。'],
        ['回溯',8.6,24,0,0,'回到两秒前的位置，最多挽回这段时间损失的 85 点生命。回溯瞬间能闪避攻击。离得远时，小时钟会标出落点。'],
        ['时裂',12,46,185,1250,'记下对手的位置。0.8 秒后把仍在表盘内的对手拉回原位，引爆时钟。格挡可以抵抗回拉。']
      ]},
    {id:'M',name:'机匠',en:'TINKER',blurb:'架好哨戒炮，踩着火箭跳出包围，再从云端呼叫炮火。',tint:'#ffab42',dark:'#c74317',light:'#fff4b7',
      hp:990,speed:280,stats:[50,85,70,40],kind:'铜火铳',
      skills:[
        ['火铳',.54,0,48,820,'打出一枚炽热的炮弹。普攻命中会让哨戒炮提前开火。'],
        ['哨戒炮',5.7,26,25,960,'架起一座自动瞄准的哨戒炮，间隔 0.85 秒开火，共发射四枚炮弹。',4],
        ['火箭跳',4.4,17,62,215,'引爆脚下的火箭，向后腾空。起跳瞬间可以闪避攻击。'],
        ['轨道炮',12.5,45,65,1250,'锁定一片区域，连续降下三束激光。最后一束将敌人震飞。',3]
      ]},
    {id:'P',name:'界使',en:'VOYAGER',blurb:'在对手身后开一道门，让下一发裂隙从两侧夹击。',tint:'#c195ff',dark:'#6946e6',light:'#fff3ff',
      hp:965,speed:307,stats:[45,65,85,65],kind:'折界杖',
      skills:[
        ['裂隙',.49,0,40,665,'挥出一道月牙。双生门开启时，出口也会朝对手发射一道月牙，造成一半伤害。'],
        ['双生门',5.7,23,61,1250,'在身前和对手身后开门，出口立即发射一道月牙。双门持续 3.6 秒。'],
        ['易位',5.2,15,0,1250,'与未格挡的对手交换位置，瞬间闪避来袭的攻击。若双生门已开启，两扇门也会互换。'],
        ['万象门',12,45,38,1250,'在对手两侧依次开门，向锁定的位置投出五支光矛。',5]
      ]},
    {id:'K',name:'偃师',en:'PUPPETEER',blurb:'让替身替你挡刀，跟着你出招。拉紧牵丝，随时交换彼此的位置。',tint:'#ffe6bb',dark:'#b93047',light:'#fff9ed',
      hp:930,speed:320,stats:[50,65,85,85],kind:'牵丝架',
      skills:[
        ['丝刃',.43,0,37,545,'挥出锋利的红丝。替身在场时，也会向对手挥出一道半威力的丝刃。'],
        ['替身偶',5.2,21,50,740,'在前方放出替身，立即挥出丝刃。替身持续 4 秒，能挡下一枚敌方飞行物，随后消散。'],
        ['移形',4.8,19,62,350,'与替身换位，斩击途中敌人。没有替身时向对手身后闪现，最远 350，原地留下一具替身。'],
        ['千机阵',11.6,44,61,1250,'围住对手，收紧三次丝线。若替身在场，丝阵会额外向两侧各延伸 80。',3]
      ]},
    {id:'B',name:'拳豪',en:'BRAWLER',blurb:'连中三拳，挑飞对手。挑准对手出招的一瞬反打，蓄起虎威。',tint:'#ff6140',dark:'#be2536',light:'#ffe296',
      hp:1040,speed:329,stats:[80,95,55,70],kind:'虎爪拳套',
      skills:[
        ['崩拳',.37,0,40,165,'近身出拳。连续命中时，第三拳额外造成 32 点伤害并将对手挑飞。间隔超过 1.5 秒会断连。'],
        ['虎扑',3.75,19,72,420,'向前猛扑，命中时停在对手面前。起步瞬间能闪避攻击。'],
        ['反打',6.1,19,70,1250,'0.48 秒内挡下第一记攻击，瞬身至对手面前还击，获得 6 秒虎威。'],
        ['猛虎下山',12,46,178,1280,'打出一头奔袭的火虎。消耗虎威时，额外造成 55 点伤害。']
      ]},
    {id:'D',name:'潮汐',en:'TIDECALLER',blurb:'用退潮把远处的敌人卷回来，再踏浪追上去。',tint:'#53caff',dark:'#1754df',light:'#d9fffe',
      hp:985,speed:302,stats:[60,70,80,45],kind:'三叉戟',
      skills:[
        ['水矛',.51,0,40,640,'投出水矛。命中浸湿的对手时额外造成 12 点伤害。'],
        ['退潮',4.1,20,65,1250,'唤出漩涡，把对手拉近一段距离。命中后浸湿对手 3 秒。'],
        ['踏浪',4.6,18,59,350,'乘浪穿过敌人并将其浸湿 3 秒。起步瞬间能闪避攻击。'],
        ['海啸',12.3,47,177,1280,'卷起一道能冲散敌方飞行物的巨浪，将对手击飞并浸湿 3 秒。可以跳过或格挡。']
      ]},
    {id:'H',name:'花灵',en:'FLORIST',blurb:'把花种埋在对手脚下，用飞叶催开，或等它自己破土。',tint:'#ff9bb7',dark:'#b63579',light:'#ebffbd',
      hp:965,speed:305,stats:[60,55,90,65],kind:'荆棘藤',
      skills:[
        ['飞叶',.49,0,39,800,'掷出一枚绿叶。掠过花种时立即催开荆棘。'],
        ['荆棘种',4.1,19,77,1250,'在对手脚下埋下花种，1.35 秒后破土。命中后用荆棘缠住对手 0.55 秒，无法移动或跳跃。'],
        ['花开',8.2,26,0,0,'回复 75 点生命。若场上有花种，立即催开所有花种并重置荆棘种的冷却。'],
        ['花海',12,46,46,1250,'在对手身边开出四簇荆棘花。每次命中为自己回复 10 点生命。',4]
      ]},
    {id:'Z',name:'黑星',en:'ECLIPSE',blurb:'吸走迎面飞来的箭，把它们变成星陨的燃料。',tint:'#d776ff',dark:'#5426ac',light:'#ffccd7',
      hp:960,speed:286,stats:[50,80,95,70],kind:'蚀星轮',
      skills:[
        ['暗星',.56,0,44,850,'掷出一颗暗星。暗星穿过引力井后膨胀，伤害提高 30%。'],
        ['引力井',4.6,21,77,1250,'引力持续 1.2 秒，把对手拉向井心，随后引爆。向外疾冲或格挡可以抵抗引力。'],
        ['斥力',5.3,19,58,256,'弹开身边的敌人，消除范围内所有敌方飞行物。'],
        ['星陨',12.6,47,172,1250,'在对手头顶生成黑洞，吸收附近的敌方飞行物后爆炸。每吞下一枚多造成 20 点伤害，最多三枚。']
      ]},
    {id:'L',name:'灯使',en:'LAMPLIGHTER',blurb:'身边的萤火能为你疗伤，也能点亮满天的灯。留几盏，由你决定。',tint:'#ffbd49',dark:'#c65b20',light:'#fff6bc',
      hp:960,speed:309,stats:[60,55,90,30],kind:'引魂灯',
      skills:[
        ['流萤',.49,0,39,785,'放出一团萤火。命中收回一缕灯魂，最多携带三缕。'],
        ['招魂灯',4,20,78,1250,'在对手脚下点燃一盏纸灯。命中收回两缕灯魂。'],
        ['归灯',7.5,22,0,0,'回复 45 点生命。吸收身边的灯魂，每缕多回复 20 点。'],
        ['万家灯火',12,45,54,1250,'点亮三轮天灯。消耗所有灯魂，每缕使每轮伤害增加 6 点。',3]
      ]},
    {id:'N',name:'夜渡',en:'FERRYMAN',blurb:'把一叶渡船送到对岸，再沿着蓝焰赶过去，截住对手的退路。',tint:'#79bbff',dark:'#4241bd',light:'#bafaff',
      hp:1005,speed:300,stats:[60,70,80,55],kind:'夜渡桨',
      skills:[
        ['分水',.49,0,42,545,'挥出一道蓝焰水刃。水刃经过渡船时延长 400 射程。'],
        ['系舟',4.7,21,71,1250,'在对手身后唤出一艘渡船，激起水花。船会停留 4 秒。'],
        ['赶潮',5,19,60,370,'踏水冲刺，斩击沿途对手。场上有船时改为冲向渡船，途中命中额外造成 25 点伤害。'],
        ['长河入夜',12,45,60,1250,'在对手身边掀起三重冥河浪。若渡船仍在，浪头会一直延伸到船边。',3]
      ]},
    {id:'G',name:'岩卫',en:'BASTION',blurb:'把盾立在身前，等对手把箭射进石墙，再连墙一起推回去。',tint:'#ffb561',dark:'#a75028',light:'#fff1be',
      hp:1060,speed:255,stats:[90,65,60,45],kind:'磐岩盾',
      skills:[
        ['崩石',.64,0,52,530,'用盾牌打出一块飞岩，击退对手。'],
        ['垒壁',5.8,22,59,330,'在前方升起石墙，震击附近的对手。石墙持续 4 秒，最多截下三枚敌方飞行物。'],
        ['推山',4.4,18,62,830,'推出一道盾波。有石墙时一并推出，每截下过一枚飞行物，伤害增加 20 点。'],
        ['岩城拔地',12,47,192,1250,'地面裂开，三座巨岩同时隆起，震飞范围内的敌人。']
      ]},
    {id:'W',name:'风隼',en:'FALCON',blurb:'顺着龙卷飞上高空，在落地前从对手头顶掠过。',tint:'#75ffd4',dark:'#12926d',light:'#e4fff5',
      hp:955,speed:339,stats:[40,75,80,65],kind:'风翼刃',
      skills:[
        ['飞羽',.45,0,39,780,'振翼送出飞羽。身在空中时瞄准对手，伤害增加 12 点。'],
        ['扶摇',4.2,21,75,1250,'召来一股上升气流，把对手卷到半空。'],
        ['乘风',5.2,15,0,0,'振翅升空，起飞时闪避攻击。随后滑翔 1.5 秒，移动速度提高 30%。'],
        ['千羽风暴',12,45,44,1250,'向对手所在区域洒下四阵羽刃。在空中发动时，每阵多造成 8 点伤害。',4]
      ]},
    {id:'E',name:'鸣钟',en:'BELLKEEPER',blurb:'听钟声的余韵。铜钟还在振动时，再送出一掌。',tint:'#ecae80',dark:'#8c4071',light:'#fff1c9',
      hp:975,speed:276,stats:[75,60,85,55],kind:'梵音钟',
      skills:[
        ['振音',.58,0,39,715,'送出一道声波。余音未散时，消耗余音追加一次半威力的回声。'],
        ['叩钟',4,21,72,1250,'在对手上方敲响金钟，留下持续 3 秒的余音。'],
        ['守心',7,19,0,0,'金钟护体 1.3 秒，受到的伤害减半。每次挡住攻击回复 8 点能量，并留下余音。'],
        ['暮鼓晨钟',12,45,91,1250,'两记钟声先后落下。第二声会重新瞄准对手的位置，并留下余音。',2]
      ]},
    {id:'J',name:'墨客',en:'INKWEAVER',blurb:'先在地面铺一片墨色。落笔时，自己也能成为画里的一只燕子。',tint:'#70e7e2',dark:'#245267',light:'#f9fff6',
      hp:945,speed:313,stats:[45,60,95,60],kind:'青竹笔',
      skills:[
        ['点墨',.49,0,39,765,'弹出墨滴。命中墨池里的对手会将其定在原处 0.3 秒。'],
        ['泼墨',4.7,21,70,1250,'在对手脚下泼出一片墨池。墨池持续 3.5 秒，池内的对手移动速度降低 35%。'],
        ['飞白',5.2,18,60,270,'化燕穿过墨池，落在池边并斩击途中对手。没有墨池时向前飞掠 270。'],
        ['一字千钧',12.1,46,176,1250,'挥毫写下一个大字。命中墨池里的对手时收走池水，多造成 42 点伤害。']
      ]},
    {id:'O',name:'日冕',en:'SOLARIS',blurb:'站定片刻，让阳光在冠顶聚拢。可以用它护体，也可以等到太阳升起。',tint:'#ffdc72',dark:'#d88c24',light:'#fffdf4',
      hp:985,speed:289,stats:[60,75,80,50],kind:'曜光环',
      skills:[
        ['日轮',.51,0,41,820,'投出金色光环。站定且不格挡的时间每满一秒，积攒一道日光，最多三道。'],
        ['天窗',4.1,20,81,1250,'在对手脚下落下一束光。命中时立即积攒一道日光。'],
        ['金衣',6.6,21,0,0,'消耗所有日光获得持续 4 秒的护甲，吸收 35 点伤害。每道日光多吸收 22 点。'],
        ['白昼降临',12,47,171,1250,'让太阳在对手身边升起。消耗所有日光，每道日光增加 18 点伤害。']
      ]},
    {id:'Q',name:'蜃姬',en:'MIRAGE',blurb:'记住对手飞来的第一招。等他以为安全了，再把那一招从幻境里送回去。',tint:'#ff8f92',dark:'#b23377',light:'#fff1e5',
      hp:950,speed:312,stats:[50,55,95,75],kind:'珠贝扇',
      skills:[
        ['吐珠',.48,0,38,755,'扇出一颗珍珠。身边有蜃影时，下一颗珍珠会释放蜃影记下的招式。'],
        ['蜃影',5.5,22,56,850,'打出一道粉色幻影。随后 3 秒内收走第一枚敌方飞行物，留到下次普攻时打回，最多造成 95 点额外伤害。'],
        ['回扇',4.7,17,57,265,'向后滑步，扇开近身敌人。闪避的瞬间仍能用蜃影收下飞行物。'],
        ['海市蜃楼',12,45,46,1250,'在对手两侧交替浮现四道海市幻象，逐一碎裂。',4]
      ]},
    {id:'U',name:'冥镰',en:'REAPER',blurb:'用自己的生命换一次长距离突袭。先挂上魂钩，再连人带血一起收回来。',tint:'#93ffac',dark:'#17745d',light:'#efffd2',
      hp:1050,speed:312,stats:[65,90,70,75],kind:'幽魂镰',
      skills:[
        ['弯月',.47,0,46,435,'挥动大镰。对带有魂钩印记的敌人造成伤害时，按实际伤害的 30% 回复生命。'],
        ['魂钩',4.3,20,68,855,'抛出一把钩镰，命中后留下持续 3 秒的魂钩印记。'],
        ['过隙',4.1,12,83,420,'消耗 36 点生命化雾穿过对手，至少保留 1 点生命。冲刺前段可以闪避攻击。'],
        ['收割',12.3,46,160,1250,'落下巨镰。对手每损失 10% 生命，额外造成 8 点伤害。']
      ]},
    {id:'I',name:'霆刃',en:'TEMPEST',blurb:'先钉下一根雷桩。冲过去拔刀，还是留在原地等下一道雷？',tint:'#88cfff',dark:'#394ad6',light:'#f5fbff',
      hp:945,speed:333,stats:[40,85,85,70],kind:'雷切刀',
      skills:[
        ['电光',.44,0,38,625,'拔刀送出一道电光。刀光掠过雷桩会让雷桩放电一次。'],
        ['落桩',5.1,21,61,1250,'在对手脚下钉入一根雷桩，停留 4 秒。雷桩最多放电两次，每次对附近敌人造成 24 点伤害。'],
        ['一闪',4.7,18,62,315,'瞬间穿过对手并拔刀斩击。有雷桩时突进至桩后，触发一次放电。'],
        ['九霄雷动',12,46,60,1250,'降下三道雷电。雷桩还在时，每道雷都会尝试触发放电。',3]
      ]}
  ];
  const byId = Object.fromEntries(roster.map((h,i)=>[h.id, Object.assign(h,{index:i})]));
  const gear = [
    {name:'初行',prefix:'初行',gold:0,gem:0,desc:'攻守均衡，没有额外加成。',effect:'基础属性',color:'',atk:1,cd:1,regen:1,hp:1,speed:1},
    {name:'白银',prefix:'霜月',gold:150,gem:1,desc:'以霜银强化，适合连续进攻。',effect:'普攻伤害 +12%  ·  生命 −5%',color:'#b5eaff',atk:1.12,cd:1,regen:1,hp:.95,speed:1},
    {name:'黄金',prefix:'流金',gold:70,gem:1,desc:'轻巧的金色武器，适合追击和闪避。',effect:'移动速度 +10%  ·  普攻伤害 −6%',color:'#ffd559',atk:.94,cd:1,regen:1,hp:1,speed:1.10},
    {name:'黑曜',prefix:'星陨',gold:150,gem:1,desc:'以星陨石铸造，适合频繁释放技能。',effect:'技能冷却 −15%  ·  能量恢复 −10%',color:'#bc92ff',atk:1,cd:.85,regen:.9,hp:1,speed:1}
  ];
  const classicOrder=['V','Y','T','X','A','F','R','S','C','M','P','K','B','D','H','Z','L','N','G','W','E','J','O','Q','U','I'];
  const stages=['月下擂台','赤焰王城','极光冰湖','森海云庭','天穹遗迹','沉星港','天灯塔'];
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
    if(id==='C')return ['  .---.',' ( '+edge+'-> )','  '+slash+'___/'];
    if(id==='M')return ['   .----.',handle+'['+edge.repeat(4)+']==>','   |_//'];
    if(id==='P')return ['       /~'+slash,handle+'===('+edge+')','       '+slash+'_/'];
    if(id==='K')return ['   |'+edge+'|','---'+edge.repeat(3)+'---','|  | |  |'];
    if(id==='B')return ['   /'+edge.repeat(3)+'>',handle+'['+edge.repeat(2)+']>','   '+slash+'___>'];
    if(id==='D')return ['       /->',handle+'===|--->','       '+slash+'->'];
    if(id==='H')return ['     _( )',handle+'~~('+edge+')','     ( )'];
    if(id==='Z')return ['     .---.',handle+'~(('+edge+'))','     `---`'];
    if(id==='L')return [handle+'====+', '     ('+edge+')','      v'];
    if(id==='N')return ['      /---',handle+'===<'+edge.repeat(3)+'>','      '+slash+'---'];
    if(id==='G')return [' .-----.', ' |['+edge.repeat(3)+']|',' '+slash+'_____/'];
    if(id==='W')return ['    /===>',handle+'<'+edge+'>>','    '+slash+'===>'];
    if(id==='E')return ['    _'+edge+'_','   /   '+slash,'  [_'+edge.repeat(3)+'_]'];
    if(id==='J')return ['      /~~',handle+'===('+edge.repeat(3)+'>','      '+slash+'~~'];
    if(id==='O')return ['  *'+edge.repeat(3)+'*',' (  o  )','  *'+edge.repeat(3)+'*'];
    if(id==='Q')return ['  /|/|'+slash,handle+'<'+edge.repeat(3)+')','  '+slash+'|'+slash+'|/'];
    if(id==='U')return ['    /~~~>',handle+'==|'+edge,'      '+slash];
    if(id==='I')return ['   |     /',handle+'|'+edge.repeat(5)+'/','   |'];
    return [edge.repeat(3),'|A'+edge+'=/'+slash+'  /'+slash,'|V'+edge+'='+slash+'/  '+slash+'/',edge.repeat(3)];
  }
  const modes=['人机对战','本地双人','练习模式','二十五连擂台'], levels=['简单','普通','困难'];
  const keys={
    solo:['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyI'],
    left:['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH','KeyT'],
    right:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL','KeyI']
  };
  const labels=['移动','移动','跳跃','格挡','普攻','技能一','技能二','终极技'];
  const emptySlots=()=>Object.fromEntries(roster.map(h=>[h.id,0]));
  const defaults=()=>({name:'Coke', gold:13888,gem:588,unlocked:roster.map(h=>h.id),bag:[],equip:emptySlots(),picks:['X','Y'],mode:0,level:1,stage:0,record:0,
    audio:true,music:true,shake:true,classic:false,form:'human',wins:0,losses:0,draws:0,best:0,played:emptySlots()});
  function restore(raw){
    const p=defaults();
    if(!raw || typeof raw!=='object')return p;
    for(const k of ['gold','gem','wins','losses','draws','best'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0)p[k]=raw[k];
    for(const k of ['audio','music','shake','classic'])if(typeof raw[k]==='boolean')p[k]=raw[k];
    if(modes[raw.mode]&&Number.isInteger(raw.mode))p.mode=raw.mode;
    if(['human','letter'].includes(raw.form))p.form=raw.form;
    if(Number.isInteger(raw.stage)&&stages[raw.stage])p.stage=raw.stage;
    if(Number.isInteger(raw.level)&&levels[raw.level])p.level=raw.level;
    if(Number.isInteger(raw.record)&&raw.record>=0&&raw.record<roster.length)p.record=raw.record;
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
  // Everyone is playable, even in saves with an old partial unlock list.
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
