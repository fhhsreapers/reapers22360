/* Interactive 3D robot viewer (robot page). Source for js/robot3d.js.
   Rebuild: see tools/robot3d/README.md */
import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Box3,Vector3,Mesh,PlaneGeometry,MeshBasicMaterial,CanvasTexture,NeutralToneMapping,SRGBColorSpace,MathUtils} from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";

const box=document.getElementById("r3d");
if(box)new IntersectionObserver((es,io)=>{if(es[0].isIntersecting){io.disconnect();start()}},{rootMargin:"400px 0px"}).observe(box);

function start(){
  const stage=box.querySelector(".r3d-stage"),bar=box.querySelector(".r3d-load i"),load=box.querySelector(".r3d-load"),msg=box.querySelector(".r3d-msg");
  let renderer;
  try{renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"})}catch(e){box.classList.add("r3d-fail");msg.textContent="3D view needs WebGL, which this browser has turned off.";return}
  let dpr=Math.min(devicePixelRatio||1,1.5);
  renderer.setPixelRatio(dpr);renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=NeutralToneMapping;renderer.toneMappingExposure=1.35;
  stage.appendChild(renderer.domElement);
  const scene=new Scene(),cam=new PerspectiveCamera(32,1,0.01,50);
  scene.add(new HemisphereLight(0xffffff,0x3a2226,2.4));
  const key=new DirectionalLight(0xffffff,2.8);key.position.set(2,3,2.5);scene.add(key);
  const fill=new DirectionalLight(0xffffff,1.3);fill.position.set(-2.5,1.5,-1);scene.add(fill);
  const rim=new DirectionalLight(0xff3344,1.4);rim.position.set(-1,1.2,-3);scene.add(rim);
  const ctl=new OrbitControls(cam,renderer.domElement);
  ctl.enableDamping=true;ctl.dampingFactor=0.08;ctl.enablePan=false;ctl.rotateSpeed=0.8;ctl.autoRotate=true;ctl.autoRotateSpeed=1.6;
  ctl.maxPolarAngle=Math.PI*0.5;

  let R=0,H=0;
  // frame the whole robot for the current box shape (portrait phones use the narrower side)
  function fit(){if(!R)return;const v=MathUtils.degToRad(cam.fov/2),h=Math.atan(Math.tan(v)*Math.max(cam.aspect,0.1)),dist=R/Math.sin(Math.min(v,h))*0.8,t=new Vector3(0,H*0.45,0);
    home={t,p:t.clone().add(new Vector3(0.9,0.55,1.15).normalize().multiplyScalar(dist))};ctl.maxDistance=dist*2.2;
    if(!box.classList.contains("r3d-used")){cam.position.copy(home.p);ctl.target.copy(home.t)}}
  let home=null,visible=true,dirty=true,idleT=0,raf=0,spin=true,lastUser=0;
  const spinBtn=box.querySelector("[data-r3d=spin]");
  const setSpin=v=>{spin=v;spinBtn.setAttribute("aria-pressed",String(v));if(v){lastUser=0}wake()};

  function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();fit();dirty=true;wake()}
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)wake()},{threshold:0}).observe(box);
  ctl.addEventListener("change",()=>{dirty=true});
  ctl.addEventListener("start",()=>{lastUser=performance.now();box.classList.add("r3d-used");wake()});
  ctl.addEventListener("end",()=>{lastUser=performance.now();wake()});

  // keep it smooth on slow laptops: drop resolution if frames run long
  let ft=[],tPrev=0;
  function perf(t){if(tPrev){ft.push(t-tPrev);if(ft.length>40){const a=ft.reduce((s,x)=>s+x,0)/ft.length;ft=[];if(a>34&&dpr>0.75){dpr=Math.max(0.75,dpr-0.25);renderer.setPixelRatio(dpr);size()}}}tPrev=t}

  function frame(t){
    raf=0;
    if(!visible||!home){tPrev=0;return}
    // auto spin eases back in a few seconds after the last drag
    const want=spin&&(!lastUser||t-lastUser>5000)?1.6:0;
    ctl.autoRotate=true;ctl.autoRotateSpeed+=(want-ctl.autoRotateSpeed)*0.04;if(Math.abs(ctl.autoRotateSpeed)<0.005&&!want)ctl.autoRotateSpeed=0;
    const moving=ctl.update();
    if(moving||dirty||ctl.autoRotateSpeed>0){renderer.render(scene,cam);dirty=false;idleT=t}
    perf(t);
    if(ctl.autoRotateSpeed>0||t-idleT<400||want)raf=requestAnimationFrame(frame);else tPrev=0;
  }
  function wake(){if(!raf)raf=requestAnimationFrame(frame)}

  const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load(box.dataset.model,g=>{
    const m=g.scene;
    const b=new Box3().setFromObject(m),c=b.getCenter(new Vector3()),s=b.getSize(new Vector3());
    m.position.sub(new Vector3(c.x,b.min.y,c.z));scene.add(m);
    // soft contact shadow, a single cheap textured quad
    const cv=document.createElement("canvas");cv.width=cv.height=128;const x=cv.getContext("2d"),gr=x.createRadialGradient(64,64,4,64,64,64);
    gr.addColorStop(0,"rgba(0,0,0,.55)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
    const sh=new Mesh(new PlaneGeometry(s.x*1.5,s.z*1.5),new MeshBasicMaterial({map:new CanvasTexture(cv),transparent:true,depthWrite:false}));
    sh.rotation.x=-Math.PI/2;sh.position.y=0.001;scene.add(sh);
    R=s.length()/2;H=s.y;fit();ctl.minDistance=R*0.8;
    cam.position.copy(home.p);ctl.target.copy(home.t);ctl.update();
    load.classList.add("done");box.classList.add("r3d-ready");size();dirty=true;wake();
  },e=>{if(e.total)bar.style.transform=`scaleX(${e.loaded/e.total})`},()=>{box.classList.add("r3d-fail");msg.textContent="The 3D model did not load. Try refreshing the page."});

  // controls
  let fly=0;
  box.querySelector("[data-r3d=reset]").addEventListener("click",()=>{if(!home)return;const p0=cam.position.clone(),t0=ctl.target.clone(),T=performance.now();cancelAnimationFrame(fly);
    const step=n=>{const k=Math.min(1,(n-T)/700),e=1-Math.pow(1-k,3);cam.position.lerpVectors(p0,home.p,e);ctl.target.lerpVectors(t0,home.t,e);dirty=true;wake();if(k<1)fly=requestAnimationFrame(step)};fly=requestAnimationFrame(step);setSpin(true)});
  spinBtn.addEventListener("click",()=>setSpin(!spin));
  const fs=box.querySelector("[data-r3d=full]");
  if(!document.fullscreenEnabled)fs.hidden=true;
  fs.addEventListener("click",()=>{document.fullscreenElement?document.exitFullscreen():box.requestFullscreen().catch(()=>{})});
  document.addEventListener("fullscreenchange",()=>{fs.setAttribute("aria-pressed",String(document.fullscreenElement===box));size()});
}
