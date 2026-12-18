/* Portfolio appearance: local browser preference, OS setting, or local-time schedule. */
(() => {
  const root=document.documentElement;
  const system=matchMedia('(prefers-color-scheme: dark)');
  const key='selected-works-theme';
  const choices=['system','time','light','dark'];
  let mode='system';
  try {const stored=localStorage.getItem(key);if(choices.includes(stored))mode=stored;}catch{}
  function resolve(){
    if(mode==='system')return system.matches?'dark':'light';
    if(mode==='time'){const h=new Date().getHours();return h>=19||h<7?'dark':'light';}
    return mode;
  }
  let select, timer;
  function apply(){
    const theme=resolve();
    root.dataset.theme=theme;
    root.style.colorScheme=theme;
    if(select)select.value=mode;
    let meta=document.querySelector('meta[name="theme-color"]');
    if(!meta){meta=document.createElement('meta');meta.name='theme-color';document.head.append(meta);}
    meta.content=theme==='dark'?'#151211':'#fbfaf6';
  }
  function schedule(){
    clearTimeout(timer);
    if(mode==='time'){
      const now=new Date();
      timer=setTimeout(()=>{apply();schedule();},60000-now.getSeconds()*1000-now.getMilliseconds()+50);
    }
  }
  function setMode(value){
    if(!choices.includes(value))return;
    mode=value;
    try{localStorage.setItem(key,mode);}catch{}
    apply();schedule();
  }
  apply();schedule();
  if(system.addEventListener)system.addEventListener('change',apply);else system.addListener(apply);
  addEventListener('storage',e=>{if(e.key===key||e.key===null){mode=choices.includes(e.newValue)?e.newValue:'system';apply();schedule();}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){apply();schedule();}});
  function mount(){
    const nav=document.querySelector('.mast nav');
    if(!nav)return;
    const label=document.createElement('label');label.className='theme-picker';
    const text=document.createElement('span');text.textContent='Theme';
    select=document.createElement('select');select.setAttribute('aria-label','Website color theme');
    for(const [value,title] of [['system','System'],['time','Local time'],['light','Light'],['dark','Dark']]){
      const option=document.createElement('option');option.value=value;option.textContent=title;select.append(option);
    }
    select.value=mode;select.addEventListener('change',()=>setMode(select.value));
    label.append(text,select);nav.append(label);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
