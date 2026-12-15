import test from 'node:test';
import assert from 'node:assert/strict';
import {selectProgram,programCalendar,programScript} from './content-program.mjs';
import {auditCopy} from './brand-voice.mjs';
test('shared brand voice rejects unsubstantiated claims, internal labels and incorrect signatures',()=>{
 for(const s of ['GCode','soporte 24/7','Escribe POSPAGOS','Instala en minutos','Ahorra un 70%'])assert.ok(auditCopy(s).length);
 assert.deepEqual(auditCopy('ComandPOS. Un producto de GCODE.'),[]);
});
test('published keyword, CRM reader and brand follow the same case throughout a year',()=>{
 const topics=new Map();
 for(const b of ['gcode','comandpos']){
 const past=[];
 for(let i=0;i<365;i++){
 const date=new Date(Date.UTC(2026,11,15+i)).toISOString().slice(0,10);
 for(const s of programCalendar(date,b)){
 const p=selectProgram(s,past,b);
 const g=programScript(p,s.kind,s.id);
 past.push({...s,editorial:p});
 if(s.hour===13)continue;
 const word=g.caption.match(/(?:escribe |responde |palabra |mensaje con |escríbenos )([A-Z]{3,18})(?=[.?!,\s]|$)/i)?.[1];
 assert.equal(word,g.editorial.contact_word,date+' '+p.case_key);
 if(topics.has(word))assert.equal(topics.get(word),p.case_key);
 topics.set(word,p.case_key);
 }
 }
 }
});
