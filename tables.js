// Server-generated legal actions are the only moves this client can submit.
let plan={}
function handleAdventure(act){
  if(!state?.board||locked)return
  const {step}=state.board
  if(step!==plan.step)return
  if(act.startsWith('go-')){
    const key=act.slice(3)
    if(state.options.some(x=>x.key===key)){
      plan.justProbed=key.startsWith('probe-')
      tone([410,630])
      const opt=state.options.find(x=>x.key===key)
      return request('choose',{step,key,special:plan.special,influence:plan.influence,showVote:plan.showVote,...(plan.build&&opt.ward?{build:true}:{}),...(plan.brace&&opt.mask?{brace:true}:{})})
    }
    return
  }
  if(act==='confirm'&&plan.key)return handleAdventure('go-'+plan.key)
  if(['build','brace','special','influence','showVote'].includes(act))plan[act]=!plan[act]
  if(act.startsWith('select-')){
    const key=act.slice(7)
    const opt=state.options.find(x=>x.key===key)
    if(!opt)return
    if(opt.mask)plan.mask=opt.mask
    if(plan.key!==key)plan.showVote=false
    plan.key=key
  }
  if(act.startsWith('role-')){
    plan.role=act.slice(5);plan.build=false;plan.influence=false
    const opts=state.options.filter(x=>x.role===plan.role)
    plan.key=opts.length===1?opts[0].key:null
  }
  if(act==='private')plan.secret=!plan.secret
  if(act.startsWith('tile-')){
    plan.tool='lay';plan.slot=Number(act.slice(5));plan.mask=state.players.find(x=>x.seat===state.me).hand[plan.slot]
    plan.key=null
  }
  if(act==='rotate'){
    plan.mask=((plan.mask<<1)&15)|(plan.mask>>3)
    plan.key=null
  }
  if(act==='probe'||act==='blast'||act==='lay'){
    plan.tool=act;plan.key=null
  }
  if(act==='auto'){
    const options=state.options.filter(x=>x.mask)
    const same=options.filter(x=>x.slot===plan.slot)
    const list=same.length?same:options
    const legal=list[(list.findIndex(x=>x.key===plan.key)+1)%list.length]
    if(legal){plan.mask=legal.mask;plan.slot=legal.slot;plan.key=legal.key;plan.tool='lay'}
  }
  tone([490])
  deskRedraw(render,act)
}
function actionCard(x,selected){
  return button('tbl-select-'+x.key,glyph(x.key==='port'?'anchor':'helm')+'<b>'+esc(x.label)+'</b><small>'+esc(x.hint)+'</small>','option'+(selected?' picked':''))
}
function sendChoice(label,off=false){
  return buttonRack(button('tbl-confirm',esc(label),'gold submitTurn',off))
}
function fusePanel(b,me,opts){
  const danger=b.count?Math.round(100*b.bombs/b.count):0
  const active=opts.length>0,bury=b.stage==='bury'
  return `<div class="fuseDesk">
    <div><small>剩余牌堆</small><strong>${b.count} 张</strong><span>其中 ${b.bombs} 颗炸弹</span></div>
    <div class="drawDeck">${glyph("bomb")}</div>
    <div><small>炸弹占比</small><strong>${danger}%</strong><span>上次 · ${esc(b.last||'未抽牌')}</span></div>
  </div>
  <div class="fuseMeter"><progress max="100" value="${danger}"></progress></div>
  ${peekCards(me)}
  ${active?fuseActions(opts,bury):""}`
}
function voyagePanel(b,me,opts){
  const selected=opts.find(x=>x.key===plan.key)
  const route=b.route.map((x,i)=>'<span class="'+(typeof x==='number'?'treasure':'storm')+'">'+
    (typeof x==='number'?(i===0?'启航 ':'宝箱 ')+x:esc(x))+'</span>').join('')
  return `<div class="seaDesk">${seaView(b)}
    <div class="seaStats"><div>船上<strong>${me.loot} 金</strong></div><div>独返悬赏<strong>${b.bounty} 金</strong></div><div>沉船风险<strong>${b.danger}%</strong></div></div>
    <div class="route">${route}</div>${b.relic?'<b>遗物待取 · 独返可得 3 金</b>':''}
    ${b.drift!=null?'<small>漂流箱 '+b.drift+' 金 · 返航者平分零头</small>':''}
    <small>${me.stash?'满 4 金可寄存一次 · ':''}预警 · ${b.risks.map(esc).join(' / ')||'暂时安全'}　同一灾害再现即沉船</small>
  </div>
  ${opts.length?'<div class="pickrow">'+opts.map(x=>actionCard(x,x===selected)).join('')+'</div>'+
    sendChoice(selected?selected.key==='stash'?'确认寄存 · 留船':selected.key==='port'?'确认返航 · 保住 '+me.loot+' 金':'确认留船 · 冒险 '+me.loot+' 金':'请选择航向',!selected):
    state.result?'':'<div class="secretPanel">'+(!me.sailing?'你已返航，金库安全。等待本航次结束。':'你的选择已锁定 · '+(me.mine==='stash'?'寄存并留船':me.mine==='port'?'返航':'继续探险'))+'</div>'}
  ${b.report?'<div class="report">'+(b.summary?'<b>'+esc(b.summary)+'</b><br>':'')+'上次揭晓 · '+b.report.map(x=>who(x.seat)+' '+esc(x.decision)).join('　')+'</div>':''}`
}
const sigils={regent:'♛',knight:'♜',spy:'♞',envoy:'⚜',oracle:'✧',bard:'♫'}
function courtPanel(b,me,opts){
  const roleName=id=>b.roles.find(x=>x[0]===id)?.[1]
  const cards=b.roles.map(([id,name,hint])=>{
    const unavailable=me.used.includes(id)
    return button('tbl-role-'+id,glyph(id)+'<b>'+esc(name)+'</b><small>'+(unavailable?'已出场':esc(hint))+'</small>',
      'option courtCard'+(id===b.favor?' favored':'')+(plan.role===id?' picked':''),unavailable||!opts.length)
  }).join('')
  const targets=opts.filter(x=>x.role===plan.role&&x.target!==null)
  const selected=opts.find(x=>x.key===plan.key)
  const choices=targets.map(x=>button('tbl-select-'+x.key,seatChip(x.target)+who(x.target),'chip'+(selected===x?' chosen':''))).join('')
  const ward=opts.find(o=>o.role===plan.role)?.ward
  const build=ward?me.wards.includes(ward)?'<p class="guide">'+ward+' 已建 · 本轮收入 +2</p>':
    button('tbl-build',(plan.build?'✓ ':'')+'花 3 声望建'+ward,'chip'+(plan.build?' chosen':''),me.prestige<(plan.influence?4:3)):''
  const locked=me.mine?.split('-')
  return `${state.result?'':'<div class="courtDesk">本轮受宠　<b>'+sigils[b.favor]+' '+esc(roleName(b.favor))+'</b>　'+(state.rules.social==='bid'?'独宠或唯一暗投 +':state.rules.twist==='intrigue'?'独宠才加 ':'额外 +')+state.rules.config.favorBonus+' 声望'+(state.rules.twist==='intrigue'?' · 护驾 +2':'')+'</div>'}
    ${opts.length?'<div class="courtPack">'+cards+'</div>'+(choices?'<div class="targets">指定对象 '+choices+'</div>':'')+
       build+(state.rules.social==='bid'&&plan.role===b.favor?button('tbl-influence',(plan.influence?'✓ ':'')+'暗投 1 声望','chip'+(plan.influence?' chosen':''),me.prestige<(plan.build?4:1)):'')+sendChoice(selected?(plan.build?'建'+ward+' · ':'')+'派出'+selected.label+(selected.target===null?'':' · '+state.players.find(p=>p.seat===selected.target).name):targets.length?'请选择对象':'选择一位廷臣',!selected):locked&&!state.result?
       '<div class="secretPanel">已锁定 · '+esc(roleName(locked[0]))+(locked[1]?' → '+who(Number(locked[1])):'')+'</div>':''}
    ${b.report?'<div class="report"><b>第 '+(state.result?state.round:state.round-1)+' 轮揭晓</b>'+
     b.report.map(x=>'<div class="edict"><span>'+who(x.seat)+' · '+esc(roleName(x.role))+(x.target!==null?' → '+who(x.target):'')+' '+x.notes.map(esc).join(' ')+'</span><strong>'+(x.gain>=0?'+':'')+x.gain+'</strong></div>').join('')+'</div>':''}
  `
}
const shaft=(mask)=>'<svg class="shaft" viewBox="0 0 40 40" aria-hidden="true">'+[12,7,2].map((width,i)=>
  '<path stroke="'+['#271a25','#ffbd68','#774339'][i]+'" stroke-width="'+width+'" fill="none" d="'+['M20 21V0','M19 20H40','M20 19V40','M21 20H0'].filter((_,j)=>mask&(1<<j)).join(' ')+'"/>').join('')+'<circle cx="20" cy="20" r="4" fill="#ffe6a8"/></svg>'
