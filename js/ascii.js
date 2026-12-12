/* ASCII field test (home page only). Turn it on or off with "asciiTest" in data/site.json.
   A wheat field swaying under a shaded moon, drawn as plain text. Three stacked <pre>
   layers (dim, red, bright) get new text each frame: no canvas, no blur, and no layout
   reads per frame (the character size is measured once, and again on resize). */
(()=>{
function start(){
  const box=document.querySelector("[data-ascii]");if(!box||box.hidden)return;
  const stage=box.querySelector(".asc-stage"),L=[...stage.querySelectorAll("pre")];
  let C=0,R=0,cw=8,ch=14,vis=false,last=0,t=0,px=-999,py=-999,pxs=-999,pys=-999;
  const ROWS=()=>innerWidth<700?26:34;
  /* per column data that does not change between frames */
  let stalk=[],stars=[];
  function measure(){
    const p=document.createElement("pre");p.className="asc-l";p.style.cssText="position:absolute;inset:auto;top:0;left:0;visibility:hidden";p.textContent="M".repeat(50);stage.appendChild(p);
    const r=p.getBoundingClientRect();cw=r.width/50;ch=r.height;p.remove();
    C=Math.max(30,Math.floor(stage.clientWidth/cw));R=ROWS();stage.style.height=(R*ch)+"px";
    let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    stalk=[];for(let x=0;x<C;x++)stalk.push({h:.30+.14*rnd()+.06*Math.sin(x*.21),ph:rnd()*6.28,head:rnd()<.8});
    stars=[];const n=Math.round(C*R*.012);for(let i=0;i<n;i++)stars.push({x:rnd()*C|0,y:rnd()*R*.55|0,p:rnd()*6.28,c:rnd()<.25?"*":rnd()<.5?"+":"."});
  }
  const RAMP=" .:-=+*%#@";
  function frame(now){
    requestAnimationFrame(frame);
    if(!vis||document.hidden){last=now;return}
    if(now-last<33)return;/* about 30 fps is plenty for text and kind to slow laptops */
    const k=Math.min(3,(now-(last||now))/33);last=now;t+=k*.033;
    pxs+=(px-pxs)*.15*k;pys+=(py-pys)*.15*k;
    const g=[[],[],[]];/* dim, red, bright */
    const grid=new Array(C*R).fill(" "),lay=new Uint8Array(C*R);
    const put=(x,y,c,l)=>{x=Math.round(x);if(x<0||x>=C||y<0||y>=R)return;const i=y*C+x;grid[i]=c;lay[i]=l};
    /* stars twinkle */
    for(const s of stars){const b=Math.sin(t*1.7+s.p);if(b>-.2)put(s.x,s.y,b>.75?s.c:".",b>.85?2:0)}
    /* moon: a lit sphere, characters picked from a density ramp */
    const mx=C*.78,my=R*.26,mr=Math.min(R*.2,C*.09);
    const lx=-.55,ly=-.35,lz=.76;
    for(let y=Math.floor(my-mr);y<=my+mr;y++)for(let x=Math.floor(mx-mr*2.1);x<=mx+mr*2.1;x++){
      const dx=(x-mx)/(mr*2.05),dy=(y-my)/mr,d=dx*dx+dy*dy;if(d>1)continue;
      const dz=Math.sqrt(1-d);let v=dx*lx+dy*ly+dz*lz;
      v+=.06*Math.sin(dx*9+t*.3)*Math.cos(dy*7);/* soft crater texture */
      v=Math.max(0,Math.min(.999,v*1.05));const c=RAMP[Math.floor(v*RAMP.length)];
      if(c!==" ")put(x,y,c,v>.62?2:v>.3?1:0)}
    /* rolling hill line */
    const base=R-1;
    for(let x=0;x<C;x++){const hy=Math.round(R*.62+Math.sin(x*.05+.8)*1.6+Math.sin(x*.13)*.7);put(x,hy,x%3?"-":"~",0)}
    /* wheat: each column is a stalk that leans with the wind; gusts roll across as bright waves */
    for(let x=0;x<C;x++){
      const s=stalk[x],w=Math.sin(x*.075-t*1.5+s.ph*.15)*.6+Math.sin(x*.021-t*.55)*.55;
      let push=0;const dx=x-pxs;if(Math.abs(dx)<12&&pys>R*.4)push=Math.sign(dx)*(1-Math.abs(dx)/12)*2.2;
      const lean=w*1.6+push,H=Math.round(R*s.h),gust=w>.55;
      for(let i=0;i<H;i++){
        const f=i/H,ox=lean*f*f,y=base-i;
        const sl=lean*f*2;const c=sl>.5?"/":sl<-.5?"\\":"|";
        put(x+ox,y,c,f>.55&&gust?1:0)}
      if(s.head){const ox=lean,y=base-H;put(x+ox,y,gust?"#":"%",gust?2:1);put(x+ox,y-1,"^",1)}
    }
    /* sparks drifting up out of the field */
    for(let i=0;i<14;i++){const sp=i*.618%1,yy=(sp*R*.8+t*(2+i%4))%(R*.8);
      put(C*((i*.137+.05)%1)+Math.sin(t+i)*2,Math.round(R-2-yy),i%3?"·":"*",yy>R*.6?0:2)}
    /* build the three layer strings */
    for(let y=0;y<R;y++){for(let l=0;l<3;l++){const row=g[l];for(let x=0;x<C;x++){const i=y*C+x;row.push(lay[i]===l&&grid[i]!==" "?grid[i]:" ")}row.push("\n")}}
    for(let l=0;l<3;l++)L[l].textContent=g[l].join("");
  }
  measure();
  let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(measure,150)});
  new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(stage);
  stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();px=(e.clientX-r.left)/cw;py=(e.clientY-r.top)/ch});
  stage.addEventListener("pointerleave",()=>{px=py=-999});
  requestAnimationFrame(frame);
}
document.addEventListener("site:ready",start,{once:true});
})();
