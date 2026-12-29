const $=id=>document.getElementById(id)
const walk=createWalk($('team'),null,350)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const stops=[
 ['Castillo Street','street',4400,210],
 ['Arlington Theatre','arlington',18500,215],
 ['Granada Theatre','granada',26200,0],
 ['Courthouse Gardens','court',35400,480],
 ['Stearns Wharf','wharf',45000,540]
]
// The Mission is a clue on the way to State Street, not a sixth gift.
const locations=[stops[0],['Old Mission Santa Barbara','mission',11100],...stops.slice(1)]
const skies=locations.map(([,name])=>{
 const e=document.createElement('div')
 e.style.backgroundImage='url('+name+'.webp)'
 $('sky').append(e);return e
})
const scout=newCat(4750)
makeCourse()
const gifts=stops.map(([,name,x,h])=>prop('gift',name==='granada'?x+350:x,h+8))
const buddy=prop('guest',26410,0,302),leo=prop('leo',26550,126,107)
const upright=illustration('shahab')
let goodbye=false
function standUp(){
 buddy.src=upright.src
 buddy.style.width='20.6cqw'
 // Leo hops down to deliver the key.
 leo.style.bottom='25%'
 if(!quiet)leo.animate([{transform:'translateY(-13cqw)'},{transform:'translateY(-18cqw)'},{transform:'none'}],{duration:430,easing:'ease-in'})
}
function farewell(){
 goodbye=false
 spark(765,150,11)
 // Their curtain call ends in the same golden sparks as the parcel.
 const wave=buddy.animate([
  {transform:'rotate(0deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(2deg)'},
  {transform:'rotate(-4deg)',opacity:1},{transform:'rotate(0deg)',opacity:0}
 ],{duration:quiet?1:1170,easing:'ease-in-out'})
 const hop=leo.animate([
  {transform:'none'},{transform:'translate(3cqw,-7cqw)'},{transform:'translateX(6cqw)'},
  {transform:'translate(9cqw,-5cqw)',opacity:1},{transform:'translateX(12cqw)',opacity:0}
 ],{duration:quiet?1:1000,easing:'ease-in-out'})
 wave.onfinish=()=>{buddy.hidden=true}
 hop.onfinish=()=>{leo.hidden=true}
}
let checkpoint=0,hearts=3,stun=0,safe=0,entering=false,warning=false
let x,vx,stage,clock,spin,boost,grace,skip,finished,speaker,until,axis,held,queued
const player={}
function enterRing(){
 inArena=true;release()
 startArena(()=>{
   inArena=false;$('street').inert=false;release();axis=0;last=performance.now()
   collect()
 })
}
let lines=[],lineTime=0,missionSeen=false
function talk(script){
 lines=script.slice()
 forward()
}
function forward(){
 if(!lines.length){
   lineTime=0
   until=0
   if(entering){entering=false;storyPage(4)}
   else if(finished)finale()
   else if(goodbye)farewell()
   return
 }
 const [who,text]=lines.shift()
 lineTime=2+text.length*.035
 say(who,text,lineTime+.05)
}

