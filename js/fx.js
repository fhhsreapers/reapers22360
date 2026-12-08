/* Visual effects. Everything here is decoration: the site works without it,
   and it switches itself off for people who ask for reduced motion. */
(()=>{
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(pointer: fine)").matches;
if(RM)return;
document.documentElement.classList.add("fx-on");

/* 1. Hero: live blueprint grid that lights up around the cursor, with rising sparks */
function hero(){
  const h=document.querySelector(".hero");if(!h)return;
  const c=document.createElement("canvas");c.setAttribute("aria-hidden","true");h.prepend(c);
  const x=c.getContext("2d");let W,H,dpr,mx=-999,my=-999,tx=-999,ty=-999,t=0,vis=true;
  const sparks=[];
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=h.clientWidth;H=h.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};
  size();addEventListener("resize",size);
  h.addEventListener("pointermove",e=>{const r=h.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top});
  h.addEventListener("pointerleave",()=>{tx=ty=-999});
  new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(h);
  const G=48;
  function frame(){
    requestAnimationFrame(frame);if(!vis)return;t+=1/60;
    // idle drift: a slow orbit when there's no cursor
    const ix=W*.62+Math.cos(t*.35)*W*.22,iy=H*.4+Math.sin(t*.5)*H*.18;
    const gx=tx>-999?tx:ix,gy=ty>-999?ty:iy;mx+=(gx-mx)*.08;my+=(gy-my)*.08;
    x.clearRect(0,0,W,H);
    const R=Math.max(260,W*.28);
    for(let px=0;px<=W;px+=G){const d=Math.abs(px-mx);const a=.05+.5*Math.max(0,1-d/R)**2;x.strokeStyle=`rgba(240,48,63,${a})`;x.lineWidth=px%(G*4)?1:1.4;x.beginPath();x.moveTo(px+.5,0);x.lineTo(px+.5,H);x.stroke()}
    for(let py=0;py<=H;py+=G){const d=Math.abs(py-my);const a=.05+.5*Math.max(0,1-d/R)**2;x.strokeStyle=`rgba(240,48,63,${a})`;x.lineWidth=py%(G*4)?1:1.4;x.beginPath();x.moveTo(0,py+.5);x.lineTo(W,py+.5);x.stroke()}
    // glow pool
    const g=x.createRadialGradient(mx,my,0,mx,my,R);g.addColorStop(0,"rgba(240,48,63,.22)");g.addColorStop(1,"rgba(240,48,63,0)");x.fillStyle=g;x.fillRect(0,0,W,H);
    // crosshair node at nearest intersection
    const nx=Math.round(mx/G)*G,ny=Math.round(my/G)*G;x.strokeStyle="rgba(255,120,130,.9)";x.lineWidth=1.5;x.beginPath();x.arc(nx,ny,7+Math.sin(t*4)*2,0,7);x.stroke();
    // sparks
    if(sparks.length<70&&Math.random()<.6)sparks.push({x:Math.random()*W,y:H+10,v:.4+Math.random()*1.4,r:.6+Math.random()*1.8,w:Math.random()*6});
    for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.y-=s.v;s.x+=Math.sin(t*2+s.w)*.4;const a=Math.min(1,s.y/H)*.9;x.fillStyle=`rgba(255,${80+s.r*40|0},90,${a})`;x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill();if(s.y<-10)sparks.splice(i,1)}
  }
  frame();
}

/* 2. Title "decode": letters scramble into place */
function decode(el,delay=0){
  const glyphs="01<>/#*+=ΔΣ{}[]";
  const nodes=[];const walk=n=>{for(const k of [...n.childNodes]){if(k.nodeType===3&&k.textContent.trim()){nodes.push(k)}else if(k.nodeType===1)walk(k)}};walk(el);
  const finals=nodes.map(n=>n.textContent);const total=finals.join("").length;let start=null;
  const step=ts=>{start??=ts+delay;const p=Math.max(0,(ts-start)/1100);let idx=0;
    nodes.forEach((n,k)=>{n.textContent=[...finals[k]].map(ch=>{const i=idx++;if(ch===" ")return " ";return p*total*1.15>i+Math.random()*3?ch:glyphs[Math.random()*glyphs.length|0]}).join("")});
    if(p<1.2)requestAnimationFrame(step);else nodes.forEach((n,k)=>n.textContent=finals[k])};
  requestAnimationFrame(step);
}

/* 3. Scroll reveals with variety: headings wipe, images un-mask, rows rise in a stagger */
function reveals(){
  const sel=[".head h1",".sh h2",".log li",".roster figure",".spec tr",".frame",".gal button",".rev tr","#season","#cur",".contacts li",".actions"];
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
  document.querySelectorAll(".spec td.n").forEach(td=>{const end=+td.textContent.replace(/,/g,"");if(!end)return;td.textContent="0";
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now();const tick=n=>{const p=Math.min(1,(n-t0)/1400);td.textContent=Math.round(end*(1-(1-p)**4)).toLocaleString();if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}).observe(td)});
}

/* 7. 3D tilt on photos, magnetic buttons */
function tilt(){
  if(!fine)return;
  document.querySelectorAll(".frame,.gal button,.roster img").forEach(el=>{el.classList.add("tilt");
    el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateY(${px*8}deg) rotateX(${-py*8}deg) scale(1.02)`});
    el.addEventListener("pointerleave",()=>el.style.transform="")});
  document.querySelectorAll(".btn").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener("pointerleave",()=>b.style.transform="")});
}

function run(){hero();const h1=document.querySelector(".hero h1");if(h1)decode(h1,250);const ph=document.querySelector(".head h1");if(ph)decode(ph,0);reveals();mission();marquee();counts();tilt()}
document.addEventListener("site:ready",run,{once:true});
})();
