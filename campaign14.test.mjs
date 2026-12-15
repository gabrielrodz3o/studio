import test from 'node:test';
import assert from 'node:assert/strict';
import {programCalendar,selectProgram,programScript} from './content-program.mjs';
import {checkArt} from './art-direction.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('annual campaign uses reviewed artwork and preserves diner story pairings',()=>{
 const manifest=JSON.parse(readFileSync('assets/photos14.json'));
 const hashes=new Set(),seen=new Set();
 for(const [file,digest] of Object.entries(manifest)){
  assert.equal(createHash('sha256').update(readFileSync('assets/'+file)).digest('hex'),digest);
  hashes.add(digest);
 }
 assert.equal(hashes.size,28);
 for(const brand of ['gcode','comandpos']){
  const history=[];let prior;
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2026,11,15+i)).toISOString().slice(0,10);
   for(const slot of programCalendar(date,brand)){
    const plan=selectProgram(slot,history,brand);
    history.push({...slot,editorial:plan});
    const p=programScript(plan,slot.kind,slot.id).editorial;
    checkArt(p);
    assert.ok(manifest[p.art.hero.slice(7)]&&manifest[p.art.alternate.slice(7)]);
    if(p.visual!=='context'){
     assert.notEqual(prior,p.art.hero,date);
     prior=p.art.hero;seen.add(prior);
    }
    if(date==='2026-12-24'&&slot.hour)assert.equal(p.asset,'cocina');
    if(p.pos_index!=null&&slot.hour===18)assert.equal(p.pos_index,history.at(-2).editorial.pos_index);
   }
  }
 }
 assert.equal(seen.size,28);
});
test('unrelated imagery and wrong restaurant screens are rejected',()=>{
 const slot=programCalendar('2026-12-24','comandpos')[1];
 const p=selectProgram(slot,[],'comandpos');
 assert.throws(()=>checkArt({...p,art:{...p.art,hero:'assets/gc140.jpg'}}));
 assert.throws(()=>checkArt({...p,asset:'cuenta'}));
});
