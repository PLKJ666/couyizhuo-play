const roomApi=document.querySelector('meta[name=room-api]')?.content || '/api'
const $=s=>document.querySelector(s)
const paths={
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
function show(title,html){
  $('#content').innerHTML='<h2>'+title+'</h2>'+html+'<div id="feedback" role="status" hidden></div>'
  modal.showModal()
  modal.querySelector('input')?.focus()
}
let currentRules={game:'dice',version:'1.0.0',minPlayers:2,maxPlayers:6,initialCoins:3,dicePerPlayer:3,loss:1,nextStarter:'loser'}
const catalog={dice:currentRules,plastic:{game:'plastic',version:'1.0.0',minPlayers:3,maxPlayers:6,rounds:4,handSize:4,rescue:4,cashOut:3,goalBonus:4,rentPerSeat:1,overhead:2}}
function pick(game){
  currentRules=catalog[game]
  const office=game==='plastic'
  document.body.classList.toggle('office',office)
  document.title='凑一桌 · '+(office?'塑料友情':'今晚谁买单？')
  for(const b of document.querySelectorAll('.gameTabs button'))b.setAttribute('aria-pressed',b.dataset.do===game)
  $('h1').innerHTML=office?'塑料<span>友情</span>':'今晚谁<span>买单?</span>'
  $('#capacity').textContent=currentRules.minPlayers+'–'+currentRules.maxPlayers+' 人'
  $('#duration').textContent=office?'约 15 分钟':'约 8 分钟'
  $('#genre').innerHTML=office?icon('cards')+'心机卡牌':icon('dice')+'吹牛骰子'
}
const rules=()=>{
 const spec=state?.rules||currentRules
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
function entry(join,room=''){
  show(join?'加入房间':'创建房间',`<form id="entry">
  ${join?'<label>房间号<input name="code" placeholder="输入 6 位房间号" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required value="'+esc(room)+'"></label>':''}
  <label>你的昵称<input name="nick" placeholder="给自己取个名字" maxlength="10" autocomplete="off" required value="${esc(localStorage.nick||'')}"></label>
  <button class="gold wide">${join?'加入房间':'创建房间'}</button></form>`)
  if(room) modal.querySelector('[name=nick]').focus()
  $('#entry').onsubmit=e=>{
    e.preventDefault()
    const name=e.target.nick.value.trim()
    if(!name) return toast('请填写昵称')
    localStorage.nick=name
    request(join?'join':'create',{name,code:e.target.code?.value,game:currentRules.game})
  }
}
function connection(ok) {
  $('#status').textContent=ok?'服务器在线':'连接中断，正在重试…'
  $('#status').classList.toggle('online',ok)
}
function clearSeat(){
  window.talk?.stop(false)
  delete sessionStorage['seat'+code]
  code='';token=null;state=null
  history.replaceState(null,'',location.pathname)
  document.body.classList.remove('inside')
  $('#room').hidden=true;$('#home').hidden=false;modal.close()
}
async function request(type,args={}) {
  if(locked) return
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
      Object.assign(catalog,d.games||{dice:d.rules})
      pick(currentRules.game)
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
    if(before?.rules.game!==d.rules.game){pick(d.rules.game);modal.close()}
    state=d;window.talk?.sync(d)
    if(before?.rev!==d.rev || d.token) {
      if(before && d.result && !before.result) tone([580,430,320])
      if(d.phase==='play' && d.turn===d.me && before?.turn!==d.turn) tone([660,880])
      render()
    }
    if(JSON.stringify(before?.chat)!==JSON.stringify(d.chat)){
      const el=$('#messages')
      el.innerHTML=d.chat.map(c=>'<div><strong>'+esc(c.name)+'</strong>　'+esc(c.text)+'</div>').join('')||'<p>还没有消息，打个招呼吧</p>'
      el.scrollTop=el.scrollHeight
    }
    if(type==='chat') $('#speak input').value=''
  } catch(err) {
    if(id===serial){connection(false);if(!poll) toast('连接失败，请重试');console.warn(err)}
  } finally {if(!poll)locked=false}
}
function url(){
  const link=new URL(location.href)
  if(state.lan && ['localhost','127.0.0.1','[::1]'].includes(link.hostname))link.hostname=state.lan
  return link.href
}
async function invite(){
  const link=url()
  show('邀请朋友',`<p>房间号　<strong>${code}</strong></p><input aria-label="邀请链接" readonly value="${esc(link)}">
    <p>${/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(new URL(link).hostname)?'请朋友连接同一局域网，再打开链接。':'把链接分享给朋友，输入昵称就能入座。'}</p>`+button('copy','复制链接','gold wide'))
  await copy()
}
async function copy(){
  const input=$('#content input')
  input.select()
  try{await navigator.clipboard.writeText(input.value)}
  catch{if(!document.execCommand('copy'))return toast('请长按或手动复制链接')}
  toast('邀请链接已复制')
}
const patterns=['','5','19','159','1379','13579','134679']
function die(f,hit=false){
  return '<span role="img" aria-label="'+f+' 点" class="die f'+f+(hit?' hit':'')+'">'+Array.from({length:9},(_,i)=>patterns[f].includes(String(i+1))?'<i></i>':'<b></b>').join('')+'</span>'
}
const who=s=>esc(state.players.find(p=>p.seat===s)?.name)
function render(){
  document.body.classList.add('inside');$('#home').hidden=true;$('#room').hidden=false
  const {players,host,me,phase,turn,bid,round,result}=state
  const spec=state.rules||currentRules
  const owner=host===me,lobby=phase==='lobby',mine=turn===me
  const bots=players.filter(p=>p.bot).length,office=spec.game==='plastic'
  $('#bar').innerHTML='<div>房间号 <strong>'+code+'</strong></div>'+button('invite',icon('link')+'邀请朋友','purple')+button('exit','离开','plain')
  const switcher=owner&&(lobby||phase==='end')?button('switchGame','换玩 · '+(office?'今晚谁买单':'塑料友情'),'purple swap'):''
  if(office&&!lobby)return renderOffice(switcher)
  const seats=players.map((p,i)=>`<div class="seat ${p.seat===turn?'active':''}">
    <div class="seatname"><span class="portrait c${p.seat}">${i+1}</span><b>${esc(p.name)}${p.seat===me?'（我）':''}</b></div>
    <small>${!p.online?'已掉线':p.bot?'陪玩':p.seat===host?'房主':lobby?'已入座':'桌友'}</small>
    ${!p.online&&owner?button('drop'+p.seat,'移出','plain'):lobby?'':`<span class="coins">${p.coins}</span>`}
    ${result?'<div class="shown">'+p.dice.map(f=>die(f,f===bid.f)).join('')+'</div>':''}
    </div>`).join('')
  let message='', controls=''
  if(lobby){
    const ready=players.length>=spec.minPlayers&&players.every(p=>p.online)
    message='等待开局 · '+players.length+' / '+spec.maxPlayers+' 人'
    controls=owner?button('start','开始游戏','gold wide',!ready)+
      '<p>'+(ready?'人齐了就开桌吧':players.length<spec.minPlayers?'还差 '+(spec.minPlayers-players.length)+' 人开局':'等待掉线玩家回来')+'</p>'+
      (bots<2&&players.length<spec.maxPlayers?button('addBot',bots?'+ 再加一位陪玩':'+ 添加猫店长陪玩','plain'):'')+
      (bots?button('removeBot','请一位陪玩休息','plain'):''):'<p>等待房主开始游戏…</p>'
  }else if(result){
    message=phase==='end'?'今晚 '+who(result.loser)+' 买单！':who(result.loser)+' 输了本轮，金币 −'+(result.lost??spec.loss)
    controls=`<p>${who(result.caller)} 质疑了 ${who(bid.seat)} 的「${bid.n} 个 ${bid.f}」<br>全桌有 <strong>${result.total} 个 ${bid.f} 点</strong>，质疑${result.total<bid.n?'成功':'失败'}</p>`+
      (owner?(phase==='end'?button('reset','返回大厅 · 再来一局','gold wide'):button('next','下一轮','gold wide')):'<p>等待房主继续…</p>')
  }else{
    message=mine?'轮到你了':'等待 '+who(turn)+' 叫骰'
    controls='<div class="bid">'+(bid?who(bid.seat)+' 叫了 <strong>'+bid.n+' 个</strong> '+die(bid.f):'本轮还没人叫骰')+'</div>'+
      '<div class="hand">我的暗骰 '+players.find(p=>p.seat===me).dice.map(f=>die(f)).join('')+'</div>'
    if(mine){
      choice={n:bid?bid.n+Number(bid.f===6):1,f:bid?bid.f%6+1:1}
      controls+='<div id="picker"></div>'
    }
  }
  $('#table').innerHTML=`<div class="title">${office?"塑料友情":"今晚谁买单？"} · 规则 v${spec.version} ${lobby?'':'· 第 '+round+' 轮'}</div><h2>${message}</h2>
    <div class="seats">${seats}</div><div class="controls">${controls}${switcher}</div>
    ${!lobby&&phase!=='end'&&owner?button('cancel','结束本局','plain cancel'):''}`
  if($('#picker')) picker()
}
function picker(){
  const {bid,players}=state,{n,f}=choice
  const min=bid?bid.n+Number(bid.f===6):1,max=players.length*(state.rules||currentRules).dicePerPlayer
  const must=min>max
  $('#picker').innerHTML=(must?'<p>已叫到最大，只能质疑</p>':
    '<div class="amount">'+button('less','−','purple',n<=min)+'<b>'+n+' 个</b>'+button('more','+','purple',n>=max)+'</div>'+
    '<div class="faces">'+[1,2,3,4,5,6].map(k=>button('face'+k,die(k),f===k?'selected':'',bid&&bid.n===n&&k<=bid.f)).join('')+'</div>')+
    '<div class="moves">'+(bid?button('call','质疑开盅','violet'):'')+(must?'':button('bid',(bid?'加码':'叫骰')+' · '+n+' 个 '+f,'gold'))+'</div>'
}
function confirmAction(act,title,label){
  show(title,'<p>'+label+'</p>'+button(act,'确认','gold wide'))
}
document.addEventListener('click',e=>{
  const act=e.target.closest('[data-do]')?.dataset.do
  if(!act)return
  if(act==='audio'){sound=!sound;localStorage.sound=sound?'on':'off';audio()}
  tone([480])
  if(act==='audio')return
  if(act==='dice'||act==='plastic')return pick(act)
  if(act==='switchGame')return request(act,{game:state.rules.game==='plastic'?'dice':'plastic'})
  if(act.startsWith('card-')||act.startsWith('target-')||act.startsWith('skill-')||act==='playCard'||act==='work')return officeClick(act)
  if(act==='rules')return rules()
  if(act==='close')return modal.close()
  if(act==='create'||act==='join')return entry(act==='join',code)
  if(act==='invite')return invite()
  if(act==='copy')return copy()
  if(act==='exit')return confirmAction('leave','离开房间？','离开会释放座位，正在进行的对局将结束。')
  if(act==='cancel')return confirmAction('reset','结束本局？','本局进度将清空，所有人回到房间大厅。')
  if(act.startsWith('drop'))return confirmAction('remove'+act.slice(4),'移出掉线玩家？','正在进行的对局将结束。')
  if(act==='more'||act==='less'||act.startsWith('face')){
    if(act.startsWith('face'))choice.f=Number(act.slice(4))
    else choice.n+=act==='more'?1:-1
    if(state.bid?.n===choice.n)choice.f=Math.max(choice.f,state.bid.f+1)
    return picker()
  }
  modal.close()
  if(act.startsWith('remove')&&act!=='removeBot')return request('drop',{seat:Number(act.slice(6))})
  request(act,act==='bid'?choice:{})
})
$('#speak').onsubmit=e=>{e.preventDefault();request('chat',{text:$('#speak input').value})}
let pollTimer
function schedulePoll(){
  clearTimeout(pollTimer)
  pollTimer=setTimeout(poll,token?900:8000)
}
async function poll(){
  if(!locked)await request(token?'state':'ping')
  schedulePoll()
}
if(params.get('game')==='plastic')pick('plastic')
if(code&&!token)entry(true,code)
poll()



let turnDraft={}
function officeClick(act){
  if(locked||state.turn!==state.me||state.phase!=='play')return
  const [op,value]=act.split('-')
  if(op==='card'){
    turnDraft.id=Number(value)
    delete turnDraft.target
  }else if(op==='target')turnDraft.target=Number(value)
  else if(op==='skill')turnDraft.skill=turnDraft.skill===value?undefined:value
  else {
    const {id,target,skill}=turnDraft
    return request('playCard',act==='work'?{id,skill,mode:'work'}:{id,target,skill})
  }
  render()
}
const suits={mint:['绿','创收','M2 17h20M4 13l5-5 4 3 7-8M14 3h6v6'],gold:['黄','福利','M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C0 8 7-3 12 9C24 8 17-3 12 9'],blue:['蓝','协作','M3 4h18v13H3zM3 4l9 7 9-7M8 21h8'],rose:['红','心机','M13 2 4 14h7l-1 8 10-13h-8z']}
function renderOffice(switcher){
  const {company:c,players,me,host,turn,round,rules:s,result,rev}=state
  const self=players.find(p=>p.seat===me),mine=turn===me,owner=host===me
  if(turnDraft.rev!==rev||turnDraft.room!==code)turnDraft={rev,room:code}
  const card=self.hand.find(x=>x.id===turnDraft.id)
  const selected=yes=>yes?' chosen':''
  const badges=players.map(p=>`<div class="coworker ${turn===p.seat?'active':''}">
    <b>${esc(p.name)}${p.seat===me?' · 我':''}</b>
    <span class="coins">${p.money}</span> <small>${p.count} 张${p.shield?' · 盾 '+p.shield:''}</small>
    ${p.online?'':owner?button('drop'+p.seat,'移出','plain'):'掉线'}</div>`).join('')
  const objective=self.objective
  const hand=self.hand.map(x=>{
    const [color,category,path]=suits[x.color]
    return button('card-'+x.id,`<small>${color} · ${category}</small>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${path}"/></svg>
      <b>${x.name}</b><span>${x.text}</span>`,'paper suit-'+x.color+selected(x===card),!mine)
  }).join('')
  const targets=card?.target?'<div class="officeRow">选同事 '+players.filter(p=>p!==self).map(p=>button('target-'+p.seat,esc(p.name),'chip'+selected(p.seat===turnDraft.target))).join('')+'</div>':''
  const skills=self.skill?'<div class="officeRow">技能 · 限一次'+
    button('skill-rescue','融资 +'+s.rescue,'chip'+selected(turnDraft.skill==='rescue'))+
    button('skill-cashOut','兑现 +'+s.cashOut,'chip'+selected(turnDraft.skill==='cashOut'))+'</div>':'<small>本局技能已用完</small>'
  const actions=!mine?'':skills+targets+'<div class="moves">'+button('work','弃牌 · 公司 +2','violet',!card)+
    button('playCard',card?'打出 · '+card.name:'请选一张牌','gold',!card||card.target&&turnDraft.target===undefined)+'</div>'
  let content
  if(result){
    content='<h2>'+(result.bankrupt?'公司倒闭，大家一起失业！':result.winners.map(who).join('、')+' 获胜！')+'</h2>'+
      result.ranking.map(row=>`<div class="score"><b>${who(row.seat)}</b><strong>${row.total} 奖金</strong>
      <small>${row.objective.name} · ${row.objective.text} · ${result.bankrupt?'破产无奖励':row.bonus?'达成 +'+row.bonus:'未达成'}</small></div>`).join('')+
      (owner?button('reset','返回大厅 · 再来一局','gold wide')+switcher:'<p>等待房主继续…</p>')
  }else{
    content=`<div class="crew">${badges}</div>
    <div class="goal"><strong>秘密目标 · ${objective.name}</strong>　${objective.text}　${objective.met?'✓ 当前达成':'达成 +'+s.goalBonus}</div>
    <h2>${mine?'轮到你了':'等待 '+who(turn)+' 出牌'}</h2>
    <div class="papers">${hand}</div>${actions}`
  }
  $('#table').innerHTML=`<div class="title">塑料友情 · 第 ${round} / ${s.rounds} 季度 · v${s.version}</div>
    <div class="ledger ${c.cash<=c.rent?'risk':''}">公司现金 <b>${c.cash}</b>　季末开支 −${c.rent}　我的奖金 <b>${self.money}</b></div>
    <div class="ticker">${esc(c.log[0]||'公司现金归零，全员出局。活到最后，奖金最高者胜！')}</div>
    ${content}
    <details><summary>公司动态 · 牌堆 ${state.pile} / 弃牌 ${state.discard}</summary>${c.log.map(x=>'<div>'+esc(x)+'</div>').join('')}</details>
    ${owner&&!result?button('cancel','结束本局','plain cancel'):''}`
}
