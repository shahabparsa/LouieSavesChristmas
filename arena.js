// A short, forgiving timing challenge. Keep the two fighters on the same
// floor line regardless of the phone's shape.
function startArena(onDone){
  const ring=document.createElement('section')
  ring.id='boxingRing'
  ring.setAttribute('aria-label','The Granada wrestling match')
  ring.innerHTML=`
    <div class="ar-banner">
      <small>GRANADA • MAIN EVENT</small>
      <strong>Louie vs.<br>the Man in Black</strong>
      <div class="ar-badges"></div>
    </div>
    <div class="ar-fans">
      <img src="franky.webp" alt="Franky"><img src="leo.webp" alt="Leo"><img src="maria.webp" alt="Maria">
    </div>
    <div class="ar-call bubble" role="status"></div>
    <canvas aria-hidden="true"></canvas>
    <div class="ar-panel">
      <div id="arenaTrack"><div id="arenaZone"></div><div id="arenaCursor"></div></div>
      <button id="arenaStrike">Pounce!</button>
      <div class="ar-help">Tap when the white line hits gold</div>
    </div>
    <div class="ar-flash"></div>`
  document.querySelector('main').append(ring)
  const get=s=>ring.querySelector(s), canvas=get('canvas'), ctx=canvas.getContext('2d')
  const line=get('#arenaCursor'),target=get('#arenaZone'),action=get('#arenaStrike')
  const sound=name=>{if(typeof fx==='function')fx(name)}
  const rounds=[
    {move:'Pounce!',cue:'Go, Louie!',center:.62,width:.32,rate:.56},
    {move:'Flip!',cue:'Show us that spin!',center:.34,width:.265,rate:.72},
    {move:'Pin!',cue:'One more, Louie!',center:.68,width:.22,rate:.88}
  ]
  get('.ar-badges').innerHTML=rounds.map(()=>'<i><svg viewBox="0 0 100 100"><use href="#print"/></svg></i>').join('')
  const puppet=document.createElement('canvas')
  puppet.style.cssText='visibility:hidden;width:100cqw'
  ring.append(puppet)
  const walk=createWalk(puppet,franky=>{
    get('.ar-fans img').src=franky.toDataURL()
  })
  const [standing,pinned,waving]=['guest','buddy','shahab'].map(name=>{
    const img=new Image()
    img.src=name+'.webp'
    return img
  })
  let phase='arrival',round=0,misses=0,t=0,age=0,clock=0,last,inside=false,impact=false
  let particles=[],windowEnd=0
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>x*x*(3-2*x)
  const arc=x=>4*x*(1-x)
  function shout(message,who=1){
    const call=get('.ar-call')
    speak(call,message)
    call.style.left=[32,50,68][who]+'%'
  }
  function transition(next){
    phase=next
    ring.dataset.state=next
    age=0
    inside=false
    action.classList.remove('ar-ready')
    if(next==='ready'){
      const r=rounds[round]
      action.textContent=r.move
      const w=Math.min(.48,r.width+.06*misses)
      target.style.width=100*w+'%'
      target.style.left=100*(r.center-w/2)+'%'
      clock=0;windowEnd=0
      meter(0)
      shout(misses?'Try again!':r.cue,[0,2,1][round])
    }
  }
  function meter(dt){
    clock+=dt
    const r=rounds[round]
    const pos=1-Math.abs(1-(clock*r.rate)%2)
    line.style.left=pos*100+'%'
    inside=Math.abs(pos-r.center)<=Math.min(.48,r.width+.06*misses)/2
    if(inside)windowEnd=t+.075
    action.classList.toggle('ar-ready',inside)
  }
  function attempt(){
    if(phase!=='ready')return
    const success=inside||t<windowEnd
    transition(success?'hit':'miss')
    impact=false
    sound('jump')
    if(!success){misses++;shout('He dodged it!')}
  }
  function key(e){
    if(![' ','Enter','ArrowUp'].includes(e.key))return
    e.preventDefault()
    e.stopImmediatePropagation()
    if(!e.repeat)attempt()
  }
  window.addEventListener('keydown',key,true)
  ring.onpointerdown=e=>{e.preventDefault();attempt()}
  action.onclick=e=>{if(!e.detail)attempt()}
  function burst(x,y,count){
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,v=220+Math.random()*650
      particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-330,life:1.2,color:['#ffa42d','#fff4cc','#de2842','#40deaa'][i%4]})
    }
  }
  function onImpact(){
    impact=true
    sound('hit')
    get('.ar-badges').children[round].classList.add('ar-won')
    burst(616,716,22)
    shout(['Oof!','What a flip!','Three!'][round],round===1?2:1)
    get('.ar-fans').animate([{translate:'0 0'},{translate:'0 -4cqw'},{translate:'0 0'}],{duration:360})
  }
  function victory(){
    transition('victory')
    sound('win')
    get('.ar-banner strong').innerHTML='Still undefeated!'
    get('#arenaTrack').hidden=true
    get('.ar-help').textContent='The jingle key is yours!'
    action.textContent='Louie wins!'
    shout('That’s our boy!',0)
    burst(200,370,50);burst(820,410,50)
  }
  function shade(x,width){
    ctx.fillStyle='#2f161b54'
    ctx.beginPath();ctx.ellipse(x,971,width,20,0,0,Math.PI*2);ctx.fill()
  }
  function play(dt){
    const size=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2.5))
    if(!size)return
    if(canvas.width!==size)canvas.width=canvas.height=size
    ctx.setTransform(size/1000,0,0,size/1000,0,0)
    ctx.clearRect(0,0,1000,1000)
    // The pin breaks as Louie springs back. Shahab rolls onto his feet,
    // crouches, and offers an open palm for a high five.
    const ending=phase==='victory'||phase==='exit'
    const beat=phase==='exit'?5:age
    const landed=(ending&&beat<1.63)||(phase==='hit'&&round===2&&impact)
    const up=ending&&beat>=2.04&&waving.naturalWidth
    const highFive=ending?clamp((beat-2.47)/1.12):0
    let dogX=209,manX=722,h=0,roll=0,tilt=0,air=false,travel=0
    if(phase==='arrival'){
      const f=clamp(age/.72)
      dogX-=440*(1-f)
      manX+=360*(1-f)
      if(f<1)travel=610*dt
    }
    if(phase==='hit'||phase==='miss'){
      const launch=clamp(age/.56),back=clamp((age-.56)/.51)
      const miss=phase==='miss'
      if(!miss&&launch===1&&!impact)onImpact()
      dogX+=397*(ease(launch)-ease(back))
      h=arc(launch)*(round===1?383:230)+arc(back)*126+88*(launch-back)
      roll=round===1?ease(launch):0
      air=true
      if(miss)manX+=190*arc(clamp(age/1.07))
      else if(impact){manX+=94*arc(back);tilt=.27*arc(back)}
    }
    if(landed){dogX=480;manX=655;h=63;tilt=-.217;roll=0;air=false}
    if(ending){
      const back=clamp((beat-1.02)/.7)
      dogX=480-245*ease(back)
      h=63*(1-back)+163*arc(back)
      air=back>0&&back<1
      if(landed){
        const rollUp=ease(clamp((beat-1.36)/.27))
        tilt-=rollUp*.39
        manX+=rollUp*23
      }else if(!up){
        tilt=.13*(1-ease(clamp((beat-1.63)/.31)))
      }else{
        tilt=-.12*(1-ease(clamp((beat-2.04)/.31)))
      }
      if(highFive>0){
        const leap=arc(highFive)
        dogX+=225*leap
        h+=265*leap
        air=highFive<1
      }
    }
    const guy=landed?pinned:up?waving:standing
    const guyHeight=landed?365:up?549:441
    const guyWidth=landed?656:guyHeight*guy.naturalWidth/(guy.naturalHeight||1)
    shade(manX,landed?300:114)
    if(guy.naturalWidth){
      ctx.save();ctx.translate(manX,landed?1016:972);ctx.rotate(tilt+.022*Math.sin(5*t))
      ctx.drawImage(guy,-guyWidth/2,-guyHeight,guyWidth,guyHeight)
      ctx.restore()
    }
    if(!landed)shade(dogX,Math.max(42,140-.24*h))
    // Use the street rig for the moving paws, tail, and body.
    walk.paint(dt,travel,{height:0,ground:!air,turn:0,vy:0,scent:landed&&phase==='victory'&&age<.72})
    const ratio=puppet.width/1000
    ctx.save();ctx.translate(dogX,830-h)
    ctx.rotate(Math.PI*2*roll+(air?-.18:.04*Math.sin(6*t))-.72*arc(highFive))
    ctx.drawImage(puppet,330*ratio,896*ratio,280*ratio,254*ratio,-200,-206,400,363)
    ctx.restore()
    if(ending&&beat>3&&beat<4.5){
      const u=(beat-3)/1.5
      ctx.save()
      ctx.translate(601,521-u*142)
      ctx.globalAlpha=clamp((1-u)*3)
      ctx.scale(Math.min(1.2,u*10),Math.min(1.2,u*10))
      ctx.beginPath()
      ctx.moveTo(0,26)
      ctx.bezierCurveTo(-72,-16,-24,-53,0,-25)
      ctx.bezierCurveTo(24,-53,72,-16,0,26)
      ctx.lineWidth=6;ctx.strokeStyle='#fff2c9';ctx.fillStyle='#d22040'
      ctx.fill();ctx.stroke()
      ctx.restore()
    }
    for(const p of particles){
      p.life-=dt;p.vy+=1180*dt;p.y+=p.vy*dt;p.x+=p.vx*dt
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.life*10)
      ctx.globalAlpha=clamp(p.life*3);ctx.fillStyle=p.color;ctx.fillRect(-6,-13,12,26);ctx.restore()
    }
    particles=particles.filter(p=>p.life>0)
  }
  function tick(now){
    if(!ring.isConnected){window.removeEventListener('keydown',key,true);return}
    const dt=Math.min(.067,(now-(last||now))/1000)
    last=now;t+=dt;age+=dt
    if(phase==='arrival'&&age>1.15)transition('ready')
    if(phase==='ready')meter(dt)
    if((phase==='hit'||phase==='miss')&&age>1.2){
      if(phase==='hit'){round++;misses=0}
      if(round===3)victory()
      else transition('ready')
    }
    if(phase==='victory'){
      if(age>=1.55&&age-dt<1.55)woof('victory')
      if(age>=1.81&&age-dt<1.81)shout('High paw, Louie!',2)
      if(age>=2.47&&age-dt<2.47)sound('jump')
      if(age>=3.03&&age-dt<3.03){
        sound('star');burst(580,570,16)
      }
      if(age>=3.49&&age-dt<3.49)shout('Best match yet!')
    }
    if(phase==='victory'&&age>4.85){
      transition('exit')
      ring.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'})
    }
    if(phase==='exit'&&age>.4){
      window.removeEventListener('keydown',key,true)
      ring.remove()
      onDone()
      return
    }
    play(dt)
    requestAnimationFrame(tick)
  }
  transition('arrival')
  shout('Ding ding!')
  requestAnimationFrame(tick)
}