const say=(who,line,seconds=3)=>{
 speaker=who;until=clock+seconds
 if(who==='louie')woof('reply')
 speak($('speech'),line)
}
let racing=false,elapsed=0,zoom=1
// The original route is now Hard, so existing scores stay with it.
function scoreKey(){
 return difficulty==='hard'?'midnightHighScore':'midnightHighScoreEasy'
}
function timeLabel(t){
 return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
}
function start(dash=false){
 release()
 best=0
 try{best=Number(localStorage.getItem(scoreKey()))||0}catch{}
 zoom=1
 $('world').style.transform=''
 $('street').inert=false
 racing=dash;elapsed=0
 $('timer').hidden=!racing
 $('level').querySelectorAll('.points,b').forEach(el=>el.remove())
 x=vx=stage=clock=spin=grace=skip=axis=queued=0
 checkpoint=stun=safe=0;hearts=3;entering=warning=false
 resetCourse()
 goodbye=false
 for(const guest of [buddy,leo])guest.getAnimations().forEach(a=>a.cancel())
 buddy.src='guest.webp';buddy.style.width='30.2cqw'
 buddy.hidden=leo.hidden=true
 leo.style.bottom="calc(25% + 12.6cqw)"
 boost=true;finished=false;walk.reset();lines=[];lineTime=0;missionSeen=false
 Object.assign(player,{height:0,takeoff:0,vy:0,ground:true,turn:0,scent:false})
 for(const e of [...gifts,...stars.map(s=>s.el)])e.hidden=false
 $('score').textContent='0 / 5'
 $('stick').hidden=$('paw').hidden=$('help').hidden=false

 say('maria',racing?'Beat 2:15 for\n1,000 points!':'Louie, find\nfive gifts!',5)
}
function spark(x,h,n=10){
 for(let i=0;i<n;i++){
  const e=document.createElement('b')
  e.textContent='✦'
  e.style.cssText='position:absolute;color:#ffdf6c;text-shadow:0 1px 3px #963;left:'+x/10+'%;bottom:calc(25% + '+h/10+'cqw);font-size:5cqw;pointer-events:none'
  $('level').append(e)
  const angle=i*6.283/n
  e.animate([{transform:'scale(.5)'},{transform:'translate('+Math.cos(angle)*16+'cqw,'+Math.sin(angle)*16+'cqw) rotate(160deg)',opacity:0}],550).onfinish=()=>e.remove()
 }
}
const gravity=2300
function jump(){
 if(lineTime){forward();return}
 if(finished||inArena||stun)return
 const p=player
 if(p.ground||grace>0){
   boost=true;p.takeoff=p.height;p.vy=1200
 }else if(boost){
   // A quick double tap clears the same distance above any starting ledge.
   const rise=Math.max(0,p.height-p.takeoff)
   boost=false;spin=.44
   p.vy=Math.max(1080,Math.sqrt(2*gravity*Math.max(0,562-rise)))
   spark(466,p.height+65,7)
 }else{queued=.12;return}
 fx("jump");p.ground=false;grace=0;queued=0
}
function drop(){
 if(lineTime)return
 if(player.ground&&player.height>0){skip=.2;player.ground=false;player.vy=-380;grace=0}
 else if(!player.ground)player.vy=-1400
}
function collect(){
 gifts[stage].hidden=true
 stage++;$('score').textContent=stage+' / 5'
 if(stage===1)woof('find')
 spark(466,player.height+90,18)
 if(stage===3){goodbye=true;standUp()}
 points+=250;combo=comboTime=0
 checkpoint=x;fx('win');talk(tales.gifts[stage-1])
 if(stage===5){
   for(const [x,h] of [[220,820],[750,850],[510,1020]])spark(x,h,16)
   finished=true;axis=vx=0
   $('stick').hidden=true
 }

}
function step(dt){
 if(!started||inArena||!$('comic').hidden||!$('finale').hidden)return 0
 clock+=dt;safe=Math.max(0,safe-dt);stun=Math.max(0,stun-dt)
 if(lineTime){
   lineTime-=dt
   if(lineTime<=0){
     forward()
     if(!started||inArena||!$('comic').hidden||!$('finale').hidden)return 0
   }
 }
 const p=player, old=x
 const [,,gx,gh]=stops[Math.min(4,stage)]
 // Each parcel is a checkpoint. Let go at the edge and jump straight up.
 if(lineTime||inArena||stun)vx=0
 else vx+=clamp(axis*440-vx,-dt*3300,dt*3300)
 x=clamp(x+vx*dt,0,gx)
 // Keep Mr. Whiskers pacing while the family talks about the key.
 if(stage===1&&!scout.striking){
   scout.pos=scout.a+58*Math.sin(clock*2.1)
   scout.v=122*Math.cos(clock*2.1)
 }
 if(!lineTime&&!inArena){
   if(racing&&!finished&&(elapsed||x>0||!p.ground))elapsed+=dt
   comboTime=Math.max(0,comboTime-dt)
   obstacles(dt,old,p)
   if(hearts===0){
     storyPage(6)
     return 0
   }
   moveLedges(dt,p)
 }
 if(!missionSeen&&x>=11000){
   missionSeen=true;checkpoint=x
   talk(tales.mission);spark(535,460)
 }
 if(stage===2&&x===gx&&!lineTime&&!inArena){
   entering=true
   buddy.hidden=leo.hidden=false
   if(!quiet)buddy.animate([{transform:'translateX(45cqw)'},{transform:'translateX(20cqw) translateY(-4cqw)'},{transform:'none'}],650)
   talk(tales.entrance)
 }
 grace-=dt;skip-=dt;queued-=dt
 spin=Math.max(0,spin-dt)
 p.turn=spin?1-spin/.44:0
 const prev=p.height,wasGround=p.ground
 p.vy-=gravity*dt
 p.height+=p.vy*dt
 let floor=0
 if(skip<=0)for(const {a,h,w} of platforms){
   if(Math.abs(x-a)<w/2+23&&prev>=h&&p.height<=h)floor=Math.max(floor,h)
 }
 p.ground=p.height<=floor
 if(p.ground){
   p.vy=0;p.height=p.takeoff=floor;boost=true;spin=p.turn=0
   if(!wasGround){
     if(queued>0&&!lineTime)jump()
   }
 }else if(wasGround)grace=.11
 p.scent=p.ground&&gx-x<350
 grab(p)
 if(!finished&&stage!==2&&Math.abs(x-gx)<110&&Math.abs(p.height-gh)<85)collect()
 return x-old
}
// Frame the whole arc without changing gravity, collisions or airtime.
// Track the expected apex on ascent, then ease back to street level.
function followJump(dt,view){
 const hud=racing?$('timer'):$('progress')
 const space=($('street').clientHeight*.75-hud.offsetTop-hud.offsetHeight)*1000/view
 const apex=player.height+Math.max(0,player.vy)**2/(2*gravity)
 const clearance=260 // ears, paws and room to spin
 const target=Math.min(1,space/(apex+clearance))
 const response=target<zoom?7:3.6
 zoom+=(target-zoom)*(1-Math.exp(-response*dt))
 zoom=Math.min(zoom,space/(player.height+clearance))
 if(zoom>.999)zoom=1
 $('world').style.transform=zoom===1?'':'scale('+zoom+')'
}
function draw(dt,travel){
 const view=$('team').clientWidth
 followJump(dt,view)
 if(racing){
   const left=Math.ceil(135-elapsed)
   $('timer').textContent=left>0?'◷ '+timeLabel(left):'+'+timeLabel(elapsed-135)
   $('timer').classList.toggle('late',left<=15)
 }
 const loc=panorama(x)
 placeCourse()
 if($('hint').textContent!==loc)$('hint').querySelector('span').textContent=loc
 for(const {el,x:a} of items){
   const visible=Math.abs(a-x)<1120
   if(!visible){if(el.style.display!=='none')el.style.display='none';continue}
   el.style.display='';el.style.left=(466+a-x)/10+'%'
 }
 $('life').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts)
 $('progress').firstElementChild.style.width=(x/450)+'%'
 $('team').style.opacity=safe&&Math.cos(clock*21)<0?'.62':'1'
 const b=$('speech')
 const [anchor,h]={franky:[106,351],maria:[252,343],buddy:[26438-x+466,359],leo:[26550-x+466,351],louie:[522,player.height+255]}[speaker]
 b.hidden=clock>until||anchor>985||anchor<15
 if(!b.hidden){
   const half=b.offsetWidth/view*500
   // The people stand on the left and the guests on the right. Keep the
   // entire balloon in that speaker's lane, even at the top of a flip.
   let center=anchor
   if(speaker==='franky'||speaker==='maria')center=clamp(anchor,half+17,317-half)
   if(speaker==='buddy'||speaker==='leo')center=clamp(anchor,653+half,983-half)
   b.style.left=center/10+'%'
   b.style.bottom='calc(25% + '+h/10+'cqw)'
   drawBalloon(b,50+50*(anchor-center)/half)
 }
 const blocked=barriers.some(({a})=>Math.abs(a-x-96)<2)
 const help=lineTime?'Tap paw to continue':blocked?'Jump over the candy post!':warning?'Jump over the cat!':player.height&&player.ground?'Pull down to drop':x<750?'Drag to run · Tap paw to jump':x<2600?'Double tap for the high prizes':x<5000?'Chain pickups for up to 5× points':x<8750?'Jump cleanly over posts for +50':'Tap twice to flip · Pull down to dive'
 if($('help').textContent!==help)$('help').textContent=help
 walk.paint(dt,travel,player)
}
function release(){axis=0;held=null;$('knob').style.translate='0'}
function drag(e){
 if(e.pointerId!==held)return
 const r=$('stick').getBoundingClientRect(),d=r.width*.3
 const dx=(e.clientX-r.left-r.width/2)/d,dy=(e.clientY-r.top-r.height/2)/d
 axis=Math.abs(dx)<.14?0:clamp(dx,-1,1)
 if(dy>.8&&dy>Math.abs(dx))drop()
 $('knob').style.translate=axis*48+'% '+clamp(dy,-1,1)*48+'%'
}
$('stick').onpointerdown=e=>{held=e.pointerId;e.currentTarget.setPointerCapture(held);drag(e)}
$('stick').onpointermove=drag
$('stick').onlostpointercapture=e=>{if(e.pointerId===held)release()}
// Secondary touch contacts may not synthesize a click while steering.
$('paw').onpointerdown=e=>{e.preventDefault();jump()}
// A touch can reveal a comic under the finger before it lifts. Suppress the
// synthetic click so that same gesture cannot turn the new page.
$('paw').addEventListener('touchend',e=>e.preventDefault(),{passive:false})
$('paw').onclick=e=>{if(!e.detail)jump()}

