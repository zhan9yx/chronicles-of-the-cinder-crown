import { parentPort } from 'node:worker_threads';
import { categories } from '../../../src/core/VoxelV3Standards.js';
import { scanCategory } from './v3-rules.mjs';
import { measure } from './v3-measure.mjs';

parentPort.on('message',async ({packId,url,ids,entry,category,fast})=>{
  const mod=await import(url),pack=mod.pack||mod.default;
  const expected=ids ? new Set(ids) : null;
  const rows=[],skipped=[];
  for(const e of pack.entries) {
    if(expected && !expected.delete(e.id)) continue;
    if((entry && e.id!==entry) || (category && categories[scanCategory(e)]!==category)) continue;
    if(e.craftTier!=='v3_mastercraft') skipped.push(e.id);
    else rows.push(measure(e,packId,fast));
  }
  if(expected?.size) throw Error('Missing scheduled entries in '+packId+': '+[...expected].join(', '));
  parentPort.postMessage({rows,skipped});
});