function minePanel(b,me,opts){
  const valid=opts.filter(x=>plan.tool==='lay'?x.slot===plan.slot&&x.mask===plan.mask:x.key.startsWith(plan.tool+'-'))
  const selected=opts.find(x=>x.key===plan.key)
  const coords=i=>'ABCDEFG'[i%7]+(Math.floor(i/7)+1)
  const role=me.spy?'黑心矿工 · 阻止通矿':'勘探队 · 接通金门'
  const grid=b.cells.map((v,i)=>{
    const gate=[6,20,34].includes(i)
    const exact=valid.find(x=>x.cell===i)
    const dest=exact||(plan.tool==='lay'&&opts.find(x=>x.cell===i&&x.mask&&x.slot===plan.slot))
    const survey=plan.secret&&me.survey[i]
    const shown=b.revealed[i]||survey
    const mark=gate?esc(shown||'?'):i===14?'起':v?shaft(v)+(b.braces?.includes(i)?'<i class="braceMark">梁</i>':''):dest?.mask?shaft(dest.mask):'·'
    return '<button aria-label="'+coords(i)+(dest?' '+esc(dest.label):'')+'" class="mineCell'+
      (gate?' gate':'')+(b.latest===i?' recent':'')+(v&&!b.connected.includes(i)?' lost':'')+
      (shown==='金'?' rich':'')+(dest?(exact?' legal':' legal angled'):'')+(selected?.cell===i?' marked':'')+'" '+
      (dest?'data-do="tbl-select-'+dest.key+'"':'disabled')+'>'+mark+'</button>'
  }).join('')
  const tiles=me.hand.map((tile,i)=>button('tbl-tile-'+i,shaft(plan.slot===i?plan.mask:tile),
    'tile'+(plan.tool==='lay'&&plan.slot===i&&opts.length?' chosen':''),!opts.length).replace('<button','<button aria-label="第 '+(i+1)+' 块 · '+({5:'直道',3:'弯道',7:'三岔',15:'十字',1:'断头路'})[tile]+'"')).join('')
  const canLay=opts.some(x=>x.mask)
  const hint=plan.tool==='probe'?'选择一扇矿门':plan.tool==='blast'?'选择要拆的矿道':
    opts.some(x=>x.mask&&x.slot===plan.slot)?'点亮格预览 · 蓝格自动旋转':'此牌无落点，换牌或用道具'
  const secret=Object.entries(me.survey).map(([key,value])=>coords(+key)+' · '+esc(value)).join('')
  return `<div class="mineTop"><b>${glyph('lantern')} 矿灯 · 剩 ${b.left} 步</b>${button('tbl-private',plan.secret?'收起身份':'查看身份','chip')}</div>
    ${plan.secret?'<div class="secretPanel">'+role+(secret?'　探测结果 '+secret:'')+'</div>':''}
    <div class="mineGrid">${grid}</div>
    <small>${b.braces?'梁标记代表不可拆':'亮路连通入口'} · ${b.supplies?'首通空门补 3 步':'暗路已断开'} · 内鬼 ${b.spies} 人</small>
    ${opts.length?'<div class="tileRow">'+tiles+button('tbl-rotate','旋转 ↻','chip',plan.tool!=='lay')+button('tbl-auto',selected?.mask?'下一处':'找落点','chip',!canLay)+'</div>'+
      '<div class="targets">'+button('tbl-probe','探门 ×'+me.probe,'chip'+(plan.tool==='probe'?' chosen':''),!opts.some(x=>x.key.startsWith('probe-')))+
      button('tbl-blast','拆路 ×'+me.blast,'chip'+(plan.tool==='blast'?' chosen':''),!opts.some(x=>x.key.startsWith('blast-')))+
      button('tbl-select-skip-'+plan.slot,'弃换所选','chip',plan.tool!=='lay')+'</div>'+
      (state.rules.social==='tools'?'<div class="officeRow tools">'+(me.jammed?'下一手不能铺路，其他行动后恢复':'')+opts.filter(x=>x.target!=null).map(x=>button('tbl-select-'+x.key,esc(x.label),'chip'+(plan.key===x.key?' chosen':''))).join('')+'</div>':'')+
      (b.braces&&me.blast&&selected?.mask?button('tbl-brace',(plan.brace?'✓ ':'')+'用拆路机会加固新路','chip'+(plan.brace?' chosen':'')):'')+
      sendChoice(selected?'确认'+(plan.brace&&selected.mask?'架梁并':'')+selected.label+(selected.cell===undefined?'':' · '+coords(selected.cell)):hint,!selected):state.result?'':'<div class="tileRow">你的手牌 '+tiles+'</div>'}`
}
function renderAdventure(switcher){
  const {board:b,players,phase,me,turn,round,result,host,options:opts,rules:s}=state
  const player=players.find(x=>x.seat===me),mine=!!opts.length,owner=me===host
  const mode=s.layout
  if(plan.step!==b.step){
    const start=opts.find(x=>x.mask)
    plan={step:b.step,slot:start?.slot||0,mask:start?.mask||player.hand?.[0],tool:'lay',secret:mode==='mine'&&player.probe===0&&plan.justProbed===true}
  }
  const locked=players.filter(p=>p.locked).length
  const active=players.filter(p=>p.sailing!==false).length
  const title={pursuit:'第 '+round+' / 5 天',spotlight:'第 '+round+' / '+s.config?.cycles+' 圈',fuse:'第 '+round+' 轮',voyage:'航次 '+round+' / '+s.config.voyages,court:'朝会 '+round+' / '+s.config.councils,mine:'第 '+round+' 轮'}[mode]
  const status=result?esc(result.reason):mode==='pursuit'?(b.stage==='run'?(mine?'秘密选择落点':'等待逃跑者移动'):'暗选堵截点 · '+locked+'/'+(players.length-1)+' 已锁定'):b.stage==='talk'?'揭票 · 自由讨论':turn===null?
    (mine?mode==='spotlight'?'请投票':'请暗选':'等待其他玩家')+' · '+locked+'/'+active+' 已锁定':turn===me?'轮到你了':'轮到 '+who(turn)
  const seats=players.map(p=>{
    const stats={
      pursuit:p.seat===b.runner?'逃跑者':'追捕队',
      spotlight:p.points!=null?p.votes+' 票 · '+p.points+' 分':'人气 '+p.votes,
      fuse:'♥ '+p.life+'　★ '+p.stars+'　盾 '+p.armor,
      voyage:'金库 '+p.bank+(p.relics?' · 遗物 '+p.relics:'')+' · '+(p.sailing?'在船 '+p.loot:'已返航'),
      court:'声望 '+p.prestige+(p.wards?.length?' · '+p.wards.join('、'):' · 已派 '+(p.used?.length||0)),
      mine:p.jammed?'工具被卡':result?(p.spy?'黑心矿工':'勘探队'):'探 '+p.probe+' · 拆 '+p.blast
    }[mode]
    const done=p.locked&&!result
    const past=mode==='court'&&p.used.length?'<div class="past">'+p.used.map(id=>sigils[id]).join(' ')+'</div>':''
    return '<div class="coworker '+(p.seat===turn?'active':'')+'"><b>'+seatChip(p.seat)+esc(p.name)+(me===p.seat?' · 我':'')+(done?' ✓':'')+'</b><small>'+stats+'</small>'+past+
      (!p.online?owner?button('drop'+p.seat,'移出离线玩家','plain'):'已掉线':'')+'</div>'
  }).join('')
  const panel={pursuit:pursuitPanel,spotlight:spotlightPanel,fuse:fusePanel,voyage:voyagePanel,court:courtPanel,mine:minePanel}[mode](b,player,opts)
  const scores=result?.ranking?.map(x=>'<div class="edict"><b>'+who(x.seat)+'</b><strong>'+(x.total<0?'出局':x.total+({spotlight:' 票',court:' 声望',voyage:' 金',fuse:' 分'}[mode]))+'</strong></div>').join('')||''
  const finish=result?'<div class="finalTable"><h2>'+(result.winners.length?result.winners.map(who).join('、')+' 获胜！':'本局无人得票')+'</h2>'+scores+
    (owner?button('reset','返回大厅 · 再来一局','gold wide')+switcher:'<small>等待房主继续</small>')+'</div>':''
  const log=b.log.map(x=>'<div>'+esc(x)+'</div>').join('')
  const wasOpen=$('#table details')?.open
  $('#table').innerHTML=`<section class="adventure ${mode}">
    ${deskTitle(title)}
    ${turnMessage(status,mine)}
    <div class="crew">${seats}</div>
    ${mode==='spotlight'?'':'<div class="ticker">'+esc(b.log[0])+'</div>'}
    ${panel}${finish}
    <details ${wasOpen?'open':''}><summary>对局记录 · ${b.log.length}</summary>${log}</details>
    ${owner&&!result?button('cancel','结束本局','plain cancel'):''}
    </section>`
}

