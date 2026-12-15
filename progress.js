'use strict';
const perks=[
  ['Dubbele bodem','b1','Elk 8e speeltje per dag geeft dubbel geld.'],
  ['Krakboem','h8','Elke 6e slag raakt ook de dichtstbijzijnde buur.'],
  ['Gouden vingers','i0','Alle speeltjes geven 12% meer geld.'],
  ['Rommelkoning','i12','Elk 10e speeltje geeft €25 extra.'],
  ['Veilingmeester','a4','Grote geldprijzen zijn 30% hoger.'],
  ['Snelle pols','h1','Je hamer slaat 12% sneller.'],
  ['Extra gewicht','h4','Elke klap doet 1 extra schade.'],
  ['Koopjesjager','a15','Je krijgt 10% korting op hamers.'],
  ['Frisse start','i5','Je begint elke dag met 8 extra stamina.'],
  ['Lange adem','i7','Je combobonus kan nu oplopen tot 60%.'],
  ['Goudkoorts','toy0','De kans op gouden speelgoed stijgt van 5% naar 10%.'],
  ['In de flow','h6','Je combo groeit met 10% per rake vervolgslag.'],
  ['Kroonjuwelen','toy7','Gouden speeltjes betalen vijf keer de prijs in plaats van drie.'],
  ['Goudmijn','i3','Elk gesloopt gouden speeltje geeft 2 stamina terug.'],
  ['Donderslag','h7','Vanaf 5 rake slagen op rij doe je 2 extra schade per klap.']
];
const rarityNames=['Gewoon','Zeldzaam','Episch','Legendarisch'];
const perkTier=[2,1,0,0,1,0,1,0,2,1,1,2,3,3,2];
const perk=i=>g.perks[i]||0;
const bills=[
  ['Kraam & Co','Luifelhuur','h1','5% sneller slaan'],
  ['De Bonte Bakfiets','Bezorgkosten','a15','€15 terug'],
  ['Marktmeester','Opruimkosten','i0','5% meer geld per speeltje'],
  ['Tik & Zoon','Hameronderhoud','h0','1 extra slagkracht'],
  ['Radio Rommel','Reclamespotje','a4','5% meer geld per speeltje']
];
function newBill(day){
  // Afval, transport en slijtage volgen de werkelijke activiteit van de kraam.
  const sold=g.broken-g.startBroken;
  const loads=Math.max(1,Math.ceil(sold/12));
  const priceList=[
    [g.market.base+10,'Luifel voor '+g.market.place],
    [20+loads*6,loads+(loads===1?' rit':' ritten')+' × €6 + €20 voorrijkosten'],
    [15+sold,'€15 opruimen + €1 per gesloopt speeltje ('+sold+')'],
    [18+Math.ceil(g.hits/5)*2,'€18 onderhoud + €2 per begonnen reeks van 5 klappen ('+g.hits+')'],
    [g.market.base,'Advertentie op '+g.market.place]
  ];
  const options=priceList.map((_,i)=>i).filter(i=>i!==g.lastInvoice);
  const type=options[Math.floor(Math.random()*options.length)];
  g.lastInvoice=type;
  const [price,detail]=priceList[type];
  const amount=Math.round(price*(1-stat('bon')/100));
  return {id:day,type,amount,due:day+3,detail:detail+(stat('bon')?' · '+stat('bon')+'% korting':'')};
}
const dueNow=()=>g.bills.reduce((sum,b)=>sum+(b.due<=g.day?b.amount:0),0);
const required=()=>rent()+dueNow();
function paymentTime(due=Math.min(...g.bills.map(b=>b.due))){
  if(!Number.isFinite(due))return 'Alleen huur';
  const days=due-g.day;
  if(days<=0)return 'Vandaag betalen';
  return 'Nog '+days+(days===1?' dag':' dagen')+' om te betalen';
}
function afterInvoice(){
  if(g.pendingPerks){
    g.notice=g.report.paidNames+' automatisch betaald · '+euro(g.report.due);
    offerPerks();menu('perks');
  }else menu('won');
}
function payBill(id){
  const b=g.bills.find(b=>b.id===id);
  if(!b||g.money<b.amount||g.running)return;
  if(page==='due'){
    g.fromInvoice=true;
    g.report.stake=Math.min(g.report.stake,g.money-b.amount);
  }
  g.money-=b.amount;
  g.bills=g.bills.filter(other=>other!==b);
  g.settled++;
  const early=g.day<b.due;
  if(early){
    if(b.type===0)g.speed+=.05;
    if(b.type===1)g.money+=15;
    if(b.type===2||b.type===4)g.markup+=.05;
    if(b.type===3)g.strength++;
  }
  g.notice=bills[b.type][1]+' betaald · '+euro(b.amount)+'<br>'+(early?'Bonus · '+bills[b.type][3]:'');
  beep([659,784,1047]);update();offerPerks();menu('perks');
}
function offerPerks(){
  const pool=perks.map((_,i)=>i).filter(i=>!perk(i)||[2,3,4,5,6,7].includes(i));
  const weight=i=>[12,7,3,1][perkTier[i]];
  g.offer=[];
  while(g.offer.length<3){
    let draw=Math.random()*pool.reduce((sum,i)=>sum+weight(i),0);
    const index=pool.findIndex(i=>(draw-=weight(i))<0);
    g.offer.push(pool.splice(index,1)[0]);
  }
}
function perkScreen(){
  return '<p>'+g.notice+'<br>Geldig tot je opnieuw begint. Kies één kaart.</p><div class="cards">'+g.offer.map(i=>{
    const [name,img,desc]=perks[i];
    return `<button data-tier="${perkTier[i]}" data-cmd="perk${i}">${icon(img)}<strong><small>${rarityNames[perkTier[i]]}</small>${name}</strong><span>${desc}</span><b>${perk(i)?'Niveau '+(perk(i)+1):'Kiezen'}</b></button>`;
  }).join('')+'</div>';
}
function choosePerk(i){
  if(page!=='perks'||!g.offer.includes(i))return;
  g.perks[i]=perk(i)+1;
  g.offer=[];
  if(g.fromInvoice){
    g.fromInvoice=false;
    update();return afterInvoice();
  }
  if(g.pendingPerks){
    g.pendingPerks--;
    if(g.pendingPerks){offerPerks();return menu('perks')}
    update();return menu('won');
  }
  g.notice+=' '+perks[i][0]+' actief!';
  beep([440,660,880,1320]);update();menu('bills');
}
function receipt(b){
  const [issuer,name,img,bonus]=bills[b.type];
  const early=b.due>g.day;
  const after=g.money-b.amount+(early&&b.type===1?15:0);
  const canPay=g.money>=b.amount;
  const rest=after-rent();
  const hint=!canPay?'Je mist '+euro(b.amount-g.money)+' om nu te betalen.':
    rest<0?'Na betaling nog '+euro(-rest)+' verdienen voor de huur.':
    'Na betaling en huur blijft '+euro(rest)+' over.';
  return `<article class="ticket ${early?'later':'today'}">
    <div class="paper">
      <div class="billmeta"><span>FACTUUR #${String(b.id).padStart(3,'0')}</span><strong>${paymentTime(b.due)}</strong></div>
      <div class="lineitem">${icon(img)}<div><b>${name}</b><small>${issuer}</small></div><strong>${euro(b.amount)}</strong></div>
      <div class="billdetail">${b.detail}</div>
      <div class="tear"></div>
      <div class="gift">${icon('i2')}<div><b>${early?'Nu betalen':'Bij betaling'} · Kies 1 perk</b><small>${early?'Extra bonus · '+bonus:'Je kiest uit drie kaarten.'}</small></div></div>
      <div class="payrow"><button data-cmd="pay${b.id}" ${canPay?'':'disabled'}>Betaal nu · ${euro(b.amount)}</button>
      <small class="${rest<0?'deficit':''}">${hint}</small></div>
    </div>
    <div class="collectionDate">Automatische betaling aan het einde van ${early?'dag '+b.due+' zonder extra bonus.':'vandaag.'}</div>
  </article>`;
}
function billScreen(){
  const b=g.bills[0];
  const diff=g.money-required();
  const active=perks.flatMap(([name],i)=>perk(i)?[name+(perk(i)>1?' ×'+perk(i):'')]:[]);
  return `<div class="wallet"><span>Dag ${g.day}</span><span>${icon('i0')} Saldo ${euro(g.money)}</span></div>
    ${b?receipt(b):'<div class="paidnote">'+icon('i3')+'<b>Geen openstaande factuur</b><small>'+(g.notice||'Na deze marktdag krijg je een nieuwe factuur.')+'</small></div>'}
    <section class="daily">
      <div>Kraamhuur <b>${euro(rent())}</b></div>
      <small>${rentDetails()}</small>
      ${dueNow()?'<div>'+bills[b.type][1]+'<b>'+euro(b.amount)+'</b></div>':''}
      <div class="sum">Vandaag verplicht <b>${euro(required())}</b></div>
      <small class="${diff<0?'short':'reward'}">${diff<0?'Verdien nog '+euro(-diff)+' om vandaag rond te komen.':b&&b.due>g.day?'Als je wacht, houd je '+euro(diff)+' over na de huur.':'Je hebt genoeg voor vandaag.'}</small>
    </section>
    <button class="leave" data-cmd="${page==='due'?'defer':'close'}">${page==='due'?'Wacht tot de dagafsluiting':'Terug naar de kraam'}</button>
    ${active.length?'<details><summary>Actieve perks</summary>'+active.join(' · ')+'</details>':''}`;
}
function report(){
  const s=g.report;
  const next=thresholds.findIndex(n=>n>g.broken);
  const items=s.products.map((n,i)=>n?'<span>'+icon(types[i][1])+' ×'+n+'</span>':'').join('');
  const unlocked=types.filter((t,i)=>thresholds[i]>g.startBroken&&thresholds[i]<=g.broken);

  return `<div class="summary">
    <section class="books">
      <div>Opbrengst <b>+${euro(s.revenue-s.bonus)}</b></div>
      <div>Raak <b>${s.hits-s.misses} / ${s.hits}</b></div>
      ${s.bonus?'<div>Perfect! +20% <b class="profit">+'+euro(s.bonus)+'</b></div>':''}
      <div>Kraamhuur <b>−${euro(s.rent)}</b></div>
      ${s.due?'<div>'+s.paidNames+' <b>−'+euro(s.due)+'</b></div>':''}
      <div>Dagwinst <b class="profit">${euro(s.revenue-s.rent-s.due)}</b></div>
      <div>Saldo <b>${euro(g.money)}</b></div>
      <small>Beste combo · ${s.bestCombo} raak<br>Kritiek ×${s.crits} · Goud ×${s.golden} · Grote prijzen ×${s.rare}${s.bonus?'':'<br>Volle dag zonder missers = +20%'}</small>
    </section>
    <section><div>Gesloopt <b>${s.broken}</b></div><aside>${items||(!s.bossPrize?'Geen producten':'')}</aside>
      ${s.day%5===0?'<p class="bossResult">Koning Kortsluiting '+(s.bossPrize?'verslagen · '+euro(s.bossPrize):'ontsnapt')+'</p>':''}</section>
    <section class="next">${next<0?'Alles vrijgespeeld!':icon(types[next][1])+'<span>Volgend speeltje<br><b>'+types[next][0]+'</b><progress value="'+g.broken+'" max="'+thresholds[next]+'"></progress>'+g.broken+' / '+thresholds[next]+'</span>'}</section>
  </div>
  <div class="news">${unlocked.length?'Nieuw op tafel · '+unlocked.map(t=>t[0]).join(' · '):'Dag '+s.day+' afgerond'}${s.result?' · '+s.result:''}</div>
  <div class="newInvoice">${g.bills.length?(s.bill.id===s.day?"Nieuwe factuur":"Openstaande factuur")+" · "+bills[s.bill.type][1]+" · "+euro(s.bill.amount)+" · uiterlijk dag "+s.bill.due:"Factuur betaald"}</div>
  <div class="reportactions">
    <button data-cmd="upgrade">Skill tree</button>
    <button class="invoice" data-cmd="invoices">Rekeningen<small>${paymentTime()}</small></button>
    <button data-cmd="close">Verder</button>
    <button data-cmd="gamble" ${s.stake?'':'disabled'}>Dubbel of niets<small>${s.stake?'Inzet '+euro(s.stake):s.result||'Geen winst'}</small></button>
  </div>`;
}
function coinGame(){
  const stake=g.report.stake;
  return `<div class="wager">Inzet <strong>${euro(stake)}</strong></div>
    <div id="mint">
      <button data-cmd="risk" aria-label="Sla op de munt voor ${euro(stake)}">
        <span class="spinner" aria-hidden="true">
          ${Array.from({length:9},(_,i)=>'<i style="transform:translateZ('+(i-4)+'px)"></i>').join('')}
          <span class="side heads"><b>2×</b></span>
          <span class="side tails"><b>0×</b></span>
        </span>
        ${icon('h'+g.tool)}
      </button>
    </div>
    <div id="coinResult" aria-live="polite">Tik op de munt!<small>50% kans op ${euro(stake*2)} · 50% kans op €0</small></div>
    <button class="action" data-cmd="back">Houd mijn inzet</button>`;
}
async function risk(){
  const s=g.report;
  if(page!=='gamble'||!s.stake)return;
  const stake=s.stake;
  s.stake=0;
  const mint=$('mint'),back=dialog.querySelector('[data-cmd="back"]');
  mint.querySelector('button').disabled=back.disabled=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const win=Math.random()<.5;
  $('coinResult').textContent='Daar gaat ie…';
  const mallet=mint.querySelector('img');
  await mallet.animate([{transform:'rotate(0)'},{transform:'rotate(30deg)',offset:.35},
    {transform:'translate(-44%,36%) rotate(-22deg)'}],{duration:reduced?1:245,easing:'ease-in',fill:'forwards'}).finished;
  mallet.hidden=true;
  beep([140,880,1320],.065,'triangle');
  mint.classList.add('rollingCoin');
  const angle=(reduced?0:1800)+(win?0:180);
  const spin=mint.querySelector('.spinner');
  await spin.animate([
    {transform:'translateY(0) rotateY(0)'},
    {transform:'translateY(-21%) rotateY('+angle*.65+'deg)',offset:.42},
    {transform:'translateY(3%) rotateY('+(angle-16)+'deg)',offset:.86},
    {transform:'translateY(-2%) rotateY('+(angle+6)+'deg)',offset:.94},
    {transform:'translateY(0) rotateY('+angle+'deg)'}
  ],{duration:reduced?1:1760,easing:'ease-out',fill:'forwards'}).finished;
  g.money+=win?stake:-stake;
  s.result=(win?'Gewonnen +':'Verloren −')+euro(stake);
  update();
  mint.className=win?'paidOut':'busted';
  $('coinResult').innerHTML=(win?'Dubbel! '+euro(stake*2):'Inzet kwijt! −'+euro(stake))+'<small>Saldo '+euro(g.money)+'</small>';
  beep(win?[523,659,784,1047,1568]:[330,247,165],.12,'triangle');
  back.textContent='Terug naar overzicht';
  back.disabled=false;
  back.focus({preventScroll:true});
}
function endDay(){
  if(!g.running)return;
  cancelSwing();g.running=false;

  const perfect=g.energy<=0 && g.hits>0 && g.misses===0;
  const bonus=perfect?Math.round((g.total-g.startTotal)*.2):0;
  g.money+=bonus;
  g.total+=bonus;
  g.lastBonus=bonus;
  const paid=g.money>=required();
  if(paid){
    const bill=g.bills.find(b=>b.due>g.day)??newBill(g.day);
    const revenue=g.total-g.startTotal;
    g.report={day:g.day,broken:g.broken-g.startBroken,revenue,rent:rent(),due:dueNow(),bill,
      hits:g.hits,misses:g.misses,bonus,rare:g.rare,bestCombo:g.bestCombo,golden:g.golden,crits:g.crits,bossPrize:g.bossPrize,
      products:g.products,stake:Math.max(0,revenue-required())};
    g.money-=required();
    const paidBills=g.bills.filter(b=>b.due<=g.day);
    g.report.paidNames=paidBills.map(b=>bills[b.type][1]).join(', ');
    g.pendingPerks=paidBills.length;
    g.settled+=g.pendingPerks;
    g.bills=g.bills.filter(b=>b.due>g.day);
    g.bills=[bill];g.day++;g.market=marketDay(g.broken);

    beep([440,554,659,880],.15);
  }else beep([392,330,262,196],.18);
  record=Math.max(record,g.day);save('record',record);
  prepare();g.notice='';
  if(!paid)return menu('lost');
  if(dueNow())return menu('due');
  afterInvoice();
}
