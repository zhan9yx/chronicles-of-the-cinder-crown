import { DEFAULT_MIN_GROUND_NORMAL_Y, SURFACE_CELL_SIZE_M as step, SurfaceFlags,
  SurfaceKind, SURFACE_CODE_BY_KIND } from '../../physics/SurfaceRegistry.js';

// Work on a local copy. MacroWorldGraph's 66x66 scratch buffers are shared by
// other chunks and can also be visible to another director with a different save.
export function paintWonderChunk(field, painter, samples, subsea) {
  if (!field) return samples;
  const grid = samples.isTypedGrid ? { ...samples, heights: samples.heights.slice(),
    waterYs: samples.waterYs.slice(), flags: samples.flags.slice() } : samples.slice();
  grid.wonder = field;
  grid.columns = new Array(4096);
  const { data, vol, minX, minZ } = painter;
  const bottom = Math.max(-subsea.sy, field.min[1] / step);
  const top = Math.min(vol.sy, field.max[1] / step);
  // The halo is shared by adjacent water meshes. Quantise the solid once. Keep
  // the actual waterline so a step in the bed never creates a step in the river.
  for (let z = -1; z <= 64; z++) {
    for (let x = -1; x <= 64; x++) {
      const col = field.column(minX + (x + 0.5) * step, minZ + (z + 0.5) * step);
      if (!col) continue;
      const k = (z + 1) * 66 + x + 1;
      const wet = col.waterY !== null;
      if (grid.isTypedGrid) {
        grid.heights[k] = col.groundY;
        grid.flags[k] = (grid.flags[k] & ~3) | Number(wet);
        grid.waterYs[k] = col.waterY ?? col.groundY;
      } else {
        grid[k] = { ...grid[k], height: col.groundY, isWater: wet,
          waterY: col.waterY ?? col.groundY, isWaterfall: false };
      }
      if (x < 0 || z < 0 || x >= 64 || z >= 64) continue;
      const index = 64 * z + x;
      grid.columns[index] = col;
      if (col.groundY <= 0 && !painter.hasSubseaVoxels) {
        subsea.data.fill(0);
        painter.hasSubseaVoxels = true;
      }
      const lo = Math.min(bottom, Math.floor(col.baseY / step) - 2);
      const hi = Math.max(top, painter.maxWrittenY + 1);
      for (let y = Math.max(0, lo); y < hi; y++) data[y * 4096 + index] = 0;
      if (painter.hasSubseaVoxels && lo < 0) {
        for (let y = Math.max(0, lo + subsea.sy); y < subsea.sy; y++) subsea.data[y * 4096 + index] = 0;
      }
      for (const run of col.runs) {
        for (let i = 0; i < run.bands.length; i++) {
          const { y, color } = run.bands[i];
          const end = (run.bands[i + 1]?.y ?? run.topY) / step;
          for (let vy = Math.max(y / step, -subsea.sy); vy < end; vy++) {
            if (vy >= 0) data[vy * 4096 + index] = color;
            else if (painter.hasSubseaVoxels) subsea.data[(vy + subsea.sy) * 4096 + index] = color;
          }
        }
      }
      painter._noteY(Math.max(0, lo), col.runs.at(-1).topY / step - 1);
    }
  }
  return grid;
}

// Preserve the terrain streamer's own CSR, including the separate water span
// under a roof. An overhanging rock is outdoor terrain, never an indoor floor.
export function applyWonderNormals(grid, pack) {
  if (!grid.wonder) return;
  const normals = new Float32Array(pack.topY.length * 3);
  for (let i = 0; i < pack.topY.length; i++) normals[3 * i + 1] = 1;
  for (let i = 0; i < grid.columns.length; i++) {
    const col = grid.columns[i];
    if (!col) continue;
    for (let j = pack.offsets[i]; j < pack.offsets[i + 1]; j++) {
      if (pack.flags[j] & SurfaceFlags.WATER) continue;
      const run = col.runs.find(r => r.topY === pack.topY[j]);
      if (!run) continue;
      normals.set(run.normal, 3 * j);
      if (pack.flags[j] & SurfaceFlags.INDOOR) {
        pack.flags[j] &= ~SurfaceFlags.INDOOR;
        pack.kindCodes[j] = SURFACE_CODE_BY_KIND[SurfaceKind.TERRAIN];
      }
      if (run.normal[1] < DEFAULT_MIN_GROUND_NORMAL_Y || pack.headroomM[j] < 1.75) {
        pack.flags[j] &= ~SurfaceFlags.WALKABLE;
      }
    }
  }
  pack.normals = normals;
}
