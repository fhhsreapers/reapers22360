/* Visual effects. Everything here is decoration: the site works without it.
   Motion stays on even when the computer reports reduced motion (Windows turns
   that on when "Animation effects" is off), but it is gentler there. */
(()=>{
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(pointer: fine)").matches;
document.documentElement.classList.add("fx-on");

/* 1. Hero: warm embers drifting up over the photo */
function hero(){
  const h=document.querySelector(".hero");if(!h)return;
  const c=document.createElement("canvas");c.setAttribute("aria-hidden","true");h.querySelector(".shade").after(c);
  const x=c.getContext("2d");let W,H,dpr,t=0,last=0,vis=true;const sparks=[];
  /* one glowing ember drawn once, then stamped: far cheaper than shadowBlur every frame */
  const sp=document.createElement("canvas");sp.width=sp.height=32;const g=sp.getContext("2d");
  const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,"rgba(255,220,170,1)");gr.addColorStop(.25,"rgba(255,140,70,.9)");gr.addColorStop(1,"rgba(255,80,40,0)");g.fillStyle=gr;g.fillRect(0,0,32,32);
  const size=()=>{dpr=Math.min(1.25,devicePixelRatio||1);W=h.clientWidth;H=h.clientHeight;c.width=W*dpr|0;c.height=H*dpr|0;x.setTransform(dpr,0,0,dpr,0,0)};
  size();addEventListener("resize",size);new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(h);
  function frame(now){requestAnimationFrame(frame);if(!vis||document.hidden){last=now;return}
    const k=Math.min(3,(now-(last||now))/16.7);last=now;t+=k/60;x.clearRect(0,0,W,H);
    if(sparks.length<60&&Math.random()<.5*k)sparks.push({x:Math.random()*W,y:H+10,v:.35+Math.random()*1.1,r:3+Math.random()*6,w:Math.random()*6});
    for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.y-=s.v*k;s.x+=Math.sin(t*1.6+s.w)*.35*k;
      x.globalAlpha=Math.max(0,Math.min(1,s.y/H))*.85;x.drawImage(sp,s.x-s.r,s.y-s.r,s.r*2,s.r*2);if(s.y<-10)sparks.splice(i,1)}
    x.globalAlpha=1}
  requestAnimationFrame(frame);
}

/* Page screensaver: soft glow blobs and slow floating shapes (rings, rounded
   squares, triangles, gears, sparkles) spread down the whole page, so they
   scroll with the content instead of staying stuck to the screen. The canvas
   only ever draws what is on screen, and pauses when the tab is hidden. */
