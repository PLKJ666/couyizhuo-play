const roomApi=document.querySelector('meta[name=room-api]')?.content || '/api'
const $=s=>document.querySelector(s)
const paths={
  copy:'M8 8h12v13H8zM15 5V3H3v13h2',
  cards:'M9 5h11v16H9zM5 18 2 4l12-2M14.5 10l2.5 3-2.5 3-2.5-3z',
  people:'M8 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M1 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4q6 3 0 7m2 4q5 1 5 6',
  clock:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
  dice:'M5 3h14l2 2v14l-2 2H5l-2-2V5zM8 8h.4M12 12h.4M16 16h.4',
  plus:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5 5 19',
  enter:'M13 3h7v18h-7M2 12h13M9 6l6 6-6 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  sound:'M2 9h4l6-5v16l-6-5H2zM16 9q3 3 0 6M19 5q6 7 0 14',
  mute:'M2 9h4l6-5v16l-6-5H2zM17 10l5 5m0-5-5 5',
  send:'M2 3l20 9-20 9 4-9zM6 12h15',
  link:'M10 14l4-4m-4-2 4-4a4.3 4.3 0 0 1 6 6l-4 4M8 10l-4 4a4.3 4.3 0 0 0 6 6l4-4'
}
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(act,label,cls='',off=false)=>'<button data-do="'+act+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
let sound=localStorage.sound!=='off', ctx
function tone(notes=[520,740]){
  if(!sound || !window.AudioContext) return
  ctx??=new AudioContext()
  notes.forEach((note,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.075
    o.type='triangle';o.frequency.value=note
    g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.16)
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.17)
  })
}
function audio(){
  if($('.deskAudio')){ $('.deskAudio').innerHTML=icon(sound?'sound':'mute');$('.deskAudio').ariaLabel=sound?'关闭音效':'开启音效' }
  $('#audio').innerHTML=icon(sound?'sound':'mute')
  $('#audio').ariaLabel=sound?'关闭音效':'开启音效'
}
audio()
let timer
function toast(s){
  clearTimeout(timer)
  const el=modal.open?$('#feedback'):$('#toast')
  el.textContent=s;el.hidden=false
  timer=setTimeout(()=>el.hidden=true,2800)
}
const modal=$('dialog')
modal.addEventListener('cancel',e=>{
  if($('.manual')&&reading.origin==='entry'){e.preventDefault();guideAction('guide-back')}
})
function show(title,html){
  $('#content').innerHTML='<h2 id="modalTitle" tabindex="-1" autofocus>'+title+'</h2>'+html+'<div id="feedback" role="status" hidden></div>'
  modal.showModal()
  modal.scrollTop=0
  $('#modalTitle').focus({preventScroll:true})
}
let catalog={},currentRules,listing=''
const legacyInfo={
  dice:{layout:'dice',title:'今晚谁买单',minutes:8,genre:'吹牛骰子',cover:'night',intro:'看好自己的暗骰，猜猜谁在虚张声势。'},
  plastic:{layout:'cards',title:'塑料友情',minutes:15,genre:'心机卡牌',cover:'office',intro:'一起保住公司，偷偷把年终奖装进口袋。'}
}
function describe(s){
  const info=s.schema===2?s:{...legacyInfo[s.game],...s}
  const x=shopEntry(s)
  return x?{...info,title:x.name,tableTitle:x.old,genre:x.tag||info.genre}:info
}
function pick(spec){
  currentRules=describe(spec)
  document.title=tabTitle(currentRules)
  document.body.classList.toggle('office',currentRules.cover==='office')
}
async function switchMenu(){
  const rev=state.rev
  show('换个游戏','<p class="loading">读取游戏大厅…</p>')
  try{
    const response=await fetch(roomApi,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"type":"ping"}',signal:AbortSignal.timeout(7000)})
    const data=await response.json()
    if(!modal.open||!$('#content .loading'))return
    if(state?.rev!==rev){modal.close();return toast('座位已更新，请重新选择游戏')}
    renderHall(data.games)
    const n=state.players.length
    const fits=s=>n>=s.minPlayers&&n<=s.maxPlayers
    const games=Object.values(catalog).filter(s=>s.game!==state.rules.game).sort((a,b)=>Number(fits(b))-Number(fits(a)))
    const ticket=s=>button('swap-'+s.game,coverArt(s)+'<span>'+esc(s.title)+shelfLabel(s)+gameFacts(s)+
      (fits(s)?'':'<small>'+(n>s.maxPlayers?'超出 '+(n-s.maxPlayers)+' 人':'还差 '+(s.minPlayers-n)+' 人')+'</small>')+'</span>','swapTicket',n>s.maxPlayers)
    show('同房换游戏','<p class="swapNote">当前 '+n+' 人 · 选择后回等待区。座位、语音、聊天和战绩都保留。</p>'+
      (games.some(fits)?'<h3 class="groupTitle">当前人数可玩</h3>'+games.filter(fits).map(ticket).join(''):'')+
      (games.some(s=>!fits(s))?'<h3 class="groupTitle">需要调整人数</h3>'+games.filter(s=>!fits(s)).map(ticket).join(''):''))
    document.querySelectorAll('.swapTicket canvas').forEach(paintCity)
  }catch{toast('读取失败，请重试')}
}
const legacyRules=(spec=state?.rules||currentRules)=>{
 if(spec.schema===2)return show(esc(spec.title),'<ol>'+spec.help.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p>规则 v'+spec.version+' · '+spec.minPlayers+'～'+spec.maxPlayers+' 人</p>'+button('close','知道了','gold wide'))
 if(spec.game==='plastic')return show('塑料友情',
   '<ol><li><strong>保住公司</strong>　共 '+spec.rounds+' 个季度。每人出一次牌，扣除开支（每人 '+spec.rentPerSeat+' 加固定费用 '+spec.overhead+'）。公司现金一旦归零，全员落败。</li>'+
   '<li><strong>轮流出牌</strong>　从 '+spec.handSize+' 张手牌中选一张，按牌面指定同事，打出后补牌。也能弃掉任意一张换公司 +2，不触发牌面效果。</li>'+
   '<li><strong>两选一</strong>　每局只有一次技能机会。出牌时可先为公司融资 +'+spec.rescue+'，或为自己兑现 +'+spec.cashOut+'。</li>'+
   '<li><strong>秘密目标</strong>　结算达成目标，额外获得 '+spec.goalBonus+' 奖金。公司存活时，奖金合计最高者胜出，可以并列。</li></ol><p>规则 v'+spec.version+' · '+spec.minPlayers+'～'+spec.maxPlayers+' 人 · 奖金仅用于计分</p>'+button('close','知道了','gold wide'))
 show('今晚谁买单？',`
 <ol>
 <li><strong>摇骰</strong>　每人 ${spec.initialCoins} 枚金币，每轮自动摇出 ${spec.dicePerPlayer} 颗暗骰。看好自己的骰子，猜猜全桌的点数。</li>
 <li><strong>叫骰</strong>　比如「2 个 5」表示全桌至少有 2 颗 5 点。所有点数只算本身，1 点也一样。</li>
 <li><strong>加码或质疑</strong>　顺着座位轮流叫。数量增加时点数随意，数量相同则点数要更大。也可以质疑上家，立即开盅。</li>
 <li><strong>开盅</strong>　够数（含刚好）则质疑者扣 ${spec.loss} 枚，否则上家扣 ${spec.loss} 枚。${spec.nextStarter==="winner"?"赢家":"输家"}下轮先叫，最先归零的人今晚买单！</li>
 </ol><p>规则 v${spec.version} · ${spec.minPlayers}～${spec.maxPlayers} 人。金币仅用于游戏计分。房主负责开局和开始下一轮。</p>`+button('close','知道了','gold wide'))
}
const params=new URLSearchParams(location.search)
let code=params.get('room')||'',token=sessionStorage['seat'+code],state,locked=false,serial=0,choice
function connection(ok) {
  $('#status').textContent=ok?'服务器在线':'连接中断，正在重试…'
  $('#status').classList.toggle('online',ok)
}
function clearSeat(){
  window.banter?.reset()
  window.talk?.stop(false)
  archive=[]
  delete sessionStorage['seat'+code]
  code='';token=null;state=null
  history.replaceState(null,'',location.pathname)
  document.body.classList.remove('inside','office','playing')
  delete $('#room').dataset.game
  document.title='凑一桌 · 游戏大厅'
  listing=''
  $('#room').hidden=true;$('#home').hidden=false;modal.close()
  if(Object.keys(catalog).length)renderHall(catalog)
  window.scrollTo(0,0)
  clearTimeout(pollTimer)
  pollTimer=setTimeout(poll,200)
}
async function request(type,args={}) {
  if(locked){if(type!=='state'&&type!=='ping')toast('正在同步，请稍后重试');return}
  const poll=type==='state'||type==='ping'
  if(!poll) locked=true
  const id=++serial
  try {
    const response=await fetch(roomApi,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,code,token,voiceId:window.talk?.id,rev:state?.rev,...args}),signal:AbortSignal.timeout(7000)})
    const d=await response.json()
    if(id!==serial) return
    connection(true)
    if(d.error){
      if(d.expired && token) clearSeat()
      toast(d.error);return
    }
    if(d.left) return clearSeat()
    if(type==='ping'&&d.rules){
      renderHall(d.games)
    }
    if(!d.code)return
    if(d.token) {
      token=d.token;code=d.code
      sessionStorage['seat'+code]=token
      history.replaceState(null,'',location.pathname+'?room='+code)
      modal.close()
      schedulePoll()
    }
    const before=state
    if(before?.rules.game!==d.rules.game){pick(d.rules);modal.close()}
    if(before&&before.phase!==d.phase&&modal.open)modal.close()
    if(before?.phase==='lobby'&&d.phase==='lobby'&&before.players.length<d.players.length)tone([520,780])
    if(d.remaining!=null&&before?.rev!==d.rev)clockEnds=Date.now()+d.remaining
    if(before?.rules.social==='market'&&d.rules.social==='market'&&d.phase==='play'&&before.phase==='play'&&
      before.company.turns===d.company.turns&&!before.offer&&!d.offer&&before.rev===turnDraft.rev)turnDraft.rev=d.rev
    state=d;window.talk?.sync(d)
    if(modal.open&&$('#content .tradeHub')&&before?.rev!==d.rev&&d.phase==='play')tradeHub()
    if(before?.rev!==d.rev || d.token) {
      if(d.options?.length&&!before?.options?.length&&d.turn===null)tone([510,700])
      if(before && d.result && !before.result) tone([580,430,320])
      if(d.phase==='play' && d.turn===d.me && before?.turn!==d.turn) tone([660,880])
      render()
      if(!$('#chat').contains(document.activeElement)&&before?.phase!==d.phase&&(d.result||before?.result))window.scrollTo(0,0)
      if(!modal.open&&!$('#chat').contains(document.activeElement)&&before?.phase==='play'&&!d.result&&
        (d.turn===d.me&&before.turn!==d.turn||d.board?.step!==before.board?.step&&d.options?.length)){
        $('#table .turnCue, #table h2')?.scrollIntoView({block:'nearest'})
      }
    }
    if(d.phase==='end'&&JSON.stringify(before?.nextVotes)!==JSON.stringify(d.nextVotes))refreshChoice()
    window.banter?.sync(before,d)
    return true
  } catch(err) {
    if(id===serial){
      connection(false)
      if(type==='ping'&&!listing)$('#library').innerHTML='<p>游戏列表加载失败</p>'+button('reloadHall','重新加载','purple')
      if(!poll) toast('连接失败，请重试')
      console.warn(err)
    }
  } finally {if(!poll)locked=false}
}
function url(){
  const link=new URL(location.href)
  if(state.lan && ['localhost','127.0.0.1','[::1]'].includes(link.hostname))link.hostname=state.lan
  return link.href
}
const patterns=['','5','19','159','1379','13579','134679']
function die(f,hit=false){
  return '<span role="img" aria-label="'+f+' 点" class="die f'+f+(hit?' hit':'')+'">'+Array.from({length:9},(_,i)=>patterns[f].includes(String(i+1))?'<i></i>':'<b></b>').join('')+'</span>'
}
const who=s=>esc(state.players.find(p=>p.seat===s)?.name)
function render(){
  drawRoom()
  finishDesk()
}
function drawRoom(){
  document.body.classList.add('inside');$('#home').hidden=true;$('#room').hidden=false
  const {players,host,me,phase,turn,bid,round,result}=state
  const spec=state.rules||currentRules
  const owner=host===me,lobby=phase==='lobby',mine=turn===me
  const office=describe(spec).layout==='cards'
  roomFrame(spec,lobby)
  $('#pastGames').hidden=!state.recordCount||lobby||phase==='end'
  if(lobby)return lounge(describe(spec),owner)
  if(phase==='end'&&state.sheet)return paintFinish()
  if(phase==='reveal'&&state.opening)return showOpening()
  const switcher=owner&&phase==='end'?button('switchGame','换个游戏','purple swap'):''
  if(state.board)return renderAdventure(switcher)
  if(office)return renderOffice(switcher)
  const seats=players.map((p,i)=>`<div class="seat ${p.seat===turn?'active':''}">
    <div class="seatname"><span class="portrait c${p.seat}">${i+1}</span><b>${esc(p.name)}${p.seat===me?'（我）':''}</b></div>
    <small>${!p.online?'已掉线':p.bot?'陪玩':p.seat===host?'房主':'桌友'}</small>
    ${!p.online&&owner?button('drop'+p.seat,'移出','plain'):`<span class="coins">${p.champion?'擂主 · ':''}${p.coins}</span>`}
    ${result?'<div class="shown">'+p.dice.map(f=>die(f,f===bid.f||!bid.sealed&&f===spec.flow?.wild)).join('')+'</div>':''}
    </div>`).join('')
  let message='', controls=''
  if(result){
    message=phase==='end'?who(result.loser)+(spec.schema===2?' '+esc(spec.flow.loserText):' 今晚买单！'):who(result.loser)+' 输了本轮，金币 −'+(result.lost??spec.loss)
    controls=result.exact?'<p>'+who(result.caller)+' 猜刚好 '+bid.n+' 个 '+bid.f+'，实际 '+result.total+' 个 · '+(result.hit?'猜中':'没猜中')+'，'+who(result.loser)+' 扣 '+result.lost+' 枚</p>'+ (owner?button(phase==='end'?'reset':'next',phase==='end'?'返回大厅 · 再来一局':'下一轮','gold wide'):'<p>等待房主继续…</p>'):(spec.flow?.wild?'<div class="wildBanner">本轮计入 '+(bid.sealed||bid.f===spec.flow.wild?'所有 '+bid.f+' 点':bid.f+' 点与万能 '+spec.flow.wild+' 点')+'</div>':'')+`<p>${who(result.caller)} 质疑了 ${who(bid.seat)} 的「${bid.n} 个 ${bid.f}」<br>全桌有 <strong>${result.total} 个${spec.flow?.wild?'匹配点数':' '+bid.f+' 点'}</strong>，质疑${(result.matched===false||result.matched===undefined&&result.total<bid.n)?'成功':'失败'}</p>`+
      (owner?(phase==='end'?button('reset','返回大厅 · 再来一局','gold wide'):button('next','下一轮','gold wide')):'<p>等待房主继续…</p>')
  }else{
    message=spec.social==='last'&&!players.find(p=>p.seat===me).coins?'已出局 · 旁观中':mine?'轮到你了':'等待 '+who(turn)+' 叫骰'
    controls=diceTray(spec,players.find(p=>p.seat===me),bid)
    if(mine){
      choice=openingBid(bid)
      if(spec.variant==='precision')controls+='<div class="officeRow">'+(players.find(p=>p.seat===me).reroll?button('shake','重摇一颗 · 余 1 次','chip'):'<small>重摇已用</small>')+(bid?button('precision','猜刚好 · 命中扣 2','chip'):'')+'</div>'
      if(bid&&players.find(p=>p.seat===me).doubleLeft){
        const canDouble=players.every(p=>![me,bid.seat].includes(p.seat)||p.coins>=2)
        controls+=button('askDouble',canDouble?'双倍开盅 · 限一次':'双倍开盅需双方至少 2 金','chip',!canDouble)
      }
      controls+='<div id="picker"></div>'
    }
  }
  $('#table').innerHTML=`${deskTitle('第 '+round+' 轮')}${turnMessage(message,mine&&!result)}
    <div class="seats">${seats}</div><div class="controls">${controls}${state.trail?dieHistory():''}${switcher}</div>
    ${phase!=='end'&&owner?button('cancel','结束本局','plain cancel'):''}`
  if($('#picker')) picker()
}
function openingBid(bid){
  return {n:bid?bid.n+Number(bid.f===6):1,f:bid?bid.f%6+1:1}
}
function picker(){
  const {bid,players}=state,{n,f}=choice
  const min=bid?bid.n+Number(bid.f===6):1,max=state.rules.club==='attrition'?players.reduce((n,p)=>n+p.coins,0):players.length*(state.rules||currentRules).dicePerPlayer
  const must=min>max
  const canFly=state.rules.social==='fly'&&bid?.sealed&&n>=2*bid.n&&f>1
  if(!canFly)delete choice.fly
  $('#picker').innerHTML=(must?'<p>已叫到最大，请开盅</p>':
    '<div class="amount">'+button('less','−','purple',n<=min)+'<b>'+n+' 个</b>'+button('more','+','purple',n>=max)+dicePreview(f)+'</div>'+
    '<div class="faces">'+[1,2,3,4,5,6].map(k=>button('face'+k,die(k),f===k?'selected':'',bid&&bid.n===n&&k<=bid.f).replace('<button','<button aria-pressed="'+(f===k)+'"')).join('')+'</div>')+
    (canFly?button('fly',(choice.fly?'✓ ':'')+'破斋 · 恢复万能点','chip'+(choice.fly?' chosen':'')):'')+
    buttonRack('<div class="moves">'+(bid?button('call','质疑开盅','violet'):'')+(must?'':button('bid',(choice.fly?'破斋':bid?'加码':'叫骰')+' · '+n+' 个 '+f,'gold'))+'</div>')
}
function confirmAction(act,title,label){
  show(title,'<p>'+label+'</p>'+button(act,'确认','gold wide'))
}
document.addEventListener('click',e=>{
  const act=e.target.closest('[data-do]')?.dataset.do
  if(!act)return
  if(['toChat','backDesk','privateGoal','voiceInfo'].includes(act))return deskTools(act)
  if(act.startsWith('runner-'))return request('settings',{runner:Number(act.slice(7))})
  if(act==='timerSwitch')return request('settings',{timed:!state.timed})
  if(act==='tradeHub'||act.startsWith('tradeTo-')||act.startsWith('quote-'))return tradeClick(act)
  if(act==='sabotage'||act.startsWith('suspect-')){
    if(state.turn!==state.me||state.offer||locked)return
    if(act==='sabotage')turnDraft.sabotage=!turnDraft.sabotage
    else turnDraft.suspect=act==='suspect-none'?null:Number(act.slice(8))
    return privateBrief()
  }
  if(act==='fly'){if(locked)return;choice.fly=!choice.fly;deskRedraw(picker);reviewDraft();return updateCoach()}
  if(act==='askDouble')return confirmAction('callDouble','双倍质疑 '+state.bid.n+' 个 '+state.bid.f+'？','叫够了你扣 2 金，没叫够上家扣 2 金。本局只能用一次。')
  if(act==='callDouble'){modal.close();return request('call',{double:true})}
  if(act==='precision'||act.startsWith('shake'))return diceAction(act)
  if(act.startsWith('reply-'))return request('reply',{answer:act.slice(6),share:turnDraft.counter})
  if(['broadcast','slot','share','counter','book','block','swapPermit'].includes(act.split('-')[0]))return officeClick(act)
  if(act.startsWith('tbl-'))return handleAdventure(act.slice(4))
  if(act==='audio'){sound=!sound;localStorage.sound=sound?'on':'off';audio()}
  tone([480])
  if(act==='audio')return
  if(act==='undoDraft')return undoDraft()
  if(act.startsWith('open-')){pick(catalog[act.slice(5)]);return entry(false)}
  if(act.startsWith('bot-'))return botAction(act)
  if(act.startsWith('guide-'))return guideAction(act)
  if(act.startsWith('info-'))return openGuide(catalog[act.slice(5)],'hall')
  if(act.startsWith('preview-')){pick(catalog[act.slice(8)]);return entry(false)}
  if(act==='rematch'){
    if(!locked&&state.phase==='end'&&state.host===state.me){
      const again=e.target.closest('button')
      again.disabled=true
      const label=again.innerHTML
      again.textContent='正在开局…'
      return request('rematch').finally(()=>{again.disabled=false;again.innerHTML=label})
    }
    return
  }
  if(act==='history'||act==='retryRecords'||act==='chatHistory')return showRecords()
  if(act==='recordList')return listRecords()
  if(act.startsWith('record-'))return readRecord(Number(act.slice(7)))
  if(act.startsWith('pane-'))return scorePane(e.target.closest('button'),Number(act.slice(5)))
  if(act==='chatResult')return deskTools('toChat')
  if(act.startsWith('vote-'))return voteNext(act.slice(5))
  if(act==='switchGame')return switchMenu()
  if(act.startsWith('swap-')){modal.close();return request('switchGame',{game:act.slice(5)})}
  if(act.startsWith('card-')||act.startsWith('target-')||act.startsWith('skill-')||act==='playCard'||act==='work')return officeClick(act)
  if(act==='rules')return openGuide(state?.rules||currentRules,'room')
  if(act==='close'&&$('.manual')&&reading.origin==='entry')return guideAction('guide-back')
  if(act==='close'){if(!$('#entry[aria-busy]'))modal.close();return}
  if(act==='create'||act==='join')return entry(act==='join',code)
  if(act==='invite'||act==='seatInvite')return invite()
  if(act==='copy'||act==='copyCode')return copy(act==='copyCode')
  if(act==='sendInvite')return sendInvite()
  if(act==='surprise')return surprise()
  if(act==='reloadHall')return request('ping')
  if(act==='resetFilters'){
    $('#gameQuery').value=''
    $('#partySize').value=$('#duration').value=0
    return filterShelf()
  }
  if(act==='exit')return confirmAction('leave','离开房间？',state.phase==='end'?'将释放座位并返回大厅，离开后不能再读本房战绩。':state.phase==='lobby'?'离开后，这个座位将留给其他朋友。':'离开会释放座位，正在进行的对局将结束。')
  if(act==='cancel'){
    confirmAction('reset','结束本局？','本局进度将清空，所有人回到房间大厅。')
    if(state.board?.step&&state.turn===null){
      const control=$('#content [data-do="reset"]')
      control.dataset.step=state.board.step
      control.dataset.rev=state.rev
    }
    return
  }
  if(act.startsWith('drop'))return confirmAction('remove'+act.slice(4),'移出掉线玩家？',state.phase==='lobby'?'将释放这位桌友的座位。':'正在进行的对局将结束。')
  if(act==='more'||act==='less'||act.startsWith('face')){
    if(act.startsWith('face'))choice.f=Number(act.slice(4))
    else choice.n+=act==='more'?1:-1
    if(state.bid?.n===choice.n)choice.f=Math.max(choice.f,state.bid.f+1)
    deskRedraw(picker)
    reviewDraft()
    return updateCoach()
  }
  modal.close()
  if(act.startsWith('remove')&&act!=='removeBot')return request('drop',{seat:Number(act.slice(6))})
  if(act==='reset'){
    const {step,rev}=e.target.closest('[data-do]').dataset
    if(step)return request(act,{step,rev:Number(rev)})
  }
  request(act,act==='bid'?choice:{})
})
let pollTimer
function schedulePoll(){
  clearTimeout(pollTimer)
  pollTimer=setTimeout(poll,token?900:8000)
}
async function poll(){
  if(!locked)await request(token?'state':'ping')
  schedulePoll()
}
$('#gameQuery').oninput=filterShelf
$('#partySize').onchange=$('#duration').onchange=filterShelf
modal.addEventListener('cancel',e=>{if($('#entry[aria-busy]'))e.preventDefault()})
modal.addEventListener('close',()=>{
  if(!state&&!token&&code){
    code=''
    history.replaceState(null,'',location.pathname)
  }
})
if(code&&!token)entry(true,code)
poll()



