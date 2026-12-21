// The catalogue and pre-game flow use the same rules and seats as the table.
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
      <h3>${esc(s.title)}</h3>
      ${gameFacts(s)}
      <div class="launch">
        <button data-do="open-${s.game}" aria-label="创建房间 · ${esc(s.title)}">${icon('plus')}开桌</button>
        <button data-do="info-${s.game}" aria-label="${esc(s.title)}规则">${icon('book')}规则</button>
      </div>
    </div><span class="genre">${esc(s.genre)}</span></article>`).join('')
  document.querySelectorAll('#library canvas').forEach(paintCity)
  filterShelf()
  if(!state)document.title='凑一桌 · '+(catalog[focus]?.title||'游戏大厅')
}
function filterShelf(){
  const n=Number($('#partySize').value),minutes=Number($('#duration').value)
  let count=0
  for(const el of document.querySelectorAll('#library .poster')){
    const s=catalog[el.dataset.game]
    el.hidden=!!((n&&(n<s.minPlayers||n>s.maxPlayers))||(minutes&&s.minutes>minutes))
    if(!el.hidden)count++
  }
  $('#gameCount').textContent=count+' 款'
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
    <p class="how">${esc(s.intro)}${lessonFor(s)?button('guide-entry','学玩法','learnLink'):''}</p>`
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
    <div class="passTitle">${esc(describe(state.rules).title)}</div>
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
  try{await navigator.share({title:'凑一桌',text:'来凑一桌玩《'+describe(state.rules).title+'》，房间号 '+code,url:url()})}
  catch(e){if(e.name!=='AbortError')toast('未能分享，请复制链接发给朋友')}
}
// Original seat sprites. A player's colour follows their seat into the game.
function face(p){
  const kind=p.bot?(p.name==='猫店长'?0:1):[2,3,1,0,4,5][p.seat]
  const ears=[
    'M2 9V2h3v2h2v2h6V4h2V2h3v7',
    'M5 10V1h3v9m4 0V1h3v9',
    'M3 9V5h2V3h3v5h4V3h3v2h2v4',
    'M3 9V3h2v2h2v3h6V5h2V3h2v6',
    'M2 10V5h2V3h4v7m4 0V3h4v2h2v5',
    'M2 10V5h5v2h6V5h5v5'
  ][kind]
  const color=p.bot?(kind?'#ffe0ee':'#ffb15d'):['#ffc96b','#62ddbf','#ffadbf','#bd9aff','#82cdff','#ffe67a'][p.seat]
  return `<svg class="seatFace" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="${color}" d="${ears}M4 6h12v2h2v2h1v6h-2v2h-3v1H6v-1H3v-2H1v-6h1V8h2z"/>
    <path fill="#fff2cf" d="M7 13h6v1h2v3h-2v1H7v-1H5v-3h2z"/>
    <path fill="#ff7d80" d="M3 13h3v2H3zm11 0h3v2h-3z"/>
    <path fill="#281729" d="M5 10h2v3H5zm8 0h2v3h-2zm-4 3h2v2H9zm-2 2h2v1H7zm4 0h2v1h-2z"/>
  </svg>`
}
function lounge(spec,owner){
  const {players,me,host}=state,n=players.length,bots=players.filter(p=>p.bot).length
  const vacancies=spec.maxPlayers-n,missing=spec.minPlayers-n,offline=players.some(p=>!p.online)
  const ready=missing<=0&&!offline
  const line=offline?'等待掉线桌友重连':missing>0?'还差 '+missing+' 人开局':owner?'可以开局了':'等待房主开局'
  if(modal.open&&$('#inviteHint'))$('#inviteHint').textContent=inviteHint()
  const seats=Array.from({length:spec.maxPlayers},(_,i)=>{
    const p=players.find(x=>x.seat===i)
    if(!p)return `<button class="vacant" data-do="seatInvite" aria-label="邀请好友入座">${icon('plus')}邀请</button>`
    const role=p.bot?'陪玩':p.seat===host?'房主':'桌友'
    return `<div class="seat ${p.seat===me?'self':''} ${p.online?'':'away'}">
      ${face(p)}<div><b>${esc(p.name)}</b><small>${p.seat===me?'我 · ':''}${p.online?role:'已掉线'}</small></div>
      ${!p.online&&owner?button('drop'+p.seat,'移出','plain'):''}</div>`
  })
  const half=Math.ceil(seats.length/2)
  const controls=owner?`<div class="hostTools">
    ${button('switchGame',icon('cards')+'换个游戏','plain')}
    ${bots<2&&vacancies?button('addBot',icon('plus')+(bots?'再加陪玩':'加陪玩'),'plain'):''}
    ${bots?button('removeBot','移除陪玩','plain'):''}
  </div>`:''
  const inviteButton=button('seatInvite',icon('link')+'邀请好友',ready&&owner?'purple':'gold')
  const start=owner&&ready?button('start','开始游戏','gold'):''
  $('#table').innerHTML=deskTitle(spec.genre+' · '+spec.minPlayers+'–'+spec.maxPlayers+' 人 · '+spec.minutes+' 分钟')+
    `<div class="lounge">
      <div class="chairRow">${seats.slice(0,half).join('')}</div>
      <div class="feltBand"><div role="status"><strong>${line}</strong><small>已入座 ${n} / ${spec.maxPlayers} 人</small></div></div>
      <div class="chairRow">${seats.slice(half).join('')}</div>
    </div>${controls}
    <div class="loungeActions">${vacancies?inviteButton:''}${start}
      ${!owner&&!vacancies?button('rules',icon('book')+'查看玩法','purple'):''}</div>
    ${state.recordCount?button('history','本房战绩 · '+state.recordCount,'plain pastLink'):''}
    ${!owner?'<p class="waitHint">房主 '+who(host)+' 开局后会自动进入游戏</p>':''}`
}
