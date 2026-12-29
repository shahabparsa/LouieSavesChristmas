// Positions and lengths are measured in thousandths of a phone screen width.
const platforms=[],barriers=[],stars=[],cats=[],items=[]
// Keep one set of DOM nodes across retries. Only active hazards enter
// the arrays used by collision detection, drawing and directional hints.
const gatePool=[],catPool=[]
const patterns=[
 [[205,340],[330,315],[220,350]],
 [[220,320],[435,330],[300,285],[475,290]],
 [[195,325],[350,300],[540,310],[370,300]],
 [[230,355],[435,280],[560,280]],
 [[200,300],[385,280],[550,260],[330,260]],
 [[245,340],[445,280],[320,265],[520,310]]
]
const prizeValue={star:10,cane:30,bell:75,flake:150}
function prop(kind,x,h,width){
 const tag=kind==='cat'?'canvas':['ledge','star','gate'].includes(kind)?'div':'img'
 const el=document.createElement(tag)
 el.className=kind
 if(kind==='star')el.textContent='✦'
 if(tag==='img')el.src=kind+'.webp'
 if(width)el.style.width=width/10+'cqw'
 el.style.bottom='calc(25% + '+h/10+'cqw)'
 $('level').append(el)
 if(kind!=='cat')items.push({el,x})
 return el
}
function ledge(a,h,w,moving=false){
 const el=prop('ledge',a,h-58,w)
 if(moving)el.classList.add('moving')
 const platform={a,h,w,base:h,baseWidth:w,moving,canMove:moving,el}
 platforms.push(platform)
 return platform
}
function prize(a,h,kind,platform){
 const el=prop(kind,a,h,kind==='star'?0:86)
 if(kind!=='star')el.classList.add('prize')
 stars.push({x:a,h,base:h,kind,el,platform})
}
function newCat(a,hardOnly=false){
 const el=prop('cat',a,0,210)
 const cat={a,base:a,el,paint:createCat(el),hardOnly}
 catPool.push(cat)
 return cat
}
function makeCourse(){
 locations.forEach((place,i)=>{
   const end=place[2], start=i?locations[i-1][2]:0
   const pattern=patterns[i]
   for(let a=start+650,n=0;a<end-680;a+=490,n++){
     const j=n%(pattern.length+2)
     if(j<pattern.length){
       const [h,w]=pattern[j]
       const moving=i>=1&&j===1||i>=3&&j===2
       const p=ledge(a,h,w-(i>=3?25:0),moving)
       prize(a,h+83,moving?'bell':(j===0&&n>0?'cane':'star'),p)
     }else{
       prize(a,67,'star')
       if(j===pattern.length){
         prize(a-100,490,'cane')
         prize(a+112,660,'flake')
       }
     }
   }
   for(let a=start+1470,n=0;a<end-850;a+=2750,n++){
     gatePool.push({a,el:prop('gate',a,0),hardOnly:n%2===1})
   }
   if(i===1 || i===2){
     // The scout waits beyond Castillo Street. Introduce a second
     // runner near the Arlington before repeating pairs at later gates.
     for(let a=start+2450,n=0;a<end-780;a+=2750,n++)newCat(a,n>0)
     if(i===2)newCat(end-940,true).patrol='follow'
   }else if(i>=3){
     // Later gates have two patrols behind them. The second stays low
     // so Louie can bounce off the first cat and still clear the next.
     // Leave at least 400 units of clear street before the gift.
     for(let gate=start+1470,n=0;gate<end-850;gate+=2750,n++){
       newCat(gate+1120,n%2===1).patrol='lead'
       if(gate+2230<=end-400)newCat(gate+2230,true).patrol='follow'
     }
   }
   if(place[3])ledge(end,place[3],395)
 })
}
let best=0,combo=0,comboTime=0,points=0,longest=0,clearCount=0
function scorePrize(value,a,h,label=''){
 combo=comboTime>0?combo+1:1
 longest=Math.max(longest,combo);comboTime=3.3
 const multiplier=Math.min(5,1+Math.floor(combo/3))
 const gain=value*multiplier
 points+=gain
 const popups=$('level').querySelectorAll('.points')
 if(popups.length>1)popups[0].remove()
 const badge=document.createElement('div')
 badge.className='points'
 badge.style.left=clamp(466+a-x,190,810)/10+'%'
 badge.style.bottom='calc(25% + '+(h+90)/10+'cqw)'
 badge.textContent=(label?label+'  ':'')+'+'+gain
 $('level').append(badge)
 badge.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'translateY(-2cqw)',offset:.15},{opacity:1,offset:.72},{opacity:0,transform:'translateY(-10cqw)'}],880).onfinish=()=>badge.remove()
}
function resetCourse(){
 combo=comboTime=points=longest=clearCount=0
 const hard=difficulty==='hard'
 barriers.length=cats.length=0
 for(const g of gatePool){
   g.el.hidden=!hard&&g.hardOnly
   if(g.el.hidden)continue
   g.hit=false;g.cleared=false
   barriers.push(g)
 }
 for(const c of catPool){
   c.el.hidden=true
   if(!hard&&c.hardOnly)continue
   // On Easy, give Louie time to land after each post before the next cat.
   c.a=c.base+(!hard&&c!==scout?405:0)
   c.scored=false;resetCat(c)
   cats.push(c)
 }
 for(const p of platforms){
   p.moving=hard&&p.canMove
   p.h=p.base
   p.w=p.baseWidth+(hard?0:65)
   p.el.style.width=p.w/10+'cqw'
   p.el.classList.toggle('moving',p.moving)
   p.el.style.bottom='calc(25% + '+(p.h-58)/10+'cqw)'
   if(p.moving)p.phase=Math.random()*6.28
 }
 for(const s of stars){
   s.el.hidden=false
   s.h=s.base
   if(s.kind==='flake'){
     // Alternate the height of the risky upper route on each run.
     s.h-=hard?Math.random()*115:115
   }
   s.el.style.bottom='calc(25% + '+s.h/10+'cqw)'
 }
}
function moveLedges(dt,p){
 for(const l of platforms){
   if(!l.moving||Math.abs(x-l.a)>1150)continue
   const riding=p.ground && p.height===l.h && Math.abs(x-l.a)<l.w/2+23
   l.phase+=dt*(l.a<20000?2.4:3.2)
   l.h=l.base+Math.sin(l.phase)*(l.a<20000?65:93)
   if(riding)p.height=l.h
 }
}
function placeCourse(){
 for(const l of platforms){
   if(!l.moving||Math.abs(l.a-x)>1120)continue
   l.el.style.bottom='calc(25% + '+(l.h-58)/10+'cqw)'
 }
 for(const s of stars){
   if(s.platform?.moving&&!s.el.hidden&&Math.abs(s.x-x)<1120)
     s.el.style.bottom='calc(25% + '+s.h/10+'cqw)'
 }
 for(const c of cats){
   c.el.hidden=c.done||Math.abs(c.pos-x)>1050||(c===scout&&stage===0)
   if(c.el.hidden)continue
   c.el.style.left=(466+c.pos-x)/10+'%'
   c.el.style.bottom='calc(25% + '+c.height/10+'cqw)'
   c.paint(clock,c.v/210,c.height/165)
 }
 const chain=comboTime>0?Math.min(5,1+Math.floor(combo/3)):1
 $('pts').textContent=points.toLocaleString()+' pts'
 $('mult').textContent=chain>1?'×'+chain:''
 $('mult').hidden=chain===1
 $('streak').style.transform='scaleX('+comboTime/3.3+')'
}
function grab(p){
 for(const s of stars){
   if(s.el.hidden||Math.abs(x-s.x)>820)continue
   if(s.platform?.moving)s.h=s.platform.h+83
   if(Math.abs(x-s.x)<88&&Math.abs(p.height+96-s.h)<105){
     s.el.hidden=true;fx('star');scorePrize(prizeValue[s.kind],s.x,s.h)
     spark(466+s.x-x,s.h,s.kind==='star'?5:10)
   }
 }
}
function resetCat(c){
 c.pos=c.a;c.done=false;c.height=0;c.v=-140
 const hard=difficulty==='hard'
 c.speed=hard?(c.a<26000?235:320)+Math.random()*65:190
 c.leap=hard&&c.patrol!=='follow'&&c.a>14500&&Math.random()<.65
 c.air=0;c.striking=false;c.passed=false;c.hit=false
 c.el.hidden=true
}
function obstacles(dt,old,p){
 warning=false
 for(const g of barriers){
   const a=g.a
   if(a>=old+96 && a<x+96 && p.height<152){x=a-96;vx=0;g.hit=true}
   if(a<=old-96 && a>x-96 && p.height<152){x=a+96;vx=0}
   if(!g.cleared&&old<a+82&&x>=a+82){
     g.cleared=true
     if(!g.hit&&p.height>150){scorePrize(50,a,165,'Clear');clearCount++;fx('star')}
   }
 }
 for(const c of cats){
   if(c.done||c.a-x>1150)continue
   // The cat with the key waits until Louie leaves the first present.
   if(c===scout&&!c.striking&&(stage===0||x<=stops[0][2]+40))continue
   if(!c.striking){
     if(c.pos>x+480){
       // Keep paired patrols close to their marks so an early pounce
       // cannot cut off Louie as he lands on the far side of a gate.
       if(c.pos<c.a-(c.patrol?90:265))c.v=195
       if(c.pos>c.a+(c.patrol?60:100))c.v=-235
     }else{
       c.striking=true;c.v=-c.speed
       if(c.leap)c.air=.76
     }
   }
   c.pos+=c.v*dt
   if(c.air>0){c.air=Math.max(0,c.air-dt);c.height=(c.patrol?138:165)*Math.sin(c.air/.76*Math.PI)}
   const dx=c.pos-x
   if(dx< -635){c.done=true;continue}
   if(!c.hit&&dx>90&&dx<(c.patrol||difficulty==='easy'?575:480))warning=true
   if(!c.passed&&dx<= -109){
     c.passed=true
     if(!c.hit&&!c.scored&&p.height>85){
       scorePrize(100,x,Math.min(p.height,500),'Dodge');c.scored=true;clearCount++;fx('star')
     }
   }
   if(!c.hit&&Math.abs(dx)<109&&p.height<c.height+112&&!safe){
     if(p.vy< -85&&p.height>c.height+48){
       c.done=true;p.vy=960;boost=true;fx('star');spark(465,130)
       if(!c.scored){scorePrize(150,x,180,'Bounce');c.scored=true;clearCount++}
       continue
     }
     c.hit=true;combo=comboTime=0
     fx('hit');hearts--;stun=.34;safe=1.65;vx=0;p.vy=300;p.ground=false
     if(!hearts)return
     x=Math.max(checkpoint,x-160)
     say('franky',hearts===1?'Last heart,\nLouie!':'Jump over\nMr. Whiskers!',1.6)
   }
 }
}

