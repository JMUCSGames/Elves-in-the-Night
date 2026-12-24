// Gamepad navigation for menus: turns pad state into button presses and moves DOM focus.
const REPEAT_FIRST=380,REPEAT_NEXT=130,CONFIRM_GUARD=400;
const FOCUSABLE='button:not([disabled]):not([data-pad-skip]),select,summary';
const GAME_BUTTONS=[0,1,2,3,4,5,9,12,13,14,15];

function readMenu(pad){
 const std=pad.mapping==='standard',b=n=>!!pad.buttons[n]?.pressed;
 let x=pad.axes[0]||0,y=pad.axes[1]||0,dir=null;
 if(Math.max(Math.abs(x),Math.abs(y))>.55)dir=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 if(std)dir=b(12)?'up':b(13)?'down':b(14)?'left':b(15)?'right':dir;
 const scroll=pad.axes[3]||0;
 return {dir,confirm:b(std?0:1),back:b(std?1:2),controls:b(3),start:b(9),scroll:std&&Math.abs(scroll)>.18?scroll:0};
}

// Nearest focusable element in a direction, preferring ones that line up with the current one.
function neighbour(current,items,dir){
 const a=current.getBoundingClientRect(),vertical=dir==='up'||dir==='down';
 let best=null,bestScore=Infinity;
 for(const el of items){
  if(el===current)continue;
  const r=el.getBoundingClientRect();
  const gap={up:a.top-r.bottom,down:r.top-a.bottom,left:a.left-r.right,right:r.left-a.right}[dir];
  if(gap<-2)continue;
  const across=vertical?Math.max(0,r.left-a.right,a.left-r.right):Math.max(0,r.top-a.bottom,a.top-r.bottom);
  const offset=vertical?Math.abs(r.left+r.width/2-a.left-a.width/2):Math.abs(r.top+r.height/2-a.top-a.height/2);
  const score=gap+across*(vertical?1:3)+offset*.05;
  if(score<bestScore){best=el;bestScore=score}
 }
 return best;
}

export class MenuPad{
 last=new Map();remembered=new WeakMap();held=new Set();root=null;rootSince=0;active=false;

 setActive(on){this.active=on;document.documentElement.toggleAttribute('data-pad',on)}

 // Buttons newly pressed on each pad this frame. A pad's first frame never counts as a press.
 poll(live,now){
  const events=[];
  for(const pad of live){
   const cur=readMenu(pad),prev=this.last.get(pad.index),event={index:pad.index,scroll:cur.scroll};
   for(const k of ['confirm','back','controls','start'])event[k]=!!prev&&cur[k]&&!prev[k];
   cur.next=prev?.next??0;
   if(cur.dir&&(cur.dir!==prev?.dir||now>=cur.next)){
    if(prev)event.dir=cur.dir;
    cur.next=now+(cur.dir===prev?.dir?REPEAT_NEXT:REPEAT_FIRST);
   }
   if(!prev||event.confirm||event.back||event.controls||event.start||event.dir)this.setActive(true);
   this.last.set(pad.index,cur);events.push(event);
  }
  for(const index of this.last.keys())if(!live.some(p=>p.index===index)){this.last.delete(index);this.held.delete(index)}
  return events;
 }

 // Track which menu is on top; null during play.
 enter(root,live,now){
  if(root!==this.root){this.root=root;this.rootSince=now}
  if(!root)return;
  for(const p of live)this.held.add(p.index);
  if(this.active&&!root.contains(document.activeElement))this.focusDefault();
 }

 items(){return [...this.root.querySelectorAll(FOCUSABLE)].filter(el=>el.getClientRects().length)}
 focus(el,scroll=true){
  el.focus({preventScroll:true});this.remembered.set(this.root,el);
  if(scroll)el.scrollIntoView({block:'nearest'});
 }
 focusDefault(){
  const saved=this.remembered.get(this.root),items=this.items();
  const el=items.includes(saved)?saved:items.find(e=>e.hasAttribute('data-pad-default'))??items[0];
  if(el)this.focus(el,false);
 }
 move(dir){
  const current=document.activeElement,items=this.items();
  if(!items.includes(current))return this.focusDefault();
  const el=neighbour(current,items,dir);if(el)this.focus(el);
 }
 confirm(now){
  // Ignore presses carried over from play when a menu has only just appeared.
  if(now-this.rootSince<CONFIRM_GUARD)return;
  const el=document.activeElement;
  if(!this.items().includes(el))return this.focusDefault();
  this.remembered.set(this.root,el);
  if(el instanceof HTMLSelectElement){
   // Pages cannot open a native dropdown, so step through its options instead.
   el.selectedIndex=(el.selectedIndex+1)%el.options.length;
   el.dispatchEvent(new Event('change',{bubbles:true}));
  }else el.click();
 }

 // Hide buttons still held from a menu, so closing it does not also fire a gadget.
 forGame(pad){
  if(!pad||!this.held.has(pad.index))return pad;
  if(!GAME_BUTTONS.some(n=>pad.buttons[n]?.pressed)){this.held.delete(pad.index);return pad}
  return {index:pad.index,mapping:pad.mapping,axes:pad.axes,buttons:[]};
 }
}
