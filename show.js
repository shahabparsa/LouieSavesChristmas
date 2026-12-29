const ui=id=>document.getElementById(id)
// Match the page edges to the active artwork, including when the toolbar moves.
function tintEdges(){
 const [sky,floor]=ui('boxingRing')?['#100b1b','#160c20']:
   !ui('comic').hidden?['#261b37','#10122e']:
   !ui('finale').hidden?['#01092c',ui('wish').hidden?'#734128':'#130d2a']:
   !ui('title').hidden?['#0b0d49','#140e29']:['#c483e7','#18392a']
 const root=document.documentElement.style
 root.setProperty('--sky-edge',sky)
 root.setProperty('--floor-edge',floor)
 document.querySelector('meta[name="theme-color"]').content=sky
}
const edgeObserver=new MutationObserver(tintEdges)
edgeObserver.observe(document.querySelector('main'),{childList:true})
for(const id of ['title','comic','finale','wish']){
 edgeObserver.observe(ui(id),{attributeFilter:['hidden']})
}
const track=ui('music')
let context,muted=false,started=false,inArena=false
let difficulty='easy'
ui('difficulty').onchange=e=>{difficulty=e.target.value}
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
// Decode the two original barks together on the first user gesture.
const barkData=fetch('woofs.wav').then(r=>r.arrayBuffer()).catch(()=>null)
let barkBuffer,activeBark
function listen(){
 if(!context && (window.AudioContext||window.webkitAudioContext)){
   context=new (window.AudioContext||window.webkitAudioContext)()
   barkData.then(data=>data&&context.decodeAudioData(data))
     .then(buffer=>{barkBuffer=buffer})
     .catch(()=>{ /* Leave the soundtrack and other effects available. */ })
 }
 context?.resume()
 track.volume=.33
 if(!muted)track.play().catch(()=>{})
}
ui('sound').onclick=()=>{
 muted=!muted
 ui('sound').querySelector('span').textContent=muted?'Sound off':'Sound on'
 ui('sound').classList.toggle('off',muted)
 ui('sound').setAttribute('aria-pressed',String(!muted))
 if(muted){track.pause();activeBark?.stop()}
 else listen()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){track.pause();activeBark?.stop()}
 else if(started)listen()
})
function woof(cue){
 if(muted||document.hidden||!barkBuffer||activeBark)return
 const source=context.createBufferSource(),gain=context.createGain()
 source.buffer=barkBuffer
 gain.gain.value=.44
 source.connect(gain).connect(context.destination)
 source.onended=()=>{activeBark=null;source.disconnect();gain.disconnect()}
 activeBark=source
 // The takes meet at 390 ms of the local sound file.
 if(cue==='victory')source.start()
 else if(cue==='reply')source.start(0,.39)
 else source.start(0,0,.39)
}
function fx(kind){
 if(muted||!context)return
 const [a,b,d]={jump:[300,780,.15],hit:[160,40,.22],win:[620,1360,.32],star:[1080,1660,.1],boom:[85,27,.47]}[kind]||[500,350,.09]
 const o=context.createOscillator(),g=context.createGain(),t=context.currentTime
 o.type=kind==='hit'?'triangle':'sine'
 o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.072,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(context.destination);o.start();o.stop(t+d)
}
function intro(){
 if(started)return
 difficulty=ui('difficulty').querySelector(':checked').value
 started=true;listen()
 ui('title').hidden=true;ui('comic').hidden=false
 ui('comic').querySelector('h2').textContent='The Missing Midnight'
 ui('comic').querySelector('.eyebrow').textContent='Christmas Eve'
 ui('skip').hidden=false
 reveal(1)
}
ui('begin').onclick=intro
function flash(){
 if(!quiet)document.querySelector('main').animate([{filter:'brightness(1)'},{filter:'brightness(3)',offset:.26},{filter:'brightness(1)'}],430)
}
function fireworks(){
 const canvas=ui('lights'),ctx=canvas.getContext('2d')
 // Match the photograph in 500 × 948 design units, even on a short phone.
 const {sin,cos,exp,PI}=Math
 const gold='#ffb74c',colors=[gold,'#ff626b','#52dfd1','#cf97ff']
 const bulbs=[[70,367],[158,396],[247,355],[337,395],[27,559],[85,612],[186,608],[291,611],[426,603],[461,557],[485,636],[37,644]]
 const water=[[55,475,62,28],[154,455,29,42],[239,490,69,82],[334,458,37,47],[421,477,51,36]]
 const shells=[
   [67,446,127,175,94],[333,436,353,131,106],[244,451,208,105,87],
   [159,434,93,219,75],[335,432,395,198,86],[241,451,256,162,125]
 ]
 // Cache soft pools of light. No dynamic blur, texture reads or canvas trails.
 const glows=colors.map(color=>{
   const tile=document.createElement('canvas')
   tile.width=tile.height=96
   const brush=tile.getContext('2d'),grad=brush.createRadialGradient(48,48,0,48,48,48)
   grad.addColorStop(0,color);grad.addColorStop(.32,color+'91');grad.addColorStop(1,color+'00')
   brush.fillStyle=grad;brush.fillRect(0,0,96,96)
   return tile
 })
 function glow(x,y,r,color,power,h=r){
   ctx.globalAlpha=power
   ctx.drawImage(glows[color],x-r,y-h,r*2,h*2)
 }
 function glint(x,y,r){
   glow(x,y,2*r,0,.68)
   ctx.fillStyle='#fff5cc';ctx.globalAlpha=.93
   ctx.beginPath();ctx.moveTo(x-r,y)
   for(const [a,b] of [[0,-r*1.36],[r,0],[0,r*1.36],[-r,0]])ctx.quadraticCurveTo(x,y,x+a,y+b)
   ctx.fill()
 }
 let time=0,last=0,beat=0,bursts=[]
 function fire(n,delay){
   const [sx,sy,x,y,r]=shells[n%shells.length],color=n%colors.length
   const stars=Array.from({length:68},(_,k)=>{
     const a=2.4*k+n,d=r*((k%4?.68:.22)+Math.random()*.42)
     return {dx:d*cos(a),dy:d*sin(a),hot:k%4===0,life:1.35+Math.random()*.83}
   })
   bursts.push({sx,sy,x,y,r,color,stars,start:time+delay})
 }
 function render(b){
   const age=time-b.start
   if(age<0){
     // Comets rise quickly from the decks and slow near the crest.
     for(let j=0;j<20;j++){
       const u=1+(age-.012*j)/.96
       if(u<0)break
       const x=b.sx+(b.x-b.sx)*u+sin(u*PI)*8
       const y=b.sy+(b.y-b.sy)*u*(1.68-.68*u)
       if(!j)glint(x,y,5)
       ctx.fillStyle=j%2?gold:'#fff9d4';ctx.globalAlpha=1-j/20
       ctx.fillRect(x-1+sin(j*31)*j*.18,y,2,3.5)
     }
     return
   }
   const pulse=exp(-age*2.9)
   glow(b.x,b.y,b.r*1.9,b.color,.31*pulse+.055)
   glow(b.x,b.y,b.r*.58,0,.72*exp(-age*6))
   // A little reflected gold on hair, beanie and Louie's ears.
   glow(133,530,77,0,pulse*.15,46)
   glow(360,545,76,0,pulse*.12,47)
   glow(245,587,54,0,pulse*.12,43)
   const radius=1-exp(-2.45*age)
   const tailAge=Math.max(0,age-.19),tail=1-exp(-2.45*tailAge)
   const wakeAge=Math.max(0,age-.51),wake=1-exp(-2.45*wakeAge)
   for(let k=0;k<b.stars.length;k++){
     const s=b.stars[k]
     if(age>=s.life)continue
     const x=b.x+s.dx*radius,y=b.y+s.dy*radius+age*age*19
     const intensity=(1-(age/s.life)**2)*(.81+.19*sin(k+time*17))
     const color=s.hot?0:b.color
     glow(x,y,6,color,intensity*.54)
     ctx.strokeStyle=colors[color];ctx.lineWidth=1.65;ctx.globalAlpha=intensity
     ctx.beginPath();ctx.moveTo(x,y)
     const tx=b.x+s.dx*tail,ty=b.y+s.dy*tail+tailAge*tailAge*19
     ctx.lineTo(tx,ty)
     ctx.stroke()
     ctx.fillStyle='#fff7db';ctx.fillRect(x-1.05,y-1.05,2.1,2.1)
     if(tailAge>0){
       ctx.globalAlpha=intensity*.36;ctx.lineWidth=1
       ctx.beginPath();ctx.moveTo(tx,ty)
       ctx.lineTo(b.x+s.dx*wake,b.y+s.dy*wake+wakeAge*wakeAge*19)
       ctx.stroke()
     }
     if(k%13===0&&age>.34&&intensity>.86)glint(x,y,3.6)
   }
   // Broken ribbons of reflected colour stop just above the seated family.
   const wx=Math.min(410,Math.max(45,b.x))
   for(let j=0;j<18;j++){
     const y=484+j*1.95
     const x=wx+sin(j*71+time*2.5)*14+sin(j*32)*11
     glow(x,y,11+8*cos(j*14+time),b.color,.49*exp(-age*1.8),1.65)
   }
 }
 function draw(){
   ctx.save()
   ctx.setTransform(canvas.width/500,0,0,canvas.height/948,0,0)
   ctx.clearRect(0,0,500,948);ctx.globalCompositeOperation='lighter';ctx.lineCap='round'
   for(const [x,y,w,h] of water){
     for(let i=0;i<20;i++){
       const k=x+i*59,shimmer=.5+.5*sin(time*3.7+k)
       const px=x+w*.43*sin(k*3.4+time*.53)
       const py=y+i/20*h+sin(k+time*2)
       glow(px,py,3+shimmer*7,0,.55*shimmer,1.6)
     }
   }
   for(const [x,y] of bulbs){
     const twinkle=(.5+.5*sin(x+time*2.1))**5
     if(twinkle>.04)glint(x,y,twinkle*7)
   }
   for(const b of bursts)render(b)
   ctx.restore()
 }
 // The first burst is already open when the comic cuts to the pier.
 fire(0,-.67)
 if(quiet){fire(1,-.87);fire(2,-.36);draw();return}
 fire(1,.84)
 function update(now){
   if(ui('finale').hidden)return
   requestAnimationFrame(update)
   if(document.hidden||!ui('comic').hidden){last=now;return}
   const behindCard=!ui('wish').hidden
   if(now-last<(behindCard?65:32))return
   const previous=time
   time+=Math.min(.1,(now-last)/1000);last=now
   if(time>1.15+beat*1.27)fire(2+beat++,.96)
   if(!behindCard&&time<6&&bursts.some(b=>previous<b.start&&time>=b.start))fx('boom')
   bursts=bursts.filter(b=>time-b.start<2.2)
   draw()
 }
 draw();last=performance.now()
 requestAnimationFrame(update)
}
// A few glints picked out of the gold thread and Louie's trail.
for(const [x,y,w] of [[10,12,5],[69,6,3],[83,25,5],[20,29,3],[56,58,5],[80,66,4],[50,72,3],[25,67,4],[90,40,3]]){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.innerHTML='<use href="#sparkle"/>'
 svg.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'cqw;height:'+w+'cqw;animation-delay:-'+x*.176+'s'
 ui('title').querySelector('.glints').appendChild(svg)
}
// Draw body and tail with one ink stroke. The base stays on the flat
// lower edge, while the point can reach speakers near either corner.
function drawBalloon(bubble,tip){
 tip=Math.min(92,Math.max(8,Math.round(tip)))
 const shape=bubble.querySelector('path')
 if(shape.dataset.tip===String(tip))return
 shape.dataset.tip=tip
 bubble.style.setProperty('--tip',tip+'%')
 const root=Math.min(68,Math.max(32,tip))
 const end=bubble.dataset.lines==='2'?131:144
 shape.setAttribute('d',[
   'M21 0 H79 Q100 0 100 43 V57 Q100 100 79 100',
   'H'+(root+9),'Q'+(root+7)+' '+(end-12)+' '+tip+' '+end,
   'Q'+(root-7)+' '+(end-12)+' '+(root-9)+' 100',
   'H21 Q0 100 0 57 V43 Q0 0 21 0 Z'
 ].join(' '))
}
function speak(bubble,line,tip=50){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 100 100')
 svg.setAttribute('preserveAspectRatio','none')
 svg.setAttribute('aria-hidden','true')
 svg.append(document.createElementNS(svg.namespaceURI,'path'))
 bubble.dataset.lines=line.includes('\n')?'2':'1'
 const parts=line.split(/(five gifts|Louie|the key|pocket watch|Shahab|Leo|Mr\. Whiskers|dog hair|Woof!|New Year’s Eve|Mission bells|champ\?)/i)
 bubble.replaceChildren(svg,...parts.map((part,i)=>{
   if(i%2===0)return part
   const mark=document.createElement('strong')
   mark.textContent=part
   return mark
 }))
 drawBalloon(bubble,tip)
 if(!quiet)bubble.animate([
   {transform:'scale(.62) rotate(-3deg)',opacity:.45},
   {transform:'scale(1.06) rotate(1deg)',opacity:1,offset:.7},
   {transform:'none',opacity:1}
 ],{duration:240,easing:'ease-out'})
}