// A palm on the boundary passes in front of both streets. Scrolling back
// reverses the crossing at the same world coordinate.
let lastDistrict=-1
function panorama(x){
 const view=$('team').clientWidth
 let index=0,seam=null
 for(let i=1;i<locations.length;i++){
   const center=(locations[i-1][2]+locations[i][2])/2
   const pct=50+(center-x)*.075
   if(x>=center)index=i
   if(pct>-68&&pct<164)seam={i,pct}
 }
 const crossing=$('crossing')
 crossing.hidden=!seam
 if(seam){
   crossing.style.left=seam.pct+'%'
   const next=seam.i
   if(lastDistrict!==next){
     $('destination').textContent=['','Old Mission','Arlington','Granada','Courthouse','The Wharf'][next]+'  →'
     lastDistrict=next
   }
 }
 for(let i=0;i<skies.length;i++){
   const e=skies[i]
   const visible=i===index||seam&&(i===seam.i||i===seam.i-1)
   e.hidden=!visible
   if(!visible)continue
   const delta=x-locations[i][2]
   const arriving=!!seam&&i===seam.i
   e.classList.toggle('arriving',arriving)
   if(arriving)e.style.setProperty('--join',seam.pct+'%')
   else e.style.removeProperty('--join')
   // Align the curb in each illustration at ~77% of the screen.
   e.style.setProperty('--height',[99.5,90.5,89.5,88.5,90.5,93][i]+'%')
   e.style.backgroundPositionX=i?(50+clamp(delta/98,-49,49))+'%':-x*view*.000265+'px'
 }
 return locations[index][0]
}
