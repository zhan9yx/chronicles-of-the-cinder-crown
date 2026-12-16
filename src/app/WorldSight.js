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
    const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
    const ground=game.worldDirector?.sampleWorldTerrainAt?.(x,z)??graph.sampleMacro(x,z);
    if (ground.height>a.y+(b.y-a.y)*t) return false;
  }
  return true;
}
