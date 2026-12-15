'use strict';
// Naam, illustratie, stevigheid, uitbetalingen per klasse en hun kansen.
const types=[
 ['Ratel-eend','toy0',3,[9,15,38,100],[72,23,4,1]],
 ['Blikbot','toy1',3,[10,18,40,105],[70,25,4,1]],
 ['Springkikker','toy2',6,[12,21,52,140],[69,26,4,1]],
 ['Muziekdoos','toy3',10,[14,25,60,150],[61,30,8,1]],
 ['Rolpantser','toy4',16,[18,33,78,190],[43,42,13,2]],
 ['Veerhaas','toy5',24,[22,48,90,240],[41,41,15,3]],
 ['Stampfant','toy6',36,[27,65,136,260],[33,43,19,5]],
 ['Koning Leo','toy7',54,[40,90,210,320],[30,31,26,13]]
];
const tools=[
 ['Houten hamer',1,0,1],['Piephamer',2,32,1],['Stalen tikker',3,85,1],
 ['Deegroller',4,145,2],['Circusklopper',5,245,2],['Goudbeuker',7,390,3],
 ['Eendenrammer',9,590,4],['IJsmoker',12,890,5],['Bliksemhamer',16,1480,6]
];
// Bereik, tijd per slag in milliseconden, kritieke kans en schade.
const hammerStats=[
  {reach:1,ms:680,crit:5,mult:2,trait:'Allrounder'},
  {reach:.8,ms:485,crit:12,mult:2,trait:'Snelle tikken'},
  {reach:.85,ms:725,crit:22,mult:3,trait:'Precisieslag'},
  {reach:1.55,ms:790,crit:5,mult:2,trait:'Breed slagvlak'},
  {reach:1.2,ms:550,crit:15,mult:2,trait:'Snelle zwaai'},
  {reach:.78,ms:680,crit:25,mult:4,trait:'Zware voltreffers'},
  {reach:1.8,ms:890,crit:10,mult:3,trait:'Grootste bereik'},
  {reach:1.25,ms:610,crit:18,mult:3,trait:'Bevriest 1 tel'},
  {reach:1,ms:455,crit:20,mult:3,trait:'Vonk naar 1 buur'}
];
const critChance=i=>Math.min(100,hammerStats[i].crit+stat('kritiek'));
const bossDay=()=>g.day%5===0;
const startingEnergy=24;
const capacity=()=>startingEnergy+stat('stamina')+perk(8)*8;
const power=()=>tools[g.tool][1]+stat('kracht')+perk(6)+g.strength+(g.energy<=20?stat('eindsprint'):0);
const toolPrice=i=>Math.round(tools[i][2]*(1-stat('korting')/100)*.90**perk(7));
// De marktmeester wijst tussen twee rondes één standplaats toe.
function marketDay(broken,first=false){
  const [place,base]=broken>=350?['Stadsplein',70]:broken>=175?['Grote Markt',58]:
    broken>=65?['Marktplein',45]:['Buurtmarkt',35];
  const draw=first?.5:Math.random();
  const [reason,change]=draw<.16?['Regenkorting',-7]:draw<.33?['Achterste rij',-4]:
    draw<.65?['Gewone stand',0]:draw<.86?['Hoekplek',5]:['Feestmarkt',10];
  return {place,base,reason,change};
}
const rent=()=>Math.round((g.market.base+g.market.change)*(1-stat('huur')/100));
function rentDetails(){
  const {place,base,reason,change}=g.market;
  return place+' '+euro(base)+' · '+reason+(change?' '+(change>0?'+':'−')+euro(Math.abs(change)):'')+
    (stat('huur')?' · '+stat('huur')+'% huurkorting':'');
}
const icon=id=>'<img draggable="false" alt="" src="'+art(id)+'">';
const records=JSON.parse(read('toyRecords')||'{}');
const board=$('board');
let message,pointer=null,nextHit=0,emptyUntil=0;
const hammer=document.createElement('div');
hammer.innerHTML='<div class="grip"><img alt=""></div>';
const grip=hammer.firstChild;
// Afstand van het midden van het gedraaide pictogram tot het slagvlak.
const faces=[[24,-29],[22,-30],[30,-29],[11,-17],[16,-36],[15,-35],[19,-27],[19,-33],[22,-34]];
let pending=null,aimedToy=null,aimPoint=null;
hammer.id='hammer';document.body.append(hammer);hammer.hidden=true;
const thresholds=[0,0,6,16,35,65,110,175];
function basic(){
  const n=thresholds.filter(limit=>g.broken>=limit).length;
  return Math.floor(Math.random()*n);
}
function start(){
  g={market:marketDay(0,true),newToys:[],day:1,money:10,tool:0,owned:[0],skills:[],stats:{},destroyed:types.map(()=>0),energy:startingEnergy,broken:0,swings:0,total:0,
     perks:{},bills:[],settled:0,speed:0,markup:0,strength:0,best:null,running:false,board:[]};
  selected=0;stop();closeMenu();board.replaceChildren();

  prepare();
}

