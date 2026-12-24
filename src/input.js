const maps=[
 {up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',turnL:'KeyZ',turnR:'KeyC',act:'KeyE',gadget:'KeyQ',cycle:'KeyR',crouch:'ShiftLeft',view:'KeyV'},
 {up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',turnL:'Comma',turnR:'Period',act:'Enter',gadget:'Slash',cycle:'Semicolon',crouch:'ShiftRight',view:'Quote'},
 {up:'KeyI',down:'KeyK',left:'KeyJ',right:'KeyL',turnL:'KeyN',turnR:'KeyM',act:'KeyU',gadget:'KeyO',cycle:'KeyP',crouch:'KeyH',view:'KeyB'},
 {up:'Numpad8',down:'Numpad5',left:'Numpad4',right:'Numpad6',turnL:'Numpad7',turnR:'Numpad9',act:'Numpad0',gadget:'Numpad1',cycle:'Numpad2',crouch:'Numpad3',view:'NumpadDecimal'}
];
// Button names shown to players, in the same order as the maps above.
const keyLabels=[
 {move:'W A S D',look:'Mouse or Z / C',act:'E',gadget:'Q',cycle:'R',crouch:'Left Shift',view:'V'},
 {move:'Arrow keys',look:', / .',act:'Enter',gadget:'/',cycle:';',crouch:'Right Shift',view:"'"},
 {move:'I J K L',look:'N / M',act:'U',gadget:'O',cycle:'P',crouch:'H',view:'B'},
 {move:'Num 8 4 5 6',look:'Num 7 / 9',act:'Num 0',gadget:'Num 1',cycle:'Num 2',crouch:'Num 3',view:'Num .'}
];
const padLabels={move:'Left stick',look:'Right stick',act:'A',gadget:'B',cycle:'X',crouch:'Y or LB',view:'RB'};
export const labelsFor=(i,pad)=>pad?padLabels:keyLabels[i];
export function pads(){try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return[]}}
const dz=v=>Math.abs(v||0)<.18?0:Math.sign(v)*(Math.abs(v)-.18)/.82;
export function readInput(i,keys,pad){
 let k=maps[i],x=Number(keys.has(k.right))-Number(keys.has(k.left)),y=Number(keys.has(k.down))-Number(keys.has(k.up)),
 turn=Number(keys.has(k.turnR))-Number(keys.has(k.turnL)),pitch=0,
 act=keys.has(k.act),gadget=keys.has(k.gadget),cycle=keys.has(k.cycle),crouch=keys.has(k.crouch),view=keys.has(k.view),pause=i===0&&keys.has('Escape');
 if(pad){
 const std=pad.mapping==='standard', b=n=>!!pad.buttons[n]?.pressed;
 let px=dz(pad.axes[0]),py=dz(pad.axes[1]);
 if(std){px+=Number(b(15))-Number(b(14));py+=Number(b(13))-Number(b(12))}
 x+=px;y+=py;turn+=dz(pad.axes[2]);pitch+=dz(pad.axes[3]);act||=b(std?0:1);gadget||=b(std?1:2);cycle||=b(std?2:0);crouch||=b(3)||b(4);view||=b(5);pause||=b(9);
 }
 let len=Math.hypot(x,y);if(len>1){x/=len;y/=len}
 return {x,y,turn,pitch,act,gadget,cycle,crouch,view,pause};
}
