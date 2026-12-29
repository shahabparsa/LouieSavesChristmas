// Pre-decode each full page so navigation has no mask or loading sequence.
const pages=[ui('panel')]
const pageNames=[
 'Santa drops five gifts over Santa Barbara.',
 'Louie catches the scent of a ribbon.',
 'Louie races toward State Street.',
 'Shahab and Leo challenge Louie at the Granada.',
 'Maria recognizes the boats from the photo. Louie sets the camera timer. Everybody say treat!',
 'Mr. Whiskers nips the tip of Louie’s bandana. They make up with a nuzzle. Back to Castillo Street!'
]
function illustration(src){
 const img=new Image()
 img.src=src+'.webp'
 img.decode().catch(()=>{})
 return img
}
for(const name of ['page2','page3','rematch','midnight','whiskers'])pages.push(illustration(name))
const roof=illustration('roof'),gallop=illustration('gallop')
const ink=ui('ink').getContext('2d')
const interludes={
 4:{title:'The Granada Rematch',kicker:'State Street',label:'Shahab & Leo',button:'Into the ring'},
 5:{title:'Midnight at the Pier',kicker:'New Year’s Eve',label:'Stearns Wharf',button:'Take photo'},
 6:{title:'Oh no, Mr. Whiskers!',kicker:'Out of hearts',label:'',button:'Try again'}
}
let page=1,animId,retryTimer
function begin(){
 clearInterval(retryTimer)
 cancelAnimationFrame(animId)
 ui('comic').hidden=true
 release()
 if(page===4)enterRing()
 else if(page===5)takePhoto()
 else if(page===6){
   start(racing)
   if(!quiet)ui('life').animate([{scale:'.7'},{scale:'1.14'},{scale:'1'}],450)
 }
 else start()
}
function storyPage(n){
 release()
 ui('street').inert=true
 ui('comic').hidden=false
 ui('comic').querySelector('h2').textContent=interludes[n].title
 ui('comic').querySelector('.eyebrow').textContent=interludes[n].kicker
 ui('skip').hidden=true
 reveal(n)
 if(n===6){
   let seconds=5
   const count=()=>{ui('number').textContent='Restarting in '+seconds+'…'}
   count()
   retryTimer=setInterval(()=>{
     if(document.hidden||!pages[5].complete)return
     if(--seconds===0)begin()
     else count()
   },1000)
 }
}
function advance(){
 if(page>=3){begin();return}
 reveal(page+1)
}
ui('skip').onclick=begin
ui('book').onclick=ui('next').onclick=advance
// Typeset shorter dialogue inside the illustrated balloons. Coordinates
// follow each page's ink contours in the 900 by 1350 book viewBox.
const lettering={
 1:[[360,825,'M69 71 Q190 12 328 72 Q362 136 326 202 Q199 258 70 206 Q30 135 69 71',194,127,42,'Five gifts!','All over town!']],
 2:[[300,0,'M116 66 Q208 13 284 61 Q335 129 258 173 Q202 201 141 174 Q78 134 116 66',202,110,41,'Got the','scent?']],
 3:[[150,0,'M94 53 Q188 4 291 51 Q311 64 273 130 L258 174 Q197 194 129 173 L103 131Z',197,99,43,'To State','Street!']],
 4:[[180,855,'M84 33 Q175 2 292 25 Q331 102 254 152 Q174 176 112 151 L85 114Z',184,83,43,'Rematch,','Louie?']],
 5:[[150,0,'M101 49 Q199 7 315 52 Q354 118 311 184 Q208 233 101 185Z',204,104,45,'Just like','the photo!'],
    [0,840,'M29 68 Q125 0 212 60 Q256 120 201 191 Q119 232 46 202 Q-1 140 29 68',118,110,49,'Say','TREAT!']]
}
function letterPage(n){
 ui('dialogue').innerHTML=(lettering[n]||[]).map(([x,y,d,cx,cy,size,a,b])=>
  '<g transform="translate('+x+' '+y+')" font-size="'+size+'"><path d="'+d+'"/>'+
  '<text x="'+cx+'" y="'+cy+'">'+a+'</text><text x="'+cx+'" y="'+(cy+size)+'">'+b+'</text></g>'
 ).join('')
}
function reveal(n){
 page=n
 cancelAnimationFrame(animId)
 const img=pages[n-1]
 img.alt=pageNames[n-1]
 ui('book').firstElementChild.replaceWith(img)
 img.id='panel'
 letterPage(n)
 if(n===2)woof('reply')
 const label=ui('number')
 if(n<4){
   label.replaceChildren(...[1,2,3].map(i=>{
     const dot=document.createElement('i')
     if(i===n)dot.className='active'
     return dot
   }))
   label.setAttribute('aria-label','Page '+n+' of 3')
 }else{
   label.removeAttribute('aria-label')
   label.textContent=interludes[n].label
 }
 ui('next').querySelector('span').textContent=interludes[n]?.button||(n===3?'Play':'Next')
 ink.setTransform(2,0,0,2,0,0)
 ink.clearRect(0,0,336,504)
 if(quiet)return
 const start=performance.now()
 function tick(now){
   const t=(now-start)*.001
   ink.clearRect(0,0,336,504)
   ink.save()
   if(n===1)falling(t)
   if(n===2)sniff(t)
   if(n===3)runPanel(t)
   if(n===4)keyPanel(t)
   if(n===5)pierPanel(t)
   if(n===6)whiskersPanel(t)
   ink.restore()
   animId=requestAnimationFrame(tick)
 }
 tick(start)
}
function glitter(x,y,r,fill='#fff09c'){
 ink.fillStyle=fill;ink.strokeStyle='#7c3320';ink.lineWidth=.55
 ink.beginPath()
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4,d=i%2?r*.23:r
   ink.lineTo(x+d*Math.cos(a),y+1.4*d*Math.sin(a))
 }
 ink.closePath();ink.fill();ink.stroke()
}
function parcel(x,y,w,r){
 ink.save();ink.translate(x,y);ink.rotate(r);ink.scale(w/25,w/25)
 ink.strokeStyle='#171a34';ink.lineWidth=1.4
 ink.fillStyle='#cc2226';ink.fillRect(-12,-8,24,18);ink.strokeRect(-12,-8,24,18)
 ink.fillStyle='#ffcd47';ink.fillRect(-3,-8,6,18);ink.strokeRect(-3,-8,6,18)
 for(const side of [-1,1]){
   ink.beginPath();ink.moveTo(0,-8)
   ink.bezierCurveTo(side*24,-13,side*6,-26,0,-8);ink.fill();ink.stroke()
 }
 ink.restore()
}
function falling(t){
 for(let i=0;i<12;i++){
   const f=(t*.67+i/12)%1
   glitter(172-118*f,50+90*f*f+6*Math.sin(17*f),3*Math.sin(Math.PI*f))
 }
 // In a stitched arc out of the sleigh, accelerating down through the sky.
 const q=(t/3.25)%1
 ink.beginPath();ink.rect(0,0,336,205);ink.clip()
 if(q<.78){
   const f=q/.78
   parcel(157-150*f+18*Math.sin(f*5),52+194*f*f,6+33*f,7*f)
 }
}
function sniff(t){
 for(let i=0;i<3;i++){
   const f=(t*1.4+i/3)%1
   ink.strokeStyle='#fff9c9';ink.lineWidth=2;ink.lineCap='round'
   ink.globalAlpha=Math.sin(f*Math.PI)
   ink.beginPath();ink.moveTo(242-49*f,298+4*i)
   ink.quadraticCurveTo(233-48*f,288+4*i,220-45*f,301+2*i);ink.stroke()
 }
 ink.globalAlpha=1
 for(let i=0;i<4;i++){
   const f=(t*1.5+i/4)%1
   glitter(198-14*f+6*i,211-36*f,4*Math.sin(f*Math.PI))
 }
 if(t%2.6>1.9){
   ink.lineWidth=3;ink.lineCap='round';ink.strokeStyle='#a11628'
   for(const angle of [-2.1,-1.65,-1.2]){
     const length=6+6*Math.abs(Math.sin(t*17))
     ink.beginPath()
     ink.moveTo(185+15*Math.cos(angle),391+15*Math.sin(angle))
     ink.lineTo(185+(15+length)*Math.cos(angle),391+(15+length)*Math.sin(angle));ink.stroke()
   }
 }
}
function runPanel(t){
 if(!gallop.naturalWidth||!roof.naturalWidth)return
 // Each frame is an independently drawn contact, gather, extension or landing.
 const frame=Math.floor(t*10)%6
 const sx=[10,220,427,22,206,436][frame],sw=[181,168,163,171,189,161][frame]
 ink.beginPath();ink.moveTo(-1,192);ink.lineTo(337,147);ink.lineTo(337,300);ink.lineTo(-1,329);ink.closePath()
 ink.clip()
 const offset=-(t*87%555)
 for(let i=0;i<2;i++)ink.drawImage(roof,offset+i*555,145,556,189)
 const pos=303-(t*215%475)
 parcel(pos,280,23,0)
 const jump=Math.max(0,1-((pos-135)/110)**2)
 const y=289-jump*36-[0,2,6,3,8,3][frame]
 ink.drawImage(gallop,sx*2,frame<3?30:324,sw*2,242,139-sw*.39,y-94,sw*.78,94)
 ink.strokeStyle='#ffefc6';ink.lineWidth=1.4
 for(let i=0;i<10;i++){
   const px=336-(t*465+i*41)%400
   ink.beginPath();ink.moveTo(px,184+i*11);ink.lineTo(px+15+i%3*8,182+i*11);ink.stroke()
 }
 ink.restore();ink.save()
 ink.strokeStyle='#151228';ink.lineWidth=3;ink.beginPath()
 ink.moveTo(0,192);ink.lineTo(336,147);ink.moveTo(0,329);ink.lineTo(336,300);ink.stroke()
}
function keyPanel(t){
 for(let i=0;i<10;i++){
   const f=(t*1.1+i/10)%1
   glitter(184+f*49*Math.sin(i*4),281-84*f+40*f*f,4*Math.sin(f*Math.PI))
 }
 const f=(t*1.8)%1
 ink.strokeStyle='#fff4c2';ink.lineWidth=2
 ink.globalAlpha=1-f
 for(let i=0;i<3;i++){
   ink.beginPath();ink.arc(178,40,28+f*10+i*5,-.9,.3);ink.stroke()
 }
}