function backdrop(){
  if(document.querySelector(".bgfx"))return;
  const b=document.createElement("div");b.className="bgfx";b.setAttribute("aria-hidden","true");document.body.prepend(b);
  const c=document.createElement("canvas");c.className="bgfx-c";c.setAttribute("aria-hidden","true");document.body.prepend(c);
  const x=c.getContext("2d");let W,H,D,dpr,last=0,shapes=[];
  const kinds=["ring","square","tri","gear","dot","plus","ring","square","gear","tri"];
  const light=()=>document.documentElement.dataset.theme==="light";
  function build(){
    D=Math.max(document.documentElement.scrollHeight,innerHeight);b.style.height=D+"px";
    /* glow blobs: about one every 700px of page */
    const nb=Math.max(3,Math.round(D/700));
    if(b.children.length!==nb){b.innerHTML="";for(let i=0;i<nb;i++){const e=document.createElement("i");
      e.style.top=((i+.5)/nb*100)+"%";e.style.left=(i%2?55+Math.random()*25:-10+Math.random()*25)+"%";
      e.style.animationDuration=(26+Math.random()*16)+"s";e.style.animationDelay=(-Math.random()*30)+"s";
      e.className="b"+(i%3);b.append(e)}}
    const want=Math.min(70,Math.round(W*D/95000));
    while(shapes.length<want){const r=W<700?14+Math.random()*30:18+Math.random()*46,sp=.12+Math.random()*.26,a=Math.random()*6.28;
      shapes.push({k:kinds[shapes.length%kinds.length],x:Math.random()*W,y:Math.random()*D,r,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,rot:Math.random()*6.28,vr:(Math.random()-.5)*.006,red:Math.random()<.6,ph:Math.random()*6.28})}
    shapes.length=want;for(const s of shapes){if(s.y>D)s.y=Math.random()*D;if(s.x>W)s.x=Math.random()*W}
  }
  const size=()=>{dpr=Math.min(1.25,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*dpr|0;c.height=H*dpr|0;x.setTransform(dpr,0,0,dpr,0,0);build()};
  size();addEventListener("resize",size);new ResizeObserver(()=>{const d=document.documentElement.scrollHeight;if(Math.abs(d-D)>40)build()}).observe(document.body);
  function draw(s,y,t,L){x.save();x.translate(s.x,y);x.rotate(s.rot);
    const pulse=.75+.25*Math.sin(t*.6+s.ph);
    const col=s.red?(L?`rgba(200,16,46,${.22*pulse})`:`rgba(230,40,56,${.38*pulse})`):(L?`rgba(18,19,22,${.10*pulse})`:`rgba(255,255,255,${.13*pulse})`);
    x.strokeStyle=col;x.fillStyle=col;x.lineWidth=Math.max(1.5,s.r*.07);x.lineJoin=x.lineCap="round";const r=s.r;
    if(s.k==="ring"){x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.beginPath();x.arc(0,0,r*.45,0,7);x.globalAlpha=.35;x.fill()}
    else if(s.k==="square"){x.beginPath();x.roundRect?x.roundRect(-r*.8,-r*.8,r*1.6,r*1.6,r*.4):x.rect(-r*.8,-r*.8,r*1.6,r*1.6);x.stroke()}
    else if(s.k==="tri"){x.beginPath();for(let i=0;i<3;i++){const a=i*2.094-1.571;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()}
    else if(s.k==="gear"){const n=8;x.beginPath();for(let i=0;i<n*2;i++){const a0=i*Math.PI/n,R=i%2?r*.78:r;x.arc(0,0,R,a0+.08,a0+Math.PI/n-.08)}x.closePath();x.stroke();x.beginPath();x.arc(0,0,r*.3,0,7);x.stroke()}
    else if(s.k==="dot"){x.globalAlpha=.6;x.beginPath();x.arc(0,0,r*.5,0,7);x.fill()}
    else{const q=r*.5;x.beginPath();x.moveTo(-q,0);x.lineTo(q,0);x.moveTo(0,-q);x.lineTo(0,q);x.stroke()}
    x.restore()}
  function frame(now){requestAnimationFrame(frame);if(document.hidden){last=now;return}
    const k=Math.min(3,(now-(last||now))/16.7);last=now;const t=now/1000,sy=scrollY,L=light();x.clearRect(0,0,W,H);
    for(const s of shapes){s.x+=s.vx*k;s.y+=s.vy*k;s.rot+=s.vr*k;
      if(s.x<-s.r){s.x=-s.r;s.vx=Math.abs(s.vx)}if(s.x>W+s.r){s.x=W+s.r;s.vx=-Math.abs(s.vx)}
      if(s.y<0){s.y=0;s.vy=Math.abs(s.vy)}if(s.y>D){s.y=D;s.vy=-Math.abs(s.vy)}
      const y=s.y-sy;if(y>-s.r-10&&y<H+s.r+10)draw(s,y,t,L)}}
  requestAnimationFrame(frame);
}

/* 2. Titles: each word's letters slide up out of a mask, staggered and quick */
function splitTitle(el){
  let i=0;
  const walk=n=>{for(const k of [...n.childNodes]){
    if(k.nodeType===3){const frag=document.createDocumentFragment();
      k.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){frag.append(w);return}
        const word=document.createElement("span");word.className="split";
        [...w].forEach(ch=>{const c=document.createElement("i");c.textContent=ch;c.style.setProperty("--i",i++);word.append(c)});frag.append(word)});
      k.replaceWith(frag)}
    else if(k.nodeType===1)walk(k)}};
  if(!el.hasAttribute("aria-label"))el.setAttribute("aria-label",el.textContent);walk(el);
}

/* 3. Scroll reveals with variety: headings wipe, images un-mask, rows rise in a stagger */
function reveals(){
  const sel=[".pf-card",".pillar",".num-item",".podcard",".cta h2",".sh h2",".log li",".roster figure",".spec tr",".frame",".gal button",".rev tr","#season","#cur",".contacts li",".actions",".lg-card",".lg-aw"];
  const els=document.querySelectorAll(sel.join(","));
  // clip-path hides an element from IntersectionObserver, so clipped items are watched through a stand-in
  const owner=new Map();
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){(owner.get(e.target)||[]).forEach(t=>t.classList.add("in"));owner.delete(e.target);io.unobserve(e.target)}}),{threshold:0,rootMargin:"0px 0px 8% 0px"});
  const watch=(el,via)=>{if(!owner.has(via)){owner.set(via,[]);io.observe(via)}owner.get(via).push(el)};
  els.forEach(el=>{if(el.closest(".hero")||el.dataset.in!==undefined)return;el.dataset.in="";const sib=[...el.parentElement.children].indexOf(el);el.style.setProperty("--d",Math.min(sib,4)*.04+"s");
    const clipped=el.matches("h1,h2,.frame,img");watch(el,clipped?el.parentElement:el)});
}

/* 4. Mission: words light up as you scroll through */
function mission(){
  const p=document.getElementById("mission");if(!p||!p.textContent)return;
  p.innerHTML=p.textContent.split(/(\s+)/).map(w=>/\s/.test(w)?w:`<span class="w">${w.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</span>`).join("");
  const ws=[...p.querySelectorAll(".w")];
  onSmooth((y,off)=>{const r=p.getBoundingClientRect();const prog=(innerHeight*1.02-r.top-off)/(innerHeight*.45);const n=Math.round(Math.max(0,Math.min(1,prog))*ws.length);ws.forEach((w,i)=>w.classList.toggle("lit",i<n))});
}

/* 5. Marquee: loops, and speeds up with scroll velocity */
function marquee(){
  const tr=document.querySelector(".marquee .track");if(!tr)return;
  tr.innerHTML+=tr.innerHTML+tr.innerHTML;let x=0,v=0,lastY=scrollY,lt=0,w=tr.scrollWidth/3,vis=true;
  addEventListener("resize",()=>w=tr.scrollWidth/3);new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(tr.parentElement);
  const loop=now=>{requestAnimationFrame(loop);const k=Math.min(3,(now-(lt||now))/16.7);lt=now;if(!vis||document.hidden)return;
    const dy=scrollY-lastY;lastY=scrollY;v+=(dy*.6-v)*.04*k;x-=(1+Math.abs(v))*k;if(-x>w)x+=w;
    tr.style.transform=`translate3d(${x}px,0,0) skewX(${Math.max(-12,Math.min(12,-v*.6))}deg)`};
  requestAnimationFrame(loop);
}

