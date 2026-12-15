'use strict';
function menu(which){
  const same=page===which;
  const pan=same?document.querySelector('.pan'):null;
  const pos=pan?[pan.scrollLeft,pan.scrollTop]:null;
  cancelSwing();page=which;
  const fixed=['lost','won','perks','gamble','due'].includes(page);
  let title='',body='';
  const balance='<p>Saldo '+euro(g.money)+' · Vandaag '+euro(required())+'</p>';
  if(page==='tools'){
    title='Hamerkast';
    body=balance+hammerCabinet();
  }
  if(page==='collection'){
    title='Collectie';
    body=cabinet();
  }
  if(page==='skills'){title='Skill tree';body=tree()}
  if(page==='pause'){
    title=g.running?'Even pauze':'Mijn kraam';
    body='<p>Sla de opwindfiguren open voor munten. Beweeg je muis of veeg om ze open te tikken. Elke slag kost stamina, ook als je mist. Blijf raak slaan voor een combobonus. Een misser breekt de reeks. Gouden speeltjes zijn extra snel en betalen ×'+(3+2*perk(12))+'. Gebruik al je stamina zonder te missen voor 20% extra opbrengst.</p><p>Kracht '+power()+' · '+g.broken+' gesloopt<br>Record · dag '+Math.max(1,record)+'</p>'+action('Geluid '+(sound?'aan':'uit'),'sound')+action(g.running?'Verder spelen':'Terug','close')+
      (g.running?action('Dag nu afsluiten','end'):'');
  }
  if(page==='won'){title='Handen moe!';body=report()}
  if(page==='gamble'){title='Dubbel of niets';body=coinGame()}
  if(page==='perks'){title='Kies je perk';body=perkScreen()}
  if(page==='due'){title='Vandaag betalen';body=billScreen()}
  if(page==='bills'){title='Rekeningen';body=billScreen()}
  if(page==='lost'){
    title='Kraam gesloten!';
    body='<p>Je kwam '+euro(required()-g.money)+' tekort voor '+(dueNow()?'huur en rekeningen':'de huur')+'.</p>'+icon(g.best?types[g.best.id][1]:'i3')+'<p>Dag '+g.day+' · Opbrengst '+euro(g.total)+'<br>'+g.broken+' gesloopt · Record dag '+record+'<br>Vandaag raak · '+(g.hits-g.misses)+' / '+g.hits+(g.lastBonus?' · Perfect! +'+euro(g.lastBonus):'')+'<br>Hoogste uitbetaling · '+(g.best?(g.best.boss?'Koning Kortsluiting':types[g.best.id][0])+' ('+euro(g.best.value)+')':'Geen')+'</p>'+action('Opnieuw spelen','restart');
  }
  dialog.dataset.page=page;
  const scroll=same?dialog.scrollTop:0;
  $('modal').innerHTML=(fixed?'':'<button class="round close" data-cmd="close" aria-label="Sluiten"><img src="assets/xmark.svg" alt=""></button>')+
    '<h2>'+title+'</h2>'+body;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=scroll;
  const viewport=document.querySelector('.pan');
  if(viewport){
    const branch=Math.floor(selected/15);
    const node=viewport.querySelector('.selected');
    if(viewport.clientWidth<600){
      viewport.scrollLeft=node.offsetLeft-viewport.clientWidth/2;
      viewport.scrollTop=branch<2?0:viewport.scrollHeight;
    }else{
      viewport.scrollLeft=pos?pos[0]:(viewport.scrollWidth-viewport.clientWidth)/2;
    viewport.scrollTop=pos?pos[1]:(viewport.scrollHeight-viewport.clientHeight)/2;
    }
  }
}
dialog.onclick=e=>{
  const cmd=e.target.closest('button')?.dataset.cmd;
  if(!cmd)return;
  if(cmd.startsWith('tab')){
    cabinetTab=cmd==='tab0'?'table':'records';
    menu('collection');dialog.scrollTop=0;return;
  }
  if(cmd==='defer')return afterInvoice();
  if(cmd==='upgrade')return menu('skills');
  if(cmd==='invoices'){g.notice='';return menu('bills')}
  if(cmd==='gamble')return menu('gamble');
  if(cmd==='risk')return risk();
  if(cmd==='back')return menu('won');
  if(cmd.startsWith('perk'))return choosePerk(Number(cmd.slice(4)));
  if(cmd.startsWith('pay'))return payBill(Number(cmd.slice(3)));
  if(cmd==='close')return closeMenu();
  if(cmd==='sound'){$('sound').click();return menu('pause')}
  if(cmd==='end')return endDay();
  if(cmd==='restart')return start();
  const i=Number(cmd.replace(/\D/g,''));
  if(cmd.startsWith('branch'))selected=i*15;
  if(cmd.startsWith('pick'))selected=i;
  if(cmd==='learn')learn(selected);
  if(cmd.startsWith('tool')){
    if(!g.owned.includes(i)){g.money-=toolPrice(i);g.owned.push(i)}
    g.tool=i;beep([440,660]);
  }
  menu(page);update();
};
for(const id of ['pause','tools','skills','collection']){
  $(id).onclick=()=>menu(id);
}
$('ledger').onclick=()=>{g.notice='';menu('bills')};
$('dayClock').onclick=()=>menu('pause');
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!page&&g.running){e.preventDefault();menu('pause')}
});
$('energy').onclick=()=>menu('pause');
soundIcon();start();
