/* "Meet Lil' Grim" film on the Robot page.
   Click play: the player grows out of the page and takes over the whole screen (black stage with soft
   light, like the film). Esc, the close button, or the film ending shrinks it back into the page.
   Quality picker (720p to 4K) remembers the choice per browser (localStorage filmQ).
   Upright phones first get a "turn your phone sideways" card; rotating starts the film. */
(function(){
  const box=document.getElementById("film");if(!box)return;
  const slot=box.parentElement,v=box.querySelector("video"),play=box.querySelector(".film-play"),rot=box.querySelector(".film-rotate");
  const qWrap=box.querySelector(".film-q"),qBtns=[...qWrap.querySelectorAll("button")],thumb=qWrap.querySelector(".film-q-thumb");
  const closeB=box.querySelector(".film-x"),growB=box.querySelector(".film-grow");
  const portrait=matchMedia("(orientation: portrait)"),phone=matchMedia("(pointer: coarse) and (max-width: 900px), (pointer: coarse) and (max-height: 500px)");
  const EASE="cubic-bezier(.16,1,.3,1)";
  let q=null,loaded=false,waiting=false,big=false,anim=null,idleT=0;
  const veil=document.createElement("div");veil.className="film-veil";document.body.appendChild(veil);

  /* ---------- quality ---------- */
  function pickDefault(){
    try{const s=localStorage.getItem("filmQ");if(s&&qBtns.some(b=>b.dataset.q===s))return s}catch(e){}
    if(phone.matches)return "720";
    const px=Math.max(screen.width,screen.height)*(devicePixelRatio||1);
    return px>2200?"1440":"1080";
  }
  const url=k=>box.dataset.src.replace("{q}",k);
  function showQ(){qBtns.forEach(b=>{const on=b.dataset.q===q;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1;
    if(on){thumb.style.transform=`translateX(${b.offsetLeft}px)`;thumb.style.width=b.offsetWidth+"px"}})}
  function setQ(k,save){
    if(k===q)return;q=k;showQ();if(save)try{localStorage.setItem("filmQ",k)}catch(e){}
    if(!loaded)return;
    const t=v.currentTime,was=!v.paused;
    v.src=url(k);
    v.addEventListener("loadedmetadata",()=>{try{v.currentTime=t}catch(e){}if(was){const p=v.play();p&&p.catch&&p.catch(()=>{})}},{once:true});
  }
  qBtns.forEach((b,i)=>{
    b.addEventListener("click",()=>{setQ(b.dataset.q,true);wake()});
    b.addEventListener("keydown",e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;e.preventDefault();
      const n=qBtns[Math.max(0,Math.min(qBtns.length-1,i+d))];n.focus();setQ(n.dataset.q,true)});
  });
  q=pickDefault();showQ();

  /* ---------- take over the screen ---------- */
  const R=box=>getComputedStyle(box).borderRadius;
  const full={top:"0px",left:"0px",width:"100vw",height:"100vh",borderRadius:"0px"};
  const at=r=>({top:r.top+"px",left:r.left+"px",width:r.width+"px",height:r.height+"px",borderRadius:"20px"});
  function grow(){
    if(big)return;big=true;
    const r=box.getBoundingClientRect();
    slot.style.height=r.height+"px";
    document.documentElement.classList.add("film-lock");
    box.classList.add("film-big");veil.classList.add("on");
    anim&&anim.cancel();
    anim=box.animate([at(r),full],{duration:720,easing:EASE});
    anim.onfinish=()=>{anim=null;showQ()};
    closeB.focus({preventScroll:true});wake();
  }
  function shrink(){
    if(!big)return;big=false;
    veil.classList.remove("on");
    if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
    const s=slot.getBoundingClientRect();
    anim&&anim.cancel();
    anim=box.animate([full,at({top:s.top,left:s.left,width:s.width,height:s.height})],{duration:620,easing:EASE});
    anim.onfinish=()=>{anim=null;box.classList.remove("film-big");document.documentElement.classList.remove("film-lock");slot.style.height="";showQ();
      (loaded?growB:play).focus({preventScroll:true})};
  }

  /* ---------- playback ---------- */
  function load(){if(loaded)return;loaded=true;v.preload="auto";v.src=url(q);}
  function start(){waiting=false;rot.hidden=true;box.classList.remove("film-ask");box.classList.add("film-on");load();v.controls=true;
    const p=v.play();if(p&&p.catch)p.catch(()=>{});grow();}
  function goFull(){
    start();
    const go=box.requestFullscreen||box.webkitRequestFullscreen;
    try{if(go){const r=go.call(box);if(r&&r.then)r.then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{});}
      else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();}catch(e){}
  }
  play.addEventListener("click",()=>{
    if(phone.matches&&portrait.matches){waiting=true;load();
      /* play+pause inside the tap so the browser lets it start later (with sound) when the phone is turned */
      const p=v.play();if(p&&p.then)p.then(()=>{if(waiting)v.pause()}).catch(()=>{});
      rot.hidden=false;box.classList.add("film-ask");rot.querySelector("button").focus({preventScroll:true});return}
    start();
  });
  rot.querySelector(".film-full").addEventListener("click",goFull);
  rot.querySelector(".film-here").addEventListener("click",start);
  portrait.addEventListener("change",()=>{if(waiting&&!portrait.matches)start()});
  growB.addEventListener("click",()=>{grow();if(v.paused){const p=v.play();p&&p.catch&&p.catch(()=>{})}});
  closeB.addEventListener("click",shrink);
  addEventListener("keydown",e=>{if(e.key==="Escape"&&big){e.preventDefault();shrink()}});
  addEventListener("resize",showQ);
  v.addEventListener("ended",()=>{
    shrink();box.classList.remove("film-on");v.controls=false;
    v.removeAttribute("src");v.load();loaded=false;
  });
  v.addEventListener("play",()=>box.classList.add("film-on"));

  /* controls fade away while watching, come back on any movement */
  function wake(){box.classList.remove("film-idle");clearTimeout(idleT);idleT=setTimeout(()=>{if(!v.paused&&big)box.classList.add("film-idle")},2600)}
  ["pointermove","pointerdown","keydown","focusin"].forEach(t=>box.addEventListener(t,wake));
  v.addEventListener("pause",wake);v.addEventListener("play",wake);
})();