/* 6. Count-ups for stats */
function counts(){
  document.querySelectorAll(".spec td.n").forEach(td=>{const raw=td.textContent,mt=raw.match(/^(\D*)([\d,]+)(.*)$/);if(!mt)return;const pre=mt[1],post=mt[3],end=+mt[2].replace(/,/g,"");if(!end)return;td.textContent=pre+"0"+post;
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now();const tick=n=>{const p=Math.min(1,(n-t0)/800);td.textContent=pre+Math.round(end*(1-(1-p)**4)).toLocaleString()+post;if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}).observe(td)});
}

/* 7. 3D tilt on photos, magnetic buttons */
function tilt(){
  if(!fine)return;
  document.querySelectorAll(".btn").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener("pointerleave",()=>b.style.transform="")});
}


/* 8. Scroll motion: hero parallax, photo parallax, nav that tucks away on scroll down */
/* Smoothed scroll: scroll driven effects follow an eased copy of the scroll
   position, so bursty mouse wheel scrolling glides to a stop instead of
   jumping and halting. */
const smooth={y:scrollY,fns:[],run:false,last:0};
function onSmooth(fn){smooth.fns.push(fn);fn(smooth.y,0);if(!smooth.bound){smooth.bound=true;
  const tick=now=>{const dt=Math.min(64,now-(smooth.last||now));smooth.last=now;
    const d=scrollY-smooth.y;smooth.y+=d*(1-Math.exp(-dt/140));if(Math.abs(d)<.3)smooth.y=scrollY;
    const off=scrollY-smooth.y;for(const f of smooth.fns)f(smooth.y,off);
    if(smooth.y!==scrollY)requestAnimationFrame(tick);else{smooth.run=false;smooth.last=0}};
  const kick=()=>{if(!smooth.run){smooth.run=true;requestAnimationFrame(tick)}};
  addEventListener("scroll",kick,{passive:true});addEventListener("resize",kick)}}
function scrollFx(){
  const hero=document.querySelector(".hero"),hw=hero&&hero.querySelector(".wrap"),badge=hero&&hero.querySelector(".badge");
  const par=[];
  onSmooth((y,off)=>{const vh=innerHeight;
    if(hw&&y<vh*1.2){const k=Math.min(1,y/vh);hw.style.transform=`translate3d(0,${y*.35}px,0)`;hw.style.opacity=Math.max(0,1-k*1.1);if(badge)badge.style.transform=`rotate(${y*.08}deg)`}
    for(const i of par){const r=i.parentElement.getBoundingClientRect();const top=r.top+off;if(top+r.height<0||top>vh)continue;const c=(top+r.height/2-vh/2)/vh;i.style.transform=`translate3d(0,${c*-40}px,0) scale(1.12)`}});
  const nav=document.querySelector(".nav");let lastY=scrollY;
  if(nav)addEventListener("scroll",()=>{const y=scrollY,d=y-lastY;if(y>200&&d>4)nav.classList.add("tuck");else if(d<-4||y<200)nav.classList.remove("tuck");lastY=y},{passive:true});
}

/* 9. Size motion: the motto grows in as it scrolls through,  */
function sizeFx(){
  const big=[...document.querySelectorAll(".statement .big")],mx=big.map(()=>0),giant=document.querySelector(".giant");if(!big.length&&!giant)return;
  onSmooth((y,off)=>{const vh=innerHeight;
    if(giant){const r=giant.getBoundingClientRect();const top=r.top+off;if(top<vh&&top+r.height>0){const c=(top-vh/2)/vh;giant.style.transform=`translate3d(${c*-3}%,0,0)`}}
    big.forEach((el,i)=>{if(mx[i]>=1)return;const r=el.getBoundingClientRect();const top=r.top+off;const p=mx[i]=Math.max(mx[i],Math.max(0,Math.min(1,(vh-top)/(vh*.8))));const sc=.55+.45*(1-(1-p)**3);el.style.transform=`scale(${sc}) translateX(${(i?1:-1)*(1-p)*8}%)`;el.style.opacity=.25+.75*p})});
}
/* 10. Big number count ups on the home page */
function bigCounts(){
  document.querySelectorAll(".bignum").forEach(el=>{const raw=el.textContent,mt=raw.match(/^(\D*)([\d,]+)(.*)$/);if(!mt)return;const pre=mt[1],post=mt[3],end=+mt[2].replace(/,/g,"");const plain=el.hasAttribute("data-plain");const start=plain?end-40:0;
    const fmt=n=>plain?String(n):n.toLocaleString();el.textContent=pre+fmt(start)+post;
    let busy=0;const play=()=>{if(busy)return;busy=1;const t0=performance.now();const tick=n=>{const p=Math.min(1,(n-t0)/850);el.textContent=pre+fmt(Math.round(start+(end-start)*(1-(1-p)**4)))+post;if(p<1)requestAnimationFrame(tick);else busy=0};requestAnimationFrame(tick)};
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();play()},{threshold:0}).observe(el);
    const card=el.closest(".num-item");if(card){const go=()=>{card.classList.remove("pop");void card.offsetWidth;card.classList.add("pop");play()};card.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")go()});card.addEventListener("click",go);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}})}});
}

function run(){backdrop();hero();const h1=document.querySelector(".hero h1");if(h1)splitTitle(h1);const ph=document.querySelector(".head h1");if(ph)splitTitle(ph);reveals();mission();marquee();counts();tilt();scrollFx();sizeFx();bigCounts()}
document.addEventListener("site:ready",run,{once:true});
})();
/* Easter egg: click the home logo for one of 20 little tricks (v0.60). The first 20 clicks
   (remembered in this browser) all show different tricks; after that it picks at random but
   never the same trick twice in a row. */
