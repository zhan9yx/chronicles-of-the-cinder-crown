#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readComplexPlan } from '../../src/world/architecture/ComplexPlan.js';
import { canonicalStringify } from '../../src/network/WireProtocol.js';
import { checkWorldReview } from './check-world-review.mjs';
import { checkComplexEvidence } from './lib/complex-evidence.mjs';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const contains=(root,file)=>{
  const local=relative(root,file);
  return !isAbsolute(local) && local.split('/')[0]!=='..';
};

function open(input) {
  if (typeof input==='string' && !existsSync(input)) input={};
  const dir=typeof input==='string'?realpathSync(input):null;
  if (dir && !statSync(dir).isDirectory()) throw TypeError('Expected evidence directory');
  function read(path) {
    if (typeof path!=='string' || path.includes('\\') || path.includes(':') ||
        path.split('/').some(k=>!k || k==='.' || k==='..')) throw TypeError('Invalid artifact path');
    if (!dir) {
      const bytes=Object.hasOwn(input.files??{},path)?input.files[path]:undefined;
      if (bytes!==undefined && !(bytes instanceof Uint8Array)) throw TypeError('Expected artifact bytes');
      return bytes;
    }
    const requested=resolve(dir,path);
    if (!existsSync(requested)) return;
    const file=realpathSync(requested);
    if (!contains(dir,file) || !statSync(file).isFile()) throw TypeError('Artifact outside evidence');
    return readFileSync(file);
  }
  function list(k) {
    const bytes=dir && read(k+'.json');
    const data=dir?(bytes?JSON.parse(bytes):[]):input[k]??[];
    if (!Array.isArray(data)) throw TypeError('Invalid '+k+' list');
    return data;
  }
  return {read,list,input};
}

function inspectOne(raw,plan,evidence) {
  const {read,list,input}=open(evidence);
  const surveys=list('surveys'),journeys=list('journeys'),costs=list('costs');
  const receipts=list('receipts');
  const receipt=receipts.find(r=>r.targetId===plan.id);
  const captures=receipt?.captures??[];
  const result=checkComplexEvidence({plan,surveys,journeys,costs,captures});
  const {findings}=result;
  const sourceSha256=sha(JSON.stringify([raw,surveys,journeys,costs]));
  const item={annotationId:plan.id,targetId:plan.id,seats:['WP-15P'],verify:'complex'};
  const queue={batchId:'complex_'+plan.id,sourceSha256,items:[item]};
  // Reuse the original image decoder, historical fingerprints, named review,
  // measurement and build attestation. The signature covers the full replay.
  const approval=checkWorldReview({queue,evidence:input});
  findings.push(...approval.findings);
  const statuses=new Set([result.status,approval.status]);
  function report(code,subjectId,failed) {
    findings.push({code,subjectId});
    statuses.add(failed?'failed':'unverified');
  }
  if (receipt && receipt.layoutVersion!==plan.revision) report('wrong_layout_version',plan.id,true);
  const files=new Map();
  for (const {sourcePath,digest,moduleId} of surveys) {
    if (typeof sourcePath!=='string') continue;
    if (!files.has(sourcePath)) {
      const bytes=read(sourcePath);
      files.set(sourcePath,bytes?.length?sha(bytes):null);
    }
    const actual=files.get(sourcePath);
    if (!actual) report('missing_module_source',moduleId,false);
    else if (actual!==digest) report('module_digest',moduleId,true);
  }
  const status=statuses.has('failed')?'failed':statuses.has('unverified')?'unverified':'passed';
  // The three render levels come from the same reviewed module source.
  // Never emit a deployment binding for a partial or unsigned survey.
  const review=status==='passed'?{status,siteId:surveys[0].siteId,planId:plan.id,revision:plan.revision,
    planDigest:sha(canonicalStringify(plan)),
    digests:Object.fromEntries(surveys.map(s=>[s.moduleId,Array(3).fill(s.digest)])),
    findings:[],reviewDigest:approval.items[0].reviewDigest}:undefined;
  return {id:plan.id,revision:plan.revision,status,findings,sourceSha256,
    ...(review?{review}:{}),
    reviewDigest:approval.items[0].reviewDigest??null,images:captures.map(c=>c.sha256)};
}

/** Single plan: DIR contains surveys.json, journeys.json, costs.json and the
 * current.json/receipts.json/previous.json files from check-world-review.
 * Keep module sources and PNGs relative to DIR. Multiple plans use DIR/<id>.
 * In memory use the same arrays plus files[path] = Uint8Array. First run with
 * an unsigned receipt to obtain reviewDigest, then have a separate reviewer
 * attest to that digest. No approval is created by this command.
 */
export function inspectComplexReview({spec,evidence={},strict=false}) {
  const rows=Array.isArray(spec)?spec:[spec];
  if (!rows.length || typeof strict!=='boolean') throw TypeError('Expected complex plans');
  const seen=new Set(),images=new Map();
  const items=rows.map(raw=>{
    const plan=readComplexPlan(raw), {id}=plan;
    if (seen.has(id)) throw TypeError('Duplicate complex '+id);
    seen.add(id);
    let data=evidence;
    if (rows.length>1) {
      if (typeof evidence==='string') {
        data=resolve(evidence,id);
        if (existsSync(data) && !contains(realpathSync(evidence),realpathSync(data))) {
          throw TypeError('Plan directory outside evidence');
        }
      } else data=Object.hasOwn(evidence,id)?evidence[id]:{};
    }
    const result=inspectOne(raw,plan,data);
    for (const hash of result.images) {
      const other=images.get(hash);
      if (other && other!==result) {
        for (const row of [other,result]) {
          row.status='failed';
          delete row.review;
          row.findings.push({code:'reused_scene',subjectId:row.id});
        }
      }
      images.set(hash,result);
    }
    delete result.images;
    return result;
  });
  const status=items.some(r=>r.status==='failed')?'failed':items.some(r=>r.status==='unverified')?'unverified':'passed';
  const ok=status==='passed';
  return {ok,status,items,findings:items.flatMap(r=>r.findings),exitCode:strict && !ok?1:0};
}

if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) {
  try {
    const {values}=parseArgs({options:{plan:{type:'string'},evidence:{type:'string'},
      strict:{type:'boolean'},json:{type:'boolean'}}});
    const file=values.plan??new URL('../../docs/voxel_v3/complex_studies.json',import.meta.url);
    const result=inspectComplexReview({spec:JSON.parse(readFileSync(file,'utf8')),
      evidence:values.evidence,strict:values.strict});
    if (values.json) console.log(JSON.stringify(result,null,2));
    else for (const r of result.items) console.log(r.id,r.status,r.findings.map(f=>f.code).join(', '),r.reviewDigest??'');
    process.exitCode=result.exitCode;
  } catch (error) {
    console.error(error.message);
    process.exitCode=2;
  }
}
