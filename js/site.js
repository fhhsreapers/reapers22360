const $=(s,r=document)=>r.querySelector(s);
let verHTML="";function fillVer(){const l=document.querySelector("#ver .verlist");if(l&&!l.innerHTML)l.innerHTML=verHTML}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const j=async f=>{const r=await fetch("data/"+f+".json");if(!r.ok)throw new Error(f);return r.json()};
const PAGES=[["index.html","Home"],["about.html","Team"],["robot.html","Robot"],["outreach.html","Outreach"],["awards.html","Awards"],["gallery.html","Gallery"],["seasons.html","Seasons"],["sponsors.html","Sponsors"],["contact.html","Contact"]];
const cur=location.pathname.split("/").pop()||"index.html";
// Slide direction for page-to-page transitions: forward when moving right in the menu, back when moving left
const pageIdx=u=>{try{const f=new URL(u).pathname.split("/").pop()||"index.html";return PAGES.findIndex(p=>p[0]===f)}catch{return -1}};
addEventListener("pagereveal",e=>{if(!e.viewTransition||!window.navigation?.activation)return;
  const a=navigation.activation,from=pageIdx(a.from?.url),to=pageIdx(a.entry?.url);
  if(a.navigationType==="reload"){e.viewTransition.skipTransition();return}
  e.viewTransition.types.add(a.navigationType==="traverse"||(from>-1&&to>-1&&to<from)?"back":"forward")});
const ICON={
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path class="m1" d="M3 7h18"/><path class="m2" d="M3 12h18"/><path class="m3" d="M3 17h18"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-9-9a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c-2 4.5-9 9-9 9z"/></svg>',
 arrow:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'};
document.documentElement.dataset.theme=localStorage.getItem("theme")||"dark";
const shortDate=d=>{if(!d)return "";const [y,m]=String(d||"").split("-");const M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m-1];return M?`${M} ${y}`:esc(d)};

