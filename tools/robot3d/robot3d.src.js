/* Spinning 3D robot (robot page, beside the intro). Source for js/robot3d.js.
   Rebuild: see tools/robot3d/README.md */
import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Box3,Vector3,Mesh,PlaneGeometry,MeshBasicMaterial,CanvasTexture,NeutralToneMapping,SRGBColorSpace,MathUtils} from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";

const box=document.getElementById("r3d");
if(box)new IntersectionObserver((es,io)=>{if(es[0].isIntersecting){io.disconnect();start()}},{rootMargin:"300px 0px"}).observe(box);

function start(){
  const stage=box.querySelector(".r3d-stage"),bar=box.querySelector(".r3d-load i"),load=box.querySelector(".r3d-load");
  let renderer;
  try{renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"})}catch(e){box.hidden=true;return}
  let dpr=Math.min(devicePixelRatio||1,2);
  renderer.setPixelRatio(dpr);renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=NeutralToneMapping;renderer.toneMappingExposure=1.35;
  renderer.setClearColor(0x000000,0);
  stage.appendChild(renderer.domElement);
  const scene=new Scene(),cam=new PerspectiveCamera(26,1,0.01,50);
  scene.add(new HemisphereLight(0xffffff,0x3a2226,2.4));
  const key=new DirectionalLight(0xffffff,2.8);key.position.set(2,3,2.5);scene.add(key);
  const fill=new DirectionalLight(0xffffff,1.3);fill.position.set(-2.5,1.5,-1);scene.add(fill);
  const rim=new DirectionalLight(0xff3344,1.4);rim.position.set(-1,1.2,-3);scene.add(rim);

  // Fixed isometric tilt: spin sideways and zoom. Pause freezes the spin; unpaused it resumes and zooms back out
  const ISO=MathUtils.degToRad(57);
  const ctl=new OrbitControls(cam,renderer.domElement);
  ctl.enableDamping=true;ctl.dampingFactor=0.07;ctl.enablePan=false;ctl.enableZoom=true;ctl.zoomSpeed=0.8;ctl.rotateSpeed=0.7;
  ctl.minPolarAngle=ctl.maxPolarAngle=ISO;ctl.autoRotate=true;ctl.autoRotateSpeed=2;
  renderer.domElement.style.touchAction="pan-y"; // phones can still scroll past it

  let ready=false,visible=true,raf=0,lastUser=0,paused=false,dirty=true;
  const pb=box.querySelector(".r3d-pause");
  pb.addEventListener("click",()=>{paused=!paused;pb.setAttribute("aria-pressed",String(paused));pb.setAttribute("aria-label",paused?"Resume spinning":"Pause spinning");pb.title=paused?"Play":"Pause";lastUser=performance.now();wake()});
  // Fit the spinning robot: it turns about its vertical axis, so size the view to the cylinder
  // it sweeps (widest corner radius) so no part ever pokes outside the box at any angle
  function fit(){if(!ready)return;const v=MathUtils.degToRad(cam.fov/2),h=Math.atan(Math.tan(v)*cam.aspect),e=Math.PI/2-ISO,
      vh=(fit.H/2)*Math.cos(e)+fit.rh*Math.sin(e),M=1.04,
      dist=Math.max(vh*M/Math.tan(v),fit.rh*M/Math.tan(h))+fit.rh*0.7;
    const t=new Vector3(0,fit.H/2,0);const off=cam.position.clone().sub(ctl.target);if(off.lengthSq()<1e-9)off.set(1,0,1);
    fit.d=dist;ctl.minDistance=dist*0.35;ctl.maxDistance=dist*1.15;off.setLength(dist);ctl.target.copy(t);cam.position.copy(t).add(off);ctl.update();dirty=true}
  function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();fit();wake()}
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)wake()},{threshold:0}).observe(box);
  ctl.addEventListener("start",()=>{lastUser=performance.now()});
  ctl.addEventListener("end",()=>{lastUser=performance.now()});
  renderer.domElement.addEventListener("wheel",()=>{lastUser=performance.now()},{passive:true});

  // keep it smooth on slow laptops: drop resolution if frames run long
  let ft=[],tPrev=0;
  function perf(t){if(tPrev){ft.push(t-tPrev);if(ft.length>40){const a=ft.reduce((s,x)=>s+x,0)/ft.length;ft=[];if(a>30&&dpr>0.75){dpr=Math.max(0.75,dpr-0.25);renderer.setPixelRatio(dpr);size()}}}tPrev=t}
  function frame(t){
    raf=0;if(!visible||!ready){tPrev=0;return}
    const idle=!paused&&(!lastUser||t-lastUser>2500); // after the delay: spin eases back in, zoom eases back to default
    ctl.autoRotateSpeed+=((idle?2:0)-ctl.autoRotateSpeed)*0.035;if(ctl.autoRotateSpeed<0.002)ctl.autoRotateSpeed=0;
    if(idle){const off=cam.position.clone().sub(ctl.target),d=off.length();if(Math.abs(d-fit.d)>fit.d*0.001){off.setLength(d+(fit.d-d)*0.06);cam.position.copy(ctl.target).add(off);dirty=true}}
    if(ctl.update()||dirty||ctl.autoRotateSpeed>0){renderer.render(scene,cam);dirty=false;perf(t)}else tPrev=0;
    raf=requestAnimationFrame(frame);
  }
  function wake(){if(!raf)raf=requestAnimationFrame(frame)}

  const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load(box.dataset.model,g=>{
    const m=g.scene;
    const b=new Box3().setFromObject(m),c=b.getCenter(new Vector3()),s=b.getSize(new Vector3());
    m.position.sub(new Vector3(c.x,b.min.y,c.z));scene.add(m);
    const cv=document.createElement("canvas");cv.width=cv.height=128;const x=cv.getContext("2d"),gr=x.createRadialGradient(64,64,4,64,64,64);
    gr.addColorStop(0,"rgba(0,0,0,.5)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
    const sh=new Mesh(new PlaneGeometry(s.x*1.6,s.z*1.6),new MeshBasicMaterial({map:new CanvasTexture(cv),transparent:true,depthWrite:false}));
    sh.rotation.x=-Math.PI/2;sh.position.y=0.001;scene.add(sh);
    fit.rh=Math.hypot(Math.max(-b.min.x+c.x,b.max.x-c.x),Math.max(-b.min.z+c.z,b.max.z-c.z));fit.H=s.y;ready=true;
    cam.position.set(Math.sin(ISO)*Math.SQRT1_2,Math.cos(ISO),Math.sin(ISO)*Math.SQRT1_2);
    size();load.classList.add("done");box.classList.add("r3d-ready");wake();
  },e=>{if(e.total)bar.style.transform=`scaleX(${e.loaded/e.total})`},()=>{box.hidden=true});
}
