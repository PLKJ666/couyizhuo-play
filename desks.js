// Each table uses its own artwork, playing surface and controls. Only render
// the current seat's projection. Moves still go through the room service.
const deskPaths={
  chat:'M3 3h18v14H10l-5 4v-4H3zM7 8h10M7 12h6',
  eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden:'M3 3l18 18M5 8l-3 4q6 8 13 6M9 6q7-2 13 6l-3 4',
  rocket:'M12 2q7 7 4 16H8Q5 9 12 2ZM8 12l-5 7 5-1m8-6 5 7-5-1M10 21h4M13 10a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  oxygen:'M8 5V2h8v3M6 20V8q0-3 6-3t6 3v12zM6 12h12M6 16h12M12 5V3',
  turbine:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 9l3-6M15 12l6 3M12 15l-3 6M9 12l-6-3',
  radar:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9M12 11v2',
  rail:'M5 16V5q0-3 7-3t7 3v11l-2 2H7zM5 6h14M5 12h14M8 15h1m6 0h1M8 18l-3 4m11-4 3 4',
  port:'M12 9v10M3 12l9-3 9 3-4 7H7zM6 11V5h12v6M10 5V2h4v3M2 21l5-1 5 1 5-1 5 1',
  plane:'M10 10L2 14v2l8-2v5l-3 2h10l-3-2v-5l8 2v-2l-8-4V5q-2-6-4 0z',
  mic:'M9 13V6a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0ZM5 12a8 8 0 0 0 16 0M13 20v2M10 8h3M10 11h3',
  stamp:'M4 21h16M3 18v-5l7-1-2-6a4 4 0 0 1 8 0l-2 6 7 1v5z',
  safe:'M3 4h18v16H3zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 6v3m0 6v3M6 12h3m6 0h3',
  regent:'M2 6l5 5 5-8 5 8 5-5-3 11H5zM5 21h14',
  knight:'M12 2l9 4-2 10-7 6-7-6-2-10zM12 6v11M8 10h8',
  spy:'M6 16L19 3l2 1-3 7-9 8M4 12l8 9M3 22l4-5',
  envoy:'M2 5h20v14H2zM2 5l10 9 10-9M2 19l7-8m13 8-7-8',
  oracle:'M12 2v3m-7-1 2 3m12-3-2 3M2 14q10-13 20 0-10 13-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  bard:'M8 18V6l12-3v12M8 10l12-3M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12-3a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  lantern:'M9 5V2h6v3M5 8h14l-3-3H8zM6 8v11h12V8M4 21h16M12 11l-2 4 2 2 2-2z',
  bomb:'M17 14a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM7 12l2-2M13 7l2-3 3 2-2 3M18 4l2-2M20 7h2',
  anchor:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 8v13M6 11h12M3 14q9 14 18 0M3 18v-4h4m10 0h4v4',
  helm:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M2 12h20M12 2v20M5 5l14 14M19 5 5 19',
  dice:'M3 3h18v18H3zM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1'
}
function glyph(id){
  return '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+deskPaths[id]+'"/></svg>'
}
function deskTitle(line){
  const s=describe(state.rules)
  return '<div class="mast"><div aria-hidden="true" class="cover '+s.cover+' art-'+s.game+'">'+
    (s.cover==='chase'&&s.game!=='starship'?'<canvas width="192" height="104"></canvas>':'')+
    '</div><div class="title"><span class="tableName">'+esc(s.title)+'</span>'+shelfLabel(s)+'<small>'+esc(line)+(state.phase==='lobby'?'':'　·　v'+esc(s.version))+'</small></div></div>'
}
function roomFrame(s,lobby){
  const room=$('#room')
  const mode=lobby?'lobby':'play'
  const fresh=room.dataset.game!==s.game||room.dataset.mode!==mode
  room.dataset.game=s.game
  room.dataset.mode=mode
  document.body.classList.toggle('playing',!lobby)
  $('#bar').innerHTML=button('invite',icon('link')+'<strong>'+state.code+'</strong><span>邀请</span>','roomLink')+
    button('toChat',glyph('chat')+'聊天','toChat')+
    button('rules',icon('book')+'规则','deskRules')+
    '<button data-do="audio" class="deskAudio" aria-label="'+(sound?'关闭音效':'开启音效')+'">'+icon(sound?'sound':'mute')+'</button>'+
    button('exit','离开','plain')
  if(fresh){
    if(room.dataset.code!==state.code){room.classList.remove('unread');room.dataset.code=state.code}
    window.scrollTo(0,0)
  }
}
function deskTools(act){
  if(act==='voiceInfo'){
    const voice=$('#voice')
    const open=voice.classList.toggle('expanded')
    $('#voiceInfo').setAttribute('aria-expanded',String(open))
  }
  if(act==='toChat'){
    $('#room').classList.remove('unread')
    $('#speak input').focus()
    $('#chat').scrollIntoView({block:'nearest'})
  }
  if(act==='backDesk'){
    $('#speak input').blur()
    $('#table').scrollIntoView({block:'start'})
  }
  if(act==='privateGoal'){
    const me=state.players.find(p=>p.seat===state.me),o=me.objective
    if(state.rules.social==='mole')return privateBrief()
    if(o)show('我的秘密目标','<h2>'+esc(o.name)+'</h2><p>'+esc(o.text)+'</p><p>'+
      (o.need?o.amount+' / '+o.need+' · ':'')+(o.met?'当前已达成':'完成奖励 +'+state.rules.goalBonus)+'</p>'+button('close','收起','gold wide'))
  }
}
// Mark local selections for screen readers. Restore focus after a local
// redraw, never move it to an unrelated action when a remote turn arrives.
function finishDesk(){
  if(state?.timed)roundClock()
  const cover=$('#table .mast canvas')
  if(cover)paintCity(cover)
  const root=$('#table')
  for(const b of root.querySelectorAll('.paper,.station,.tile,.mineCell.legal,.questions .chip,.option[data-do^="tbl-select-"],.courtCard,.officeRow .chip,.partsRow .chip,.targets .chip[data-do^="tbl-select-"]')){
    b.setAttribute('aria-pressed',b.matches('.picked,.chosen,.marked'))
  }
  reviewDraft()
  updateCoach()
}
function deskRedraw(fn,act=''){
  const active=document.activeElement?.dataset.do
  fn()
  if(active){
    const node=[...$('#table').querySelectorAll('[data-do]')].find(el=>el.dataset.do===active)
    node?.focus({preventScroll:true})
  }
  if(/^(card-|role-|target-|select-|tile-|auto|share-|slot-|skill-|rotate|probe|blast)/.test(act))$('#table .deskFloor')?.scrollIntoView({block:'nearest'})
}
function seatChip(seat){return '<i class="portrait c'+seat+'">'+(seat+1)+'</i>'}
function buttonRack(html){return '<div class="dock">'+html+'</div><i class="deskFloor" aria-hidden="true"></i>'}
function turnMessage(text,canPlay){
  return '<h2 class="turnCue '+(canPlay?'yourTurn':'')+'" aria-live="polite">'+text+'</h2>'
}
function deskMoney(c,s,labels,self){
  const limit=c.threshold,turns=state.players.length-c.turns%state.players.length
  const unit=labels.score==='身家（万）'?'身家':labels.score
  if(s.variant==='audit'){
    const left=c.cash-c.rent
    return '<div class="ledger budget '+(state.result?'retired':left<=0?'risk':'')+'"><div>'+glyph('stamp')+'公司现金 <b>'+c.cash+'</b></div><div>季末扣 <b>'+c.rent+'</b></div><div>我的奖金 <b>'+self.money+'</b></div>'+
      (s.twist==='rescue'?'<small>注资最高且达 6，存活分红 +3</small>':'')+
      '<small>本季还剩 '+turns+' 手 · '+(left>0?'按当前现金，扣款后剩 '+left:'至少还需 '+(1-left)+' 现金才能过季')+'</small></div>'
  }
  if(s.variant==='bargain'){
    return '<div class="ledger vault">'+glyph('safe')+' 公共资金 <b>'+c.cash+' 万</b><span>我的身家 <b>'+self.money+' 万</b></span></div>'
  }
  return '<div class="ledger '+(!limit&&c.cash<=c.rent?'risk':'')+'">'+esc(labels.pool)+' <b>'+c.cash+(limit?' / '+limit:'')+'</b>　我的'+esc(unit)+' <b>'+self.money+'</b>'+
    (limit?'<progress max="'+limit+'" value="'+Math.min(c.cash,limit)+'"></progress>':c.rent?'　开支 −'+c.rent:'')+'</div>'
}
function estimate(card,c,s){
  const skill=s.skills?.find(x=>x.id===turnDraft.skill)
  const pool=x=>x?.effects?.find(e=>e[0]==='pool')?.[1]||0
  const after=Math.max(0,c.cash+pool(card)+pool(skill))
  const due=c.turns%state.players.length===state.players.length-1?c.rent:0
  const warn=after<=due
  const text=(s.variant==='bargain'&&card.color==='blue'?'签约后':card.color==='rose'&&s.variant==='audit'?'放行后':'出牌后')+
    (due?'含季末扣款':'')+' · '+(s.variant==='bargain'?'公共资金 ':'现金 ')+Math.max(0,after-due)
  return '<div class="forecast '+(warn?'risk':'')+'">'+text+(warn?' · 全桌破产风险':'')+'</div>'
}
function contractSplit(n){
  return '<div class="coinSplit" aria-hidden="true">'+Array.from({length:7},(_,i)=>'<i class="'+(i<7-n?'ours':'theirs')+'"></i>').join('')+'</div>'
}
function diceTray(spec,player,bid){
  const wild=bid?.sealed?0:spec.flow?.wild
  const bounty=bid&&state.players.some(p=>p.champion&&p.seat===bid.seat)
  return '<div class="diceMat">'+(bid?.sealed?'<div class="wildBanner">已封斋 · 只数本点'+(spec.social==='fly'?' · 翻倍可破':'')+(bounty?' · 擂主':'')+'</div>':spec.club==='attrition'?'<div class="wildBanner">剩几金摇几骰 · 本轮全桌 '+state.players.reduce((n,p)=>n+p.coins,0)+' 颗</div>':bounty?'<div class="wildBanner">擂主叫骰 · 质疑成功对方扣 2 金</div>':wild?'<div class="wildBanner">'+die(wild)+(spec.club==='seal'?' 叫 1 后本轮封斋':' 万能点 · 叫 1 时只数 1')+'</div>':'')+
    '<div class="bid">'+(bid?who(bid.seat)+' 叫了 <strong>'+bid.n+' 个</strong> '+die(bid.f):'本轮还没人叫骰')+'</div>'+
    '<div class="hand"><small>我的暗骰</small>'+player.dice.map(f=>die(f,!!bid&&(f===bid.f||f===wild))).join('')+'</div>'+
    (bid?'<small>手里有 '+player.dice.filter(f=>f===bid.f||f===wild).length+' 颗符合上一手</small>':'')+'</div>'
}
function dicePreview(f){
  const me=state.players.find(p=>p.seat===state.me)
  const wild=state.bid?.sealed&&!choice.fly?0:state.rules.flow?.wild
  const count=me.dice.filter(x=>x===f).length
  const extra=wild&&wild!==f?me.dice.filter(x=>x===wild).length:0
  return '<div class="dicePreview">'+(wild&&wild!==f?'本点 '+count+' ＋ 万能 '+extra+' ＝ ':'手中匹配 ')+'<strong>'+(count+extra)+' 颗</strong></div>'
}

