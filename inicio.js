import * as THREE from 'three';
import {characters} from './personajes.js';
const panel=document.getElementById('task');
function script(file){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');
  el.onload=resolve;el.onerror=reject;el.src=file;document.body.append(el)
 })
}
try{
 window.THREE=THREE;
 window.cast=await characters(msg=>panel.textContent=msg+'…');
 panel.textContent='Iluminando el hospital…';
 await script('hospital.js');await script('turno.js')
}catch(error){
 console.error(error);panel.textContent='No se pudo preparar el hospital. Usa Abrir juego.command y comprueba tu conexión.'
}
