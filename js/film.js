/* "Meet Lil' Grim" film on the Robot page.
   Click to play. Phones/small screens get the lighter 720p file, everything else 1080p.
   On a phone held upright, tapping play first shows a "turn your phone sideways" card:
   rotating starts the film, or they can go full screen or play it upright. */
(function(){
  const box=document.getElementById("film");if(!box)return;
  const v=box.querySelector("video"),play=box.querySelector(".film-play"),rot=box.querySelector(".film-rotate");
  const portrait=matchMedia("(orientation: portrait)"),phone=matchMedia("(pointer: coarse) and (max-width: 900px), (pointer: coarse) and (max-height: 500px)");
  let loaded=false,waiting=false;
  function load(){if(loaded)return;loaded=true;
    const small=phone.matches||Math.min(screen.width,screen.height)<=720;
    v.src=small?box.dataset.small:box.dataset.big;}
  function start(){waiting=false;rot.hidden=true;box.classList.remove("film-ask");box.classList.add("film-on");load();v.controls=true;
    const p=v.play();if(p&&p.catch)p.catch(()=>{});}
  function full(){
    const el=v,go=el.requestFullscreen||el.webkitRequestFullscreen;
    start();
    try{if(go){const r=go.call(el);if(r&&r.then)r.then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{});}
      else if(el.webkitEnterFullscreen)el.webkitEnterFullscreen();}catch(e){}
  }
  play.addEventListener("click",()=>{
    if(phone.matches&&portrait.matches){waiting=true;load();
      /* play+pause inside the tap so the browser lets it start later (with sound) when the phone is turned */
      const p=v.play();if(p&&p.then)p.then(()=>{if(waiting)v.pause()}).catch(()=>{});
      rot.hidden=false;box.classList.add("film-ask");rot.querySelector("button").focus({preventScroll:true});return}
    start();
  });
  rot.querySelector(".film-full").addEventListener("click",full);
  rot.querySelector(".film-here").addEventListener("click",start);
  portrait.addEventListener("change",()=>{
    if(waiting&&!portrait.matches){start();setTimeout(()=>box.scrollIntoView({block:"end",behavior:"smooth"}),250)}
  });
  v.addEventListener("ended",()=>{box.classList.remove("film-on");v.controls=false;
    if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
    v.removeAttribute("src");v.load();loaded=false;play.focus({preventScroll:true});});
  v.addEventListener("play",()=>box.classList.add("film-on"));
})();
