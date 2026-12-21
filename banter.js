// Web Speech is independent from peer audio. No microphone is opened by
// joining a game, enabling readout, or joining another person's call.
window.banter=(()=>{
  const get=id=>document.getElementById(id)
  let audible=false,quiet=false,listening=null,utterance=null,watchdog
  let recipient='',room='',game='',ready=false,sending=false
  const synth=window.speechSynthesis
  const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition
  const input=()=>get('speak').elements[0]
  const note=text=>{get('speechNote').textContent=text}
  function hush(){
    if(utterance){
      utterance=null
      synth?.cancel()
    }
  }
  function stopListening(){
    clearTimeout(watchdog)
    if(listening){
      const active=listening
      listening=null
      active.abort()
    }
    get('sayLine').textContent='说一句'
    get('sayLine').classList.remove('recording')
  }
  function reset(){
    stopListening()
    hush()
    ready=audible=quiet=sending=false
    recipient=room=game=''
    input().value=''
    note('')
    get('chatVoice').hidden=true
    get('directSpeech').checked=false
    get('speechConsent').hidden=true
    get('botCaption').hidden=true
    get('messages').replaceChildren()
  }
  function speak(line){
    if(!audible||!line?.bot||quiet||document.hidden||listening)return
    hush()
    const u=new SpeechSynthesisUtterance(line.text)
    u.lang='zh-CN'
    u.rate=line.style==='bold'?1.09:line.style==='steady'?.97:1.02
    u.pitch=line.style==='kind'?1.14:line.style==='bold'?1.05:.94
    const chinese=synth.getVoices().filter(v=>/^zh[-_](CN|Hans)/i.test(v.lang))
    const index=['steady','bold','kind'].indexOf(line.style)
    if(chinese.length)u.voice=chinese[Math.max(0,index)%chinese.length]
    u.onend=()=>{if(utterance===u)utterance=null}
    u.onerror=()=>{
      if(utterance!==u)return
      utterance=null;audible=false;controls()
      note('朗读失败，请检查设备的中文语音，仍可看文字。')
    }
    utterance=u
    try{synth.speak(u)}catch{u.onerror()}
  }
  const bots=()=>state.players.filter(p=>p.bot)
  function controls(){
    const on=!!state?.topics?.length
    get('botTools').hidden=!on
    get('quickTalk').hidden=!on||quiet
    get('chatVoice').hidden=!on
    get('sayLine').hidden=!on||quiet
    get('reviewFirst').hidden=quiet||!ready||!get('directSpeech').checked
    if(!on)return
    get('hearBot').textContent=audible?'停止朗读':'听陪玩'
    get('hearBot').setAttribute('aria-pressed',String(audible))
    get('hideBot').textContent=quiet?'显示陪玩':'收起陪玩'
    get('hideBot').setAttribute('aria-pressed',String(quiet))
    get('hearBot').disabled=quiet
    get('botTo').textContent='@'+(recipient||'陪玩')
    get('botTo').disabled=quiet
    const choices=state.topics.map((x,i)=>'<button type="button" data-line="'+i+'">'+esc(x)+'</button>').join('')
    if(get('quickTalk').innerHTML!==choices)get('quickTalk').innerHTML=choices
    get('lineHint').textContent=quiet?'已在本机收起陪玩消息':recipient?'点短句发给 '+recipient+' · 全桌可见':
      '点短句直接发到桌上 · '+(state.players.length-bots().length>1?'点名才接话':'陪玩会接话')
  }
  function paint(){
    const box=get('messages')
    const lines=state.chat.filter(x=>!x.bot||!quiet)
    const near=box.scrollHeight-box.scrollTop-box.clientHeight<32
    box.innerHTML=lines.map(x=>x.bot?
      '<div class="botLine"><b>'+esc(x.name)+'</b><small>陪玩</small><span>'+esc(x.text)+'</span></div>':
      '<div class="personLine"><strong>'+esc(x.name)+'</strong>　'+esc(x.text)+'</div>').join('')||'<p>还没有消息，打个招呼吧</p>'
    if(near||sending)box.scrollTop=box.scrollHeight
    const last=state.chat.at(-1),caption=get('botCaption')
    caption.hidden=quiet||!last?.bot||last.game!==game||!state.topics?.length||state.phase==='end'
    if(!caption.hidden)caption.innerHTML='<b>'+esc(last.name)+'</b><span>'+esc(last.text)+'</span>'+glyph('chat')
  }
  function sync(before,d){
    const changed=room!==d.code||game!==d.rules.game
    if(changed){
      stopListening();hush()
      if(room!==d.code){recipient='';quiet=false;audible=false}
      if(game&&game!==d.rules.game)input().value=''
      ready=false;get('directSpeech').checked=false;get('speechConsent').hidden=true;game=d.rules.game;room=d.code
      note('')
    }
    if(!d.topics?.length){stopListening();hush();audible=ready=false;get('directSpeech').checked=false;get('speechConsent').hidden=true}
    if(recipient&&!bots().some(x=>x.name===recipient))recipient=''
    const incoming=JSON.stringify(before?.chat)!==JSON.stringify(d.chat)
    if(changed||incoming||d.rev!==before?.rev){
      controls()
      paint()
      const last=d.chat.at(-1)
      if(incoming&&before?.code===d.code&&last?.name!==d.players.find(p=>p.seat===d.me)?.name&&
        !(quiet&&last?.bot)&&!get('chat').contains(document.activeElement))get('room').classList.add('unread')
      if(incoming&&!changed&&last?.bot&&last.game===game&&last.seq>(before?.chat.filter(x=>x.bot).at(-1)?.seq||0))speak(last)
    }
  }
  function directed(line){
    if(!state.topics?.length||quiet||/^[@＠]/.test(line))return line
    return '@'+(recipient||'陪玩')+' '+line
  }
  async function submit(line,forBot=false){
    if(!line.trim())return
    if(listening)stopListening()
    if(sending||locked)return toast('正在同步，请稍后再发')
    const text=forBot?directed(line.trim()):line.trim()
    if([...text].length>80)return toast('包含点名最多 80 字，请缩短一点')
    sending=true
    const old=room
    const ok=await request('chat',{text,quiet})
    if(old!==room)return
    sending=false
    if(ok&&input().value===line)input().value=''
    if(!ok&&!input().value)input().value=line
    if(ok){note('');get('messages').scrollTop=get('messages').scrollHeight}
  }
  function listen(){
    if(listening){stopListening();note('已取消。');return}
    if(!Recognizer||!window.isSecureContext){
      note('此浏览器无法识别语音，可用键盘听写，再点发送。')
      input().focus()
      return
    }
    if(!ready){
      get('speechConsent').hidden=false
      get('speechConsent').scrollIntoView({block:'nearest'})
      return
    }
    if(input().value)return note('输入框里还有文字，先发送或清空吧。')
    hush()
    let rec
    try{
      rec=new Recognizer()
      rec.lang='zh-CN'
      rec.continuous=false
      rec.interimResults=false
      rec.maxAlternatives=1
      rec.onresult=e=>{
        if(listening!==rec||document.hidden)return
        const words=e.results[0][0].transcript.trim()
        stopListening()
        if(!words)return note('没听清，再说一次吧。')
        if(input().value)return note('已保留手动输入，本次听写已取消。')
        input().value=directed(words)
        if(get('directSpeech').checked&&[...input().value].length<=80){
          note('');submit(input().value)
        }else note('识别结果已填入，确认后点发送。')
      }
      rec.onerror=e=>{
        if(listening!==rec)return
        stopListening()
        note(e.error==='not-allowed'?'未获麦克风权限，可改用键盘。':'没有识别成功，请重试或使用键盘听写。')
      }
      rec.onend=()=>{if(listening===rec){stopListening();note('没有识别到内容。')}}
      listening=rec
      rec.start()
      get('sayLine').textContent='取消听写'
      get('sayLine').classList.add('recording')
      note('正在听这一句，点取消可丢弃。')
      watchdog=setTimeout(()=>{if(listening===rec){stopListening();note('已停止听写。')}},14000)
    }catch{stopListening();note('无法开始语音识别，请改用键盘听写。')}
  }
  function setup(){
    get('botCaption').onclick=()=>{
      get('room').classList.remove('unread')
      get('chat').scrollIntoView({block:'end'})
    }
    get('botTo').onclick=()=>{
      const list=['',...bots().map(p=>p.name)]
      recipient=list[(list.indexOf(recipient)+1)%list.length]
      controls()
      note(recipient?'已点名 '+recipient+'，再点可切换。':'已取消点名。')
    }
    get('hideBot').onclick=()=>{
      quiet=!quiet
      if(quiet){get('speechConsent').hidden=true;hush();stopListening();audible=false;recipient=''}
      controls();paint();note('')
    }
    get('hearBot').onclick=()=>{
      if(!synth||!window.SpeechSynthesisUtterance)return note('设备不支持朗读，可直接看文字。')
      audible=!audible
      controls();note('')
      if(!audible)return hush()
      speak([...state.chat].reverse().find(x=>x.bot&&x.game===game)||{bot:true,text:'陪玩朗读已开启。'})
    }
    get('sayLine').onclick=listen
    get('startSpeech').onclick=()=>{get('speechConsent').hidden=true;ready=true;controls();listen()}
    get('reviewFirst').onclick=()=>{get('directSpeech').checked=false;controls();note('已改为先确认再发送。')}
    get('noSpeech').onclick=()=>{get('speechConsent').hidden=true}
    get('quickTalk').onclick=e=>{
      const k=e.target.closest('[data-line]')?.dataset.line
      if(k!==undefined)submit(state.topics[k],true)
    }
    get('speak').onsubmit=e=>{e.preventDefault();submit(input().value,!!recipient)}
    const suspend=()=>{stopListening();hush();note('')}
    addEventListener('pagehide',suspend)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
  }
  setup()
  return {sync,reset}
})()
