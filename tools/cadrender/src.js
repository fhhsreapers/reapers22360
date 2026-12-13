import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=1600,H=1200;
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
r.setPixelRatio(1);r.setSize(W,H);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.25;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(r.domElement);
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=0.55;
const key=new THREE.DirectionalLight(0xffffff,2.2);key.castShadow=true;key.shadow.mapSize.set(4096,4096);key.shadow.bias=-0.0004;key.shadow.radius=6;scene.add(key);scene.add(key.target);
const rim=new THREE.DirectionalLight(0xff3a4a,1.4);scene.add(rim);
const fill=new THREE.DirectionalLight(0xbfd0ff,0.5);scene.add(fill);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(50,50),new THREE.ShadowMaterial({opacity:.45}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const cam=new THREE.PerspectiveCamera(28,W/H,0.01,100);
let root,groups={},orig=new Map();
window.ready=new GLTFLoader().loadAsync('raw.glb').then(g=>{
  scene.add(g.scene);root=g.scene;while(root.children.length===1)root=root.children[0];
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;const m=o.material;if(m){m.roughness=Math.min(m.roughness??.5,.55);m.metalness=Math.max(m.metalness??0,.15);m.envMapIntensity=1}}});
  root.children.forEach((c,i)=>{groups[c.name+'#'+i]=c;});
  root.updateMatrixWorld(true);
  g.scene.traverse(o=>orig.set(o,o.position.clone()));
  return Object.keys(groups);
});
window.shot=function(o){
  // reset
  orig.forEach((p,obj)=>obj.position.copy(p));
  const showSet=o.show; // array of name prefixes or null
  root.children.forEach(c=>{c.visible=!showSet||showSet.some(s=>c.name.startsWith(s))});
  // group explode in world-ish units (meters, applied in parent space)
  for(const [pre,d] of Object.entries(o.explode||{}))root.children.forEach(c=>{if(c.name.startsWith(pre))c.position.add(new THREE.Vector3(...d))});
  // part explode: children of a group pushed away from group center
  for(const [pre,f] of Object.entries(o.parts||{}))root.children.forEach(c=>{if(!c.name.startsWith(pre))return;
    c.updateMatrixWorld(true);const gc=new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3());c.worldToLocal(gc);
    c.children.forEach(k=>{const b=new THREE.Box3().setFromObject(k);if(b.isEmpty())return;const kc=b.getCenter(new THREE.Vector3());c.worldToLocal(kc);
      const dir=kc.sub(gc);const v=o.partAxis?dir.multiply(new THREE.Vector3(...o.partAxis)):dir;k.position.add(v.multiplyScalar(f))})});
  scene.updateMatrixWorld(true);
  const box=new THREE.Box3();root.children.forEach(c=>{if(c.visible)box.expandByObject(c)});
  const ctr=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3());
  ground.position.y=box.min.y-0.0005;
  const az=(o.az??35)*Math.PI/180,el=(o.el??25)*Math.PI/180;
  const dir=new THREE.Vector3(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
  cam.fov=o.fov||28;cam.aspect=(o.w||W)/(o.h||H);r.setSize(o.w||W,o.h||H);
  const rad=sz.length()/2;const dist=rad/Math.sin(cam.fov*Math.PI/360)*(o.zoom||1)/Math.min(1,cam.aspect);
  cam.position.copy(ctr).addScaledVector(dir,dist);cam.near=dist/50;cam.far=dist*10;cam.lookAt(ctr);cam.updateProjectionMatrix();
  const kd=new THREE.Vector3(Math.sin(az+0.9),1.6,Math.cos(az+0.9)).normalize();
  key.position.copy(ctr).addScaledVector(kd,rad*4);key.target.position.copy(ctr);
  const s=key.shadow.camera;s.left=s.bottom=-rad*1.6;s.right=s.top=rad*1.6;s.near=rad*0.5;s.far=rad*10;s.updateProjectionMatrix();
  rim.position.copy(ctr).add(new THREE.Vector3(-Math.sin(az)*3,1.2,-Math.cos(az)*3).multiplyScalar(rad));
  fill.position.copy(ctr).add(new THREE.Vector3(Math.sin(az-1.6)*3,0.6,Math.cos(az-1.6)*3).multiplyScalar(rad));
  ground.visible=o.ground!==false;
  r.render(scene,cam);
  // project points of interest
  const pts={};for(const [n,pre] of Object.entries(o.points||{})){const c=root.children.find(c=>c.name.startsWith(pre)&&c.visible);if(!c)continue;
    const p=new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3()).project(cam);pts[n]=[+(50+p.x*50).toFixed(1),+(50-p.y*50).toFixed(1)]}
  return {img:r.domElement.toDataURL('image/png'),pts};
};
