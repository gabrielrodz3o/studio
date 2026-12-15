import {similarity} from './editorial.mjs';

export const carouselInstructions = `Para carrusel: crea exactamente 5 páginas que desarrollen un único caso: problema concreto, datos necesarios, criterio de revisión, resultado registrado y cierre útil. Cada página aporta información nueva. El cuerpo tiene 12 a 28 palabras (máximo 180 caracteres); no se aplica el límite de 5 a 10 palabras del video. Evita consejos vacíos como "define responsables" o "guarda la decisión" sin indicar qué datos, qué criterio o qué registro. En cada página devuelve ejemplo: un ejemplo ilustrativo breve, legible, de hasta 140 caracteres, con campos y valores separados por saltos de línea. No repitas el cuerpo en el ejemplo. No inventes resultados de clientes, reglas legales, funciones instaladas ni integraciones: los ejemplos son situaciones hipotéticas, no afirmaciones del producto. La última página pide una sola acción relacionada con el caso. Studio dibuja los campos del ejemplo como una ficha editorial; no necesita ventanas genéricas ni imágenes decorativas repetidas.`;

export function assertCarouselContent(slides){
 if(!Array.isArray(slides)||slides.length<2)throw Error('Carrusel sin desarrollo');
 for(const [i,p] of slides.entries()){
  if(typeof p.texto!=='string'||p.texto.trim().split(/\s+/).length<12)throw Error(`Página ${i+1}: explica una acción y sus datos o criterio; el texto es demasiado superficial`);
  if(typeof p.ejemplo!=='string'||!p.ejemplo.trim()||p.ejemplo.length>140)throw Error(`Página ${i+1}: falta un ejemplo legible de hasta 140 caracteres`);
  if(similarity(p.texto,p.ejemplo)>.8)throw Error(`Página ${i+1}: el ejemplo repite la explicación`);
  for(const previous of slides.slice(0,i))if(similarity(previous.texto,p.texto)>.8||similarity(previous.ejemplo,p.ejemplo)>.85)throw Error(`Página ${i+1}: repite el contenido de otra página`);
 }
}
