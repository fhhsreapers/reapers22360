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
  const sel=[".pf-card",".pillar",".num-item",".podcard",".cta h2",".sh h2",".log li",".roster figure",".spec tr",".frame",".gal button",".rev tr","#season","#cur",".contacts li",".actions"];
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
/* 3 jelly wobble */ ()=>[[{scale:"1 1"},{scale:"1.25 .75",offset:.15},{scale:".8 1.2",offset:.3},{scale:"1.12 .88",offset:.45},{scale:".93 1.07",offset:.6},{scale:"1.04 .96",offset:.75},{scale:"1 1"}],1000],
/* 4 heartbeat with floating hearts */ ()=>{later(150,()=>pop("♥",{n:7,kind:"float",dist:90,from:"top"}));return[[{scale:1},{scale:1.22,offset:.1,easing:"ease-in"},{scale:1,offset:.2},{scale:1.28,offset:.32,easing:"ease-in"},{scale:1,offset:.45},{scale:1.18,offset:.62},{scale:1,offset:.72},{scale:1}],1600]},
/* 5 peekaboo: vanish and pop back */ ()=>{later(620,()=>pop("✦",{n:8,spread:2,from:"mid",dist:60}));return[[{scale:1,rotate:"0deg"},{scale:1.1,rotate:"-10deg",offset:.1},{scale:0,rotate:"180deg",offset:.3,easing:"ease-in"},{scale:0,rotate:"180deg",offset:.45,easing:up},{scale:1.3,rotate:"360deg",offset:.65},{scale:.9,rotate:"360deg",offset:.8},{scale:1,rotate:"360deg"}],1300]},
/* 6 dizzy circles then a head shake */ ()=>{later(300,()=>pop("✦★✦",{n:5,kind:"float",dist:50,from:"top"}));const k=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI*4,r=18*(1-i/14);k.push({translate:`${Math.cos(a)*r-r}px ${Math.sin(a)*r*.6}px`,rotate:`${Math.sin(a)*14}deg`,offset:i/12*.75})}
  k.push({translate:"6px 0",rotate:"10deg",offset:.82},{translate:"-5px 0",rotate:"-8deg",offset:.88},{translate:"3px 0",rotate:"4deg",offset:.94},{translate:"0 0",rotate:"0deg"});k[0].translate="0 0";return[k,1900]},
