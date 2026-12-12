/* Team page background made of tiny text characters (switch: "asciiTeamBg" in data/site.json).
   Soft drifting red mist, a moon at the top, fireflies that wander over to your cursor, ripples
   when you click, and a wheat field swaying along the bottom of the page. The scene is laid out
   on the whole page and scrolls with it. Text areas are measured once (and on resize) so the
   characters stay quiet behind names and roles. One canvas, characters stamped from a prebuilt
   sheet, about 24 fps, no blur, no layout reads per frame. */
(()=>{
function start(){
  if(document.body.dataset.page!=="about"||!document.documentElement.classList.contains("asc-bg"))return;
  const cv=document.createElement("canvas");cv.className="ascbg";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);
  const x=cv.getContext("2d");
  const RAMP=" .'`,:;-~=+*ox%#&@",GL=RAMP+"|/\\",NL=RAMP.length,NG=GL.length,BAR=NL,FW=NL+1,BK=NL+2;
  const DARK=["#16080b","#260b10","#3a1017","#541420","#781523","#a3111f","#d42638","#ff6b78","#ffc9ce"];
  const LITE=["#efe2e0","#e7cfcc","#ddb6b3","#cf9893","#bd7470","#a94a4a","#9c1b26","#8a0f1c","#6e0814"];
  const NC=DARK.length;
  let MB=0,C=0,R=0,cw=6,ch=10,dpr=1,W=0,H=0,PH=0,last=0,t=0,sheet,V,O,quiet=[],mx=-1e4,my=-1e4,flies=[],rip=[],wheat=[],vis=true;
  function build(){
    const small=innerWidth<700;cw=small?5:6;ch=small?8:10;
    dpr=(devicePixelRatio||1)>=1.5?2:1;W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;C=Math.ceil(W/cw);R=Math.ceil(H/ch)+1;
    PH=document.documentElement.scrollHeight;const mn=document.querySelector("footer")||document.querySelector("main");MB=mn?(mn.tagName==="FOOTER"?mn.getBoundingClientRect().top:mn.getBoundingClientRect().bottom)+scrollY:PH;
    const font=`600 ${small?6:8}px ui-monospace,Consolas,"Cascadia Mono",Menlo,monospace`;
    sheet=document.createElement("canvas");sheet.width=NG*cw*dpr;sheet.height=NC*ch*dpr;
    const g=sheet.getContext("2d");g.scale(dpr,dpr);g.font=font;g.textBaseline="middle";g.textAlign="center";
    const pal=document.documentElement.dataset.theme==="light"?LITE:DARK;
    for(let c=0;c<NC;c++){g.fillStyle=pal[c];for(let i=1;i<NG;i++)g.fillText(GL[i],i*cw+cw/2,c*ch+ch/2+.5)}
    V=new Float32Array(C*R);O=new Uint8Array(C*R);
    /* text areas in page coordinates, padded a little */
    const rg=document.createRange();quiet=[...document.querySelectorAll("main figcaption, main h2, main h3, main p")].map(e=>{rg.selectNodeContents(e);const r=rg.getBoundingClientRect();return[r.left-10,r.top+scrollY-8,r.right+10,r.bottom+scrollY+8]}).filter(q=>q[2]>q[0]);
    let s=5;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    if(!flies.length)for(let i=0;i<(small?22:40);i++)flies.push({x:rnd()*W,y:rnd()*PH,vx:0,vy:0,p:rnd()*6.28});
    wheat=[];for(let i=0;i<C;i++)wheat.push({h:.45+.55*rnd(),ph:rnd()*6.28,head:rnd()<.35});
  }
  const put=(i,j,v,o=0)=>{i=Math.round(i);if(i<0||i>=C||j<0||j>=R)return;const k=j*C+i;if(v>V[k]||o){V[k]=Math.max(v,V[k]);O[k]=o}};
  function scene(sy){
    V.fill(0);O.fill(0);
    const off=sy%ch,j0=Math.floor(sy/ch);
    /* drifting mist: smooth layered waves in page coordinates */
    for(let j=0;j<R;j++){const wy=(j0+j)*ch*.012;for(let i=0;i<C;i++){const wx=i*cw*.012;
      let n=Math.sin(wx*.9+t*.25+Math.sin(wy*.7-t*.18)*1.6)+Math.sin(wy*1.1-t*.2+Math.sin(wx*.5+t*.1)*1.4)+.6*Math.sin((wx+wy)*1.7+t*.35);
      n=(n-.3)*.15;if(n>0)V[j*C+i]=Math.min(.36,n)}}
    /* moon near the top right of the page */
    const mcx=W*.82/cw,mcy=(300-sy)/ch,mr=Math.min(130,W*.1)/ch,ar=ch/cw;
    if(mcy+mr*2>0)for(let j=Math.max(0,Math.floor(mcy-mr*1.8));j<Math.min(R,mcy+mr*1.8);j++)for(let i=Math.floor(mcx-mr*ar*1.8);i<=mcx+mr*ar*1.8;i++){
      const dx=(i-mcx)/(mr*ar),dy=(j-mcy)/mr,d=dx*dx+dy*dy;
      if(d>1){const g=.2*Math.exp(-(Math.sqrt(d)-1)*2.5);if(g>.04)put(i,j,g);continue}
      const dz=Math.sqrt(1-d),l=Math.max(0,-.6*dx-.45*dy+.66*dz),cr=Math.sin(dx*11+1)*Math.sin(dy*9-2)>.7?.12:0;put(i,j,.15+l*.8-cr)}
    /* wheat along the bottom of the content, just above the footer */
    const by=(MB-sy)/ch-1;
    if(by-R*.6<R)for(let i=0;i<C;i++){const w=wheat[i],wv=Math.sin(i*.035-t*1.4+w.ph*.2)*.6+Math.sin(i*.011-t*.5)*.6;
      let push=0;const dx=i-mx/cw;if(Math.abs(dx)<22&&my>MB-260)push=Math.sign(dx)*(1-Math.abs(dx)/22)*6;
      const lean=wv*4+push,Ht=Math.min(H*.3,240)*w.h/ch,gust=Math.max(0,wv-.35);
      for(let q=0;q<Ht;q++){const f=q/Ht,sl=lean*2*f/Ht;put(i+lean*f*f,Math.round(by-q),.18+f*.2+gust*f*.3,sl>.35?FW:sl<-.35?BK:BAR)}
      if(w.head)for(let q=0;q<4;q++){const v=.62+gust*.35-q*.06;put(i+lean+lean*.04*q,Math.round(by-Ht-q),v)}}
    /* click ripples */
    for(let k=rip.length-1;k>=0;k--){const r=rip[k],age=t-r.t;if(age>2.2){rip.splice(k,1);continue}
      const rad=age*260,a=.55*(1-age/2.2),cx=r.x/cw,cy=(r.y-sy)/ch;
      for(let s=0;s<Math.max(24,rad*.25);s++){const th=s/Math.max(24,rad*.25)*6.283;put(cx+Math.cos(th)*rad/cw,Math.round(cy+Math.sin(th)*rad/ch),a)}}
    /* fireflies: wander, drift toward the cursor, glow */
    for(const f of flies){const fy=f.y-sy;if(fy<-60||fy>H+60)continue;
      const b=.55+.4*Math.sin(t*2.2+f.p),cx=f.x/cw,cy=fy/ch;put(cx,Math.round(cy),b);
      put(cx-1,Math.round(cy),b*.45);put(cx+1,Math.round(cy),b*.45);put(cx,Math.round(cy-1),b*.4);put(cx,Math.round(cy+1),b*.4)}
    /* keep text areas calm */
    for(const q of quiet){if(q[3]<sy||q[1]>sy+H)continue;
      const i0=Math.max(0,q[0]/cw|0),i1=Math.min(C-1,q[2]/cw|0),a0=Math.max(0,(q[1]-sy)/ch|0),a1=Math.min(R-1,(q[3]-sy)/ch|0);
      for(let j=a0;j<=a1;j++)for(let i=i0;i<=i1;i++){const k=j*C+i;V[k]*=.25}}
    return off;
  }
  function move(k){for(const f of flies){const fy=f.y,dx=mx-f.x,dy=my-fy,d=Math.hypot(dx,dy);
      f.vx+=Math.sin(t*.7+f.p*3)*.05*k;f.vy+=Math.cos(t*.6+f.p*2)*.05*k;
      if(d<320&&d>30){f.vx+=dx/d*.09*k;f.vy+=dy/d*.09*k}
      f.vx*=.96;f.vy*=.96;f.x+=f.vx*k;f.y+=f.vy*k;
      if(f.x<0)f.x+=W;if(f.x>W)f.x-=W;if(f.y<0)f.y=0;if(f.y>PH)f.y=PH}}
  function draw(off){
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
    const sw=cw*dpr,sh=ch*dpr,oy=-off*dpr;
    for(let j=0;j<R;j++)for(let i=0;i<C;i++){const k=j*C+i,v=V[k];if(v<.035)continue;
      const li=O[k]||Math.min(NL-1,1+(v*(NL-1))|0),ci=Math.min(NC-1,(v*NC)|0);
      x.drawImage(sheet,li*sw,ci*sh,sw,sh,i*sw,j*sh+oy,sw,sh)}
  }
  let lastSy=-1;
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden){last=now;return}
    const sy=scrollY;
    if(now-last<41&&Math.abs(sy-lastSy)<1)return;/* about 24 fps, but follow scrolling right away */
    const k=Math.min(3,(now-(last||now))/41);last=now;lastSy=sy;t+=k*.041;
    move(k);draw(scene(sy));
  }
  build();
  let rt;const rb=()=>{clearTimeout(rt);rt=setTimeout(build,200)};
  addEventListener("resize",rb);new ResizeObserver(rb).observe(document.querySelector("main"));
  new MutationObserver(rb).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY+scrollY},{passive:true});
  addEventListener("pointerdown",e=>{rip.push({x:e.clientX,y:e.clientY+scrollY,t});if(rip.length>4)rip.shift()},{passive:true});
  requestAnimationFrame(frame);
}
document.addEventListener("site:ready",start,{once:true});
})();
