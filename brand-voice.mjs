// Keep internal topic IDs stable. The CRM reads the uppercase word in the final caption.
export const posWords=['MESAS','COCINA','CONSUMO','BALANCE','SALDO','TURNO','CANTIDAD','TARJETA','VENTAS','RECEPCION','SERVICIO','CAJA','CAMBIOS','PEDIDOS','ATENCION','TERRAZA'];
const messages={
 PROYECTO:'Escribe PROYECTO y cuéntanos qué tarea te retrasa.',
 INTEGRAR:'Escribe INTEGRAR y dinos qué sistemas usas.',
 TURNO:'Escribe HOSPEDAJE para revisar el cambio de turno.',
 FORMATO:'Escribe FECHA y revisamos cómo pasan tus datos.',
 DEMO:'Escribe DEMO y elige una tarea para probar.',
 MIGRAR:'Escribe MIGRAR y hablemos de tu catálogo.',
 CAPACITAR:'Escribe CAPACITAR y cuéntanos qué necesita tu equipo.',
 SOPORTETI:'Escribe AYUDA y cuéntanos qué falla.',
 MOVIL:'Escribe MOVIL para revisar tu formulario.',
 STOCK:'Escribe STOCK y cuéntanos cómo reservas unidades.',
 COTIZAR:'Escribe COTIZAR y revisemos tus propuestas.',
 ALCANCE:'Escribe ALCANCE para comparar tus opciones.',
 CASOS:'Escribe CONSULTAS para organizar las solicitudes.',
 TIEMPO:'Escribe ESPERA y dinos dónde se frena el trabajo.'
};
export function contact(plan){
 if(plan.hour===13)return {cta:plan.cta};
 let cta=plan.cta;
 if(plan.brand_id==='comandpos'&&Number.isInteger(plan.pos_index)){
  const key=posWords[plan.pos_index];
  if(!key)throw Error('Falta la palabra de contacto de ComandPOS');
  cta=plan.hour?'Responde '+plan.case_key+' para ver una demo.':'Escribe '+key+' para pedir una demo.';
 }else if(plan.business_feed&&!plan.asset){
  cta=messages[plan.case_key]||'Escribe '+plan.case_key+' y cuéntanos tu caso.';
 }else if(plan.hour===18&&plan.brand_id==='gcode'){
  cta='Responde '+plan.case_key+' y cuéntanos cómo lo haces.';
 }
 const key=cta.match(/(?:escribe |responde |palabra |mensaje con |escríbenos )([A-Z]{3,18})(?=[.?!,\s]|$)/i)?.[1];
 if(!key||key!==key.toUpperCase()||['GCODE','POS','APP','ERP'].includes(key))throw Error('Revisa la palabra de contacto');
 return {cta,contact_word:key};
}
export function auditCopy(value){
 const issues=[];
 if(/\b(?:n[uú]mero\s*1|el mejor|garantizad[oa]s?|siempre disponible|sin errores|en minutos)\b|#1\b|24\s*\/\s*7|(?:ahorra|reduce|aumenta)[^.\n]{0,35}\d+\s*%/iu.test(value))issues.push('Verifica la promesa comercial y su fuente.');
 if((value.match(/\b(?:gcode|comandpos)\b/ig)||[]).some(w=>!['GCODE','ComandPOS'].includes(w)))issues.push('Usa GCODE y ComandPOS con la grafía oficial.');
 if(/\bPOS[A-Z]{3,18}\b/.test(value))issues.push('Sustituye el código interno por una palabra de uso común.');
 return issues;
}