(()=>{const b=document.querySelector(".hero .badge");if(!b||!b.animate)return;let busy=null;const timers=[];
const up="cubic-bezier(.2,.75,.35,1)",down="cubic-bezier(.6,0,.85,.4)",soft="cubic-bezier(.3,.7,.2,1)";
const later=(ms,f)=>timers.push(setTimeout(f,ms));
/* little symbols that pop out of the logo. kind: "burst" flies outward, "float" drifts up */
function pop(chars,{n=6,kind="burst",dist=50,from="bottom",size=18,spread=1}={}){
  const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=from==="top"?r.top+6:from==="mid"?r.top+r.height/2:r.bottom-4;
  for(let i=0;i<n;i++){const s=document.createElement("span");s.className="logo-pop";s.textContent=chars[i%chars.length];s.style.left=cx+"px";s.style.top=cy+"px";s.style.fontSize=size+"px";document.body.appendChild(s);
    let kf;if(kind==="float"){const ox=(Math.random()-.5)*r.width*.8*spread,dy=dist+Math.random()*30;
      kf=[{translate:`calc(-50% + ${ox}px) -50%`,scale:.4,opacity:0},{translate:`calc(-50% + ${ox+8}px) calc(-50% - ${dy*.4}px)`,scale:1,opacity:1,offset:.3},{translate:`calc(-50% + ${ox-6}px) calc(-50% - ${dy}px)`,scale:.8,opacity:0}]}
    else{const a=spread>=2?Math.PI*2*i/n+Math.random()*.4:Math.PI*(1.05+.9*i/Math.max(1,n-1))+(Math.random()-.5)*.25,d=dist+Math.random()*26;
      kf=[{translate:"-50% -50%",scale:.3,opacity:1},{translate:`calc(-50% + ${Math.cos(a)*d}px) calc(-50% + ${Math.sin(a)*d}px)`,scale:1,opacity:1,offset:.55},{translate:`calc(-50% + ${Math.cos(a)*d*1.2}px) calc(-50% + ${Math.sin(a)*d*1.2+14}px)`,scale:.6,opacity:0}]}
    s.animate(kf,{duration:kind==="float"?1300+Math.random()*400:700+Math.random()*200,delay:kind==="float"?i*120:0,easing:soft,fill:"backwards"}).onfinish=()=>s.remove()}}
const W=()=>Math.min(90,innerWidth*.14);
/* each trick returns [keyframes, duration] and may schedule pops */
const T=[
/* 1 hop away and back */ ()=>{const d=Math.random()<.5?-1:1,dx=d*W()*.8;later(720,()=>pop("✦♥✦"));later(1150,()=>pop("✦♥",{n:8,dist:70}));return[[
  {translate:"0 0",scale:"1 1",rotate:"0deg",easing:"ease-out"},{translate:"0 8px",scale:"1.18 .78",rotate:`${-8*d}deg`,offset:.1,easing:up},
  {translate:`${dx*.5}px -110px`,scale:".9 1.14",rotate:`${190*d}deg`,offset:.32,easing:down},{translate:`${dx}px 0`,scale:"1.22 .8",rotate:`${360*d}deg`,offset:.48,easing:"ease-out"},
  {translate:`${dx}px 0`,scale:"1 1",rotate:`${360*d}deg`,offset:.53,easing:up},{translate:`${dx*.5}px -46px`,scale:".95 1.07",rotate:`${346*d}deg`,offset:.65,easing:down},
  {translate:"0 0",scale:"1.12 .88",rotate:`${360*d}deg`,offset:.77,easing:up},{translate:"0 -12px",scale:"1 1.02",rotate:`${368*d}deg`,offset:.85,easing:down},
  {translate:"0 0",scale:"1.05 .95",rotate:`${354*d}deg`,offset:.91},{translate:"0 0",scale:"1 1",rotate:`${360*d}deg`}],1500]},
/* 2 big triple spin */ ()=>{later(1250,()=>pop("✦",{n:10,dist:70,spread:2,from:"mid"}));return[[{rotate:"0deg",scale:1},{rotate:"-25deg",scale:.85,offset:.12},{rotate:"1080deg",scale:1.25,offset:.8},{rotate:"1080deg",scale:1}],1600]},
/* 3 jelly hop: squishy bounces up, then wobbles */ ()=>{later(700,()=>pop("✦",{n:6}));return[[{translate:"0 0",scale:"1 1",easing:"ease-out"},{translate:"0 10px",scale:"1.3 .7",offset:.1,easing:up},{translate:"0 -70px",scale:".8 1.25",offset:.28,easing:down},{translate:"0 0",scale:"1.35 .65",offset:.45},{translate:"0 -6px",scale:".85 1.15",offset:.56},{translate:"0 0",scale:"1.15 .85",offset:.67},{translate:"0 0",scale:".94 1.06",offset:.78},{translate:"0 0",scale:"1.04 .96",offset:.89},{translate:"0 0",scale:"1 1"}],1300]},
/* 4 heartbeat: thumps, floats up on a heart cloud, drifts back down */ ()=>{later(100,()=>pop("♥",{n:9,kind:"float",dist:110,from:"top"}));return[[{scale:1,translate:"0 0",rotate:"0deg"},{scale:1.25,offset:.08,easing:"ease-in"},{scale:1,offset:.16},{scale:1.3,offset:.26,easing:"ease-in"},{scale:1,translate:"0 0",offset:.36,easing:"ease-in-out"},{scale:1.1,translate:"14px -60px",rotate:"10deg",offset:.56,easing:"ease-in-out"},{scale:1.1,translate:"-14px -50px",rotate:"-10deg",offset:.74,easing:"ease-in-out"},{scale:1,translate:"0 0",rotate:"0deg",offset:.92},{scale:1,translate:"0 0",rotate:"0deg"}],1900]},
/* 5 peekaboo: vanish and pop back */ ()=>{later(620,()=>pop("✦",{n:8,spread:2,from:"mid",dist:60}));return[[{scale:1,rotate:"0deg"},{scale:1.1,rotate:"-10deg",offset:.1},{scale:0,rotate:"180deg",offset:.3,easing:"ease-in"},{scale:0,rotate:"180deg",offset:.45,easing:up},{scale:1.3,rotate:"360deg",offset:.65},{scale:.9,rotate:"360deg",offset:.8},{scale:1,rotate:"360deg"}],1300]},
/* 6 dizzy circles then a head shake */ ()=>{later(300,()=>pop("✦★✦",{n:5,kind:"float",dist:50,from:"top"}));const k=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI*4,r=18*(1-i/14);k.push({translate:`${Math.cos(a)*r-r}px ${Math.sin(a)*r*.6}px`,rotate:`${Math.sin(a)*14}deg`,offset:i/12*.75})}
  k.push({translate:"6px 0",rotate:"10deg",offset:.82},{translate:"-5px 0",rotate:"-8deg",offset:.88},{translate:"3px 0",rotate:"4deg",offset:.94},{translate:"0 0",rotate:"0deg"});k[0].translate="0 0";return[k,1900]},
/* 7 rocket: launch off the top and drop back in */ ()=>{later(1250,()=>pop("✦",{n:8,dist:60}));return[[{translate:"0 0",scale:"1 1"},{translate:"0 10px",scale:"1.15 .82",offset:.12,easing:"ease-in"},{translate:"0 -700px",scale:".8 1.3",offset:.38},{translate:"0 -700px",scale:"1 1",offset:.5,easing:down},{translate:"0 0",scale:"1.25 .75",offset:.72,easing:up},{translate:"0 -30px",scale:".95 1.05",offset:.84,easing:down},{translate:"0 0",scale:"1 1"}],1700]},
/* 8 coin flip */ ()=>{later(1150,()=>pop("✦",{n:6}));return[[{translate:"0 0",rotate:"y 0deg"},{translate:"0 -120px",rotate:"y 540deg",offset:.45,easing:down},{translate:"0 0",rotate:"y 1080deg",offset:.85},{translate:"0 -10px",rotate:"y 1080deg",offset:.92},{translate:"0 0",rotate:"y 1080deg"}],1400]},
/* 9 nod yes, then a happy hop */ ()=>{later(1000,()=>pop("✦♥",{n:6}));return[[{rotate:"x 0deg",translate:"0 0"},{rotate:"x 45deg",translate:"0 6px",offset:.14},{rotate:"x -15deg",translate:"0 -8px",offset:.28},{rotate:"x 45deg",translate:"0 6px",offset:.42},{rotate:"x 0deg",translate:"0 0",offset:.52,easing:up},{rotate:"x 0deg",translate:"0 -70px",offset:.7,easing:down},{rotate:"x 0deg",translate:"0 0",offset:.86},{rotate:"x 0deg",translate:"0 -8px",offset:.93},{rotate:"x 0deg",translate:"0 0"}],1300]},
/* 10 shake no, then storms off and stomps back */ ()=>{const w=W();return[[{translate:"0 0",rotate:"0deg"},{translate:"-14px 0",rotate:"-12deg",offset:.08},{translate:"14px 0",rotate:"12deg",offset:.16},{translate:"-12px 0",rotate:"-10deg",offset:.24},{translate:"10px 0",rotate:"8deg",offset:.32},{translate:"0 0",rotate:"0deg",offset:.38},{translate:`${w*.5}px -18px`,rotate:"10deg",offset:.48},{translate:`${w}px 0`,rotate:"0deg",offset:.56},{translate:`${w}px 0`,rotate:"-15deg",offset:.64},{translate:`${w*.66}px -20px`,rotate:"-6deg",offset:.72},{translate:`${w*.33}px 0`,rotate:"6deg",offset:.8},{translate:"0 -20px",rotate:"-6deg",offset:.88},{translate:"0 0",rotate:"0deg"}],1700]},
/* 11 sleepy: dozes off, then snaps awake */ ()=>{later(300,()=>pop("zZz",{n:4,kind:"float",dist:80,from:"top",size:16,spread:.4}));later(1900,()=>pop("!",{n:3,from:"top",dist:40,size:22}));return[[{rotate:"0deg",translate:"0 0",scale:"1 1"},{rotate:"-22deg",translate:"-6px 8px",scale:"1 .96",offset:.25,easing:"ease-in-out"},{rotate:"-18deg",translate:"-6px 6px",scale:"1 1",offset:.45},{rotate:"-24deg",translate:"-6px 9px",scale:"1 .95",offset:.65},{rotate:"0deg",translate:"0 -40px",scale:".9 1.15",offset:.78,easing:down},{rotate:"0deg",translate:"0 0",scale:"1.1 .9",offset:.9},{rotate:"0deg",translate:"0 0",scale:"1 1"}],2300]},
/* 12 roll, bonk a wall, get dizzy, then race back with a flip */ ()=>{const dx=W()*2,c=b.offsetWidth*Math.PI,deg=dx/c*360;later(560,()=>pop("✦★",{n:5,kind:"float",from:"top",dist:50}));later(1500,()=>pop("✦♥",{n:8,dist:65}));return[[
  {translate:"0 0",rotate:"0deg",scale:"1 1",easing:"ease-in"},{translate:`${dx*.5}px -26px`,rotate:`${deg*.5}deg`,offset:.16},{translate:`${dx}px 0`,rotate:`${deg}deg`,scale:"1 1",offset:.28},
  {translate:`${dx+6}px 0`,rotate:`${deg}deg`,scale:".7 1.1",offset:.32},{translate:`${dx-20}px -14px`,rotate:`${deg-20}deg`,scale:"1.05 .95",offset:.4},
  {translate:`${dx-20}px 0`,rotate:`${deg-8}deg`,scale:"1 1",offset:.48},{translate:`${dx-20}px 0`,rotate:`${deg+8}deg`,offset:.55},{translate:`${dx-20}px 0`,rotate:`${deg-6}deg`,offset:.6,easing:"ease-in"},
  {translate:`${dx*.4}px 0`,rotate:"360deg",offset:.74,easing:up},{translate:`${dx*.15}px -90px`,rotate:"-20deg",scale:".9 1.1",offset:.85,easing:down},{translate:"0 0",rotate:"0deg",scale:"1.2 .8",offset:.94},{translate:"0 0",rotate:"0deg",scale:"1 1"}],2100]},
/* 13 boing spring */ ()=>[[{translate:"0 0",scale:"1 1"},{translate:"0 12px",scale:"1.3 .65",offset:.14},{translate:"0 -60px",scale:".75 1.4",offset:.3},{translate:"0 8px",scale:"1.2 .78",offset:.48},{translate:"0 -26px",scale:".88 1.18",offset:.62},{translate:"0 4px",scale:"1.08 .9",offset:.76},{translate:"0 -8px",scale:".97 1.04",offset:.88},{translate:"0 0",scale:"1 1"}],1300],
/* 14 hiccups */ ()=>{[0,450,900].forEach(m=>later(m+90,()=>pop("!",{n:1,from:"top",kind:"float",dist:40,size:20,spread:.2})));const k=[{translate:"0 0",scale:"1 1",offset:0}];[0,.33,.66].forEach(o=>k.push({translate:"0 -26px",scale:".92 1.1",offset:o+.08,easing:down},{translate:"0 0",scale:"1.08 .92",offset:o+.18},{translate:"0 0",scale:"1 1",offset:o+.3}));k.push({translate:"0 0",scale:"1 1",offset:1});return[k,1400]},
/* 15 pendulum swing that ends in a loop the loop */ ()=>{const o="50% -40%";later(1500,()=>pop("✦",{n:8,spread:2,from:"mid"}));return[[{rotate:"0deg",transformOrigin:o},{rotate:"40deg",transformOrigin:o,offset:.14},{rotate:"-50deg",transformOrigin:o,offset:.3},{rotate:"70deg",transformOrigin:o,offset:.46},{rotate:"-90deg",transformOrigin:o,offset:.6,easing:"ease-in"},{rotate:"270deg",transformOrigin:o,offset:.8},{rotate:"350deg",transformOrigin:o,offset:.9},{rotate:"360deg",transformOrigin:o}],2000]},
/* 16 tornado: spins faster, shrinks, then pops big */ ()=>{later(1150,()=>pop("✦♥",{n:12,spread:2,from:"mid",dist:80}));return[[{rotate:"0deg",scale:1},{rotate:"360deg",scale:.9,offset:.3,easing:"ease-in"},{rotate:"1440deg",scale:.35,offset:.7},{rotate:"1440deg",scale:1.35,offset:.82},{rotate:"1440deg",scale:.92,offset:.92},{rotate:"1440deg",scale:1}],1600]},
/* 17 moonwalk */ ()=>{const dx=-W()*1.4;return[[{translate:"0 0",rotate:"0deg"},{translate:`${dx*.25}px 0`,rotate:"-8deg",offset:.15},{translate:`${dx*.5}px 0`,rotate:"4deg",offset:.3},{translate:`${dx*.75}px 0`,rotate:"-8deg",offset:.45},{translate:`${dx}px 0`,rotate:"4deg",offset:.6},{translate:`${dx}px -20px`,rotate:"-360deg",offset:.72},{translate:"0 0",rotate:"-360deg",offset:.92,easing:"ease-in-out"},{translate:"0 0",rotate:"-360deg"}],2100]},
/* 18 confetti party */ ()=>{later(200,()=>pop("✦♥★●",{n:16,spread:2,from:"mid",dist:90,size:16}));later(700,()=>pop("✦♥★",{n:10,spread:2,from:"mid",dist:60,size:14}));return[[{translate:"0 0",rotate:"0deg",scale:1},{translate:"0 -30px",rotate:"-12deg",scale:1.15,offset:.15},{translate:"0 -30px",rotate:"12deg",scale:1.15,offset:.3},{translate:"0 -30px",rotate:"-10deg",scale:1.15,offset:.45},{translate:"0 -30px",rotate:"8deg",scale:1.15,offset:.6},{translate:"0 0",rotate:"0deg",scale:.95,offset:.8,easing:up},{translate:"0 0",rotate:"0deg",scale:1}],1300]},
/* 19 balloon: puffs up then zips around while it deflates */ ()=>{const w=W();return[[{translate:"0 0",scale:1,rotate:"0deg"},{translate:"0 -10px",scale:1.5,rotate:"0deg",offset:.25,easing:"ease-out"},{translate:`${w}px -80px`,scale:1.3,rotate:"40deg",offset:.4},{translate:`${-w*.6}px -120px`,scale:1.1,rotate:"-60deg",offset:.52},{translate:`${w*.5}px -50px`,scale:.95,rotate:"80deg",offset:.64},{translate:`${-w*.3}px -20px`,scale:.85,rotate:"-30deg",offset:.76},{translate:"0 0",scale:.9,rotate:"0deg",offset:.88,easing:up},{translate:"0 0",scale:1,rotate:"0deg"}],2200]},
/* 20 waves hello, hops over, and bows */ ()=>{later(150,()=>pop(["hi!"],{n:1,kind:"float",from:"top",dist:50,size:20,spread:.1}));const o="50% 100%",w=W()*.6;return[[{rotate:"0deg",translate:"0 0",transformOrigin:o},{rotate:"20deg",translate:"0 -10px",transformOrigin:o,offset:.1},{rotate:"-16deg",translate:"0 -10px",transformOrigin:o,offset:.2},{rotate:"20deg",translate:"0 -10px",transformOrigin:o,offset:.3},{rotate:"-16deg",translate:"0 -10px",transformOrigin:o,offset:.4},{rotate:"0deg",translate:"0 0",transformOrigin:o,offset:.46,easing:up},{rotate:"20deg",translate:`${w*.5}px -60px`,transformOrigin:o,offset:.56,easing:down},{rotate:"0deg",translate:`${w}px 0`,transformOrigin:o,offset:.64},{rotate:"40deg",translate:`${w}px 0`,transformOrigin:o,offset:.74},{rotate:"0deg",translate:`${w}px 0`,transformOrigin:o,offset:.8,easing:up},{rotate:"-15deg",translate:`${w*.5}px -40px`,transformOrigin:o,offset:.9,easing:down},{rotate:"0deg",translate:"0 0",transformOrigin:o}],2000]},
];
/* order: a shuffled pass through all 20 first, then random, never the same twice in a row */
let st;try{st=JSON.parse(localStorage.logoEgg||"null")}catch(e){}
if(!st||!Array.isArray(st.order)||st.order.length!==T.length){const o=[...T.keys()];for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}st={order:o,i:0,last:-1}}
function next(){let k;if(st.i<st.order.length)k=st.order[st.i++];else{do k=Math.random()*T.length|0;while(k===st.last)}
  st.last=k;try{localStorage.logoEgg=JSON.stringify(st)}catch(e){}return k}
