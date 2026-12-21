// Examples are authored for an exact published rules version. New packages
// still display their own help until matching examples are available.
const lessonBook={
  dice:{
    version:'3.0.0',goal:'每人 3 金，最先归零的人买单。',
    steps:['看自己的 3 颗暗骰，猜全桌有几颗同点。','先选数量和点数，再点叫骰。接上家时可以加码或质疑。','质疑会开盅。够数你扣 1 金，不够则上家扣 1 金。'],
    watch:'重摇整局仅一次。猜刚好要分毫不差，猜中上家扣 2，猜错自己扣 1。',
    labels:['开局与顺序','怎样加码','质疑与扣款','重摇限制','猜刚好'],
    drills:[
      ['上家叫 2 个 5','数量不变，哪一手能加码？',['2 个 4','2 个 6'],1,'数量相同时点数必须更大。加到 3 个时，任意点数都可以。'],
      ['叫 2 个 5 · 全桌有 3 个 5','你点了「猜刚好」，谁扣金币？',['我扣 1 金','上家扣 2 金'],0,'多一颗也算猜错。只有恰好两颗，才会让上家扣 2 金。']
    ]
  },
  'wild-ones':{
    version:'1.0.0',goal:'每人 5 金，最先归零的人落败。',
    steps:['先看暗骰。叫 2 到 6 时，把所有 1 点也算进去。','选数量和点数叫骰。接上家要增加数量，或同数量提高点数。','怀疑全桌不够就质疑。猜错扣 1 金，赢家下一轮先叫。'],
    watch:'叫 1 时只数真正的 1。之后改叫其他点数，1 仍是万能点。',
    labels:['暗骰与金币','万能点','加码条件','开盅与胜负'],
    drills:[
      ['手里有 1、1、6、6、3','叫 6 点时，手里有几颗匹配？',['4 颗','2 颗'],0,'两颗 6 加两颗万能点，合计 4 颗。'],
      ['手里有 1、1、6、6、3','改叫 1 点时呢？',['4 颗','2 颗'],1,'叫 1 时只数真正的 1，每颗只算一次。']
    ]
  },
  plastic:{
    version:'3.0.0',goal:'让公司撑过四季，再比谁的奖金最高。',
    steps:['看账本。季末会扣「人数加 2」现金，归零全桌输。','选手牌，按需选同事和技能，再出牌。弃牌能给公司补 2。','遇到红牌时，指定同事可放行或审计。结算前别忘了秘密目标。'],
    watch:'融资和兑现共用一次机会。审计能取消红牌效果，不能取消附带技能。',
    labels:['季度与破产','出牌与弃牌','一次性技能','目标与计分','谁能审计','审计后果'],
    drills:[
      ['三人局 · 现金 5 · 季末扣 5','最后一手，怎样能让公司过季？',['公司现金不变','弃牌补 2'],1,'现金归零就倒闭。补 2 后扣 5，还剩 2。'],
      ['对方打出红牌并使用融资','你动用审计，哪项仍生效？',['融资技能','红牌效果'],0,'审计取消红牌效果，技能照常生效。你额外得 1 奖金。']
    ]
  },
  'money-trail':{
    version:'2.0.0',goal:'保住公共资金，六轮后身家最高者获胜。',
    steps:['打蓝色合同前先谈条件，再选搭档。','选给对方的金额，七枚筹码会显示双方分成，再提交合同。','搭档能签、拒或还价一次。收到还价的出牌人只能签或拒。'],
    watch:'拒签改为注资，公共资金加 3，出牌人加 1。已选技能照常生效。',
    labels:['资金与轮次','口头约定','抢夺和弃牌','技能与计分','合同分成','签约与拒签'],
    drills:[
      ['合同总额 7 万 · 给对方 3 万','对方直接签约，你分多少？',['4 万','3 万'],0,'点选的是给对方的份额，剩下的 4 万归你。'],
      ['对方还价 · 想拿 5 万','你想拿 3 万，能再还一次价吗？',['还能还价','只能签或拒'],1,'只允许一次还价。签约你拿 2 万，拒签则改为注资。']
    ]
  },
  starship:{
    version:'2.0.0',goal:'五班内修满三个舱段，全员一起获救。',
    steps:['先看氧气、引擎、舰桥各缺多少，选一个舱段。','选手牌和可选技能，看「实修」再打出。也能弃牌抢修 1 点。','和上一位修不同舱段会接力加 1。每班事故可能损坏已修好的部件。'],
    watch:'多修的部分不会传给其他舱。功勋和秘密目标只作纪念。',
    labels:['任务目标','每班行动','交换手牌','维修技能','接力与溢出','事故与结局'],
    drills:[
      ['上家修氧气 · 引擎还差 5','你用维修 3 的牌修引擎，不用技能。实修多少？',['3 点','4 点'],1,'换舱接力多修 1 点，引擎还有足够空间。'],
      ['舰桥只缺 1 · 本次可修 4','多出的 3 点能转给氧气吗？',['不能','可以'],0,'只修所选舱段。多出的维修量不会保留。']
    ]
  },
  'boss-run':{
    version:'2.0.0',goal:'四天内抓住老板，再比谁的薪资最高。',
    steps:['看自己排除的地点，和同伴交换情报。','秘密点车站、码头或机场，再选手牌。可选「随牌公开」分享排除线索。','去票数唯一最高的地点。当天堵对，且线索达到人数 × 20，就抓到老板。'],
    watch:'随牌公开的是排除线索。堵截点仍然保密。即使线索够了，平票也抓不到人。',
    labels:['追薪条件','行动与弃牌','目标与技能','薪资结算','交换线索','堵截投票'],
    drills:[
      ['你排除了机场 · 同伴排除了车站','相信这两条线索，应该堵在哪里？',['码头','机场'],0,'排除两个地点后，只剩码头。'],
      ['线索已够 · 车站和码头各 2 票','老板就在车站，这次抓得到吗？',['能抓到','平票错过'],1,'只有票数唯一最高的地点才能出动。']
    ]
  },
  besties:{
    version:'2.0.0',goal:'轮流主持两圈，收到票数最多的人当选气氛王。',
    steps:['主持人从两题中选一题，确认公开，也可以跳过。','全员匿名选一位桌友，包括主持人也要投。可弃权，不能投自己。','全部锁定后揭晓票数。最高票可以聊聊加映话题，也能跳过。'],
    watch:'每票 1 分，可以并列。锁定后不能改票，全桌都没得票就无人当选。',
    labels:['主持与跳过','匿名投票','揭晓与加映','最终计分'],
    drills:[
      ['你刚公开了一道题','这一轮主持人要投票吗？',['只等其他人','也要投或弃权'],1,'主持人也是投票人。所有人都提交后才会揭晓。'],
      ['这题不想选人','怎样既保留隐私，又让游戏继续？',['确认弃权','一直等着'],0,'弃权也是提交。只公开票数，不公开是谁投的。']
    ]
  },
  crown:{
    version:'1.0.0',goal:'五轮朝会后，声望最高者加冕。',
    steps:['先看受宠廷臣，派他能额外加 2 声望。','暗选一位未用过的廷臣。需要目标时，再点一个人。','确认派出后不能改。等全桌揭晓，再看角色效果与本轮得分。'],
    watch:'每位廷臣整局只能用一次。独自派摄政王得 6，撞牌各得 1，再算受宠。',
    labels:['暗选与受宠','摄政王、诗人与先知','使节与禁卫','刺客与结算'],
    drills:[
      ['两人同派摄政王 · 本轮受宠','不算其他角色影响，每人得几分？',['3 分','8 分'],0,'撞牌基础只有 1 分，受宠再加 2 分。'],
      ['你派禁卫保护朋友','刺客本轮还能从这位朋友身上夺分吗？',['能','不能'],1,'禁卫同时保护自己和指定的桌友，挡住当轮全部刺客。']
    ]
  },
  pirates:{
    version:'1.0.0',goal:'三航结束比金库，船上没带回来的钱不算。',
    steps:['看船上金币、独返悬赏和已出现的灾害。','暗选继续或返航，确认后等全员揭晓。','返航就存钱。留船可分宝箱，但同一灾害再来会丢掉本航货物。'],
    watch:'独自返航才能拿悬赏。返航后等下一航，金库不会被风暴清空。',
    labels:['航次与暗选','返航与悬赏','宝箱与灾害','风险与计分'],
    drills:[
      ['船上 5 金 · 悬赏 3 金','你和朋友一起返航，你入库多少？',['8 金','5 金'],1,'多人一起返航，没有悬赏。船上 5 金全部入库。'],
      ['金库 6 金 · 船上 5 金','第二次遇到风暴，你还剩多少金？',['6 金','0 金'],0,'只有船上的 5 金丢失，已经进金库的 6 金安全。']
    ]
  },
  miners:{
    version:'1.0.0',goal:'勘探队要接通金门，黑心矿工要拖到矿灯熄灭。',
    steps:['点「查看身份」，看完收起。右边三扇门只有一扇藏金。','选矿道牌，点亮格预览。蓝格会自动旋转，确认后才铺路。','也可以探门、拆路或弃换。这些操作和铺路一样，都会消耗一步。'],
    watch:'探门和拆路各限一次。探测结果仅自己可见，暗路先要重新接通。',
    labels:['阵营与步数','铺路条件','探门与拆除','行动与胜负'],
    drills:[
      ['手中直道竖着 · 要向右延伸','这里标成蓝格，怎样预览横向铺路？',['点蓝格','直接弃换'],0,'点蓝格可以自动转向。看清朝向后再确认，预览不消耗步数。'],
      ['矿灯只剩 1 步 · 你是勘探队','金门还没连通，最后一步探门能赢吗？',['能','不能'],1,'探门只给情报，也消耗一步。勘探队需要把路真正连到金门。']
    ]
  },
  'time-bomb':{
    version:'1.0.0',goal:'活到结束，用星章加剩余生命比总分。',
    steps:['看剩余牌和炸弹数。可点扫描私看顶端两张，扫描立即生效。','选抽牌或换顶，再确认。换顶把第一张移到底部，马上抽下一张。','抽到炸弹自动消耗防爆服，选位置藏回。没防爆服就扣 1 生命。'],
    watch:'扫描之后仍要抽牌。有人生命归零或牌堆抽空时立即结算。',
    labels:['生命与道具','星章与补给','炸弹与藏牌','结束与计分'],
    drills:[
      ['扫描结果 · 牌顶炸弹，第二张双星','还有一次换顶，怎样直接抽到双星？',['直接抽牌','换顶并抽牌'],1,'把炸弹移到底部后，第二张变成牌顶并立即抽出。双星加 3 星章。'],
      ['仍然存活 · 4 星章，2 生命','结算是多少分？',['6 分','4 分'],0,'存活时两项相加。生命归零就出局。']
    ]
  }
}
function lessonFor(spec){
  const lesson=lessonBook[spec.game]
  if(lesson?.version===spec.version)return lesson
  if(!lesson||!spec.twist||spec.version!==lesson.version.replace('.0.0',spec.social?'.3.0':spec.club?'.2.0':'.1.0'))return null
  const next={...lesson,steps:[...lesson.steps],drills:[...lesson.drills],version:spec.version,
    watch:lesson.watch,labels:[...lesson.labels,'进阶玩法']}
  if(spec.game==='crown'){
    next.watch='每位廷臣只能用一次。受宠容易撞角，也可以派禁卫赌一手护驾。'
    next.steps[0]='只有独自派出受宠廷臣，才能拿额外 2 声望。'
    next.drills[0]=['两人同派摄政王 · 本轮受宠','不算其他角色影响，每人得几分？',['1 分','3 分'],0,'撞牌只得 1 分，受宠也要独享才加分。']
  }
  if(spec.game==='besties'){
    next.watch='锁定后不能改票。平分可以并列，全桌都没得票就无人当选。'
    next.goal='轮流主持两圈，总分最高的人当选气氛王。'
    next.steps[0]='选普通题或冷门题，也可以跳过本次主持。'
    next.drills[1]=['主持人选了冷门题','我刚好收到一票，得几分？',['1 分','2 分'],1,'只有刚好一票才额外加一分。']
  }
  if(spec.game==='boss-run')next.steps[2]=next.steps[2].replace('× 20',spec.club?'× 23':'× 22')
  if(spec.game==='money-trail')next.drills[0]=[next.drills[0][0],'不算首签奖励，合同里你分多少？',...next.drills[0].slice(2)]
  if(spec.game==='time-bomb'){
    next.steps[1]='选择抽牌或换顶。也可花星章把牌顶留给下家。'
    next.watch='跳过抽牌会少 1 分。有人生命归零或牌堆抽空时立即结算。'
  }
  if(spec.game==='dice')next.steps[2]='普通质疑时，够数你扣 1 金，不够上家扣 1 金。'
  if(spec.game==='pirates')next.steps[1]='暗选探险、返航，或在有足够金币时寄存并留船。'
  if(spec.club){
    next.labels.push(({"attrition":"输家减骰","seal":"叫一封斋","encore":"揭票后聊一轮","brace":"支护矿道","flotsam":"漂流箱","trick":"私藏手牌","wards":"建设城区","road":"封路追踪","schedule":"预排下一班","license":"牌照换约","mandate":"个人胜利资格"})[spec.club]||'本桌约定')
    if(spec.club==='seal'){
      next.steps[0]='叫过 1 后本轮封斋。开盅时只数本点。'
      next.watch='下一轮 1 再次万能。叫 1 永远只数 1。'
      next.drills[0]=['未封斋 · 手里有 1、1、6、6、3',...next.drills[0].slice(1)]
      next.drills[1]=['上家已叫过 1 · 你有 1、1、6、6、3','现在改叫 6，手里算几颗？',['4 颗','2 颗'],1,'封斋持续到本轮结束，不再把 1 当成 6。']
    }
    if(spec.club==='attrition')next.steps[0]='首轮摇三骰，之后剩几金就摇几颗。先看本轮骰子总数。'
    if(spec.club==='mandate'){
      next.goal='保住公司，完成秘密目标，再比奖金。'
      next.steps[0]='点秘密目标。没完成就不能争冠，先想好要留哪些牌。'
      next.watch='公司倒闭全桌输。公司存活但没人达标，也没有个人赢家。'
    }
    if(spec.club==='schedule')next.drills[0]=['接力和预约都命中 · 引擎还差 5','维修牌修 3 点，实际修多少？',['4 点','5 点'],1,'换舱接力与履约各加 1，实修仍受缺口限制。']
    if(spec.club==='encore')next.steps[2]='一起揭票后可以聊天。由房主点继续，不想说也可以跳过。'
    if(spec.club==='flotsam')next.steps[2]='宝箱均分后的零头进漂流箱，下一批返航者平分。重复灾害会损失船上金币。'
    if(spec.club==='wards')next.steps[1]='暗选廷臣，指定目标后可决定是否花 3 声望建城区。'
    if(spec.club==='road'){
      next.steps[0]='排除昨日地点，交换情报，路障能让本次选点多算一票。'
      next.steps[2]='票数唯一最高的地点才会出动。线索达到桌面目标，当天还要堵对人。'
    }
    if(spec.club==='license')next.steps[0]='看大家的牌照和需求，蓝色合同可附带牌照互换。'
    if(spec.club==='brace')next.watch='预览新路时可点架梁。确认后这条路不能拆，你也会失去拆路机会。'
    if(spec.club==='trick')next.steps[1]='可以抽牌、换顶、付星章跳过，或打出一次性的私藏手牌。'
  }
  if(spec.social==='pursuit')return {
    version:spec.version,goal:'五天内追捕队命中两次，否则逃跑者获胜。',
    steps:['房主指定逃跑者。逃跑者先选方向，可用一次烟幕隐藏车票。','追捕队看步行或快车提示，讨论后各自暗选落点。','唯一最高票为堵截点。路障算两票，平票扑空。'],
    labels:['分队与胜负','环线与交通','烟幕','拦截与路障','揭晓'],
    watch:'步行到相邻站，快车跨两站。落点在追捕队全员锁票后才公开。',
    drills:[['从车站步行出发','可能在哪里？',['机场或钟楼','码头或剧院'],0,'环线首尾相连，车站两边是机场和钟楼。'],['钟楼和机场各 2 票','逃跑者在钟楼，算命中吗？',['命中','扑空'],1,'只有唯一最高票才会出动。']]
  }
  if(spec.social){
    next.labels.push(({"pursuit":"真人追逃","market":"自由交易","mole":"隐藏叛徒","last":"最后一盅","fly":"翻倍破斋","volunteer":"自愿亮票","tools":"工具互助","salvage":"五航寻宝","survival":"生存决赛","bid":"暗投争宠","timer":"限时抢修"})[spec.social])
    next.watch=spec.help.at(-1)
    if(spec.social==='last')next.goal='金币归零就旁观，最后一人留在桌上获胜。'
    if(spec.social==='fly'){
      next.steps[0]='叫 1 封斋。至少翻倍改叫 2～6 点，才可主动破斋。'
      next.drills[1]=['上家叫 2 个 1 · 你想叫 4 个 6','想把 1 当成 6，该怎么做？',['直接加码','勾选破斋再加码'],1,'数量翻倍后可以主动破斋，恢复万能 1。']
    }
    if(spec.social==='salvage')next.goal='五航后比金库加遗物，每件遗物计 3 金。'
    if(spec.social==='bid'){
      next.steps[0]='受宠角色撞角时，唯一暗投的人仍能获得受宠分。'
      next.drills[0][0]='两人同派摄政王 · 受宠，均未暗投'
    }
    if(spec.social==='volunteer')next.steps[1]='不投自己。默认匿名，只有主动勾选才会在本题揭晓后署名。'
    if(spec.social==='mole'){
      next.goal='员工保公司并完成目标，叛徒暗中破坏或牟利。'
      next.steps[0]='先看「身份与目标」。指认按最后一次出牌选择计算。'
      next.steps[2]='员工可审计红牌。叛徒可在第二季起秘密破坏一次。'
    }
    if(spec.social==='market')next.steps[0]='点自由交易随时向其他人议价。蓝色合同是独立的出牌操作。'
    if(spec.social==='survival')next.goal='成为最后的幸存者，或牌库抽空时以星章加生命取胜。'
  }
  return next
}
const hintKey=s=>'tips.'+s.game+'.'+s.version
const hintsOn=s=>localStorage.getItem(hintKey(s))!=='off'
let reading
function openGuide(spec,origin,tab=0){
  spec=describe(spec)
  const lesson=lessonFor(spec)
  if(!lesson){
    legacyRules(spec)
    if(origin==='hall'){
      const go=$('#content .gold')
      go.textContent='创建房间'
      go.dataset.do='preview-'+spec.game
    }
    return
  }
  reading={spec,lesson,origin,tab,step:0,pick:null}
  const leave=origin==='entry'?'guide-back':origin==='hall'?'preview-'+spec.game:'close'
  const label=origin==='entry'?'返回开桌':origin==='hall'?'创建房间':state.phase==='lobby'?'回等待区':'回到桌面'
  show(esc(spec.title),`<section class="manual">
    <div class="guideNav" role="group" aria-label="玩法指南">${['快速上手','试一手','完整规则'].map((name,i)=>button('guide-page'+i,name)).join('')}</div>
    <div class="guidePage"></div>
    <div class="guideBar">${button('guide-hints','','hintToggle')}${button(leave,label,'gold')}</div>
  </section>`)
  refreshGuide()
}
function refreshGuide(){
  const {spec:s,lesson:l,tab}=reading
  const area=$('.guidePage')
  $('.hintToggle').innerHTML=(hintsOn(s)?'✓ ':'')+'局内提示'
  $('.hintToggle').setAttribute('aria-pressed',String(hintsOn(s)))
  document.querySelectorAll('.guideNav button').forEach((x,i)=>x.setAttribute('aria-pressed',String(tab===i)))
  if(tab===0){
    area.innerHTML=`<div class="guideArt">${coverArt(s)}<strong>${esc(l.goal)}</strong></div>
      ${comparison(s)}<ol class="quickSteps">${l.steps.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol><p class="watch">${esc(l.watch)}</p>
      ${button('guide-page1',icon('dice')+'练习两手','tryIt')}`
    if(area.querySelector('canvas'))paintCity(area.querySelector('canvas'))
  }else if(tab===1)drawDrill()
  else{
    area.innerHTML=`<div class="reference">${gameFacts(s)}<small>规则 v${esc(s.version)}</small></div>
      ${comparison(s)}${s.help.map((text,i)=>`<details class="rulePart" ${i?'':'open'}><summary>${esc(l.labels[i])}</summary><p>${esc(text)}</p></details>`).join('')}
      ${button('guide-expand','全部展开','tryIt')}`
  }
  area.scrollTop=0
}
function practiceArt(id,step){
  const pair=(key,value)=>'<span>'+glyph(key)+'<b>'+value+'</b></span>'
  switch(id){
    case 'dice':return (step?[5,5,5]:[5,5]).map(n=>die(n,true)).join('')
    case 'wild-ones':return [1,1,6,6,3].map(n=>die(n,n===1||(!step&&n===6))).join('')
    case 'money-trail':return contractSplit(step?5:3)
    case 'starship':return pair('oxygen','氧气')+pair('turbine','引擎')+pair('radar','舰桥')
    case 'boss-run':return pair('rail','车站')+pair('port','码头')+pair('plane','机场')
    case 'miners':return '<b>起</b>'+shaft(10)+shaft(10)+'<b>?</b>'
    case 'crown':return step?pair('knight','禁卫')+pair('spy','刺客'):pair('regent','摄政王')+pair('regent','摄政王')
    case 'plastic':return step?pair('stamp','审计')+pair('safe','融资'):pair('safe','现金 5')+pair('stamp','扣 5')
    case 'time-bomb':return step?'<b>★ 4　♥ 2</b>':pair('bomb','牌顶')+'<b>★★ 双星</b>'
    case 'pirates':return pair('helm','船上 5')+pair('anchor',step?'金库 6':'悬赏 3')
    case 'besties':return pair('mic','主持人')+pair('chat','匿名投票')
  }
}
function drawDrill(){
  const {lesson:l,step,pick,spec}=reading
  const [scene,q,options,right,why]=l.drills[step]
  const correct=pick===right
  $('.guidePage').innerHTML=`<div class="drill">
    <small>练习 ${step+1} / 2　·　不影响真实对局</small>
    <div class="example" aria-hidden="true">${practiceArt(spec.game,step)}</div>
    <div>${esc(scene)}</div><h3>${esc(q)}</h3>
    <div class="answers">${options.map((v,i)=>button('guide-answer'+i,esc(v),i===pick?(correct?'right':'wrong'):'',correct)).join('')}</div>
    <div class="reason" role="status">${pick===null?'选一个答案，看看会发生什么。':(correct?'答对了！':'再试试。')+esc(why)}</div>
    ${correct?button(step?'guide-repeat':'guide-next',step?'两题完成 · 再练一次':'试下一手','tryIt'):''}
  </div>`
}
function guideAction(action){
  if(action==='guide-entry'){
    const nick=$('#entry [name=nick]').value,random=!!$('.rerollGame')
    openGuide(currentRules,'entry')
    Object.assign(reading,{nick,random})
    return
  }
  if(action==='guide-room')return openGuide(state.rules,'room')
  if(action==='guide-practice')return openGuide(state.rules,'room',1)
  if(action==='guide-hide'){
    localStorage.setItem(hintKey(state.rules),'off')
    updateCoach()
    return toast('已收起本款提示，可在「规则」里重新开启')
  }
  if(action==='guide-locate'){
    const target=coachTarget
    if(!target)return
    target.scrollIntoView({block:'center'})
    target.classList.remove('guideFocus')
    void target.offsetWidth
    target.classList.add('guideFocus')
    return
  }
  if(!reading||!modal.open)return
  const {spec:s}=reading
  if(action==='guide-back'){
    const {nick,random}=reading
    entry(false,'',random)
    $('#entry [name=nick]').value=nick
  }else if(action==='guide-hints'){
    localStorage.setItem(hintKey(s),hintsOn(s)?'off':'on')
    $('.hintToggle').textContent=(hintsOn(s)?'✓ ':'')+'局内提示'
    $('.hintToggle').setAttribute('aria-pressed',String(hintsOn(s)))
    if(state)updateCoach()
  }else if(action.startsWith('guide-page')){
    reading.tab=Number(action.at(-1))
    refreshGuide()
  }else if(action==='guide-expand'){
    const flag=!!$('.rulePart:not([open])')
    document.querySelectorAll('.rulePart').forEach(x=>x.open=flag)
    $('[data-do="guide-expand"]').textContent=flag?'全部收起':'全部展开'
    $('.guidePage').scrollTop=0
  }else if(action.startsWith('guide-answer')){
    if(reading.pick===reading.lesson.drills[reading.step][3])return
    reading.pick=Number(action.at(-1))
    drawDrill()
    const area=$('.guidePage')
    area.querySelector('.tryIt,.wrong')?.focus({preventScroll:true})
    area.scrollTop=area.scrollHeight
  }else if(action==='guide-next'||action==='guide-repeat'){
    reading.step=action==='guide-next'?1:0
    reading.pick=null
    refreshGuide()
  }
}

