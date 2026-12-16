import { desktopProfiles, measureRenderCost } from '../DesktopRenderBudgetManager.js';

const metrics=['vertices','triangles','calls','shadows','rigs','bytes','residentBytes'];

function meshVisible(node) {
  for (let p=node;p;p=p.parent) if (p.visible===false) return false;
  return (!node.isInstancedMesh || node.count>0) && (Array.isArray(node.material) ?
    node.geometry.groups.some(g=>node.material[g.materialIndex]?.visible!==false) : node.material?.visible!==false);
}

// Count every instance's draw work but only one copy of any backing store.
// Resident bytes include inactive LODs and instance transforms. Textures,
// driver-side allocations and GPU timings require separate device evidence.
export function measureProxyCost({roots,caps=desktopProfiles.balanced}) {
  if (!Array.isArray(roots) || !caps || !metrics.every(k=>caps[k]===undefined ||
      Number.isFinite(caps[k]) && caps[k]>=0)) throw TypeError('Invalid render budget');
  const resident=new Set(),seen=new Set(),meshes=[],rigs=new Set();
  let residentBytes=0;
  function add(attr) {
    const buffer=attr?.array?.buffer;
    if (buffer && !resident.has(buffer)) {
      resident.add(buffer);
      residentBytes+=buffer.byteLength;
    }
  }
  for (const root of roots) {
    if (!root?.isObject3D) throw TypeError('Invalid render root');
    root.traverse(node=>{
      if (!node.isMesh || seen.has(node)) return;
      seen.add(node);
      for (const attribute of Object.values(node.geometry.attributes)) add(attribute);
      add(node.geometry.index);
      add(node.instanceMatrix);
      add(node.instanceColor);
      if (!meshVisible(node)) return;
      if (node.isSkinnedMesh && node.skeleton) rigs.add(node.skeleton);
      meshes.push(node);
    });
  }
  // A filtered traversal leaves real scene parenting and visibility intact.
  const frame=measureRenderCost({traverse:visit=>meshes.forEach(visit)});
  const cost={vertices:frame.vertices,triangles:frame.triangles,calls:frame.calls,
    shadows:frame.shadows,rigs:rigs.size,bytes:frame.bytes,residentBytes};
  const exceeded=metrics.filter(k=>caps[k]!==undefined && cost[k]>caps[k]);
  return {cost,exceeded,residentBytes};
}
