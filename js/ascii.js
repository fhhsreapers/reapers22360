/* ASCII field test (home page only). Turn it on or off with "asciiTest" in data/site.json.
   A wheat field swaying under a shaded moon, drawn with tiny text characters. Every cell gets a
   brightness, which picks both the character (from a density ramp) and its shade of red.
   Drawn on one canvas by stamping characters from a prebuilt sheet: no blur, no per frame
   layout reads, about 30 fps, and it pauses when it is off screen. */
(()=>{
function start(){
  const box=document.querySelector("[data-ascii]");if(!box||box.hidden)return;
  const stage=box.querySelector(".asc-stage"),cv=document.createElement("canvas");stage.appendChild(cv);
  const x=cv.getContext("2d",{alpha:false});
  const RAMP=" .'`,:;-~=+*ox%#&@";
  const COLS=["#1a0a0d","#3a1017","#5e141f","#8a1523","#b3101e","#d42638","#ef4a5a","#ff8a94","#ffd2d6"];
  const GL=RAMP+"|/\\",NL=RAMP.length,NG=GL.length,NC=COLS.length,BAR=NL,FW=NL+1,BK=NL+2;
  let C=0,R=0,cw=4,ch=7,dpr=1,vis=false,last=0,t=0,px=-999,py=-999,pxs=-999,pys=-999,sheet,V,O,S=[],stars=[];
  function build(){
    const small=innerWidth<700,fs=small?6:8;
    dpr=(devicePixelRatio||1)>=1.5?2:1;/* whole pixels keep the tiny characters crisp */
    x.font=`600 ${fs}px ui-monospace,Consolas,"Cascadia Mono",Menlo,monospace`;cw=small?4:5;ch=small?6:8;
    const W=stage.clientWidth,H=Math.round(Math.min(innerHeight*.56,small?420:520));
    C=Math.floor(W/cw);R=Math.floor(H/ch);stage.style.height=H+"px";
    cv.width=W*dpr|0;cv.height=H*dpr|0;cv.style.width=W+"px";cv.style.height=H+"px";
    /* character sheet: one row per color, one column per ramp character */
    sheet=document.createElement("canvas");sheet.width=Math.ceil(NG*cw*dpr);sheet.height=Math.ceil(NC*ch*dpr);
    const g=sheet.getContext("2d");g.scale(dpr,dpr);g.font=x.font;g.textBaseline="middle";g.textAlign="center";
    for(let c=0;c<NC;c++){g.fillStyle=COLS[c];for(let i=1;i<NG;i++)g.fillText(GL[i],i*cw+cw/2,c*ch+ch/2+.5)}
    V=new Float32Array(C*R);O=new Uint8Array(C*R);
    let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    S=[];for(let i=0;i<C;i++)S.push({h:.26+.12*rnd()+.05*Math.sin(i*.07),ph:rnd()*6.28,head:rnd()<.55});
    stars=[];const n=Math.round(C*R*.004);for(let i=0;i<n;i++)stars.push({x:rnd()*C|0,y:rnd()*R*.5|0,p:rnd()*6.28,b:.35+rnd()*.6});
  }
  const add=(i,j,v,o=0)=>{i=Math.round(i);if(i<0||i>=C||j<0||j>=R)return;const k=j*C+i;if(v>V[k]||o){V[k]=Math.max(v,V[k]);O[k]=o}};
  function scene(){
    V.fill(0);O.fill(0);
    const mx=C*.74,my=R*.3,mr=R*.24,ar=ch/cw;/* ar keeps the moon round */
    /* sky: faint gradient, slow drifting haze, glow around the moon */
    for(let j=0;j<R*.75;j++){const gy=(1-j/R)*.07;for(let i=0;i<C;i++){
      const hz=Math.sin(i*.031+t*.12+Math.sin(j*.11+t*.07)*1.8)*Math.sin(j*.17-t*.05+i*.007);
      const dx=(i-mx)/ar,dy=j-my,d=Math.sqrt(dx*dx+dy*dy)/mr;
      V[j*C+i]=gy+Math.max(0,hz)*.05+(d>1?.22*Math.exp(-(d-1)*2.2):0)}}
    for(const s of stars){const b=Math.sin(t*1.6+s.p);if(b>0)add(s.x,s.y,s.b*b)}
    /* moon: a lit sphere with soft craters */
    const lx=-.6,ly=-.45,lz=.66;
    for(let j=Math.floor(my-mr);j<=my+mr;j++)for(let i=Math.floor(mx-mr*ar);i<=mx+mr*ar;i++){
      const dx=(i-mx)/(mr*ar),dy=(j-my)/mr,d=dx*dx+dy*dy;if(d>1)continue;
      const dz=Math.sqrt(1-d);let v=dx*lx+dy*ly+dz*lz;
      const cr=Math.sin(dx*11+1)*Math.sin(dy*9-2)+Math.sin(dx*23+dy*17)*.4;
      v=.12+Math.max(0,v)*.85-(cr>.75?.16:0);add(i,j,Math.min(.98,v))}
    /* two rolling hills */
    for(let i=0;i<C;i++){
      const h1=R*.56+Math.sin(i*.018+.6)*R*.05+Math.sin(i*.047)*R*.015;
      const h2=R*.66+Math.sin(i*.026+2.3)*R*.04;
      for(let j=Math.max(0,h1|0);j<R;j++){const k=j*C+i;V[k]=.1+.06*Math.sin(i*.4+j*.9)*(j<h1+1?2:1)+(j<h1+1?.12:0)}
      for(let j=Math.max(0,h2|0);j<R;j++){const k=j*C+i;V[k]=.13+(j<h2+1?.14:0)}}
    /* wheat: every column is a stalk leaning with the wind; gusts roll through as bright waves */
    const base=R-1;
    for(let i=0;i<C;i++){
      const s=S[i],w=Math.sin(i*.035-t*1.4+s.ph*.2)*.6+Math.sin(i*.011-t*.5)*.6+Math.sin(i*.09-t*2.3)*.12;
      let push=0;const dx=i-pxs;if(pys>R*.35&&Math.abs(dx)<26)push=Math.sign(dx)*(1-Math.abs(dx)/26)*7;
      const lean=w*5+push,H=R*s.h,gust=Math.max(0,w-.35);
      for(let q=0;q<H;q++){const f=q/H,sl=lean*2*f/H;add(i+lean*f*f,base-q,.3+f*.3+gust*f*.5,sl>.35?FW:sl<-.35?BK:BAR)}
      if(s.head){const hx=i+lean,hy=base-H;for(let q=0;q<5;q++)add(hx+lean*.05*q,hy-q*.8|0,.55+gust*.45-q*.04)}
    }
    /* sparks drifting up */
    for(let n=0;n<26;n++){const yy=((n*.618%1)*R*.85+t*(3+n%5))%(R*.85);
      add(C*((n*.137+.03)%1)+Math.sin(t*.9+n)*4,Math.round(R-2-yy),yy>R*.65?.35:.7)}
  }
  function draw(){
    x.setTransform(1,0,0,1,0,0);x.fillStyle="#030304";x.fillRect(0,0,cv.width,cv.height);
    const sw=cw*dpr,sh=ch*dpr;
    for(let j=0;j<R;j++)for(let i=0;i<C;i++){const v=V[j*C+i];if(v<.04)continue;
      const li=O[j*C+i]||Math.min(NL-1,1+(v*(NL-1))|0),ci=Math.min(NC-1,(v*NC)|0);
      x.drawImage(sheet,li*sw,ci*sh,sw,sh,i*sw,j*sh,sw,sh)}
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(!vis||document.hidden){last=now;return}
    if(now-last<33)return;
    const k=Math.min(3,(now-(last||now))/33);last=now;t+=k*.033;
    pxs+=(px-pxs)*.15*k;pys+=(py-pys)*.15*k;scene();draw();
  }
  build();
  let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(build,150)});
  new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(stage);
  stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();px=(e.clientX-r.left)/cw;py=(e.clientY-r.top)/ch});
  stage.addEventListener("pointerleave",()=>{px=py=-999});
  requestAnimationFrame(frame);
}
document.addEventListener("site:ready",start,{once:true});
})();