function chrome(S){
  const pages=PAGES.filter(p=>S.sponsorsEnabled||p[0]!=="sponsors.html");if(!S.sponsorsEnabled)document.querySelectorAll('a.pillar[href="sponsors.html"]').forEach(a=>a.href="outreach.html");
    document.body.insertAdjacentHTML("afterbegin",`<header class="nav"><div class="wrap">
   <a class="brand" href="index.html"><img src="images/logo.png" alt=""><b>${esc(S.teamName)}</b><span class="num">FTC ${esc(S.teamNumber)}</span></a>
   <nav class="links" id="links" aria-label="Main">${pages.map(p=>`<a href="${p[0]}"${p[0]===cur?' aria-current="page"':""}>${p[1]}</a>`).join("")}</nav>
   ${gfmOn(S)?`<a class="donate" href="${esc(S.gofundme)}" target="_blank" rel="noopener">${ICON.heart}<span>Donate</span></a>`:""}
   <button class="tool" id="theme" aria-label="Switch light or dark mode"></button>
   <button class="tool" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="links">${ICON.menu}</button>
  </div><div class="progress" aria-hidden="true"></div></header>`);
  const links=[...S.socials,...S.extraLinks].filter(l=>l.url&&l.url!=="#");
  document.body.insertAdjacentHTML("beforeend",`<footer><div class="wrap foot">
   <div class="fbrand"><img src="images/logo.png" alt=""><div><strong>${esc(S.teamName)} · FTC ${esc(S.teamNumber)}</strong><span>${esc(S.school)}</span><span>${esc(S.tagline)}</span></div></div>
   <nav class="fcol" aria-label="Pages"><small>Pages</small>${pages.map(p=>`<a href="${p[0]}">${p[1]}</a>`).join("")}</nav>
   <div class="fcol"><small>Follow</small>${links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>
   <div class="fcol"><small>Contact</small><a href="mailto:${esc(S.email)}">${esc(S.email)}</a><a href="contact.html">Send us a message</a></div>
  </div><div class="wrap fbase"><span>© ${new Date().getFullYear()} ${esc(S.teamName)} ${esc(S.teamNumber)}</span><span class="verwrap"><a class="admlink" href="admin.html">Admin</a><form class="vcode" hidden><input type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="Code" placeholder="····"></form><details class="ver" id="ver"><summary aria-label="Version">v</summary><div class="verlist"></div></details></span></div></footer>`);
  {const v=$("#ver"),sm=v.querySelector("summary"),fm=document.querySelector(".vcode"),ip=fm.querySelector("input");
    const H="3688042a5b1b80b9e8a845bf41d5d65125f57101176157111a81bbff158d1605",hash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("reapers:"+s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
    const ok=()=>sessionStorage.getItem("verok")==="1";
    sm.addEventListener("click",e=>{if(ok())return;e.preventDefault();fm.hidden=!fm.hidden;if(!fm.hidden){ip.value="";ip.focus()}});
    fm.addEventListener("submit",async e=>{e.preventDefault();if(await hash(ip.value)===H){sessionStorage.setItem("verok","1");fm.hidden=true;fillVer();v.open=true}else{fm.classList.remove("no");void fm.offsetWidth;fm.classList.add("no");ip.value=""}});
    ip.addEventListener("input",()=>{if(ip.value.length>=4)fm.requestSubmit()});
    /* the list stays empty until the code is entered, so find in page (Ctrl+F) cannot open it */
    v.addEventListener("toggle",()=>{if(v.open&&!ok())v.open=false});}
  j("changelog").then(c=>{const v=$("#ver");v.querySelector("summary").textContent="v"+c.current;verHTML=c.versions.map(x=>`<div><b>v${esc(x.version)}</b> <span>${esc(x.date)}</span><ul>${x.changes.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");if(sessionStorage.getItem("verok")==="1")fillVer()}).catch(()=>{});
  const tb=$("#theme");const setIcon=()=>{tb.innerHTML=document.documentElement.dataset.theme==="dark"?ICON.sun:ICON.moon};setIcon();
  tb.onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;localStorage.setItem("theme",t);setIcon();tb.classList.remove("turn");void tb.offsetWidth;tb.classList.add("turn")};
  const bg=$("#burger"),nav=$("#links");
  const setMenu=o=>{nav.classList.toggle("open",o);bg.setAttribute("aria-expanded",o);bg.setAttribute("aria-label",o?"Close menu":"Open menu")};
  bg.onclick=()=>setMenu(!nav.classList.contains("open"));
  addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){setMenu(false);bg.focus()}});
  nav.querySelectorAll("a").forEach((a,k)=>a.style.setProperty("--k",k));
  /* one red bar that glides to whichever link the pointer is on, then back to the current page */
  if(matchMedia("(hover:hover)").matches){const ind=document.createElement("i");ind.className="ind";ind.setAttribute("aria-hidden","true");nav.appendChild(ind);nav.classList.add("has-ind");
    const go=(a,snap)=>{if(!a||getComputedStyle(nav).position==="fixed"){ind.style.setProperty("--io",0);return}ind.classList.toggle("snap",!!snap);ind.style.setProperty("--ix",(a.offsetLeft+10)+"px");ind.style.setProperty("--iw",Math.max(0,a.offsetWidth-20));ind.style.setProperty("--io",1)};
    const home=()=>go(nav.querySelector("a[aria-current]"));
    nav.addEventListener("pointerover",e=>{const a=e.target.closest("a");if(a)go(a)});nav.addEventListener("pointerleave",home);
    nav.addEventListener("focusin",e=>{const a=e.target.closest("a");if(a)go(a)});nav.addEventListener("focusout",home);
    const first=()=>{const c=nav.querySelector("a[aria-current]");if(c)go(c,true);else ind.style.setProperty("--io",0)};
    document.fonts?document.fonts.ready.then(first):first();addEventListener("resize",first)}
  const bar=$(".progress");addEventListener("scroll",()=>{const h=document.documentElement;bar.style.setProperty("--p",h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))},{passive:true});
}
/* Comic reader: in page dialog, arrows / swipe / keys */
function comicReader(pages,start){let d=document.getElementById("cxr");
  if(!d){d=document.createElement("dialog");d.id="cxr";d.className="cxr";d.setAttribute("aria-label","Comic reader");
    d.innerHTML=`<div class="cxr-top"><span class="cxr-n" aria-live="polite"></span><button type="button" class="cxr-x" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="cxr-stage"><button type="button" class="cxr-a cxr-p" aria-label="Previous page"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button><div class="cxr-view"><img alt=""></div><button type="button" class="cxr-a cxr-nx" aria-label="Next page"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button></div><div class="cxr-dots"></div>`;
    document.body.appendChild(d);
    d.addEventListener("click",e=>{if(e.target===d||e.target.closest(".cxr-x"))d.close();else if(e.target.closest(".cxr-p"))d.go(-1);else if(e.target.closest(".cxr-nx"))d.go(1);else{const t=e.target.closest(".cxr-dots button");if(t)d.go(+t.dataset.k-d.i)}});
    d.addEventListener("keydown",e=>{if(e.key==="ArrowRight")d.go(1);if(e.key==="ArrowLeft")d.go(-1)});
    let sx=null;const v=d.querySelector(".cxr-view");v.addEventListener("pointerdown",e=>{sx=e.clientX});v.addEventListener("pointerup",e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40)d.go(e.clientX<sx?1:-1);sx=null});
    d.addEventListener("close",()=>document.documentElement.classList.remove("cxr-lock"))}
  const img=d.querySelector(".cxr-view img"),n=d.querySelector(".cxr-n"),dots=d.querySelector(".cxr-dots");
  dots.innerHTML=pages.map((_,k)=>`<button type="button" data-k="${k}" aria-label="Page ${k+1}"></button>`).join("");
  const show=(i,dir)=>{d.i=i;img.src=pages[i];img.alt=`Comic page ${i+1} of ${pages.length}`;n.textContent=`Page ${i+1} of ${pages.length}`;
    dots.querySelectorAll("button").forEach((b,k)=>b.setAttribute("aria-current",k===i));d.querySelector(".cxr-p").disabled=i===0;d.querySelector(".cxr-nx").disabled=i===pages.length-1;
    img.classList.remove("in-l","in-r");if(dir){void img.offsetWidth;img.classList.add(dir>0?"in-r":"in-l")}
    const nx=pages[i+1];if(nx)new Image().src=nx};
  d.go=s=>{const i=Math.max(0,Math.min(pages.length-1,d.i+s));if(i!==d.i)show(i,s)};
  show(start,0);document.documentElement.classList.add("cxr-lock");d.showModal()}
const medal=m=>{const t={"1":"Gold","2":"Silver","3":"Bronze"}[m];return t?`<span class="medal m${m}" role="img" aria-label="${t} medal"><svg viewBox="0 0 40 48" aria-hidden="true"><path class="rb" d="M11 2h7l5 14h-7zM29 2h-7l-5 14h7z"/><circle class="cn" cx="20" cy="30" r="15"/><circle class="ri" cx="20" cy="30" r="11"/><text x="20" y="35.5">${m}</text></svg></span>`:`<span class="medal mt" role="img" aria-label="Award"><svg viewBox="0 0 40 48" aria-hidden="true"><path class="cn" d="M11 6h18v9a9 9 0 0 1-18 0z"/><path class="hd" d="M11 9H6a5 5 0 0 0 6 9M29 9h5a5 5 0 0 1-6 9" fill="none"/><path class="cn" d="M17 24h6v8h-6zM13 34h14a3 3 0 0 1 3 3v3H10v-3a3 3 0 0 1 3-3z"/></svg></span>`};
const logRow=(i,meta)=>`<li><time class="num">${meta||""}</time><div>${i.result?`<span class="res">${esc(i.result)}</span>`:""}<h3>${esc(i.title||i.event)}</h3><p>${esc(i.text)}</p></div>${i.photo?`<img loading="lazy" src="${esc(i.photo)}" alt="${esc(i.title||i.event)}">`:"<span></span>"}</li>`;
const ph=s=>s||"images/placeholder.svg";
const empty=t=>`<p class="empty">${t}</p>`;

/* Hero photo reel (hand picked list in site.json heroReel): fills the hero only while data/site.json has no heroVideo.
   Set heroVideo and this switches off by itself; the layout stays the same. */
async function heroReel(list){
  const h=$(".hero");if(!h)return;let ps=(list||[]).slice();
  if(!ps.length){try{ps=(await j("gallery")).photos.map(p=>p.src).filter(Boolean)}catch(e){return}}for(let i=ps.length-1;i>0;i--){const k=Math.random()*(i+1)|0;[ps[i],ps[k]]=[ps[k],ps[i]]}
  if(ps.length<4)return;h.classList.add("has-reel");
  const r=document.createElement("div");r.className="hreel";r.setAttribute("aria-hidden","true");
  r.innerHTML=[0,1,2].map(i=>`<div class="hcard c${i}"><img alt="" src="${esc(ps[i])}"><img alt=""></div>`).join("");
  h.querySelector(".shade").before(r);
  let n=3,turn=0;new Image().src=ps[n];
  setInterval(()=>{if(document.hidden)return;const c=r.children[turn%3],[a,b]=c.querySelectorAll("img"),top=c.classList.contains("flip")?a:b;
    top.src=ps[n%ps.length];const go=()=>c.classList.toggle("flip");top.decode?top.decode().then(go,go):go();
    n++;turn++;new Image().src=ps[n%ps.length]},3200);
}
/* GoFundMe card: shows only once data/site.json has a real gofundme link.
   gofundmeRaised and gofundmeGoal (plain numbers) turn on the progress bar. */
const gfmOn=S=>!!(S.gofundme&&S.gofundme!=="#"&&/^https:\/\//.test(S.gofundme));
function gfund(S){if(!gfmOn(S))return;const r=+S.gofundmeRaised||0,g=+S.gofundmeGoal||0,has=g>0;const pct=has?Math.min(100,r/g*100):0;const money=n=>"$"+Math.round(n).toLocaleString("en-US");
  document.querySelectorAll("[data-gfund]").forEach(box=>{box.innerHTML=`<div class="wrap"><div class="gf">
    <div class="gf-t"><h2>Help fuel our season</h2><p>Parts, tournament fees, and outreach all run on support from people like you.</p>
    <a class="btn gf-btn" href="${esc(S.gofundme)}" target="_blank" rel="noopener">${ICON.heart}Donate on GoFundMe</a></div>
    ${has?`<div class="gf-m" style="--p:${pct.toFixed(2)}"><div class="gf-num"><b data-to="${r}">$0</b><span>raised of ${money(g)} goal</span></div>
    <div class="gf-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${g}" aria-valuenow="${r}" aria-label="${money(r)} raised of ${money(g)}"><i></i><em>${Math.round(pct)}%</em></div>
    <div class="gf-ticks" aria-hidden="true"><span>$0</span><span>${money(g/2)}</span><span>${money(g)}</span></div></div>`:""}
  </div></div>`;box.hidden=false;
  const m=box.querySelector(".gf-m");if(!m)return;const b=m.querySelector("b");
  new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();m.classList.add("go");const t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/1400),q=1-Math.pow(1-k,3);b.textContent=money(r*q);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)},{threshold:.3}).observe(m)})}
async function init(){
  const S=await j("site");chrome(S);gfund(S);if(S.asciiTest){const a=$("[data-ascii]");if(a)a.hidden=false}if(S.asciiTeamBg&&document.body.dataset.page==="about")document.documentElement.classList.add("asc-avail");
  document.title=`${document.title} · ${S.teamName} ${S.teamNumber}`;
  const P=document.body.dataset.page;
  try{
  if(P==="home"){
    if(S.heroVideo)$(".hero").classList.add("has-video"),$(".hero").insertAdjacentHTML("afterbegin",`<video autoplay muted loop playsinline poster="${esc(S.heroPoster)}"><source src="${esc(S.heroVideo)}" type="video/mp4"></video>`);
    else heroReel(S.heroReel);
    $("#lede").textContent=S.tagline;if(S.heroPoster)$("#heroPhoto").style.backgroundImage=`url("${S.heroPoster}")`;$("#mission").textContent=S.mission;$("#teamPhoto").src=ph(S.teamPhoto);
    const [h,se]=await Promise.all([j("highlights"),j("seasons")]);
    $("#season").innerHTML=`<h2>${esc(se.current.name)}</h2><p style="color:var(--mute);margin-top:12px">${esc(se.current.game)}</p>${se.current.summary?`<p>${esc(se.current.summary)}</p>`:""}<table class="spec">${se.current.status.map(s=>{const [a,...b]=s.split(":");return b.length?`<tr><th>${esc(a)}</th><td>${esc(b.join(":"))}</td></tr>`:`<tr><td colspan="2">${esc(s)}</td></tr>`}).join("")}</table>`;
    j("robot").then(r=>{$("#rteaser").innerHTML=r.mechanical.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join("")}).catch(()=>{});
    if(S.podcast){const ep=S.podcast.latestEpisode;$("#hpod").textContent=S.podcast.text;const a=$("#hpodlink");if(ep&&ep.youtubeId){a.href="https://www.youtube.com/watch?v="+ep.youtubeId;a.firstChild.textContent="Watch on YouTube "}else a.href=S.podcast.url}
    $("#recent").innerHTML=h.items.slice(0,3).map(i=>logRow(i,shortDate(i.date))).join("")||empty("No highlights yet.");
  }
  if(P==="about"){const t=await j("team");const ini=n=>n.split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
    if(t.groupPhoto)$("#members").insertAdjacentHTML("beforebegin",`<figure class="groupshot"><img src="${esc(t.groupPhoto)}" alt="The Reapers team"></figure>`);
    const card=m=>`<figure>${m.photo?`<img loading="lazy" src="${esc(m.photo)}" alt="${esc(m.name)}">`:`<div class="mono" aria-hidden="true">${esc(ini(m.name))}</div>`}<figcaption><b>${esc(m.name)}</b><span>${esc(m.role)}</span>${m.bio?`<p>${esc(m.bio)}</p>`:""}</figcaption></figure>`;
    const isM=m=>/mentor/i.test(m.role),men=t.members.filter(isM);let stu=t.members.filter(m=>!isM(m));
    const isD=m=>/^designer/i.test(m.role),des=stu.filter(isD);stu=stu.filter(m=>!isD(m));
    const isL=m=>/lead|captain/i.test(m.role),leads=stu.filter(isL),rest=stu.filter(m=>!isL(m));
    const G=[["Engineers","Engineer"],["Programmers","Programmer"],["Outreach","Outreach"]].map(([n,k])=>[n,rest.filter(m=>m.role.split("·")[0].trim()===k)]).filter(g=>g[1].length);
    const other=rest.filter(m=>!G.some(g=>g[1].includes(m)));if(other.length)G.push(["Members",other]);
    $("#members").innerHTML=(men.length?`<div class="sh tc"><h2>Mentors</h2></div><div class="roster ctr">${men.map(card).join("")}</div>`:"")+(leads.length?`<div class="sh tc" style="margin-top:72px"><h2>Captain and leads</h2></div><div class="roster ctr">${leads.map(card).join("")}</div>`:"")+(G.length?`<div class="tcols" style="--n:${G.length}">${G.map(g=>`<div class="tcol"><div class="sh tc"><h2>${esc(g[0])}</h2></div><div class="roster stack">${g[1].map(card).join("")}</div></div>`).join("")}</div>`:"")+(des.length?`<div class="sh tc" style="margin-top:72px"><h2>Designer</h2></div><div class="roster ctr">${des.map(card).join("")}</div>`:"")}
  if(P==="robot"){const r=await j("robot");$("#rname").textContent=r.name;$("#rintro").textContent=r.intro;$("#rphoto").src=ph(r.photo);$("#rphoto").alt=r.name;
    await portfolio().catch(e=>console.error(e));
    $("#iter").innerHTML=r.iterations.map(i=>`<tr><td>${esc(i.version)}</td><td>${esc(i.text)}</td></tr>`).join("");
    $("#mech").innerHTML=r.mechanical.map(x=>`<tr><td>${esc(x)}</td></tr>`).join("");$("#prog").innerHTML=r.programming.map(x=>`<tr><td>${esc(x)}</td></tr>`).join("")}
  if(P==="outreach"){const d=await j("outreach");$("#stats").innerHTML=`<h2>Our Outreach Impact</h2><p>2026/27 Season</p><div class="imp-grid">${d.stats.map(s=>`<div><b class="bignum">${esc(String(s.value))}</b><span>${esc(s.label)}</span></div>`).join("")}</div>`;
    if(S.podcast){const ep=S.podcast.latestEpisode;$("#podtext").textContent=S.podcast.text;$("#podlink").href=S.podcast.url;$("#podimg").src=ph(S.podcast.photo);
      if(ep&&ep.youtubeId){const id=encodeURIComponent(ep.youtubeId),fig=$("#podimg").closest("figure");
        fig.outerHTML=`<figure class="frame yt" style="margin:0"><button type="button" class="ytplay" aria-label="Play ${esc(S.podcast.name)}, ${esc(ep.label)}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" onerror="this.style.visibility='hidden'"><span class="pbtn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></button></figure>`;
        $(".ytplay").addEventListener("click",e=>{const b=e.currentTarget;b.outerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(S.podcast.name)}, ${esc(ep.label)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`})}}
    const IC={cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',people:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14c3 0 6 1.5 6 4.5"/>',heart:'<path d="M12 20s-7-4.5-9-9a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c-2 4.5-9 9-9 9z"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'};
    const item=e=>`<article class="oi${e.photo?" has-ph":""}"><div class="oi-t"><h3>${esc(e.title)}</h3><p${e.placeholder?' class="ph-note"':""}>${esc(e.text)}</p>${(e.stats||[]).length?`<ul class="oi-st">${e.stats.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}${(e.teams||[]).length?`<ul class="oi-tm">${e.teams.map(t=>`<li><b>${esc(t.name)}</b><span class="cty">${esc(t.country)}</span><p>${esc(t.text)}</p></li>`).join("")}</ul>`:""}${(e.covers||[]).length?`<div class="oi-g">${e.covers.map(u=>`<img loading="lazy" src="${esc(u)}" alt="">`).join("")}</div>`:""}${(e.comics||[]).length?`<div class="cx" data-pages="${esc(JSON.stringify(e.comics.map(c=>c.img)))}"><div class="cx-strip">${e.comics.map((c,k)=>`<button type="button" class="cx-pg" data-k="${k}" aria-label="Read page ${k+1} of ${e.comics.length}"><img loading="lazy" src="${esc(c.thumb||c.img)}" alt=""><span>${k+1}</span></button>`).join("")}</div><button type="button" class="btn sm cx-go" data-k="0">Read the comic <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/></svg></button></div>`:""}${e.link?`<a class="btn line sm" href="${esc(e.link.url)}"${/^https?:/.test(e.link.url)?' target="_blank" rel="noopener"':""}>${esc(e.link.label)}</a>`:""}</div>${e.photo?`<img class="oi-ph" loading="lazy" src="${esc(e.photo)}" alt="${esc(e.title)}">`:""}</article>`;
    const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    $("#events").innerHTML=(d.categories||[]).map((c,i)=>`<div class="cat" id="${slug(c.name)}"><button type="button" class="cat-h" aria-expanded="false" aria-controls="cat${i}"><svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[c.icon]||""}</svg><span><b>${esc(c.name)}</b><small>${esc(c.sub)}</small></span><svg class="chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button><div class="cat-b" id="cat${i}"><div><div class="oi-wrap">${c.desc?`<p class="cat-d">${esc(c.desc)}</p>`:""}${(c.items||[]).map(item).join("")}</div></div></div></div>`).join("")||empty("No outreach logged yet.");
    $("#events").addEventListener("click",e=>{const b=e.target.closest(".cx-pg,.cx-go");if(b)comicReader(JSON.parse(b.closest(".cx").dataset.pages),+b.dataset.k)});
    $("#events").onclick=e=>{const b=e.target.closest(".cat-h");if(!b)return;const o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o);b.parentElement.classList.toggle("open",o)};
    const hc=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(hc&&hc.classList.contains("cat")){const hb=hc.querySelector(".cat-h");hb.setAttribute("aria-expanded","true");hc.classList.add("open","flash");setTimeout(()=>hc.scrollIntoView({behavior:"smooth",block:"start"}),350);setTimeout(()=>hc.classList.remove("flash"),2600)}}
  if(P==="awards"){const a=await j("awards");const box=$("#awards");
    box.innerHTML=a.awards.map((x,i)=>`<li class="aw"><time class="num">${esc(x.season)}</time><div>${x.result?`<span class="res">${esc(x.result)}</span>`:""}<h3>${esc(x.title||x.event)}</h3><p>${esc(x.text)}</p>
      <button type="button" class="btn line awbtn" aria-expanded="false" aria-controls="aw${i}">Read more <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>
      <div class="awmore" id="aw${i}"><div>${(x.story&&x.story.length?x.story:["The full story of this award is coming soon."]).map(t=>`<p>${esc(t)}</p>`).join("")}</div></div></div>${x.photo?`<img loading="lazy" src="${esc(x.photo)}" alt="${esc(x.title||x.event)}">`:"<span></span>"}</li>`).join("")||empty("No results logged yet.");
    box.onclick=e=>{const b=e.target.closest(".awbtn");if(!b)return;const o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o);b.closest(".aw").classList.toggle("open",o);b.firstChild.textContent=o?"Show less ":"Read more "}}
  if(P==="gallery")await gallery();
  if(P==="seasons"){const s=await j("seasons");$("#cur").innerHTML=`<h2>${esc(s.current.name)}</h2><p style="color:var(--mute);margin-top:12px">${esc(s.current.game)}</p>${s.current.summary?`<p>${esc(s.current.summary)}</p>`:""}`;
    $("#curstat").innerHTML=s.current.status.map(x=>{const [a,...b]=x.split(":");return `<tr><th>${esc(b.length?a:"")}</th><td>${esc(b.length?b.join(":"):x)}</td></tr>`}).join("");
    const L=s.legacy;if(L){$("#lgt").textContent=L.title||"";$("#lgi").textContent=L.intro||"";
      $("#lgs").innerHTML=(L.stats||[]).map(x=>`<div class="num-item" tabindex="0"><b class="bignum">${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join("");
      $("#lgl").innerHTML=(L.seasons||[]).map((x,i)=>`<li class="lg-card${i?"":" lg-new"}"><div class="lg-hd"><h3>${esc(x.season)} <small>Season</small></h3>${x.game?`<span class="lg-game">${esc(x.game)}</span>`:""}${x.tag?`<span class="lg-tag">${esc(x.tag)}</span>`:""}</div>
        <ul class="lg-aws">${(x.awards||[]).map((a,k)=>`<li class="lg-aw" style="--k:${k}">${medal(a.medal)}<div><b>${esc(a.title)}</b>${a.event?`<span>${esc(a.event)}</span>`:""}</div></li>`).join("")}</ul></li>`).join("")}}
  if(P==="sponsors"){
    if(!S.sponsorsEnabled){$("main").innerHTML=`<div class="wrap head"><h1>Not yet</h1><p>This page isn't open yet. Check back soon.</p><p><a class="btn" href="index.html">Back to home</a></p></div>`;return}
    const d=await j("sponsors");$("#sp").innerHTML=d.sponsors.map(s=>`<article class="spc pf-card"><b class="gift">${esc(s.gift)}</b><h3>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`:esc(s.name)}</h3><p>${esc(s.detail)}</p>${s.code?`<button type="button" class="code" data-code="${esc(s.code)}">Code <b>${esc(s.code)}</b><span>Copy</span></button>`:""}</article>`).join("");
    $("#sp").onclick=e=>{const b=e.target.closest(".code");if(!b)return;navigator.clipboard?.writeText(b.dataset.code).then(()=>{b.querySelector("span").textContent="Copied";setTimeout(()=>b.querySelector("span").textContent="Copy",1800)})};
    $("#fund").innerHTML=(d.fundraising||[]).map(f=>`<article class="pf-card fcard"><div class="pf-pad"><span class="kick">${esc(f.title)}</span><b class="raised">${esc(f.raised)} <small>raised</small></b><p>${esc(f.text)}</p></div><div class="fimgs">${f.images.map(i=>`<img loading="lazy" src="${esc(i)}" alt="">`).join("")}</div></article>`).join("");
    const pk=$("#pkg"),gf=$("#gfm");if(S.sponsorshipPackage&&S.sponsorshipPackage!=="#")pk.href=S.sponsorshipPackage;else pk.outerHTML=`<a class="btn" href="contact.html">Contact us about sponsoring</a>`;if(S.gofundme&&S.gofundme!=="#")gf.href=S.gofundme;else gf.remove()}
  if(P==="contact")contact(S);
  const NL=S.newsletter;if(NL&&/^https:\/\//.test(NL.url||""))document.querySelectorAll("[data-news]").forEach(n=>{n.querySelector("[data-news-name]").textContent=NL.name;n.querySelector("[data-news-text]").textContent=NL.text;n.querySelector("[data-news-link]").href=NL.url;n.hidden=false});
  document.dispatchEvent(new Event("site:ready"));
  }catch(e){const m=$("main .wrap:last-child")||$("main");m.insertAdjacentHTML("beforeend",empty("Some content didn't load. Refresh the page, or check the data file for a missing comma or quote."))}
}
async function gallery(){const g=await j("gallery");const f=$("#filters"),box=$("#gal"),dlg=$("#lb");
  const STEP=48;let list=[],shown=0;const more=document.createElement("button");more.type="button";more.className="btn line galmore";box.after(more);
  const card=p=>`<button type="button" data-src="${esc(p.src)}" data-cap="${esc(p.caption)}" data-id="${esc(p.id||"")}"><i class="gid" aria-hidden="true">${esc(p.id||"")}</i><img loading="lazy" decoding="async" src="${esc(p.thumb||p.src)}" alt="${esc(p.caption||"Reapers photo")}">${p.caption?`<span>${esc(p.caption)}</span>`:""}</button>`;
  const page=()=>{box.insertAdjacentHTML("beforeend",list.slice(shown,shown+STEP).map(card).join(""));shown=Math.min(shown+STEP,list.length);more.hidden=shown>=list.length;more.textContent=`Show more photos (${list.length-shown} left)`};
  more.onclick=page;
  const draw=c=>{list=g.photos.filter(p=>c==="All"||p.category===c);shown=0;box.innerHTML=list.length?"":empty("No photos in this category yet.");page()};
  if(!g.categories.length)f.style.display="none";
  f.innerHTML=["All",...g.categories].map((c,i)=>`<button type="button" aria-pressed="${!i}">${esc(c)}</button>`).join("");
  f.onclick=e=>{const b=e.target.closest("button");if(!b)return;f.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));draw(b.textContent)};
  draw("All");
  box.onclick=e=>{const b=e.target.closest("button[data-src]");if(!b)return;$("#lbimg").src=b.dataset.src;$("#lbimg").alt=b.dataset.cap;$("#lbcap").textContent=b.dataset.cap;const li=$("#lbid");if(li)li.textContent=b.dataset.id;dlg.showModal()};
  dlg.onclick=e=>{if(e.target===dlg||e.target.closest(".close"))dlg.close()}}
function contact(S){const f=$("#cform"),m=$("#msg"),btn=f.querySelector("button");
  $("#clist").innerHTML=[{label:"Email",url:"mailto:"+S.email,show:S.email},...S.socials,...S.extraLinks].filter(l=>l.url&&l.url!=="#").map(l=>`<li><a href="${esc(l.url)}"${l.url.startsWith("mailto")?"":' target="_blank" rel="noopener"'}>${esc(l.label)}<span>${esc(l.show||l.url.replace(/^https?:\/\/(www\.)?/,"").replace(/\/$/,""))}</span></a></li>`).join("");
  f.onsubmit=async e=>{e.preventDefault();if(f.website.value)return;m.className="status";$("#mailfb")?.remove();
    // Sends straight from the site. Uses Web3Forms if an access key is set in data/site.json,
    // else Formspree if a form ID is set, else FormSubmit. If sending fails, offers an email button instead.
    let url,body,headers={Accept:"application/json"};const subj="Website message from "+f.name.value;
    if(S.web3formsKey){url="https://api.web3forms.com/submit";headers["Content-Type"]="application/json";body=JSON.stringify({access_key:S.web3formsKey,subject:subj,from_name:"Reapers website",name:f.name.value,email:f.email.value,message:f.message.value})}
    else if(S.formspreeId){url="https://formspree.io/f/"+S.formspreeId;body=new FormData(f);body.delete("website");body.append("_subject",subj)}
    else{/* no sending service set up yet: open the visitor's email app right away instead of waiting on a service that may be down */
      location.href=`mailto:${S.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(f.message.value+"\n\nFrom: "+f.name.value+"\nReply to: "+f.email.value)}`;
      m.textContent="Opening your email app with the message filled in. Just press send there.";return}
    btn.disabled=true;btn.firstChild.textContent="Sending… ";m.textContent="";
    try{const ac=new AbortController();const to=setTimeout(()=>ac.abort(),12000);const r=await fetch(url,{method:"POST",headers,body,signal:ac.signal});clearTimeout(to);const d=await r.json().catch(()=>({}));
      if(/activat/i.test(d.message||"")){m.textContent="Almost there: the team inbox just got a one time activation email. Once someone clicks it, messages will go through.";return}
      if(!r.ok||d.success==="false"||d.success===false)throw new Error(d.message||("HTTP "+r.status));f.reset();m.textContent="Sent! We'll reply to the email you gave us."}
    catch(err){console.error("Contact form:",err);m.className="status err";m.textContent="That didn't go through. You can send it by email instead:";
      const href=`mailto:${S.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(f.message.value+"\n\nReply to: "+f.email.value)}`;
      m.insertAdjacentHTML("afterend",`<p id="mailfb"><a class="btn line" href="${href}">Email ${esc(S.email)}</a></p>`)}
    finally{btn.disabled=false;btn.firstChild.textContent="Send message "}}}
init();

/* Engineering portfolio (robot page). Content lives in data/portfolio.json */
async function portfolio(){const d=await j("portfolio");
  const pressed=(list,i)=>list.forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===i));
  const swap=(el,html)=>{el.classList.remove("pf-show");void el.offsetWidth;el.innerHTML=html;el.classList.add("pf-show")};
  /* Overview with hotspots */
  const o=d.overview,ov=$("#pfOverview");
  ov.innerHTML=`<div class="ov pf-card"><div class="ov-img pf-white"><img src="${esc(o.image)}" alt="Lil' Grim, full CAD model">${o.parts.map((p,i)=>`<button type="button" class="hot" data-i="${i}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.name)}"><span>${i+1}</span></button>`).join("")}</div>
    <div class="ov-side"><div class="pills">${o.parts.map((p,i)=>`<button type="button" data-i="${i}"><b>${i+1}</b> ${esc(p.name)}</button>`).join("")}</div><div class="ov-panel pf-show" aria-live="polite"></div></div></div>`;
  const ovb=[...ov.querySelectorAll("[data-i]")],ovp=ov.querySelector(".ov-panel");
  const ovSet=i=>{pressed(ovb,i);const p=o.parts[i];swap(ovp,`<h3>${esc(p.name)}</h3>${p.text.map(t=>`<p>${esc(t)}</p>`).join("")}`)};
  ov.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)ovSet(+b.dataset.i)});ovSet(0);
  /* Subsystems tabs */
  const sb=$("#pfSubs");
  sb.innerHTML=`<div class="pf-card"><div class="pills big" role="tablist">${d.subsystems.map((s,i)=>`<button type="button" role="tab" data-i="${i}">${esc(s.name)}</button>`).join("")}</div><div class="sub pf-show"></div></div>`;
  const sbb=[...sb.querySelectorAll("[data-i]")],sbp=sb.querySelector(".sub");
  const sbSet=i=>{pressed(sbb,i);const s=d.subsystems[i];swap(sbp,`<div><h3>${esc(s.name)}</h3><ul class="pf-list">${s.points.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div><figure class="pf-white"><img src="${esc(s.image)}" alt="${esc(s.name)} CAD"></figure>`)};
  sb.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)sbSet(+b.dataset.i)});sbSet(0);
  d.subsystems.forEach(s=>{new Image().src=s.image});
  /* Design process timeline */
  const T=d.timeline,tl=$("#pfTimeline"),M=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dt=s=>{const [y,m,dd]=s.split("-").map(Number);return{y,m,d:dd,long:`${M[m-1]} ${dd}, ${y}`,short:`${M[m-1].slice(0,3)} ${dd}`}};
  let lastM=0;
  tl.innerHTML=`<div class="tl pf-card" tabindex="0" aria-label="Design process timeline. Use left and right arrow keys."><div class="tl-stage"><figure class="tl-img pf-white"><img alt=""></figure><div class="tl-text"><div class="tl-meta"><span class="tl-n"></span><span class="tl-tag"></span></div><h3 class="tl-date"></h3><p class="tl-p"></p>
    <div class="tl-ctrl"><button type="button" class="tool tl-prev" aria-label="Previous step"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="tool tl-play" aria-label="Play"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path class="ic" d="M8 5v14l11-7z"/></svg></button><button type="button" class="tool tl-next" aria-label="Next step"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div>
    <div class="tl-bar"><i></i></div><div class="tl-rail"><ol class="tl-track">${T.map((t,i)=>{const x=dt(t.date);const lab=x.m!==lastM?`<em>${M[x.m-1]}</em>`:"";lastM=x.m;return`<li>${lab}<button type="button" data-i="${i}" aria-label="${esc(x.long)}">${esc(x.short)}</button></li>`}).join("")}</ol></div></div>`;
  const box=tl.querySelector(".tl"),stage=tl.querySelector(".tl-stage"),img=tl.querySelector(".tl-img img"),rail=tl.querySelector(".tl-rail"),chips=[...tl.querySelectorAll(".tl-track button")],bar=tl.querySelector(".tl-bar i"),play=tl.querySelector(".tl-play");
  let cur=-1,timer=0,dir=1;
  const go=(i,user)=>{i=(i+T.length)%T.length;if(i===cur)return;dir=i>cur?1:-1;cur=i;if(user)stop();const t=T[i],x=dt(t.date);
    stage.style.setProperty("--dir",dir);stage.classList.remove("pf-show");void stage.offsetWidth;
    img.src=t.image;img.alt=`Design process, ${x.long}`;tl.querySelector(".tl-n").textContent=`${String(i+1).padStart(2,"0")} / ${T.length}`;
    const tg=tl.querySelector(".tl-tag");tg.textContent=t.tag||"CAD";tg.classList.toggle("real",!!t.tag);
    tl.querySelector(".tl-date").textContent=x.long;tl.querySelector(".tl-p").textContent=t.text;stage.classList.add("pf-show");
    chips.forEach((c,k)=>{c.setAttribute("aria-pressed",k===i);c.classList.toggle("past",k<i)});bar.style.transform=`scaleX(${(i+1)/T.length})`;
    const c=chips[i];rail.scrollTo({left:c.offsetLeft-rail.clientWidth/2+c.offsetWidth/2,behavior:"smooth"});
    if(T[i+1])new Image().src=T[i+1].image};
  const stop=()=>{clearInterval(timer);timer=0;play.setAttribute("aria-label","Play");play.querySelector(".ic").setAttribute("d","M8 5v14l11-7z");box.classList.remove("playing")};
  const start=()=>{timer=setInterval(()=>go(cur+1),4200);play.setAttribute("aria-label","Pause");play.querySelector(".ic").setAttribute("d","M7 5h4v14H7zM13 5h4v14h-4z");box.classList.add("playing")};
  play.onclick=()=>timer?stop():start();
  tl.querySelector(".tl-prev").onclick=()=>go(cur-1,1);tl.querySelector(".tl-next").onclick=()=>go(cur+1,1);
  rail.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)go(+b.dataset.i,1)});
  box.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();go(cur+1,1)}if(e.key==="ArrowLeft"){e.preventDefault();go(cur-1,1)}});
  let sx=null;stage.addEventListener("pointerdown",e=>{sx=e.clientX});stage.addEventListener("pointerup",e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40)go(cur+(e.clientX<sx?1:-1),1);sx=null});
  new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting&&timer)stop()}),{threshold:0}).observe(box);
  go(0);
  /* Shooter */
  const sh=d.shooter,sv=$("#pfShooter"),vc=["#e0192b","#3b4fd8","#22a35a","#e8a317"];
  sv.innerHTML=`<div class="two pf-gap"><figure class="pf-white pf-card arc"><img src="${esc(sh.image)}" alt="Current shooter with launch arcs"><span class="chip">${esc(sh.note)}</span></figure><div class="pf-card pf-pad"><h3>Pros</h3><ul class="pf-list">${sh.pros.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div></div>
    <div class="pf-card ver"><div class="ver-head"><h3>Comparison</h3><div class="pills">${sh.versions.map((v,i)=>`<button type="button" data-i="${i}" style="--vc:${vc[i%4]}">${esc(v.name)}</button>`).join("")}</div></div><div class="sub pf-show"></div></div>`;
  const vb=[...sv.querySelectorAll(".ver [data-i]")],vp=sv.querySelector(".ver .sub");
  const vSet=i=>{pressed(vb,i);const v=sh.versions[i];swap(vp,`<div><span class="vbadge" style="--vc:${vc[i%4]}">${esc(v.name)}</span><p>${esc(v.text)}</p></div><figure class="pf-white"><img src="${esc(v.image)}" alt="Shooter ${esc(v.name)} CAD"></figure>`)};
  sv.addEventListener("click",e=>{const b=e.target.closest(".ver [data-i]");if(b)vSet(+b.dataset.i)});vSet(0);sh.versions.forEach(v=>{new Image().src=v.image});
  /* Physics: a playful toy built on the team's real numbers (data/portfolio.json physics) */
  const ph=d.physics,pv=$("#pfPhysics"),FW=ph.flywheel,BALL=ph.ball,EFF=ph.efficiency;
  const fmt=(v,dp)=>Number(v).toLocaleString(undefined,{minimumFractionDigits:dp,maximumFractionDigits:dp});
  const dps=v=>(String(v).split(".")[1]||"").length;
  pv.innerHTML=`<div class="phx">
    <div class="phx-q"><span class="phx-bub">The big question</span><p>${esc(ph.question)}</p></div>
    ${ph.showToy?`    <div class="phx-toy pf-card">
      <div class="phx-stage" aria-hidden="true"><svg viewBox="-25 -40 400 380" class="phx-svg"><rect x="20" y="295" width="300" height="30" rx="15" class="s-plate"/><path d="M17.2 279.5A170 170 0 0 1 106.3 47.4C176.3 27.4 288 135 288 205L288 299L23.2 299Z" class="s-side"/><path d="M31.6 272.5A154 154 0 0 1 112.3 62.2" class="s-hood"/><circle cx="31.6" cy="272.5" r="7" class="s-cap"/><circle cx="112.3" cy="62.2" r="7" class="s-cap"/><g class="s-ml"><path d="M223.9 128.0A94 94 0 0 1 260.8 180.7"/><path d="M262.6 221.3A94 94 0 0 1 230.4 277.0"/></g><g class="s-fw"><circle cx="170" cy="205" r="78" class="s-tire"/><g class="s-tr"><path d="M246.0 205.0L239.0 205.0"/><path d="M241.4 231.0L234.8 228.6"/><path d="M228.2 253.9L222.9 249.4"/><path d="M208.0 270.8L204.5 264.8"/><path d="M183.2 279.8L182.0 273.0"/><path d="M156.8 279.8L158.0 273.0"/><path d="M132.0 270.8L135.5 264.8"/><path d="M111.8 253.9L117.1 249.4"/><path d="M98.6 231.0L105.2 228.6"/><path d="M94.0 205.0L101.0 205.0"/><path d="M98.6 179.0L105.2 181.4"/><path d="M111.8 156.1L117.1 160.6"/><path d="M132.0 139.2L135.5 145.2"/><path d="M156.8 130.2L158.0 137.0"/><path d="M183.2 130.2L182.0 137.0"/><path d="M208.0 139.2L204.5 145.2"/><path d="M228.2 156.1L222.9 160.6"/><path d="M241.4 179.0L234.8 181.4"/></g><circle cx="170" cy="205" r="66" class="s-rim"/><g class="s-ws"><path d="M158.0 165.8A41 41 0 0 1 182.0 165.8"/><path d="M203.6 181.5A41 41 0 0 1 211.0 204.3"/><path d="M202.7 229.7A41 41 0 0 1 183.3 243.8"/><path d="M156.7 243.8A41 41 0 0 1 137.3 229.7"/><path d="M129.0 204.3A41 41 0 0 1 136.4 181.5"/></g><circle cx="170" cy="205" r="15" class="s-hub"/><path d="M177.0 205.0L173.5 211.1L166.5 211.1L163.0 205.0L166.5 198.9L173.5 198.9Z" class="s-hex"/></g><g class="s-ball"><g class="s-bspin"><circle r="34" class="s-bf"/><g class="s-bh"><circle r="5"/><circle cx="17.0" cy="0.0" r="4.2"/><circle cx="8.5" cy="14.7" r="4.2"/><circle cx="-8.5" cy="14.7" r="4.2"/><circle cx="-17.0" cy="0.0" r="4.2"/><circle cx="-8.5" cy="-14.7" r="4.2"/><circle cx="8.5" cy="-14.7" r="4.2"/></g></g><path d="M-20 -14A24 24 0 0 1 -4 -26" class="s-hl"/></g></svg>
        <div class="phx-pop" hidden></div>
      </div>
      <div class="phx-ctl">
        <div class="phx-read"><span>Flywheel</span><b class="phx-rpm">0</b><small>rpm</small></div>
        <div class="phx-bar"><i class="phx-fill"></i></div>
        <div class="phx-read sm"><span>Energy stored</span><b class="phx-j">0.00</b><small>J</small></div>
        <button type="button" class="btn phx-go">Hold to spin it up</button>
        <p class="phx-tip">Hold until it hits ${fmt(6000,0)} rpm, then let go to shoot.</p>
      </div>
    </div>`:""}
    <div class="phx-facts">${(ph.facts||[]).map((f,i)=>`<div class="phx-fact" style="--i:${i}"><b data-v="${f.value}">0</b><small>${esc(f.unit)}</small><span>${esc(f.label)}</span></div>`).join("")}</div>
    <div class="phx-split pf-card">
      <div class="phx-eff"><span class="phx-bub alt">Plot twist</span><b data-eff="${EFF}">0.00%</b><p>of the flywheel's ${fmt(FW,2)} J actually ends up in the ball (${fmt(BALL,2)} J).</p></div>
      <div class="phx-loss"><h3>So where did the rest go?</h3><ul>${(ph.losses||[]).map((l,i)=>`<li style="--i:${i}">${esc(l)}</li>`).join("")}</ul></div>
    </div>
    <div class="phx-math"><h3 class="phx-mh">The math</h3><div class="phx-steps">${ph.steps.map((s,i)=>`<div class="phx-step"><b>${i+1}</b><h4>${esc(s.title)}</h4><ul>${s.given.map(t=>`<li>${esc(t)}</li>`).join("")}</ul><div class="phx-eq">${s.math.map(t=>`<div>${esc(t)}</div>`).join("")}</div></div>`).join("")}</div></div>
    <div class="phx-so"><span class="phx-bub">So what?</span><p>${esc(ph.conclusion)}</p></div>
  </div>`;
  /* Flywheel toy: hidden for now (johny, Dec 10). Set physics.showToy true in data/portfolio.json to bring it back */
  if(pv.querySelector(".phx-toy")){
    const toy=pv.querySelector(".phx-toy"),fw=toy.querySelector(".s-fw"),ball=toy.querySelector(".s-ball"),bspin=toy.querySelector(".s-bspin"),ml=toy.querySelector(".s-ml"),fill=toy.querySelector(".phx-fill"),rpmEl=toy.querySelector(".phx-rpm"),jEl=toy.querySelector(".phx-j"),go=toy.querySelector(".phx-go"),tip=toy.querySelector(".phx-tip"),pop=toy.querySelector(".phx-pop");
    // geometry matches the drawing: wheel center, ball path radius, rest and exit angles
    const CX=170,CY=205,RP=112,A0=-190,A1=-112,D2R=Math.PI/180,ex=Math.cos(A1*D2R),ey=Math.sin(A1*D2R),tx=-ey,ty=ex;
    let charge=0,hold=false,ang=0,bang=0,raf=0,last=0,shot=null,reload=0,pressT=0;
    const place=(x,y,sc,op)=>{ball.setAttribute("transform",`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${sc.toFixed(3)})`);ball.style.opacity=op};
    const atAngle=a=>[CX+RP*Math.cos(a*D2R),CY+RP*Math.sin(a*D2R)];
    const rest=()=>{const [x,y]=atAngle(A0);place(x,y,1,1)};rest();
    const say=t=>{tip.textContent=t};
    const rpmNow=()=>Math.round(charge*6000/10)*10;
    function fire(t){shot={t0:t};toy.classList.remove("full");pop.hidden=true;pop.classList.remove("in");
      say(`Only ${fmt(EFF,2)}% of that energy went into the shot. Spin it again?`);go.textContent="Spin it again";go.disabled=true}
    function stepShot(t){const e=(t-shot.t0)/1000;
      if(e<.34){const k=e/.34,a=A0+(A1-A0)*k*k;const [x,y]=atAngle(a);place(x,y,1,1);bang+=14}         // rides the hood, speeding up
      else if(e<1.05){const k=(e-.34)/.71,d=420*(e-.34);const [x0,y0]=atAngle(A1);
        place(x0+tx*d,y0+ty*d,1-.25*k,k<.6?1:1-(k-.6)/.4);bang+=10;                                       // flies off along the hood's exit
        if(!pop.classList.contains("in")&&e>.98){pop.hidden=false;pop.innerHTML=`<b>${fmt(BALL,2)} J</b><span>made it into the ball</span>`;void pop.offsetWidth;pop.classList.add("in")}}
      else if(e<1.7){ball.style.opacity=0;if(!pop.classList.contains("in")){pop.hidden=false;pop.innerHTML=`<b>${fmt(BALL,2)} J</b><span>made it into the ball</span>`;void pop.offsetWidth;pop.classList.add("in")}}
      else{const k=Math.min(1,(e-1.7)/.4),o=1+2.2*(k-1)*(k-1)*(k-1)+1.2*(k-1)*(k-1);const [x,y]=atAngle(A0);place(x,y,Math.max(.01,o),1); // pops back in
        if(k>=1){shot=null;go.disabled=false;if(!hold)go.textContent="Spin it again"}}
      bspin.setAttribute("transform",`rotate(${bang%360})`)}
    const tick=t=>{raf=0;const dt=Math.min(.05,(t-(last||t))/1000);last=t;
      if(hold&&!shot)charge=Math.min(1,charge+dt/1.6);else charge=Math.max(0,charge-dt*(shot?.55:.9));
      ang=(ang+charge*charge*1500*dt)%360;fw.setAttribute("transform",`rotate(${ang.toFixed(2)} ${CX} ${CY})`);
      ml.style.opacity=(charge*charge).toFixed(3);
      fill.style.transform=`scaleX(${(charge*charge).toFixed(4)})`;rpmEl.textContent=fmt(rpmNow(),0);jEl.textContent=fmt(FW*charge*charge,2);
      const full=charge>=1&&hold&&!shot;toy.classList.toggle("full",full);if(full)go.textContent="Let go to shoot!";
      if(shot)stepShot(t);
      if(charge>0||hold||shot)raf=requestAnimationFrame(tick);else last=0};
    const run=()=>{if(!raf){last=0;raf=requestAnimationFrame(tick)}};
    const down=e=>{if(e.type==="keydown"){if(e.key!==" "&&e.key!=="Enter")return;if(e.repeat){e.preventDefault();return}}
      e.preventDefault();if(shot||hold)return;hold=true;pressT=performance.now();go.textContent="Keep holding";say("Spinning up");run()};
    const up=()=>{if(!hold)return;hold=false;
      if(charge>=1)fire(performance.now());else{go.textContent="Hold to spin it up";say(performance.now()-pressT<250?`Press and hold until it hits ${fmt(6000,0)} rpm.`:`Let go at ${fmt(rpmNow(),0)} rpm. Hold all the way to ${fmt(6000,0)}!`)}run()};
    go.addEventListener("pointerdown",e=>{if(e.button===0||e.pointerType!=="mouse")down(e)});go.addEventListener("keydown",down);
    addEventListener("pointerup",up);addEventListener("pointercancel",up);addEventListener("blur",up);go.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();up()}});go.addEventListener("contextmenu",e=>e.preventDefault());
  }
  {
    const facts=pv.querySelector(".phx-facts"),split=pv.querySelector(".phx-split");
    const count=(el,v,dp,suf,ms)=>{const t0=performance.now();const f=n=>{const k=Math.min((n-t0)/ms,1),e2=1-Math.pow(1-k,3);el.textContent=fmt(v*e2,dp)+suf;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
    new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();facts.classList.add("go");facts.querySelectorAll("[data-v]").forEach((b,i)=>setTimeout(()=>count(b,+b.dataset.v,dps(b.dataset.v),"",1100),i*120))},{threshold:.35}).observe(facts);
    new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();split.classList.add("go");const b=split.querySelector("[data-eff]");count(b,+b.dataset.eff,2,"%",1400)},{threshold:.35}).observe(split);
  }
  /* Control */
  if(!(d.control||[]).length)$("#pfControl").closest("section").remove();else $("#pfControl").innerHTML=`<div class="ctl">${d.control.map(c=>`<article class="pf-card"><figure class="${/field/.test(c.image)?"dark":"pf-white"}"><img loading="lazy" src="${esc(c.image)}" alt="${esc(c.title)}"></figure><div class="pf-pad"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div></article>`).join("")}</div>`;
}
