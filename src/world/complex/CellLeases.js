const fail=reason=>({ok:false,reason});
const id=value=>typeof value==='string' && value.trim().length>0;

function normalize(rows) {
  if (!Array.isArray(rows)) throw TypeError('Invalid request list');
  const ids=new Set();
  return Array.from(rows,row=>{
    if (!id(row?.id) || ids.has(row.id) || !id(row.module) || ![0,1,2].includes(row.lod) ||
        typeof row.interior!=='boolean' || (row.interior && row.lod!==0)) throw TypeError('Invalid cell request');
    ids.add(row.id);
    const {id:cellId,module,lod,interior,revision,digest,channel}=row;
    if ((revision!==undefined && (!Number.isSafeInteger(revision) || revision<0)) ||
        (digest!==undefined && !id(digest)) || (channel!==undefined && !id(channel)))
      throw TypeError('Invalid resource signature');
    const request=Object.freeze({id:cellId,module,lod,interior,
      ...(revision===undefined?{}:{revision}),...(digest===undefined?{}:{digest}),
      ...(channel===undefined?{}:{channel})});
    return {request,key:JSON.stringify(request)};
  });
}

// The provider owns sharing (for example PrototypeLease). Each acquired handle
// is released exactly once. Never dispose a shared geometry through a root.
function close(slots,live,pending) {
  const errors=[];
  for (const slot of slots.values()) {
    const id=slot.request.id;
    if (slot.closed || live.get(id)===slot || pending?.get(id)===slot) continue;
    slot.closed=true;
    const lease=slot.lease;
    slot.lease=null;
    try { lease?.release(); } catch (e) { errors.push(e); }
  }
  if (errors.length) throw new AggregateError(errors,'Failed to release cells');
}

function entries(slots) {
  return [...slots.values()].map(s=>({request:s.request,root:s.lease.root}));
}

// The active, collision-bearing set stays mounted while a replacement loads.
// Reuse even in-flight matches across camera updates. A superseded caller
// settles immediately, even if the old importer never honours cancellation.
export function createCellLeases({acquire}) {
  if (typeof acquire!=='function') throw TypeError('Missing cell provider');
  let live=new Map(),pending=null,disposed=false;

  async function load(slot) {
    const lease=await acquire(slot.request);
    if (typeof lease?.release!=='function') throw TypeError('Missing cell release');
    if (slot.closed || !lease.root) {
      lease.release();
      if (!slot.closed) throw TypeError('Missing cell root');
      return;
    }
    slot.lease=lease;
  }

  function finish(batch,reason) {
    if (pending!==batch) return;
    if (!reason && batch.admit) {
      try {
        if (batch.admit(entries(batch.slots))!==true) reason='budget_exceeded';
      } catch { reason='admission_failed'; }
    }
    if (pending!==batch) return;
    pending=null;
    const previous=live;
    if (!reason) live=batch.slots;
    try {
      close(reason?batch.slots:previous,live);
      batch.resolve(reason?fail(reason):{ok:true,entries:entries(live)});
    } catch (error) { batch.reject(error); }
  }

  async function sync(requests,admit) {
    if (disposed) return fail('disposed');
    if (admit!==undefined && typeof admit!=='function') throw TypeError('Invalid cell admission');
    let rows;
    try { rows=normalize(requests); } catch { return fail('invalid_request'); }
    const previous=pending,slots=new Map();
    for (const row of rows) {
      const id=row.request.id,old=live.get(id),loading=previous?.slots.get(id);
      slots.set(id,old?.key===row.key?old:loading?.key===row.key?loading:row);
    }
    const batch={slots,admit};
    const result=new Promise((resolve,reject)=>Object.assign(batch,{resolve,reject}));
    pending=batch;
    if (previous) {
      previous.resolve(fail('stale_revision'));
      try { close(previous.slots,live,slots); }
      catch (error) {
        if (pending===batch) {
          pending=null;
          const errors=[error];
          try { close(slots,live); } catch (e) { errors.push(e); }
          batch.reject(new AggregateError(errors,'Failed to replace pending cells'));
        }
        return result;
      }
    }
    const jobs=[];
    for (const slot of slots.values()) {
      if (pending!==batch) break;
      slot.job ??=load(slot);
      jobs.push(slot.job);
    }
    Promise.all(jobs).then(()=>finish(batch),()=>finish(batch,'load_failed'));
    return result;
  }

  function cancel() {
    if (pending) finish(pending,'stale_revision');
  }

  function dispose() {
    if (disposed) return;
    disposed=true;
    const old=live,loading=pending;
    live=new Map();
    pending=null;
    loading?.resolve(fail('disposed'));
    try { if (loading) close(loading.slots,live); }
    finally { close(old,live); }
  }
  return Object.freeze({sync,current:()=>entries(live),cancel,dispose});
}
