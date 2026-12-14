'use strict';
// Los únicos datos persistentes son dos preferencias de este origen local.
const preferences=(()=>{
 const prefix='luz-de-guardia.';
 let available=true;
 function get(k){try{return localStorage.getItem(prefix+k)}catch{available=false;return null}}
 function put(k,v){try{localStorage.setItem(prefix+k,String(v))}catch{available=false}}
 let best=Math.max(0,Math.min(100,Number(get('mejor'))||0));
 function display(){document.getElementById('best').textContent='Récord '+best+'/100'+(available?'':' · sesión')}
 display();
 return {get,put,record(score){
  best=Math.max(best,Number(get('mejor'))||0,score);put('mejor',best);display();return best
 }}
})();
const soundscape=(()=>{
 const button=document.getElementById('audio');
 let muted=preferences.get('silencio')==='1',audio,master,noise,nextBeat=0,walked=0,lastRing=-20,call='',heel=false;
 function paint(){
  button.textContent=muted?'Activar audio':'Silenciar';
  button.setAttribute('aria-pressed',String(muted));
  button.setAttribute('aria-label',muted?'Activar audio':'Silenciar audio')
 }
 function volume(){
  if(!master)return;
  master.gain.setTargetAtTime(muted||document.hidden?0:.65,audio.currentTime,.018)
 }
 function unlock(){
  if(muted)return;
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC){button.textContent='Sin audio';button.disabled=true;return}
   audio=new AC();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
   noise=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate);
   let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const vent=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
   vent.buffer=noise;vent.loop=true;filter.type='lowpass';filter.frequency.value=470;gain.gain.value=.065;
   vent.connect(filter).connect(gain).connect(master);vent.start();
   for(let f of [57,114.25]){
    const osc=audio.createOscillator(),g=audio.createGain();osc.frequency.value=f;g.gain.value=.008;
    osc.connect(g).connect(master);osc.start()
   }
   volume()
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }
 function envelope(source,at,len,loud,attack,output=source){
  const g=audio.createGain();g.gain.setValueAtTime(.00001,at);
  g.gain.exponentialRampToValueAtTime(loud,at+attack);
  g.gain.exponentialRampToValueAtTime(.00001,at+len);output.connect(g).connect(master);
  source.start(at);source.stop(at+len+.012)
 }
 function note(freq,end,len,loud,delay=0){
  const t=audio.currentTime+delay,o=audio.createOscillator();
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
  envelope(o,t,len,loud,.009)
 }
 function hush(freq,end,len,level,delay=0){
  const t=audio.currentTime+delay,n=audio.createBufferSource(),f=audio.createBiquadFilter();
  n.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+len);n.connect(f);
  envelope(n,t,len,level,Math.min(len*.22,.09),f)
 }
 function door(open){
  if(!audio||muted)return;
  hush(open?640:1100,open?1550:490,.79,.16);
  note(open?158:230,open?237:120,.63,.034);hush(280,85,.13,.26,.52)
 }
 function frame(distance,room,alert,finished){
  if(!audio||muted||document.hidden||audio.state!=='running'||finished)return;
  const t=audio.currentTime;
  if(alert&&(call!==alert||t-lastRing>13)){
   note(659,659,.52,.088);note(988,988,.57,.058,.155);note(831,831,.63,.055,.35);lastRing=t
  }
  call=alert;
  if(room&&t>=nextBeat){note(880,878,.115,.046);nextBeat=t+1.12}
  walked+=distance;
  if(walked>.69){
   walked%=.69;heel=!heel;hush(heel?620:510,115,.16,.18);note(heel?113:104,48,.143,.053);
   hush(1950,850,.09,.044,.065)
  }
 }
 button.onclick=()=>{muted=!muted;preferences.put('silencio',muted?1:0);if(!muted){unlock();lastRing=-20}volume();paint()};
 for(const ev of ['pointerdown','keydown'])addEventListener(ev,e=>{if(e.target!==button)unlock()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',volume);
 paint();return {door,frame}
})();