let finaleTimer,noteTimer
function finale(){
 release()
 ui('street').inert=true
 ui('finale').hidden=false
 ui('pierNext').hidden=ui('wish').hidden=ui('finishControls').hidden=true
 ui('caption').hidden=false
 flash();fireworks()
 speak(ui('caption'),tales.pier[0][1],35)
 // Let the family enjoy the view. Only the camera button advances the story.
 clearTimeout(finaleTimer)
 finaleTimer=setTimeout(()=>{
   ui('caption').hidden=true
   ui('pierNext').hidden=false
 },2700)
}
function pierComic(){
 if(ui('pierNext').hidden)return
 ui('pierNext').hidden=true
 storyPage(5)
}
ui('pierNext').onclick=pierComic
function recordScore(){
 const bonus=racing&&elapsed<=135?1000:0
 const total=points+bonus
 const previous=best;best=Math.max(total,best)
 try{localStorage.setItem(scoreKey(),best)}catch{}
 const stats=document.createElement('small')
 stats.textContent=racing?timeLabel(elapsed)+(bonus?'  ·  +1,000 time bonus':'  ·  Target 2:15'):longest+' in a row  ·  '+clearCount+' clean jumps'
 const mode=difficulty==='hard'?'Hard':'Easy'
 ui('result').replaceChildren(mode+' · '+total.toLocaleString()+' pts · '+(total>previous?'New best!':'Best '+best.toLocaleString()),stats)
}
function takePhoto(){
 if(!finished)listen()
 woof('reply')
 flash();fx('win')
 ui('result').hidden=!finished
 if(finished)recordScore()
 turnCard(false)
 ui('wish').hidden=ui('finishControls').hidden=false
 // Keep it on the letter until the player chooses to turn it over again.
 if(!quiet)noteTimer=setTimeout(()=>turnCard(true),6500)
}
function turnCard(back){
 clearTimeout(noteTimer)
 ui('card').classList.toggle('back',back)
 ui('flip').setAttribute('aria-pressed',String(back))
 ui('flip').querySelector('use').setAttribute('href',back?'#photoIcon':'#envelope')
 ui('flip').querySelector('span').textContent=back?'See the photo':'A note from Shahab & Leo'
 ui('savePhoto').querySelector('span').textContent=back?'Save note':'Save photo'
 ui('note').setAttribute('aria-hidden',String(!back))
 ui('card').querySelector('figure').setAttribute('aria-hidden',String(back))
}
ui('flip').onclick=ui('keepsake').onclick=()=>turnCard(!ui('card').classList.contains('back'))
for(const id of ['again','dash']){
 ui(id).onclick=()=>{
   clearTimeout(noteTimer)
   ui('finale').hidden=true
   release()
   if(id==='dash')start(true)
   else{
     started=false
     ui('title').hidden=false
     ui('difficulty').querySelector(':checked').focus({preventScroll:true})
   }
 }
}

