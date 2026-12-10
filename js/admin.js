/* Admin handoff: the page text is AES-GCM encrypted in data/handoff.enc.json.
   The key comes from the username and password (PBKDF2), so nothing readable
   is stored on the site. See tools/handoff/encrypt.mjs. */
(()=>{
const f=document.getElementById("login"),msg=document.getElementById("msg"),out=document.getElementById("out");
const u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function open(user,pass){
  const d=await (await fetch("data/handoff.enc.json?"+Date.now())).json();
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(user.trim().toLowerCase()+"\n"+pass),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:u8(d.salt),iterations:d.iter},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u8(d.iv)},key,u8(d.ct)));
}
f.addEventListener("submit",async e=>{e.preventDefault();
  const b=f.querySelector("button");b.disabled=true;msg.textContent="Checking...";
  let text;try{text=await open(f.user.value,f.pass.value)}catch{text=null}
  b.disabled=false;f.pass.value="";
  if(text==null){msg.textContent="Wrong username or password.";return}
  msg.textContent="";f.hidden=true;out.hidden=false;
  const pre=out.querySelector("pre");pre.textContent=text;pre.style.whiteSpace="pre-wrap";pre.style.maxWidth="100ch";
  document.getElementById("copy").addEventListener("click",()=>navigator.clipboard.writeText(text).then(()=>{msg.textContent="Copied."}));
  document.getElementById("dl").addEventListener("click",()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/markdown"}));a.download="reapers-site-handoff.md";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
  document.getElementById("lock").addEventListener("click",()=>location.reload());
});
})();
