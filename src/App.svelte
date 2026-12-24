<script>
 import {onMount,tick} from 'svelte';
 import {missions,elves,gadgets,trainingIndex,trainingSteps} from './missions.js';
 import {Game} from './game.js';
 import {Scene} from './scene.js';
 import {pads,readInput,labelsFor} from './input.js';
 import {MenuPad} from './menuPad.js';
 let screen=$state('lobby'), count=$state(1), missionIndex=$state(0), controllerIds=$state([]), controllers=$state([]), game=$state(null), snap=$state(null), canvas=$state(), paused=$state(false), showControls=$state(false), error=$state(''), full=$state(false), cleared=$state([]), controllerMode=$state('auto');
 let engine,renderer,raf,keys=new Set(),last=0,uiLast=0,escLast=false,menuPad=new MenuPad(),mouseX=0,mouseY=0,pressedDrag=false;
 let musicEnabled=$state(true);
 const inMission=$derived(screen==='playing' && snap?.status==='playing');
 const soundtrack=new Audio();
 soundtrack.loop=true;
 soundtrack.volume=0.28;
 soundtrack.preload='none';
 soundtrack.src=import.meta.env.BASE_URL+'midnight-heist.mp3';

 $effect(()=>{
  if(!inMission || paused || !musicEnabled){
   soundtrack.pause();
   if(!inMission) soundtrack.currentTime=0;
   return;
  }
  // Controller launches may need a browser gesture before audio is allowed.
  const retry=()=>soundtrack.play().catch(()=>{});
  let active=true;
  soundtrack.play().catch(err=>{
   if(active && err.name==='NotAllowedError'){
    window.addEventListener('click',retry,{once:true});
    window.addEventListener('keydown',retry,{once:true});
   }
  });
  return ()=>{
   active=false;
   window.removeEventListener('click',retry);
   window.removeEventListener('keydown',retry);
   soundtrack.pause();
  };
 });

 const mission=$derived(missions[missionIndex]);
 const counts=[1,2,3,4];
 // Training is stored last but listed first.
 const menu=[trainingIndex,...missions.map((_,i)=>i).filter(i=>i!==trainingIndex)];
 const houses=missions.length-1;
 const nextMission=$derived(mission.training?0:missionIndex+1<houses?missionIndex+1:null);
 const labels=i=>labelsFor(i,controllerIds[i]!==undefined);
 function holdText(p){
  if(p.near.active)return 'Working… keep holding';
  if(p.acting&&p.near.t==='sync')return 'Waiting for a second elf';
  return 'Not done yet — hold '+labels(p.i).act;
 }
 function fmt(sec){if(!Number.isFinite(sec))return '∞';sec=Math.ceil(sec);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
 function getPadFor(i,live){let id=controllerIds[i];return live.find(p=>p.index===id)}
 function updatePads(live){
  let info=live.map(p=>({index:p.index,id:p.id,mapping:p.mapping}));
  if(JSON.stringify(info)!==JSON.stringify(controllers)){controllers=info;if(screen==='lobby'&&controllerMode==='auto'){controllerIds=info.map(p=>p.index);count=Math.min(4,Math.max(count,info.length))}}
 }
 function chooseCount(n){count=n;controllerMode='manual'}
 function assign(i,val){let id=val===''?undefined:Number(val);let ids=[...controllerIds];if(id!==undefined)ids=ids.map((v,j)=>j!==i&&v===id?undefined:v);ids[i]=id;controllerIds=ids;controllerMode='manual'}
 function shortId(id){return id.toLowerCase().includes('f310')?'Logitech F310':id.length>35?id.slice(0,32)+'…':id}
 async function launch(index=missionIndex){
  if(screen==='playing')return;
  missionIndex=index;error='';paused=false;engine=new Game(missions[index],count);game=engine;snap=engine.snapshot();screen='playing';keys.clear();await tick();
  try{renderer=new Scene(canvas,engine);renderer.render()}
  catch(e){error='3D graphics could not initialize. Try Chrome, Firefox or Edge with hardware acceleration enabled.';console.error(e);screen='lobby';engine=null;game=null;return}
 }
 function leave(){
  document.exitPointerLock?.();renderer?.destroy();renderer=null;engine=null;game=null;snap=null;paused=false;screen='lobby';keys.clear();
 }
 function restart(){renderer?.destroy();renderer=null;screen='lobby';launch(missionIndex)}
 function togglePause(){if(screen!=='playing'||engine?.status!=='playing')return;paused=!paused;engine.paused=paused;keys.clear();if(paused)document.exitPointerLock?.()}
 function openControls(){if(screen==='playing'&&engine?.status==='playing'&&!paused)togglePause();showControls=true}
 function menuRoot(){
  if(screen==='playing'&&engine?.status==='playing'&&!paused&&!showControls)return null;
  return [...document.querySelectorAll('.modal')].at(-1)??document.querySelector('.lobby');
 }
 function closeMenu(){if(showControls)showControls=false;else if(paused)togglePause()}
 // Returns true when the press opened, closed or launched something, so other pads wait a frame.
 function menuPress(e,live,now){
  if(e.start){
   if(screen==='lobby'&&!showControls){if(controllerIds.length===0)controllerIds=live.map(p=>p.index);launch()}
   else closeMenu();
   return true;
  }
  if(e.controls&&(screen==='lobby'||paused)){showControls=!showControls;return true}
  if(e.back){closeMenu();return true}
  if(e.confirm){menuPad.confirm(now);return true}
  if(e.dir)menuPad.move(e.dir);
  if(e.scroll&&menuPad.root?.matches('.modal'))menuPad.root.scrollTop+=e.scroll*14;
  return false;
 }
 function clickCanvas(){if(!paused&&engine?.status==='playing'&&!document.pointerLockElement){let result=canvas.requestPointerLock?.();result?.catch?.(()=>{})}}
 function toggleView(i){if(engine?.players[i]){engine.players[i].view=!engine.players[i].view;snap=engine.snapshot()}}
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
 function frame(now){
  let dt=Math.min(.12,(now-(last||now))/1000);last=now;
  let live=pads();
  if(now-uiLast>100){updatePads(live);uiLast=now}
  let presses=menuPad.poll(live,now),root=menuRoot();
  menuPad.enter(root,live,now);
  if(root){for(let e of presses)if(menuPress(e,live,now))break}
  else if(presses.some(e=>e.start&&controllerIds.slice(0,count).includes(e.index)))togglePause();
  let esc=keys.has('Escape');
  if(esc&&!escLast){if(showControls)showControls=false;else togglePause()}
  escLast=esc;
  if(screen==='playing'&&engine){
   let inputs=engine.players.map((p,i)=>readInput(i,keys,menuPad.forGame(getPadFor(i,live))));
   if(!paused&&engine.status==='playing'){
    inputs[0].mouseX=mouseX;inputs[0].mouseY=mouseY;engine.step(dt,inputs)
   }
   mouseX=mouseY=0;renderer?.render();
   if(now-(frame.ui||0)>80){snap=engine.snapshot();frame.ui=now}
   if(engine.status==='won'&&!cleared.includes(missionIndex)){cleared=[...cleared,missionIndex];try{localStorage.setItem('elves-cleared',JSON.stringify(cleared))}catch{}}
   if(engine.status!=='playing'&&document.pointerLockElement)document.exitPointerLock?.()
  }
  raf=requestAnimationFrame(frame)
 }
 onMount(()=>{
  try{cleared=JSON.parse(localStorage.getItem('elves-cleared')||'[]')}catch{}
  const keydown=e=>{menuPad.setActive(false);if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement)return;if(screen==='playing'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Tab'].includes(e.code)&&e.code!=='Tab')e.preventDefault();keys.add(e.code)};
  const keyup=e=>keys.delete(e.code);
  const blur=()=>{keys.clear();mouseX=mouseY=0;pressedDrag=false};
  const move=e=>{if(screen==='playing'&&!paused&&(document.pointerLockElement===canvas||pressedDrag)){mouseX+=e.movementX;mouseY+=e.movementY}};
  const pointerdown=()=>menuPad.setActive(false);
  const fs=()=>full=!!document.fullscreenElement;
  const mouseup=()=>pressedDrag=false;
  window.addEventListener('pointerdown',pointerdown);window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);window.addEventListener('mousemove',move);window.addEventListener('mouseup',mouseup);document.addEventListener('fullscreenchange',fs);
  raf=requestAnimationFrame(frame);
  return ()=>{cancelAnimationFrame(raf);renderer?.destroy();menuPad.setActive(false);window.removeEventListener('pointerdown',pointerdown);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);window.removeEventListener('mousemove',move);window.removeEventListener('mouseup',mouseup);document.removeEventListener('fullscreenchange',fs)}
 })
