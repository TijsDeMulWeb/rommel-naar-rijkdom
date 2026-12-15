'use strict';
// Snelheden in voorwerpbreedtes per seconde, zodat een telefoon hetzelfde speelt.
const gaits=[
  ['Rolt',.58],['Sprint weg',1.22],['Springt',.9],['Blijft staan',0],
  ['Rolt',.52],['Springt',1.03],['Stampt',.35],['Sprint weg',1.32]
];
function wake(b){
  b.pace=b.golden?Math.max(1.25,gaits[b.id][1]*1.45):gaits[b.id][1];
  if(b.boss)b.pace=.48;
  b.vx=b.vy=b.wait=b.flee=0;
  b.walk=b.boss||b.golden||Math.random()<.48;
  b.phase=Math.random()*1.7+.25;
  b.heading=Math.random()*Math.PI*2;
  if(!b.pace)return;
  b.el.classList.add(['rolling','marching','hopping','still','rolling','hopping','marching','marching'][b.id]);
  b.el.classList.toggle('rightward',Math.cos(b.heading)>0);
  b.el.style.setProperty('--step',Math.round(340/b.pace)+'ms');
}
function startled(b,source){
  if(!b.pace||b.flee>0)return;
  const dx=b.x-source.x,dy=b.y-source.y;
  b.heading=dx||dy?Math.atan2(dy,dx):Math.random()*Math.PI*2;
  b.wait=.14;
  b.flee=b.id===1||b.id===7?.49:.27;
  b.phase=b.flee+.65;
  b.walk=false;
}
function roam(b,dt,d,w,h){
  if(b.frozen>0){
    b.frozen-=dt;
    b.el.classList.remove('walking');
    if(b.frozen<=0)b.el.classList.remove('frozen');
    return;
  }
  if(!b.pace)return;
  b.wait=Math.max(0,b.wait-dt);
  if(!b.wait){
    b.phase-=dt;
    b.flee=Math.max(0,b.flee-dt);
    if(b.phase<=0){
      b.walk=b.boss||b.golden||!b.walk;
      b.phase=b.walk?.65+Math.random()*1.25:.55+Math.random()*1.85;
      b.heading=Math.random()*Math.PI*2;
    }
  }
  const pace=b.wait?0:b.pace*(b.flee?2.45:b.walk?1:0);
  const ease=1-Math.exp(-dt*13);
  b.vx+=(Math.cos(b.heading)*pace-b.vx)*ease;
  b.vy+=(Math.sin(b.heading)*pace-b.vy)*ease;
  if(Math.abs(b.vx)>.12)b.el.classList.toggle('rightward',b.vx>0);
  b.x+=b.vx*d*dt/w;b.y+=b.vy*d*dt/h;
  const mx=b.boss?Math.min(.4,.4*d/w):0,my=b.boss?Math.min(.4,.5*d/h):0;
  if(b.x<=mx&&b.vx<0||b.x>=1-mx&&b.vx>0){b.heading=Math.PI-b.heading;b.vx*=-.6}
  if(b.y<=my&&b.vy<0||b.y>=1-my&&b.vy>0){b.heading=-b.heading;b.vy*=-.6}
  b.x=Math.min(1-mx,Math.max(mx,b.x));b.y=Math.min(1-my,Math.max(my,b.y));
  b.el.classList.toggle('walking',pace>0);
  b.el.classList.toggle('dashing',b.flee>0);
}
function positionAll(d,w,h){
  for(const b of g.board){
    const x=(b.x*w).toFixed(1),y=(b.y*h).toFixed(1);
    const pos='translate3d('+x+'px,'+y+'px,0)';
    if(pos!==b.position){b.el.style.transform=pos;b.position=pos}
  }
}
function separate(d,w,h){
  for(let i=0;i<g.board.length;i++){
    const b=g.board[i];
    for(let j=0;j<i;j++){
      const a=g.board[j],dx=(a.x-b.x)*w,dy=(a.y-b.y)*h;
      const gap=d*(a.boss||b.boss?1.18:.82);
      const squared=dx*dx+dy*dy;
      if(squared>=gap*gap||!squared)continue;
      const distance=Math.sqrt(squared);
      const push=(gap-distance)/distance*.5;
      const clamp=x=>Math.min(1,Math.max(0,x));
      a.x=clamp(a.x+dx*push/w);a.y=clamp(a.y+dy*push/h);
      b.x=clamp(b.x-dx*push/w);b.y=clamp(b.y-dy*push/h);
    }
  }
}
let previousFrame=0;
function moveTable(now){
  const dt=Math.min(.04,(now-previousFrame)/1000);
  previousFrame=now;
  if(g?.running&&!page){
    const d=size(),w=Math.max(1,board.clientWidth-d),h=Math.max(1,board.clientHeight-d);
    for(const b of g.board)roam(b,dt,d,w,h);
    separate(d,w,h);positionAll(d,w,h);
  }
  requestAnimationFrame(moveTable);
}
requestAnimationFrame(moveTable);