/* 7 rocket: launch off the top and drop back in */ ()=>{later(1250,()=>pop("✦",{n:8,dist:60}));return[[{translate:"0 0",scale:"1 1"},{translate:"0 10px",scale:"1.15 .82",offset:.12,easing:"ease-in"},{translate:"0 -700px",scale:".8 1.3",offset:.38},{translate:"0 -700px",scale:"1 1",offset:.5,easing:down},{translate:"0 0",scale:"1.25 .75",offset:.72,easing:up},{translate:"0 -30px",scale:".95 1.05",offset:.84,easing:down},{translate:"0 0",scale:"1 1"}],1700]},
/* 8 coin flip */ ()=>{later(1150,()=>pop("✦",{n:6}));return[[{translate:"0 0",rotate:"y 0deg"},{translate:"0 -120px",rotate:"y 540deg",offset:.45,easing:down},{translate:"0 0",rotate:"y 1080deg",offset:.85},{translate:"0 -10px",rotate:"y 1080deg",offset:.92},{translate:"0 0",rotate:"y 1080deg"}],1400]},
/* 9 nod yes */ ()=>[[{rotate:"x 0deg"},{rotate:"x 40deg",offset:.18},{rotate:"x -10deg",offset:.36},{rotate:"x 40deg",offset:.54},{rotate:"x -6deg",offset:.74},{rotate:"x 0deg"}],1000],
/* 10 shake no */ ()=>[[{translate:"0 0",rotate:"0deg"},{translate:"-14px 0",rotate:"-10deg",offset:.12},{translate:"14px 0",rotate:"10deg",offset:.28},{translate:"-12px 0",rotate:"-8deg",offset:.44},{translate:"10px 0",rotate:"6deg",offset:.6},{translate:"-5px 0",rotate:"-3deg",offset:.78},{translate:"0 0",rotate:"0deg"}],900],
/* 11 sleepy: dozes off, then snaps awake */ ()=>{later(300,()=>pop("zZz",{n:4,kind:"float",dist:80,from:"top",size:16,spread:.4}));later(1900,()=>pop("!",{n:3,from:"top",dist:40,size:22}));return[[{rotate:"0deg",translate:"0 0",scale:"1 1"},{rotate:"-22deg",translate:"-6px 8px",scale:"1 .96",offset:.25,easing:"ease-in-out"},{rotate:"-18deg",translate:"-6px 6px",scale:"1 1",offset:.45},{rotate:"-24deg",translate:"-6px 9px",scale:"1 .95",offset:.65},{rotate:"0deg",translate:"0 -40px",scale:".9 1.15",offset:.78,easing:down},{rotate:"0deg",translate:"0 0",scale:"1.1 .9",offset:.9},{rotate:"0deg",translate:"0 0",scale:"1 1"}],2300]},
/* 12 roll away and roll back */ ()=>{const dx=W()*2,c=b.offsetWidth*Math.PI,deg=dx/c*360;return[[{translate:"0 0",rotate:"0deg"},{translate:`${dx}px 0`,rotate:`${deg}deg`,offset:.42,easing:"ease-in-out"},{translate:`${dx}px 0`,rotate:`${deg+12}deg`,offset:.52},{translate:"0 0",rotate:"0deg",offset:.92,easing:"ease-in-out"},{translate:"0 0",rotate:"0deg"}],2000]},
/* 13 boing spring */ ()=>[[{translate:"0 0",scale:"1 1"},{translate:"0 12px",scale:"1.3 .65",offset:.14},{translate:"0 -60px",scale:".75 1.4",offset:.3},{translate:"0 8px",scale:"1.2 .78",offset:.48},{translate:"0 -26px",scale:".88 1.18",offset:.62},{translate:"0 4px",scale:"1.08 .9",offset:.76},{translate:"0 -8px",scale:".97 1.04",offset:.88},{translate:"0 0",scale:"1 1"}],1300],
/* 14 hiccups */ ()=>{[0,450,900].forEach(m=>later(m+90,()=>pop("!",{n:1,from:"top",kind:"float",dist:40,size:20,spread:.2})));const k=[{translate:"0 0",scale:"1 1",offset:0}];[0,.33,.66].forEach(o=>k.push({translate:"0 -26px",scale:".92 1.1",offset:o+.08,easing:down},{translate:"0 0",scale:"1.08 .92",offset:o+.18},{translate:"0 0",scale:"1 1",offset:o+.3}));k.push({translate:"0 0",scale:"1 1",offset:1});return[k,1400]},
/* 15 pendulum swing */ ()=>[[{rotate:"0deg",transformOrigin:"50% -40%"},{rotate:"38deg",transformOrigin:"50% -40%",offset:.16},{rotate:"-30deg",transformOrigin:"50% -40%",offset:.36},{rotate:"20deg",transformOrigin:"50% -40%",offset:.54},{rotate:"-12deg",transformOrigin:"50% -40%",offset:.7},{rotate:"6deg",transformOrigin:"50% -40%",offset:.84},{rotate:"0deg",transformOrigin:"50% -40%"}],1900],
/* 16 tornado: spins faster, shrinks, then pops big */ ()=>{later(1150,()=>pop("✦♥",{n:12,spread:2,from:"mid",dist:80}));return[[{rotate:"0deg",scale:1},{rotate:"360deg",scale:.9,offset:.3,easing:"ease-in"},{rotate:"1440deg",scale:.35,offset:.7},{rotate:"1440deg",scale:1.35,offset:.82},{rotate:"1440deg",scale:.92,offset:.92},{rotate:"1440deg",scale:1}],1600]},
/* 17 moonwalk */ ()=>{const dx=-W()*1.4;return[[{translate:"0 0",rotate:"0deg"},{translate:`${dx*.25}px 0`,rotate:"-8deg",offset:.15},{translate:`${dx*.5}px 0`,rotate:"4deg",offset:.3},{translate:`${dx*.75}px 0`,rotate:"-8deg",offset:.45},{translate:`${dx}px 0`,rotate:"4deg",offset:.6},{translate:`${dx}px -20px`,rotate:"-360deg",offset:.72},{translate:"0 0",rotate:"-360deg",offset:.92,easing:"ease-in-out"},{translate:"0 0",rotate:"-360deg"}],2100]},
/* 18 confetti party */ ()=>{later(200,()=>pop("✦♥★●",{n:16,spread:2,from:"mid",dist:90,size:16}));later(700,()=>pop("✦♥★",{n:10,spread:2,from:"mid",dist:60,size:14}));return[[{translate:"0 0",rotate:"0deg",scale:1},{translate:"0 -30px",rotate:"-12deg",scale:1.15,offset:.15},{translate:"0 -30px",rotate:"12deg",scale:1.15,offset:.3},{translate:"0 -30px",rotate:"-10deg",scale:1.15,offset:.45},{translate:"0 -30px",rotate:"8deg",scale:1.15,offset:.6},{translate:"0 0",rotate:"0deg",scale:.95,offset:.8,easing:up},{translate:"0 0",rotate:"0deg",scale:1}],1300]},
/* 19 balloon: puffs up then zips around while it deflates */ ()=>{const w=W();return[[{translate:"0 0",scale:1,rotate:"0deg"},{translate:"0 -10px",scale:1.5,rotate:"0deg",offset:.25,easing:"ease-out"},{translate:`${w}px -80px`,scale:1.3,rotate:"40deg",offset:.4},{translate:`${-w*.6}px -120px`,scale:1.1,rotate:"-60deg",offset:.52},{translate:`${w*.5}px -50px`,scale:.95,rotate:"80deg",offset:.64},{translate:`${-w*.3}px -20px`,scale:.85,rotate:"-30deg",offset:.76},{translate:"0 0",scale:.9,rotate:"0deg",offset:.88,easing:up},{translate:"0 0",scale:1,rotate:"0deg"}],2200]},
/* 20 waves hello */ ()=>{later(200,()=>pop(["hi!"],{n:1,kind:"float",from:"top",dist:50,size:20,spread:.1}));return[[{rotate:"0deg",translate:"0 0",transformOrigin:"50% 100%"},{rotate:"18deg",translate:"0 -6px",transformOrigin:"50% 100%",offset:.15},{rotate:"-14deg",translate:"0 -6px",transformOrigin:"50% 100%",offset:.32},{rotate:"18deg",translate:"0 -6px",transformOrigin:"50% 100%",offset:.49},{rotate:"-14deg",translate:"0 -6px",transformOrigin:"50% 100%",offset:.66},{rotate:"6deg",translate:"0 0",transformOrigin:"50% 100%",offset:.83},{rotate:"0deg",translate:"0 0",transformOrigin:"50% 100%"}],1500]},
];
/* order: a shuffled pass through all 20 first, then random, never the same twice in a row */
let st;try{st=JSON.parse(localStorage.logoEgg||"null")}catch(e){}
if(!st||!Array.isArray(st.order)||st.order.length!==T.length){const o=[...T.keys()];for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}st={order:o,i:0,last:-1}}
function next(){let k;if(st.i<st.order.length)k=st.order[st.i++];else{do k=Math.random()*T.length|0;while(k===st.last)}
  st.last=k;try{localStorage.logoEgg=JSON.stringify(st)}catch(e){}return k}
b.addEventListener("click",()=>{if(busy)return;const [kf,d]=T[next()]();
  busy=b.animate(kf,{duration:d,easing:kf.some(f=>f.easing)?"linear":soft});
  const done=()=>{busy=null};busy.onfinish=done;busy.oncancel=done})})();