let turnDraft={}
function officeClick(act){
  if(locked||state.turn!==state.me||state.phase!=='play')return
  const [op,value]=act.split('-')
  if(op==='book')turnDraft.book=turnDraft.book===Number(value)?undefined:Number(value)
  else if(op==='block'||op==='swapPermit')turnDraft[op]=!turnDraft[op]
  else if(op==='broadcast')turnDraft.broadcast=!turnDraft.broadcast
  else if(['slot','share','counter'].includes(op))turnDraft[op]=Number(value)
  else if(op==='card'){
    turnDraft.id=Number(value)
    delete turnDraft.target;delete turnDraft.swapPermit
  }else if(op==='target'){turnDraft.target=Number(value);delete turnDraft.swapPermit}
  else if(op==='skill')turnDraft.skill=turnDraft.skill===value?undefined:value
  else {
    const {id,target,skill,slot,share=3,broadcast,book,block,swapPermit,suspect,sabotage}=turnDraft
    return request('playCard',{id,skill,slot,share,broadcast,book,block,suspect,sabotage,...(act==='work'?{mode:'work'}:{target,swap:swapPermit})})
  }
  deskRedraw(render,act)
}
const suits={mint:['绿','创收','M2 17h20M4 13l5-5 4 3 7-8M14 3h6v6'],gold:['黄','福利','M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C0 8 7-3 12 9C24 8 17-3 12 9'],blue:['蓝','协作','M3 4h18v13H3zM3 4l9 7 9-7M8 21h8'],rose:['红','心机','M13 2 4 14h7l-1 8 10-13h-8z']}
function renderOffice(switcher){
  const {company:c,players,me,host,turn,round,rules:s,result,rev}=state
  const labels=s.labels||{pool:'公司现金',score:'奖金',round:'季度',loss:'公司倒闭，大家一起失业！',group:'同事'}
  const skillsList=s.skills||[{id:'rescue',name:'融资 +'+s.rescue},{id:'cashOut',name:'兑现 +'+s.cashOut}]
  const self=players.find(p=>p.seat===me),mine=turn===me&&!state.offer&&!result,owner=host===me
  if(turnDraft.rev!==rev||turnDraft.room!==code)turnDraft={rev,room:code}
  const card=self.hand.find(x=>x.id===turnDraft.id)
  const selected=yes=>yes?' chosen':''
  const badges=players.map(p=>`<div class="coworker ${turn===p.seat?'active':''}">
    <b>${seatChip(p.seat)}${esc(p.name)}${p.seat===me?' · 我':''}</b>
    <span class="coins">${p.money}</span> <small>${p.count} 张${p.permit?' · '+p.permit+' 求'+p.need:''}${p.booked!=null?' · 约'+moduleNames[p.booked]:''}${p.raised!=null?' · 注资 '+p.raised:''}${p.audit?' · 可审计':''}${p.shield?' · 盾 '+p.shield:''}</small>
    ${p.online?'':owner?button('drop'+p.seat,'移出','plain'):'掉线'}</div>`).join('')
  const objective=self.objective
  const hand=self.hand.map(x=>{
    const [color,base,path]=suits[x.color]
    const category=({
      systems:{mint:'维修',blue:'协作',rose:'应急',gold:'救援'},
      chase:{mint:'取证',blue:'协作',rose:'争夺',gold:'调度'},
      bargain:{mint:'注资',blue:'合同',rose:'争夺',gold:'风控'}
    })[s.variant]?.[x.color]||base
    return button('card-'+x.id,`<small>${color} · ${category}</small>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${path}"/></svg>
      <b>${esc(x.name)}</b><span>${esc(x.text)}</span>`,'paper suit-'+x.color+selected(x===card),!mine)
  }).join('')
  const targets=card?.target?'<div class="officeRow partners">选'+esc(labels.group)+' '+players.filter(p=>p!==self).map(p=>button('target-'+p.seat,seatChip(p.seat)+esc(p.name)+(card.color==='blue'&&freshPair(me,p.seat)?' · 首签 +2':''),'chip'+selected(p.seat===turnDraft.target))).join('')+'</div>':''
  const skills=self.skill?'<div class="officeRow skillBar">技能 · 限一次'+
    skillsList.map(x=>button('skill-'+x.id,esc(x.name),'chip'+selected(turnDraft.skill===x.id))).join('')+'</div>':'<small>本局技能已用完</small>'
  const mission=!!(c.parts||c.tips),missing=mission&&turnDraft.slot===undefined
  const needTarget=card?.target&&turnDraft.target===undefined
  const prompt=!card?'请选一张牌':missing?(c.parts?'请选择舱段':'请选择堵截点'):needTarget?'选'+labels.group:
    (s.variant==='bargain'&&card.color==='blue'?'提议分成':'打出 · '+card.name)
  const preview=card&&['audit','bargain'].includes(s.variant)?estimate(card,c,s):''
  const actions=!mine?'':targets+officePlan(s,c,self,card)+skills+
    buttonRack(preview+'<div class="moves">'+button('work',s.variant==='systems'?'弃牌抢修':s.variant==='bargain'?'弃牌注资':s.fallback?'弃牌 · '+esc(s.fallback.name):'弃牌 · 公司 +2','violet',!card||missing)+
    button('playCard',esc(prompt),'gold',!card||missing||needTarget)+'</div>')
  const goal=button('privateGoal',glyph('eye')+(s.social==='mole'?'身份与目标':objective.met?'目标已达成':'秘密目标'),'privateGoal')
  let content
  if(result){
    content='<h2>'+(result.bankrupt?esc(labels.loss):result.winners.map(who).join('、')+' 获胜！')+'</h2>'+
      result.ranking.map(row=>`<div class="score"><b>${who(row.seat)}</b><strong>${row.total} ${esc(labels.score)}</strong>
      <small>${esc(row.objective.name)} · ${esc(row.objective.text)} · ${result.bankrupt?'无奖励':row.bonus?'达成 +'+row.bonus:'未达成'}</small></div>`).join('')+
      (owner?button('reset','返回大厅 · 再来一局','gold wide')+switcher:'<p>等待房主继续…</p>')
  }else{
    content=`<div class="crew">${badges}</div>
    <div class="decision">${turnMessage(state.offer?turn===me?'等你回应':'等待 '+who(turn)+' 回应':mine?'轮到你了':'等待 '+who(turn)+' 出牌',turn===me)}${goal}</div>
    ${state.offer?responseDesk(state.offer,turn===me):''}
    ${mission?missionDesk(c,self,mine):''}
    <div class="papers">${hand}</div>${actions}`
  }
  $('#table').innerHTML=`${deskTitle('第 '+round+' / '+s.rounds+' '+labels.round)}
    ${deskMoney(c,s,labels,self)}
    ${state.timed?'<div class="chaseStrip" id="shipClock" role="timer"></div>':''}
    ${s.social==='market'?button('tradeHub','自由交易 · '+(state.quotes.length?state.quotes.length+' 笔议价':'随时可谈'),'chip marketBtn'+(state.quotes.some(q=>q.to===me)?' chosen':'')):''}
    ${s.social==='mole'?'<div class="event">一名隐藏叛徒 · 点「身份与目标」查看和指认</div>':s.club==='mandate'?'<div class="event">个人胜利须完成秘密目标 · 点眼睛查看进度</div>':''}
    ${c.event?'<div class="event">本轮事件 · '+esc(c.event)+'</div>':''}
    <div class="ticker">${esc(c.log.find(x=>x.includes('打出「'))||(s.variant==='systems'?'先选舱段，再选一张牌':s.intro)||'公司现金归零，全员出局。')}</div>
    ${result&&mission?missionDesk(c,self,false):''}
    ${content}
    <details ${$('#table details')?.open?'open':''}><summary>对局动态 · 牌堆 ${state.pile} / 弃牌 ${state.discard}</summary>${c.log.map(x=>'<div>'+esc(x)+'</div>').join('')}</details>
    ${owner&&!result?button('cancel','结束本局','plain cancel'):''}`
}