// Set the letter in ink at print resolution. These are the same pixels
// shown on the back of the picture and offered by Save note.
const stationery=new Image()
stationery.src='letter.webp'
const dedication=[
 ['Dear Franky & Maria,',184,92,'#a11c32'],
 ['Leo and I are so grateful for your',340],
 ['friendship. You make our lives brighter,',430],
 ['and we’re lucky to have you both.',520],
 ['Here’s to another year of laughs',690],
 ['and letting Louie win at wrestling.',780],
 ['(Okay, he wins fair and square.)',872,64,'#745043'],
 ['Merry Christmas and',1050,84,'#155142'],
 ['Happy New Year!',1140,84,'#155142'],
 ['With love,',1326,67],
 ['Shahab & Leo',1420,86,'#a11c32']
]
function drawLetter(){
 const page=ui('note'),pen=page.getContext('2d')
 pen.fillStyle='#fff2d4';pen.fillRect(0,0,page.width,page.height)
 if(stationery.naturalWidth)pen.drawImage(stationery,0,0,page.width,page.height)
 for(const [line,y,size=74,color='#322538'] of dedication){
   pen.font='600 '+size+'px Caveat, cursive'
   pen.fillStyle=color
   pen.fillText(line,95,y,1010)
 }
 page.setAttribute('aria-label',dedication.map(row=>row[0]).join(' '))
}
drawLetter()
Promise.allSettled([stationery.decode(),document.fonts.load('600 74px Caveat')]).then(drawLetter)
function renderPhoto(){
 const postcard=document.createElement('canvas')
 postcard.width=1200;postcard.height=1640
 const c=postcard.getContext('2d')
 c.fillStyle='#fff4dc';c.fillRect(0,0,1200,1640)
 c.drawImage(ui('portrait'),40,40,1120,1400)
 c.font='600 92px Caveat, cursive'
 const wish='Happy New Year',year='2027'
 const w=c.measureText(wish).width
 const left=(1200-w-22-c.measureText(year).width)/2
 c.fillStyle='#a31b33';c.fillText(wish,left,1568)
 c.fillStyle='#155143';c.fillText(year,left+w+22,1568)
 return postcard
}
ui('savePhoto').onclick=()=>{
 clearTimeout(noteTimer)
 const back=ui('card').classList.contains('back')
 if(!back&&!ui('portrait').naturalWidth)return
 const link=document.createElement('a')
 link.href=(back?ui('note'):renderPhoto()).toDataURL('image/jpeg',.96)
 link.download=back?'With-love-Shahab-and-Leo.jpg':'Franky-Maria-Louie-2027.jpg'
 document.body.append(link);link.click();link.remove()
}