</script>

{#if screen==='lobby'}
 <main class="lobby">
  <div class="hero-art"></div><div class="falling-snow" aria-hidden="true"></div>
  <header class="topbar"><div class="brand-mark">✦</div><span class="brand-small">NORTH POLE<br/>NIGHT OPERATIONS</span><div class="top-spacer"></div><button class="ghost" onclick={openControls}><span>⌘</span> Controls{#if controllers.length}<kbd>Y</kbd>{/if}</button><button data-pad-skip class="ghost square" onclick={fullscreen} aria-label="Toggle fullscreen">{full?'⤡':'⤢'}</button></header>
  <section class="hero">
   <div class="eyebrow"><span></span> CHRISTMAS EVE · FIELD OPERATIONS</div>
   <h1>ELVES<br/><i>IN THE</i><br/><strong>NIGHT</strong><span class="star">✦</span></h1>
   <p>Santa’s coming. Nobody can know.</p>
   <div class="tags"><span>1–4 LOCAL CO-OP</span><span>3D STEALTH</span><span>CONTROLLER READY</span></div>
   <div class="pad-help"><strong>Playing with a gamepad?</strong><span class="pad-main">Press <kbd>Y</kbd> to see the controls</span><div class="pad-hints"><span><kbd>D-pad</kbd> or <kbd>Left stick</kbd> Navigate</span><span><kbd>A</kbd> Select</span><span><kbd>B</kbd> Back</span><span><kbd>Start</kbd> Deploy</span></div></div>
  </section>
  <section class="command">
   <div class="section-head"><div><div class="eyebrow muted">THE MISSION</div><h2>Choose a house</h2></div><div class="clear-count">{cleared.filter(i=>i!==trainingIndex).length} / {houses} cleared</div></div>
   <div class="mission-cards">
    {#each menu as i}{@const m=missions[i]}
     <button class:chosen={missionIndex===i} class="mission-card" data-pad-default={missionIndex===i?'':undefined} onclick={()=>missionIndex=i}>
      <span class="mission-symbol">{['⌂','✳','♜','✎'][i]}</span><span class="mission-info"><strong>{m.title}</strong><small>{m.difficulty} · {m.training?trainingSteps.length+' controls to learn':m.tasks.length+' objectives'}</small></span><span class="check">{cleared.includes(i)?'✓':missionIndex===i?'●':'○'}</span>
     </button>
    {/each}
   </div>
   <div class="brief"><strong>{mission.subtitle}</strong><p>{mission.brief}</p></div>
   <div class="section-head rosterheading"><div><div class="eyebrow muted">THE CREW</div><h2>Assemble your team</h2></div><div class="count-selector" aria-label="Number of players">{#each counts as n}<button class:active={count===n} onclick={()=>chooseCount(n)} aria-label={n===1?'1 player':n+' players'}>{n}</button>{/each}</div></div>
   <div class="crew">
    {#each elves as elf,i}
     <div class="elf-card" class:offline={i>=count} style:--elf={elf.color}>
      <div class="elf-avatar"><span class="elf-ear left"></span><span class="elf-ear right"></span><span class="elf-cap"></span><span class="elf-face" style:background={elf.skin}><i></i><i></i></span><span class="elf-badge">{i+1}</span></div>
      <div class="elf-details"><strong>{elf.name}</strong><small>{elf.role}</small>{#if i<count}<select aria-label={'Player '+(i+1)+' input'} value={controllerIds[i]??''} onchange={e=>assign(i,e.currentTarget.value)}><option value="">Keyboard {i+1}</option>{#each controllers as p}<option value={p.index}>{shortId(p.id)}</option>{/each}</select>{:else}<span class="empty-slot">Slot inactive</span>{/if}</div>
     </div>
    {/each}
   </div>
   <div class="launch-row"><div class="controller-state"><span class:connected={controllers.length>0} class="status-dot"></span><div><strong>{controllers.length?controllers.length+' controller'+(controllers.length===1?'':'s')+' detected':'No controllers detected'}</strong><small>{controllers.length?'START to deploy · Y for controls':'Connect controllers, then press any button'}</small></div></div><button class="launch" onclick={()=>launch()}>BEGIN MISSION <span>✦</span></button></div>
   {#if error}<p class="error">{error}</p>{/if}
  </section>
  <footer class="lobby-footer"><span>“Leave no trace but a little magic.”</span><span>ORIGINAL NORTH POLE FIELD TEAM</span></footer>
 </main>
{:else}
 <main class="game-shell">
  <header class="game-top">
   <div class="game-title"><div class="brand-mark mini">✦</div><div><strong>{mission.title}</strong><small>{mission.subtitle}</small></div></div>
   <div class="global-stats"><div class="stat"><small>{mission.training?'CONTROLS':'OBJECTIVES'}</small><strong>{snap?.completed??0}<span>/{snap?.total??0}</span></strong></div><div class="stat"><small>TIME LEFT</small><strong class:urgent={snap?.time<45}>{fmt(snap?.time??0)}</strong></div><div class="alert-stat"><small>HOUSEHOLD ALERT <b>{Math.round(snap?.alert??0)}%</b></small><div class="alert-meter"><div style:width={(snap?.alert??0)+'%'} class:danger={snap?.alert>65}></div></div></div></div>
   <div class="game-buttons"><button class="ghost" onclick={openControls} aria-label="Controls">⌘</button><button class="ghost" onclick={fullscreen} aria-label="Toggle fullscreen">{full?'⤡':'⤢'}</button><button class="ghost" onclick={togglePause}>Ⅱ <span class="pause-word">Pause</span></button></div>
  </header>
  <div class="game-area" style:--cols={count===1?1:2} style:--rows={count<=2?1:2}>
   <canvas bind:this={canvas} onclick={clickCanvas} onmousedown={()=>pressedDrag=true} aria-label="3D mission game, click to enable mouse look"></canvas>
   <div class="viewports">
    {#each snap?.players??[] as p,i}
     <div class="viewport" style:--elf={p.color}>
      <div class="player-top">
       <div class="player-identity"><b>{i+1}</b><span>{p.name}<small>{p.view?'OVER SHOULDER':'FIRST PERSON'}</small></span></div>
       <button class="view-toggle" onclick={()=>toggleView(i)} title="Toggle camera">◉ <span>View</span></button>
      </div>
      <div class="map" title="House map"><div class="map-inner">
       {#each mission.rooms as r}<div class="map-room" style:left={r[0]/mission.w*100+'%'} style:top={r[1]/mission.h*100+'%'} style:width={r[2]/mission.w*100+'%'} style:height={r[3]/mission.h*100+'%'}></div>{/each}
       {#each mission.walls as r}<div class="map-wall" style:left={r.x/mission.w*100+'%'} style:top={r.y/mission.h*100+'%'} style:width={r.w/mission.w*100+'%'} style:height={r.h/mission.h*100+'%'}></div>{/each}
       {#each snap.tasks as t}{#if !t.done}<div class="map-task" style:left={t.x/mission.w*100+'%'} style:top={t.y/mission.h*100+'%'}>✦</div>{/if}{/each}
       {#if snap.all}<div class="map-task exit" style:left={mission.exit[0]/mission.w*100+'%'} style:top={mission.exit[1]/mission.h*100+'%'}>◉</div>{/if}
       {#each snap.players as other}<div class="map-player" class:self={p.i===other.i} style:left={other.x/mission.w*100+'%'} style:top={other.y/mission.h*100+'%'} style:background={other.color} style:transform={'translate(-50%,-50%) rotate('+other.yaw+'rad)'}></div>{/each}
       {#each snap.petPositions as pet}<div class="map-pet" style:left={pet.x/mission.w*100+'%'} style:top={pet.y/mission.h*100+'%'}></div>{/each}
      </div><div class="map-key">✦ Objective <span>• Pet</span></div></div>
      {#if p.seen}<div class="spotted">! SPOTTED — BREAK LINE OF SIGHT</div>{/if}
      {#if mission.training}{@const step=trainingSteps[p.step]}
       <div class="lesson" aria-live="polite">
        {#if step}<small>TRAINING {p.step+1} / {trainingSteps.length}</small><strong>{step.title}</strong><b>{labels(i)[step.id]}</b><p>{step.text}</p><div class="lesson-meter"><span style:width={p.stepProgress*100+'%'}></span></div>
        {:else}<small>TRAINING COMPLETE</small><strong>{snap.all?'Head to extraction':'Nice work!'}</strong><p>{snap.all?'Step into the green ring to finish.':'Waiting for the rest of the crew.'}</p>{/if}
       </div>
      {/if}
      {#if p.near&&(p.acting||p.near.progress>0)}
       <div class="hold" class:working={p.near.active} role="progressbar" aria-label={p.near.name} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(p.near.progress/p.near.seconds*100)}>
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle class="fill" cx="40" cy="40" r="34" pathLength="100" stroke-dasharray={p.near.progress/p.near.seconds*100+' 100'}/></svg>
        <span>{holdText(p)}</span>
       </div>
      {/if}
      {#if !p.view}<div class="reticle">+</div>{/if}
      <div class="player-bottom">
       <div class="mission-prompt">
        {#if p.message}<div class="toast">{p.message}</div>{/if}
        {#if p.near&&!snap.all}<div class="interaction"><b>{labels(i).act}</b><div><strong>{p.near.name}</strong><small>{p.near.t==='sync'&&count>1?'Hold together — 2 elves required':'Hold to complete'}</small></div></div>
        {:else if snap.all}<div class="objective-hint">{p.exit?'Ready! Waiting for crew…':'◉ Return to extraction'}</div>
        {:else}<div class="objective-hint">{p.crouch?'◒ Crouching':mission.training?'Follow the training card':'Locate the golden objective markers'}</div>{/if}
       </div>
       <div class="gadget-hud"><div class="gadget-icon" style:color={gadgets[p.selected].color}>{gadgets[p.selected].icon}</div><div class="gadget-info"><strong>{gadgets[p.selected].name}</strong><div class="energy"><span style:width={p.energy+'%'} style:background={gadgets[p.selected].color}></span></div><small>{controllerIds[i]!==undefined?'B use · X cycle':['Q use · R cycle','/ use · ; cycle','O use · P cycle','Num 1 · Num 2'][i]}</small></div></div>
      </div>
      {#if p.veil||p.hush||p.reveal}<div class="effects">{p.veil?'❄ Hidden ':''}{p.hush?'✦ Silenced ':''}{p.reveal?'✧ Scanning':''}</div>{/if}
     </div>
    {/each}
    {#if count===3}<div class="team-panel"><span>✦</span><h2>Mission board</h2>{#each mission.training?[]:snap?.tasks??[] as task}<div class:done={task.done}>{task.done?'✓':'○'} {task.name}</div>{/each}<p>{snap?.all?'Return to extraction together.':'Stay quiet. Keep the household asleep.'}</p></div>{/if}
   </div>
  </div>
  <footer class="game-footer"><span>✦ {snap?.all?mission.training?'Training complete! Head to extraction.':'All objectives complete! Rendezvous at extraction.':mission.training?'Try each control to move on.':(snap?.tasks.filter(t=>!t.done).map(t=>t.name).join(' · ')??'')}</span><span>Click game to aim · V / RB camera · Esc / Start menu</span></footer>
 </main>
{/if}

{#if showControls}
 <div class="modal-shade"><section class="modal controls-modal"><button class="close" data-pad-default onclick={()=>showControls=false} aria-label="Close">×</button><div class="eyebrow">FIELD MANUAL</div><h2>Controls & gadgets</h2><p>Use a local controller for each elf, or play on the keyboard. The Logitech F310 works best with its rear switch set to <strong>X</strong> (XInput); press any button to make it appear.</p>
 <div class="controls-grid"><div><h3>Gamepad</h3><dl><dt>Left stick</dt><dd>Move / strafe</dd><dt>Right stick</dt><dd>Look / aim</dd><dt>A</dt><dd>Hold to interact</dd><dt>B</dt><dd>Use gadget</dd><dt>X</dt><dd>Cycle gadget</dd><dt>Y / LB</dt><dd>Hold to crouch</dd><dt>RB</dt><dd>Toggle camera</dd><dt>Start</dt><dd>Deploy / pause</dd></dl><h3>Gamepad in menus</h3><dl><dt>D-pad / left stick</dt><dd>Navigate</dd><dt>A</dt><dd>Select / change option</dd><dt>B</dt><dd>Back</dd><dt>Y</dt><dd>Open / close controls</dd><dt>Right stick</dt><dd>Scroll</dd></dl></div><div><h3>Keyboard 1 + mouse</h3><dl><dt>W A S D</dt><dd>Move / strafe</dd><dt>Mouse / Z C</dt><dd>Look / turn</dd><dt>E</dt><dd>Hold to interact</dd><dt>Q / R</dt><dd>Gadget / cycle</dd><dt>Shift</dt><dd>Hold to crouch</dd><dt>V</dt><dd>Toggle camera</dd><dt>Esc</dt><dd>Pause</dd></dl></div></div>
 <details><summary>Additional keyboard players</summary><p><b>P2:</b> Arrows · , / . turn · Enter interact · / gadget · ; cycle · Right Shift crouch · ' view<br/><b>P3:</b> IJKL · N/M turn · U interact · O gadget · P cycle · H crouch · B view<br/><b>P4:</b> Numpad 8456 · 7/9 turn · 0 interact · 1 gadget · 2 cycle · 3 crouch · Decimal view</p></details>
 <h3>Field gadgets</h3><div class="gadgets-list">{#each gadgets as gadget}<div><span style:color={gadget.color}>{gadget.icon}</span><div><b>{gadget.name}</b><small>{gadget.desc}</small></div></div>{/each}</div><button class="launch wide" onclick={()=>showControls=false}>GOT IT</button></section></div>
{/if}
{#if screen==='playing'&&paused&&!showControls}
 <div class="modal-shade"><section class="modal compact"><div class="eyebrow">FIELD OPERATIONS</div><h2>Mission paused</h2><button class="launch wide" data-pad-default onclick={togglePause}>RESUME MISSION</button><button class="secondary" aria-pressed={musicEnabled} onclick={()=>musicEnabled=!musicEnabled}>Music {musicEnabled?"on":"off"}</button><button class="secondary" onclick={openControls}>Controls & gadgets</button><button class="secondary" onclick={restart}>Restart mission</button><button class="secondary" onclick={leave}>Return to briefing</button>{#if controllers.length}<div class="pad-hints"><span><kbd>A</kbd> Select</span><span><kbd>B</kbd> Resume</span><span><kbd>Y</kbd> Controls</span></div>{/if}</section></div>
{/if}
{#if screen==='playing'&&snap&&snap.status!=='playing'}
 <div class="modal-shade"><section class="modal compact result"><div class="result-symbol">{snap.status==='won'?'✦':'☾'}</div><div class="eyebrow">{mission.training?'TRAINING COMPLETE':snap.status==='won'?'MISSION ACCOMPLISHED':'MISSION INCOMPLETE'}</div><h2>{snap.reason}</h2><p>{mission.training?'You’ve used every control. A real house has pets, a clock and sleeping people.':snap.status==='won'?'The house is ready. You left no trace — except a little magic.':'Regroup and try a quieter approach. Use gadgets to avoid the roaming pets.'}</p><div class="result-stats"><div><strong>{snap.completed}/{snap.total}</strong><small>{mission.training?'CONTROLS':'OBJECTIVES'}</small></div><div><strong>{fmt(snap.elapsed)}</strong><small>TIME USED</small></div></div>{#if snap.status==='won'&&nextMission!==null}<button class="launch wide" onclick={()=>{renderer?.destroy();renderer=null;screen='lobby';launch(nextMission)}}>{mission.training?'START FIRST MISSION':'NEXT MISSION'}</button>{:else}<button class="launch wide" onclick={restart}>PLAY AGAIN</button>{/if}<button class="secondary" onclick={leave}>Return to briefing</button></section></div>
{/if}
