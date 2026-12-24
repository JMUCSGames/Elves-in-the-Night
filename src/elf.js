import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gadgets} from './missions.js';

const ball=new T.SphereGeometry(1,20,14), block=new RoundedBoxGeometry(1,1,1,2,.18);
const ring=new T.TorusGeometry(1,.105,8,32), tip=new T.ConeGeometry(1,1,20);
const gold='#efa746',fur='#ffe8bf',wine='#942544',boot='#482633',hair='#321d23';
const brass=new T.MeshStandardMaterial({roughness:.28,metalness:.42,vertexColors:true});
const plain=new T.MeshStandardMaterial({vertexColors:true});
const textile=plain.clone();
textile.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 yarn=vUv*vec2(68.,42.);
 float rib=cos(6.283*(yarn.x+.32*abs(fract(yarn.y)-.5)));
 diffuseColor.rgb*=1.+.14*rib*(1.-smoothstep(.2,.8,fwidth(yarn.x)));`);
};
textile.defines={USE_UV:1};
function joint(parent,x=0,y=0,z=0){
 const j=new T.Group();parent.add(j);j.position.set(x,y,z);return j;
}
// Bake the colored parts of each rigid joint together, preserving its pivot.
function part(j,c,x,y,z,w,h,d,geo=ball,angle=0,material=c===gold?brass:plain){
 const g=geo.index?geo.toNonIndexed():geo.clone();
 g.scale(w,h,d).rotateZ(angle).translate(x,y,z);
 const colors=new Float32Array(g.attributes.position.count*3),color=new T.Color(c);
 for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
 g.setAttribute('color',new T.BufferAttribute(colors,3));
 const batches=j.userData.batches??=new Map();
 if(!batches.has(material))batches.set(material,[]);
 batches.get(material).push(g);
}
function finish(j){
 for(const [mat,parts] of j.userData.batches||[]){
  const mesh=new T.Mesh(mergeGeometries(parts),mat);
  mesh.userData.merged=true;j.add(mesh);
 }
 delete j.userData.batches;
}
const knit=(j,c,x,y,z,w,h,d)=>part(j,c,x,y,z,w,h,d,ball,0,textile);
const glow=gadgets.map(({color})=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.4}));
export function device(parent,p,first=false){
 const root=joint(parent),dial=joint(root,0,.106,0);
 if(first){
  knit(root,p.dark,-.045,-.15,.17,.092,.091,.18);
  part(root,fur,-.035,-.12,.08,.099,.09,.065);
  part(root,boot,-.02,-.091,.025,.085,.08,.09);
  part(root,wine,-.075,-.04,.023,.034,.052,.04);
 }
 part(root,boot,0,0,0,.152,.138,.135,block);
 part(root,gold,0,.05,0,.17,.033,.15,block);
 part(root,gold,0,-.052,0,.161,.018,.14,block);
 part(root,gold,0,0,.069,.035,.035,.035,ring);
 for(const s of [-1,1])part(root,gold,s*.069,.099,0,.011,.059,.011);
 part(dial,gold,0,0,0,.072,.072,.072,ring);
 const heads=gadgets.map((g,i)=>{
  const h=joint(dial),m=new T.Mesh(i===2?new T.OctahedronGeometry():i===3?tip:ball,glow[i]);
  h.add(m);m.scale.set(.046,.048,.046);
  if(i===0)for(let s of [-1,1])part(h,fur,s*.034,-.01,0,.023,.025,.029);
  if(i===1)part(h,boot,0,-.019,.044,.036,.005,.006);
  if(i===3)for(let a=0;a<4;a++)part(h,gold,0,0,0,.012,.065,.012,ball,a*Math.PI/4);
  if(i===2)m.userData.merged=true;
  return h;
 });
 root.traverse(finish);
 return {root,update(t){
  const kick=Math.max(0,1-(t-p.fire)*2.6);
  heads.forEach((h,i)=>h.visible=i===p.selected);
  dial.rotation.y=t*1.6-kick*6.28;
  dial.scale.setScalar(1+.055*Math.sin(t*4)+kick*.53);
  dial.position.y=.106+kick*.045;
  if(first){
   root.position.set(.285+.016*p.gait*Math.sin(p.stride*Math.PI),-.25+.014*p.gait*Math.cos(p.stride*6.28)+kick*.05,-.53+kick*.045);
   root.rotation.set(-.15+kick*.38,-.31,-.12);
  }
 }};
}

export function makeElf(parent,p){
 const root=joint(parent),hips=joint(root),body=joint(hips),head=joint(body,0,.345,-.016);
 const c=p.dark,skin=p.skin;
 knit(body,c,0,.115,0,.159,.185,.127);
 part(body,boot,0,.055,0,.165,.043,.131);
 part(body,gold,0,.054,-.132,.06,.048,.018,block);
 for(const s of [-1,1]){
  part(body,'#8c4a2b',s*.089,.148,-.085,.029,.134,.03,ball,-s*.14);
  part(body,gold,s*.095,.161,-.112,.038,.025,.013,block);
 }
 part(body,'#633534',0,.128,.132,.235,.231,.124,block);
 part(body,'#a55a37',0,.162,.186,.232,.117,.044,block);
 for(const s of [-1,1]){
  part(body,boot,s*.066,.124,.207,.03,.17,.015,block);
  part(body,gold,s*.066,.117,.216,.041,.036,.012,block);
 }
 part(body,gold,0,.145,.213,.031,.031,.031,ring);
 part(body,p.color,0,.145,.214,.024,.024,.012);
 knit(body,wine,0,.25,0,.19,.065,.17);
 const scarf=joint(body,-.136,.26,.151);
 part(scarf,wine,0,-.111,0,.077,.24,.034,block);
 for(const y of [-.186,-.202])part(scarf,fur,0,y,.001,.078,.008,.035,block);
 part(head,hair,0,.031,.023,.194,.177,.176);
 part(head,skin,0,.012,-.031,.183,.155,.161);
 for(const s of [-1,1]){
  part(head,skin,s*.198,.039,0,.062,.154,.043,tip,-s*1.1);
  part(head,gold,s*.191,-.009,-.028,.015,.017,.014);
  part(head,hair,s*.15,.069,-.11,.038,.077,.034,ball,s*.32);
  part(head,'#351c20',s*.07,.013,-.179,.025,.034,.014);
  part(head,fur,s*.07-.006,.026,-.192,.007,.008,.005);
  part(head,hair,s*.073,.061,-.17,.042,.009,.011,ball,s*.16);
  part(head,'#bb5c50',s*.108,-.025,-.155,.031,.015,.008);
 }
 part(head,skin,0,-.017,-.19,.023,.019,.021);
 part(head,hair,0,-.056,-.175,.036,.006,.006);
 const cap=joint(head,0,.127,.008);
 knit(cap,c,0,.034,0,.205,.155,.19);
 knit(cap,c,0,0,0,.222,.07,.207);
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16;
  part(cap,i%4?c:p.color,.205*Math.sin(a),0,.19*Math.cos(a),.019,.048,.016,ball,.15);
 }
 part(cap,gold,0,0,-.206,.123,.063,.032,block);
 part(cap,'#774328',0,0,-.224,.089,.037,.012,block);
 const pom=joint(cap,.048,.191,.052);
 part(pom,fur,0,0,0,.072,.072,.072);
 for(let i=0;i<12;i++)part(pom,fur,.05*Math.cos(i*2.4),.05*Math.sin(i*2.4),.035*Math.cos(i),.032,.033,.031);
 const limbs=[-1,1].map(s=>{
  const arm=joint(body,s*.163,.208),elbow=joint(arm,0,-.119),hand=joint(elbow,0,-.118);
  knit(arm,c,0,-.056,0,.065,.099,.07);
  knit(elbow,wine,0,-.039,0,.057,.084,.059);
  part(elbow,fur,0,-.086,0,.065,.032,.068);
  part(hand,boot,0,-.02,0,.058,.066,.053);
  part(hand,boot,-s*.046,-.01,-.023,.026,.037,.028);
  const thigh=joint(hips,s*.081,0),knee=joint(thigh,0,-.13),shoe=joint(knee,0,-.13);
  knit(thigh,wine,0,-.053,0,.07,.101,.072);
  part(knee,boot,0,-.065,0,.063,.094,.068);
  part(knee,fur,0,-.034,0,.068,.026,.07);
  part(shoe,boot,0,0,-.03,.072,.063,.108);
  part(shoe,'#301d24',0,-.04,-.031,.074,.026,.111);
  part(shoe,gold,0,.026,-.085,.043,.015,.016);
  return {s,arm,elbow,hand,thigh,knee,shoe};
 });
 root.traverse(finish);
 const tool=device(limbs[1].hand,p);
 tool.root.position.set(.012,-.056,-.056);tool.root.scale.setScalar(.74);
 return {root,update(t){
  const a=p.stride*Math.PI,w=p.gait,d=p.duck,kick=Math.max(0,1-(t-p.fire)*2.6);
  root.position.set(p.x*.01,0,p.y*.01);root.rotation.y=-p.yaw;
  hips.position.y=.321-.102*d-.035*w*Math.cos(a)**2;
  body.rotation.set(-.12*w-.45*d,.105*w*Math.sin(a),.036*w*Math.sin(a));
  body.position.y=.004*Math.sin(t*3+p.i);
  head.rotation.set(.38*d+p.pitch*.52,.09*Math.sin(t*1.8),-.04*w*Math.sin(a));
  pom.position.y=.191+.012*w*Math.cos(2*a-.5);
  scarf.rotation.set(-.46-.51*w,.15,-.29+.23*w*Math.sin(a-.5));
  for(const {s,arm,elbow,hand,thigh,knee,shoe} of limbs){
   const swing=s*w*Math.cos(a),lift=Math.max(0,-s*Math.sin(a))*w;
   const bend=.84*lift+.91*d;
   thigh.rotation.set(.57*swing*p.forward+bend,.0,.54*swing*p.side);
   knee.rotation.x=-2*bend+.28*lift;
   shoe.rotation.set(-thigh.rotation.x-knee.rotation.x,0,-thigh.rotation.z);
   arm.rotation.set(-swing*(s>0?.21:.59)+.29*d,0,s*(s>0?.48:.24));
   elbow.rotation.x=s>0?1.16+.54*kick:.35+.43*d+(p.prev.act?.92:0);
   hand.rotation.x=s>0?-elbow.rotation.x-arm.rotation.x-body.rotation.x:0;
   if(s>0)tool.root.rotation.x=kick*.64;
  }
  tool.update(t);
 }};
}
