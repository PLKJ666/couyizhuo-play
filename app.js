const roomApi=document.querySelector('meta[name=room-api]')?.content || '/api'
const $=s=>document.querySelector(s)
const paths={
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
let currentRules={version:'1.0.0',minPlayers:2,maxPlayers:6,initialCoins:3,dicePerPlayer:3,loss:1,nextStarter:'loser'}
const rules=()=>{
 const spec=state?.rules||currentRules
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
    request(join?'join':'create',{name,code:e.target.code?.value})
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
      currentRules=d.rules
      $('#capacity').textContent=d.rules.minPlayers+'–'+d.rules.maxPlayers+' 人'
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
  const bot=players.some(p=>p.bot)
  $('#bar').innerHTML='<div>房间号 <strong>'+code+'</strong></div>'+button('invite',icon('link')+'邀请朋友','purple')+button('exit','离开','plain')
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
      (bot||players.length<spec.maxPlayers?button('bot',bot?'请猫店长休息':'+ 添加猫店长陪玩','plain'):''):'<p>等待房主开始游戏…</p>'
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
  $('#table').innerHTML=`<div class="title">今晚谁买单？ · 规则 v${spec.version} ${lobby?'':'· 第 '+round+' 轮'}</div><h2>${message}</h2>
    <div class="seats">${seats}</div><div class="controls">${controls}</div>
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
  if(act.startsWith('remove'))return request('drop',{seat:Number(act.slice(6))})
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


