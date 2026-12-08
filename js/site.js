const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const j=async f=>(await fetch("data/"+f+".json")).json();
const PAGES=[["index.html","Home"],["about.html","About"],["robot.html","Robot"],["outreach.html","Outreach"],["awards.html","Awards"],["gallery.html","Gallery"],["seasons.html","Seasons"],["sponsors.html","Sponsors"],["contact.html","Contact"]];
const cur=(location.pathname.split("/").pop()||"index.html");
const stored=localStorage.getItem("theme");
document.documentElement.dataset.theme=stored||"dark";
function card(i){return `<article class="card reveal"><img loading="lazy" src="${esc(i.photo||i.logo)}" alt="${esc(i.title||i.name)}"><div class="b"><div class="m">${esc(i.date||i.role||i.tier||i.result||"")}</div><h3>${esc(i.title||i.name||i.event)}</h3><p>${esc(i.text||i.bio||"")}</p></div></article>`}
function reveal(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll(".reveal:not(.in)").forEach(el=>io.observe(el))}
function counters(){document.querySelectorAll("[data-count]").forEach(el=>{const t=+el.dataset.count;if(!t){el.textContent=t;return}let n=0;const s=Math.max(1,Math.ceil(t/50));const id=setInterval(()=>{n=Math.min(t,n+s);el.textContent=n.toLocaleString();if(n>=t)clearInterval(id)},25)})}
async function init(){
  const S=await j("site");
  const pages=PAGES.filter(p=>S.sponsorsEnabled||p[0]!=="sponsors.html");
  document.body.insertAdjacentHTML("afterbegin",`<header class="nav"><div class="wrap"><a class="brand" href="index.html"><img src="images/logo.svg" alt="${esc(S.teamName)} logo"><span>${esc(S.teamName)} <em>${esc(S.teamNumber)}</em></span></a><nav class="links" id="links" aria-label="Main">${pages.map(p=>`<a href="${p[0]}" class="${p[0]===cur?"on":""}">${p[1]}</a>`).join("")}</nav><div style="display:flex;gap:8px"><button class="icon-btn" id="theme" aria-label="Toggle light or dark mode">◐</button><button class="icon-btn" id="burger" aria-label="Menu">☰</button></div></div></header>`);
  const all=[...S.socials,...S.extraLinks];
  document.body.insertAdjacentHTML("beforeend",`<footer><div class="wrap fgrid"><div><div class="brand"><img src="images/logo.svg" alt=""><span>${esc(S.teamName)} <em>${esc(S.teamNumber)}</em></span></div><small>${esc(S.school)} · FIRST Tech Challenge</small><br><small><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></small></div><div>${all.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div></div></footer>`);
  $("#theme").onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;localStorage.setItem("theme",t)};
  $("#burger").onclick=()=>$("#links").classList.toggle("open");
  document.title=`${document.title.split("|")[0].trim()} | ${S.teamName} ${S.teamNumber}`;
  const P=document.body.dataset.page;
  if(P==="home")await home(S);
  if(P==="about"){$("#members").innerHTML=(await j("team")).members.map(card).join("")}
  if(P==="robot")await robot();
  if(P==="outreach"){const d=await j("outreach");$("#stats").innerHTML=d.stats.map(s=>`<div class="stat reveal"><b data-count="${+s.value}">0</b><span>${esc(s.label)}</span></div>`).join("");$("#events").innerHTML=d.events.map(card).join("")}
  if(P==="awards"){$("#awards").innerHTML=(await j("awards")).awards.map(a=>card({...a,title:a.event,date:a.season+" · "+a.result})).join("")}
  if(P==="gallery")await gallery();
  if(P==="seasons")await seasons();
  if(P==="sponsors")await sponsors(S);
  if(P==="contact")contact(S);
  reveal();counters();
}
async function home(S){
  $("#heroSlot").innerHTML=(S.heroVideo?`<video autoplay muted loop playsinline poster="${esc(S.heroPoster)}"><source src="${esc(S.heroVideo)}"></video>`:`<div class="poster"></div>`)+`<div class="grid"></div>`;
  $("#tagline").textContent=S.tagline;$("#mission").textContent=S.mission;$("#teamPhoto").src=S.teamPhoto;
  const [h,se]=await Promise.all([j("highlights"),j("seasons")]);
  $("#recent").innerHTML=h.items.slice(0,3).map(card).join("");
  $("#season").innerHTML=`<small>${esc(se.current.game)}</small><h3>${esc(se.current.name)}</h3><p>${esc(se.current.summary)}</p><ul class="ticks">${se.current.status.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`;
}
async function robot(){const r=await j("robot");$("#rname").textContent=r.name;$("#rintro").textContent=r.intro;$("#rphoto").src=r.photo;
  $("#cad").innerHTML=r.cad.map(c=>card({title:c.caption,photo:c.photo})).join("");
  $("#iter").innerHTML=r.iterations.map(i=>`<div class="reveal"><h3>${esc(i.version)}</h3><p>${esc(i.text)}</p></div>`).join("");
  $("#mech").innerHTML=r.mechanical.map(x=>`<li>${esc(x)}</li>`).join("");$("#prog").innerHTML=r.programming.map(x=>`<li>${esc(x)}</li>`).join("")}
