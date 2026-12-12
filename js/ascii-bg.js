/* Team page background made of tiny text characters (switch: "asciiTeamBg" in data/site.json).
   - drifting red mist, twinkling stars and a moon near the top
   - fireflies that wander over to your cursor
   - every member photo gets a little animated outline that lights up when you hover it
   - click for a ripple; hold the left mouse button and drag to paint a sparkly trail
   - springy wheat above the footer: each stalk has its own spring, the wind and your mouse push
     it, and it wobbles back with a little bounce
   The scene is laid out on the whole page and scrolls with it. Positions of photos and text are
   measured once (and on resize), never per frame. One canvas, characters stamped from a
   prebuilt sheet, about 30 fps, no blur. */
(()=>{
/* Beta switch in the top left corner. Off by default; the choice is remembered in this browser. */
let on=false,booted=false;
function setup(){
  if(document.body.dataset.page!=="about"||!document.documentElement.classList.contains("asc-avail"))return;
  const sw=document.createElement("button");sw.type="button";sw.className="asc-toggle";
  sw.innerHTML='<span class="asc-k">ASCII mode</span><span class="asc-beta">Beta</span><span class="asc-sw" aria-hidden="true"><i></i></span>';
  sw.title="Testing a new animated background made of text. Turn it on to try it.";document.body.appendChild(sw);
  const set=v=>{on=v;sw.setAttribute("aria-pressed",v?"true":"false");document.documentElement.classList.toggle("asc-bg",v);try{localStorage.asciiBg=v?"1":"0"}catch(e){}if(v&&!booted){booted=true;start()}};
  sw.addEventListener("click",()=>set(!on));
  let saved="0";try{saved=localStorage.asciiBg||"0"}catch(e){}set(saved==="1");
}
function start(){
  const cv=document.createElement("canvas");cv.className="ascbg";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);
  const x=cv.getContext("2d");
  /* a second, see-through canvas on top of the page for the paint stroke, sparkles and ripples */
  const tv=document.createElement("canvas");tv.className="ascfx";tv.setAttribute("aria-hidden","true");document.body.appendChild(tv);const tx=tv.getContext("2d");let top=[];
  const RAMP=" .'`,:;-~=+*ox%#&@",EXTRA="|/\\♥✦",GL=RAMP+EXTRA,NL=RAMP.length,NG=GL.length;
  const BAR=NL,FW=NL+1,BK=NL+2,HEART=NL+3,STAR=NL+4;
  const DARK=["#1c0a0e","#2e0d13","#46111b","#661624","#8e1626","#b8172a","#e0283c","#ff6b78","#ffd0d4"];
  const LITE=["#eadad8","#e0c4c1","#d4aaa6","#c48a85","#b0605d","#9c2a33","#8e1422","#780c1a","#5c0612"];
  const NC=DARK.length;
  let C=0,R=0,cw=6,ch=10,dpr=1,W=0,H=0,PH=0,MB=0,last=0,t=0,sheet,V,O,small=false;
  let WH=240,moonV=.25,moonA=0,moon=[0,0,0],stroke=0,path=[],quiet=[],cards=[],flies=[],rip=[],trail=[],stars=[],wheat=[];
  let cx=-1e4,cy=-1e4,mx=-1e4,my=-1e4,pmx=-1e4,pmy=-1e4,mvx=0,mvy=0,held=false;
  const rnd=Math.random;
  function build(){
    small=innerWidth<700;cw=small?5:6;ch=small?8:10;
    dpr=(devicePixelRatio||1)>=1.5?2:1;W=document.documentElement.clientWidth;H=innerHeight;/* clientWidth leaves out the scrollbar, so cells match the page exactly */
    cv.width=tv.width=W*dpr;cv.height=tv.height=H*dpr;C=Math.ceil(W/cw);R=Math.ceil(H/ch)+1;
    PH=document.documentElement.scrollHeight;
    const ft=document.querySelector("footer");MB=ft?ft.getBoundingClientRect().top+scrollY:PH;
    const font=`700 ${small?6:8}px ui-monospace,Consolas,"Cascadia Mono",Menlo,monospace`;
    sheet=document.createElement("canvas");sheet.width=NG*cw*dpr;sheet.height=NC*ch*dpr;
    const g=sheet.getContext("2d");g.scale(dpr,dpr);g.font=font;g.textBaseline="middle";g.textAlign="center";
    const pal=document.documentElement.dataset.theme==="light"?LITE:DARK;
    for(let c=0;c<NC;c++){g.fillStyle=pal[c];for(let i=1;i<NG;i++)g.fillText(GL[i],i*cw+cw/2,c*ch+ch/2+.5)}
    V=new Float32Array(C*R);O=new Uint8Array(C*R);
    const rg=document.createRange(),pg=r=>[r.left,r.top+scrollY,r.right,r.bottom+scrollY];
    quiet=[...document.querySelectorAll("main figcaption, main h2, main h3, main p")].map(e=>{rg.selectNodeContents(e);const r=pg(rg.getBoundingClientRect());return[r[0]-8,r[1]-6,r[2]+8,r[3]+6]}).filter(q=>q[2]>q[0]);
    /* photo boxes from layout offsets, so reveal slides and hover lifts do not shift the frames */
    const op=e=>{let l=0,tp=0;for(let q=e;q;q=q.offsetParent){l+=q.offsetLeft;tp+=q.offsetTop}return[l,tp,l+e.offsetWidth,tp+e.offsetHeight]};
    cards=[...document.querySelectorAll("#members figure > img, #members figure > .mono, .groupshot")].map((e,n)=>({r:op(e),ph:n*1.7,hot:0})).filter(c=>c.r[2]>c.r[0]);
    /* wheat may only grow up to just under the lowest text on the page */
    let lowest=0;for(const q of quiet)lowest=Math.max(lowest,q[3]);WH=Math.max(40,Math.min(240,MB-lowest-24));
    if(!flies.length)for(let i=0;i<(small?26:48);i++)flies.push({x:rnd()*W,y:rnd()*PH,vx:0,vy:0,p:rnd()*6.28});
    stars=[];const ns=Math.round(W*PH/9000);for(let i=0;i<ns;i++)stars.push({x:rnd()*W,y:rnd()*PH,p:rnd()*6.28,s:.6+rnd()*1.4,b:.3+rnd()*.5});
    const old=wheat;wheat=[];for(let i=0;i<C;i++)wheat.push(old[i]||{h:.45+.55*rnd(),ph:rnd()*6.28,head:rnd()<.4,a:0,v:0});
  }
  const tput=(i,j,v,o=0)=>{i=Math.round(i);j=Math.round(j);if(i<0||i>=C||j<0||j>=R||v<.06)return;top.push(i,j,v,o)};
  const put=(i,j,v,o=0)=>{i=Math.round(i);j=Math.round(j);if(i<0||i>=C||j<0||j>=R)return;const k=j*C+i;if(v>V[k]||o){V[k]=Math.max(v,V[k]);if(o)O[k]=o}};
  /* the cells around a rectangle, in order, clockwise */
  /* rounded corners: the corner cells are skipped */
  function perim(i0,j0,i1,j1){const p=[];for(let i=i0+1;i<i1;i++)p.push([i,j0]);for(let j=j0+1;j<j1;j++)p.push([i1,j]);for(let i=i1-1;i>i0;i--)p.push([i,j1]);for(let j=j1-1;j>j0;j--)p.push([i0,j]);return p}
  function scene(sy,dt){
    V.fill(0);O.fill(0);top.length=0;
    const off=sy%ch,j0=Math.floor(sy/ch);
    /* mist: smooth layered waves in page coordinates */
    for(let j=0;j<R;j++){const wy=(j0+j)*ch*.012;for(let i=0;i<C;i++){const wx=i*cw*.012;
      let n=Math.sin(wx*.9+t*.25+Math.sin(wy*.7-t*.18)*1.6)+Math.sin(wy*1.1-t*.2+Math.sin(wx*.5+t*.1)*1.4)+.6*Math.sin((wx+wy)*1.7+t*.35);
      n=(n+.2)*.17;if(n>0)V[j*C+i]=Math.min(.5,n)}}
    /* stars */
    for(const s of stars){const y=s.y-sy;if(y<0||y>H)continue;const b=Math.sin(t*s.s+s.p);if(b>.1)put(s.x/cw,y/ch,s.b*b+.15,b>.92?STAR:0)}
    /* moon */
    /* the moon drifts a little and slowly turns (click it to give it a spin) */
    moonV+=(.25-moonV)*Math.min(1,dt*.6);moonA+=moonV*dt;
    const mpx=W*.82+Math.sin(t*.21)*18,mpy=300+Math.sin(t*.33)*12,mrp=Math.min(130,W*.1);moon=[mpx,mpy,mrp];
    const mcx=mpx/cw,mcy=(mpy-sy)/ch,mr=mrp/ch,ar=ch/cw;
    if(mcy+mr*2>0)for(let j=Math.max(0,Math.floor(mcy-mr*1.9));j<Math.min(R,mcy+mr*1.9);j++)for(let i=Math.floor(mcx-mr*ar*1.9);i<=mcx+mr*ar*1.9;i++){
      const dx=(i-mcx)/(mr*ar),dy=(j-mcy)/mr,d=dx*dx+dy*dy;
      if(d>1){const g=.3*Math.exp(-(Math.sqrt(d)-1)*2.2);if(g>.05)put(i,j,g);continue}
      const dz=Math.sqrt(1-d),l=Math.max(0,-.6*dx-.45*dy+.66*dz),lon=Math.atan2(dx,dz)+moonA,lat=Math.asin(Math.max(-1,Math.min(1,dy)));
      const cr=(Math.sin(lon*3)*Math.sin(lat*4+1)+.6*Math.sin(lon*7+lat*5))>.85?.14:0;put(i,j,.18+l*.8-cr)}
    /* photo outlines: dotted frame plus bright runners chasing around it; hover makes it glow */
    for(const c of cards){const r=c.r;if(r[3]<sy-20||r[1]>sy+H+20)continue;
      const inside=mx>r[0]&&mx<r[2]&&my>r[1]&&my<r[3];c.hot+=((inside?1:0)-c.hot)*Math.min(1,dt*4);
      const i0=Math.round(r[0]/cw)-2,i1=Math.round(r[2]/cw)+1,a0=Math.round((r[1]-sy)/ch)-1,a1=Math.round((r[3]-sy)/ch);
      const p=perim(i0,a0,i1,a1),L=p.length,runners=2;c.run=(c.run||0)+dt*(14+c.hot*10);
      for(let q=0;q<L;q+=2){const [i,j]=p[q];put(i,j,.3+c.hot*.12)}
      for(let k=0;k<runners;k++){const head=(c.run+c.ph*30+k*L/runners)%L;
        for(let s=0;s<12;s++){const [i,j]=p[Math.floor(head-s+L)%L];put(i,j,(.9-s*.06)*(.85+c.hot*.1),s===0?STAR:0)}}
      if(c.hot>.5&&rnd()<.04){const q=p[rnd()*L|0];trail.push({x:q[0]*cw,y:q[1]*ch+sy,vx:(rnd()-.5)*30,vy:-20-rnd()*40,life:1,o:rnd()<.3?HEART:STAR})}}
    /* springy wheat above the footer */
    const by=(MB-sy)/ch-1;
    if(by-40<R){const mi=mx/cw,mj=(my-sy)/ch;
      for(let i=0;i<C;i++){const w=wheat[i];
        const wind=(Math.sin(i*.035-t*1.4+w.ph*.2)*.6+Math.sin(i*.011-t*.5)*.6)*3.5;
        const Ht=Math.min(H*.3,WH)*w.h/ch,dx=i-mi;
        if(Math.abs(dx)<14&&mj>by-Ht-3&&mj<by+2){const f=1-Math.abs(dx)/14;w.v+=mvx/cw*f*.12+Math.sign(dx||1)*f*f*.6}
        w.v+=(wind-w.a)*.06;w.v*=.9;w.a+=w.v}
      for(let i=1;i<C-1;i++)wheat[i].a+=(wheat[i-1].a+wheat[i+1].a-2*wheat[i].a)*.08;/* neighbors tug on each other */
      for(let i=0;i<C;i++){const w=wheat[i],lean=Math.max(-14,Math.min(14,w.a)),Ht=Math.min(H*.3,WH)*w.h/ch,energy=Math.min(1,Math.abs(w.v)*.5+Math.max(0,(w.a-2)/6));
        for(let q=0;q<Ht;q++){const f=q/Ht,sl=lean*2*f/Ht;put(i+lean*f*f,by-q,.2+f*.25+energy*f*.45,sl>.35?FW:sl<-.35?BK:BAR)}
        if(w.head)for(let q=0;q<4;q++)put(i+lean+lean*.04*q,by-Ht-q,.62+energy*.3-q*.06)}}
    /* ripples */
    for(let k=rip.length-1;k>=0;k--){const r=rip[k],age=t-r.t;if(age>2){rip.splice(k,1);continue}
      const rad=age*300,a=.75*(1-age/2),rx=r.x/cw,ry=(r.y-sy)/ch,n=Math.max(28,rad*.3);
      for(let s=0;s<n;s++){const th=s/n*6.283;tput(rx+Math.cos(th)*rad/cw,ry+Math.sin(th)*rad/ch,a)}}
    /* the painted stroke: a glowing line through the recent cursor path that fades out */
    for(let k=path.length-1;k>=0;k--)if(t-path[k].t>1.4)path.splice(k,1);
    for(let k=1;k<path.length;k++){const a=path[k-1],b=path[k];if(a.s!==b.s)continue;const age=t-b.t,v=.95*(1-age/1.4),n=Math.max(1,Math.ceil(Math.hypot((b.x-a.x)/cw,(b.y-a.y)/ch)));
      for(let s=0;s<n;s++){const u=s/n,px=(a.x+(b.x-a.x)*u)/cw,py=(a.y+(b.y-a.y)*u-sy)/ch;tput(px,py,v);tput(px,py-1,v*.45);tput(px,py+1,v*.45)}}
    /* trail particles (painting with the mouse, card sparkles) */
    for(let k=trail.length-1;k>=0;k--){const p=trail[k];p.life-=dt*(p.o?1.1:1.6);if(p.life<=0){trail.splice(k,1);continue}
      p.vy+=(p.o?-10:40)*dt;p.vx*=.97;p.x+=p.vx*dt;p.y+=p.vy*dt;tput(p.x/cw,(p.y-sy)/ch,.25+p.life*.75,p.o&&p.life>.25?p.o:0)}
    /* fireflies */
    for(const f of flies){const fy=f.y-sy;if(fy<-60||fy>H+60)continue;
      const b=.6+.38*Math.sin(t*2.2+f.p),fx=f.x/cw,fc=fy/ch;put(fx,fc,b);
      put(fx-1,fc,b*.5);put(fx+1,fc,b*.5);put(fx,fc-1,b*.45);put(fx,fc+1,b*.45)}
    /* keep text calm */
    for(const q of quiet){if(q[3]<sy||q[1]>sy+H)continue;
      const i0=Math.max(0,q[0]/cw|0),i1=Math.min(C-1,q[2]/cw|0),a0=Math.max(0,(q[1]-sy)/ch|0),a1=Math.min(R-1,(q[3]-sy)/ch|0);
      for(let j=a0;j<=a1;j++)for(let i=i0;i<=i1;i++){const k=j*C+i;V[k]*=.2;O[k]=0}}
    return off;
  }
  function move(k,dt){
    for(const f of flies){const dx=mx-f.x,dy=my-f.y,d=Math.hypot(dx,dy);
      f.vx+=Math.sin(t*.7+f.p*3)*.05*k;f.vy+=Math.cos(t*.6+f.p*2)*.05*k;
      if(d<(held?600:320)&&d>24){const pull=held?.3:.09;f.vx+=dx/d*pull*k;f.vy+=dy/d*pull*k}
      const fr=held?.93:.96;f.vx*=fr;f.vy*=fr;f.x+=f.vx*k;f.y+=f.vy*k;
      if(f.x<0)f.x+=W;if(f.x>W)f.x-=W;if(f.y<0)f.y=0;if(f.y>PH)f.y=PH}
    /* mouse speed, eased so the wheat reacts smoothly */
    if(pmx<-1e3){pmx=mx;pmy=my}
    mvx+=((mx-pmx)/dt*.03-mvx)*.3;mvy+=((my-pmy)/dt*.03-mvy)*.3;pmx=mx;pmy=my;
    if(held){path.push({x:mx,y:my,t,s:stroke});const sp=Math.hypot(mvx,mvy),n=2+Math.min(6,sp/5|0);
      for(let i=0;i<n;i++)trail.push({x:mx-mvx*i*.3+(rnd()-.5)*8,y:my-mvy*i*.3+(rnd()-.5)*8,vx:(rnd()-.5)*60-mvx*.6,vy:(rnd()-.5)*60-mvy*.6,life:1,o:rnd()<.12?HEART:rnd()<.25?STAR:0})}
    if(trail.length>900)trail.splice(0,trail.length-900)}
  function draw(off){
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
    const sw=cw*dpr,sh=ch*dpr,oy=-off*dpr;
    for(let j=0;j<R;j++)for(let i=0;i<C;i++){const k=j*C+i,v=V[k];if(v<.035)continue;
      const li=O[k]||Math.min(NL-1,1+(v*(NL-1))|0),ci=Math.min(NC-1,(v*NC)|0);
      x.drawImage(sheet,li*sw,ci*sh,sw,sh,i*sw,j*sh+oy,sw,sh)}
    tx.clearRect(0,0,tv.width,tv.height);
    for(let n=0;n<top.length;n+=4){const i=top[n],j=top[n+1],v=top[n+2],o=top[n+3];
      const li=o||Math.min(NL-1,1+(v*(NL-1))|0),ci=Math.min(NC-1,(v*NC)|0);
      tx.drawImage(sheet,li*sw,ci*sh,sw,sh,i*sw,j*sh+oy,sw,sh)}
  }
  let lastSy=-1;
  function frame(now){
    requestAnimationFrame(frame);
    cv.hidden=tv.hidden=!on;if(!on){held=false;return}
    if(document.hidden){last=now;return}
    const sy=scrollY;
    if(now-last<33&&Math.abs(sy-lastSy)<1)return;/* about 30 fps, but follow scrolling right away */
    const dt=Math.min(.1,(now-(last||now))/1000)||.033,k=dt/.033;last=now;lastSy=sy;t+=dt;
    if(cx>-1e3){mx=cx;my=cy+sy}
    move(k,dt);draw(scene(sy,dt));
  }
  build();setTimeout(build,1600);/* again once the reveal animations have settled */
  let rt;const rb=()=>{clearTimeout(rt);rt=setTimeout(build,200)};
  addEventListener("resize",rb);new ResizeObserver(rb).observe(document.querySelector("main"));
  new MutationObserver(rb).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  addEventListener("pointermove",e=>{cx=e.clientX;cy=e.clientY},{passive:true});
  /* hold the left button anywhere that is not a link, button or form field to paint */
  addEventListener("pointerdown",e=>{if(e.button!==0||!on)return;cx=e.clientX;cy=e.clientY;rip.push({x:cx,y:cy+scrollY,t});if(rip.length>5)rip.shift();
    if(e.target.closest("a,button,input,textarea,select,summary,label,details,[contenteditable],.asc-toggle"))return;
    const dmx=e.clientX-moon[0],dmy=e.clientY+scrollY-moon[1];if(Math.hypot(dmx,dmy)<moon[2]){moonV+=6;for(let i=0;i<14;i++){const a=i/14*6.283;trail.push({x:moon[0]+Math.cos(a)*moon[2],y:moon[1]+Math.sin(a)*moon[2],vx:Math.cos(a)*90,vy:Math.sin(a)*90,life:1,o:STAR})}}
    e.preventDefault();stroke++;held=true;document.documentElement.classList.add("asc-paint")});
  const up=()=>{if(!held)return;held=false;document.documentElement.classList.remove("asc-paint");
    for(let i=0;i<24;i++){const a=i/24*6.283;trail.push({x:mx,y:my,vx:Math.cos(a)*160,vy:Math.sin(a)*160,life:1,o:i%3?STAR:HEART})}};
  addEventListener("pointerup",up);addEventListener("pointercancel",up);addEventListener("blur",up);
  requestAnimationFrame(frame);
}
document.addEventListener("site:ready",setup,{once:true});
})();
