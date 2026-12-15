'use strict';
let cabinetTab='table';
function cabinet(){
  const table=cabinetTab==='table';
  const collected=table?thresholds.filter(limit=>g.broken>=limit).length:types.filter((_,i)=>records[i]).length;
  const entries=types;
  const tabs=['Op tafel','Records'].map((name,i)=>
    '<button data-cmd="tab'+i+'" aria-pressed="'+(table===(i===0))+'">'+name+'</button>').join('');
  const slots=entries.map((entry,i)=>{
    const [name,img]=entry;
    const count=table?g.destroyed[i]:records[i]?.count||0;
    const locked=table?g.broken<thresholds[i]:!count;
    const level=Math.floor(Math.sqrt(count))+1;
    const minimum=(level-1)**2,goal=level**2;
    const progress=locked?g.broken/thresholds[i]:(count-minimum)/(goal-minimum);
    const label=table?name:locked?'???':name;
    const hint=table?(locked?'Nog '+(thresholds[i]-g.broken)+' te slopen':gaits[i][0]+' · '+count+'× kapot'):
      locked?'Nog niet gesloopt':count+'× · Beste '+euro(records[i].best);
    const status=locked?(table?g.broken+' / '+thresholds[i]:'Onbekend'):'Niveau '+level;
    return `<div class="exhibit ${locked?'unseen':''}">
      <small>${status}</small>
      <span class="rankline"><i style="width:${locked&&!table?0:progress*100}%"></i></span>
      ${icon(img)}
      <b>${label}</b>
      <span class="hint">${hint}</span>
    </div>`;
  }).join('');
  return `<div class="cabtabs">${tabs}</div>
    <div class="cabintro"><b>${collected} / ${entries.length}</b> · ${table?'Opwindspeelgoed · '+g.broken+' gesloopt in dit spel':'Persoonlijke records · Blijven bewaard'}</div>
    <div class="cabinet cases">${slots}</div>
    <small class="cabnote">Koning Kortsluiting · Elke vijfde dag${records.boss?' · '+records.boss.count+'× verslagen · Beste '+euro(records.boss.best):''}</small>`;
}
function hammerCabinet(){
  const rack=tools.map(([name,power,,day],i)=>{
    const owned=g.owned.includes(i),equipped=g.tool===i,locked=day>g.day;
    const price=toolPrice(i);
    const stats=hammerStats[i];
    const reach=Math.round(stats.reach*(100+stat('bereik')));
    const label=equipped?'In gebruik':owned?'Uitrusten':locked?'Vanaf dag '+day:'Koop '+euro(price);
    return `<button data-cmd="tool${i}" class="exhibit ${locked?'unseen':''} ${equipped?'chosen':''}"
      ${equipped||locked||(!owned&&price>g.money)?'disabled':''}>
      <small>${stats.trait}</small>${icon('h'+i)}<b>${name}</b>
      <span class="specs">Kracht ${power} · ${(cooldown(i)/1000).toFixed(2).replace('.',',')} s<br>Bereik ${reach}%<br>Kritiek ${critChance(i)}% · ×${stats.mult}</span>
      <span class="hint">${label}</span>
    </button>`;
  }).join('');
  return '<div class="cabintro">Basiskracht · Tijd per slag · Bereik van nevenschade · Kans op kritieke schade</div><div class="cabinet hammers">'+rack+'</div>';
}
