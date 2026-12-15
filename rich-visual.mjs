import {createHash} from 'node:crypto';

export const richVisualPolicy={version:9,formats:['imagen','carrusel','historia_social'],story_safe_top:180,story_safe_bottom:280,generated_headlines:false,original_logo:true};
export function wantsRichVisual(s){return s.brand_id==='gcode'&&!s.dgii&&richVisualPolicy.formats.includes(s.tipo)}
export function richPages(s){
 const pages=s.tipo==='carrusel'?s.slides:[{titulo:s.titular,texto:s.subtitulo,ejemplo:s.ejemplo}];
 return pages.map((p,i)=>({style:s.visual_scene_style||(s.editorial?.hour===18?'photo':'3d'),title:p.titulo,body:p.texto,example:p.ejemplo||'',role:pages.length===1?'overview':i===0?'overview':i===pages.length-1?'closing':'step',step:Math.max(0,i-1),topic:s.editorial?.topic||s.concept_id||'',category:s.editorial?.category||'software',points:s.editorial?.points||[],details:s.editorial?.step_details||[]}));
}
export function richPrompt(page){
 if(page.style==='photo')return `Create one premium photorealistic commercial scene for GCODE custom business software. The central photograph for a social story, not a poster. Attached images are references for photographic quality and palette only; do not copy their typography or layout. Authentic Dominican/Latin American business people doing a specific task in a believable small business, natural skin and hands, navy and cyan accents, warm window light, cinematic depth. Show this situation with tangible relevant objects: ${page.title}. Context: ${page.body}. ${page.example}. The people should be working naturally, not posing or shaking hands. No invented charts or fake software screens: devices seen obliquely, keep screen details unreadable. No letters, headline, logo, CTA, website, phone number or watermark. Main subject fully visible in central 85%, realistic anatomy. For a carousel this is the ${page.role} scene, step ${page.step+1}: use a distinct camera framing and visible action specific to this page. Do not imply a real customer testimonial or guaranteed outcome. Studio overlays exact copy and original branding.`;
 const buying=page.topic==='compras'||/compra|aprob/i.test(page.title+' '+page.body+' '+page.example);
 const sample=buying?'Illustrative example: two black ergonomic office chairs, total RD$8,000, requested by Laura from Administración, reviewed by Ana from Compras, approved including delivery. These are fictional example values, not customer results.':`Use the supplied example if present: ${page.example}. Otherwise show the concrete objects and action in the supplied editorial guidance; do not invent metrics, prices, customers or product capabilities.`;
 const stage=page.role==='step'?`Show ONLY this stage prominently: ${page.title}. Explain visually: ${page.body}. This is step ${page.step+1}; do not repeat the overview composition. Show a close-up action and its specific consequence.`:page.role==='closing'?'Show the completed illustrative workflow and a clear tangible outcome, with a different camera composition from the opening.':`Show the process overview, with one dominant central object and up to two connected supporting objects. Topic: ${page.title}.`;
 return `Create one premium commercial 3D illustration for GCODE. This is the central visual of a social media post, NOT the whole poster. Navy background #14244c, cyan accents #06b6df, elegant silver-white rounded software panels, realistic bevels, soft shadows and tangible materials. Near-front-facing panels, restrained perspective, refined product photography lighting. ${stage} ${sample} Editorial context: ${JSON.stringify({category:page.category,points:page.points,details:page.details})}. Explain with visible meaningful objects (e.g. an actual chair for an office purchase), a specific human role, and an action or state. No meaningless gray placeholder lines, empty generic windows, futuristic HUD, repeated decorative checkmarks or a wall of text. Use only short readable Spanish labels intrinsic to the diagram, drawn from the supplied context. Max three panels, 2-4 useful fields each; big crisp lettering. No overall headline, subtitle, CTA, website, phone number, brand logo, Instagram UI or watermark: Studio overlays these. The entire illustration must fit the central 90% of the canvas, all panel edges visible, navy background extending to edges. This is an illustrative concept, never a screenshot of installed software. No invented integrations, certifications, savings or guarantees.`;
}
export async function prepareRichPiece(engine,script,key,actor){
 if(script.rich_visual?.version===9)return script;
 const direction=script.visual_scene_style||(script.editorial?.hour===18?'photo':'3d'),preferred='gcode-contexto-'+direction+'-v9';
 const lineId=engine.lines?.some(l=>l.id===preferred)?preferred:engine.settings.default_line_id;
 if(!lineId)throw Error('Configura una línea visual para generar las escenas de GCODE');
 const pages=richPages(script),brand=engine.marketing.brand('gcode'),jobs=[];
 for(const [index,page] of pages.entries()){
  const input={line_id:lineId,brand_id:'gcode',fact_index:0,headline:page.title.slice(0,48),subline:page.body.slice(0,90),brief:('Escena específica: '+page.title+'. '+page.body).slice(0,1800),visual_style:'none',allow_paid:true,rich_visual:{version:9,page}};
  const id='rich-v9:'+createHash('sha256').update(key+':'+index).digest('hex').slice(0,48);
  jobs.push(await engine.create(input,id,actor));
 }
 const failed=jobs.find(j=>!['queued','requesting','composing','succeeded'].includes(j.status));
 if(failed)throw Error('La escena requiere revisión; no se volvió a comprar: '+(failed.error||failed.status));
 if(jobs.some(j=>j.status!=='succeeded'))throw Object.assign(Error('Generando escenas 3D específicas para la pieza'),{code:'WAITING_RESOURCE',resource_id:jobs.find(j=>j.status!=='succeeded').id});
 const resource_ids=jobs.map(j=>j.asset_id);
 if(new Set(resource_ids).size!==resource_ids.length)throw Error('Cada página necesita su propia escena');
 return {...script,resource_id:resource_ids[0],slides:script.tipo==='carrusel'?script.slides.map((p,i)=>({...p,resource_id:resource_ids[i]})):[],rich_visual:{version:9,resources:resource_ids,generations:jobs.map(j=>({id:j.id,sha256:j.provider_result.original_sha256,model:j.provider_result.executed_model})),policy:richVisualPolicy}};
}