/* first visit hint: a little hand drawn "click me!" arrow beside the logo, gone after the first click */
let hint=null;
try{if(!localStorage.logoHintDone){hint=document.createElement("span");hint.className="logo-hint";hint.setAttribute("aria-hidden","true");
  hint.innerHTML='<svg fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="lh-a"/><path class="lh-h"/><text x="78" y="28" class="lh-t" stroke="none" fill="currentColor">click &amp; drag me!</text><path class="lh-u" d="M80 36C110 40 160 40 214 33"/></svg>';
  b.after(hint);
  /* the arrow is worked out from the logo's real size so it always points at the middle of the circle */
  const place=()=>{const bw=b.offsetWidth,hw=hint.offsetWidth||230,sc=hw/230;
    hint.style.left=(b.offsetLeft+bw-6)+"px";hint.style.top=(b.offsetTop-26)+"px";
    const svg=hint.querySelector("svg");svg.setAttribute("viewBox","0 0 230 70");
    const cx=(-bw/2+6)/sc,cy=(b.offsetHeight/2+26)/sc,Sx=72,Sy=22;
    let ux=Sx-cx,uy=Sy-cy;const ul=Math.hypot(ux,uy);ux/=ul;uy/=ul;{const r=-.55,c=Math.cos(r),s=Math.sin(r);[ux,uy]=[ux*c-uy*s,ux*s+uy*c]}/* tip comes in from a bit above for a hand drawn curve */
    const rr=(bw/2+12)/sc,Ex=cx+ux*rr,Ey=cy+uy*rr,Cx=Ex+ux*44,Cy=Ey+uy*44;
    hint.querySelector(".lh-a").setAttribute("d",`M${Sx} ${Sy}Q${Cx.toFixed(1)} ${Cy.toFixed(1)} ${(Ex+ux*12).toFixed(1)} ${(Ey+uy*12).toFixed(1)}L${Ex.toFixed(1)} ${Ey.toFixed(1)}`);
    /* arrowhead: two short strokes angled back from the tip along the line to the center */
    const dx=-ux,dy=-uy,h=(a)=>[Ex-(dx*Math.cos(a)-dy*Math.sin(a))*12,Ey-(dx*Math.sin(a)+dy*Math.cos(a))*12];
    const [ax,ay]=h(.6),[bx,by]=h(-.6);
    hint.querySelector(".lh-h").setAttribute("d",`M${ax.toFixed(1)} ${ay.toFixed(1)}L${Ex.toFixed(1)} ${Ey.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`)};
  place();addEventListener("resize",place);addEventListener("load",place)}}catch(e){}