window.onblur=release
window.onkeydown=e=>{
 if(inArena)return
 if(e.target===ui('sound')&&[' ','Enter'].includes(e.key))return
 if(!started){
   if(e.target.name==='difficulty'&&e.key!=='Enter')return
   if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();intro()}
   return
 }
 if(!$('comic').hidden){
   if(e.target===$('skip')&&[' ','Enter'].includes(e.key))return
   if(!e.repeat&&['ArrowRight',' ','Enter'].includes(e.key)){e.preventDefault();advance()}
   return
 }
 if(!$('finale').hidden){
   if($('wish').hidden&&!e.repeat&&[' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();pierComic()}
   return
 }
 if(finished&&!lineTime)return
 if(['ArrowUp',' ','ArrowDown'].includes(e.key))e.preventDefault()
 if(e.repeat)return
 if(e.key==='ArrowRight')axis=1
 if(e.key==='ArrowLeft')axis=-1
 if(e.key==='ArrowDown')drop()
 if(e.key===' '||e.key==='ArrowUp')jump()
}
window.onkeyup=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))release()}
let last=0
function frame(t){
 if(!started||inArena||!$('finale').hidden||!$('comic').hidden){last=t;requestAnimationFrame(frame);return}
 const dt=Math.min((t-last)/1000,.075)
 let travel=0
 for(let remaining=dt;remaining>0;remaining-=1/120)travel+=step(Math.min(remaining,1/120))
 if(!inArena&&$('comic').hidden)draw(dt,travel);last=t;requestAnimationFrame(frame)
}
// Preview either ending without creating a score.
const previewScene=new URLSearchParams(location.search).get('scene')
if(previewScene==='pier'||previewScene==='whiskers'){
 started=true
 $('title').hidden=true
 if(previewScene==='pier')finale()
 else storyPage(6)
}
requestAnimationFrame(frame)
