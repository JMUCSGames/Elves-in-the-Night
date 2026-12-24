import {elves,gadgets,solids,trainingSteps} from './missions.js';
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export class Game {
 constructor(mission,count){
  this.m=mission;this.time=mission.time;this.alert=0;this.status='playing';this.tick=0;this.solid=solids(mission);this.training=!!mission.training;this.tasks=(this.training?mission.tasks.slice(0,count):mission.tasks).map(t=>({...t,progress:0,done:false,active:false}));
  this.players=Array.from({length:count},(_,i)=>({i,x:mission.spawn[0]+(i%2)*42,y:mission.spawn[1]+Math.floor(i/2)*42,yaw:0,pitch:0,view:true,stride:0,gait:0,duck:0,fire:-1,forward:0,side:0,crouch:false,selected:i%4,energy:100,hush:0,veil:0,reveal:0,prev:{},message:'',messageTime:0,walk:0,seen:false,near:null,exit:false,step:0,stepProgress:0,mark:null,...elves[i]}));
  this.pets=mission.pets.map(p=>({...p,index:1,yaw:0,path:[],repath:0,target:null}));this.decoys=[];this.paused=false;this.reason='';this.elapsed=0;
 }
 blocked(x,y,r=15){
  if(x-r<45||y-r<45||x+r>this.m.w-45||y+r>this.m.h-45)return true;
  return this.solid.some(o=>x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h)
 }
 los(a,b){let d=dist(a,b),n=Math.ceil(d/13);for(let i=1;i<n;i++){let x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(this.blocked(x,y,1))return false}return true}
 move(o,dx,dy,r=15){
  if(!this.blocked(o.x+dx,o.y,r))o.x+=dx;
  if(!this.blocked(o.x,o.y+dy,r))o.y+=dy;
 }
 path(a,b){
  if(this.los(a,b))return[{x:b.x,y:b.y}];
  const unit=32,W=Math.ceil(this.m.w/unit),H=Math.ceil(this.m.h/unit),idx=(x,y)=>y*W+x,
    start=idx(clamp(Math.floor(a.x/unit),0,W-1),clamp(Math.floor(a.y/unit),0,H-1)),
    goal=idx(clamp(Math.floor(b.x/unit),0,W-1),clamp(Math.floor(b.y/unit),0,H-1)),
    pt=n=>({x:(n%W)*unit+unit/2,y:Math.floor(n/W)*unit+unit/2});
  let open=[start],came=new Map(),cost=new Map([[start,0]]),visited=new Set(),best=start,bestD=Infinity;
  for(let steps=0;open.length&&steps<1800;steps++){
   open.sort((a,b)=>(cost.get(b)+dist(pt(b),pt(goal))/unit)-(cost.get(a)+dist(pt(a),pt(goal))/unit));
   let n=open.pop();if(visited.has(n))continue;visited.add(n);
   let p=pt(n),d=dist(p,pt(goal));if(d<bestD){best=n;bestD=d}if(n===goal)break;
   for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    let x=n%W+dx,y=Math.floor(n/W)+dy;if(x<0||x>=W||y<0||y>=H)continue;
    let nn=idx(x,y),np=pt(nn),nc=cost.get(n)+1;if(visited.has(nn)||this.blocked(np.x,np.y,13)||nc>=(cost.get(nn)??Infinity))continue;cost.set(nn,nc);came.set(nn,n);open.push(nn)
   }
  }
  let result=[];while(best!==start&&came.has(best)){result.unshift(pt(best));best=came.get(best)}
  if(result.length&&this.los(result.at(-1),b))result.push(b);return result;
 }
 // The exit opens once every objective, or every elf's training, is finished.
 ready(){return this.training?this.players.every(p=>p.step>=trainingSteps.length):this.tasks.every(t=>t.done)}
 // Only the current step's control counts, so none can be skipped.
 train(p,input,dt,did){
  let step=trainingSteps[p.step];if(!step)return;
  let mark=()=>({dirs:[0,0,0,0],yaw:p.yaw,pitch:p.pitch,view:p.view,selected:p.selected,sum:0}),m=p.mark??=mark(),done=0;
  if(step.id==='move'){[-input.y,input.y,-input.x,input.x].forEach((v,i)=>{if(v>.35)m.dirs[i]=Math.min(.35,m.dirs[i]+dt)});done=m.dirs.reduce((a,b)=>a+b,0)/1.4}
  if(step.id==='look'){m.sum+=Math.abs(p.yaw-m.yaw)+Math.abs(p.pitch-m.pitch);m.yaw=p.yaw;m.pitch=p.pitch;done=m.sum/1.5}
  if(step.id==='crouch'){if(p.crouch&&p.walk>.35)m.sum+=dt;done=m.sum/1.2}
  if(step.id==='view')done=p.view!==m.view?1:0;
  if(step.id==='act')done=did.rang?1:(p.near?p.near.progress/p.near.seconds:0);
  if(step.id==='cycle')done=p.selected!==m.selected?1:0;
  if(step.id==='gadget')done=did.gadget?1:0;
  p.stepProgress=clamp(done,0,1);
  if(done>=.999){p.step++;p.stepProgress=0;p.mark=mark();p.energy=100;this.msg(p,step.title+' ✓')}
 }
 msg(p,text,time=2.5){p.message=text;p.messageTime=time}
 step(dt,inputs){
  if(this.paused||this.status!=='playing')return;
  this.tick+=dt;this.elapsed+=dt;this.time=Math.max(0,this.time-dt);let detected=0;
  let did=this.players.map(()=>({}));
  this.decoys=this.decoys.filter(d=>(d.time-=dt)>0);
  for(let p of this.players){
   let input=inputs[p.i],pressed=k=>input[k]&&!p.prev[k];
   if(pressed('view'))p.view=!p.view;
   if(pressed('cycle'))p.selected=(p.selected+1)%gadgets.length;
   p.crouch=input.crouch;
   p.yaw+=input.turn*dt*2.6+(input.mouseX||0)*.0025;
   p.pitch=clamp(p.pitch-input.pitch*dt*1.6-(input.mouseY||0)*.002,.72*-1,.72);
   p.energy=clamp(p.energy+dt*5,0,100);p.hush=Math.max(0,p.hush-dt);p.veil=Math.max(0,p.veil-dt);p.reveal=Math.max(0,p.reveal-dt);p.messageTime-=dt;
   let speed=p.crouch?82:150,dx=(Math.cos(p.yaw)*input.x-Math.sin(p.yaw)*input.y)*speed*dt,dy=(Math.sin(p.yaw)*input.x+Math.cos(p.yaw)*input.y)*speed*dt;
   const x0=p.x,y0=p.y;
   this.move(p,dx,dy,14);
   const mx=p.x-x0,my=p.y-y0,distance=Math.hypot(mx,my);
   p.walk=distance/(speed*dt||1);
   const blend=1-Math.exp(-16*dt);
   p.gait+=(p.walk-p.gait)*blend;
   p.duck+=(Number(!!p.crouch)-p.duck)*blend;
   if(distance){
    p.forward=(mx*Math.sin(p.yaw)-my*Math.cos(p.yaw))/distance;
    p.side=(mx*Math.cos(p.yaw)+my*Math.sin(p.yaw))/distance;
    const before=Math.floor(p.stride);
    p.stride+=distance/(p.crouch?29:42);
    if(Math.floor(p.stride)!==before&&!p.crouch&&!p.hush)this.onStep?.(p.i,Math.floor(p.stride)%2);
   }
   p.seen=false;
   if(pressed('gadget')){
    let id=gadgets[p.selected].id;
    if(p.energy<35)this.msg(p,'Gadget charging…');
    else{
     p.fire=this.tick;p.energy-=35;did[p.i].gadget=true;
     if(id==='hush'){for(let other of this.players)if(dist(p,other)<180)other.hush=7;this.msg(p,'Hush cloud active')}
     if(id==='lure'){
      let x=p.x+Math.sin(p.yaw)*140,y=p.y-Math.cos(p.yaw)*140;
      while(this.blocked(x,y,7)&&Math.hypot(x-p.x,y-p.y)>20){x=(x+p.x)/2;y=(y+p.y)/2}
      this.decoys.push({x,y,time:7});this.msg(p,'Decoy deployed')
     }
     if(id==='veil'){p.veil=5;this.msg(p,'Frost veil active')}
     if(id==='scan'){for(let other of this.players)other.reveal=10;this.msg(p,'Team star scan active')}
    }
   }
   p.near=this.tasks.filter(t=>!t.done&&(!this.training||trainingSteps[p.step]?.id==='act')&&dist(t,p)<72&&this.los(t,p)).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null;
   p.exit=dist(p,{x:this.m.exit[0],y:this.m.exit[1]})<100;p.prev={...input};
  }
  for(let t of this.tasks){
   if(t.done)continue;
   let participants=this.players.filter(p=>p.near?.id===t.id&&inputs[p.i].act);
   let needed=t.t==='sync'?Math.min(2,this.players.length):1;
   t.active=participants.length>=needed;
   if(t.active){t.progress=Math.min(t.seconds,t.progress+dt);if(t.progress>=t.seconds){t.done=true;t.active=false;for(let p of participants)did[p.i].rang=true;for(let p of this.players)this.msg(p,t.name+' complete!',3.5)}}
   else t.progress=Math.max(0,t.progress-dt*.12);
  }
  if(this.training)for(let p of this.players)this.train(p,inputs[p.i],dt,did[p.i]);
  for(let pet of this.pets){
   let lure=this.decoys.filter(d=>dist(pet,d)<420).sort((a,b)=>dist(a,pet)-dist(b,pet))[0];
   let target=lure||{x:pet.route[pet.index][0],y:pet.route[pet.index][1]};
   if(!lure&&dist(pet,target)<25){pet.index=(pet.index+1)%pet.route.length;pet.repath=0;target={x:pet.route[pet.index][0],y:pet.route[pet.index][1]}}
   pet.repath-=dt;
   if(pet.repath<=0||!pet.path.length){pet.path=this.path(pet,target);pet.repath=1}
   let next=pet.path[0]||target;let d=dist(pet,next);if(d<12){pet.path.shift()}else{
    let angle=Math.atan2(next.x-pet.x,-(next.y-pet.y));pet.yaw=angle;let speed=pet.t==='dog'?73:55;
    this.move(pet,(next.x-pet.x)/d*speed*dt,(next.y-pet.y)/d*speed*dt,12)
   }
   if(lure)continue;
   for(let p of this.players){
    if(p.veil>0)continue;
    let range=p.crouch?125:230,d=dist(p,pet),angle=Math.atan2(p.x-pet.x,-(p.y-pet.y)),diff=Math.abs(Math.atan2(Math.sin(angle-pet.yaw),Math.cos(angle-pet.yaw)));
    let visible=d<range&&diff<.72&&this.los(pet,p);
    let audible=p.walk>.35&&!p.crouch&&!p.hush&&d<73&&this.los(pet,p);
    if(visible||audible){p.seen=true;detected++}
   }
  }
  this.alert=clamp(this.alert+dt*(detected?detected*10:-3.8),0,100);
  if(this.alert>=100){this.status='failed';this.reason='The household woke up!'}
  else if(this.time<=0){this.status='failed';this.reason='Santa’s sleigh arrived before the house was ready.'}
  else if(this.ready()&&this.players.every(p=>p.exit)){this.status='won';this.reason=this.training?'You’re ready for the night shift!':'All clear for Santa!'}
 }
 snapshot(){
  const all=this.ready();
  return {status:this.status,reason:this.reason,time:this.time,alert:this.alert,completed:this.training?this.players.reduce((n,p)=>n+p.step,0):this.tasks.filter(t=>t.done).length,total:this.training?trainingSteps.length*this.players.length:this.tasks.length,all,elapsed:this.elapsed,
   tasks:this.tasks.map(t=>({...t})),players:this.players.map(p=>({i:p.i,name:p.name,color:p.color,view:p.view,crouch:p.crouch,selected:p.selected,energy:p.energy,seen:p.seen,near:p.near?{...p.near}:null,acting:!!p.prev.act,step:p.step,stepProgress:p.stepProgress,exit:p.exit,message:p.messageTime>0?p.message:'',hush:p.hush,veil:p.veil,reveal:p.reveal,x:p.x,y:p.y,yaw:p.yaw})),petPositions:this.pets.map(p=>({x:p.x,y:p.y}))}
 }
}
