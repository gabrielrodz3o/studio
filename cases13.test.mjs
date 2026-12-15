import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {exampleFor} from './examples.mjs';
import {feedCases} from './business-feed.mjs';
import {freezeImageRuntime} from './image-runtime.mjs';
import {programCalendar,selectProgram,programScript} from './content-program.mjs';
test('every scheduled enterprise case includes a distinct, complete example',()=>{
 for(const c of feedCases){
  const sample=exampleFor({business_feed:11,case_key:c.key,points:c.steps.map(t=>t[0])});
  assert.equal(new Set(sample).size,3);
 }
});
test('the isolated project post renders its own illustration and rejects missing explanations',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'studio-case-'));
 await mkdir(join(dir,'artifacts'));
 const hashes=await freezeImageRuntime(process.cwd(),dir);
 assert.ok(hashes['assets/consulta-gcode.png']);
 const {renderIdentity}=await import(pathToFileURL(join(dir,'image-source','identity-v2.mjs')));
 const slot=programCalendar('2026-12-16','gcode')[0];
 const s=programScript(selectProgram(slot,[],'gcode'),'imagen',slot.id);
 assert.equal(s.editorial.case_key,'PROYECTO');
 await renderIdentity(s,dir);
 const m=JSON.parse(await readFile(join(dir,'artifacts','manifest.json')));
 assert.equal(m.checks[0].kind,'consultation');
 assert.match(m.caption,/almacén/);
 s.editorial.step_details=[];
 await assert.rejects(renderIdentity(s,dir));
});
