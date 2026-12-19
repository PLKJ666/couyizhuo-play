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
function show(title,html){
  $('#content').innerHTML='<h2>'+title+'</h2>'+html+'<div id="feedback" role="status" hidden></div>'
  modal.showModal()
  modal.querySelector('input')?.focus()
}
let catalog={},currentRules,listing=''
const legacyInfo={
  dice:{layout:'dice',title:'今晚谁买单',minutes:8,genre:'吹牛骰子',cover:'night',intro:'看好自己的暗骰，猜猜谁在虚张声势。'},
  plastic:{layout:'cards',title:'塑料友情',minutes:15,genre:'心机卡牌',cover:'office',intro:'一起保住公司，偷偷把年终奖装进口袋。'}
}
const describe=s=>s.schema===2?s:{...legacyInfo[s.game],...s}
function pick(spec){
  currentRules=describe(spec)
  document.title='凑一桌 · '+currentRules.title
  document.body.classList.toggle('office',currentRules.cover==='office')
}
function renderHall(games){
  const signature=JSON.stringify(Object.values(games).map(s=>[s.game,s.version]))
  if(signature===listing)return
  listing=signature
  catalog=Object.fromEntries(Object.values(games).map(s=>[s.game,describe(s)]))
  const focus=params.get('game')
  const list=Object.values(catalog).sort((a,b)=>Number(b.game===focus)-Number(a.game===focus))
  $('#library').innerHTML=list.map(s=>`<article class="poster">
    <div class="cover ${s.cover} art-${s.game}">${s.cover==='chase'?'<canvas width="192" height="104" aria-hidden="true"></canvas>':''}
      <b>${esc(s.genre)}</b></div>
    <div class="blurb">
      <h2>${esc(s.title)}</h2>
      <div class="facts">${icon('people')}${s.minPlayers}–${s.maxPlayers} 人 ${icon('clock')}${s.minutes} 分钟</div>
      <p>${esc(s.intro)}</p>
      <div class="launch">${button('open-'+s.game,icon('plus')+'创建房间','gold')}${button('info-'+s.game,'规则','purple')}</div>
    </div></article>`).join('')
  document.querySelectorAll('.cover canvas').forEach(paintCity)
  if(!state)document.title='凑一桌 · '+(catalog[focus]?.title||'游戏大厅')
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
    show('换个游戏','<p>保留房间、座位、聊天和语音。</p>'+Object.values(catalog).filter(s=>s.game!==state.rules.game)
      .map(s=>button('swap-'+s.game,esc(s.title)+'　'+s.minPlayers+'–'+s.maxPlayers+' 人','purple wide')).join(''))
  }catch{toast('读取失败，请重试')}
}
const rules=(spec=state?.rules||currentRules)=>{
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
function entry(join,room=''){
  show(join?'加入房间':esc(currentRules.title)+' · 开桌',`<form id="entry">
  ${join?'<label>房间号<input name="code" placeholder="输入 6 位房间号" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required value="'+esc(room)+'"></label>':''}
  <label>你的昵称<input name="nick" placeholder="给自己取个名字" maxlength="10" autocomplete="off" required value="${esc(localStorage.nick||'')}"></label>
  <button class="gold wide">${join?'加入房间':'创建房间'}</button></form>`)
  if(room) modal.querySelector('[name=nick]').focus()
  $('#entry').onsubmit=e=>{
    e.preventDefault()
    const name=e.target.nick.value.trim()
    if(!name) return toast('请填写昵称')
    localStorage.nick=name
    request(join?'join':'create',{name,code:e.target.code?.value,game:currentRules?.game})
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
  document.body.classList.remove('inside','office','playing')
  delete $('#room').dataset.game
  document.title='凑一桌 · 游戏大厅'
  listing=''
  $('#room').hidden=true;$('#home').hidden=false;modal.close()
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
    state=d;window.talk?.sync(d)
    if(before?.rev!==d.rev || d.token) {
      if(d.options?.length&&!before?.options?.length&&d.turn===null)tone([510,700])
      if(before && d.result && !before.result) tone([580,430,320])
      if(d.phase==='play' && d.turn===d.me && before?.turn!==d.turn) tone([660,880])
      render()
      if(!modal.open&&!$('#chat').contains(document.activeElement)&&before?.phase==='play'&&
        (d.result||d.turn===d.me&&before.turn!==d.turn||d.board?.step!==before.board?.step&&d.options?.length)){
        $('#table .turnCue, #table h2')?.scrollIntoView({block:'nearest'})
      }
    }
    if(JSON.stringify(before?.chat)!==JSON.stringify(d.chat)){
      const el=$('#messages')
      el.innerHTML=d.chat.map(c=>'<div><strong>'+esc(c.name)+'</strong>　'+esc(c.text)+'</div>').join('')||'<p>还没有消息，打个招呼吧</p>'
      el.scrollTop=el.scrollHeight
      if(before?.code===d.code&&d.chat.at(-1)?.name!==d.players.find(p=>p.seat===d.me)?.name&&!$('#chat').contains(document.activeElement))$('#room').classList.add('unread')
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
  drawRoom()
  finishDesk()
}
function drawRoom(){
  document.body.classList.add('inside');$('#home').hidden=true;$('#room').hidden=false
  const {players,host,me,phase,turn,bid,round,result}=state
  const spec=state.rules||currentRules
  const owner=host===me,lobby=phase==='lobby',mine=turn===me
  const bots=players.filter(p=>p.bot).length,office=describe(spec).layout==='cards'
  roomFrame(spec,lobby)
  const switcher=owner&&(lobby||phase==='end')?button('switchGame','换个游戏','purple swap'):''
  if(state.board&&!lobby)return renderAdventure(switcher)
  if(office&&!lobby)return renderOffice(switcher)
  const seats=players.map((p,i)=>`<div class="seat ${p.seat===turn?'active':''}">
    <div class="seatname"><span class="portrait c${p.seat}">${i+1}</span><b>${esc(p.name)}${p.seat===me?'（我）':''}</b></div>
    <small>${!p.online?'已掉线':p.bot?'陪玩':p.seat===host?'房主':lobby?'已入座':'桌友'}</small>
    ${!p.online&&owner?button('drop'+p.seat,'移出','plain'):lobby?'':`<span class="coins">${p.coins}</span>`}
    ${result?'<div class="shown">'+p.dice.map(f=>die(f,f===bid.f||f===spec.flow?.wild)).join('')+'</div>':''}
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
    message=phase==='end'?who(result.loser)+(spec.schema===2?' '+esc(spec.flow.loserText):' 今晚买单！'):who(result.loser)+' 输了本轮，金币 −'+(result.lost??spec.loss)
    controls=result.exact?'<p>'+who(result.caller)+' 猜刚好 '+bid.n+' 个 '+bid.f+'，实际 '+result.total+' 个 · '+(result.hit?'猜中':'没猜中')+'，'+who(result.loser)+' 扣 '+result.lost+' 枚</p>'+ (owner?button(phase==='end'?'reset':'next',phase==='end'?'返回大厅 · 再来一局':'下一轮','gold wide'):'<p>等待房主继续…</p>'):(spec.flow?.wild?'<div class="wildBanner">本轮计入 '+(bid.f===spec.flow.wild?'所有 '+bid.f+' 点':bid.f+' 点与万能 '+spec.flow.wild+' 点')+'</div>':'')+`<p>${who(result.caller)} 质疑了 ${who(bid.seat)} 的「${bid.n} 个 ${bid.f}」<br>全桌有 <strong>${result.total} 个${spec.flow?.wild?'匹配点数':' '+bid.f+' 点'}</strong>，质疑${(result.matched===false||result.matched===undefined&&result.total<bid.n)?'成功':'失败'}</p>`+
      (owner?(phase==='end'?button('reset','返回大厅 · 再来一局','gold wide'):button('next','下一轮','gold wide')):'<p>等待房主继续…</p>')
  }else{
    message=mine?'轮到你了':'等待 '+who(turn)+' 叫骰'
    controls=diceTray(spec,players.find(p=>p.seat===me),bid)
    if(mine){
      choice={n:bid?bid.n+Number(bid.f===6):1,f:bid?bid.f%6+1:1}
      if(spec.variant==='precision')controls+='<div class="officeRow">'+(players.find(p=>p.seat===me).reroll?button('shake','重摇一颗 · 余 1 次','chip'):'<small>重摇已用</small>')+(bid?button('precision','猜刚好 · 命中扣 2','chip'):'')+'</div>'
      controls+='<div id="picker"></div>'
    }
  }
  $('#table').innerHTML=`${deskTitle(lobby?describe(spec).genre:'第 '+round+' 轮')}${turnMessage(message,mine&&!result)}
    <div class="seats">${seats}</div><div class="controls">${controls}${state.trail?dieHistory():''}${switcher}</div>
    ${!lobby&&phase!=='end'&&owner?button('cancel','结束本局','plain cancel'):''}`
  if($('#picker')) picker()
}
function picker(){
  const {bid,players}=state,{n,f}=choice
  const min=bid?bid.n+Number(bid.f===6):1,max=players.length*(state.rules||currentRules).dicePerPlayer
  const must=min>max
  $('#picker').innerHTML=(must?'<p>已叫到最大，请开盅</p>':
    '<div class="amount">'+button('less','−','purple',n<=min)+'<b>'+n+' 个</b>'+button('more','+','purple',n>=max)+dicePreview(f)+'</div>'+
    '<div class="faces">'+[1,2,3,4,5,6].map(k=>button('face'+k,die(k),f===k?'selected':'',bid&&bid.n===n&&k<=bid.f).replace('<button','<button aria-pressed="'+(f===k)+'"')).join('')+'</div>')+
    buttonRack('<div class="moves">'+(bid?button('call','质疑开盅','violet'):'')+(must?'':button('bid',(bid?'加码':'叫骰')+' · '+n+' 个 '+f,'gold'))+'</div>')
}
function confirmAction(act,title,label){
  show(title,'<p>'+label+'</p>'+button(act,'确认','gold wide'))
}
document.addEventListener('click',e=>{
  const act=e.target.closest('[data-do]')?.dataset.do
  if(!act)return
  if(['toChat','backDesk','privateGoal','voiceInfo'].includes(act))return deskTools(act)
  if(act==='precision'||act.startsWith('shake'))return diceAction(act)
  if(act.startsWith('reply-'))return request('reply',{answer:act.slice(6),share:turnDraft.counter})
  if(['broadcast','slot','share','counter'].includes(act.split('-')[0]))return officeClick(act)
  if(act.startsWith('tbl-'))return handleAdventure(act.slice(4))
  if(act==='audio'){sound=!sound;localStorage.sound=sound?'on':'off';audio()}
  tone([480])
  if(act==='audio')return
  if(act.startsWith('open-')){pick(catalog[act.slice(5)]);return entry(false)}
  if(act.startsWith('info-'))return rules(catalog[act.slice(5)])
  if(act==='switchGame')return switchMenu()
  if(act.startsWith('swap-')){modal.close();return request('switchGame',{game:act.slice(5)})}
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
    return deskRedraw(picker)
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
if(code&&!token)entry(true,code)
poll()



let turnDraft={}
function officeClick(act){
  if(locked||state.turn!==state.me||state.phase!=='play')return
  const [op,value]=act.split('-')
  if(op==='broadcast')turnDraft.broadcast=!turnDraft.broadcast
  else if(['slot','share','counter'].includes(op))turnDraft[op]=Number(value)
  else if(op==='card'){
    turnDraft.id=Number(value)
    delete turnDraft.target
  }else if(op==='target')turnDraft.target=Number(value)
  else if(op==='skill')turnDraft.skill=turnDraft.skill===value?undefined:value
  else {
    const {id,target,skill,slot,share=3,broadcast}=turnDraft
    return request('playCard',{id,skill,slot,share,broadcast,...(act==='work'?{mode:'work'}:{target})})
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
    <span class="coins">${p.money}</span> <small>${p.count} 张${p.audit?' · 可审计':''}${p.shield?' · 盾 '+p.shield:''}</small>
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
  const targets=card?.target?'<div class="officeRow partners">选'+esc(labels.group)+' '+players.filter(p=>p!==self).map(p=>button('target-'+p.seat,seatChip(p.seat)+esc(p.name),'chip'+selected(p.seat===turnDraft.target))).join('')+'</div>':''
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
  const goal=button('privateGoal',glyph('eye')+(objective.met?'目标已达成':'秘密目标'),'privateGoal')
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