// Resolve the next step from the same local draft and legal moves as the desk.
// Never send a move or expose a player's hidden information in this strip.
function coachStep(s,lesson){
  const {board:b,players,me,turn,offer,company,bid,options}=state
  const self=players.find(p=>p.seat===me)
  if(b){
    if(s.layout==='pursuit'){
      if(!options.length)return [b.stage==='run'?'等逃跑者选好方向。':'选择已锁定，等待追捕队完成投票。']
      if(plan.key)return ['看清地点和道具再确认。','.dock']
      return [b.stage==='run'?'你是逃跑者，点环线上的落点。':'从亮起的站点中选择，路障可投双票。','.loopMap']
    }
    if(b.stage==='talk')return [options?.length?'票数已公开。聊完后点继续。':'和朋友聊聊这题，等房主继续。']
    if(!options?.length){
      if(s.game==='pirates'&&!self.sailing)return ['已返航，金库安全。等下一航再上船。']
      if(s.game==='besties'&&b.stage!=='vote')return ['等主持人出题，题目公开后再匿名投票。']
      if(s.game==='miners')return ['等别人行动时也能查看身份，看完记得收起。','.mineTop']
      if(s.game==='time-bomb'&&!self.life)return ['已出局，仍可聊天或看朋友继续抽牌。']
      if(s.game==='time-bomb')return ['留意牌堆的炸弹占比，轮到你再决定是否扫描。','.fuseDesk']
      return ['选择已锁定，等大家选完一起揭晓。']
    }
    if(plan.key){
      const confirm={
        pirates:plan.key==='stash'?'寄存入库 2 金，剩下的继续冒险。':plan.key==='port'?'返航会把船上金币存进金库。确认后不能改。':'继续探险会承担本航的风险。确认后不能改。',
        besties:b.stage==='vote'?plan.showVote?'全部锁票后公开你的选择。':'锁票后不能改，本票匿名。':'确认后执行所选操作，出题会让全桌看到题目。',
        crown:'核对派出人选，确认后本局不能再用这位廷臣。',
        miners:b.supplies?'行动消耗一步。首次接通空门能补灯。':'核对操作和位置，确认后矿灯会少一步。',
        'time-bomb':['mix','dive'].includes(plan.key)?'确认后消耗应急牌并立即抽牌。':plan.key==='pass'?'本局只有一次，确认后立刻轮到下家。':b.stage==='bury'?'确认藏回位置后轮到下一人。':plan.key==='draw'?'确认后立即抽牌，抽到炸弹会自动检查防爆服。':'换顶会把第一张移到底部，接着抽牌。'
      }
      return [confirm[s.game],'.dock']
    }
    switch(s.game){
      case 'miners':
        if(plan.tool==='probe')return ['点一扇可探测的门，再确认。结果只有你能看。','.mineGrid']
        if(plan.tool==='blast')return ['点亮起的矿道预览拆除，再确认。','.mineGrid']
        if(!options.some(x=>x.mask))return ['没有能铺的牌，可在矿道下方选其他可用操作。','.targets']
        return [plan.secret?'看完身份请收起，再选矿道牌。':'先看身份。选牌后点亮格，或点「找落点」预览。','.tileRow']
      case 'besties':return [b.stage==='vote'?'选一位桌友或弃权，确认前可以改票。':'选一题给大家，也可以跳过，再点确认。','.questions']
      case 'crown':return plan.role?['再点一位目标，选好后确认派出。','.targets']:['看本轮受宠加成，点一位还没用过的廷臣。','.courtPack']
      case 'pirates':return [b.drift?'漂流箱有 '+b.drift+' 金，这次返航的人平分。':'选返航存钱或继续探险。只有独自返航才有悬赏。','.pickrow']
      case 'time-bomb':{
        if(b.stage==='bury')return ['防爆服已生效。选个位置把炸弹藏回去。','.pickrow']
        if(options.some(x=>x.key==='pass'))return ['可以花 1 星章把风险留给下家。','.pickrow']
        const move=options.some(x=>x.key==='cut')?'选抽牌或换顶，再确认。':'选抽牌，再确认。'
        return [move+(options.some(x=>x.key==='scan')?'扫描会立即消耗次数。':self.peek?.length?'扫描后仍然要抽牌。':''),'.pickrow']
      }
    }
  }
  if(offer){
    if(turn!==me)return [offer.kind==='audit'?'等被指定的同事决定是否审计。':'等对方回复，签约后才按合同分成。','.response']
    if(offer.kind==='audit')return ['放行保留红牌效果，审计会用掉唯一一次机会。','.response']
    return [offer.counter?'已经还过价，只能签约或拒签。':'核对能分到的金额。想还价就改金额，再点还价。','.response']
  }
  if(turn!==me)return [lesson.watch]
  if(company){
    if(turnDraft.slot===undefined){
      if(company.parts)return ['先点要修的舱段，再选牌。换舱接力加 1 点。','.laneRow']
      if(company.tips)return ['看排除线索，点一个堵截点。地点不会公开。','.laneRow']
    }
    const card=self.hand.find(x=>x.id===turnDraft.id)
    if(card&&company.tips&&turnDraft.broadcast&&(!card.target||turnDraft.target!==undefined))return ['本次会公开排除线索。要保密，请先取消「随牌公开」。','[data-do="broadcast"]']
    if(!card)return [({
      'boss-run':turnDraft.broadcast?'已选随牌公开排除线索，再选一张手牌。':'选一张手牌。想共享排除线索可点「随牌公开」。',
      plastic:company.cash<=company.rent?'季末开支已够扣光现金。选牌后也能弃牌补 2。':'先看公司现金和季末开支，再点一张手牌。',
      starship:'再选一张手牌，看实际能修多少。'
    })[s.game]||'选一张手牌。蓝色合同能和搭档谈分成。','.papers']
    if(card.target&&turnDraft.target===undefined)return ['打出这张牌还要选一个人。弃牌无需选人。','.partners']
    if(s.variant==='bargain'&&card.color==='blue')return ['选给搭档的金额，再点「提议分成」等对方回复。','.partsRow']
    return [s.variant==='systems'?'看实修数值，再决定打出或弃牌抢修。':turnDraft.skill?'本次已选技能，提交前再点一次技能可取消。':'核对牌面和技能。弃牌只执行替代行动。','.dock']
  }
  if(s.social==='last'&&!self.coins)return ['已出局，可以旁观聊天。房主开盅后仍可推进下一轮。']
  if(!$('#picker .faces'))return ['已到最大叫法，点质疑开盅核对全桌。','.dock']
  const count=choice.fly?'破斋后计入万能点。':bid?.sealed?s.social==='fly'?'封斋中，数量翻倍并改点可主动破斋。':'本轮封斋，别算万能点。':s.flow?.wild?(choice.f===1?'只数 1 点。':'别漏算万能 1 点。'):'数的是全桌暗骰。'
  return [(bid?'加码要叫更大，不够就质疑。':'用加减调数量，点骰面选点数。')+count,'.faces']
}
let coachTarget
function updateCoach(){
  const root=$('#table')
  root.querySelector('.coach')?.remove()
  coachTarget=null
  const s=state?.rules,lesson=s&&lessonFor(s)
  if(!lesson)return
  if(state.phase==='lobby'){
    root.querySelector('.lounge')?.insertAdjacentHTML('beforebegin',
      '<div class="coach welcome">'+button('guide-room',icon('book')+'<span>'+esc(lesson.goal)+'</span>','coachText')+button('guide-practice','试一手','practiceLink')+'</div>')
    return
  }
  if(state.phase!=='play'||!hintsOn(s))return
  const [tip,selector]=coachStep(s,lesson)
  if(selector)coachTarget=root.querySelector(selector)
  const content=icon('book')+'<span>'+esc(tip)+'</span><b>'+(coachTarget?'定位':'规则')+'</b>'
  // After a selection the phone scrolls to the actions. Keep the next
  // instruction beside them, without moving the control just tapped.
  const follow=coachTarget&&(state.company||state.board)&&
    (['.dock','.partners','.partsRow'].includes(selector)||selector==='.targets'&&s.game==='crown')
  const anchor=follow?coachTarget:root.querySelector('.decision')||root.querySelector('.turnCue')
  anchor?.insertAdjacentHTML(follow?'beforebegin':'afterend','<div class="coach">'+button(coachTarget?'guide-locate':'guide-room',content,'coachText')+
    '<button data-do="guide-hide" aria-label="关闭本款局内提示">×</button></div>')
}
