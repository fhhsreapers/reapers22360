const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const jobs=JSON.parse(fs.readFileSync(process.argv[2]));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8766/index.html');const names=await p.evaluate(()=>window.ready);console.log(names.join(' | '));
for(const j of jobs){const t=Date.now();const res=await p.evaluate(o=>window.shot(o),j);fs.writeFileSync(j.out,Buffer.from(res.img.split(',')[1],'base64'));console.log(j.out,Date.now()-t,'ms',JSON.stringify(res.pts))}
await b.close()})();