// Original six games. All private values below belong to the current seat.
function spotlightPanel(b,me,opts){
  const voting=b.stage==='vote',last=b.report
  const picked=opts.find(o=>o.key===plan.key)
  const cards=opts.map(o=>button('tbl-select-'+o.key,(o.key.startsWith('vote-')?seatChip(Number(o.key.slice(5))):'')+(o.rare?'冷门 · ':'')+esc(o.label),'chip'+(o===picked?' chosen':''))).join('')
  const action=opts.length?'<div class="questions '+(voting?'ballot':'')+'">'+cards+'</div>'+
    (state.rules.social==='volunteer'&&picked?.key.startsWith('vote-')?button('tbl-showVote',plan.showVote?'✓ 本题署名公开，点击取消':'本票匿名 · 点此自愿亮票','chip'+(plan.showVote?' chosen':'')):'')+
    sendChoice(picked?(voting?'锁定 · ':picked.key==='pass'?'':'公开 · ')+picked.label:voting?'请选择一位朋友':'请挑一个话题',!picked):''
  const previous=last?'<div class="resultsSlip"><small>'+(b.stage==='talk'?'本题揭晓':'上题揭晓')+'</small><b>'+esc(last.question)+'</b>'+
    last.tally.map(x=>'<div class="tally"><span>'+who(x.seat)+'</span><meter min="0" max="'+state.players.length+'" value="'+x.votes+'"></meter><strong>'+x.votes+' 票'+(x.points!=null?' · '+x.points+' 分':'')+'</strong></div>').join('')+
    (last.publicVotes?.length?'<p>自愿亮票 · '+last.publicVotes.map(v=>who(v.seat)+' 投给 '+who(v.to)).join('，')+'</p>':'')+
    (last.tally[0].votes?'<p>加映 · '+esc(last.encore)+'<br>自由参与，随时跳过</p>':'大家都弃权了')+'</div>':''
  if(state.result)return previous
  if(b.stage==='talk')return previous+'<div class="promptDesk"><b>聊聊这题</b><small>可以开麦或发消息，也可以跳过</small></div>'+
    (opts.length?buttonRack(button('tbl-go-next','聊完了，继续','gold submitTurn')):'<p class="guide">等房主继续</p>')
  const locked=me.mine==='abstain'?'你已弃权':me.mine?'你的票投给了 '+who(Number(me.mine.slice(5))):''
  return (voting?'':previous)+'<div class="promptDesk">'+glyph('mic')+'<small>本次主持 · '+who(b.speaker)+'</small><b>'+
    (voting?esc(b.question):opts.length?'挑一道题给全桌':'等主持人揭题')+'</b><small>'+
    (voting?b.rare?'冷门题 · 恰好一票额外 +1 分':'匿名投票 · 每获一票得 1 分':'可以跳过，不用解释')+'</small></div>'+action+
    (locked?'<div class="secretPanel">'+locked+' · 等待揭晓</div>':'')+(voting?previous:'')
}
function dieHistory(){
  if(!state.trail?.length)return ''
  const bids=state.trail.map(x=>'<span>'+who(x.seat)+' '+(x.reroll?'重摇':x.n+' 个 '+x.f)+'</span>')
  const recent='<div class="bidLine">'+bids.slice(-6).join('')+'</div>'
  return recent+(bids.length>6?'<details><summary>更早的叫骰</summary><div class="bidLine">'+bids.slice(0,-6).join('')+'</div></details>':'')
}
function diceAction(act){
  if(act==='precision')return confirmAction('exact','猜刚好 '+state.bid.n+' 个 '+state.bid.f+'？','猜中对方扣 2 枚，猜错自己扣 1 枚。')
  if(act==='shake'){
    const dice=state.players.find(x=>x.seat===state.me).dice
    return show('重摇哪一颗？','<p>整局只有一次，点击后立即重摇。</p><div class="faces">'+dice.map((f,i)=>button('shake-'+i,die(f),'chip')).join('')+'</div>')
  }
  modal.close()
  request('reroll',{index:Number(act.slice(6))})
}
function splitButtons(value,op){
  return '<div class="partsRow">'+[1,2,3,4,5,6].map(n=>button(op+'-'+n,n+' 万','chip'+(n===value?' chosen':''))).join('')+'</div>'
}
function freshPair(a,b){
  const pairs=state.company?.pairs
  return pairs&&b!=null&&!pairs.some(pair=>pair.includes(a)&&pair.includes(b))
}
function responseDesk(q,active){
  const first=freshPair(q.sender,q.receiver)
  const audit=q.kind==='audit'
  const head='<div class="agreement response">'+(audit?glyph('stamp'):contractSplit(q.share))+'<small>'+who(q.sender)+' · '+esc(q.card)+(q.skill?' ＋ '+esc(q.skill):'')+'</small><b>'+
   (audit?'要动用本局唯一的审计吗？':(q.counter?'还价':'合同')+' · '+who(q.sender)+' '+(7-q.share)+' 万，'+who(q.receiver)+' '+q.share+' 万')+'</b>'+(q.swap?'<small>签约同时交换牌照 · '+state.players.find(p=>p.seat===q.sender).permit+' 换 '+state.players.find(p=>p.seat===q.receiver).permit+'</small>':'')+(first?'<small>首次合作 · 签约双方各另得 2 万</small>':'')+'<p>'+esc(q.text)+'</p>'
  const wait='<small>等待 '+who(state.turn)+(audit?' 决定是否审计':' 签字')+'</small>'
  if(!active)return head+wait+'</div>'
  if(audit)return head+'<small>审计将取消红牌效果，你得 1 奖金。附加技能仍生效。</small><div class="moves">'+button('reply-allow','放行','purple')+button('reply-veto','审计拦下','gold')+'</div></div>'
  const n=turnDraft.counter??q.share
  return head+'<small>拒签后改为注资，公共 +3，出牌人 +1。技能仍生效。</small><div class="moves">'+
    button('reply-reject','拒签','purple')+button('reply-accept','签约 · 我得 '+((q.counter?7-q.share:q.share)+(first?2:0))+' 万','gold')+'</div>'+
    (q.counter?'':'<p>只可还价一次 · 我想分到</p>'+contractSplit(n)+splitButtons(n,'counter')+button('reply-counter','还价 · 我得 '+n+' 万','purple wide',n===q.share))+'</div>'
}
const routeNames=['车站','码头','机场']
const moduleNames=['氧气','引擎','舰桥']
function missionDesk(c,self,mine){
  const repair=!!c.parts,labels=repair?moduleNames:routeNames
  const full=c.threshold/3
  const selected=mine?turnDraft.slot:self.route
  const lanes=labels.map((label,i)=>{
    const done=repair&&c.parts[i]===full
    const mark=repair?'<meter min="0" max="'+full+'" value="'+c.parts[i]+'"></meter><small>'+c.parts[i]+' / '+full+(done?' 已修好':c.previous!==undefined&&i!==c.previous?' 接力 +1':'')+'</small>':
      '<small>'+(i===self.tip?'你已排除':selected===i?'你的堵截点':'待排查')+'</small>'
    return button('slot-'+i,glyph((repair?['oxygen','turbine','radar']:['rail','port','plane'])[i])+'<b>'+label+'</b>'+mark,'station'+(!repair&&i===self.tip?' excluded':'')+(selected===i?' chosen':'')+(done?' complete':''),!mine)
  }).join('')
  const z=c.interception
  const recap=z?'<div class="recap">第 '+z.day+' 天 · 老板在'+routeNames[z.path]+' · '+(z.hit?'命中 +'+z.gain:z.picked===null?'平票错过':'扑空')+'<br>'+z.tally.map((n,i)=>routeNames[i]+' '+n+' 票').join('　')+'</div>':''
  const info=repair?c.alert!=null?moduleNames[c.alert]+' 告急 · 已修 '+c.crew+' 人 · 两人 +2，无人 −2':'换舱接力 +1 · 超额维修不保留':state.result?'':(state.rules.twist==='finder'?'全队命中，投对的人薪资 +2<br>':'')+(c.tips.length?c.tips.map(esc).join('　')+'<br>':'')+'仅你可见 · 老板不在'+routeNames[self.tip]
  const block=!repair&&mine&&self.block?button('block',(turnDraft.block?'✓ ':'')+'路障 · 双票','chip'+(turnDraft.block?' chosen':'')):''
  const schedule=mine&&state.rules.club==='schedule'&&state.round<state.rules.rounds?
    '<div class="officeRow">预约下班 +1 '+moduleNames.map((name,i)=>button('book-'+i,name,'chip'+(turnDraft.book===i?' chosen':''))).join('')+'</div>':''
  const broadcast=!repair&&mine?button('broadcast',turnDraft.broadcast?'✓ 随牌公开':'随牌公开','chip'+(turnDraft.broadcast?' chosen':'')):''
  return '<div class="mission '+(repair?'ship':'hunt')+'">'+recap+(state.result&&!repair?'':'<small>'+info+'</small><div class="laneRow">'+lanes+'</div>'+broadcast+block+schedule)+'</div>'
}
function officePlan(s,c,self,card){
  if(s.variant==='bargain'&&card?.color==='blue'){
    const n=turnDraft.share??3
    const other=state.players.find(p=>p.seat===turnDraft.target)
    const swap=self.permit&&other&&other.permit!==self.permit?button('swapPermit',(turnDraft.swapPermit?'✓ ':'')+'附带交换 · '+self.permit+' 换 '+other.permit,'chip'+(turnDraft.swapPermit?' chosen':'')):''
    return '<div class="agreement">我分 '+(7-n)+' 万，给对方 '+n+' 万'+(freshPair(state.me,turnDraft.target)?' · 首签各 +2':'')+contractSplit(n)+splitButtons(n,'share')+swap+'</div>'
  }
  if(s.variant==='systems'||s.variant==='chase'){
    const i=turnDraft.slot
    if(i===undefined)return '<p class="guide">'+(c.parts?'请选择要维修的舱段':'请秘密选择堵截点')+'</p>'
    if(!c.parts)return '<p class="guide">秘密堵截 · '+routeNames[i]+(turnDraft.block?' ×2':'')+'</p>'
    const calc=def=>def?.effects.find(x=>x[0]==='pool')?.[1]||0
    const sum=Number(self.booked===i)+calc(card)+calc(s.skills.find(x=>x.id===turnDraft.skill))+Number(c.previous!==undefined&&c.previous!==i)
    const room=c.threshold/3-c.parts[i]
    return card?'<p class="guide">'+moduleNames[i]+' · 实修 +'+Math.min(room,sum)+(room<sum?' · 溢出 '+(sum-room):'')+'</p>':''
  }
  if(s.variant==='audit'){
    return '<p class="guide">'+(self.audit?'还可审计一次':'审计已用')+' · 季末至少留 1 现金</p>'
  }
  return ''
}

