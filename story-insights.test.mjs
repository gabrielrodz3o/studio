import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Marketing} from './marketing.mjs';
import {storyInsights} from './story-insights.mjs';

test('active story analytics retry, distinguish missing from zero, preserve sales history',async t=>{
 const root=await mkdtemp(join(tmpdir(),'insights-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const marketing=await new Marketing(root).init();
 const story={brand_id:'gcode',post_id:'123',id:'delivery',channel:'instagram',status:'published',piece_id:'piece',published_at:new Date().toISOString()};
 marketing.data.deliveries.push(story,{...story,channel:'facebook',id:'fb'});
 marketing.data.pieces.push({id:'piece',kind:'historia_social'});
 await mkdir(join(root,'ads'));
 await writeFile(join(root,'ads','credentials.json'),JSON.stringify({STUDIO_META_ADS_TOKEN:'test'}));
 let now=Date.now()+3600000,calls=0;
 const collect=storyInsights(marketing,root,async()=>{
  calls++;
  return {ok:true,json:async()=>calls===1?{data:[]}:{data:[{name:'replies',values:[{value:0}]},{name:'reach',total_value:{value:12}}]}};
 },()=>now);
 await collect();await collect();
 assert.equal(calls,1);assert.equal(marketing.data.metrics.length,0);
 now+=7200000;await collect();
 const m=marketing.data.metrics[0];
 assert.equal(m.replies,0);assert.equal(m.reach,12);assert.equal(m.views,undefined);
 await marketing.addMetrics({delivery_id:'delivery',qualified:1,meetings:1,proposals:1,sales:1,at:new Date(now).toISOString()},'test');
 assert.equal(marketing.data.metrics.at(-1).meetings,1);
 await assert.rejects(marketing.addMetrics({delivery_id:'delivery',qualified:-1},'test'));
 now+=86400000;await collect();assert.equal(calls,2);
});
