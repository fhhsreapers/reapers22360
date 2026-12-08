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

/* Full page fluid background: soft glows that drift slowly behind everything,
   like a screensaver. Pure CSS transforms, so the graphics card does the work. */
function backdrop(){
  if(document.querySelector(".bgfx"))return;
  const b=document.createElement("div");b.className="bgfx";b.setAttribute("aria-hidden","true");
  b.innerHTML="<i></i><i></i><i></i><i></i><i></i>";document.body.prepend(b);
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
  const sel=[".pillar",".num-item",".podcard",".cta h2",".sh h2",".log li",".roster figure",".spec tr",".frame",".gal button",".rev tr","#season","#cur",".contacts li",".actions"];
  const els=document.querySelectorAll(sel.join(","));
  // clip-path hides an element from IntersectionObserver, so clipped items are watched through a stand-in
  const owner=new Map();
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){(owner.get(e.target)||[]).forEach(t=>t.classList.add("in"));owner.delete(e.target);io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -6% 0px"});
  const watch=(el,via)=>{if(!owner.has(via)){owner.set(via,[]);io.observe(via)}owner.get(via).push(el)};
  els.forEach(el=>{if(el.closest(".hero")||el.dataset.in!==undefined)return;el.dataset.in="";const sib=[...el.parentElement.children].indexOf(el);el.style.setProperty("--d",Math.min(sib,6)*.07+"s");
    const clipped=el.matches("h1,h2,.frame,img");watch(el,clipped?el.parentElement:el)});
}

/* 4. Mission: words light up as you scroll through */
function mission(){
  const p=document.getElementById("mission");if(!p||!p.textContent)return;
  p.innerHTML=p.textContent.split(/(\s+)/).map(w=>/\s/.test(w)?w:`<span class="w">${w.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</span>`).join("");
  const ws=[...p.querySelectorAll(".w")];
  const upd=()=>{const r=p.getBoundingClientRect();const prog=(innerHeight*.85-r.top)/(r.height+innerHeight*.35);const n=Math.round(Math.max(0,Math.min(1,prog))*ws.length);ws.forEach((w,i)=>w.classList.toggle("lit",i<n))};
  addEventListener("scroll",upd,{passive:true});upd();
}

/* 5. Marquee: loops, and speeds up with scroll velocity */
function marquee(){
  const tr=document.querySelector(".marquee .track");if(!tr)return;
  tr.innerHTML+=tr.innerHTML+tr.innerHTML;let x=0,v=0,last=scrollY;
  const loop=()=>{const dy=scrollY-last;last=scrollY;v+=(dy*.6-v)*.1;x-=1+Math.abs(v);const w=tr.scrollWidth/3;if(-x>w)x+=w;tr.style.transform=`translateX(${x}px) skewX(${Math.max(-12,Math.min(12,-v*.6))}deg)`;requestAnimationFrame(loop)};loop();
}

/* 6. Count-ups for stats */
function counts(){
  document.querySelectorAll(".spec td.n").forEach(td=>{const raw=td.textContent,mt=raw.match(/^(\D*)([\d,]+)(.*)$/);if(!mt)return;const pre=mt[1],post=mt[3],end=+mt[2].replace(/,/g,"");if(!end)return;td.textContent=pre+"0"+post;
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now();const tick=n=>{const p=Math.min(1,(n-t0)/1400);td.textContent=pre+Math.round(end*(1-(1-p)**4)).toLocaleString()+post;if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}).observe(td)});
}

/* 7. 3D tilt on photos, magnetic buttons */
function tilt(){
  if(!fine)return;
  document.querySelectorAll(".frame,.gal button,.roster img").forEach(el=>{el.classList.add("tilt");
    el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateY(${px*8}deg) rotateX(${-py*8}deg) scale(1.02)`});
    el.addEventListener("pointerleave",()=>el.style.transform="")});
  document.querySelectorAll(".btn").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener("pointerleave",()=>b.style.transform="")});
}


/* 8. Scroll motion: hero parallax, photo parallax, nav that tucks away on scroll down */
function scrollFx(){
  const hero=document.querySelector(".hero"),hw=hero&&hero.querySelector(".wrap"),badge=hero&&hero.querySelector(".badge");
  const par=[...document.querySelectorAll(".frame img,.log img")];par.forEach(i=>i.classList.add("par"));
  const nav=document.querySelector(".nav");let lastY=scrollY,ticking=false;
  const upd=()=>{ticking=false;const y=scrollY,vh=innerHeight;
    if(hw){const k=Math.min(1,y/vh);hw.style.transform=`translate3d(0,${y*.35}px,0)`;hw.style.opacity=1-k*1.1;if(badge)badge.style.transform=`rotate(${y*.08}deg)`}
    for(const i of par){const r=i.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const c=(r.top+r.height/2-vh/2)/vh;i.style.transform=`translate3d(0,${c*-40}px,0) scale(1.12)`}
    if(nav){const d=y-lastY;if(y>200&&d>4)nav.classList.add("tuck");else if(d<-4||y<200)nav.classList.remove("tuck")}lastY=y};
  addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});upd();
}

/* 9. Size motion: the motto grows in as it scrolls through,  */
function sizeFx(){
  const big=[...document.querySelectorAll(".statement .big")],giant=document.querySelector(".giant");if(!big.length&&!giant)return;
  let tk=false;const upd=()=>{tk=false;const vh=innerHeight;
    big.forEach((el,i)=>{const r=el.getBoundingClientRect();const p=Math.max(0,Math.min(1,(vh-r.top)/(vh*.8)));const sc=.55+.45*(1-(1-p)**3);el.style.transform=`scale(${sc}) translateX(${(i?1:-1)*(1-p)*8}%)`;el.style.opacity=.25+.75*p});
    };
  addEventListener("scroll",()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd();
}
/* 10. Big number count ups on the home page */
function bigCounts(){
  document.querySelectorAll(".bignum").forEach(el=>{const raw=el.textContent,mt=raw.match(/^(\D*)([\d,]+)(.*)$/);if(!mt)return;const pre=mt[1],post=mt[3],end=+mt[2].replace(/,/g,"");const plain=el.hasAttribute("data-plain");const start=plain?end-40:0;
    const fmt=n=>plain?String(n):n.toLocaleString();el.textContent=pre+fmt(start)+post;
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now();const tick=n=>{const p=Math.min(1,(n-t0)/1500);el.textContent=pre+fmt(Math.round(start+(end-start)*(1-(1-p)**4)))+post;if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)},{threshold:.4}).observe(el)});
}

function run(){backdrop();hero();const h1=document.querySelector(".hero h1");if(h1)splitTitle(h1);const ph=document.querySelector(".head h1");if(ph)splitTitle(ph);reveals();mission();marquee();counts();tilt();scrollFx();sizeFx();bigCounts()}
document.addEventListener("site:ready",run,{once:true});
})();
