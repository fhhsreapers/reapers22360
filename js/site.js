const $=(s,r=document)=>r.querySelector(s);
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
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
 arrow:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'};
document.documentElement.dataset.theme=localStorage.getItem("theme")||"dark";
const shortDate=d=>{if(!d)return "";const [y,m]=String(d||"").split("-");const M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m-1];return M?`${M} ${y}`:esc(d)};

function chrome(S){
  const pages=PAGES.filter(p=>S.sponsorsEnabled||p[0]!=="sponsors.html");
    document.body.insertAdjacentHTML("afterbegin",`<header class="nav"><div class="wrap">
   <a class="brand" href="index.html"><img src="images/logo.png" alt=""><b>${esc(S.teamName)}</b><span class="num">FTC ${esc(S.teamNumber)}</span></a>
   <nav class="links" id="links" aria-label="Main">${pages.map(p=>`<a href="${p[0]}"${p[0]===cur?' aria-current="page"':""}>${p[1]}</a>`).join("")}</nav>
   <button class="tool" id="theme" aria-label="Switch light or dark mode"></button>
   <button class="tool" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="links">${ICON.menu}</button>
  </div><div class="progress" aria-hidden="true"></div></header>`);
  const links=[...S.socials,...S.extraLinks].filter(l=>l.url&&l.url!=="#");
  document.body.insertAdjacentHTML("beforeend",`<footer><div class="wrap foot">
   <div class="fbrand"><img src="images/logo.png" alt=""><div><strong>${esc(S.teamName)} · FTC ${esc(S.teamNumber)}</strong><span>${esc(S.school)}</span><span>${esc(S.tagline)}</span></div></div>
   <nav class="fcol" aria-label="Pages"><small>Pages</small>${pages.map(p=>`<a href="${p[0]}">${p[1]}</a>`).join("")}</nav>
   <div class="fcol"><small>Follow</small>${links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>
   <div class="fcol"><small>Contact</small><a href="mailto:${esc(S.email)}">${esc(S.email)}</a><a href="contact.html">Send us a message</a></div>
  </div><div class="wrap fbase"><span>© ${new Date().getFullYear()} ${esc(S.teamName)} ${esc(S.teamNumber)}</span><details class="ver" id="ver"><summary>Version</summary><div class="verlist"></div></details></div></footer>`);
  j("changelog").then(c=>{const v=$("#ver");v.querySelector("summary").textContent="v"+c.current;v.querySelector(".verlist").innerHTML=c.versions.map(x=>`<div><b>v${esc(x.version)}</b> <span>${esc(x.date)}</span><ul>${x.changes.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}).catch(()=>{});
  const tb=$("#theme");const setIcon=()=>{tb.innerHTML=document.documentElement.dataset.theme==="dark"?ICON.sun:ICON.moon};setIcon();
  tb.onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;localStorage.setItem("theme",t);setIcon()};
  const bg=$("#burger"),nav=$("#links");bg.onclick=()=>{const o=nav.classList.toggle("open");bg.setAttribute("aria-expanded",o)};
  const bar=$(".progress");addEventListener("scroll",()=>{const h=document.documentElement;bar.style.setProperty("--p",h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))},{passive:true});
}
const logRow=(i,meta)=>`<li><time class="num">${meta||""}</time><div>${i.result?`<span class="res">${esc(i.result)}</span>`:""}<h3>${esc(i.title||i.event)}</h3><p>${esc(i.text)}</p></div>${i.photo?`<img loading="lazy" src="${esc(i.photo)}" alt="${esc(i.title||i.event)}">`:"<span></span>"}</li>`;
const ph=s=>s||"images/placeholder.svg";
const empty=t=>`<p class="empty">${t}</p>`;

async function init(){
  const S=await j("site");chrome(S);
  document.title=`${document.title} · ${S.teamName} ${S.teamNumber}`;
  const P=document.body.dataset.page;
  try{
  if(P==="home"){
    if(S.heroVideo)$(".hero").classList.add("has-video"),$(".hero").insertAdjacentHTML("afterbegin",`<video autoplay muted loop playsinline poster="${esc(S.heroPoster)}"><source src="${esc(S.heroVideo)}" type="video/mp4"></video>`);
    $("#lede").textContent=S.tagline;if(S.heroPoster)$("#heroPhoto").style.backgroundImage=`url("${S.heroPoster}")`;$("#mission").textContent=S.mission;$("#teamPhoto").src=ph(S.teamPhoto);
    const [h,se]=await Promise.all([j("highlights"),j("seasons")]);
    $("#season").innerHTML=`<h2>${esc(se.current.name)}</h2><p style="color:var(--mute);margin-top:12px">${esc(se.current.game)}</p><p>${esc(se.current.summary)}</p><table class="spec">${se.current.status.map(s=>{const [a,...b]=s.split(":");return b.length?`<tr><th>${esc(a)}</th><td>${esc(b.join(":"))}</td></tr>`:`<tr><td colspan="2">${esc(s)}</td></tr>`}).join("")}</table>`;
    j("robot").then(r=>{$("#rteaser").innerHTML=r.mechanical.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join("")}).catch(()=>{});
    if(S.podcast){const ep=S.podcast.latestEpisode;$("#hpod").textContent=S.podcast.text;const a=$("#hpodlink");if(ep&&ep.youtubeId){a.href="https://www.youtube.com/watch?v="+ep.youtubeId;a.firstChild.textContent="Watch "+ep.label+" "}else a.href=S.podcast.url}
    $("#recent").innerHTML=h.items.slice(0,3).map(i=>logRow(i,shortDate(i.date))).join("")||empty("No highlights yet.");
  }
  if(P==="about"){const t=await j("team");const ini=n=>n.split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
    if(t.groupPhoto)$("#members").insertAdjacentHTML("beforebegin",`<figure class="groupshot"><img src="${esc(t.groupPhoto)}" alt="The Reapers team"></figure>`);
    const card=m=>`<figure>${m.photo?`<img loading="lazy" src="${esc(m.photo)}" alt="${esc(m.name)}">`:`<div class="mono" aria-hidden="true">${esc(ini(m.name))}</div>`}<figcaption><b>${esc(m.name)}</b><span>${esc(m.role)}</span>${m.bio?`<p>${esc(m.bio)}</p>`:""}</figcaption></figure>`;
    const isM=m=>/mentor/i.test(m.role),men=t.members.filter(isM),stu=t.members.filter(m=>!isM(m));
    $("#members").innerHTML=(men.length?`<div class="sh"><h2>Mentors</h2></div><div class="roster">${men.map(card).join("")}</div>`:"")+`<div class="sh" style="margin-top:72px"><h2>Students</h2></div><div class="roster">${stu.map(card).join("")}</div>`}
  if(P==="robot"){const r=await j("robot");$("#rname").textContent=r.name;$("#rintro").textContent=r.intro;$("#rphoto").src=ph(r.photo);$("#rphoto").alt=r.name;
    $("#cad").innerHTML=r.cad.map(c=>`<figure class="frame" style="margin:0"><img loading="lazy" src="${esc(c.photo)}" alt="${esc(c.caption)}"><figcaption><span>${esc(c.caption)}</span></figcaption></figure>`).join("");
    $("#iter").innerHTML=r.iterations.map(i=>`<tr><td>${esc(i.version)}</td><td>${esc(i.text)}</td></tr>`).join("");
    $("#mech").innerHTML=r.mechanical.map(x=>`<tr><td>${esc(x)}</td></tr>`).join("");$("#prog").innerHTML=r.programming.map(x=>`<tr><td>${esc(x)}</td></tr>`).join("")}
  if(P==="outreach"){const d=await j("outreach");$("#stats").innerHTML=`<caption>Season impact</caption>`+d.stats.map(s=>`<tr><th>${esc(s.label)}</th><td class="n">${esc(typeof s.value==="number"?s.value.toLocaleString():s.value)}</td></tr>`).join("");
    if(S.podcast){const ep=S.podcast.latestEpisode;$("#podtext").textContent=S.podcast.text;$("#podlink").href=S.podcast.url;$("#podimg").src=ph(S.podcast.photo);
      if(ep&&ep.youtubeId){const id=encodeURIComponent(ep.youtubeId),fig=$("#podimg").closest("figure");
        fig.outerHTML=`<figure class="frame yt" style="margin:0"><button type="button" class="ytplay" aria-label="Play ${esc(S.podcast.name)}, ${esc(ep.label)}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" onerror="this.style.visibility='hidden'"><span class="pbtn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></button><figcaption><span>${esc(S.podcast.name)}</span><span>${esc(ep.label)}</span></figcaption></figure>`;
        $(".ytplay").addEventListener("click",e=>{const b=e.currentTarget;b.outerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(S.podcast.name)}, ${esc(ep.label)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`})}}
    $("#events").innerHTML=d.events.map(e=>logRow(e,shortDate(e.date))).join("")||empty("No events logged yet.")}
  if(P==="awards"){const a=await j("awards");$("#awards").innerHTML=a.awards.map(x=>logRow(x,esc(x.season))).join("")||empty("No results logged yet.")}
  if(P==="gallery")await gallery();
  if(P==="seasons"){const s=await j("seasons");$("#cur").innerHTML=`<h2>${esc(s.current.name)}</h2><p style="color:var(--mute);margin-top:12px">${esc(s.current.game)}</p><p>${esc(s.current.summary)}</p>`;
    $("#curstat").innerHTML=s.current.status.map(x=>{const [a,...b]=x.split(":");return `<tr><th>${esc(b.length?a:"")}</th><td>${esc(b.length?b.join(":"):x)}</td></tr>`}).join("");
    $("#past").innerHTML=s.past.map(p=>`<li><time class="num">${esc(p.name.split(" ")[0])}</time><div><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p></div><span></span></li>`).join("")}
  if(P==="sponsors"){
    if(!S.sponsorsEnabled){$("main").innerHTML=`<div class="wrap head"><h1>Not yet</h1><p>This page isn't open yet. Check back soon.</p><p><a class="btn" href="index.html">Back to home</a></p></div>`;return}
    const d=await j("sponsors");$("#sp").innerHTML=d.sponsors.map(s=>`<li><time class="num">${esc(s.tier)}</time><div><h3><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></h3></div><img loading="lazy" src="${esc(s.logo)}" alt="${esc(s.name)} logo"></li>`).join("");
    $("#pkg").href=S.sponsorshipPackage;$("#gfm").href=S.gofundme}
  if(P==="contact")contact(S);
  document.dispatchEvent(new Event("site:ready"));
  }catch(e){const m=$("main .wrap:last-child")||$("main");m.insertAdjacentHTML("beforeend",empty("Some content didn't load. Refresh the page, or check the data file for a missing comma or quote."))}
}
async function gallery(){const g=await j("gallery");const f=$("#filters"),box=$("#gal"),dlg=$("#lb");
  const STEP=48;let list=[],shown=0;const more=document.createElement("button");more.type="button";more.className="btn line galmore";box.after(more);
  const card=p=>`<button type="button" data-src="${esc(p.src)}" data-cap="${esc(p.caption)}"><img loading="lazy" decoding="async" src="${esc(p.thumb||p.src)}" alt="${esc(p.caption||"Reapers photo")}">${p.caption?`<span>${esc(p.caption)}</span>`:""}</button>`;
  const page=()=>{box.insertAdjacentHTML("beforeend",list.slice(shown,shown+STEP).map(card).join(""));shown=Math.min(shown+STEP,list.length);more.hidden=shown>=list.length;more.textContent=`Show more photos (${list.length-shown} left)`};
  more.onclick=page;
  const draw=c=>{list=g.photos.filter(p=>c==="All"||p.category===c);shown=0;box.innerHTML=list.length?"":empty("No photos in this category yet.");page()};
  if(!g.categories.length)f.style.display="none";
  f.innerHTML=["All",...g.categories].map((c,i)=>`<button type="button" aria-pressed="${!i}">${esc(c)}</button>`).join("");
  f.onclick=e=>{const b=e.target.closest("button");if(!b)return;f.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));draw(b.textContent)};
  draw("All");
  box.onclick=e=>{const b=e.target.closest("button[data-src]");if(!b)return;$("#lbimg").src=b.dataset.src;$("#lbimg").alt=b.dataset.cap;$("#lbcap").textContent=b.dataset.cap;dlg.showModal()};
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
