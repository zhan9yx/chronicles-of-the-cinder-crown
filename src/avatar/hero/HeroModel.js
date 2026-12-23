import { buildHeroBody } from './HeroBody.js';
import { buildHeroOutfit } from './HeroOutfits.js';
import { fitHeroOutfit, solveHeroDrape } from './HeroFit.js';
import { buildSegmentMeshes, poseSegments } from './HeroMesh.js';
import { heroPose } from './HeroPose.js';

export function buildHeroModel(id = 'lion', options = {}) {
  if (!['base', 'lion', 'ranger'].includes(id)) throw new RangeError('Unknown hero outfit: ' + id);
  const body = options.body ?? buildHeroBody({ ears: id === 'ranger' ? 'feline' : 'human', ...options.appearance });
  const garments = options.garments ?? (id === 'base' ? [] : buildHeroOutfit(id, body));
  const fitted = fitHeroOutfit(body, garments);
  const group = buildSegmentMeshes(fitted);
  group.name = 'hero_wardrobe_' + id;
  const cache = new Map();
  let disposed = false;
  function pose(name = 'neutral') {
    if (disposed) throw new Error('Hero model already disposed');
    const matrices = heroPose(body.cage, name);
    let drape = cache.get(name);
    if (!drape) {
      drape = solveHeroDrape(fitted, matrices);
      if (typeof name === 'string') cache.set(name, drape);
    }
    poseSegments(group, matrices, drape);
    return matrices;
  }
  pose();
  return {
    body, garments, fitted, group, pose,
    dispose() {
      if (disposed) return;
      disposed = true;
      const material = group.children[0]?.material;
      for (const mesh of group.children) {
        mesh.skeleton?.dispose();
        mesh.geometry.dispose();
      }
      material?.dispose();
      group.clear();
      cache.clear();
    },
  };
}
