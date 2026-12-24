import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gadgets} from './missions.js';
const S=.01, UP=new THREE.Vector3(0,1,0), matCache=new Map();
const cube = new THREE.BoxGeometry(1,1,1), ball=new THREE.SphereGeometry(1,16,12), cone=new THREE.ConeGeometry(1,1,16), cyl=new THREE.CylinderGeometry(1,1,1,16), torus=new THREE.TorusGeometry(1,.14,8,24);
function mat(color,emissive=0){let key=color+':'+emissive;if(!matCache.has(key))matCache.set(key,new THREE.MeshStandardMaterial({color,roughness:.87,emissive:color,emissiveIntensity:emissive}));return matCache.get(key)}
function mesh(parent,geo,color,x,y,z,sx,sy,sz,em=0){let m=new THREE.Mesh(geo,typeof color==='object'?color:mat(color,em));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
const box=(p,c,x,y,z,w,h,d,em=0)=>mesh(p,cube,c,x,y,z,w,h,d,em);
const sphere=(p,c,x,y,z,w,h,d,em=0)=>mesh(p,ball,c,x,y,z,w,h,d,em);
const cylinder=(p,c,x,y,z,w,h,d,em=0)=>mesh(p,cyl,c,x,y,z,w,h,d,em);
const con=(p,c,x,y,z,w,h,d,em=0)=>mesh(p,cone,c,x,y,z,w,h,d,em);
function group(p,x=0,y=0,z=0){let g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d');let seed=132;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 if(kind==='tile'){
 ctx.fillStyle='#496466';ctx.fillRect(0,0,256,256);
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){let shade=(x+y)%2===0?'#899e92':'#536f6c';ctx.fillStyle=shade;ctx.fillRect(x*32+1,y*32+1,30,30)}
 } else {
 ctx.fillStyle='#735345';ctx.fillRect(0,0,256,256);
 for(let y=0;y<8;y++){let rr=Math.floor(90+random()*45);ctx.fillStyle='rgb('+rr+','+Math.floor(rr*.68)+','+Math.floor(rr*.46)+')';ctx.fillRect(0,y*32+1,256,30);ctx.strokeStyle='rgba(32,20,14,.14)';for(let j=0;j<8;j++){ctx.beginPath();let q=y*32+random()*30;ctx.moveTo(0,q);ctx.lineTo(256,q+random()*2);ctx.stroke()}ctx.fillStyle='#3a2923';ctx.fillRect((y%3)*85+30,y*32,2,32)}
 }
 let t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.95});
}
function mergeStatic(root){
 root.updateMatrixWorld(true);let inverse=new THREE.Matrix4().copy(root.matrixWorld).invert(),batches=new Map();root.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)){let key=o.material.uuid;if(!batches.has(key))batches.set(key,{material:o.material,objects:[]});batches.get(key).objects.push(o)}});
 for(let batch of batches.values()){if(batch.objects.length<2)continue;let gs=batch.objects.map(o=>{let g=o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld));return g});let merged=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!merged)continue;batch.objects.forEach(o=>o.removeFromParent());let m=new THREE.Mesh(merged,batch.material);m.userData.merged=true;root.add(m)}
}
function light(p,x,y,z,color,intensity,distance){const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);p.add(l);return l}
function present(p,x,z,sz,color,band){box(p,color,x,sz*.45,z,sz,sz*.9,sz);box(p,band,x,sz*.915,z,sz*.16,.025,sz*1.02);box(p,band,x,sz*.46,z,sz*.15,sz*.94,sz*1.02);box(p,band,x,sz*.46,z,sz*1.02,sz*.94,sz*.12);sphere(p,band,x-.08*sz,sz*.98,z,.15*sz,.09*sz,.08*sz);sphere(p,band,x+.08*sz,sz*.98,z,.15*sz,.09*sz,.08*sz)}
function tree(p,w,d){
 cylinder(p,'#75533b',0,.2,0,.10,.40,.10);for(let i=0;i<4;i++){let r=Math.min(w,d)*(.49-i*.09);con(p,i%2?'#246b54':'#2d8464',0,.6+i*.32,0,r,.83,r)}
 for(let i=0;i<18;i++){let y=.38+(i%5)*.25,r=Math.min(w,d)*(.41-(i%5)*.055),a=i*2.399;let c=['#f3cc72','#ef7267','#9ee5d4'][i%3];sphere(p,c,Math.cos(a)*r,y,Math.sin(a)*r,.05,.05,.05,.35)}
 sphere(p,'#ffd885',0,1.94,0,.09,.13,.09,1.1);
 present(p,-w*.29,d*.12,.27,'#a94843','#ebc87e');present(p,w*.23,-d*.28,.23,'#367f79','#f0d6a0');
}
function furniture(scene,o){
 let w=o.w*S,d=o.h*S,g=group(scene,(o.x+o.w/2)*S,0,(o.y+o.h/2)*S);
 // Every furnishing is made of chunky, toy-like modeled geometry.
 if(o.t==='tree'){tree(g,w,d);return}
 if(o.t==='fireplace'){
 box(g,'#6e4e46',0,.54,0,w,1.08,d);box(g,'#28292c',0,.38,d*.51,w*.65,.64,.025);box(g,'#c2a28b',0,1.12,0,w*1.12,.12,d*1.15);box(g,'#976a57',0,.10,d*.53,w*.8,.13,.14);
 for(let i=0;i<3;i++)sphere(g,'#ffbe72',(i-1)*w*.14,.24,d*.54,.07,.13,.05,.8);return}
 if(o.t==='sofa'||o.t==='bench'){
 let c=o.t==='sofa'?'#b2594d':'#866849';box(g,c,0,.25,0,w,.36,d);box(g,c,0,.61,-d*.39,w,.57,d*.20);box(g,c,-w*.43,.48,0,w*.15,.42,d);box(g,c,w*.43,.48,0,w*.15,.42,d);
 for(let i=0;i<3;i++)box(g,i%2?'#cd7866':'#be695a',(i-1)*w*.27,.47,d*.04,w*.24,.09,d*.64);return}
 if(o.t==='table'){
 box(g,'#a37451',0,.68,0,w,.12,d);
 for(let x of [-1,1])for(let z of [-1,1])box(g,'#624535',x*w*.38,.31,z*d*.35,.09,.63,.09);
 box(g,'#8a453f',0,.75,0,w*.65,.025,d*.36);cylinder(g,'#eae1c2',0,.78,0,.13,.025,.13);
 for(let i=0;i<3;i++)cylinder(g,'#d79a52',-.09+i*.08,.805,Math.sin(i)*.045,.035,.015,.035);return}
 if(o.t==='shelf'||o.t==='counter'){
 let h=o.t==='shelf'?1.45:.80;box(g,'#5b493f',0,h/2,0,w,h,d);box(g,'#aa8464',0,h+.025,0,w*1.04,.07,d*1.06);
 for(let i=0;i<Math.floor(w/.32);i++){let x=-w/2+.16+i*.32;box(g,'#806650',x,h*.56,d*.51,.29,h*.83,.025);box(g,'#e5c187',x,h*.7,d*.54,.11,.025,.03)}
 if(o.t==='shelf')for(let i=0;i<Math.floor(w/.22);i++){let c=['#963e45','#388680','#c3a35c','#596f99'][i%4];box(g,c,-w/2+.12+i*.22,h+.12,0,.13,.22,.14)}
 return}
 if(o.t==='bed'){
 box(g,'#74533d',0,.22,0,w,.28,d);box(g,'#b4c9bb',0,.40,0,w*.95,.14,d*.95);box(g,'#426e77',0,.5,d*.13,w*.97,.12,d*.7);box(g,'#e5e4c9',0,.55,-d*.33,w*.75,.15,d*.23);box(g,'#795842',0,.55,-d*.48,w,.62,.07);return}
 if(o.t==='gift'){for(let i=0;i<6;i++)present(g,(i%3-1)*w*.3,(Math.floor(i/3)-.5)*d*.48,Math.min(w*.27,d*.42),['#b9514d','#438d83','#d6b26a'][i%3],i%2?'#dfb86f':'#8fe0ab');return}
 box(g,'#8b7058',0,.3,0,w,.6,d)
}
function elf(p,scene){
 let g=group(scene),c=p.dark,accent=p.color,skin=p.skin;
 sphere(g,c,0,.29,0,.17,.23,.12);box(g,'#263942',0,.25,0,.27,.065,.24);box(g,'#edc97a',0,.25,-.13,.064,.055,.025);
 for(let x of [-1,1]){sphere(g,'#263942',x*.085,.085,-.035,.09,.088,.13);sphere(g,accent,x*.177,.29,0,.062,.15,.066);sphere(g,'#302d36',x*.18,.18,-.01,.067,.07,.065)}
 sphere(g,skin,0,.54,-.01,.163,.168,.145);
 for(let x of [-1,1]){let ear=con(g,skin,x*.171,.55,.005,.075,.13,.07);ear.rotation.z=-x*1.05;sphere(g,'#f1ead1',x*.056,.55,-.138,.041,.038,.018);sphere(g,'#263137',x*.056,.55,-.154,.019,.025,.009)}
 sphere(g,skin,0,.506,-.153,.041,.035,.045);
 let hat=con(g,accent,0,.755,.018,.18,.26,.16);hat.rotation.x=-.09;cylinder(g,c,0,.633,.005,.187,.07,.166);sphere(g,accent,0,.89,.03,.045,.045,.045);
 let pack=box(g,'#43515a',0,.33,.13,.21,.22,.095);sphere(g,'#ffca71',0,.36,.19,.035,.035,.015,.5);return g
}
function petMesh(p,scene){
 let g=group(scene),dog=p.t==='dog',c=dog?'#b98553':'#617d82';
 sphere(g,c,0,.27,.04,.20,.20,.32);sphere(g,dog?'#cfaa72':'#83a0a1',0,.42,-.25,.19,.18,.19);sphere(g,dog?'#e8c398':'#9cbabc',0,.35,-.39,.14,.085,.085);sphere(g,'#283138',0,.38,-.456,.045,.035,.025);
 for(let x of [-1,1]){
 let ear=dog?sphere(g,c,x*.17,.40,-.23,.066,.15,.09):con(g,c,x*.115,.60,-.25,.09,.19,.09);ear.rotation.z=x*.23;
 sphere(g,'#ffe7a5',x*.07,.45,-.417,.027,.028,.01,.15);sphere(g,'#23343b',x*.07,.45,-.428,.011,.017,.006);
 for(let z of [-1,1])sphere(g,c,x*.13,.10,z*.18,.07,.12,.075)
 }
 let tail=con(g,c,0,.35,.39,.076,.29,.076);tail.rotation.x=.7;let collar=mesh(g,torus,'#c66259',0,.375,-.19,.175,.175,.12);collar.rotation.y=.15;return g
}
function label(text,color='#ffe4a3'){
 let c=document.createElement('canvas');c.width=512;c.height=106;let ctx=c.getContext('2d');ctx.fillStyle='rgba(10,31,39,.93)';ctx.beginPath();ctx.roundRect(8,8,496,90,23);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();ctx.font='bold 30px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,256,53,470);
 let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;let m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false});let sprite=new THREE.Sprite(m);sprite.scale.set(2.3,.48,1);return sprite
}
export class Scene {
 constructor(canvas,game){
  this.canvas=canvas;this.game=game;this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.3;this.renderer.setScissorTest(true);
  this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#172e3b');this.scene.fog=new THREE.FogExp2('#1c3641',.040);
  this.scene.add(new THREE.HemisphereLight('#c3e0ed','#ae7f64',1.5));let sun=new THREE.DirectionalLight('#ffe0b5',1.55);sun.position.set(4,8,-2);this.scene.add(sun);
  let m=game.m,wood=texture('wood'),tile=texture('tile');
  // A patterned ceiling closes each house into a warmly lit interior.
  box(this.scene,'#9b9690',m.w*S/2,2.51,m.h*S/2,(m.w-44)*S,.11,(m.h-44)*S);
  for(let [x,y,w,h,name,kind] of m.rooms){
   box(this.scene,kind==='tile'?tile:wood,(x+w/2)*S,-.06,(y+h/2)*S,w*S,.10,h*S);
   let lx=(x+w*.55)*S,lz=(y+h*.5)*S;
   cylinder(this.scene,'#b98c58',lx,2.34,lz,.23,.12,.23);sphere(this.scene,'#ffe1ae',lx,2.23,lz,.19,.09,.19,.65);light(this.scene,lx,1.95,lz,'#ffd6a5',12,5.3);
   if(kind==='wood'){
    let rug=box(this.scene,'#31565e',(x+w*.5)*S,.004,(y+h*.56)*S,Math.min(w*.42,2.0),.012,Math.min(h*.33,1.5));
    box(this.scene,'#4b7b77',rug.position.x,.012,rug.position.z,Math.min(w*.38,1.82),.015,Math.min(h*.29,1.34));
   }
  }
  box(this.scene,'#63574c',m.w*S/2,-.13,m.h*S/2,m.w*S,.14,m.h*S);
  let wall=(x,y,w,h,outer=false)=>{
   box(this.scene,outer?'#47616b':'#6d827c',(x+w/2)*S,1.22,(y+h/2)*S,w*S,2.44,h*S);
   box(this.scene,'#544940',(x+w/2)*S,.11,(y+h/2)*S,w*S+.035,.22,h*S+.035);
   box(this.scene,'#4d625c',(x+w/2)*S,.49,(y+h/2)*S,w*S+.022,.65,h*S+.022);
   box(this.scene,'#9a947a',(x+w/2)*S,.85,(y+h/2)*S,w*S+.075,.055,h*S+.075);
   // Raised panel rails add depth to the low wainscot.
   let long=w>h,span=(long?w:h)*S;
   for(let j=.3;j<span-.2;j+=.57){let px=long?x*S+j:(x+w/2)*S,pz=long?(y+h/2)*S:y*S+j;box(this.scene,'#6f8173',px,.50,pz,long?.026:w*S+.065,.61,long?h*S+.065:.026)}
   box(this.scene,'#a5a28a',(x+w/2)*S,2.38,(y+h/2)*S,w*S+.035,.10,h*S+.035)
  };
  wall(22,22,m.w-44,23,true);wall(22,m.h-45,m.w-44,23,true);wall(22,45,23,m.h-90,true);wall(m.w-45,45,23,m.h-90,true);
  for(let o of m.walls)wall(o.x,o.y,o.w,o.h);
  for(let o of m.furniture)furniture(this.scene,o);
  // Pine swags and framed artwork on the surrounding walls.
  for(let z=1.35;z<m.h*S-1;z+=2.35){
    box(this.scene,'#9e774d',.465,1.65,z,.055,.56,.71);box(this.scene,'#d6c8a1',.504,1.65,z,.014,.46,.60);box(this.scene,'#315a67',.522,1.65,z,.018,.35,.48);
    let pic=con(this.scene,'#d4e5d5',.541,1.65,z,.16,.29,.18);pic.rotation.y=Math.PI/2;
    for(let k=0;k<5;k++)sphere(this.scene,'#386f54',.56,2.07+Math.sin(k/4*Math.PI)*-.09,z-.35+k*.17,.10,.055,.12);
    sphere(this.scene,'#e6816b',.59,1.99,z,.065,.055,.067,.18);
  }
  // Doorway lintels are decorative and leave floor-level movement clear.
  for(let a=0;a<m.walls.length;a++){let o=m.walls[a];for(let b=a+1;b<m.walls.length;b++){let q=m.walls[b];if(o.x===q.x&&o.w===q.w&&o.h>o.w&&q.h>q.w){let y1=Math.min(o.y+o.h,q.y+q.h),y2=Math.max(o.y,q.y);if(y2-y1>=65&&y2-y1<100)box(this.scene,'#ad8c65',(o.x+o.w/2)*S,2.18,(y1+y2)*S/2,o.w*S+.10,.19,(y2-y1)*S+.06)}if(o.y===q.y&&o.h===q.h&&o.w>o.h&&q.w>q.h){let x1=Math.min(o.x+o.w,q.x+q.w),x2=Math.max(o.x,q.x);if(x2-x1>=65&&x2-x1<100)box(this.scene,'#ad8c65',(x1+x2)*S/2,2.18,(o.y+o.h/2)*S,(x2-x1)*S+.06,.19,o.h*S+.10)}}}

  // Windows, garland lights, warm sconces, wreaths and a snow-blue night.
  for(let x=1.45;x<m.w*S-1;x+=3.2){
   let z=.454,y=1.5;box(this.scene,'#cf9a63',x,y,z,1.17,1.02,.065);box(this.scene,'#3e798d',x,y,z+.044,1.04,.87,.025,.40);
   box(this.scene,'#efd3a1',x,y,z+.075,.06,.87,.04);box(this.scene,'#efd3a1',x,y,z+.075,1.04,.05,.04);
   for(let i=0;i<7;i++)sphere(this.scene,i%2?'#f6c76e':'#e66b5a',x-.49+i*.16,2.16,z+.15,.035,.035,.035,.7);
  }
  mergeStatic(this.scene);
  // Entry hatch with luminous guidance rings.
  let ex=m.exit[0]*S,ez=m.exit[1]*S;
  this.exit=group(this.scene,ex,.027,ez);
  let exitRing=mesh(this.exit,torus,'#5cd5b5',0,0,0,.54,.54,.16,.7);exitRing.rotation.x=-Math.PI/2;
  cylinder(this.exit,'#255f5c',0,-.012,0,.50,.013,.50,.15);
  let exitLabel=label('EXTRACTION','#a4f3d3');exitLabel.position.y=1.15;this.exit.add(exitLabel);
  this.taskMeshes=game.tasks.map(t=>{
   let g=group(this.scene,t.x*S,0,t.y*S),ring=mesh(g,torus,'#f5ca76',0,.035,0,.31,.31,.08,.8);ring.rotation.x=-Math.PI/2;
   let gem=mesh(g,new THREE.OctahedronGeometry(.12), '#ffcf77',0,.58,0,1,1,1,.8);
   let pole=box(g,'#8b7d5a',0,.15,0,.055,.25,.055);let sign=label(t.name);sign.position.y=.99;g.add(sign);
   return {g,gem,sign,ring,pole}
  });
  this.elves=game.players.map(p=>{let m=elf(p,this.scene);mergeStatic(m);return m});this.pets=game.pets.map(p=>{let m=petMesh(p,this.scene);mergeStatic(m);return m});this.decoyMeshes=[];
  this.cameras=game.players.map(()=>{let cam=new THREE.PerspectiveCamera(70,1,.025,60);this.scene.add(cam);return cam});
  this.tools=this.cameras.map(cam=>{
   let g=group(cam,.30,-.30,-.55);g.scale.setScalar(.70);
   sphere(g,'#304b4e',-.06,-.08,.09,.09,.10,.13);box(g,'#3c6466',0,0,0,.13,.16,.17);box(g,'#cda65f',0,.083,0,.14,.035,.17);
   let orb=sphere(g,'#a5e6d4',0,.13,0,.072,.07,.07,.7);return {g,orb}
  })
 }
 resize(){let w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(this.w!==w||this.h!==h){this.w=w;this.h=h;this.renderer.setSize(w,h,false)}}
 render(){
  this.resize();let {w,h}=this;if(!w||!h)return;let g=this.game,t=g.tick;
  this.taskMeshes.forEach((m,i)=>{let task=g.tasks[i];m.g.visible=!task.done;m.gem.position.y=.60+Math.sin(t*2.1+i)*.08;m.gem.rotation.y=t*1.4;m.ring.material=mat(task.active?'#a4f3d3':'#f5ca76',.8)});
  this.exit.visible=g.tasks.every(t=>t.done);
  g.players.forEach((p,i)=>{let m=this.elves[i];m.position.set(p.x*S,Math.sin(t*9+i)*p.walk*.018,p.y*S);m.rotation.y=-p.yaw;m.scale.y=p.crouch?.72:1; m.visible=true});
  g.pets.forEach((p,i)=>{let m=this.pets[i];m.position.set(p.x*S,Math.sin(t*8+i)*.025,p.y*S);m.rotation.y=-p.yaw});
  while(this.decoyMeshes.length<g.decoys.length){let m=group(this.scene);sphere(m,'#ffcc68',0,.10,0,.10,.10,.10,.85);this.decoyMeshes.push(m)}
  this.decoyMeshes.forEach((m,i)=>{let d=g.decoys[i];m.visible=!!d;if(d)m.position.set(d.x*S,0,d.y*S)});
  let n=g.players.length,cols=n===1?1:2,rows=n<=2?1:2,sw=w/cols,sh=h/rows;
  this.renderer.setScissor(0,0,w,h);this.renderer.setViewport(0,0,w,h);this.renderer.clear();
  g.players.forEach((p,i)=>{
   let cam=this.cameras[i],cx=(i%cols)*sw,cy=h-(Math.floor(i/cols)+1)*sh;
   let base=new THREE.Vector3(p.x*S,(p.crouch?.39:.61),p.y*S),look=new THREE.Vector3(Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch));
   let cameraPos=base.clone();this.elves.forEach((m,j)=>{m.visible=j===i?p.view:Math.hypot(g.players[j].x-p.x,g.players[j].y-p.y)>68});
   if(p.view){
    let back=1.48,side=.42;while(back>.2&&g.blocked((base.x-Math.sin(p.yaw)*back+Math.cos(p.yaw)*side)/S,(base.z+Math.cos(p.yaw)*back+Math.sin(p.yaw)*side)/S,6)){back-=.12;side*=.8}
    cameraPos.x-=Math.sin(p.yaw)*back-Math.cos(p.yaw)*side;cameraPos.z+=Math.cos(p.yaw)*back+Math.sin(p.yaw)*side;cameraPos.y+=.58;
   }
   cam.position.copy(cameraPos);cam.lookAt(base.clone().addScaledVector(look,3));cam.aspect=sw/sh;cam.fov=p.view?67:73;cam.updateProjectionMatrix();
   this.tools.forEach((tool,j)=>tool.g.visible=i===j&&!p.view);
   this.tools[i].orb.material=mat(gadgets[p.selected].color,.6);
   this.tools[i].g.position.y=-.30+Math.sin(t*9)*p.walk*.01;
   this.taskMeshes.forEach(m=>{m.sign.material.depthTest=p.reveal<=0;m.sign.renderOrder=p.reveal>0?20:0});
   this.renderer.setViewport(cx,cy,sw,sh);this.renderer.setScissor(cx,cy,sw,sh);this.renderer.render(this.scene,cam);
   this.elves.forEach(m=>m.visible=true);
  });
 }
 destroy(){this.renderer.dispose();this.scene.traverse(o=>{if(o.isSprite)o.material.map?.dispose();if(o.userData.merged)o.geometry.dispose()});this.scene.clear()}
}
