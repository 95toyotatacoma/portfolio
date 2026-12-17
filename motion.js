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