function pierPanel(t){
 // Boat lights, fireworks and a blinking shutter on Louie's camera.
 const points=[[181,92],[199,98],[227,79],[251,97],[270,71],[306,86],[202,48],[279,20],[255,348],[287,371],[312,327]]
 points.forEach(([x,y],i)=>{
   const f=(t*.78+.19*i)%1
   glitter(x,y,(i<6?4:6)*Math.sin(f*Math.PI)**2)
 })
 ink.globalAlpha=.3+.7*Math.cos(6*t)**2
 glitter(163,211,7,'#fff7bd')
}

// The first beat is the tug. Then the two friends make up.
function whiskersPanel(t){
 // Ink strokes above Louie's ear and a snap at the tip of the scarf.
 ink.lineCap='round'
 for(const [x,y,angle,delay] of [[128,86,-1.27,0],[137,91,-.85,.08],[144,100,-.32,.16],
    [206,193,-1.7,.36],[205,194,.87,.41],[205,194,1.55,.46]]){
   const u=(t-delay)/.5
   if(u<=0||u>=1)continue
   const r=14+u*17,s=r+14*Math.sin(u*Math.PI)
   ink.beginPath()
   ink.moveTo(x+Math.cos(angle)*r,y+Math.sin(angle)*r)
   ink.lineTo(x+Math.cos(angle)*s,y+Math.sin(angle)*s)
   ink.strokeStyle='#33182a';ink.lineWidth=5;ink.stroke()
   ink.strokeStyle='#ffed74';ink.lineWidth=2.5;ink.stroke()
 }
 for(let i=0;i<6;i++){
   const u=t*1.6-i*.13
   if(u>0&&u<1){
     const a=Math.PI*i/3
     glitter(207+Math.cos(a)*(38+u*20),127+Math.sin(a)*(30+u*23),6*Math.sin(Math.PI*u))
   }
 }
 // Hearts float up from the bottom panel as the printed hearts come to life.
 for(let i=0;i<4;i++){
   const u=(t-.95-i*.49)/1.65
   if(u<=0||u>=1)continue
   ink.save()
   ink.translate(193+(i%2?14:0)+12*Math.sin(u*3+i),324-62*u-12*Math.sin(Math.PI*u))
   ink.rotate(.22*Math.sin(6*u+i))
   const scale=Math.sin(Math.PI*u)**.6
   ink.scale(scale,scale)
   ink.beginPath();ink.moveTo(0,10)
   ink.bezierCurveTo(-23,-6,-6,-15,0,-5)
   ink.bezierCurveTo(7,-16,22,-6,0,10)
   ink.fillStyle=i%2?'#ff8298':'#e12851';ink.fill()
   ink.strokeStyle='#411229';ink.lineWidth=1.5;ink.stroke()
   ink.restore()
 }
}
