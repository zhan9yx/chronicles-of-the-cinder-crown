import * as THREE from 'three';
import { MicroVoxelVolume, buildVoxelMeshGroup } from '../../engine/VoxelMesherAndShaders.js';

// The horizon renderer supplies the lower ground and the water. Draw only the
// raised rock per 16 m tile. An arriving detailed tile supplants its own proxy
// immediately, without hiding the neighbouring half of the formation.
export function buildWonderRelief(field, materials) {
  const { plan, min, max } = field;
  const group = new THREE.Group();
  group.name = 'geological_wonder_' + plan.id;
  group.userData = { wonderId: plan.id, seed: plan.seed, isExpansionTerrain: true };
  const floor = Math.floor(min[1]);
  const dispose = () => group.traverse(node => node.geometry?.dispose());
  try {
    for (const key of field.chunks) {
      const [cx, cz] = key.split(',').map(Number);
      const volume = new MicroVoxelVolume(16, Math.ceil(max[1]) - floor, 16);
      let count = 0;
      for (let x = 0; x < 16; x++) {
        for (let z = 0; z < 16; z++) {
          const col = field.column(cx * 16 + x + 0.5, cz * 16 + z + 0.5);
          if (!col) continue;
          for (const run of col.runs) {
            const bottom = Math.max(run.bottomY, Math.min(col.baseY, col.groundY));
            if (run.topY - bottom < 0.5) continue;
            for (let y = Math.floor(bottom); y < Math.round(run.topY); y++) {
              const band = run.bands.findLast(b => b.y <= y + 0.5) ?? run.bands[0];
              volume.data[volume.index(x, y - floor, z)] = band.color;
              count++;
            }
          }
        }
      }
      if (!count) continue;
      const tile = buildVoxelMeshGroup(volume, 1, { x: cx * 16, y: floor, z: cz * 16 }, materials);
      tile.userData.chunkKey = key;
      group.add(tile);
    }
    return {
      instantiate() {
        const instance = group.clone();
        return { group: instance, dispose: () => instance.removeFromParent() };
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
