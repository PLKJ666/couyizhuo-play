// The catalogue and pre-game flow use the same rules and seats as the table.
// Keep the signed rules and historical records unchanged. These display
// names and comparisons are scoped to the specific editions reviewed.
const shopNames={
  dice:{
    version:'3.0.0',name:'吹牛骰',old:'今晚谁买单',tag:'三骰 · 猜刚好',
    en:"Liar’s Dice",aliases:'大话骰 吹牛骰子 骰盅 大话色 吹牛色 骰子 说谎者骰子',
    change:'每人 3 颗骰，1 点不万能。每局可重摇一颗，还能猜上家报的数量刚好命中。'
  },
  'wild-ones':{
    version:'1.0.0',name:'大话骰',old:'一点都不老实',tag:'五骰 · 万能点',
    en:"Liar’s Dice",aliases:'吹牛骰 吹牛骰子 大话色 骰盅 骰子 吹牛色 万能骰',
    change:'每人 5 颗骰。叫 1 时只数 1，之后改叫其他点，1 仍算万能。每轮赢家先叫。'
  },
  besties:{
    version:'2.0.0',name:'谁最有可能',old:'损友鉴定局',tag:'匿名票选',
    en:"Who’s Most Likely To",aliases:'谁最可能 谁最有可能会 谁会 最有可能的人 指人游戏',
    change:'大家轮流主持两圈，每题匿名投票，可弃权、不能自投。每票 1 分，平票可并列。'
  },
  miners:{
    version:'1.0.0',ref:'矮人矿坑',en:'Saboteur',aliases:'矮矿 矮人礦坑 矿工 隐藏阵营 坏矮人',
    shared:'隐藏阵营、拼矿道、找金门',change:'本桌用矿灯计步。探门和拆路各一次，勘探队须在灯灭前接通金门。'
  },
  pirates:{
    version:'1.0.0',ref:'印加宝藏',en:'Incan Gold / Diamant',aliases:'印加寶藏 钻石 矿坑探险 见好就收',
    shared:'同时决定去留，重复灾害会损失未存的收获',change:'本桌共出海三次，独自返航可独得悬赏。最后只比金库里的金币。'
  },
  'time-bomb':{
    version:'1.0.0',ref:'爆炸猫',en:'Exploding Kittens',aliases:'炸弹猫 爆炸貓 炸彈貓 拆弹 抽牌',
    shared:'抽牌避险、化解炸弹再藏回',change:'本桌有生命和星章。有人生命归零或牌堆抽空就结算，存活者比星章加生命。'
  },
  crown:{
    version:'1.0.0',ref:'富饶之城',en:'Citadels',aliases:'富饒之城 选角 暗选',
    shared:'暗选角色、猜对手意图',change:'本桌同时派廷臣，允许撞角。每人每个角色限用一次，五轮后按声望排名。'
  },
  'boss-run':{
    version:'2.0.0',ref:'苏格兰场',en:'Scotland Yard',aliases:'蘇格蘭場 追捕 X先生 X先生逃跑 追踪',
    shared:'合力排除地点、追捕逃跑者',change:'本桌由系统藏起老板，每天三地选一。四天内要在线索达标当天堵对地点。'
  },
  starship:{
    version:'2.0.0',ref:'太空警报',en:'Space Alert',aliases:'太空警報 太空警戒 飞船 合作 生存',
    shared:'分工应对飞船危机',change:'本桌按回合出维修牌，五班内修满三个舱。和上家修不同舱可接力多修 1 点。'
  },
  'money-trail':{
    version:'2.0.0',ref:'唐人街',en:'Chinatown',aliases:'唐人街大亨 交易 谈判 分钱 商业',
    shared:'面对面谈价、协商各自收益',change:'本桌谈的是 7 万合同，搭档只能还价一次。六轮后公共资金仍在，身家最高者胜。'
  },
  plastic:{
    version:'3.0.0',ref:'死亡寒冬',en:'Dead of Winter',aliases:'死亡寒冬 半合作 秘密目标',
    shared:'团队共同生存，每人另有秘密目标',change:'本桌经营公司，红牌可被审计。撑过四季才比个人奖金，公司倒闭就全桌输。'
  }
}
function shopEntry(s){
  const x=shopNames[s.game]
  if(!x)return null
  const edition={...x,name:x.name||x.ref,old:x.old||s.tableTitle||s.title}
  if(x.version===s.version)return edition
  if(s.twist&&s.version===x.version.replace('.0.0',s.social?'.3.0':s.club?'.2.0':'.1.0')){
    const updates={
      pursuit:'本桌由真人或陪玩扮演逃跑者。五地环线、车票与烟幕，五天内命中两次。没有原作城市地图。',
      market:'六轮合同经营，另可私下互换现金、护盾与牌照。按身家排名，公共资金耗尽全桌破产。',
      mole:'公司生存与员工目标并行。另有一名秘密叛徒，可暗中破坏。超过半数指对可揭穿他。',
      last:'三骰起手，输家减骰，保留双倍开盅和猜刚好。最后一人有金币时获胜。',
      fly:'五骰局，叫 1 封斋。改叫其他点且至少翻倍可主动破斋。',
      survival:'先用生命和防爆服避险。最后一人幸存或牌库抽空结算。',
      salvage:'五次航行，独返可带回遗物，金库加遗物折金决定胜负。',
      timer:'按回合协作维修三个舱段，可开启每手 30 秒倒计时。'
    }
    if(updates[s.social])return {...edition,version:s.version,change:updates[s.social]}
    if(s.club==='seal')return {...edition,version:s.version,tag:'五骰 · 叫一封斋',change:'每人 5 颗骰，1 点起初万能。叫过 1 后本轮封斋，赢家下轮先叫。'}
    if(s.club==='attrition')return {...edition,version:s.version,tag:'减骰 · 猜刚好',change:'首轮 3 颗骰，1 点不万能。每局可重摇一次，还能猜刚好或双倍开盅。'}
    if(s.club==='mandate')return {...edition,version:s.version,change:'一起经营公司，红牌可被审计。撑过四季且完成秘密目标，才能比个人奖金。'}
    const change=s.game==='besties'?'两圈匿名票选，不能自投。按总分评出气氛王，允许并列。':x.change
    return {...edition,version:s.version,change}
  }
  return null
}
function tabTitle(s){
  return '凑一桌 · '+(s?s.title+(shopEntry(s)?.ref?'（非官方）':''):'游戏大厅')
}
function editionLabel(x){
  return x.ref?'非官方 · '+x.old:'原「'+x.old+'」'
}
function shareName(s){
  const x=shopEntry(s)
  return x?'《'+x.name+'》'+(x.ref?'（非官方相似玩法「'+x.old+'」）':'（'+x.tag+'）'):'《'+describe(s).title+'》'
}
function shelfLabel(s){
  const x=shopEntry(s)
  if(!x)return ''
  return '<small class="shelfLabel">'+esc(editionLabel(x))+'</small>'
}
function comparison(s){
  const x=shopEntry(s)
  if(!x)return ''
  return '<div class="comparison"><strong>'+(x.ref?'非官方相似玩法 · '+esc(x.old):'本桌规则 · '+esc(editionLabel(x)))+'</strong>'+
    '<span lang="en">'+esc(x.en)+'</span>'+
    (x.shared?'<p>共同玩法 · '+esc(x.shared)+'</p>':'')+'<p>'+(x.ref?'<b>规则差异</b> · ':'')+esc(x.change)+'</p>'+(s.twist?'<p><b>本桌进阶</b> · '+esc(s.help.at(-1))+'</p>':'')+'</div>'
}
function searchKey(value){
  return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
}
function onShelf(s,q){
  if(!q)return true
  const a=shopEntry(s)
  const text=[s.title,s.genre,s.intro,a?.name,a?.old,a?.ref,a?.en,a?.aliases,a?.shared,a?.tag].join(' ')
  return searchKey(text).includes(q)
}
function coverArt(s){
  const city=s.cover==='chase'&&s.game!=='starship'
  return `<div aria-hidden="true" class="cover ${s.cover} art-${s.game}">${city?'<canvas width="192" height="104"></canvas>':''}</div>`
}
function gameFacts(s){
  return `<div class="facts">${icon('people')}${s.minPlayers}–${s.maxPlayers} 人 ${icon('clock')}${s.minutes} 分钟</div>`
}
function renderHall(games){
  const signature=JSON.stringify(Object.values(games).map(s=>[s.game,s.version]))
  if(signature===listing)return
  listing=signature
  catalog=Object.fromEntries(Object.values(games).map(s=>[s.game,describe(s)]))
  const focus=params.get('game')
  const list=Object.values(catalog).sort((a,b)=>Number(b.game===focus)-Number(a.game===focus))
  $('#library').innerHTML=list.map(s=>`<article class="poster" data-game="${s.game}">
    ${coverArt(s)}
    <div class="blurb">
      <h3>${esc(s.title)}</h3>${shelfLabel(s)}
      ${gameFacts(s)}
      <div class="launch">
        <button data-do="open-${s.game}" aria-label="创建房间 · ${esc(s.title)}">${icon('plus')}开桌</button>
        <button data-do="info-${s.game}" aria-label="${esc(s.title)}规则">${icon('book')}规则</button>
      </div>
    </div><span class="genre">${esc(s.genre)}</span></article>`).join('')
  document.querySelectorAll('#library canvas').forEach(paintCity)
  filterShelf()
  if(!state)document.title=tabTitle(catalog[focus])
}
function filterShelf(){
  const n=Number($('#partySize').value),minutes=Number($('#duration').value)
  const q=searchKey($('#gameQuery').value)
  let count=0
  for(const el of document.querySelectorAll('#library .poster')){
    const s=catalog[el.dataset.game]
    el.hidden=!!(!onShelf(s,q)||(n&&(n<s.minPlayers||n>s.maxPlayers))||(minutes&&s.minutes>minutes))
    if(!el.hidden)count++
  }
  $('#gameCount').textContent=count+' 款'
  $('#searchCount').textContent=q?count+' 款':''
  $('#emptyShelf').hidden=count>0
  $('.surprise').disabled=!count
}
function surprise(){
  if(locked)return
  const typed=$('#entry [name=nick]')?.value
  const games=[...document.querySelectorAll('.poster:not([hidden])')].map(el=>el.dataset.game)
  if(!games.length)return
  if(games.length>1&&games.includes(currentRules?.game))games.splice(games.indexOf(currentRules.game),1)
  pick(catalog[games[Math.floor(Math.random()*games.length)]])
  entry(false,'',true)
  if(typed!==undefined)$('#entry [name=nick]').value=typed
}
function readRoom(text){
  let value=text.trim().normalize('NFKC')
  const match=value.match(/[?&]room=(\d{6})(?!\d)/)
  if(match)return match[1]
  value=value.replace(/^房间号[\s：:]*/,'').replace(/[\s-]/g,'')
  return /^\d{6}$/.test(value)?value:''
}
function entry(join,room='',random=false){
  const s=currentRules
  const known=join&&readRoom(room)
  const hint=join?'输入房间号，或直接粘贴邀请链接。':'开桌后可邀请好友，也可以添加陪玩。'
  const preview=join?'':`<div class="gameTicket">${coverArt(s)}<div><b>${esc(s.title)}</b>${gameFacts(s)}</div></div>
    ${comparison(s)}<p class="how">${esc(s.intro)}${lessonFor(s)?button('guide-entry','学玩法','learnLink'):''}</p>`
  show(join?(known?'朋友邀你入座':'加入房间'):'创建房间',`${preview}
    <form id="entry">
      ${join?`<label>房间号<input name="code" placeholder="6 位房间号或邀请链接" inputmode="numeric" autocomplete="off" enterkeyhint="next" required value="${known||''}"></label>`:''}
      <label>你的昵称<input name="nick" placeholder="输入昵称，最多 10 个字" maxlength="10" autocomplete="nickname" enterkeyhint="done" required value="${esc(localStorage.nick||'')}"></label>
      <p class="entryHint">${known?'确认房间号和昵称后入座。':hint}</p>
      <button class="gold wide">${join?'加入房间':'创建房间'}</button>
    </form>${random?button('surprise',icon('dice')+'换一款','rerollGame'):''}`)
  if($('#content canvas'))paintCity($('#content canvas'))
  const form=$('#entry'),number=form.elements.code,nick=form.elements.nick
  if(number){
    number.oninput=()=>{
      const parsed=readRoom(number.value)
      if(parsed)number.value=parsed
    }
    number.onfocus=()=>number.select()
  }
  if(!matchMedia('(pointer:coarse)').matches)(number&&!known?number:nick).focus()
  form.onsubmit=async e=>{
    e.preventDefault()
    const name=nick.value.trim(),roomCode=join?readRoom(number.value):undefined
    if(join&&!roomCode){number.focus();return toast('请输入 6 位房间号，或粘贴含房间号的邀请链接')}
    if(!name){nick.focus();return toast('请填写昵称')}
    if(['猫店长','兔助理'].includes(name)){nick.select();return toast('这是陪玩的名字，请换一个昵称')}
    if(locked)return
    const go=form.querySelector('button'),label=go.textContent
    go.disabled=true;go.textContent=join?'正在入座…':'正在开桌…'
    form.setAttribute('aria-busy','true')
    try{
      localStorage.nick=name
      await request(join?'join':'create',{name,code:roomCode,game:join?undefined:s.game})
    }finally{
      go.disabled=false;go.textContent=label
      form.removeAttribute('aria-busy')
    }
  }
}
function invite(){
  const link=url(),host=new URL(link).hostname
  const local=/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(host)
  const hint=inviteHint()
  showInvite(link,local,hint)
}
function inviteHint(){
  return state.phase!=='lobby'?'等房主返回等待区后，朋友才能入座。':
    state.players.length===state.rules.maxPlayers?'当前已满桌，需要先空出座位。':'朋友扫码或打开链接，填写昵称就能入座。'
}
function showInvite(link,local,hint){
  show('邀请好友',`<div class="pass">
    <div class="passTitle">${esc(describe(state.rules).title)}</div>${shelfLabel(state.rules)}
    <button class="passNumber" data-do="copyCode" aria-label="复制房间号 ${code}">${code} ${icon('copy')}</button>
    <canvas id="roomQR" aria-label="本房间邀请二维码"></canvas>
    <p>${local?'请连接同一局域网。':''}<span id="inviteHint">${hint}</span></p>
    <input aria-label="邀请链接" readonly value="${esc(link)}">
    <div class="passActions">${button('copy',icon('link')+'复制链接',navigator.share?'purple':'gold')}
    ${navigator.share?button('sendInvite',icon('send')+'分享','gold'):''}</div></div>`)
  const field=$('.pass input')
  field.onclick=()=>field.select()
  const canvas=$('#roomQR')
  try{
    // Only the public invitation URL goes into this locally rendered QR.
    const qr=qrcode(0,'M')
    qr.addData(link)
    qr.make()
    const n=qr.getModuleCount(),scale=6
    canvas.width=canvas.height=(n+8)*scale
    const g=canvas.getContext('2d')
    g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height)
    g.fillStyle='#1a1026'
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))g.fillRect((x+4)*scale,(y+4)*scale,scale,scale)
  }catch{canvas.hidden=true}
}
async function copy(number=false){
  const field=$('.pass input'),text=number?code:url()
  try{await navigator.clipboard.writeText(text)}
  catch{
    if(!field.isConnected)return
    field.value=text;field.focus();field.select()
    let ok=false
    try{ok=document.execCommand('copy')}catch{}
    if(!ok){
      field.onblur=()=>{field.value=url()}
      return toast(number?'请长按选中的房间号复制':'请长按选中的链接复制')
    }
    field.value=url()
  }
  if(field.isConnected)toast(number?'房间号已复制':'邀请链接已复制')
}
async function sendInvite(){
  try{await navigator.share({title:'凑一桌',text:'来凑一桌玩'+shareName(state.rules)+'，房间号 '+code,url:url()})}
  catch(e){if(e.name!=='AbortError')toast('未能分享，请复制链接发给朋友')}
}
// Original seat sprites. A player's colour follows their seat into the game.
function face(p){
  const kind=p.bot?Math.max(0,['猫店长','兔助理','熊船长','狐侦探','鹿同学'].indexOf(p.name)):[2,3,1,0,4,5][p.seat]
  const ears=[
    'M2 9V2h3v2h2v2h6V4h2V2h3v7',
    'M5 10V1h3v9m4 0V1h3v9',
    'M3 9V5h2V3h3v5h4V3h3v2h2v4',
    'M3 9V3h2v2h2v3h6V5h2V3h2v6',
    'M2 10V5h2V3h4v7m4 0V3h4v2h2v5',
    'M2 10V5h5v2h6V5h5v5'
  ][kind]
  const color=p.bot?['#ffb15d','#ffe0ee','#d89570','#ff8757','#ffda88'][kind]:['#ffc96b','#62ddbf','#ffadbf','#bd9aff','#82cdff','#ffe67a'][p.seat]
  return `<svg class="seatFace" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="${color}" d="${ears}M4 6h12v2h2v2h1v6h-2v2h-3v1H6v-1H3v-2H1v-6h1V8h2z"/>
    <path fill="#fff2cf" d="M7 13h6v1h2v3h-2v1H7v-1H5v-3h2z"/>
    <path fill="#ff7d80" d="M3 13h3v2H3zm11 0h3v2h-3z"/>
    <path fill="#281729" d="M5 10h2v3H5zm8 0h2v3h-2zm-4 3h2v2H9zm-2 2h2v1H7zm4 0h2v1h-2z"/>
  </svg>`
}
const botLevels={easy:'轻松',normal:'标准',hard:'高手'}
const botStyles={steady:'稳健',bold:'大胆',kind:'友善'}
const botNotes={
  dice:['更看重叫骰把握','更爱跳叫和猜刚好','倾向小幅加码'],
  'wild-ones':['叫 1 时格外谨慎','敢用万能点跳叫','更常留出加码空间'],
  plastic:['先留出季末开支','愿意用红牌冲奖金','更愿意为公司补钱'],
  'money-trail':['看重资金安全','还价时更敢要价','愿意多分给搭档'],
  'boss-run':['按线索进度出牌','线索足时敢抢薪资','优先帮全队追上老板'],
  starship:['看缺口分配维修量','敢超载抢修','更愿意动员全员'],
  besties:['偏爱生活细节题','爱出冒险题','偏爱暖心题，照顾低票桌友'],
  crown:['偏爱禁卫保护','更常争摄政王或派刺客','偏爱使节联姻'],
  pirates:['趁早返航保住金币','愿意多冒一次险','兼顾悬赏和沉船风险'],
  miners:['更愿意先探门','更早尝试拆路','兼顾探路与铺路'],
  'time-bomb':['更早扫描牌顶','藏炸弹时偏爱牌顶','倾向把炸弹藏在后面']
}
let botDraft
function editBot(p){
  if(!p||!p.bot||state.me!==state.host||state.phase!=='lobby')return
  botDraft={seat:p.seat,...p.companion}
  const choices=(items,key)=>'<div class="botChoices">'+Object.entries(items).map(([k,v])=>button('bot-'+key+'-'+k,v)).join('')+'</div>'
  show('陪玩设置',`<div class="botSettings">
    <div class="botName">${face(p)}<strong>${esc(p.name)}</strong><small>${esc(shareName(state.rules))}</small></div>
    <h3>难度</h3>${choices(botLevels,'level')}<p id="thinkNote"></p>
    <h3>性格</h3>${choices(botStyles,'style')}<p id="styleNote"></p>
    <div class="botFoot">${button('bot-out','移出本桌','plain')}${button('bot-save','保存设置','gold')}</div>
    <small>设置跟随座位，续局和换游戏时保留。</small>
  </div>`)
  refreshBot()
}
function refreshBot(){
  const {level,style}=botDraft
  for(const b of document.querySelectorAll('.botChoices button')){
    const [,field,value]=b.dataset.do.split('-')
    b.setAttribute('aria-pressed',String(botDraft[field]===value))
  }
  $('#thinkNote').textContent={
    easy:'选择更多变，适合刚学会规则的朋友。',
    normal:'会看局势，也偶尔冒险。',
    hard:'更重视概率、资源和已公开的线索。'
  }[level]
  $('#styleNote').textContent='这局'+botNotes[state.rules.game][Object.keys(botStyles).indexOf(style)]+'。'
}
function botAction(act){
  const [,field,value]=act.split('-')
  if(field==='seat')return editBot(state.players.find(x=>x.seat===Number(value)))
  if(!botDraft||!modal.open||!$('.botSettings'))return
  if(field==='level'||field==='style'){
    botDraft[field]=value
    return refreshBot()
  }
  if(locked)return
  modal.close()
  if(field==='out')return request('removeBot',{seat:botDraft.seat})
  if(field==='save')return request('configureBot',botDraft)
}
function lounge(spec,owner){
  const {players,me,host}=state,n=players.length,bots=players.filter(p=>p.bot).length
  const size=state.suggestedSize
  const vacancies=spec.maxPlayers-n,missing=spec.minPlayers-n,offline=players.some(p=>!p.online)
  const ready=missing<=0&&!offline
  const line=offline?'等待掉线桌友重连':missing>0?'还差 '+missing+' 人开局':owner?'可以开局了':'等待房主开局'
  if(modal.open&&$('#inviteHint'))$('#inviteHint').textContent=inviteHint()
  const seats=Array.from({length:spec.maxPlayers},(_,i)=>{
    const p=players.find(x=>x.seat===i)
    if(!p)return `<button class="vacant" data-do="seatInvite" aria-label="邀请好友入座">${icon('plus')}邀请</button>`
    if(p.bot&&size&&p.companion){
      const tag=owner?'button':'div'
      const summary=botLevels[p.companion.level]+' · '+botStyles[p.companion.style]
      const label='陪玩 '+esc(p.name)+' '+summary
      return '<'+tag+' class="seat botSeat" aria-label="'+label+'" '+(owner?'data-do="bot-seat-'+p.seat+'"':'')+'>'+face(p)+
        '<div><b>'+esc(p.name)+'</b><small>'+summary+'</small></div></'+tag+'>'
    }
    const role=p.bot?'陪玩':p.seat===host?'房主':'桌友'
    return `<div class="seat ${p.seat===me?'self':''} ${p.online?'':'away'}">
      ${face(p)}<div><b>${esc(p.name)}</b><small>${p.seat===me?'我 · ':''}${p.online?role:'已掉线'}</small></div>
      ${!p.online&&owner?button('drop'+p.seat,'移出','plain'):''}</div>`
  })
  const half=Math.ceil(seats.length/2)
  const controls=owner?`<div class="hostTools">
    ${button('switchGame',icon('cards')+'换个游戏','plain')}
    ${(size||bots<2)&&vacancies?button('addBot',icon('plus')+(bots?'再加陪玩':'加陪玩'),'plain'):''}
    ${size>n?button('fillBots','凑到 '+size+' 人','fillTable'):''}
    ${!size&&bots?button('removeBot','移除陪玩','plain'):''}
  </div>`:''
  const inviteButton=button('seatInvite',icon('link')+'邀请好友',ready&&owner?'purple':'gold')
  const start=owner&&ready?button('start','开始游戏','gold'):''
  $('#table').innerHTML=deskTitle(spec.genre+' · '+spec.minPlayers+'–'+spec.maxPlayers+' 人 · '+spec.minutes+' 分钟')+
    `<div class="lounge">
      <div class="chairRow">${seats.slice(0,half).join('')}</div>
      <div class="feltBand"><div role="status"><strong>${line}</strong><small>已入座 ${n} / ${spec.maxPlayers} 人</small></div></div>
      <div class="chairRow">${seats.slice(half).join('')}</div>
    </div>${controls}
    ${socialSetting(spec,owner)}
    ${size&&bots?'<p class="botHelp">'+(owner?'点陪玩头像，调整难度、性格或移出':'陪玩由房主设置难度和性格')+'</p>':''}
    <div class="loungeActions">${vacancies?inviteButton:''}${start}
      ${!owner&&!vacancies?button('rules',icon('book')+'查看玩法','purple'):''}</div>
    ${state.recordCount?button('history','本房战绩 · '+state.recordCount,'plain pastLink'):''}
    ${!owner?'<p class="waitHint">房主 '+who(host)+' 开局后会自动进入游戏</p>':''}`
}
