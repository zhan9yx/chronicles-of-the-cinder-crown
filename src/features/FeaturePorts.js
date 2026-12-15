// Trusted feature code only. Never register handlers from assets, saves or packets.
// Caller supplies a scoped context and only grants command types to their host owner.
export function bindFeaturePorts(ctx,ports) {
  const {featureId,sessionId,resources,events,commandBus,worldTickScheduler:scheduler}=ctx;
  const {version,commands={},listeners={},ticks=[]}=ports;
  if (!featureId || !sessionId || resources?.disposed || version!==1 ||
      Object.keys(ports).some(k=>!['version','commands','listeners','ticks'].includes(k)) ||
      !Array.isArray(ticks) || [commands,listeners].some(o=>!o || Object.getPrototypeOf(o)!==Object.prototype))
    throw TypeError('Invalid feature ports '+featureId);
  const owner='feature:'+sessionId+':'+featureId;
  const stack=[];
  function release() {
    const errors=[];
    while (stack.length) {
      try { stack.pop()(); } catch (e) { errors.push(e); }
    }
    if (errors.length) throw new AggregateError(errors,'Failed to detach '+owner);
  }
  try {
    for (const [type,handler] of Object.entries(commands)) {
      if (!ctx.commandGrants?.has(type) || commandBus?.sessionId!==sessionId)
        throw Error('Command not granted '+type);
      stack.push(commandBus.registerHandler(type,handler,owner));
    }
    for (const [type,listener] of Object.entries(listeners)) {
      if (type==='*' || (events?.sessionId && events.sessionId!=='default' && events.sessionId!==sessionId)) throw Error('Invalid event '+type);
      const off=events.subscribe(type,listener,owner);
      if (typeof off!=='function' || off.active===false) throw Error('Inactive listener '+type);
      stack.push(off);
    }
    for (const spec of ticks) {
      if (!scheduler || scheduler.disposed || !/^[a-z][a-z0-9_]*$/.test(spec.id??'') ||
          !Number.isFinite(spec.interval) || spec.interval<0) throw Error('Invalid tick '+spec.id);
      const id=owner+':'+spec.id;
      if (scheduler.hasSystem(id)) throw Error('Tick already owned '+id);
      const record=scheduler.register({...spec,id});
      stack.push(()=>{ if (scheduler.getSystem(id)===record) scheduler.unregister(id); });
    }
    if (resources?.onDispose) stack.push(resources.onDispose(release));
    return release;
  } catch (e) {
    release();
    throw e;
  }
}
