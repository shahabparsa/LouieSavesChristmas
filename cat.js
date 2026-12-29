// Cat runs facing left in local coordinates. Its stride, leg contacts,
// and bounce share the same phase, integrated from body widths per second.
const createCat = (() => {
  const sprite = new Image()
  sprite.src = 'cat.webp'
  const silhouette = new Path2D('M113 239L217 209Q339 147 399 217Q431 257 388 299Q308 332 199 297L153 278Z')
  const face = new Path2D('M0 0H256L248 131L211 197Q171 238 94 231H0Z')
  const collar = new Path2D('M107 222Q167 213 221 168L245 191Q181 276 109 257Z')
  const scarf = new Path2D('M144 229L225 166L340 61L384 164L330 174Q237 196 171 254Z')
  const {sin,cos,PI,min,max,abs} = Math
  const sat = x => max(0,min(1,x))
  const tau = PI*2

  function texture(ctx,x,y,w) {
    const tile=document.createElement('canvas')
    tile.width=tile.height=w*2
    const yarn=tile.getContext('2d')
    for(const fx of [-1,1])for(const fy of [-1,1]){
      yarn.setTransform(fx,0,0,fy,w,w)
      yarn.drawImage(sprite,x,y,w,w,0,0,w,w)
    }
    return ctx.createPattern(tile,'repeat')
  }

  return function createCat(canvas) {
    canvas.width=420
    canvas.height=320
    const ctx=canvas.getContext('2d')
    let fur, stripe, cream, time, phase=.22, facing=1, effort=0
    const shade=ctx.createLinearGradient(-22,0,22,0)
    shade.addColorStop(0,'#69250c50')
    shade.addColorStop(.6,'#fff6e21a')
    shade.addColorStop(1,'#68240739')

    function patch(mask,x,y,rotation) {
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(rotation)
      ctx.translate(-x,-y)
      ctx.clip(mask)
      ctx.drawImage(sprite,0,0)
      ctx.restore()
    }

    function bone(a,b,r,paint,far=false) {
      const x=b[0]-a[0],y=b[1]-a[1]
      const length=Math.hypot(x,y)
      ctx.save()
      ctx.translate(...a)
      ctx.rotate(Math.atan2(-x,y))
      ctx.beginPath()
      ctx.roundRect(-r,-r,2*r,length+2*r,r)
      ctx.fillStyle=paint
      ctx.fill()
      if(paint===fur){
        ctx.save()
        ctx.clip()
        ctx.fillStyle=stripe
        ctx.rotate(.16)
        ctx.fillRect(-r*1.6,length*.5-6,3.3*r,13)
        ctx.restore()
      }
      ctx.fillStyle=shade;ctx.fill()
      if(far){ctx.fillStyle='#58190950';ctx.fill()}
      ctx.restore()
    }

    function legs(far,bob,air) {
      for(let front=0;front<2;front++){
        const u=(phase+.5*far+.44*front)%1
        const swing=sat((u-.48)/.52)
        const stride=u<.48?u-.24:.24-.48*swing*swing*(3-2*swing)
        const dx=stride*306*effort+(far?22:-20)*(1-effort)
        const lift=44*sin(PI*swing)**2*effort
        const root=[front?169:350,257+bob]
        const foot=[root[0]+dx*(1-air)+(front?-105:104)*air,368-12*far-lift*(1-air)-70*air]
        // The elbow points back, the stifle forward. A shorter third
        // segment from the hock to the paw keeps the back legs bent.
        const hock=front?foot:[foot[0]+21,foot[1]-26]
        const x=hock[0]-root[0],y=hock[1]-root[1],d=Math.hypot(x,y)
        const reach=front?64:60
        const bend=(front?1:-1)*Math.sqrt(max(0,reach*reach-d*d/4))/max(d,1)
        const knee=[root[0]+x/2+bend*y,root[1]+y/2-bend*x]
        bone(root,knee,front?27:34,fur,far)
        bone(knee,hock,23,fur,far)
        if(!front)bone(hock,foot,20,fur,far)
        bone(foot,[foot[0]-18,foot[1]+3],20,cream,far)
      }
    }

    function tail(t,bob,air){
      // Joint angles lag the base progressively toward the cream tip.
      const nodes=[[362,252+bob]]
      for(let i=0;i<11;i++){
        const theta=.36+.52*cos(i*.6)-.31*sin(t*5-i*.25)+.23*air
        const [x,y]=nodes[i]
        nodes.push([x+20*sin(theta),y-20*cos(theta)])
      }
      ctx.lineCap='round'
      for(let i=10;i>=0;i--){
        ctx.beginPath()
        ctx.moveTo(...nodes[i])
        ctx.lineTo(...nodes[i+1])
        ctx.lineWidth=53-i*.85
        ctx.strokeStyle=i>=9?cream:i%3===2?stripe:fur
        ctx.stroke()
      }
    }

    return function drawCat(t,speed,airborne=0){
      if(!sprite.complete||!sprite.naturalWidth)return
      if(!fur){
        fur=texture(ctx,292,225,11)
        stripe=texture(ctx,89,273,14)
        cream=texture(ctx,33,279,15)
      }
      const dt=min(.08,max(0,t-(time??t-.04)))
      time=t
      if(speed)facing=speed<0?1:-1
      const air=sat(airborne)
      phase=(phase+abs(speed)*525/306*dt)%1
      effort+=(sat(abs(speed)*1.9)-effort)*(1-Math.exp(-dt*24))
      const bob=sin(phase*2*tau)*7*effort+sin(t*3)*2
      ctx.setTransform(.78,0,0,.78,0,0)
      ctx.clearRect(0,0,540,412)
      ctx.translate(270,9)
      ctx.scale(facing,1)
      ctx.translate(-263,0)
      tail(t,bob,air)
      legs(1,bob,air)
      ctx.save()
      ctx.translate(0,bob)
      patch(silhouette,260,250,.03*cos(phase*2*tau))
      ctx.restore()
      legs(0,bob,air)
      ctx.translate(0,bob)
      patch(scarf,198,204,.1*sin(11*t)-.11*effort)
      patch(face,155,193,.06*sin(t*5)+.075*air)
      patch(collar,155,225,0)
    }
  }
})()
