import * as THREE from "./assets/three.module.js";
const el=document.querySelector("#ring-stage"),canvas=document.querySelector("#rings"),stage=document.querySelector("#stage");
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let renderer;
try{
  // Check support before initializing the GPU renderer. Original image fallback stays visible otherwise.
  const context=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
  if(!context)throw new Error("WebGL 2 unsupported");
  renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0x000000,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,.08,7.8);
  // Procedural studio lighting environment. No remote model or texture required.
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x303a30);
  const panel=(w,h,c,p)=>{let m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);studio.add(m)};
  panel(6,8,0xfff4dc,[0,6,1]);panel(2,7,0xffdf9e,[-5,0,2]);panel(4,5,0xffffff,[4,2,3]);panel(5,2,0xc9d8c9,[0,-4,2]);panel(4,8,0xf2d7a5,[0,1,-5]);
  let pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.04).texture;pmrem.dispose();
  scene.add(new THREE.AmbientLight(0xffefdc,1.3));
  const light=new THREE.DirectionalLight(0xffe1a5,3.5);light.position.set(-3,4,5);scene.add(light);
  const fill=new THREE.DirectionalLight(0xe1ebde,1.8);fill.position.set(4,0,3);scene.add(fill);
  const matA=new THREE.MeshPhysicalMaterial({color:0xd0a45f,metalness:1,roughness:.15,clearcoat:.25,envMapIntensity:1.6});
  const matB=new THREE.MeshPhysicalMaterial({color:0xf0ca80,metalness:1,roughness:.21,clearcoat:.25,envMapIntensity:1.65});
  const edge=new THREE.MeshPhysicalMaterial({color:0x9d7035,metalness:1,roughness:.17,envMapIntensity:1.5});
  function makeRing(radius,tube,mat){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,32,128),mat);m.scale.z=1.32;g.add(m);for(const z of [-tube*.8,tube*.8]){const e=new THREE.Mesh(new THREE.TorusGeometry(radius,.024,8,128),edge);e.position.z=z;g.add(e)}return g}
  const ringA=makeRing(1.04,.155,matA),ringB=makeRing(.94,.12,matB),pivot=new THREE.Group();pivot.add(ringA,ringB);scene.add(pivot);
  ringA.position.set(-.7,.15,0);ringA.rotation.set(.54,-.36,-.22);ringB.position.set(.68,-.12,.20);ringB.rotation.set(.69,.62,.23);
  const positions=[];for(let i=0;i<52;i++){const r=2.4+Math.random()*1.4,t=Math.random()*Math.PI*2;positions.push(Math.cos(t)*r,Math.sin(t)*r*.77,(Math.random()-.5)*2.2)}
  const dust=new THREE.BufferGeometry();dust.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));const points=new THREE.Points(dust,new THREE.PointsMaterial({color:0xf1dbaa,size:.025,opacity:.42,transparent:true}));scene.add(points);
  let px=0,py=0,inView=true;
  function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<1.05?9.4:7.7;camera.updateProjectionMatrix()}
  new ResizeObserver(resize).observe(el);resize();
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting},{rootMargin:"100px"}).observe(el);
  el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();px=(e.clientX-r.left)/r.width*2-1;py=(e.clientY-r.top)/r.height*2-1});
  el.addEventListener("pointerleave",()=>px=py=0);
  let ready=false;
  function render(now){requestAnimationFrame(render);if(document.hidden||!inView)return;const val=Number(stage.dataset.progress||0),show=reduced.matches||Number(stage.dataset.scene)===2||(val>.30&&val<.54);if(!show)return;const p=reduced.matches?.41:THREE.MathUtils.clamp((val-.30)/.24,0,1),t=reduced.matches?0:now/1000;
    pivot.rotation.y=THREE.MathUtils.lerp(pivot.rotation.y,(p-.5)*.9+(reduced.matches?0:px*.28),.055);pivot.rotation.x=THREE.MathUtils.lerp(pivot.rotation.x,(reduced.matches?0:-py*.17)+.08,.055);pivot.position.y=Math.sin(t*.72)*.065;
    ringA.position.x=THREE.MathUtils.lerp(ringA.position.x,-.6-(1-p)*.55,.045);ringB.position.x=THREE.MathUtils.lerp(ringB.position.x,.60+(1-p)*.55,.045);ringA.rotation.z=-.22+Math.sin(t*.4)*.06;ringB.rotation.z=.23-Math.sin(t*.4)*.06;points.rotation.z=t*.012;
    renderer.render(scene,camera);if(!ready){ready=true;el.classList.add("ready")}
  } requestAnimationFrame(render);
  canvas.addEventListener("webglcontextlost",()=>{el.classList.remove("ready");canvas.style.visibility="hidden"});
}catch(e){console.info("3D image fallback active",e.message)}
