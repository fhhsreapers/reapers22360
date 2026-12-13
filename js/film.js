/* "Meet Lil' Grim" film on the Robot page, with our own player controls.
   Play: the card zooms out of the page (glow stage behind it), then goes real full screen.
   Leaving full screen (Esc or the full screen button) zooms it back into the page.
   Settings (gear) holds Quality: 4K / 1440p / 1080p / 720p, remembered per browser (localStorage filmQ).
   When the film ends it zooms back and shows an end card (Watch again / Explore Lil' Grim).
   Browsers without element full screen (iPhone): upright phones get a "turn your phone sideways" card,
   and the film uses the in page takeover instead of real full screen. */
(function(){
  const box=document.getElementById("film");if(!box)return;
  const slot=box.parentElement,v=box.querySelector("video"),play=box.querySelector(".film-play"),rot=box.querySelector(".film-rotate");
  const portrait=matchMedia("(orientation: portrait)"),phone=matchMedia("(pointer: coarse) and (max-width: 900px), (pointer: coarse) and (max-height: 500px)");
  const EASE="cubic-bezier(.16,1,.3,1)",QS=[["2160","4K","Ultra HD"],["1440","1440p","HD+"],["1080","1080p","HD"],["720","720p","Saves data"]];
  const I={
    play:'<path d="M8 5.2v13.6a1.1 1.1 0 0 0 1.7.9l10.6-6.8a1.1 1.1 0 0 0 0-1.8L9.7 4.3A1.1 1.1 0 0 0 8 5.2z" fill="currentColor"/>',
    pause:'<rect x="6" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.4" fill="currentColor"/>',
    vol:'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    mute:'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    gear:'<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19.4 13.1l1.6 1.2-2 3.4-1.9-.7a7.6 7.6 0 0 1-1.9 1.1l-.3 2H11l-.3-2a7.6 7.6 0 0 1-1.9-1.1l-1.9.7-2-3.4 1.6-1.2a7.4 7.4 0 0 1 0-2.2L4.9 9.7l2-3.4 1.9.7a7.6 7.6 0 0 1 1.9-1.1l.3-2h4l.3 2c.7.3 1.3.6 1.9 1.1l1.9-.7 2 3.4-1.6 1.2a7.4 7.4 0 0 1 0 2.2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    fs:'<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    fsx:'<path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    again:'<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

  /* ---------- build controls ---------- */
  box.insertAdjacentHTML("beforeend",`
  <div class="film-ctl">
    <div class="film-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="44" aria-valuenow="0"><i class="film-buf"></i><i class="film-done"></i><b class="film-knob"></b></div>
    <div class="film-row">
      <button type="button" class="film-b film-pp" aria-label="Play">${svg("play")}</button>
      <div class="film-volw"><button type="button" class="film-b film-mute" aria-label="Mute">${svg("vol")}</button><input class="film-vol" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume"></div>
      <span class="film-time">0:00 / 0:44</span>
      <span class="film-sp"></span>
      <div class="film-setw"><button type="button" class="film-b film-gear" aria-label="Settings" aria-haspopup="true" aria-expanded="false">${svg("gear")}<em class="film-badge"></em></button>
        <div class="film-menu" role="menu" hidden><p>Quality</p>${QS.map(([k,l,s])=>`<button type="button" role="menuitemradio" data-q="${k}"><span>${l}</span><small>${s}</small></button>`).join("")}</div></div>
      <button type="button" class="film-b film-fs" aria-label="Full screen">${svg("fs")}</button>
    </div>
  </div>
  <div class="film-end" hidden><button type="button" class="btn film-again">${svg("again")}Watch again</button><a class="btn line film-more" href="#explore">Explore Lil' Grim</a></div>`);
  const $=s=>box.querySelector(s);
  const pp=$(".film-pp"),seek=$(".film-seek"),buf=$(".film-buf"),done=$(".film-done"),knob=$(".film-knob"),time=$(".film-time");
  const muteB=$(".film-mute"),vol=$(".film-vol"),gear=$(".film-gear"),menu=$(".film-menu"),badge=$(".film-badge"),fsB=$(".film-fs"),endC=$(".film-end");
  const veil=document.createElement("div");veil.className="film-veil";document.body.appendChild(veil);
  let q,loaded=false,waiting=false,big=false,anim=null,idleT=0,ended=false,drag=false;

  /* ---------- quality ---------- */
  function pickDefault(){
    try{const s=localStorage.getItem("filmQ");if(s&&QS.some(x=>x[0]===s))return s}catch(e){}
    if(phone.matches)return "720";
    return Math.max(screen.width,screen.height)*(devicePixelRatio||1)>2200?"1440":"1080";
  }
  const url=k=>box.dataset.src.replace("{q}",k);
  function showQ(){menu.querySelectorAll("button").forEach(b=>b.setAttribute("aria-checked",b.dataset.q===q));
    badge.textContent=q==="2160"?"4K":q==="720"?"":"HD";}
  function setQ(k){
    if(k===q)return;q=k;showQ();try{localStorage.setItem("filmQ",k)}catch(e){}
    if(!loaded)return;
    const t=v.currentTime,was=!v.paused;
    v.src=url(k);
    v.addEventListener("loadedmetadata",()=>{try{v.currentTime=t}catch(e){}if(was)go()},{once:true});
  }
  menu.querySelectorAll("button").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();setQ(b.dataset.q);openMenu(false)}));
  function openMenu(on){menu.hidden=!on;gear.setAttribute("aria-expanded",on);box.classList.toggle("film-menu-on",on);
    if(on){const c=menu.querySelector('[aria-checked="true"]');c&&c.focus({preventScroll:true})}}
  gear.addEventListener("click",e=>{e.stopPropagation();openMenu(menu.hidden)});
  document.addEventListener("click",e=>{if(!menu.hidden&&!menu.contains(e.target))openMenu(false)});
  q=pickDefault();showQ();

  /* ---------- zoom out of the page / back in ---------- */
  const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
  const canFs=!!(box.requestFullscreen||box.webkitRequestFullscreen);
  const full={top:"0px",left:"0px",width:"100vw",height:"100vh",borderRadius:"0px"};
  const at=r=>({top:r.top+"px",left:r.left+"px",width:r.width+"px",height:r.height+"px",borderRadius:"20px"});
  function grow(thenFs){
    if(big)return;big=true;
    const r=box.getBoundingClientRect();
    slot.style.height=r.height+"px";
    document.documentElement.classList.add("film-lock");
    box.classList.add("film-big");veil.classList.add("on");setFsIcon();
    anim&&anim.cancel();
    anim=box.animate([at(r),full],{duration:700,easing:EASE});
    anim.onfinish=()=>{anim=null;if(thenFs&&canFs&&big&&!fsEl()){
      const f=box.requestFullscreen||box.webkitRequestFullscreen;
      try{const p=f.call(box,{navigationUI:"hide"});p&&p.then&&p.then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
    }};
    wake();
  }
  function shrink(){
    if(!big)return;big=false;
    if(fsEl()){const x=document.exitFullscreen||document.webkitExitFullscreen;try{const p=x.call(document);p&&p.catch&&p.catch(()=>{})}catch(e){}}
    veil.classList.remove("on");openMenu(false);
    const s=slot.getBoundingClientRect();
    anim&&anim.cancel();
    anim=box.animate([full,at({top:s.top,left:s.left,width:s.width,height:s.height})],{duration:620,easing:EASE});
    anim.onfinish=()=>{anim=null;box.classList.remove("film-big");document.documentElement.classList.remove("film-lock");slot.style.height="";setFsIcon()};
  }
  function onFs(){if(fsEl()===box)box.classList.add("film-fs-on");else{box.classList.remove("film-fs-on");if(big)shrink()}setFsIcon()}
  document.addEventListener("fullscreenchange",onFs);document.addEventListener("webkitfullscreenchange",onFs);
  function setFsIcon(){fsB.innerHTML=svg(big?"fsx":"fs");fsB.setAttribute("aria-label",big?"Exit full screen":"Full screen")}
  fsB.addEventListener("click",()=>{big?shrink():grow(true)});

  /* ---------- playback ---------- */
  function go(){const p=v.play();p&&p.catch&&p.catch(()=>{})}
  function load(){if(loaded)return;loaded=true;v.preload="auto";v.src=url(q)}
  function start(){waiting=false;ended=false;rot.hidden=true;endC.hidden=true;box.classList.remove("film-ask","film-ended");box.classList.add("film-on");load();go();grow(true)}
  play.addEventListener("click",()=>{
    if(phone.matches&&portrait.matches&&!canFs){waiting=true;load();
      /* play+pause inside the tap so the browser lets it start later (with sound) when the phone is turned */
      const p=v.play();if(p&&p.then)p.then(()=>{if(waiting)v.pause()}).catch(()=>{});
      rot.hidden=false;box.classList.add("film-ask");rot.querySelector("button").focus({preventScroll:true});return}
    start();
  });
  rot.querySelector(".film-full").addEventListener("click",start);
  rot.querySelector(".film-here").addEventListener("click",start);
  portrait.addEventListener("change",()=>{if(waiting&&!portrait.matches)start()});
  $(".film-again").addEventListener("click",()=>{try{v.currentTime=0}catch(e){}start()});
  $(".film-more").addEventListener("click",e=>{e.preventDefault();document.getElementById("explore").scrollIntoView({behavior:"smooth",block:"start"})});

  const toggle=()=>{if(!loaded||ended){start();return}v.paused?go():v.pause()};
  pp.addEventListener("click",toggle);
  v.addEventListener("click",()=>{if(!menu.hidden){openMenu(false);return}toggle()});
  v.addEventListener("dblclick",()=>{big?shrink():grow(true)});
  v.addEventListener("play",()=>{pp.innerHTML=svg("pause");pp.setAttribute("aria-label","Pause");box.classList.add("film-on");wake()});
  v.addEventListener("pause",()=>{pp.innerHTML=svg("play");pp.setAttribute("aria-label","Play");wake()});
  v.addEventListener("ended",()=>{ended=true;shrink();box.classList.add("film-ended");endC.hidden=false;
    setTimeout(()=>$(".film-again").focus({preventScroll:true}),650)});

  /* time + seek bar */
  const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
  function paint(){const d=v.duration||44,t=v.currentTime||0,f=Math.min(1,t/d);
    done.style.transform=`scaleX(${f})`;knob.style.left=f*100+"%";
    let b=0;try{for(let i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=t+.5)b=Math.max(b,v.buffered.end(i))}catch(e){}
    buf.style.transform=`scaleX(${Math.min(1,b/d)})`;
    time.textContent=fmt(t)+" / "+fmt(d);seek.setAttribute("aria-valuenow",Math.round(t));seek.setAttribute("aria-valuemax",Math.round(d))}
  ["timeupdate","progress","loadedmetadata","seeking","emptied"].forEach(e=>v.addEventListener(e,paint));
  (function raf(){if(!v.paused&&big)paint();requestAnimationFrame(raf)})();
  const seekTo=e=>{const r=seek.getBoundingClientRect(),f=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));if(v.duration)v.currentTime=f*v.duration;paint()};
  seek.addEventListener("pointerdown",e=>{if(!loaded)return;drag=true;seek.setPointerCapture(e.pointerId);box.classList.add("film-drag");seekTo(e)});
  seek.addEventListener("pointermove",e=>{if(drag)seekTo(e)});
  seek.addEventListener("pointerup",()=>{drag=false;box.classList.remove("film-drag")});
  seek.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();v.currentTime=Math.max(0,Math.min(v.duration||44,v.currentTime+(e.key==="ArrowRight"?5:-5)))}});

  /* volume */
  function showVol(){const lv=v.muted?0:v.volume;muteB.innerHTML=svg(lv===0?"mute":"vol");muteB.setAttribute("aria-label",lv===0?"Unmute":"Mute");vol.value=lv;vol.style.setProperty("--v",lv*100+"%")}
  muteB.addEventListener("click",()=>{v.muted=!v.muted;if(!v.muted&&v.volume===0)v.volume=1;showVol()});
  vol.addEventListener("input",()=>{v.volume=+vol.value;v.muted=+vol.value===0;showVol()});
  v.addEventListener("volumechange",showVol);showVol();

  /* keys while the player has focus or is big */
  addEventListener("keydown",e=>{
    if(!big&&!box.contains(document.activeElement))return;
    if(e.target.closest&&e.target.closest(".film-menu,input"))return;
    if(e.key===" "||e.key==="k"){if(e.target.tagName==="BUTTON"&&e.key===" ")return;e.preventDefault();toggle()}
    else if(e.key==="f"){e.preventDefault();big?shrink():grow(true)}
    else if(e.key==="m"){v.muted=!v.muted}
    else if(e.key==="Escape"&&big&&!fsEl()){e.preventDefault();menu.hidden?shrink():openMenu(false)}
    else if((e.key==="ArrowRight"||e.key==="ArrowLeft")&&(e.target===document.body||e.target===box)&&loaded){e.preventDefault();v.currentTime+=e.key==="ArrowRight"?5:-5}
  });

  /* controls fade away while watching, come back on any movement */
  function wake(){box.classList.remove("film-idle");clearTimeout(idleT);idleT=setTimeout(()=>{if(!v.paused&&menu.hidden&&!drag)box.classList.add("film-idle")},2600)}
  ["pointermove","pointerdown","keydown","focusin"].forEach(t=>box.addEventListener(t,wake));
  setFsIcon();
})();