function prepare(){
  document.body.classList.remove('playing');
  board.inert=true;g.board=[];board.replaceChildren();
  $('beginText').textContent='Start dag '+g.day;
  announce(matchMedia('(pointer:coarse)').matches?'Veeg het opwindspeelgoed open!':'Beweeg je muis over het opwindspeelgoed!');
  layout();update();
}
$('begin').onclick=()=>{
  if(g.running||page)return;
  g.energy=capacity();g.products=types.map(()=>0);g.hits=0;g.misses=0;g.rare=0;g.startTotal=g.total;g.startBroken=g.broken;
  g.combo=0;g.bestCombo=0;g.golden=0;g.crits=0;g.bossPrize=0;
  stop();announce('');g.running=true;last=performance.now();nextHit=last;
  document.body.classList.add('playing');update();
  board.inert=false;
  emptyUntil=0;
  if(bossDay()){
    stock([1],true);
    stock([0,g.newToys.shift()??basic()]);
    beep([196,147,98,392],.16,'triangle');
  }else{
    stock([0,1,g.newToys.shift()??basic(),basic()]);
    beep([392,523,784]);
  }
};
function cooldown(i=g.tool){
  return Math.max(200,hammerStats[i].ms/(1+g.speed+.12*perk(5)+stat('snelheid')/100));
}
function size(){
  const area=board.clientWidth*board.clientHeight;
  return Math.max(43,Math.sqrt(area/Math.max(28,g.board.length*1.14)));
}
function layout(){
  const d=size();
  const w=Math.max(1,board.clientWidth-d),h=Math.max(1,board.clientHeight-d);
  for(let pass=0;pass<6;pass++)separate(d,w,h);
  board.style.setProperty('--d',d+'px');
  positionAll(d,w,h);
}
window.addEventListener('resize',layout);
function stock(list,boss=false){
  for(const id of list){
    const hp=boss?12+g.day*2:types[id][2]+Math.floor((g.day-1)/2);
    const el=document.createElement('button');
    el.className='crate';
    const golden=!boss&&Math.random()<.05+.05*perk(10);
    const b={id,hp,max:hp,el,golden,boss,phaseIndex:0};
    el.classList.toggle('golden',golden);
    // Probeer vrije plekken over het hele speelvlak, ook bij een lege tafel.
    const d=size(),rect=board.getBoundingClientRect();
    const w=rect.width-d,h=rect.height-d;
    const avoid=[...g.board,g.lastSpawn,g.lastBreak].filter(Boolean);
    let best=-1;
    for(let k=0;k<40;k++){
      const x=Math.random(),y=Math.random();
      let free=Infinity;
      for(const other of avoid){
        free=Math.min(free,Math.hypot((x-other.x)*w,(y-other.y)*h));
      }
      if(pointer)free=Math.min(free,Math.hypot(rect.left+d/2+x*w-pointer.x,rect.top+d/2+y*h-pointer.y));
      if(free>best){best=free;b.x=x;b.y=y}
      if(free>=d*1.18)break;
    }
    if(boss){b.x=.35+Math.random()*.3;b.y=.5;el.classList.add('boss')}
    g.lastSpawn={x:b.x,y:b.y};
    g.board.push(b);board.append(el);
    el.onclick=e=>{if(e.detail===0)strike(g.board.indexOf(b))};
    el.style.cssText='--tilt:'+(Math.random()*12-6)+'deg;--size:'+(81+Math.random()*18)+'%';
    el.innerHTML=icon(types[id][1]);el.ariaLabel=boss?'Koning Kortsluiting':(golden?'Goud · ':'')+types[id][0];
    addCracks(b);wake(b);
  }
  layout();
}
function announce(text,ms=0){
  clearTimeout(message);
  $('banner').textContent=text;
  if(ms)message=setTimeout(()=>$('banner').textContent='',ms);
}
function update(){
  hud();
  $('due').textContent=paymentTime();
  $('ledger').classList.toggle('urgent',dueNow()>0);
  if(!g.running&&g.day>1)announce(g.market.place+' · '+g.market.reason+' · Huur '+euro(rent())+(dueNow()?' + '+euro(dueNow())+' factuur':''));
  $('banner').hidden=g.running;
  if(!g.running&&bossDay())announce('Baas · Koning Kortsluiting laat hulpjes los! · Huur '+euro(rent())+(dueNow()?' + '+euro(dueNow())+' factuur':''));
  $('tool').src=art('h'+g.tool);
  if(hammer.dataset.tool!==String(g.tool)){
    hammer.dataset.tool=g.tool;
    grip.firstChild.src=art('h'+g.tool);
    const [x,y]=faces[g.tool];
    hammer.style.setProperty('--face-x',(x-50)+'%');
    hammer.style.setProperty('--face-y',(y-50)+'%');
  }
}
function underHammer(point){
  const d=size();
  let closest=null,dist=Infinity;
  for(const b of g.board){
    // Volg ook de zichtbare sprong van een speeltje boven zijn schaduw.
    const r=b.el.firstElementChild.getBoundingClientRect();
    const dx=point.x-(r.left+r.width/2);
    const dy=point.y-(r.top+r.height/2);
    const delta=Math.hypot(dx,dy);
    const reach=d*(.42+.15*hammerStats[g.tool].reach+(b.boss?.34:0));
    if(delta<=reach&&delta<dist){dist=delta;closest=b}
  }
  return closest;
}
function advance(now){
  if(page||!g.running)return;
  if(pointer && !pending && now>=nextHit)strike();
  if(g.board.length===0 && now>=emptyUntil){
    stock([g.newToys.shift()??basic()]);
  }

}
setInterval(()=>advance(performance.now()),25);
function comboBonus(){
  return Math.min(30+30*perk(9),Math.max(0,g.combo-1)*(5+5*perk(11)));
}
function roll(id,golden=false,boss=false){
  const [,,,pool,w]=types[id],r=100*Math.random(),gold=w[3]+stat('goud');
  const rare=gold+w[2]+stat('zeldzaam');
  const rank=r<gold?3:r<rare?2:r<rare+w[1]?1:0;

  const multi=Math.random()*100<stat('jackpot')?3:Math.random()*100<stat('dubbel')?2:1;
  const price=boss?75+g.day*10:pool[rank];
  const base=multi*(Math.round(price*(1+stat('verkoop')/100))+stat('fooi'));
  const nth=g.broken-g.startBroken;
  const bonus=(perk(0)&&nth%8===0?2:1)*(1+g.markup+.12*perk(2)+(rank>=2?.30*perk(4)+stat('antiek')/100:0));
  const goldFactor=golden?3+2*perk(12):1;
  const value=Math.round(base*bonus*(1+comboBonus()/100)*goldFactor)+(nth%10===0?25*perk(3):0);
  if(golden){
    g.golden++;
    g.energy=Math.min(capacity(),g.energy+2*perk(13));
  }
  if(rank>=2)g.rare++;
  if(boss)g.bossPrize=value;
  const record=records[boss?'boss':id]??={count:0,best:0};
  record.count++;record.best=Math.max(record.best,value);
  save('toyRecords',JSON.stringify(records));
  g.money+=value;g.total+=value;
  if(!g.best||value>g.best.value)g.best={id,value,boss};
  return {rank,value,multi,golden,goldFactor,boss};
}
function strike(i){
  const now=performance.now();
  if(page||!g.running||pending||now<nextHit)return;
  const r=g.board[i]?.el.getBoundingClientRect();
  const point=pointer||(r&&{x:r.x+r.width/2,y:r.y+r.height/2});
  if(!point)return;
  const duration=cooldown();
  nextHit=now+duration;
  aimPoint=point;
  aimedToy=underHammer(point);
  positionHammer(point);
  grip.getAnimations().forEach(a=>a.cancel());
  const down=grip.animate([{transform:'rotate(29deg)'},{transform:'rotate(0deg)'}],
    {duration:duration*.36,easing:'ease-in',fill:'forwards'});
  pending=down;
  down.onfinish=()=>{
    if(pending!==down)return;
    pending=null;
    down.cancel();
    const rebound=grip.animate([{transform:'rotate(0deg)'},{transform:'rotate(0deg)',offset:.15},
      {transform:'rotate(32deg)',offset:.8},{transform:'rotate(29deg)'}],
      {duration:duration*.53,easing:'ease-out'});
    rebound.onfinish=()=>{if(!pending&&!pointer)hammer.hidden=reticle.hidden=true};
    // Een speeltje kan tijdens de neerwaartse zwaai uit de cirkel vluchten.
    const target=aimedToy||underHammer(aimPoint);
    aimedToy=aimPoint=null;
    if(!page&&g.running)impact(target);
  };
}
function positionHammer(point){
  reticle.hidden=false;reticle.style.left=point.x+'px';reticle.style.top=point.y+'px';
  hammer.hidden=false;hammer.style.left=point.x+'px';hammer.style.top=point.y+'px';
}
function impact(target){
  g.swings++;g.hits++;
  if(Math.random()*100>=stat("gratis"))g.energy--;
  if(!target){
    g.misses++;
    g.combo=0;
    beep([90],.06,'triangle');
    hud();
    if(g.energy<=0)endDay();
    return;
  }
  g.combo++;
  g.bestCombo=Math.max(g.bestCombo,g.combo);
  if(g.combo>=2)comboFlash(target.el);
  const weapon=hammerStats[g.tool];
  const critical=Math.random()*100<critChance(g.tool);
  if(critical){
    g.crits++;
    fx(target.el,'Kritiek ×'+weapon.mult,[{transform:'translateY(-125%)'},{transform:'translateY(-280%)',opacity:0}],540,'critical');
    beep([740,990],.06,'triangle');
  }
  const damage=(power()+(g.combo>=5?2*perk(14):0))*(critical?weapon.mult:1);

  const shock=Math.random()*100<stat('schok');
  const radius=size()*weapon.reach*(shock?1.85:1.16)*(1+stat('bereik')/100);
  const x=board.clientWidth-size(),y=board.clientHeight-size();
  const dist=b=>Math.hypot((b.x-target.x)*x,(b.y-target.y)*y);
  const count=Number(g.tool===8)+Number(!!perk(1)&&g.swings%6===0);
  const extra=g.board.filter(b=>b!==target).sort((a,b)=>dist(a)-dist(b)).slice(0,count);
  if(g.tool===8&&extra.length)lightning(target.el,extra[0].el);
  const targets=g.board.map(b=>[b,dist(b)]).filter(([b,d])=>d<radius||extra.includes(b));
  if(targets.length>1)impactDust(target.el,radius,shock);
  for(const [b,d] of targets){
    const scale=b===target||extra.includes(b)||shock?1:.75-.48*d/radius;
    damageBox(g.board.indexOf(b),damage*scale,target);
  }
  hud();
  if(g.energy<=0)endDay();
}
function damageBox(i,damage,source){
  const b=g.board[i],el=board.children[i];
  b.hp-=damage;
  if(b.boss){
    while(b.phaseIndex<2&&b.hp<=b.max*(2-b.phaseIndex)/3){
      b.phaseIndex++;
      b.pace+=.28;
      stock([b.phaseIndex===1?0:1]);
      spark(el,10);
    }
  }
  if(b.hp>0){
    startled(b,source);
    if(g.tool===7){b.frozen=1;el.classList.add('frozen')}
    beep([115+g.tool*30,75],.065,'triangle');
    el.firstChild.animate([{transform:'scale(1.13,.77) rotate(-8deg)'},{transform:'scale(.95,1.08) rotate(6deg)'},{transform:'none'}],170);
    const progress=1-b.hp/b.max;
    b.cracks.style.setProperty('--break',progress);
    for(const [j,line] of Array.from(b.cracks.children).entries()){
      line.style.strokeDashoffset=100*(1-Math.min(1,Math.max(0,progress*1.35-j*.055)));
    }
    spark(el,3);return;
  }
  g.lastBreak={x:b.x,y:b.y};
  g.broken++;
  if(!b.boss){g.products[b.id]++;g.destroyed[b.id]++}
  if((g.broken-g.startBroken)%10===0)g.energy=Math.min(capacity(),g.energy+stat('herstel'));
  const f=roll(b.id,b.golden,b.boss);
  shatter(el,f);g.board.splice(i,1);el.remove();layout();
  const unlock=thresholds.indexOf(g.broken);
  if(unlock>0)g.newToys.push(unlock);
  if(g.board.length===0)emptyUntil=performance.now()+180;
  if(f.boss){
    beep([262,392,523,659,784,1047,1318],.12);
  }else if(f.golden){
    beep([784,988,1175,1568,1976],.11);
  }else if(f.rank>=2||f.multi>1){
    beep([523,659,784,1047,1318,1568],.12,'triangle');
  }else{
    beep([330,494,660],.07,'triangle');
  }
}
const reticle=$('reticle');
function stop(){
  reticle.hidden=true;
  pointer=null;
  if(!pending)hammer.hidden=true;
}
function cancelSwing(){
  pending=aimedToy=aimPoint=null;
  grip.getAnimations().forEach(a=>a.cancel());
  stop();
}
function aim(e){
  if(page||!g.running||!e.isPrimary)return;
  pointer={x:e.clientX,y:e.clientY};
  if(pending){
    aimPoint=pointer;
    aimedToy=underHammer(pointer)||aimedToy;
  }
  positionHammer(pointer);
  advance(performance.now());
}
board.onpointermove=aim;
board.onpointerdown=e=>{
  if(!e.isPrimary)return;
  if(e.pointerType!=='mouse'){board.setPointerCapture(e.pointerId)}
  aim(e);
};
board.onpointerup=e=>{if(e.pointerType!=='mouse')stop()};
board.onpointerleave=board.onpointercancel=window.onblur=stop;