function hintDone(){if(!hint)return;try{localStorage.logoHintDone=1}catch(e){}const h=hint;hint=null;h.classList.add("bye");setTimeout(()=>h.remove(),600)}
function trick(){hintDone();if(busy)busy.cancel();timers.forEach(clearTimeout);timers.length=0;const [kf,d]=T[next()]();
  busy=b.animate(kf,{duration:d,easing:kf.some(f=>f.easing)?"linear":soft});const me=busy;me.onfinish=()=>{if(busy===me)busy=null}}
/* grab and fling: drag the logo, let go, it bounces around the hero, then hops home */
b.setAttribute("draggable","false");b.addEventListener("dragstart",e=>e.preventDefault());
let drag=null,fly=0;
b.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();hintDone();
  const r=b.getBoundingClientRect(),h=b.closest(".hero").getBoundingClientRect();cancelAnimationFrame(fly);
  if(busy){busy.cancel();busy=null}timers.forEach(clearTimeout);timers.length=0;
  drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:0,y:0,moved:false,hist:[],box:{l:h.left-r.left,r:h.right-r.right,t:h.top-r.top,b:h.bottom-r.bottom},ang:0};
  b.setPointerCapture(e.pointerId)});
b.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  if(!drag.moved){drag.moved=true;b.classList.add("grabbed")}
  drag.x=dx;drag.y=dy;const now=performance.now();drag.hist.push([now,dx,dy]);while(drag.hist.length>5)drag.hist.shift();
  const vx=drag.hist.length>1?(dx-drag.hist[0][1])/Math.max(16,now-drag.hist[0][0]):0;drag.ang+=(vx*25-drag.ang)*.3;
  b.style.translate=`${dx}px ${dy}px`;b.style.rotate=`${drag.ang}deg`;b.style.scale="1.12"});
