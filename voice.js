'use strict'
window.talk=(()=>{
  const box=document.querySelector('#voice')
  const peers=new Map()
  let mic=null,id=null,muted=false,joining=false,voices=[],lastSync=0,attempt=0
  const send=async (type,fields)=>{
    const res=await fetch(roomApi,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code,token,id,type,...fields}),signal:AbortSignal.timeout(10000)})
    const data=await res.json()
    if(!res.ok||data.error)throw new Error('signal')
    return data
  }
  function paint(){
    const connected=[...peers.values()].filter(x=>x.pc.connectionState==='connected').length
    const failed=[...peers.values()].some(x=>x.failed||x.pc.connectionState==='failed')
    const blocked=[...peers.values()].some(x=>x.blocked)
    const label=joining?'正在加入…':!mic?'语音聊天':failed?'直连失败，请重新加入':voices.length<2?'等待桌友加入':connected<voices.length-1?'语音连接中…':'已连通 '+connected+' 位桌友'
    const names=voices.map(v=>esc(state?.players.find(x=>x.seat===v.seat)?.name||'桌友')+(v.muted?'（静音）':'')).join('、')
    const html='<div class="vrow"><b>'+label+'</b><button id="voiceInfo" data-do="voiceInfo" aria-expanded="'+box.classList.contains('expanded')+'" aria-label="查看语音成员">'+label+'</button>'+
      (mic?'<button id="muteMic" class="purple">'+(muted?'开麦':'静音')+'</button><button id="exitMic" class="plain">退出语音</button>':
        '<button id="joinMic" class="purple" '+(joining?'disabled':'')+'>加入语音</button>')+'</div>'+
      (blocked?'<button id="resumeMic">点此播放桌友声音</button>':'')+
      '<small>'+(names?'语音中 · '+names:'点击加入后开启麦克风，仅与同桌语音成员直连')+'</small>'
    if(box.innerHTML!==html)box.innerHTML=html
  }
  function drop(seat){
    const x=peers.get(seat)
    if(!x)return
    peers.delete(seat)
    x.pc.onconnectionstatechange=x.pc.ontrack=null
    x.pc.close()
    x.audio.srcObject=null
    x.audio.remove()
  }
  function stop(notify=true){
    attempt++
    if(notify&&id)send('voice',{id:null}).catch(()=>{})
    id=null;joining=false;muted=false
    for(const seat of peers.keys())drop(seat)
    mic?.getTracks().forEach(t=>t.stop())
    mic=null
    voices=voices.filter(x=>x.seat!==state?.me)
    paint()
  }
  async function start(){
    if(mic||joining)return
    if(!isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection)
      return toast('请在支持语音的浏览器打开 HTTPS 链接')
    joining=true;paint()
    const n=++attempt
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
      if(n!==attempt){stream.getTracks().forEach(t=>t.stop());return}
      mic=stream
      mic.getAudioTracks()[0].onended=()=>{stop();toast('麦克风已断开')}
      id=crypto.randomUUID()
      const reply=await send('voice',{muted:false})
      if(n!==attempt)return
      joining=false;sync(reply)
    }catch(e){
      if(n!==attempt)return
      stop()
      toast(e.name==='NotAllowedError'?'未获麦克风权限，请在浏览器设置中允许':e.name==='NotFoundError'?'没有找到麦克风':'语音加入失败，请检查网络和麦克风')
    }
  }
  async function play(x){
    try{await x.audio.play();x.blocked=false}catch{x.blocked=true}
    paint()
  }
  function make(v){
    const pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]})
    const x={pc,id:v.id,audio:new Audio(),seat:v.seat,session:id}
    peers.set(v.seat,x)
    x.audio.autoplay=true
    document.body.append(x.audio)
    pc.ontrack=e=>{x.audio.srcObject=e.streams[0]||new MediaStream([e.track]);play(x)}
    pc.onconnectionstatechange=paint
    pc.addTrack(mic.getAudioTracks()[0],mic)
    return x
  }
  async function negotiate(x,msg){
    const pc=x.pc
    if(x.busy||x.failed)return
    x.busy=true
    try{
      if(msg&&!pc.remoteDescription){
        await pc.setRemoteDescription({type:msg.kind,sdp:msg.sdp})
      }
      if(pc.localDescription || (state.me>x.seat&&!pc.remoteDescription))return
      await pc.setLocalDescription()
      if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
        const timeout=setTimeout(resolve,3200)
        pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timeout);resolve()}}
      })
      if(x.session!==id||peers.get(x.seat)!==x)return
      await send('signal',{to:x.seat,target:x.id,kind:pc.localDescription.type,sdp:pc.localDescription.sdp})
    }catch{x.failed=true;paint()}finally{x.busy=false}
  }
  function sync(data){
    if(!state||joining)return
    lastSync=Date.now()
    voices=data.voices||[]
    if(!mic)return paint()
    const others=voices.filter(v=>v.seat!==state.me)
    for(const [seat,x] of peers)if(!others.some(v=>v.seat===seat&&v.id===x.id))drop(seat)
    for(const v of others){
      const x=peers.get(v.seat)||make(v)
      const msg=data.signals?.find(m=>m.from===v.seat&&m.target===id&&m.id===v.id)
      if(!x.pc.localDescription||msg&&!x.pc.remoteDescription)negotiate(x,msg)
    }
    paint()
  }
  box.addEventListener('click',async e=>{
    switch(e.target.id){
      case 'joinMic':return start()
      case 'exitMic':return stop()
      case 'resumeMic':for(const x of peers.values())play(x);return
      case 'muteMic':
        muted=!muted
        mic.getAudioTracks()[0].enabled=!muted
        paint()
        try{await send('voice',{muted})}catch{toast('语音状态同步失败')}
    }
  })
  addEventListener('pagehide',()=>{
    if(id)fetch(roomApi,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'voice',id:null,code,token})}).catch(()=>{})
    stop(false)
  })
  setInterval(()=>{if(mic&&!joining&&Date.now()-lastSync>30000){stop();toast('语音已断开，请重新加入')}},3000)
  return {sync,stop,get id(){return id}}
})()

