// Orthographic puppet stage. Units are thousandths of a screen width.
function createWalk(canvas, onFrankyReady, headroom=0) {
 const ctx=canvas.getContext('2d'), tau=2*Math.PI
 const {sin,cos,min,max}=Math
 const clamp=v=>max(0,min(1,v))
 const cast=['franky','maria','dog'].map(name=>{
   const image=new Image()
   image.src=name+'.webp'
   return image
 })
 let ready=false, gait=0, face=1, reach=0, distance=0, t=0
 // Each part stays rigid. Only the joints move.
 function pose(x,y,angle,fn) {
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);fn();ctx.restore()
 }
 function part(pic,path,x,y,angle=0) {
   pose(x,y,angle,()=>{
     ctx.translate(-x,-y)
     ctx.clip(path)
     ctx.drawImage(pic,0,0,pic===cast[2]?300:400*pic.width/pic.height,pic===cast[2]?300*pic.height/pic.width:400)
   })
 }
 function ellipse(x,y,w,h,color) {
   ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);ctx.fillStyle=color;ctx.fill()
 }
 function shadow(x,y,w,h,strength){
   ctx.save();ctx.translate(x,y);ctx.scale(w,h)
   const g=ctx.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'rgba(54,23,13,'+strength+')');g.addColorStop(1,'rgba(54,23,13,0)')
   ellipse(0,0,1,1,g);ctx.restore()
 }
 // Sample the wool from each costume and use it as a repeatable joint texture.
 function yarn(pic,x,y,w) {
   const c=document.createElement('canvas');c.width=c.height=64
   const ratio=pic===cast[2]?pic.width/300:pic.height/400
   c.getContext('2d').drawImage(pic,x*ratio,y*ratio,w*ratio,w*ratio,0,0,64,64)
   const pattern=ctx.createPattern(c,'repeat')
   pattern.setTransform(new DOMMatrix().scale(w/64))
   return pattern
 }
 const bodies=['M0 0H250V246L152 246Q125 264 65 250H0Z','M0 0H240V266L158 270Q115 291 49 265H0Z'].map(s=>new Path2D(s))
 const boots=['M135 337L186 311L260 343V405H145Z','M129 335L182 306L246 336V405H137Z'].map(s=>new Path2D(s))
 const tail=new Path2D('M0 20H136L122 105Q74 104 49 149H0Z')
 const body=new Path2D('M45 175Q32 136 63 120Q86 107 145 108Q183 128 196 181L180 207Q143 212 98 198Q48 224 45 175Z')
 const head=new Path2D('M144 105L164 84L146 0H310V204L226 192Z')
 let fabric
 // Work at the native sprite resolution once. The moustache follows the same
 // head rotation, mirroring and lighting as the rest of Franky's face.
 function groomFranky(pic){
   const sprite=document.createElement('canvas')
   sprite.width=pic.naturalWidth;sprite.height=pic.naturalHeight
   const brush=sprite.getContext('2d')
   brush.drawImage(pic,0,0)
   const tuft=new Path2D('M236 167 Q245 164 250 154 C254 144 267 142 281 147 Q283 153 291 153 Q296 156 292 164 L288 162 L289 167 Q283 162 278 159 Q267 157 262 152 Q253 168 241 171 L244 167 Z')
   const ginger=brush.createLinearGradient(267,144,264,166)
   ginger.addColorStop(0,'#9a4e18')
   ginger.addColorStop(.27,'#c57627')
   ginger.addColorStop(.66,'#884111')
   ginger.addColorStop(1,'#733508')
   brush.fillStyle=ginger
   brush.shadowColor='#572407a8';brush.shadowBlur=2;brush.shadowOffsetY=1.3
   brush.fill(tuft);brush.shadowColor='transparent'
   brush.clip(tuft)
   brush.lineCap='round'
   for(let k=0;k<38;k++){
     const x=250+k*1.1,y=144+Math.abs(x-266)*.32+2*sin(17*k)
     const d=x<265?-1:1
     brush.strokeStyle=['#ffcb6b88','#79340c73','#ec963389'][k%3]
     brush.lineWidth=.6+(k%4)*.2
     brush.beginPath();brush.moveTo(x,y)
     brush.bezierCurveTo(x+d*7,y+1,x+d*3,y+9,x+d*15,y+11)
     brush.stroke()
   }
   return sprite
 }
 Promise.all(cast.map(pic=>pic.decode())).then(()=>{
   cast[0]=groomFranky(cast[0])
   fabric=[yarn(cast[0],130,285,23),yarn(cast[1],131,284,21),yarn(cast[2],101,128,44)]
   ready=true
   onFrankyReady?.(cast[0])
 })
 function bone(a,b,r,f,far) {
   const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
   pose(a[0],a[1],Math.atan2(-dx,dy),()=>{
     ctx.beginPath();ctx.roundRect(-r,-r,r*2,length+2*r,r)
     ctx.fillStyle=fabric[f];ctx.fill()
     const shade=ctx.createLinearGradient(-r,0,r,0)
     shade.addColorStop(0,'#421d154d');shade.addColorStop(.7,'#ffffff0a');shade.addColorStop(1,'#48211526')
     ctx.fillStyle=shade;ctx.fill()
     if(far){ctx.fillStyle='#31152444';ctx.fill()}
   })
 }
 // Solve a two-link joint from the planted foot back to the hip.
 function bend(a,b,len,dir){
   const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
   const h=dir*Math.sqrt(max(0,len*len-d*d/4))/max(1,d)
   return [(a[0]+b[0])/2+h*dy,(a[1]+b[1])/2-h*dx]
 }
 // Linear stance cancels camera travel. Smooth recovery lifts the toe.
 function step(phase,stride,lift,rest){
   const p=phase%1,u=clamp((p-.54)/.46)
   const s=p<=.54?.27-p:-.27+.54*u*u*(3-2*u)
   return [s*stride*gait+rest*(1-gait),lift*sin(Math.PI*u)**2*gait,sin(tau*u)*gait]
 }
 function person(i,x,y,scale){
   const pic=cast[i],hip=i?110:111, stride=i?244:266
   const phase=distance/(scale*stride)+i*.36
   const bob=5*cos(phase*tau*2)*gait+1.4*sin(t*3+i)
   const ankle=i?355:356,ax=i?162:172,ay=i?350:351
   shadow(x,y,103,16,.38)
   ctx.save();ctx.translate(x,y);ctx.scale(scale*face,scale);ctx.translate(-hip,-400)
   for(const far of [1,0]){
     const [dx,lift,roll]=step(phase+far*.5,stride,35,far?-24:20)
     const a=[hip+(far?-6:6),(i?257:236)+bob],b=[hip+dx,ankle-lift-far*4]
     const knee=bend(a,b,i?51:61,1)
     shadow(b[0]+16,398-far*4,50,8,.55-lift*.011)
     bone(a,knee,23,i,far);bone(knee,b,20,i,far)
     pose(b[0]-ax,b[1]-ay,0,()=>part(pic,boots[i],ax,ay,.51+roll*.39))
   }
   pose(0,bob,0,()=>part(pic,bodies[i],hip,242,.027*sin(phase*tau)*gait))
   ctx.restore()
 }
 function dog(x,y,sniff,air){
   const phase=distance/192, bounce=4*cos(phase*2*tau)*gait+1.5*sin(t*4)

   ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.translate(-140,-263)
   function legs(far){
     for(const front of [0,1]){
       const [dx,lift]=step(phase+far*.5+front*.48,192,26,far?-16:14)
       const base=front?186:70
       const a=[base,165+bounce+front*sniff*13]
       const foot=[base+dx*(1-air)+air*(front?35:-38),246-lift*(1-air)-far*5-air*28]
       const joint=bend(a,foot,42,front?-1:1)
       if(!air)shadow(foot[0],259-far*5,30,7,.5-lift*.014)
       bone(a,joint,24,2,far);bone(joint,foot,16,2,far)
       bone(foot,[foot[0]+10,foot[1]+1],14,2,far)
     }
   }
   legs(1)
   pose(0,bounce,0,()=>{
     part(cast[2],tail,64,127,.1+.37*sin(t*9+sniff*.7)+.12*sin(t*18))
     part(cast[2],body,70,157,sniff*.11)
   })
   legs(0)
   pose(0,bounce+sniff*18,0,()=>{
     part(cast[2],head,187,132,-.045+.055*sin(phase*tau)*gait+sniff*(1.24+.076*sin(18*t)))
   })
   ctx.restore()
 }
 function paint(dt,travel,player){
   if(!ready)return
   t+=dt
   if(travel)face=Math.sign(travel)
   distance+=Math.abs(travel)
   gait+=(Number(!!travel)-gait)*(1-Math.exp(-dt*16))
   const {height,vy,turn,scent,ground}=player
   reach+=((ground&&scent?.88+.16*cos(t*6):0)-reach)*(1-Math.exp(-dt*10))
   const width=Math.round(canvas.clientWidth*min(devicePixelRatio,2.5))
   if(!width)return
   const pixels=Math.round(width*(1150+headroom)/1000)
   if(canvas.width!==width||canvas.height!==pixels){canvas.width=width;canvas.height=pixels}
   ctx.setTransform(width/1000,0,0,width/1000,0,headroom*width/1000)
   ctx.clearRect(0,-headroom,1000,1152+headroom)
   person(0,86,1118,.72);person(1,241,1129,.69)
   shadow(466,1140,104,14,.37/(1+height/160))
   pose(466,1140-height-95,face*(turn*tau+max(-.4,min(.35,-vy/2600))),()=>{
     ctx.scale(.74,.74)
     dog(0,128,reach,ground?0:1)
   })
 }
 return {paint,reset(){face=1;reach=gait=distance=0}}
}