async function gallery(){const g=await j("gallery");const f=$("#filters"),box=$("#gal");
  const draw=c=>{box.innerHTML=g.photos.filter(p=>c==="All"||p.category===c).map(p=>`<figure class="reveal" data-src="${esc(p.src)}" data-cap="${esc(p.caption)}"><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.caption)}"><figcaption>${esc(p.caption)}</figcaption></figure>`).join("");reveal()};
  f.innerHTML=["All",...g.categories].map((c,i)=>`<button class="chip ${i?"":"on"}">${esc(c)}</button>`).join("");
  f.onclick=e=>{if(e.target.tagName!=="BUTTON")return;f.querySelectorAll(".chip").forEach(b=>b.classList.remove("on"));e.target.classList.add("on");draw(e.target.textContent)};
  draw("All");const lb=$("#lb");
  box.onclick=e=>{const fg=e.target.closest("figure");if(!fg)return;$("#lbimg").src=fg.dataset.src;$("#lbcap").textContent=fg.dataset.cap;lb.classList.add("on")};
  lb.onclick=()=>lb.classList.remove("on");document.onkeydown=e=>{if(e.key==="Escape")lb.classList.remove("on")}}
async function seasons(){const s=await j("seasons");$("#cur").innerHTML=`<div class="card"><div class="b"><div class="m">Current · ${esc(s.current.game)}</div><h3>${esc(s.current.name)}</h3><p>${esc(s.current.summary)}</p><ul class="ticks">${s.current.status.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div>`;
  $("#past").innerHTML=s.past.map(p=>`<div class="reveal"><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p></div>`).join("")}
async function sponsors(S){
  if(!S.sponsorsEnabled){document.querySelector("main").innerHTML=`<div class="page-top wrap"><h1>Coming soon</h1><p>This page isn't available yet.</p><a class="btn" href="index.html">Back home</a></div>`;return}
  const d=await j("sponsors");$("#sp").innerHTML=d.sponsors.map(s=>`<a class="card reveal" href="${esc(s.url)}" target="_blank" rel="noopener"><img src="${esc(s.logo)}" alt="${esc(s.name)}"><div class="b"><div class="m">${esc(s.tier)}</div><h3>${esc(s.name)}</h3></div></a>`).join("");
  $("#pkg").href=S.sponsorshipPackage;$("#gfm").href=S.gofundme}
function contact(S){const f=$("#cform"),m=$("#msg");$("#mail").href="mailto:"+S.email;$("#mail").textContent=S.email;
  $("#soc").innerHTML=[...S.socials,...S.extraLinks].map(l=>`<a class="btn ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" ");
  f.onsubmit=async e=>{e.preventDefault();if(f.website.value)return;
    if(!S.formspreeId){location.href=`mailto:${S.email}?subject=${encodeURIComponent("Website message from "+f.name.value)}&body=${encodeURIComponent(f.message.value+"\n\n"+f.email.value)}`;return}
    m.textContent="Sending…";try{const r=await fetch("https://formspree.io/f/"+S.formspreeId,{method:"POST",headers:{Accept:"application/json"},body:new FormData(f)});if(r.ok){f.reset();m.textContent="Thanks! We'll get back to you soon."}else throw 0}catch{m.textContent="Something went wrong. Please email us directly."}}}
init();
