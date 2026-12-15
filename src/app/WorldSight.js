// Anchor points are on the floor. Test chest-to-chest so the ground itself
// cannot occlude every query. Authoritative spatial queries take precedence.
export function worldSight(game,from,to,override=game.worldPorts?.visible) {
  if (!from || !to) return false;
  const visible=override?.(from,to);
  if (typeof visible==='boolean') return visible;
  const raised=p=>({x:p.x,y:(p.y ?? 0)+1.25,z:p.z});
  const a=raised(from),b=raised(to);
  if (game.spatialWorld?.hasLineOfSight) return game.spatialWorld.hasLineOfSight(a,b);
  const graph=game.worldDirector?.macroGraph ?? game.macroGraph;
  if (!graph?.sampleMacro) return true;
  for (let i=1;i<8;i++) {
    const t=i/8;
    if (graph.sampleMacro(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t).height>a.y+(b.y-a.y)*t) return false;
  }
  return true;
}
