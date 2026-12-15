'use strict';
const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const art = i => 'assets/' + i + '.webp';
const euro = n => '€' + n.toLocaleString('nl-NL');
let g, page, last, audio;
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
let record = Number(read('record')) || 0, sound = read('sound') !== 'off';
function beep(notes, duration=.09, type='sine'){
  if(!sound || !window.AudioContext || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  audio ??= new AudioContext();
  if(audio.state === 'suspended') audio.resume();
  notes.forEach((f,i)=>{
    const o=audio.createOscillator(), v=audio.createGain(), t=audio.currentTime+i*duration*.72;
    o.type=type; o.frequency.value=f;
    v.gain.setValueAtTime(.12,t); v.gain.exponentialRampToValueAtTime(.0001,t+duration*1.6);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t+duration*1.7);
  });
}
function soundIcon(){
  $('sound').innerHTML='<img alt="" src="assets/volume-'+(sound?'high':'xmark')+'.svg">';
  $('sound').ariaLabel='Geluid '+(sound?'uit':'aan');
}
$('sound').onclick=()=>{sound=!sound;save('sound',sound?'on':'off');soundIcon();beep([660])};
function hud(){
  $('day').textContent='Dag '+g.day;
  $('time').textContent=capacity()+' stamina';
  $('stamina').textContent=g.energy+' / '+capacity();
  $('bar').style.width=g.energy/capacity()*100+'%';
  $('cash').textContent=euro(g.money);
  $('billLabel').textContent=dueNow()?'Vandaag':'Huur';
  $('rent').textContent=euro(required());
  $('fill').style.width=Math.min(100,g.money/required()*100)+'%';
  $('need').textContent=g.money>=required()?'Genoeg saldo':'Nog '+euro(required()-g.money)+' nodig';
}
function closeMenu(){
  page='';dialog.close();last=performance.now();
}
function row(icon,title,desc,action,cmd,disabled=false){
  return `<div class="row"><img alt="" src="${art(icon)}"><div><strong>${title}</strong><small>${desc}</small></div>
    <button class="green action" data-cmd="${cmd}" ${disabled?'disabled':''}>${action}</button></div>`;
}
const action=(txt,cmd)=>`<button class="action green" data-cmd="${cmd}">${txt}</button>`;
dialog.oncancel=e=>{e.preventDefault();if(!['won','lost','perks','gamble','due'].includes(page))closeMenu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&g.running&&!page)menu('pause')});
