import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { crc32 } from 'node:zlib';
import { join } from 'node:path';

// The coordinator alone owns the two existing dispatch tables and envelope metadata.
export function largeBuildingWave(rows) {
  if (rows.length!==10 || new Set(rows.map(r=>r.id)).size!==10) throw Error('Expected ten unique LA01 buildings');
  const dir='src/content/packs/settlement_layouts/world_event_and_estate_blueprints/';
  return rows.map(({id},i)=>{
    if (!/^c9_blp_[a-z0-9_]+$/.test(id)) throw Error('Invalid building ID');
    return {seat:'Carbon-'+String(i+1).padStart(2,'0'),id,
      module:dir+'la01_'+id.slice(7)+'.js',coordinator:dir+'mastercraftPart'+(i<7?1:2)+'.js'};
  });
}

// Reject truncated captures, bad chunk checksums and renamed copies with different metadata.
function captureHash(bytes) {
  if (bytes.length<45 || bytes.toString('hex',0,8)!=='89504e470d0a1a0a' ||
      bytes.toString('ascii',12,16)!=='IHDR' || bytes.readUInt32BE(16)<1280 || bytes.readUInt32BE(20)<720)
    return null;
  const hash=createHash('sha256');
  let size=0;
  for (let pos=8;pos+12<=bytes.length;) {
    const end=pos+8+bytes.readUInt32BE(pos);
    if (end+4>bytes.length || crc32(bytes.subarray(pos+4,end))!==bytes.readUInt32BE(end)) return null;
    const tag=bytes.toString('ascii',pos+4,pos+8);
    if (tag==='IDAT') {
      hash.update(bytes.subarray(pos+8,end));
      size+=end-pos-8;
    }
    if (tag==='IEND' && size>0 && end+4===bytes.length) return hash.digest('hex');
    pos=end+4;
  }
  return null;
}

// A receipt checks evidence completeness and that the current survey matches the reviewed build.
// A reviewer still has to judge the images, the walking route and the appropriateness of detail.
export function evidenceIssues(row,dir,read=readFileSync) {
  const issues=[],seen=new Set();
  const views=['front','left','rear','right','street','cutaway','night','lod1'];
  if (row.channels.waterFeatures) views.push('water');
  const base=join(dir,row.id);
  try {
    const receipt=JSON.parse(read(join(base,'review.json'),'utf8'));
    if (receipt.id!==row.id || !receipt.reviewer?.trim() || !receipt.author?.trim() ||
        receipt.author.trim()===receipt.reviewer.trim() || receipt.approved!==true ||
        !['silhouette','function','route','cost'].every(k=>typeof receipt[k]==='string' && receipt[k].trim().length>=8))
      issues.push('incomplete_review');
    const digest=createHash('sha256').update(JSON.stringify(row)).digest('hex');
    if (receipt.digest!==digest) issues.push('outdated_survey');
    for (const view of views) {
      const bytes=read(join(base,view+'.png'));
      const hash=captureHash(bytes);
      if (!hash || seen.has(hash)) issues.push('invalid_view:'+view);
      seen.add(hash);
    }
  } catch (e) { issues.push('missing_evidence:'+e.message); }
  return issues;
}
