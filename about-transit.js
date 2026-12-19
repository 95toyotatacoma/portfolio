/* Celestial interlude — draw, transit, recede, erase, repeat. */
(() => {
  const root=document.querySelector('.about-transit');
  if(!root)return;
  const stage=root.querySelector('.about-transit-stage'),svg=stage.querySelector('svg');
  const clip=svg.querySelector('#about-transit-clip rect');
  const first=svg.querySelector('[data-track="first"]'),second=svg.querySelector('[data-track="second"]');
  const sun=svg.querySelector('[data-body="sun"]'),purple=svg.querySelector('[data-body="purple"]'),red=svg.querySelector('[data-body="red"]');
  const button=root.querySelector('button'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const duration=25.585714285714285,clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const progress=(t,a,b)=>clamp((t-a)/(b-a));
  let W=1200,H=320,y1=150,y2=250,R=350,pr=85,rr=42,depth=220;
  let elapsed=0,last=null,raf=0,paused=false,visible=false;
  const set=(el,attrs)=>{for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));};
  function measure(){
    W=document.documentElement.clientWidth;
    stage.style.setProperty('--transit-width',W+'px');
    stage.style.setProperty('--transit-left',root.getBoundingClientRect().left+'px');
    H=stage.getBoundingClientRect().height;
    const mobile=W<=620,compact=W<=1100;
    const lift=mobile?20:compact?20+20*(W-620)/480:40;
    y1=H*.44-lift;
    // Keep the upper track and solar center fixed; bring the lower track closer.
    y2=y1+H*.33*(mobile ? .5 : compact ? .55 : 1);
    pr=compact?Math.min(W*.055,H*.22,Math.max(1,y1-4)):Math.min(W*.078,H*.30);rr=pr*.48;
    const originalR=compact?pr*4:Math.min(440,W*.30);
    // Tablet radius grows continuously from the mobile scale to the desktop scale.
    const tabletProgress=clamp((W-620)/480);
    const tabletBlend=ease(progress(W,960,1100));
    R=mobile?originalR*1.10:compact?W*(.242+(.30-.242)*tabletBlend):originalR;
    const about=root.closest('.about'),cs=getComputedStyle(about);
    const gutter=(W-about.getBoundingClientRect().width)/2+parseFloat(cs.paddingRight);
    root.style.marginTop='';
    const baseMargin=parseFloat(getComputedStyle(root).marginTop);
    let bleed=compact?Math.max(0,baseMargin-8):R;
    if(compact){
      // Calculate the old visible solar width, then expand it by the requested amount.
      const halfChord=Math.min(originalR,Math.max(0,y1+bleed-2),Math.max(0,H-y1+bleed-2));
      const safeDepth=originalR-Math.sqrt(Math.max(0,originalR*originalR-halfChord*halfChord));
      const previousDepth=Math.min(W*.20,originalR*.68,safeDepth);
      // Monotonic solar emergence across tablet widths, anchored to the
      // existing mobile edge and the unchanged desktop gutter at 1100px.
      const tabletDepth=47.5+(102-47.5)*(1-Math.pow(1-tabletProgress,3));
      depth=Math.min(R,mobile?previousDepth*1.10:tabletDepth);
      // Reserve only the additional whitespace needed for the expanded arc.
      const chord=Math.sqrt(Math.max(0,2*R*depth-depth*depth));
      const extra=Math.max(0,chord-(y1+bleed-2),chord-(H-y1+bleed-2));
      if(extra>0){root.style.marginTop=(baseMargin+Math.ceil(extra))+'px';bleed+=Math.ceil(extra);}
    }else depth=Math.min(W*.22,Math.max(24,gutter-14));
    set(svg,{viewBox:'0 0 '+W+' '+H});
    set(clip,{x:0,y:-bleed,width:W,height:H+2*bleed});
    draw(reduced.matches?10.6:elapsed);
  }
  function draw(t){
    // Leading ends travel toward the opposite edge; trailing ends later follow.
    const a=progress(t,.15,3.25),b=progress(t,1.05,4.15);
    const retract=progress(t,21.535714285714285,24.335714285714285),retract2=progress(t,22.035714285714285,24.585714285714285);
    set(first,{x1:W*retract,x2:W*a,y1,y2:y1});
    set(second,{x1:W*(1-b),x2:W*(1-retract2),y1:y2,y2});
    // Sun lies above the first trajectory but beneath the second.
    const enter=ease(progress(t,2.1,6.3)),exit=ease(progress(t,17.735714285714285,21.535714285714285));
    const presence=enter*(1-exit);
    const sx=W+R+2-(depth+2)*presence;
    set(sun,{cx:sx,cy:y1,r:R});
    const travel=progress(t,6.3,14.2);
    const purpleEnd=6.3+7.9/.7;
    const purpleTravel=progress(t,6.3,purpleEnd);
    // Purple emerges from behind the sun; red passes in front of it.
    set(purple,{cx:(W+R-depth)*(1-purpleTravel)+(-pr-4)*purpleTravel,cy:y1,r:pr,visibility:t>=6.3&&t<purpleEnd?'visible':'hidden'});
    set(red,{cx:(-rr-4)*(1-travel)+(W+rr+4)*travel,cy:y2,r:rr,visibility:t>=6.3&&t<14.2?'visible':'hidden'});
  }
  function tick(now){
    raf=0;
    if(last!==null)elapsed=(elapsed+Math.min(100,now-last)/1000)%duration;
    last=now;draw(elapsed);raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);raf=0;last=null;
    button.hidden=reduced.matches;
    button.textContent=paused?'Resume motion':'Pause motion';
    button.setAttribute('aria-pressed',String(paused));
    if(reduced.matches){draw(10.6);return;}
    draw(elapsed);
    if(visible&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{paused=!paused;sync();});
  if('IntersectionObserver'in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:0.02}).observe(stage);
  }else visible=true;
  window.addEventListener('resize',measure,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
  measure();sync();
})();