// A fixed-resolution pixel-art cover, shared by any package choosing the city theme.
function paintCity(canvas){
  const g=canvas.getContext('2d')
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  let seed=717
  const rand=n=>{seed=(seed*16807)%2147483647;return seed%n}
  const sky=['#201645','#2f2066','#443287','#623b99','#8a50aa','#c75d9d','#fe8786']
  sky.forEach((c,i)=>rect(0,i*9,192,9,c))
  for(let i=0;i<55;i++)rect(rand(192),rand(38),rand(2)+1,1,'#ffc9db')
  for(let i=-21;i<=21;i++){
    const dx=Math.floor(Math.sqrt(450-i*i))
    if(i<3||i%4)rect(133-dx,30+i,2*dx,1,i<0?'#ffef99':'#ffb15e')
  }
  for(let j=0;j<2;j++){
    for(let x=-6;x<192;){
      const h=rand(29)+7+Math.floor(Math.abs(x-128)/6),w=rand(11)+6,y=67-h+j*10
      const c=j?'#1a173c':'#4e3479'
      rect(x,y,w,70-y,c);rect(x+3,y-3,w-5,3,c)
      rect(x+4,y-7,1,6,c);rect(x+4,y-7,1,1,'#ff799e')
      rect(x+w-1,y,1,65-y,'#a956b6')
      for(let u=x+2;u<x+w-2;u+=3)for(let v=y+2;v<62;v+=4)if(rand(3))rect(u,v,2,2,['#ffe4a3','#599ddb','#e06abf','#8a53af'][rand(4)])
      x+=w+rand(4)
    }
  }
  rect(0,63,192,42,'#201533')
  rect(0,63,192,2,'#7cedef');rect(0,67,192,1,'#a14fb2')
  for(let i=0;i<50;i++)rect(rand(192),70+rand(34),rand(24),1,['#763884','#3a3373','#4b244d'][rand(3)])
  for(let x=0;x<192;x+=61)rect(x,97,34,2,'#ffb383')
  // Coupe, taillight trails and chrome rims.
  const dark='#120f28',base='#02a7c0',shine='#80fff1'
  rect(32,88,129,5,dark)
  for(const [y,x,w] of [[49,78,34],[51,73,44],[53,69,52],[55,66,59],[57,63,67],[59,59,76],[61,55,85],[63,48,97],[65,36,117],[67,32,130],[70,32,136],[74,30,141],[79,33,137],[84,36,131]]){
    rect(x-2,y,w+4,5,dark);rect(x,y+1,w,4,y<64?shine:base)
  }
  for(let i=0;i<12;i++){
    rect(79-i*2,53+i,15+i*2,1,'#332252')
    rect(97,53+i,16+i*2,1,i%4===0?'#418eae':'#28204d')
    rect(105-i,53+i,3,1,'#ad71be')
  }
  rect(36,67,111,2,shine);rect(36,77,128,6,'#006692');rect(32,74,134,2,'#4bdee8')
  rect(33,68,13,4,'#ff6270');rect(154,72,14,4,'#fffeaa')
  rect(168,73,24,2,'#fff4ab');rect(86,71,7,1,dark)
  for(const x of [60,141]){
    for(let i=-10;i<=10;i++){
      const w=Math.floor(Math.sqrt(111-i*i))
      rect(x-w,82+i,w*2,1,dark)
      if(Math.abs(i)<7){const v=Math.floor(Math.sqrt(48-i*i));rect(x-v,82+i,v*2,1,i<-2?shine:'#7374ae')}
    }
    rect(x-3,79,6,6,dark);rect(x-1,81,2,2,'#ffbf75')
  }
  for(const [x,y,w] of [[0,70,42],[12,73,22],[6,82,23],[23,80,24],[5,87,12]])rect(x,y,w,1,'#ff8d88')
}
