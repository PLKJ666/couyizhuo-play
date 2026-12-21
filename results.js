// Scoreboards use public room records, including the names at the time of play.
const themes={
  dice:['dice','买单小票'], 'wild-ones':['dice','万能点开盅'],
  plastic:['stamp','季度结账'], 'money-trail':['safe','资金清算'],
  starship:['rocket','救援报告'], 'boss-run':['plane','追薪纪要'],
  besties:['mic','人气揭晓'], 'time-bomb':['bomb','拆弹结算'],
  pirates:['anchor','航海分金'], crown:['regent','王冠归属'], miners:['lantern','矿道揭秘']
}
const signed=n=>(n>0?'+':'')+n
const recordedName=(m,i)=>esc(m.players.find(p=>p.seat===i)?.name||'桌友')
const titleOf=m=>describe(m).title||legacyInfo[m.game]?.title||m.game
function finalLine(m){
  if(m.social==='last')return recordedName(m,m.winners[0])+' 守住最后一盅'
  if(m.chase)return esc(m.reason)
  if(m.intrigue?.won)return recordedName(m,m.intrigue.seat)+' · 叛徒独胜'
  if(m.intrigue&&m.bankrupt)return '叛徒暴露，公司倒闭 · 无人获胜'
  if(m.layout==='dice')return recordedName(m,m.loser)+(m.wild?' 藏不住了':' 今晚买单')
  if(m.layout==='mine')return m.players.find(p=>p.seat===m.winners[0]).spy?'黑心矿工获胜':'勘探队获胜'
  if(m.bankrupt)return esc(m.labels?.loss||'公司倒闭，全桌失业')
  if(m.team)return '全员获救！'
  if(!m.winners.length)return m.club==='mandate'?'公司存活，无人达标':'本局无人得票'
  const subject=m.winners.length>2?m.winners.length+' 位桌友':m.winners.map(i=>recordedName(m,i)).join('、')
  return subject+(m.winners.length>1?' 并列第一':m.layout==='court'?' 加冕':m.layout==='spotlight'?' 人气最高':' 获胜')
}
function personalLine(m){
  const me=state.me
  if(m.social==='last')return m.winners.includes(me)?'我赢到了最后':'我的金币归零'
  if(m.chase||m.intrigue)return (m.chase?m.chase.runner===me?'逃跑者':'追捕队':m.intrigue.seat===me?'叛徒':'员工')+' · '+(m.winners.includes(me)?'获胜':'未获胜')
  if(m.layout==='dice')return m.loser===me?'我的金币归零': '我还剩 '+m.players.find(p=>p.seat===me).coins+' 枚金币'
  if(m.bankrupt)return '全桌未达成目标'
  if(m.team)return '团队胜利 · 功勋仅作纪念'
  if(m.layout==='mine')return '我方'+(m.winners.includes(me)?'胜利':'落败')+' · '+(m.players.find(p=>p.seat===me).spy?'黑心矿工':'勘探队')
  if(m.club==='mandate'&&!m.winners.includes(me))return m.ranking.find(x=>x.seat===me).eligible?'目标达成 · 继续冲冠':'秘密目标未达成，未入围'
  if(!m.winners.length)return '全桌没有有效票'
  const rows=m.ranking,meRow=rows.find(x=>x.seat===me)
  if(m.layout==='fuse'&&meRow.total<0)return '我已出局'
  const place=rows.findIndex(x=>x.total===meRow.total)+1
  return '我'+(rows.filter(x=>x.total===meRow.total&&x.eligible===meRow.eligible).length>1?'并列':'获得')+'第 '+place+' 名'
}
function openingText(m,s){
  const who=i=>recordedName(m,i)
  const correct=s.exact?s.hit:!(s.matched??s.total>=s.n)
  const matching=s.rolls.flatMap(x=>x.dice).filter(f=>f===s.f).length
  const count=s.flew?'破斋 · 含万能点共 '+s.total+' 颗':s.sealed?'已封斋 · 实际 '+s.total+' 颗':m.wild&&m.wild!==s.f?'本点 '+matching+' ＋ 万能 '+(s.total-matching)+' ＝ '+s.total+' 颗':
    '实际 '+s.total+' 颗'+(m.wild?' · 只数本点':'')
  return `<b>${who(s.seat)} 叫 ${s.n} 个 ${s.f} 点</b><div>${count}</div>
    <div>${who(s.caller)} ${s.exact?'猜刚好':s.stake||'质疑'}${s.stake==='追赏成功'?'':correct?'成功':'失败'} · ${who(s.loser)} −${s.lost} 金</div>`
}
function rollSheet(m,s){
  return s.rolls.map(x=>'<div class="rollLine"><span>'+recordedName(m,x.seat)+'</span><div>'+
    x.dice.map(f=>die(f,f===s.f||!s.sealed&&f===m.wild)).join('')+'</div></div>').join('')+
    (s.bids?.length?'<p>最近叫骰 · '+s.bids.map(x=>recordedName(m,x.seat)+(x.reroll?' 重摇':' '+x.n+' 个 '+x.f)).join(' / ')+'</p>':'')
}
function mineMap(b){
  const cells=b.cells.map((mask,i)=>{
    const gate=b.revealed[i]
    return '<span class="'+(gate==='金'?'goldDoor':mask&&!b.connected.includes(i)?'broken':'')+'">'+
      (gate?esc(gate):i===14?'起':mask?shaft(mask):'')+'</span>'
  })
  return '<div class="finalMine" aria-label="矿道终局图">'+cells.join('')+'</div>'
}
function highlight(m){
  const {fund:c,scenes,layout}=m,last=scenes.at(-1)
  if(m.chase)return '<b>逃跑者 · '+recordedName(m,m.chase.runner)+'</b><div>命中 '+m.chase.hits+' / 2 次 · '+scenes.map(x=>esc(m.chase.stops[x.dest])).join(' · ')+'</div>'
  if(m.intrigue){
    const t=m.intrigue
    return '<b>叛徒 · '+recordedName(m,t.seat)+'</b><div>'+t.votes+' 票指认 · '+(t.exposed?'已暴露':'未暴露')+' · 红牌放行 '+t.fraud+' 张</div><small>公司'+(m.bankrupt?'倒闭':'存活')+' · 不公开个人指认</small>'
  }
  if(layout==='dice')return openingText(m,last)
  if(layout==='mine'){
    const door=Object.keys(m.mine.revealed).find(i=>m.mine.revealed[i]==='金')
    return '黄金在 G'+(1+Math.floor(door/7))+' · '+(m.mine.connected.includes(door-1)&&(m.mine.cells[door-1]&2)?'金脉已接通':'矿灯熄灭，未接通')+mineMap(m.mine)
  }
  if(layout==='fuse')return '<b>'+esc(m.reason)+'</b><div>剩 '+m.deck.count+' 张牌 · 其中 '+m.deck.bombs+' 颗炸弹</div><small>存活者按星章与生命之和计分</small>'
  if(layout==='voyage')return `<b>第 ${m.round} 航次 · ${esc(last?.summary||'返航')}</b><div class="lastRoute">${m.route.map(x=>'<span>'+esc(x)+(typeof x==='number'?' 金':'')+'</span>').join('')}</div><small>${m.social==='salvage'?'金库加每件遗物 3 金':'仅计算已入库金币'}</small>`
  if(layout==='court'){
    const best=last?.cast.slice().sort((a,b)=>b.gain-a.gain)[0]
    return best?'末轮最高增益 · '+last.cast.filter(x=>x.gain===best.gain).map(x=>recordedName(m,x.seat)+' '+esc(m.roles[x.role])).join('、')+' '+signed(best.gain)+' 声望':'王冠归属已定'
  }
  if(layout==='spotlight'){
    const q=scenes.slice().sort((a,b)=>b.tally[0].votes-a.tally[0].votes)[0]
    return !q?.tally[0].votes?'没有有效投票，跳过的题目不计分':'<small>单题最高票 · '+q.tally[0].votes+' 票</small><b>'+esc(q.question)+'</b><div>'+q.tally.filter(x=>x.votes===q.tally[0].votes).map(x=>recordedName(m,x.seat)).join('、')+'</div>'
  }
  if(c.parts)return '<div class="bayTotals">'+c.parts.map((x,i)=>'<div>'+glyph(['oxygen','turbine','radar'][i])+moduleNames[i]+'<b>'+x+' / '+c.threshold/3+'</b><progress value="'+x+'" max="'+c.threshold/3+'"></progress></div>').join('')+'</div>'
  if(m.variant==='chase')return '<b>线索 '+c.cash+' / '+c.threshold+'</b>'+(last?'最后一天 · 老板在'+routeNames[last.path]+' · '+(last.hit?'命中':last.picked===null?'平票错过':'扑空'):'')+'<div>线索达标且当日堵截成功才能追上</div>'
  if(m.variant==='bargain')return '<b>公共资金 '+c.cash+' 万</b>签约 '+scenes.filter(x=>x.answer==='accept').length+' 份 · 还价 '+scenes.filter(x=>x.counter).length+' 次 · 拒签 '+scenes.filter(x=>x.answer==='reject').length+' 份'
  return '<b>'+esc(m.labels?.pool||'公司现金')+' '+c.cash+(c.threshold?' / '+c.threshold:'')+'</b>第 '+m.round+' '+esc(m.labels?.round||'季度')+' · 已行动 '+c.turns+' 手'+(m.players.some(x=>x.audit!==undefined)?' · 审计拦下 '+scenes.filter(x=>x.answer==='veto').length+' 次':'')
}
function standings(m){
  const {layout,ranking,scenes}=m
  const rows=ranking||m.players
  const unit={spotlight:m.twist==='spotlight'?'分':'票',court:'声望',fuse:'分',voyage:'金',cards:m.game==='money-trail'?'万':m.labels?.score||'奖金'}[layout]
  const max=Math.max(1,rows[0].total||0)
  return rows.map(row=>{
    const p=m.players.find(x=>x.seat===row.seat),i=p.seat,won=m.winners?.includes(i)
    let points='',note='',visual=''
    if(m.intrigue){points=won?'胜利':'落败';note=(i===m.intrigue.seat?'叛徒':'员工')+' · '+row.total+' 奖金'+(i!==m.intrigue.seat?(row.objective.met?' · 目标达成':' · 目标未达成'):'')}else if(m.chase){points=won?'胜利':'落败';note=i===m.chase.runner?'逃跑者':'追捕队'}else if(layout==='dice'){
      points=p.coins+' 金'
      const last=scenes.at(-1)
      visual='<div class="rolled">'+last.rolls.find(x=>x.seat===i).dice.map(f=>die(f,f===last.f||!last.sealed&&f===m.wild)).join('')+'</div>'
    }else if(layout==='mine'){
      points=won?'胜利':'落败'
      note=p.spy?'黑心矿工':'勘探队'
    }else{
      points=layout==='fuse'&&row.total<0?'出局':row.total+' '+esc(unit)
      if(layout==='cards')note=(row.total-row.bonus-(row.dividend||0)-(row.license||0))+' 基础 · '+(row.dividend?'分红 +3 · ':'')+(m.bankrupt?'无目标奖励':'目标 +'+row.bonus)
      if(p.permit)note+=' · '+p.permit+(row.license?' +4':' 未获牌照奖')
      if(row.eligible===false)note+=' · 未入围'
      if(layout==='fuse')note='★ '+p.stars+' 星章 · ♥ '+p.life+' 生命'
      if(layout==='voyage')note=(p.relics?'遗物 +'+(3*p.relics)+' · ':'')+scenes.map((x,k)=>'第'+x.round+'航 '+signed(bank(x,i)-bank(scenes[k-1],i))).join(' · ')
      if(layout==='court')note=scenes.map(x=>esc(m.roles[x.cast.find(y=>y.seat===i).role])).join(' · ')
      if(layout==='spotlight'&&m.twist==='spotlight')note=p.votes+' 票 · 冷门加分 '+(row.total-p.votes)
      if(layout==='spotlight')visual='<progress max="'+max+'" value="'+row.total+'"></progress>'
    }
    const rank=ranking&&!m.intrigue&&row.eligible!==false&&!m.bankrupt&&!m.team&&m.winners?.length&&row.total>=0?rows.findIndex(x=>x.total===row.total)+1:''
    return `<div class="standing ${i===state.me?'isMe':''} ${won?'won':''}">
      ${face(p)}<div><b>${rank?'<em>'+rank+'</em>':''}${esc(p.name)}${i===state.me?' · 我':''}</b>${visual}${note?'<small>'+note+'</small>':''}</div>
      <strong>${points}</strong></div>`
  }).join('')
}
function bank(scene,seat){return scene?.bank.find(([n])=>n===seat)?.[1]||0}
function sceneList(m){
  const name=i=>recordedName(m,i)
  const parts=m.scenes.map((s,index)=>{
    if(m.chase)return '<details><summary>第 '+s.day+' 天 · '+m.chase.stops[s.from]+' 到 '+m.chase.stops[s.dest]+' · '+(s.hit?'命中':s.picked==null?'平票':'扑空')+'</summary><p>'+(s.hidden?'烟幕 · ':'')+(s.ticket?'快车':'步行')+' · '+s.tally.map((n,i)=>m.chase.stops[i]+n+'票').join('　')+'</p></details>'
    if(m.layout==='dice')return '<details><summary>第 '+s.round+' 轮 · '+name(s.loser)+' −'+s.lost+' 金</summary>'+openingText(m,s)+rollSheet(m,s)+'</details>'
    if(m.layout==='spotlight')return '<details><summary>'+(s.rare?'冷门 · ':'')+esc(s.question)+'</summary>'+s.tally.map(x=>'<div>'+name(x.seat)+' · '+x.votes+' 票'+(s.rare&&x.votes===1?' · 冷门 +1':'')+'</div>').join('')+(s.tally[0].votes?'<p>加映 · '+esc(s.encore)+'</p>':'全桌弃权')+'</details>'
    if(m.layout==='court')return '<details><summary>第 '+s.round+' 轮朝会</summary>'+s.cast.map(x=>'<div>'+name(x.seat)+' · '+esc(m.roles[x.role])+(x.target===null?'':' 对 '+name(x.target))+' '+signed(x.gain)+'　'+x.notes.map(esc).join(' ')+'</div>').join('')+'</details>'
    if(m.layout==='voyage')return '<details><summary>第 '+s.round+' 航 · '+esc(s.summary)+'</summary>'+s.bank.map(([i,x])=>'<div>'+name(i)+' 入库 '+signed(x-bank(m.scenes[index-1],i))+' 金</div>').join('')+'</details>'
    if(s.day)return '<div><b>第 '+s.day+' 天 · '+routeNames[s.path]+' · '+(s.hit?'命中 +'+s.gain+(m.twist==='finder'?' · 投中者薪资 +2':''):s.picked===null?'平票':'扑空')+'</b><br>'+s.tally.map((n,i)=>routeNames[i]+' '+n+' 票').join('　')+'</div>'
    if(s.slot!==undefined)return '<div>第 '+s.round+' 班 · '+name(s.seat)+' · '+moduleNames[s.slot]+' 实修 '+signed(s.gain)+(s.rally?'<br>'+moduleNames[s.rally.slot]+' 抢修 '+s.rally.crew+' 人 · 交班 '+signed(s.rally.delta):'')+'</div>'
    const deal=s.kind==='audit'?(s.answer==='veto'?'审计拦下':'放行'):(s.counter?'还价后':'')+(s.answer==='accept'?'签约 · 分得 '+(7-s.share)+' / '+s.share+' 万'+(s.fresh?' · 首签各 +2':'')+(s.swap?' · 牌照互换':''):'拒签')
    return '<div>第 '+s.round+' 轮 · '+esc(s.card)+'<br>'+name(s.sender)+' 与 '+name(s.receiver)+' · '+deal+'</div>'
  })
  return parts.reverse().join('')
}
function resultTabs(m){
  const titles={dice:'逐轮开盅',spotlight:'逐题票数',court:'历轮朝会',voyage:'航次收入',plastic:'审计记录','money-trail':'合同记录','boss-run':'堵截路线',starship:'维修明细'}
  const panes=[['战况',standings(m)]]
  if(m.scenes.length)panes.push([titles[m.layout]||titles[m.game]||'回顾',sceneList(m)])
  if(m.ranking?.some(x=>x.objective))panes.push(['目标',m.ranking.map(x=>{
    const o=x.objective
    return '<div><b>'+recordedName(m,x.seat)+' · '+esc(o.name)+'</b><br>'+esc(o.text)+'<br><strong>'+
      (o.need?o.amount+' / '+o.need+' · ':'')+(m.intrigue?.seat===x.seat?(m.intrigue.won?'叛徒胜利':'叛徒失败'):o.met?'已达成':'未完成')+(m.bankrupt?' · 无奖励':x.bonus?' · +'+x.bonus:'')+'</strong></div>'
  }).join('')])
  if(m.log.length)panes.push(['记录',m.log.map(x=>'<div>'+esc(x)+'</div>').join('')])
  return '<div class="scoreTabs">'+panes.map(([title],i)=>'<button data-do="pane-'+i+'" aria-pressed="'+!i+'">'+title+'</button>').join('')+'</div>'+
    panes.map(([,body],i)=>'<div class="statPage" '+(i?'hidden':'')+'>'+body+'</div>').join('')
}
function scoreBody(m){
  const [symbol,title]=themes[m.game]||['stamp','本局结算']
  return `<div class="scoreBody">
    <div class="award"><small>${glyph(symbol)} ${title} · 第 ${m.id} 局</small>
      <h2>${finalLine(m)}</h2><span>${personalLine(m)}</span></div>
    <div class="highlight">${highlight(m)}</div>${resultTabs(m)}
  </div>`
}
function scorePane(el,index){
  const body=el.closest('.scoreBody')
  body.querySelectorAll('.statPage').forEach((panel,i)=>panel.hidden=i!==index)
  body.querySelectorAll('.scoreTabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
  body.querySelector('.scoreTabs').scrollIntoView({block:'nearest'})
}
function nextChoices(){
  const {me,host,players,nextVotes={}}=state
  const missing=players.filter(p=>!p.online)
  const votes=players.filter(x=>x.online&&x.seat!==host&&nextVotes[x.seat])
  const summary=votes.map(p=>esc(p.name)+(nextVotes[p.seat]==='again'?' 想续局':' 想换游戏')).join('　')
  const guestButton=(id,text)=>'<button class="purple" data-do="vote-'+id+'" aria-pressed="'+(nextVotes[me]===id)+'">'+(nextVotes[me]===id?'✓ ':'')+text+'</button>'
  const links='<div class="finishLinks">'+button('history','本房战绩 · '+state.recordCount,'plain')+
    (host===me?button('reset','回等待区','plain'):button('chatResult','聊聊这局','plain'))+'</div>'
  const row=me===host?button('switchGame','换个游戏','purple')+button('rematch','再来一局<small>原座直接开局</small>','gold',missing.length>0):
    guestButton('change','想换游戏')+guestButton('again','想再玩')
  const hint=missing.length?'等 '+missing.map(p=>esc(p.name)).join('、')+' 重连，或回等待区调整座位':
    me===host?'':'表态全桌可见 · 由房主开局'
  return links+'<div class="nextHint" aria-live="polite">'+(missing.length?hint:summary||hint)+'</div><div class="nextRow">'+row+'</div>'
}
function paintFinish(){
  const m=state.sheet
  $('#table').innerHTML=deskTitle('本局结束')+'<section class="finishBoard">'+scoreBody(m)+
    '<div class="nextDock">'+nextChoices()+'</div></section>'
}
function showOpening(){
  const {opening:s,players,host,me,rules,bid}=state
  const m={players,wild:rules.flow?.wild}
  const seat=state.result.next??(rules.nextStarter==='winner'?state.result.winner:s.loser)
  $('#table').innerHTML=deskTitle('第 '+s.round+' 轮 · 开盅')+
    '<section class="finishBoard"><div class="highlight">'+openingText(m,s)+'</div>'+
    players.map(p=>'<div class="standing '+(p.seat===me?'isMe':'')+'">'+face(p)+'<div><b>'+esc(p.name)+(p.seat===me?' · 我':'')+'</b><div class="rolled">'+p.dice.map(f=>die(f,f===bid.f||!bid.sealed&&f===m.wild)).join('')+'</div></div><strong>'+p.coins+' 金</strong></div>').join('')+
    (s.bids?.length?dieHistory():'')+
    '<div class="nextDock"><div class="nextHint">下一轮由 '+who(seat)+' 先叫</div>'+
    (host===me?'<div class="nextRow">'+button('cancel','结束本局','purple')+button('next','下一轮','gold')+'</div>':'等待房主继续')+'</div></section>'
}
let archive=[]
async function showRecords(){
  const room=state.code
  show('本房战绩','<div class="recordWait">正在读取战绩…</div>')
  try{
    const response=await fetch(roomApi,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'records',code,token}),signal:AbortSignal.timeout(7000)})
    const data=await response.json()
    if(!modal.open||state?.code!==room||!$('.recordWait'))return
    if(!Array.isArray(data.records))throw Error()
    archive=data.records
    listRecords()
  }catch{
    if(modal.open&&$('.recordWait'))$('.recordWait').innerHTML='暂时无法读取战绩。'+button('retryRecords','重试','purple wide')
  }
}
function listRecords(){
  show('本房战绩','<p>仅显示你参与的对局，房间最多保留最近 12 局。房间关闭后清空。</p>'+
    archive.map((m,i)=>'<button class="archiveLine" data-do="record-'+i+'"><div>'+coverArt(describe(m))+'</div><span><b>第 '+m.id+' 局 · '+esc(titleOf(m))+'</b>'+shelfLabel(m)+'<small>'+finalLine(m)+'</small></span></button>').join(''))
  document.querySelectorAll('.archiveLine canvas').forEach(paintCity)
}
function readRecord(i){
  const m=archive[i]
  if(!m)return
  show(esc(titleOf(m)),'<div class="archiveSheet">'+shelfLabel(m)+button('recordList','全部战绩','plain')+'<small>规则 v'+esc(m.version)+'</small>'+scoreBody(m)+'</div>')
}
function voteNext(choice){
  if(!locked&&state.phase==='end')return request('nextVote',{choice:state.nextVotes?.[state.me]===choice?null:choice})
}
function refreshChoice(){
  const dock=$('.nextDock')
  if(dock&&state.phase==='end')dock.innerHTML=nextChoices()
}