// Original pixel-art coastline. Each stop in the log is a revealed card.
function seaView(b){
  const storm=b.danger>=25
  return `<svg class="coast ${storm?'rough':''}" aria-hidden="true" viewBox="0 0 320 78" shape-rendering="crispEdges">
    <defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="${storm?'#30305e':'#255981'}"/><stop offset="1" stop-color="${storm?'#c46576':'#ffa665'}"/></linearGradient></defs>
    <path fill="url(#dusk)" d="M0 0h320v78H0z"/>
    <path fill="#ffdc93" d="M236 16h14v3h5v5h3v14h-3v5h-5v3h-14v-3h-5v-5h-3V24h3v-5h5z"/>
    <path fill="#ffdcc3" opacity=".55" d="M26 14h24v3h22v3H17v-3h9zm146 8h17v3h12v2h-42v-2h13zm73 4h34v3h11v3h-54v-3h9z"/>
    <path fill="#292546" d="M0 30h19v5h12v5h10v6h12v4h12v8H0zm320-3h-14v7h-14v6h-12v6h-8v4h-14v6h62z"/>
    <path fill="#105169" d="M0 51h320v27H0z"/>
    <path stroke="#65bdc7" stroke-width="2" d="M0 52h320M6 60h24m9-3h22m-37 14h42m35-6h18m72 3h28m63-6h18m-36 9h42"/>
    <path stroke="#ffca76" stroke-width="2" d="M224 52h43m-48 4h21m-11 4h33m-20 5h-15"/>
    <g class="galleon" transform="translate(${Math.min(190,60+b.route.length*11)} 1)">
      <path fill="#2b1730" d="M0 39h8v5h6v4h44v-5h12v-7h7v11h-6v7h-5v5h-6v4H15v-4H9v-6H4v-7H0zM34 5h4v48h-4zm22 15h3v31h-3z"/>
      <path fill="#ffce80" d="M32 14v28H7v-4h5v-4h5v-5h5v-5h5v-5h3v-5zm8 4v24h14v-6h-3v-6h-3v-5h-4v-7zm21 8v13h9v-4h-3v-5h-3v-4z"/>
      <path fill="#ff6046" d="M38 5h17l-5 4 4 4H38z"/>
      <path fill="#c5613e" d="M13 51h49v3h-5v5H18v-3h-5z"/>
      <path stroke="#ffe78d" stroke-width="3" d="M24 54h5m8 0h5m8 0h5"/>
      <path fill="#b0f8ec" d="M2 61h12v2h50v-2h12v3H65v2H14v-2H2z"/>
    </g>
  </svg>`
}
function peekCards(me){
  if(!me.peek?.length)return ''
  return '<div class="scanStrip"><small>仅你可见</small>'+me.peek.map((x,i)=>'<b class="'+(x==='炸弹'?'boom':'')+'">'+(i?'第 2 张':'牌顶')+' · '+esc(x)+'</b>').join('')+'</div>'
}
function fuseActions(opts,bury){
  const selected=opts.find(x=>x.key===plan.key)
  const cards=opts.map(x=>{
    const scan=x.key==='scan'
    const label=bury?'第 '+(x.depth+1)+' 张':esc(x.label)
    const note=bury?esc(x.label):esc(x.hint)
    return button((scan?'tbl-go-':'tbl-select-')+x.key,'<b>'+label+'</b><small>'+note+'</small>',
      'option '+(x===selected?'picked':''))
  }).join('')
  return '<div class="callout">'+(bury?'防爆服已消耗，选一处藏回炸弹':opts.some(o=>o.key==='pass')?'花 1 星章可跳过 · 扫描立即生效':'扫描立即生效，抽牌与换顶需确认')+'</div><div class="pickrow">'+cards+'</div>'+
    sendChoice(selected?(bury?'确认藏入第 '+(selected.depth+1)+' 张':['dive','mix'].includes(selected.key)?'打出'+selected.label+'并抽牌':selected.key==='pass'?'花 1 星章 · 传给下家':selected.key==='cut'?'确认换顶并抽牌':'确认抽一张'):bury?'请选择藏牌位置':'请选择行动',!selected)
}

