/* Motion is progressive enhancement. Content is readable without JavaScript. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const planets = [...document.querySelectorAll('[data-orbit]')].map(el => {
    const [cx,cy,rx,ry,tilt,phase,period] = el.dataset.orbit.split(',').map(Number);
    return {el,cx,cy,rx,ry,tilt:tilt*Math.PI/180,phase:phase*Math.PI/180,period};
  });
  const caseHeader = document.querySelector('.case-head');
  const reflections = [...document.querySelectorAll('.reflection')];
  const toggle = document.querySelector('.motion-toggle');
  let paused = false, elapsed = 0, previous = null, frame = 0, heroVisible = true;
  function draw(t) {
    for (const p of planets) {
      const a = p.phase + t/p.period*2*Math.PI;
      const x = p.rx*Math.cos(a), y = p.ry*Math.sin(a);
      p.el.setAttribute('transform', 'translate('+(p.cx+x*Math.cos(p.tilt)-y*Math.sin(p.tilt)).toFixed(2)+' '+(p.cy+x*Math.sin(p.tilt)+y*Math.cos(p.tilt)).toFixed(2)+')');
    }
  }
  function updateReflection() {
    if (caseHeader) {
      const rect = caseHeader.getBoundingClientRect();
      // The header follows the masthead, so motion starts with the first scroll.
      // Keep the colored surface in normal document flow; the text travels at 45% of scroll speed.
      const distance = Math.max(0, window.scrollY);
      const exit = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      const offset = reduced.matches ? 0 : Math.min(distance * .55, rect.height * .55);
      // As the next section covers the header, let the content recede rather than linger.
      const opacity = reduced.matches ? 1 : 1 - Math.max(0, Math.min(1, (exit - .42) / .52));
      caseHeader.style.setProperty('--header-offset', offset.toFixed(2)+'px');
      caseHeader.style.setProperty('--header-opacity', opacity.toFixed(3));
    }
    for (const el of reflections) {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(-1,Math.min(1,(innerHeight/2-rect.top-rect.height/2)/(innerHeight/2+rect.height/2)));
      el.style.setProperty('--reflection-offset', reduced.matches ? '0px' : (progress*34).toFixed(2)+'px');
    }
  }
  function tick(now) {
    if (previous !== null && heroVisible) elapsed += Math.min((now-previous)/1000,.1);
    previous = now;
    if (heroVisible) draw(elapsed);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); previous = null;
    if (toggle) { toggle.hidden = reduced.matches; toggle.textContent = paused ? 'Resume motion' : 'Pause motion'; toggle.setAttribute('aria-pressed',String(paused)); }
    if (planets.length && !reduced.matches && !paused && !document.hidden && heroVisible) frame = requestAnimationFrame(tick);
    updateReflection();
  }
  if (toggle) toggle.addEventListener('click',()=>{paused=!paused;sync();});
  if ('IntersectionObserver' in window && planets.length) {
    const observer = new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;sync();});
    observer.observe(document.querySelector('.orbital'));
  }
  let scheduled=false;
  function onScroll(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;updateReflection();});}
  if(reflections.length || caseHeader){window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});}
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  draw(0);sync();
})();


/* TOMY expression studies: original SVG layout, normalized gaze and independent lids. */
(() => {
  const svgs = [...document.querySelectorAll('svg[aria-label="Illustrative eye expression studies: curious, suspicious and unimpressed"], svg[aria-label="Curious eye expression"], svg[aria-label="Suspicious eye expression"], svg[aria-label="Unimpressed eye expression"]')];
  if (!svgs.length) return;
  const ns = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, attrs = {}) => {
    const el = document.createElementNS(ns, tag);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key, String(value));
    return el;
  };
  const smoothstep = t => t*t*(3-2*t);
  const clamp = t => Math.max(0,Math.min(1,t));
  const mix = (a,b,t) => a+(b-a)*t;
  const rand = (a,b) => a+Math.random()*(b-a);
  const neutral = {x:0,y:0,l:1,r:1};
  const pose = (x=0,y=0,l=1,r=l) => ({x,y,l,r});
  const blend = (a,b,t) => {
    const u=smoothstep(clamp(t));
    return pose(mix(a.x,b.x,u),mix(a.y,b.y,u),mix(a.l,b.l,u),mix(a.r,b.r,u));
  };
  const blink = (t,total=380) => {
    const close=total*.29, hold=total*.18;
    if(t<close) return 1-smoothstep(clamp(t/close));
    if(t<close+hold) return 0;
    return smoothstep(clamp((t-close-hold)/(total-close-hold)));
  };
  const gazeTargets=[[-.8,0],[.8,0],[0,-.7],[0,.7],[-.6,-.4],[.6,-.4],[-.6,.4],[.6,.4]];
  function curiousController() {
    let from=neutral,to=neutral,start=0,duration=0,next=rand(1000,3000);
    let blinkStart=rand(3000,6000), blinkTime=0;
    return realTime => {
      if(realTime>=blinkStart+380) {blinkTime+=380;blinkStart=realTime+rand(3000,6000);}
      const t=realTime-blinkTime-Math.max(0,Math.min(380,realTime-blinkStart));
      if(t>=next) {
        from=to;
        const candidates=gazeTargets.filter(([x,y])=>x!==from.x||y!==from.y);
        const target=(from.x||from.y)&&Math.random()<.4?[0,0]:candidates[Math.floor(Math.random()*candidates.length)];
        to=pose(...target);
        const p=Math.random();
        duration=p<.7?rand(350,650):p<.95?rand(150,280):rand(750,1100);
        start=t;next=t+duration+rand(1000,3000);
      }
      const p=blend(from,to,duration?(t-start)/duration:1);
      const openness=realTime>=blinkStart?blink(realTime-blinkStart):1;
      return pose(p.x,p.y,openness,openness);
    };
  }
  function performance(kind) {
    let start=0, direction=Math.random()<.5?-1:1;
    const isSuspicious=kind==='suspicious';
    // Hold a neutral resting pose between complete performances.
    const length=isSuspicious?5390:6630;
    const rest=isSuspicious?2400:2800;
    return time => {
      if(time-start>=length+rest) {start=time;direction=Math.random()<.5?-1:1;}
      let t=time-start;
      const target=pose(.85*direction,isSuspicious?-.1:0);
      const narrowed=isSuspicious?pose(target.x,target.y,.42,.42):pose(target.x,target.y,.65,.40);
      const phases=isSuspicious?[
        [300,u=>blend(neutral,target,u)],
        [450,()=>target],
        [400,u=>blend(target,neutral,u)],
        [650,()=>neutral],
        [160,u=>blend(neutral,target,u)],
        [550,()=>target],
        [450,u=>{const o=[1,.85,.70,.55,.42][Math.min(4,Math.floor(u*5))];return pose(target.x,target.y,o);}],
        [1100,()=>narrowed],
        [400,u=>{const o=[.50,.65,.80,1][Math.min(3,Math.floor(u*4))];return pose(target.x,target.y,o);}],
        [380,u=>pose(target.x,target.y,blink(u*380))],
        [550,u=>blend(target,neutral,u)]
      ]:[
        [800,()=>neutral],
        [850,u=>blend(neutral,target,u)],
        [350,()=>target],
        [600,u=>{const [l,r]=[[1,1],[.90,.85],[.80,.70],[.72,.55],[.65,.40]][Math.min(4,Math.floor(u*5))];return pose(target.x,target.y,l,r);}],
        [2000,()=>narrowed],
        [480,u=>blend(narrowed,target,u)],
        [300,()=>target],
        [750,u=>blend(target,neutral,u)],
        [500,()=>neutral]
      ];
      for(const [ms,fn] of phases) {if(t<ms)return fn(t/ms);t-=ms;}
      return neutral;
    };
  }
  let eyeId=0;
  function buildEye(svg,cx,cy,radius) {
    // A 128-unit OLED canvas viewed through a circular eyepiece.
    const viewport=make('g',{transform:'translate('+(cx-radius)+' '+(cy-radius)+') scale('+(radius/64)+')','aria-hidden':'true'});
    const id='tomy-eyepiece-'+(++eyeId);
    const defs=make('defs');
    const clip=make('clipPath',{id});
    clip.append(make('circle',{cx:64,cy:64,r:64}));defs.append(clip);
    const g=make('g',{'clip-path':'url(#'+id+')'});
    const pupil=make('circle',{cx:64,cy:64,r:45,fill:'#000000'});
    const upper=make('rect',{x:0,y:0,width:128,height:0,fill:'#151211'});
    const lower=make('rect',{x:0,y:128,width:128,height:0,fill:'#151211'});
    g.append(make('rect',{width:128,height:128,fill:'#DADADA'}),pupil,upper,lower);
    viewport.append(defs,g);
    // Insert before labels, preserving original card geometry.
    const label=svg.querySelector('g[font-size]');
    svg.insertBefore(viewport,label||null);
    return (x,y,openness) => {
      pupil.setAttribute('cx',64+18*x);
      pupil.setAttribute('cy',64-18*y);
      const lid=64*(1-openness);
      upper.setAttribute('height',lid);
      lower.setAttribute('y',128-lid);
      lower.setAttribute('height',lid);
    };
  }
  const kinds=['curious','suspicious','unimpressed'];
  const states=Object.fromEntries(kinds.map(kind=>[kind,{time:0,render:kind==='curious'?curiousController():performance(kind),views:[]}]));
  const staticPoses={curious:pose(.6,.4),suspicious:pose(.85,-.1,.42),unimpressed:pose(.85,0,.65,.40)};
  const visibility=new Map();
  for(const svg of svgs) {
    const wide=svg.classList.contains('wide-graphic');
    const groups=[...svg.children].filter(el=>el.tagName.toLowerCase()==='g');
    // The original eye circles supply exact positions; hide only the static pupils/lids.
    const white=groups.find(el=>(el.getAttribute('fill')||'').toLowerCase()==='#dadada');
    if(!white) continue;
    const eyes=[...white.querySelectorAll('circle')];
    const oldPupils=groups.find(el=>el!==white&&el.querySelector('circle')&&el.getAttribute('fill')==='#252525');
    if(!oldPupils||eyes.length!==(wide?6:2))continue;
    white.style.display='none';oldPupils.style.display='none';
    const these=wide?kinds:[svg.getAttribute('aria-label').split(' ')[0].toLowerCase()];
    these.forEach((kind,i)=>{
      const pair=eyes.slice(i*2,i*2+2).map(el=>buildEye(svg,+el.getAttribute('cx'),+el.getAttribute('cy'),+el.getAttribute('r')));
      const draw=p=>{pair[0](p.x,p.y,p.r);pair[1](p.x,p.y,p.l);}; // Tomy's right is viewer-left.
      states[kind].views.push({svg,draw});draw(staticPoses[kind]);
    });
    visibility.set(svg,false);
  }
  const figure=svgs[0].closest('figure');
  const caption=figure?.querySelector('figcaption');
  const button=document.createElement('button');
  button.type='button';button.className='motion-toggle';
  button.style.marginInlineStart='12px';button.setAttribute('aria-label','Pause eye animations');
  button.textContent='Pause eyes';button.setAttribute('aria-pressed','false');
  caption?.append(' ',button);
  let paused=false, frame=0, previous=null;
  const visible=view=>visibility.get(view.svg)&&view.svg.getClientRects().length>0;
  const active=()=>!reduced.matches&&!paused&&!document.hidden&&Object.values(states).some(s=>s.views.some(visible));
  function tick(now){
    frame=0;
    if(!active()){previous=null;return;}
    const dt=previous===null?0:Math.min(now-previous,100);previous=now;
    for(const state of Object.values(states)){
      if(!state.views.some(visible))continue;
      state.time+=dt;const p=state.render(state.time);
      for(const v of state.views) if(visible(v))v.draw(p);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);frame=0;previous=null;
    button.hidden=reduced.matches;
    button.textContent=paused?'Resume eyes':'Pause eyes';
    button.setAttribute('aria-label',paused?'Resume eye animations':'Pause eye animations');
    button.setAttribute('aria-pressed',String(paused));
    if(reduced.matches)for(const kind of kinds)for(const v of states[kind].views)v.draw(staticPoses[kind]);
    if(active())frame=requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{paused=!paused;sync();});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)visibility.set(entry.target,entry.isIntersecting);sync();});
    for(const svg of visibility.keys())observer.observe(svg);
  }else for(const svg of visibility.keys())visibility.set(svg,true);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',sync,{passive:true});
  sync();
})();
