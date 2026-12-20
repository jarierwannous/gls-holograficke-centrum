/* Spoločná navigácia na úvodnej obrazovke arén Holografického centra. */
(() => {
  'use strict';
  const arenas = [
    {id:'grafarena', title:'Graf aréna', topic:'Grafy funkcií', color:'#6540bd', bg:'#f1ebff',
     icon:'M3 19h18M6 3v18M3 6c3 0 4 10 8 10s5-12 10-12'},
    {id:'silovaarena', title:'Silová aréna', topic:'Sily a pohyb', color:'#08776e', bg:'#e1f6f1',
     icon:'M6 18 18 6m-7 0h7v7M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'},
    {id:'stereoarena', title:'Stereo aréna', topic:'Priamky a roviny', color:'#4b4aca', bg:'#e9edff',
     icon:'m12 2 9 5v10l-9 5-9-5V7Zm9 5-9 5-9-5m9 5v10'},
    {id:'pohybovaarena', title:'Pohybová aréna', topic:'Pohyb a grafy', color:'#6040d5', bg:'#eeeaff',
     icon:'M3 3v18h18M5 17Q12 -7 21 17M12 5v2'}
  ];
  const active = arenas.find(a => a.id === document.currentScript.dataset.arena);
  const home = document.getElementById('home');
  const bar = document.querySelector('header > .wrap');
  if (!active || !home || !bar || document.getElementById('arena-switch')) return;
  const settings = document.getElementById('playSettings');
  const styles = document.createElement('style');
  styles.textContent = `
    .arena-start #homeBtn{display:none!important}
    header .arena-start.wrap{align-items:center}
    #arena-switch{position:relative;flex:none;margin-right:auto;font:inherit;letter-spacing:normal}
    #arena-switch[hidden],#arena-list[hidden]{display:none!important}
    #arena-switch svg{display:block;width:21px;height:21px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    #arena-toggle{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 13px;border-radius:13px;border:1px solid var(--ar-bg);background:var(--ar-bg);color:var(--ar-ink);font:inherit;font-weight:700;font-size:15px;line-height:1.2;white-space:nowrap;cursor:pointer}
    #arena-toggle:hover,#arena-toggle[aria-expanded=true]{border-color:var(--ar-ink)}
    #arena-toggle svg:last-child{width:15px;height:15px;stroke-width:2.5}
    #arena-toggle[aria-expanded=true] svg:last-child{transform:rotate(180deg)}
    #arena-switch :focus-visible{outline:3px solid var(--ar-ink);outline-offset:2px}
    #arena-list{position:absolute;top:calc(100% + 9px);left:var(--ar-x,0px);z-index:110;width:min(284px,calc(100vw - 24px));max-height:var(--ar-h,75vh);overflow:auto;box-sizing:border-box;border:1px solid #e1e2ee;border-radius:19px;background:white;padding:7px;box-shadow:0 12px 38px #211d4d24,0 2px 6px #211d4d0b;text-align:left}
    #arena-list .ar-item{display:flex;align-items:center;gap:12px;padding:11px 12px;min-height:62px;box-sizing:border-box;color:#20213d;text-decoration:none;border-radius:13px;line-height:1.3}
    #arena-list a:hover,#arena-list a:focus-visible{background:#f5f6fb;outline-offset:-2px}
    #arena-list [aria-current]{background:var(--ar-bg);color:var(--ar-ink)}
    #arena-list .ar-icon{display:grid;place-items:center;flex:none;width:39px;height:39px;border-radius:12px;color:var(--item-ink);background:var(--item-bg)}
    #arena-list [aria-current] .ar-icon{background:white}
    #arena-list b{display:block;font-size:16px;font-weight:700;color:inherit;letter-spacing:-.25px}
    #arena-list small{display:block;margin-top:1px;font-size:13px;color:#565975;font-weight:400}
    #arena-list .ar-item>svg{margin-left:auto;width:17px;color:#747893}
    #arena-list [aria-current]>svg{color:inherit;stroke-width:2.5}
    @media(min-width:821px) and (max-width:980px){
      .arena-start .header-actions button,.arena-start .play-settings>summary{padding:10px 12px;font-size:15px}
    }
    @media(max-width:820px){
      header .arena-start:not(.head).wrap{gap:10px;flex-wrap:wrap;padding-top:10px;padding-bottom:10px}
      .arena-start .header-actions{flex-basis:100%}
      .arena-start:not(.head) #arena-switch{margin-right:0}
      #arena-toggle{padding:7px 10px;gap:6px;font-size:14px}
    }
    @media(max-width:530px){
      .arena-start.head #arena-switch{margin-left:5px}
      .head #arena-toggle svg:first-child{display:none}
      .head #arena-toggle{padding:6px 8px;gap:4px}
      .arena-start .header-actions{gap:5px}
      .arena-start .header-actions button,.arena-start .play-settings>summary{padding:8px;font-size:13px;min-height:44px}
      .arena-start .play-settings>summary{display:flex;align-items:center}
    }
    @media(max-width:380px){
      .head #arena-toggle{padding:6px;gap:2px;font-size:13px}
      .arena-start:not(.head) .header-actions button,.arena-start .play-settings>summary{padding:7px 5px}
    }
    @media(max-width:349px){
      .arena-start.head .logo{display:none}
      .arena-start:not(.head) .header-actions button,.arena-start .play-settings>summary{font-size:12px;padding:7px 3px}
      header .arena-start:not(.head).wrap{padding-inline:10px}
    }
  `;
  document.head.append(styles);
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const grid = 'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm10 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z';
  const nav = document.createElement('nav');
  nav.id = 'arena-switch';
  nav.setAttribute('aria-label','Prepínanie arén');
  nav.style.setProperty('--ar-bg',active.bg);
  nav.style.setProperty('--ar-ink',active.color);
  nav.innerHTML = '<button type="button" id="arena-toggle" aria-expanded="false" aria-controls="arena-list">'+svg(grid)+'Arény'+svg('m6 9 6 6 6-6')+'</button><div id="arena-list" hidden></div>';
  const [toggle, list] = nav.children;
  for (const a of arenas) {
    const current = active === a;
    const item = document.createElement(current ? 'div' : 'a');
    item.className = 'ar-item';
    if (current) item.setAttribute('aria-current','page');
    else item.href = './'+a.id+'.html';
    item.style.setProperty('--item-ink',a.color);
    item.style.setProperty('--item-bg',a.bg);
    item.innerHTML = '<span class="ar-icon">'+svg(a.icon)+'</span><span><b>'+a.title+'</b><small>'+a.topic+'</small></span>'+svg(current?'m5 12 4 4L19 6':'m9 6 6 6-6 6');
    list.append(item);
  }
  bar.firstElementChild.after(nav);
  function close() {
    list.hidden = true;
    toggle.setAttribute('aria-expanded','false');
  }
  function position() {
    if (list.hidden) return;
    const r = toggle.getBoundingClientRect();
    const left = Math.max(12,Math.min(r.left,document.documentElement.clientWidth-list.offsetWidth-12));
    list.style.setProperty('--ar-x',(left-r.left)+'px');
    list.style.setProperty('--ar-h',Math.max(120,window.innerHeight-r.bottom-22)+'px');
  }
  function sync() {
    close();
    nav.hidden = home.hidden;
    bar.classList.toggle('arena-start',!home.hidden);
  }
  toggle.addEventListener('click',() => {
    if (!list.hidden) return close();
    if (settings) settings.open = false;
    list.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    position();
  });
  document.addEventListener('click',event => {
    if (!list.hidden && !nav.contains(event.target)) close();
  });
  document.addEventListener('focusin',event => {
    if (!list.hidden && !nav.contains(event.target)) close();
  });
  document.addEventListener('keydown',event => {
    if (!list.hidden && event.key === 'Escape') { close(); toggle.focus(); }
  });
  window.addEventListener('resize',position);
  window.addEventListener('pageshow',sync);
  new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});
  sync();
})();