function pursuitPanel(b,me,opts){
  const moving=b.stage==='run',runner=me.seat===b.runner
  const selected=opts.find(x=>x.key===plan.key)
  const last=b.report
  const clue=moving?'等逃跑者选路线':b.clue===0?'烟幕遮住了车票':b.clue===1?'步行 · 前后 1 站':'快车 · 前后 2 站'
  const places=b.stops.map((name,i)=>{
    const opt=opts.find(x=>x.cell===i)
    const point=i===b.origin?'出发地':opt?opt.hint:me.mine==='stop-'+i?'已锁定':''
    return button(opt?'tbl-select-'+opt.key:'mapIdle','<b>'+esc(name)+'</b><small>'+point+'</small>',
      'stop s'+i+(opt&&selected===opt?' chosen':'')+(i===b.origin?' origin':''),!opt)
  }).join('')
  const special=moving?b.smoke:me.barrier
  const extra=opts.length&&special?button('tbl-special',(plan.special?'✓ ':'')+(moving?'烟幕 · 隐藏车票':'路障 · 双票')+' ×1','chip'+(plan.special?' chosen':'')):''
  return '<div class="chaseStrip"><span>'+who(b.runner)+' 逃跑</span><b>命中 '+b.hits+' / 2</b><span>快车 ×'+b.tickets+'</span></div>'+
    '<div class="loopMap"><svg aria-hidden="true" viewBox="0 0 300 220" preserveAspectRatio="none"><path d="M150 32L252 96 218 188H82L48 96Z" fill="none" stroke="#55deca" stroke-width="5" stroke-dasharray="9 4"/></svg>'+
    places+'<div class="chaseClue">'+(moving&&runner?'秘密移动':clue)+'</div></div>'+
    extra+(opts.length?sendChoice(selected?(moving?'前往':'堵截')+selected.label+(plan.special?moving?' · 烟幕':' · 路障':''):moving?'选一个落点':'选择拦截点',!selected):
    '<p class="guide">'+(runner?'已藏好路线，等追捕队投票':me.mine?'已锁票，等待揭晓':'逃跑者正在选路线')+'</p>')+
    (last?'<div class="report">第 '+last.day+' 天 · '+b.stops[last.from]+' 到 '+b.stops[last.dest]+'　'+(last.hit?'命中':last.picked==null?'平票':'扑空')+'</div>':'')
}
function socialSetting(s,owner){
  if(s.social==='pursuit')return '<div class="socialSetting"><strong>逃跑者 · '+who(state.runner)+'</strong><small>其余人组成追捕队</small>'+
    (owner?'<div class="officeRow">'+state.players.map(p=>button('runner-'+p.seat,esc(p.name),'chip'+(p.seat===state.runner?' chosen':''))).join('')+'</div>':'')+'</div>'
  if(s.social==='timer')return '<div class="socialSetting">'+(owner?button('timerSwitch',state.timed?'✓ 限时 30 秒 · 点击关闭':'开启每手 30 秒','chip'+(state.timed?' chosen':'')):state.timed?'每手限时 30 秒':'不限时')+
    '<small>超时自动弃第一张牌，抢修缺口最大的舱</small></div>'
  return ''
}
function privateBrief(){
  const me=state.players.find(p=>p.seat===state.me),o=me.objective
  const editable=state.turn===state.me&&!state.offer
  const suspect=turnDraft.suspect===undefined?me.suspect:turnDraft.suspect
  const choices=state.players.filter(p=>p!==me).map(p=>button('suspect-'+p.seat,esc(p.name),'chip'+(suspect===p.seat?' chosen':''),!editable)).join('')
  show('身份与目标 · 仅你可见','<div class="privateBrief"><h3>'+(me.mole?'叛徒':'员工 · '+esc(o.name))+'</h3><p>'+esc(o.text)+'</p><p>'+(me.mole?'已放行红牌 ':'进度 ')+o.amount+' / '+o.need+'</p>'+
    (me.mole?me.canSabotage?button('sabotage',(turnDraft.sabotage?'✓ ':'')+'季末秘密破坏 −'+(state.players.length+2),'chip'+(turnDraft.sabotage?' chosen':''),!editable):'<p>第二季起全局可破坏一次</p>':'')+
    '<h3>匿名指认</h3><p>按最后一次指认计票。全桌超过半数指对才能揭穿叛徒。</p><div class="officeRow">'+choices+button('suspect-none','弃权','chip'+(suspect==null?' chosen':''),!editable)+'</div>'+
    '<p>'+(editable?'选择会随出牌或弃牌一起提交。':'轮到你出牌时可修改。')+'</p>'+button('close','收起','gold wide')+'</div>')
}
function roundClock(){
  const el=document.querySelector('#shipClock')
  if(!el||!state?.timed)return
  const sec=Math.max(0,Math.ceil((clockEnds-Date.now())/1000))
  el.textContent='剩 '+sec+' 秒 · 超时自动抢修'
  el.classList.toggle('urgent',sec<=10)
  if(sec<=10&&sec>0&&state.turn===state.me&&clockWarn!==clockEnds){clockWarn=clockEnds;tone([800,480])}
}
let clockEnds=0,clockWarn
setInterval(roundClock,300)
function tradeHub(){
  const me=state.me
  const cards=state.players.filter(x=>x.seat!==me).map(p=>{
    const q=state.quotes.find(x=>x.to===p.seat||x.from===p.seat)
    const dir=q?.from===me?1:-1
    const action=(op,txt,cls='chip')=>button('quote-'+op+'-'+q.id,txt,cls)
    return '<div class="tradeItem"><b>'+who(p.seat)+'</b> · '+p.money+' 万 · '+p.shield+' 盾 · '+p.permit+' 求'+p.need+
      (q?'<p>'+tradeText(q.cash*dir,q.guard*dir,q.swap,p)+'</p><div class="officeRow">'+
        (dir===1?action('withdraw','撤回报价'):action('accept','成交','gold')+action('counter','还价')+action('reject','拒绝'))+'</div>':
       button('tradeTo-'+p.seat,'向他报价','chip'))+'</div>'
  }).join('')
  show('自由交易','<div class="tradeHub"><p>双方私下议价，不占出牌回合。成交记录公开。跨轮或资产不足时，报价失效。</p>'+cards+'</div>')
}
function tradeText(cash,guard,swap,other){
  return [cash?(cash>0?'我付':'我收')+Math.abs(cash)+' 万':'',guard?(guard>0?'我给':'我收')+Math.abs(guard)+' 盾':'',swap?'互换牌照，我得到'+other.permit:''].filter(Boolean).join(' · ')
}
function tradeForm(seat,q){
  const p=state.players.find(x=>x.seat===seat),me=state.players.find(x=>x.seat===state.me)
  const field=(label,key,amount,limit,initial)=>'<label>'+label+'<select name="'+key+'">'+Array.from({length:limit+amount+1},(_,i)=>{
    const n=i-limit
    return '<option value="'+n+'" '+(n===initial?'selected':'')+'>'+(n===0?'不转移':(n>0?'我付 ':'我收 ')+Math.abs(n))+'</option>'
  }).join('')+'</select></label>'
  const maySwap=me.permit!==p.permit
  show(q?'调整报价':'发起交易','<form id="tradeForm"><b>与 '+who(seat)+' 谈条件</b><p>我有 '+me.money+' 万、'+me.shield+' 盾，持有'+me.permit+'，需要'+me.need+'</p>'+
    field('现金（万）','cash',me.money,p.money,q?-q.cash:0)+field('护盾','guard',me.shield,p.shield,q?-q.guard:0)+
    (maySwap?'<label class="swapBox"><input type="checkbox" name="swap" '+(q?.swap?'checked':'')+'>用'+me.permit+'换'+p.permit+'</label>':'')+
    '<output></output><button class="gold wide">发送'+(q?'还价':'报价')+'</button></form>'+button('tradeHub','返回交易','plain'))
  const form=$('#tradeForm')
  const read=()=>({cash:Number(form.elements.cash.value),guard:Number(form.elements.guard.value),swap:!!form.elements.swap?.checked})
  form.onchange=()=>{
    const {cash,guard,swap}=read()
    const summary=tradeText(cash,guard,swap,p)
    form.querySelector('output').textContent=summary||'请选择交易内容'
    form.querySelector('button').disabled=!summary
  }
  form.onchange()
  form.onsubmit=async e=>{
    e.preventDefault()
    if(state.round!==Number(form.dataset.day)||state.players.find(x=>x.seat===seat)?.permit!==p.permit||state.players.find(x=>x.seat===state.me)?.permit!==me.permit){tradeHub();toast('资产或轮次已变化，请重新确认');return}
    await tradePost({op:q?'counter':'offer',id:q?.id,to:seat,...read()})
  }
  form.dataset.day=String(state.round)
}
async function tradePost(body){
  if(await request('trade',body)){
    if(state.phase==='play')tradeHub()
    toast(state.declined!=null?'对方拒绝了报价':body.op==='accept'?'双方已成交':'交易已更新')
  }
}
function tradeClick(act){
  if(state?.rules.social!=='market'||state.phase!=='play')return
  if(act==='tradeHub')return tradeHub()
  if(act.startsWith('tradeTo-'))return tradeForm(Number(act.slice(8)))
  const [,op,id]=act.match(/^quote-([a-z]+)-(.+)$/)
  const q=state.quotes.find(x=>x.id===id)
  if(!q){tradeHub();return toast('报价已变化，请重新确认')}
  if(op==='counter')return tradeForm(q.from,q)
  return tradePost({op,id})
}
