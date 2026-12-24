export const elves=[
 {name:'Pip',role:'Trail scout',color:'#5ddec4',dark:'#176f70',skin:'#b9774e',cap:'hood'},
 {name:'Cricket',role:'Gear specialist',color:'#f3a276',dark:'#9c413d',skin:'#f1b892',cap:'beanie'},
 {name:'Juniper',role:'Signal operator',color:'#acd986',dark:'#47754e',skin:'#815033',cap:'earflaps'},
 {name:'Plum',role:'Quiet operations',color:'#c7a9ed',dark:'#755c9a',skin:'#dca077',cap:'braid'}
];
export const gadgets=[
 {id:'hush',name:'Hush Puff',icon:'✦',desc:'Move silently for 7 seconds. Nearby elves also benefit.',color:'#a5e6d4'},
 {id:'lure',name:'Jingle Lure',icon:'◈',desc:'Throw a jingling decoy ahead to distract nearby pets.',color:'#f6c56c'},
 {id:'veil',name:'Frost Veil',icon:'❄',desc:'Disappear from pet sight for 5 seconds.',color:'#ace3ff'},
 {id:'scan',name:'Star Finder',icon:'✧',desc:'Reveal objective locations and safe routes for 10 seconds.',color:'#e3b8fc'}
];
const rect=(x,y,w,h,t='wall')=>({x,y,w,h,t});
const task=(id,x,y,name,desc,t,seconds=1.7)=>({id,x,y,name,desc,t,seconds});
export const missions=[
 {title:'The Holly House',subtitle:'Operation Silent Arrival',brief:'A sleepy family, a curious corgi, and one very busy Christmas tree. Set the stage for a flawless arrival.',difficulty:'Scout',time:300,w:1250,h:900,spawn:[108,762],exit:[112,762],
  rooms:[[45,45,550,390,'LIVING ROOM','wood'],[605,45,600,390,'KITCHEN','tile'],[45,449,410,402,'FOYER','wood'],[468,449,737,402,'DEN','wood']],
  walls:[rect(595,45,12,151),rect(595,278,12,159),rect(45,435,174,12),rect(300,435,358,12),rect(738,435,467,12),rect(455,447,12,140),rect(455,669,12,182)],
  furniture:[rect(70,75,105,54,'fireplace'),rect(280,90,96,84,'tree'),rect(77,260,180,72,'sofa'),rect(285,280,100,52,'table'),rect(510,70,60,130,'shelf'),rect(620,72,563,44,'counter'),rect(1025,125,150,92,'counter'),rect(760,255,155,98,'table'),rect(86,505,105,45,'bench'),rect(292,720,120,73,'gift'),rect(500,475,200,72,'sofa'),rect(920,470,190,58,'shelf'),rect(830,700,142,72,'bed'),rect(1080,690,88,96,'tree'),rect(620,700,95,65,'table')],
  tasks:[task('chimney',195,112,'Check the chimney','Scan for a safe Santa-sized passage.','chimney'),task('tree',411,141,'Clear the tree zone','Arrange a safe present landing area.','tree'),task('cookies',930,325,'Cookie check','Make sure Santa’s snacks are ready.','cookie'),task('beacon',1060,570,'Sync the star beacon','Charge the beacon together.','sync',3)],
  pets:[{x:820,y:390,t:'dog',route:[[820,390],[1165,390],[1165,280],[940,185],[720,185],[650,380]]},{x:570,y:625,t:'cat',route:[[570,625],[760,625],[1020,625],[1170,610],[1020,815],[730,815]]}]},
 {title:'Evergreen Lodge',subtitle:'Operation Midnight Mistletoe',brief:'Two watchful cats patrol a sprawling lodge. Place the markers without disturbing the family.',difficulty:'Agent',time:330,w:1420,h:960,spawn:[120,820],exit:[120,820],
  rooms:[[45,45,440,450,'PARLOR','wood'],[500,45,470,450,'DINING ROOM','wood'],[985,45,390,450,'KITCHEN','tile'],[45,510,600,405,'HALL','wood'],[659,510,716,405,'FAMILY ROOM','wood']],
  walls:[rect(485,45,14,175),rect(485,300,14,195),rect(970,45,14,225),rect(970,350,14,145),rect(45,495,200,14),rect(330,495,330,14),rect(740,495,420,14),rect(1240,495,135,14),rect(645,509,14,155),rect(645,744,14,171)],
  furniture:[rect(70,70,120,54,'fireplace'),rect(326,75,106,104,'tree'),rect(75,290,160,74,'sofa'),rect(280,318,102,57,'table'),rect(530,70,410,40,'shelf'),rect(635,220,200,115,'table'),rect(1004,70,350,54,'counter'),rect(1290,145,58,182,'counter'),rect(1015,320,110,90,'table'),rect(75,535,180,55,'shelf'),rect(390,790,150,75,'gift'),rect(690,535,220,70,'sofa'),rect(945,560,120,72,'tree'),rect(1160,800,170,78,'sofa'),rect(890,795,124,65,'table')],
  tasks:[task('chimney',215,105,'Check the chimney','Clear the flue.','chimney'),task('tree',287,144,'Prep the fir','Clear its landing area.','tree'),task('cookies',1176,359,'Inspect cocoa & cookies','Confirm the milk is ready.','cookie'),task('ribbon',459,745,'Mark the gift lane','Place a ribbon trail from the entry.','ribbon'),task('beacon',1140,660,'Sync the star beacon','Synchronize the landing signal.','sync',3)],
  pets:[{x:300,y:220,t:'cat',route:[[300,220],[100,200],[100,420],[445,420],[445,260],[550,260],[560,430],[925,430],[925,145],[550,150]]},{x:1150,y:190,t:'dog',route:[[1150,190],[1000,250],[1000,440],[1328,440],[1328,660],[1110,730],[760,730],[760,625],[1180,625]]}]},
 {title:'Frostlight Manor',subtitle:'Operation North Star',brief:'Our biggest delivery of the night. Navigate narrow passageways, three roaming pets, and the final landing system.',difficulty:'Expert',time:360,w:1510,h:1030,spawn:[115,885],exit:[115,885],
 rooms:[[45,45,460,460,'LIBRARY','wood'],[518,45,450,460,'DRAWING ROOM','wood'],[982,45,483,460,'BAKERY','tile'],[45,519,400,466,'ENTRY','wood'],[460,519,500,466,'GALLERY','wood'],[974,519,491,466,'PLAYROOM','wood']],
 walls:[rect(505,45,13,160),rect(505,285,13,220),rect(968,45,14,213),rect(968,344,14,161),rect(45,505,200,14),rect(325,505,375,14),rect(780,505,405,14),rect(1265,505,200,14),rect(445,519,15,190),rect(445,790,15,195),rect(960,519,14,240),rect(960,839,14,146)],
 furniture:[rect(75,70,390,45,'shelf'),rect(75,160,70,150,'shelf'),rect(320,320,132,75,'sofa'),rect(575,75,135,56,'fireplace'),rect(810,75,105,102,'tree'),rect(567,350,225,76,'sofa'),rect(814,280,110,72,'table'),rect(1008,70,430,56,'counter'),rect(1370,150,66,180,'counter'),rect(1130,280,170,90,'table'),rect(70,550,160,47,'bench'),rect(280,810,112,90,'gift'),rect(495,555,150,66,'table'),rect(730,580,183,74,'sofa'),rect(540,825,175,75,'gift'),rect(1030,550,370,54,'shelf'),rect(1040,770,124,79,'bed'),rect(1350,820,90,120,'tree')],
 tasks:[task('chimney',733,118,'Check the chimney','Clear the main fireplace.','chimney'),task('tree',775,144,'Prep the fir','Clear the landing space.','tree'),task('cookies',1300,375,'Inspect the treats','Confirm all snacks are ready.','cookie'),task('ribbon',357,760,'Lay the entry marker','Place the entry ribbon.','ribbon'),task('signal',810,870,'Place roof reflector','Establish a chimney approach.','ribbon'),task('beacon',1275,735,'Sync the star beacon','Charge the final signal together.','sync',3.5)],
 pets:[{x:230,y:200,t:'cat',route:[[230,230],[420,230],[575,260],[900,260],[905,455],[620,455],[390,455],[180,455]]},{x:1180,y:220,t:'dog',route:[[1180,220],[1020,300],[1020,455],[1420,455],[1420,670],[1190,670],[1010,670],[1010,805],[930,800]]},{x:590,y:730,t:'cat',route:[[590,730],[840,730],[920,920],[510,940],[510,750],[400,750],[100,750],[100,640],[300,640]]}]},
 // Training stays last so saved clear indexes for the houses keep their meaning. One practice marker per elf.
 {title:'Elf Academy',subtitle:'Basic Training',brief:'New to the night shift? Practice every control in an empty workshop. No pets, no clock.',difficulty:'Training',training:true,time:Infinity,w:900,h:620,spawn:[430,480],exit:[450,130],
 rooms:[[45,45,405,530,'WORKSHOP','wood'],[450,45,405,530,'WRAPPING','wood']],
 walls:[],
 furniture:[rect(60,60,200,45,'shelf'),rect(640,60,200,45,'shelf'),rect(70,470,96,84,'tree'),rect(735,470,96,84,'tree'),rect(60,200,90,75,'gift'),rect(750,200,90,75,'gift')],
 tasks:[task('practice1',450,300,'Practice marker','Hold until the meter fills.','practice',2.5),task('practice2',290,300,'Practice marker','Hold until the meter fills.','practice',2.5),task('practice3',610,300,'Practice marker','Hold until the meter fills.','practice',2.5),task('practice4',210,400,'Practice marker','Hold until the meter fills.','practice',2.5)],
 pets:[]}
];
export const trainingIndex=missions.findIndex(m=>m.training);
export const trainingSteps=[
 {id:'move',title:'Move around',text:'Go forward, back, left and right.'},
 {id:'look',title:'Look around',text:'Turn to see the room.'},
 {id:'crouch',title:'Sneak',text:'Hold crouch while you move. Pets notice you less.'},
 {id:'view',title:'Switch camera',text:'Change between first person and over the shoulder.'},
 {id:'act',title:'Hold to interact',text:'Walk to a golden marker, then hold until the meter fills.'},
 {id:'cycle',title:'Change gadget',text:'Pick a different gadget.'},
 {id:'gadget',title:'Use a gadget',text:'Set off the gadget you picked.'}
];
export function solids(m){return [...m.walls,...m.furniture]}