function release(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;b.classList.remove("grabbed");
  if(!d.moved){trick();return}
  const now=performance.now(),h0=d.hist[0]||[now,d.x,d.y],dt=Math.max(16,now-h0[0]);
  let x=d.x,y=d.y,vx=(d.x-h0[1])/dt*1000,vy=(d.y-h0[2])/dt*1000,ang=d.ang,last=now,t0=now,sq=0;
  const sp=Math.hypot(vx,vy);if(sp>4000){vx*=4000/sp;vy*=4000/sp}
  const B=d.box,G=2600,E=.62;
  function step(n){const dt=Math.min(.033,(n-last)/1000);last=n;vy+=G*dt;x+=vx*dt;y+=vy*dt;ang+=vx*dt*.9;
    let hit=false;
    if(x<B.l){x=B.l;vx=-vx*E;hit=true}if(x>B.r){x=B.r;vx=-vx*E;hit=true}
    if(y<B.t){y=B.t;vy=-vy*E;hit=true}if(y>B.b){y=B.b;vy=-vy*E;vx*=.85;hit=true}
    if(hit&&Math.hypot(vx,vy)>300){sq=1;pop("✦",{n:3,from:"mid",dist:30,size:14})}
    sq*=.8;b.style.translate=`${x}px ${y}px`;b.style.rotate=`${ang}deg`;b.style.scale=`${1+sq*.15} ${1-sq*.15}`;
    const slow=Math.hypot(vx,vy)<120&&y>=B.b-1;
    if(n-t0>2200||(slow&&n-t0>500))home(x,y,ang);else fly=requestAnimationFrame(step)}
  fly=requestAnimationFrame(step)}
function home(x,y,ang){b.style.translate=b.style.rotate=b.style.scale="";const a=((ang%360)+540)%360-180;
  const peak=Math.min(y,0)-90;
  busy=b.animate([{translate:`${x}px ${y}px`,rotate:`${a}deg`,scale:"1 1",easing:"ease-out"},{translate:`${x}px ${y+6}px`,rotate:`${a*.5}deg`,scale:"1.2 .8",offset:.12,easing:up},
    {translate:`${x*.5}px ${peak}px`,rotate:`${a<0?-200:200}deg`,scale:".9 1.12",offset:.5,easing:down},{translate:"0 0",rotate:`${a<0?-360:360}deg`,scale:"1.2 .82",offset:.8},{translate:"0 -10px",rotate:`${a<0?-360:360}deg`,scale:"1 1",offset:.9},{translate:"0 0",rotate:`${a<0?-360:360}deg`,scale:"1 1"}],{duration:1100});
  const me=busy;me.onfinish=()=>{if(busy===me)busy=null};later(880,()=>pop("♥✦",{n:8,dist:60}))}
b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);
b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();trick()}});
})();
