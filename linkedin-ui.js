export async function mount(panel,request,esc){
 const url='/api/linkedin',get=()=>request(url)
 let data=await get(),month='2027-01',mode='Mes',start='2027-01-01',filter={},current,dirty=false
 const btn=(a,t)=>`<button type="button" data-li="${a}">${t}</button>`
 const opt=(v,label,selected)=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(label)}</option>`
 const months=Array.from({length:12},(_,i)=>'2027-'+String(i+1).padStart(2,'0'))
 const monthName=m=>new Date(m+'-01T12:00Z').toLocaleDateString('es-DO',{month:'long'})
 const days=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
 const admin=data.role==='admin',edit=admin||data.role==='editor'
 const find=id=>data.rows.find(x=>x.id===id)
 const choose=(id,label,items,v)=>`<label>${label}<select id="${id}">${items.map(t=>opt(t,t,v)).join('')}</select></label>`
 const art=(x,i=0)=>`<img loading="lazy" alt="${esc(x.alt)}" src="${url}/art?id=${x.id}&amp;n=${i}&amp;v=${x.version}">`
 const fmt=x=>x.format==='video'?(x.demo?'Vídeo · simulación':'Vídeo · guion'):x.format==='pdf'?'PDF':x.format
 function view(){
  const end=new Date(Date.parse(start+'T12:00Z')+7*864e5).toISOString().slice(0,10)
  const rows=data.rows.filter(x=>(mode==='Semana'?x.rd>=start&&x.rd<end:mode==='Lista'||x.rd.startsWith(month))&&Object.entries(filter).every(([k,v])=>!v||x[k]===v)).sort((a,b)=>a.rd.localeCompare(b.rd))
  const filters=Object.entries({audience:'Público',product:'Producto',format:'Formato',objective:'Objetivo',status:'Estado',owner:'Responsable'}).map(([k,label])=>choose('li-'+k,label,['',...new Set(data.rows.map(x=>x[k]))],filter[k])).join('')
  panel.innerHTML=`<link rel="stylesheet" href="/linkedin.css"><div class="li-shell"><div class="li-head"><div><small>GCODE　 /　 LINKEDIN EMPRESARIAL</small><h2>Calendario 2027</h2><p>${data.rows.length} piezas · Santo Domingo (UTC−4) · Solo página GCODE</p></div>
  <div><strong>${data.writes?'Buffer habilitado':'Envíos desactivados'}</strong><br>Cola local ${data.paused?'en pausa':'habilitada'} ${admin?btn(data.paused?'resume':'pauseAll',data.paused?'Habilitar cola local':'Pausar cola'):''}</div></div>
  <details><summary>Conexiones y capacidades · ${esc(data.buffer.status)}</summary>
  <p>Cuenta prevista <a target="_blank" rel="noopener" href="https://www.linkedin.com/company/gcoderd/">GCODE · 146541963</a>. Última consulta de Buffer: ${esc(data.buffer.checked||'pendiente')}. <a href="https://publish.buffer.com/channels" target="_blank" rel="noopener">Administrar canales</a></p>${admin?btn('verify','Verificar conexión'):''}
  <p>Solo un administrador puede enviar una pieza aprobada. Activar la cola permite usar los botones de envío. Pausarla no cancela lo que ya está programado en Buffer.</p>
  <div class="li-scroll"><table><thead><tr><th>Formato</th><th>Studio · creación y vista</th><th>Buffer · envío / agenda</th><th>API directa · envío / agenda</th><th>Estado / cancelar / métricas</th></tr></thead><tbody>${['Texto','Imagen','PDF','Vídeo','Enlace','Encuesta'].map(f=>`<tr><td>${f}</td><td>${f==='Vídeo'?'Guion y miniatura · dos simulaciones en enero':f==='Encuesta'?'No disponible':'Local'}</td><td>${f==='Encuesta'?'No disponible':data.writes?'Habilitado con aprobación':'Por verificar'}</td><td>Sin conexión</td><td>Sin datos</td></tr>`).join('')}</tbody></table></div>
  <p>Seguimiento a 7 y 28 días pendiente de publicaciones confirmadas. Feriados orientativos según <a href="https://date.nager.at/api/v3/PublicHolidays/2027/DO">Nager.Date</a>. Verifica traslados antes de programar.</p></details>
  <details><summary>LinkedIn · Borradores para revisión (${data.drafts.length})</summary>${data.drafts.map(t=>`<p class="li-copy">${esc(t)}</p>`).join('<hr>')}</details>
  <div class="li-tools">${choose('view','Vista',['Mes','Semana','Lista'],mode)}
  <label>Mes de trabajo<select id="month">${months.map(m=>opt(m,monthName(m),month)).join('')}</select></label>
  ${mode==='Semana'?`<label>Desde<input id="start" type="date" min="2027-01-01" max="2027-12-31" value="${start}"></label>`:''}
  ${edit?btn('batch','Preparar ideas de '+monthName(month)):''}
  <a href="${url}/zip?month=${month}">Descargar mes ZIP</a>${['csv','json','ics'].map(ext=>`<a href="${url}/${ext}">${ext.toUpperCase()} anual</a>`).join(' ')}</div>
  <details ${Object.values(filter).some(Boolean)?'open':''}><summary>Filtros · ${rows.length} resultados</summary><div class="li-tools">${filters}${btn('reset','Limpiar')}</div></details>
  <div class="li-list ${mode==='Mes'?'li-grid':''}">${rows.map(x=>`<button type="button" class="li-item" data-open="${x.id}"><span>${days[new Date(x.utc).getUTCDay()]} ${x.rd.slice(8,10)}/${x.rd.slice(5,7)} · ${x.rd.slice(11)}　${esc(fmt(x))}</span>
  ${x.lines.length?art(x):''}<strong>${esc(x.title)}</strong><small>${x.product} · ${esc(x.status)}</small><em>${esc(x.alerts.join(' · '))}</em></button>`).join('')||'Sin piezas en este intervalo.'}</div>
  <dialog class="li-dialog"></dialog></div>`
 }
 function open(x){
  current=x;dirty=false
  const d=panel.querySelector('dialog')
  const field=(k,label,t='text')=>`<label>${label}<input type="${t}" name="${k}" value="${esc(x[k])}"></label>`
  const area=(k,label,v)=>`<label>${label}<textarea rows="5" name="${k}">${esc(v)}</textarea></label>`
  d.innerHTML=`<div class="li-tools">${btn('close','Cerrar')}<strong>${esc(x.status)} · v${x.version}</strong>${btn('copy','Copiar texto')}</div>
  <p>Original ${x.original.replace('T',' ')} RD · ${esc(x.utc)} · ${esc(x.alerts.join(' · '))}</p>
  <div class="li-columns"><section>${x.demo?'<video controls muted preload="metadata" style="width:100%" src="/api/linkedin/demo?id='+x.id+'"></video>':''}<h3>GCODE · ${x.product}</h3><p class="li-copy">${esc(x.text||'Idea pendiente de preparar')}</p>
  ${x.lines.length?Array.from({length:x.format==='pdf'?x.lines.length:1},(_,i)=>art(x,i)).join(''):''}</section>
  <div class="li-fields">${field('title','Tema')}${field('rd','Fecha y hora RD','datetime-local')}${field('owner','Responsable')}${field('audience','Público')}${field('objective','Objetivo')}
  <label>Formato<select name="format">${['texto','imagen','pdf','video','enlace'].map(v=>opt(v,v,x.format)).join('')}</select></label>
  ${area('text','Texto · '+[...x.text].length+' / 3000',x.text)}${area('lines','Una sección por línea · título | detalle',x.lines.join('\n'))}${area('alt','Descripción accesible',x.alt)}${field('source','Fuente y fecha')}
  ${x.attempt||x.remoteId?`<p>${esc(x.status)} · ${esc(x.remoteId||'Comprueba en Buffer antes de reintentar')}</p>${x.remoteId&&admin?btn('syncRemote','Consultar estado en Buffer'):''}`:edit?`<div class="li-tools">${btn('save','Guardar cambios')}${btn('duplicate','Duplicar')}${btn('rewrite','Regenerar texto')}${x.lines.length?btn('design','Cambiar diseño'):''}${x.status==='borrador'?btn('review','Enviar a revisión'):''}${admin&&x.status==='revisión'?btn('approve','Aprobar'):''}${admin&&x.status==='aprobado'&&!data.paused?btn('queue','En cola local'):''}${admin&&data.writes&&!data.paused&&['aprobado','en cola local'].includes(x.status)&&(x.format!=='video'||x.demo)?btn('publishNow','Publicar ahora')+btn('scheduleRemote','Programar en Buffer'):''}${btn('pause','Pausar')}${admin?btn('cancel','Cancelar pieza'):''}</div>`:''}</div></div>`
  d.oninput=()=>dirty=true
  d.oncancel=e=>{if(dirty&&!confirm('¿Descartar cambios sin guardar?'))e.preventDefault()}
  d.showModal()
 }
 panel.onchange=e=>{
  const {id,value}=e.target
  if(!id)return
  if(id==='view')mode=value
  else if(id==='month'){month=value;start=month+'-01';if(mode==='Lista')mode='Mes'}
  else if(id==='start'&&value)start=value
  else if(id.startsWith('li-'))filter[id.slice(3)]=value
  else return
  view()
 }
 panel.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return
  const {open:id,li:action}=b.dataset
  if(id)return open(find(id))
  if(action==='close'){if(!dirty||confirm('¿Descartar los cambios?'))panel.querySelector('dialog').close();return}
  if(action==='verify'){
   b.disabled=true
   try{const check=await request(url+'/verify',{});data=await get();view();alert(check.status)}catch(error){alert(error.message)}finally{b.disabled=false}
   return
  }
  if(action==='reset'){filter={};view();return}
  if(action==='copy')return navigator.clipboard.writeText(panel.querySelector('[name=text]').value)
  if(!action)return
  const single=!['batch','pauseAll','resume'].includes(action)
  if(single&&dirty&&action!=='save')return alert('Guarda los cambios antes de continuar.')
  if(['rewrite','cancel','batch'].includes(action)&&!confirm(action==='batch'?'¿Preparar solo las ideas pendientes del mes?':'¿Confirmas esta acción?'))return
  const body={action,month,confirm:true}
  if(['publishNow','scheduleRemote'].includes(action)){
   const when=action==='publishNow'?'ahora':'el '+current.rd.replace('T',' ')+' (RD)'
   if(!confirm('¿Enviar «'+current.title+'» a la página empresarial GCODE de LinkedIn '+when+'?'))return
   body.hash=current.approval?.hash
  }
  if(single)Object.assign(body,{id:current.id,version:current.version,expectedStatus:current.status})
  if(action==='save'){
   body.values=Object.fromEntries([...panel.querySelectorAll('dialog [name]')].map(i=>[i.name,i.value]))
   body.values.lines=body.values.lines.split('\n').filter(Boolean)
  }
  b.disabled=true
  try{
   const result=await request(url,body)
   data=await get();view()
   if(result.id)open(find(result.id))
  }catch(err){alert(err.message)}finally{b.disabled=false}
 }
 view()
}
