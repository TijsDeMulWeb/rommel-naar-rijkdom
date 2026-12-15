'use strict';
function fx(el,content,frames,ms,cls=''){
  if(document.getElementsByClassName('fx').length>90&&!cls.startsWith('drop'))return;
  const r=el.getBoundingClientRect(),p=document.createElement('span');
  p.className='fx '+cls;p.innerHTML=content;
  p.style.cssText='left:'+(r.x+r.width/2)+'px;top:'+(r.y+r.height/2)+'px;--s:'+Math.min(r.width,r.height)+'px';
  document.body.append(p);
  p.animate(frames,{duration:ms,fill:'both'}).onfinish=()=>p.remove();
}
function spark(el,n){
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n;
    fx(el,'✦',[{transform:'scale(.4)'},{transform:'translate('+Math.sin(a)*67+'px,'+Math.cos(a)*62+'px)',opacity:0}],340);
  }
}
function coins(el,n){

  for(let j=0;j<n;j++){
    const dx=Math.random()*180-90;
    fx(el,icon('i0'),[{transform:'scale(.5)'},{transform:'translate('+dx+'px,-'+(45+Math.random()*90)+'px) rotate(165deg)',offset:.37},
      {transform:'translate('+dx*1.35+'px,60px) rotate(360deg) scale(.5)',opacity:0}],550+Math.random()*340,'coin');
  }
}
function comboFlash(el){
  const dir=el.getBoundingClientRect().left<innerWidth/2?1:-1;
  fx(el,g.combo+' raak · +'+comboBonus()+'%',[
    {transform:'translateX('+dir*45+'%) scale(.7)'},
    {transform:'translate('+dir*65+'%,50%)',offset:.3},
    {transform:'translate('+dir*65+'%,95%)',opacity:0}
  ],Math.min(610,cooldown()),'combo');
}
function lightning(from,to){
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
  const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
  const line='<i style="width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)"></i>';
  fx(from,line,[{opacity:1},{opacity:.4},{opacity:1},{opacity:0}],300,'bolt');
}
function shatter(el,f){
  const img=el.firstChild;
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);
    const part=document.createElement('span');
    const point=t=>(50+80*Math.cos(t))+'% '+(50+80*Math.sin(t))+'%';
    part.style.clipPath='polygon(50% 50%,'+point(a-.53)+','+point(a+.53)+')';
    const shard=img.cloneNode();
    if(el.classList.contains('rightward'))shard.style.scale='-1 1';
    part.append(shard);part.className='shard';
    fx(el,part.outerHTML,[{transform:'scale(1)'},{transform:'translate('+dx*75+'px,'+(dy*70-35)+'px) rotate('+dx*58+'deg)',offset:.55},
      {transform:'translate('+dx*110+'px,'+(dy*92+55)+'px) rotate('+dx*160+'deg)',opacity:0}],440,'piece');
  }
  const rare=f.boss||f.golden||f.rank>=2||f.multi>1;
  coins(el,rare?15:4);spark(el,rare?14:5);
  fx(el,(f.golden?'<small>Goud ×'+f.goldFactor+'</small>':'')+'<b>+'+euro(f.value)+'</b>',[{transform:'scale(.35)'},{transform:'scale(1.15)',offset:.2},
    {transform:'translateY(-100%)',offset:.72},{transform:'translateY(-190%) scale(.6)',opacity:0}],rare?1480:870,'drop '+(rare?'rare':''));
}
function addCracks(b){
  const paths=[
    'M49 49 L41 41 43 34 31 25 33 19 24 8 25 0',
    'M49 49 L60 53 68 46 80 50 83 41 99 37',
    'M49 49 L44 58 51 65 38 76 41 85 34 99',
    'M49 49 L37 51 32 59 20 57 16 66 0 69',
    'M49 49 L54 35 65 29 64 18 76 12 77 0',
    'M51 65 L66 66 72 77 88 81 95 94',
    'M31 25 L21 32 13 27 0 33',
    'M68 46 L72 34 81 32 88 17',
    'M38 76 L30 74 22 85 10 84'
  ];
  const layer=document.createElement('span');
  layer.className='fracture';
  layer.style.clipPath=['inset(16% 12% round 14%)','inset(16% 9% round 24%)','ellipse(46% 40% at 50% 50%)','ellipse(30% 43% at 50% 48%)','inset(13% 8% round 18%)','inset(24% 20% round 10%)','inset(10% round 10%)','inset(12% round 15%)'][b.id];
  layer.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="transform:rotate('+Math.floor(Math.random()*4)*90+'deg)">'+
    paths.map(d=>'<path pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" d="'+d+'"/>').join('')+'</svg>';
  b.el.append(layer);b.cracks=layer.firstChild;
}
function impactDust(el,radius,shock){
  const n=shock?16:8;
  for(let i=0;i<n;i++){
    const angle=i*2*Math.PI/n;
    const dx=Math.cos(angle)*radius,dy=Math.sin(angle)*radius;
    fx(el,'',[{transform:'translate('+dx*.35+'px,'+dy*.35+'px) rotate('+angle+'rad)'},
      {transform:'translate('+dx+'px,'+dy+'px) rotate('+angle+'rad) scale(.4)',opacity:0}],240,shock?'dust shock':'dust');
  }
}