// A local draft is disposable. No network action, locked choice or consumed
// resource can be undone here. Use only the same data visible at this seat.
function draftNote(){
  const {rules:s,board:b,players,me,company:c,options,offer}=state
  if(state.phase!=='play'||!shopEntry(s)||offer)return
  const self=players.find(p=>p.seat===me)
  if(s.layout==='dice'){
    if(!$('#picker .faces'))return
    const {n,f}=choice,wild=state.bid?.sealed&&!choice.fly?0:s.flow?.wild
    const have=self.dice.filter(x=>x===f||x===wild).length
    const need=n-have
    const others=s.club==='attrition'?players.filter(p=>p!==self).reduce((n,p)=>n+p.coins,0):(players.length-1)*s.dicePerPlayer
    return (choice.fly?'破斋 · ':s.club==='seal'&&f===1?'叫 1 封斋 · ':wild&&f===wild?'只数 1 点 · ':'')+(need<=0?'自己的骰子已够数':need>others?'即使别人全中也不够':'其余 '+others+' 颗里还要中 '+need+' 颗')
  }
  if(c){
    const d=turnDraft,card=self.hand.find(x=>x.id===d.id)
    if(!card&&!d.skill&&d.slot===undefined&&!d.broadcast&&!d.block&&d.book==null)return
    const pool=x=>x?.effects?.find(e=>e[0]==='pool')?.[1]||0
    const ability=s.skills.find(x=>x.id===d.skill)
    const due=(c.turns+1)%players.length===0?c.rent:0
    const fallback=Math.max(0,c.cash+pool(ability)+pool(s.fallback)-due)
    if(s.variant==='audit')return '弃牌后现金 '+fallback+(due?'（已扣季末开支）':'')+(ability?' · 技能照用':'')
    if(s.variant==='bargain'){
      if(card?.color==='blue')return '签约我得 '+(7-(d.share??3)+(freshPair(me,d.target)?2:0))+' 万，拒签我得 1 万'+(ability?'（另计技能）':'')
      return '弃牌注资后公共资金 '+fallback+' 万'
    }
    if(s.variant==='chase'){
      if(d.slot!==undefined&&d.slot===self.tip)return '这里已被你的线索排除，确认还要去吗？'
      if(d.slot!==undefined&&c.tips.some(x=>x.endsWith(routeNames[d.slot])))return '公开情报已排除此地，可改选其他地点'
      const after=Math.max(0,c.cash+pool(ability)+pool(card))
      return (card?'出牌后':'当前')+'还差 '+Math.max(0,c.threshold-after)+' 条线索 · 堵对另加 '+players.length*2+(s.twist==='finder'?'，投中薪资 +2':'')
    }
    if(s.variant==='systems'){
      if(d.slot===undefined)return '先选舱段，才能计算实修'
      const gap=c.threshold/3-c.parts[d.slot]
      if(!gap)return '这个舱已修满，换舱可避免浪费'
      const relay=Number(c.previous!=null&&d.slot!==c.previous)
      if(!card)return moduleNames[d.slot]+'还差 '+gap+' 点'+(relay?' · 接力 +1':'')
      const total=pool(card)+pool(ability)+relay+Number(self.booked===d.slot)
      return moduleNames[d.slot]+'还差 '+Math.max(0,gap-total)+' 点'+(total>gap?' · 溢出 '+(total-gap):' · 实修 +'+total)
    }
    return
  }
  const x=options?.find(o=>o.key===plan.key)
  if(!x)return
  if(s.layout==='pursuit')return b.stage==='run'?(plan.special?'隐藏票种 · ':'')+x.hint+'到'+x.label:'堵截'+x.label+(plan.special?' · 消耗路障，计两票':' · 匿名一票')
  if(s.layout==='voyage'){
    const bank=self.bank+self.loot,drift=b.drift||0
    if(x.key==='port'&&b.relic)return '独返可得遗物 +3，金库增至 '+(bank+b.bounty+drift)+' 金'
    if(x.key==='stash')return '金库增至 '+(self.bank+2)+' 金，船上还剩 '+(self.loot-3)+' 金'
    if(x.key==='sail')return '若沉船会丢 '+self.loot+' 金，金库保留 '+self.bank+' 金'
    const count=players.filter(p=>p.sailing).length
    if(b.drift==null)return count===1?'独自返航后金库 '+(bank+b.bounty)+' 金':'结伴返航后金库 '+bank+' 金，独返 '+(bank+b.bounty)+' 金'
    return count===1?'独返金库 '+(bank+b.bounty+drift)+' 金':'独返 '+(bank+b.bounty+drift)+' 金 · 结伴至少 '+(bank+Math.floor(drift/count))+' 金'
  }
  if(s.layout==='court'){
    const bonus=x.role===b.favor?s.config.favorBonus:0
    const target=players.find(p=>p.seat===x.target)
    if(x.role==='oracle'&&['spy','regent'].every(k=>target.used.includes(k)))return '目标已用过摄政王和刺客，预言无法命中'
    if(x.role==='envoy'&&target.used.includes('envoy'))return '对方已用过使节，本轮无法互选'
    const effect={regent:'独派 +6，撞角 +1',knight:'自得 3 分，保护两人',spy:'最多夺 '+Math.min(3,target?.prestige||0)+' 分',envoy:'互选额外 +4',oracle:'猜中额外 +5',bard:'按出场角色种类得分'}[x.role]
    return (plan.build?'花 3 建'+x.ward+' · ':self.wards?.includes(x.ward)?x.ward+' +2 · ':'')+effect+(plan.influence?' · 暗投 −1':'')+(bonus?(s.social==='bid'?' · 争宠 +':s.twist==='intrigue'?' · 独宠才加 ':' · 另加受宠 ')+bonus+' 分':'')
  }
  if(s.layout==='mine'&&x.target!=null)return x.hint+' · '+x.label
  if(s.layout==='mine')return (x.mask?'铺路':x.key.startsWith('probe')?'探门':x.key.startsWith('blast')?'拆路':'弃换')+'后剩 '+(b.left-1)+' 步'+(x.mask&&b.supplies?' · 首通空门另补 3 步':b.left===1?' · 最后一步':'')
  if(s.layout==='spotlight'){
    if(b.stage==='talk')return '全桌已揭晓，点确认继续'
    if(b.stage!=='vote')return x.key==='pass'?'跳过本题，交给下位主持人':x.rare?'冷门题 · 恰好一票得 2 分':'公开这道题，全桌一起投票'
    return (x.key==='abstain'?'弃权不计票':plan.showVote?'本票将署名公开':'匿名投票')+' · 提交后还等 '+players.filter(p=>p!==self&&!p.locked).length+' 人'
  }
  if(s.layout==='fuse'){
    if(b.stage==='bury')return '从牌顶数第 '+(x.depth+1)+' 张 · 仅你知道'
    if(x.key==='mix')return '重新洗牌，扫描结果失效，立即抽一张'
    if(x.key==='dive')return b.count===2&&self.peek?.[1]?'潜捞将抽到'+self.peek[1]:'跳过牌顶，直接抽底牌'
    if(x.key==='pass')return '不抽牌，剩 '+(self.stars-1)+' 星章，牌顶不变'
    const top=self.peek?.[x.key==='cut'?1:0]
    if(top==='炸弹')return self.armor?'会消耗防爆服，随后藏回炸弹':'会失去 1 生命'+(self.life===1?s.social==='survival'?'，你将出局':'，本局结束':'')
    if(top)return '预计抽到'+top+(x.key==='cut'?' · 消耗换顶':'')
    return x.key==='cut'?'首张移到底部，立即抽第二张':'若抽到炸弹，将消耗'+(self.armor?'防爆服':'1 生命')
  }
}
function reviewDraft(){
  const dock=$('#table .dock')
  if(!dock)return
  const note=draftNote()
  if(!note)return
  const base=state.rules.layout==='dice'?openingBid(state.bid):null
  const dirty=!base||choice.n!==base.n||choice.f!==base.f
  const reset=dirty?button('undoDraft','重选'):''
  dock.insertAdjacentHTML('afterbegin','<div class="draftNote"><span role="status">'+esc(note)+'</span>'+reset+'</div>')
}
function undoDraft(){
  if(locked||state.phase!=='play'||!$('#table .draftNote'))return
  if(state.board)plan={}
  if(state.company)turnDraft={}
  deskRedraw(render)
  const goal=$('#table .papers,#table .tileRow,#table .pickrow,#table .courtPack,#table .questions,#table .amount,#table .laneRow')
  goal?.scrollIntoView({block:'nearest'})
}
