'use strict';
const branches=['Slagkracht','Conditie','Handel','Geluk'];
// Elke rij bevat de naam, afbeelding, het effect en de sterkte.
const skills=[
 ['Stevige greep','h0','kracht',1],['Vliegensvlug','h1','snelheid',12],['Harde tik','h2','kritiek',8],
 ['Lenige pols','h3','snelheid',12],['Doorslag','h4','kracht',1],['Voltreffer','h5','kritiek',10],['Natrilling','h8','schok',6],
 ['Snelvuur','h1','snelheid',20],['Slagritme','a1','gratis',5],['Sloopploeg','h4','kracht',2],['IJzersterk','h7','kracht',3],
 ['Verpletteren','h5','kritiek',15],['Donderslag','h8','schok',9],['Kettingreactie','i15','schok',12],['Aardbeving','h8','bereik',40],
 ['Opwarmen','i5','stamina',10],['Koffiepauze','a5','stamina',10],['Ademruimte','i6','gratis',4],
 ['Warming-up','i7','stamina',15],['Krachtvoer','a2','herstel',1],['Soepele vingers','h3','gratis',5],['Doorbijten','h6','eindsprint',1],
 ['Marathon','a8','stamina',20],['Dubbele espresso','i5','stamina',25],['Tweede adem','i15','herstel',2],['Thermoskan','a5','stamina',20],
 ['Zuinig slaan','h2','gratis',7],['Losse pols','h1','snelheid',20],['Laatste loodjes','h7','eindsprint',3],['Onvermoeibaar','i12','stamina',35],
 ['Goede praatjes','i3','verkoop',8],['Vaste klanten','a9','fooi',1],['Afdingen','i0','huur',4],
 ['Drukte op de markt','i3','verkoop',10],['Wisselgeld','a12','fooi',2],['Groothandel','b0','korting',8],['Boekhouder','a7','bon',5],
 ['Topverkoper','i12','verkoop',15],['Antiekkenner','a4','antiek',25],['Kassa!','i0','fooi',4],['Verzamelaars','a6','antiek',30],
 ['Vriendenprijs','h5','korting',12],['Vaste stek','i3','huur',8],['Vroegboeker','a8','bon',10],['Marktbaas','i12','huur',10],
 ['Geluksvogel','i10','zeldzaam',2],['Speurneus','i9','zeldzaam',3],['Dubbel geluk','a11','dubbel',4],
 ['Schatzoeker','b3','goud',1],['Goed oog','a8','zeldzaam',4],['Tweeling','i6','dubbel',5],['Geluksnummer','a13','jackpot',2],
 ['Gouden greep','a14','goud',2],['Kroonjuwelen','i12','goud',2],['Zeldzame oogst','a13','zeldzaam',5],['Kennersbod','a11','antiek',40],
 ['Twee voor één','a3','dubbel',8],['Goudkoorts','i10','goud',2],['Hoofdprijs','b3','jackpot',3],['Klavertje vier','i15','jackpot',4]
];
const effects={
 kracht:'extra kracht per slag',snelheid:'% sneller slaan',kritiek:'% kans op een kritieke slag',schok:'% kans op een schokgolf die buren raakt',
 bereik:'% groter bereik van nevenschade',stamina:'extra stamina per ronde',gratis:'% kans dat een slag geen stamina kost',
 herstel:'stamina terug per 10 gesloopte spullen',eindsprint:'extra kracht bij de laatste 20 stamina',
 verkoop:'% meer geld per speeltje',fooi:'euro extra per speeltje',huur:'% minder huur',korting:'% korting op hamers',bon:'% korting op nieuwe rekeningen',
 antiek:'% meer voor grote geldprijzen',zeldzaam:'procentpunt meer kans op een grote geldprijs',goud:'procentpunt meer kans op de hoofdprijs',
 dubbel:'% kans op dubbel geld',jackpot:'% kans op driedubbel geld'
};
const has=i=>g.skills.includes(i);
const stat=key=>g.stats[key]||0;
const depth=i=>Math.floor(Math.log2(i%15+1));
const parent=i=>i%15===0?-1:i-i%15+Math.floor((i%15-1)/2);
const unlocked=i=>parent(i)<0||has(parent(i));
const fee=i=>[35,95,260,650][depth(i)];
let selected=0;
function learn(i){
  if(g.running||has(i)||!unlocked(i)||g.money<fee(i))return;
  const [,,key,value]=skills[i];
  g.money-=fee(i);g.skills.push(i);g.stats[key]=stat(key)+value;
  beep([523,659,784,1047]);update();
}
function tree(){
  const points=skills.map((_,i)=>{
    const branch=Math.floor(i/15),level=depth(i),j=i%15+1-2**level;
    return [(branch%2)*8+(j+.5)*8/2**level,branch<2?3.5-level:5.5+level];
  });
  let lines='',nodes='',labels='';
  branches.forEach((name,i)=>{labels+='<span style="left:'+(i%2?75:25)+'%">'+(i<2?'↑ ':'↓ ')+name+'</span>'});
  skills.forEach(([name,img],i)=>{
    const [x,y]=points[i],p=parent(i);
    if(p>=0){
      const [px,py]=points[p];
      lines+='<path class="'+(has(p)?'lit':'')+'" d="M'+px+' '+py+' L'+x+' '+y+'"/>';
    }
    nodes+='<button data-cmd="pick'+i+'" title="'+name+'" aria-label="'+name+'" style="left:'+x/16*100+'%;top:'+y/9*100+'%" class="talent t'+Math.floor(i/15)+(has(i)?' learned':unlocked(i)?' open':'')+(selected===i?' selected':'')+'">'+icon(img)+(has(i)?'<b>✓</b>':'')+'</button>';
  });
  const [name,,key,value]=skills[selected];
  const button=has(selected)?'Geleerd':!unlocked(selected)?'Eerst '+skills[parent(selected)][0]:g.money<fee(selected)?euro(fee(selected)-g.money)+' tekort':action('Koop '+euro(fee(selected)),'learn');
  return `<div class="treebar"><span>${g.skills.length} / 60 geleerd</span><strong>${euro(g.money)}</strong></div>
    <div class="branchTabs">${branches.map((name,i)=>'<button class="'+(Math.floor(selected/15)===i?'current':'')+'" data-cmd="branch'+i+'">'+name+'</button>').join('')}</div>
    <div class="pan"><div class="map"><svg viewBox="0 0 16 9" preserveAspectRatio="none">${lines}</svg>${labels+nodes}</div></div>
    <div class="skillinfo"><div><strong>${name} · ${euro(fee(selected))}</strong><br>+${value} ${effects[key]}</div><div>${button}</div></div>`;
}
