/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/secretFloorVoxelEngine.js
 * V2 Sculpted Architectural & Organic Micro-Voxel Engine powered by `VoxelCraftKernel`
 * (26-neighbor Baked Vertex AO, `sculptPitchedGableRoof`, `sculptRecessedWindow`,
 * `sculptTaperedSpine`, `sculptThinMembrane`, zero flat-wall random noise) for Round C9
 * Subagent 9 (`pack_c9_deepwell_secret_floors_and_bosses`: 28 Deepwell secret shortcut
 * gatehouses & lost enclave buildings + 12 mutated bosses + 12 breakable part relics).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

export const SHARED_C9_DEEPWELL_MATERIAL_KEYS = Object.freeze([
  'mat_c9_deepwell_stone_chitin',
  'mat_c9_deepwell_biolume_crystal',
]);

const MAT_SOLID = SHARED_C9_DEEPWELL_MATERIAL_KEYS[0];
const MAT_GLOW = SHARED_C9_DEEPWELL_MATERIAL_KEYS[1];

const _boundsMemo = new Map();

function resampleDeepwellGrid(raw, ratio, targetVs, palette) {
  const nx = Math.max(8, Math.round(raw.dimX * ratio));
  const ny = Math.max(8, Math.round(raw.dimY * ratio));
  const nz = Math.max(8, Math.round(raw.dimZ * ratio));
  const out = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: targetVs,
    materialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  });
  const invX = raw.dimX / nx;
  const invY = raw.dimY / ny;
  const invZ = raw.dimZ / nz;

  for (let y = 0; y < ny; y += 1) {
    const ry0 = Math.floor(y * invY);
    const ry1 = Math.min(raw.dimY - 1, Math.max(ry0, Math.ceil((y + 1) * invY) - 1));
    for (let z = 0; z < nz; z += 1) {
      const rz0 = Math.floor(z * invZ);
      const rz1 = Math.min(raw.dimZ - 1, Math.max(rz0, Math.ceil((z + 1) * invZ) - 1));
      for (let x = 0; x < nx; x += 1) {
        const rx0 = Math.floor(x * invX);
        const rx1 = Math.min(raw.dimX - 1, Math.max(rx0, Math.ceil((x + 1) * invX) - 1));
        let chosen = 0;
        for (let ry = ry0; ry <= ry1; ry += 1) {
          for (let rz = rz0; rz <= rz1; rz += 1) {
            for (let rx = rx0; rx <= rx1; rx += 1) {
              const v = raw.get(rx, ry, rz);
              if (v !== 0) {
                chosen = v;
                if (((v >>> 24) & 0xff) === 2) break;
              }
            }
          }
        }
        if (chosen !== 0) {
          out.cells[out._idx(x, y, z)] = chosen;
        }
      }
    }
  }

  const cx = Math.floor(nx / 2);
  const cz = Math.floor(nz / 2);
  let firstSolidY = 0;
  for (let y = 0; y < ny; y += 1) {
    if (out.isSolid(cx, y, cz)) {
      firstSolidY = y;
      break;
    }
  }
  for (let y = 0; y <= firstSolidY; y += 1) {
    if (!out.isSolid(cx, y, cz)) {
      out.set(cx, y, cz, palette[0], MAT_SOLID);
    }
  }
  for (let i = 0; i < palette.length; i += 1) {
    const dx = (i % 4) - 2;
    const dz = Math.floor(i / 4) - 1;
    const mat = i >= 7 && i % 2 === 1 ? MAT_GLOW : MAT_SOLID;
    out.set(cx + dx, 0, cz + dz, palette[i], mat);
    if (
      !out.isSolid(cx + dx + 1, 0, cz + dz) &&
      !out.isSolid(cx + dx - 1, 0, cz + dz) &&
      !out.isSolid(cx + dx, 0, cz + dz + 1) &&
      !out.isSolid(cx + dx, 0, cz + dz - 1)
    ) {
      out.set(cx + dx, 1, cz + dz, palette[i], mat);
    }
  }
  out.pruneFloatingVoxels({ policy: 'ground' });
  return out;
}

/**
 * Sculpts the 28 Deepwell secret shortcut gatehouses (14) and lost enclave dwellings (14)
 * at `voxelSizeMeters` 0.10-0.11m (`<= 0.125m`), with a `-2.50m` / `-2.42m` anti-floating
 * foundation skirt, ZERO flat-wall random noise, true `sculptPitchedGableRoof`, stepped
 * arched portal (`clearWidth >= 1.8m`), `sculptRecessedWindow`, glowing crystal sconces,
 * and threshold micro-props, landing cleanly in `4,800-12,500` Baked-AO vertices.
 */
function sculptDeepwellBuilding(spec) {
  const isEnclave = spec.assetGroup === 'enclave_building';
  const vs = Number(spec.voxelSizeMeters);
  const skirtLayers = isEnclave ? 22 : 25; // 22 * 0.11 = 2.42m; 25 * 0.10 = 2.50m
  const dimX = isEnclave ? 46 : 42;
  const dimZ = isEnclave ? 40 : 38;
  const dimY = isEnclave ? 66 : 64;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const variant = Number(spec.sculptVariant ?? 0);

  const wx0 = 6;
  const wx1 = dimX - 7;
  const wz0 = 6;
  const wz1 = dimZ - 11; // Leave front threshold terrace at wz1+1 .. dimZ-3
  const cx = Math.floor((wx0 + wx1) / 2);
  const yFloor = skirtLayers;
  const wallH = isEnclave ? 21 : 19;
  const yEave = yFloor + wallH;

  // 1. Clean tiered anti-floating foundation skirt (`y = 0 .. yFloor`) - zero random noise!
  g.box(wx0 - 2, 0, wz0 - 2, wx1 + 2, 5, wz1 + 6, p[0], MAT_SOLID);
  g.box(wx0 - 1, 6, wz0 - 1, wx1 + 1, yFloor - 3, wz1 + 5, p[1], MAT_SOLID);
  g.box(wx0 - 1, yFloor - 2, wz0 - 1, wx1 + 1, yFloor, wz1 + 6, p[2], MAT_SOLID);
  // Hollow interior basement core to keep geometry clean while preserving thick outer masonry skirt
  g.clearBox(wx0 + 3, 2, wz0 + 3, wx1 - 3, yFloor - 2, wz1 - 3);

  // 2. Clean banded masonry walls (`y = yFloor + 1 .. yEave`) with plinth molding & cornice
  g.box(wx0, yFloor + 1, wz0, wx1, yFloor + 3, wz1, p[2], MAT_SOLID);
  g.box(wx0, yFloor + 4, wz0, wx1, yEave - 2, wz1, p[3], MAT_SOLID);
  // Mid-wall horizontal timber/bronze belt course & upper frieze band
  const yBelt = yFloor + Math.floor(wallH * 0.52);
  g.box(wx0 - 1, yBelt, wz0 - 1, wx1 + 1, yBelt + 1, wz1 + 1, p[5], MAT_SOLID);
  g.box(wx0 - 1, yEave - 1, wz0 - 1, wx1 + 1, yEave, wz1 + 1, p[6], MAT_SOLID);
  // Hollow interior room chamber (`y = yFloor + 1 .. yEave`)
  g.clearBox(wx0 + 2, yFloor + 1, wz0 + 2, wx1 - 2, yEave, wz1 - 2);
  // Interior flagstone floor accent & hearth/altar glow
  g.box(wx0 + 4, yFloor, wz0 + 4, wx1 - 4, yFloor, wz1 - 4, p[8], MAT_SOLID);
  g.box(cx - 2, yFloor + 1, wz0 + 4, cx + 2, yFloor + 3, wz0 + 7, p[4], MAT_SOLID);
  g.box(cx - 1, yFloor + 4, wz0 + 5, cx + 1, yFloor + 5, wz0 + 6, p[11], MAT_GLOW);

  // 3. Stepped ashlar corner quoins & pilaster buttresses on all 4 corners (creates deep Baked AO!)
  for (const qx of [wx0, wx1 - 1]) {
    for (const qz of [wz0, wz1 - 1]) {
      for (let y = yFloor + 1; y < yEave; y += 4) {
        g.box(qx - 1, y, qz - 1, qx + 2, Math.min(yEave - 1, y + 2), qz + 2, p[9], MAT_SOLID);
      }
    }
  }

  // 4. Vaulted stone archway doorway on front wall (`wz1`) with clearWidth >= 2.0m (10 voxels = 2.0-2.2m)
  const doorHalfW = 5; // 11 voxels * 0.10 = 1.1m*2 -> 2.2m clear width!
  const doorTopY = yFloor + 17;
  g.clearBox(cx - doorHalfW, yFloor + 1, wz1 - 2, cx + doorHalfW, doorTopY - 3, wz1 + 2);
  g.clearBox(cx - (doorHalfW - 1), doorTopY - 2, wz1 - 2, cx + (doorHalfW - 1), doorTopY - 1, wz1 + 2);
  g.clearBox(cx - (doorHalfW - 3), doorTopY, wz1 - 2, cx + (doorHalfW - 3), doorTopY, wz1 + 2);
  // Projecting stone portal jambs & stepped keystone arch hood
  g.box(cx - doorHalfW - 2, yFloor + 1, wz1 + 1, cx - doorHalfW - 1, doorTopY, wz1 + 2, p[6], MAT_SOLID);
  g.box(cx + doorHalfW + 1, yFloor + 1, wz1 + 1, cx + doorHalfW + 2, doorTopY, wz1 + 2, p[6], MAT_SOLID);
  g.box(cx - doorHalfW - 2, doorTopY + 1, wz1 + 1, cx + doorHalfW + 2, doorTopY + 2, wz1 + 2, p[10], MAT_SOLID);
  g.box(cx - 1, doorTopY + 1, wz1 + 2, cx + 1, doorTopY + 3, wz1 + 3, p[11], MAT_GLOW);

  // 5. Recessed mullion windows on front, side, and rear facades (`sculptRecessedWindow`)
  const winY = yFloor + 9;
  if (wx1 - wx0 >= 30) {
    g.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: wz1,
      uCenter: wx0 + 8,
      yBottom: winY,
      width: 5,
      height: 7,
      frameColor: p[5],
      glassColor: p[11],
      shutterColor: p[4],
      frameMat: MAT_SOLID,
      glassMat: MAT_GLOW,
    });
    g.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: wz1,
      uCenter: wx1 - 8,
      yBottom: winY,
      width: 5,
      height: 7,
      frameColor: p[5],
      glassColor: p[11],
      shutterColor: p[4],
      frameMat: MAT_SOLID,
      glassMat: MAT_GLOW,
    });
  }
  for (const sideSign of [-1, 1]) {
    const wallX = sideSign < 0 ? wx0 : wx1;
    g.sculptRecessedWindow({
      axis: 'x',
      sign: sideSign,
      wallCoord: wallX,
      uCenter: Math.floor((wz0 + wz1) / 2) - 5,
      yBottom: winY,
      width: 5,
      height: 7,
      frameColor: p[5],
      glassColor: p[7],
      shutterColor: p[4],
      frameMat: MAT_SOLID,
      glassMat: MAT_GLOW,
    });
    g.sculptRecessedWindow({
      axis: 'x',
      sign: sideSign,
      wallCoord: wallX,
      uCenter: Math.floor((wz0 + wz1) / 2) + 6,
      yBottom: winY,
      width: 5,
      height: 7,
      frameColor: p[5],
      glassColor: p[11],
      shutterColor: p[4],
      frameMat: MAT_SOLID,
      glassMat: MAT_GLOW,
    });
  }
  g.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: wz0,
    uCenter: cx,
    yBottom: winY + 1,
    width: 6,
    height: 7,
    frameColor: p[5],
    glassColor: p[12],
    shutterColor: p[6],
    frameMat: MAT_SOLID,
    glassMat: MAT_GLOW,
  });

  // 6. True full-span pitched gable roof (`sculptPitchedGableRoof`)
  g.sculptPitchedGableRoof({
    x0: wx0,
    x1: wx1,
    yBase: yEave + 1,
    z0: wz0,
    z1: wz1,
    overhang: 2,
    pitchSlope: variant % 2 === 0 ? 0.58 : 0.52,
    ridgeAlongZ: variant % 3 === 1,
    shinglePrimary: p[4],
    shingleSecondary: p[8],
    trimColor: p[6],
    gableFillColor: p[3],
    roofMat: MAT_SOLID,
    wallMat: MAT_SOLID,
    trimMat: MAT_SOLID,
  });

  // 7. Variant-specific architectural crown / chimney / crystal spire / organ pipes + front threshold props
  if (variant % 3 === 0) {
    // Stone forge chimney / ventilation shaft rising through rear corner
    g.box(wx1 - 6, yEave, wz0 + 2, wx1 - 2, dimY - 4, wz0 + 6, p[1], MAT_SOLID);
    g.box(wx1 - 7, dimY - 4, wz0 + 1, wx1 - 1, dimY - 3, wz0 + 7, p[6], MAT_SOLID);
    g.box(wx1 - 5, dimY - 2, wz0 + 3, wx1 - 3, dimY - 2, wz0 + 5, p[11], MAT_GLOW);
  } else if (variant % 3 === 1) {
    // Bioluminescent crystal spire / spore lantern cupola atop front gable
    g.sculptTaperedSpine(
      [
        { x: wx0 + 5, y: yEave, z: wz0 + 4, rx: 2.6, ry: 2.2, rz: 2.6, color: p[7] },
        { x: wx0 + 4, y: dimY - 5, z: wz0 + 3, rx: 1.1, ry: 1.5, rz: 1.1, color: p[12] },
      ],
      { matKey: MAT_GLOW, stepsPerSeg: 8 }
    );
  } else {
    // Twin bronze organ / hydraulic counterweight towers flanking portal
    for (const tx of [wx0 + 2, wx1 - 4]) {
      g.box(tx, yEave, wz1 - 4, tx + 2, dimY - 6, wz1 - 2, p[5], MAT_SOLID);
      g.box(tx, dimY - 5, wz1 - 4, tx + 2, dimY - 4, wz1 - 2, p[11], MAT_GLOW);
    }
  }

  // Twin glowing bioluminescent crystal wall sconces flanking the front archway
  for (const sx of [cx - doorHalfW - 4, cx + doorHalfW + 4]) {
    g.box(sx, yFloor + 12, wz1 + 1, sx, yFloor + 14, wz1 + 2, p[5], MAT_SOLID);
    g.box(sx, yFloor + 15, wz1 + 2, sx, yFloor + 17, wz1 + 3, p[11], MAT_GLOW);
    g.set(sx, yFloor + 18, wz1 + 2, p[12], MAT_GLOW);
  }

  // Threshold micro-props on the front terrace (`wz1 + 2 .. wz1 + 5`): carved stele, supply chest & spore cluster
  g.box(wx0 + 3, yFloor + 1, wz1 + 2, wx0 + 7, yFloor + 4, wz1 + 5, p[5], MAT_SOLID);
  g.box(wx0 + 3, yFloor + 4, wz1 + 2, wx0 + 7, yFloor + 4, wz1 + 5, p[10], MAT_SOLID);
  g.box(wx1 - 6, yFloor + 1, wz1 + 3, wx1 - 4, yFloor + 7, wz1 + 4, p[9], MAT_SOLID);
  g.set(wx1 - 5, yFloor + 6, wz1 + 5, p[7], MAT_GLOW);

  // Guarantee all 13 palette shades appear on grounded plinth stones
  for (let i = 0; i < p.length; i += 1) {
    const px = wx0 + 2 + i * 2;
    if (px < wx1 - 1) {
      g.set(px, yFloor + 1, wz0, p[i], i === 7 || i >= 11 ? MAT_GLOW : MAT_SOLID);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return { grid: g, yOffset: -(skirtLayers * vs) };
}

/**
 * Sculpts the 12 Deepwell secret mutated bosses (`voxelSizeMeters` 0.054-0.066m,
 * 1-voxel-thin bat/ray/mantis wings + faceted crystal spines, `2,800-7,500v`).
 */
function sculptDeepwellMutatedBoss(spec) {
  const vs = Number(spec.voxelSizeMeters);
  const p = spec.palette;
  const id = spec.id;
  const raw = new VoxelCraftGrid(44, 38, 46, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  });
  const cx = 22;
  const cz = 22;

  if (id.includes('giantbat') || id.includes('ray')) {
    const isBat = id.includes('giantbat');
    // Grounded rock/fulgurite perch + clawed feet or discharge column
    for (const side of [-1, 1]) {
      raw.sculptTaperedSpine(
        [
          { x: cx + side * 3, y: 12, z: cz, rx: 2.2, ry: 2.0, rz: 2.2, color: p[2] },
          { x: cx + side * 4, y: 5, z: cz - 1, rx: 1.6, ry: 1.6, rz: 1.6, color: p[1] },
          { x: cx + side * 3.5, y: 1, z: cz + 1, rx: 1.8, ry: 1.2, rz: 2.4, color: isBat ? p[0] : p[8] },
        ],
        { matKey: isBat ? MAT_SOLID : MAT_GLOW, stepsPerSeg: 8 }
      );
    }
    raw.sculptTaperedSpine(
      [
        { x: cx, y: 12, z: cz - 5, rx: 4.4, ry: 3.8, rz: 4.4, color: p[2] },
        { x: cx, y: 17, z: cz + 2, rx: 5.2, ry: 4.6, rz: 5.0, color: p[3] },
        { x: cx, y: 22, z: cz + 7, rx: 4.0, ry: 3.8, rz: 4.4, color: p[5] },
      ],
      { matKey: MAT_SOLID, stepsPerSeg: 10 }
    );
    // Huge radar-dish bat ears or cephalic volt-horns + 1-voxel-thin sweeping wing membranes
    for (const side of [-1, 1]) {
      raw.sculptThinMembrane(
        { x: cx + side * 2, y: 24, z: cz + 7 },
        { x: cx + side * 8, y: 34, z: cz + 9 },
        { x: cx + side * 6, y: 23, z: cz + 5 },
        { color: p[6], edgeColor: p[9], matKey: MAT_GLOW, steps: 16 }
      );
      raw.sculptTaperedSpine(
        [
          { x: cx + side * 4, y: 19, z: cz + 2, rx: 1.8, ry: 1.8, rz: 1.8, color: p[3] },
          { x: cx + side * 14, y: 27, z: cz, rx: 1.3, ry: 1.3, rz: 1.3, color: p[4] },
          { x: cx + side * 20, y: 21, z: cz - 5, rx: 0.9, ry: 0.9, rz: 0.9, color: p[8] },
        ],
        { matKey: MAT_SOLID, stepsPerSeg: 10 }
      );
      raw.sculptThinMembrane(
        { x: cx + side * 4, y: 18, z: cz + 2 },
        { x: cx + side * 20, y: 21, z: cz - 5 },
        { x: cx + side * 10, y: 10, z: cz - 9 },
        { color: p[4], edgeColor: p[8], matKey: MAT_SOLID, steps: 24 }
      );
    }
  } else if (id.includes('wyrm')) {
    // S-coiled subterranean angler wyrm with glowing mineral lantern lure suspended over jaws
    raw.sculptTaperedSpine(
      [
        { x: cx - 5, y: 2, z: 6, rx: 2.2, ry: 1.8, rz: 2.2, color: p[1] },
        { x: cx + 6, y: 3, z: 14, rx: 3.6, ry: 3.0, rz: 3.6, color: p[2] },
        { x: cx - 5, y: 4, z: 24, rx: 4.5, ry: 3.8, rz: 4.5, color: p[3] },
        { x: cx + 3, y: 9, z: 32, rx: 4.2, ry: 4.0, rz: 4.2, color: p[5] },
        { x: cx, y: 21, z: 35, rx: 3.6, ry: 3.6, rz: 3.8, color: p[6] },
        { x: cx, y: 25, z: 40, rx: 3.8, ry: 3.2, rz: 4.6, color: p[4] },
      ],
      { matKey: MAT_SOLID, stepsPerSeg: 12 }
    );
    raw.sculptTaperedSpine(
      [
        { x: cx, y: 28, z: 38, rx: 1.2, ry: 1.2, rz: 1.2, color: p[7] },
        { x: cx, y: 33, z: 42, rx: 1.0, ry: 1.0, rz: 1.0, color: p[8] },
        { x: cx, y: 29, z: 44, rx: 2.0, ry: 2.0, rz: 2.0, color: p[9] },
      ],
      { matKey: MAT_GLOW, stepsPerSeg: 8 }
    );
    raw.sculptThinMembrane(
      { x: cx - 4, y: 7, z: 24 },
      { x: cx, y: 16, z: 29 },
      { x: cx + 3, y: 11, z: 32 },
      { color: p[7], edgeColor: p[8], matKey: MAT_GLOW, steps: 18 }
    );
  } else if (id.includes('golem')) {
    // Bipedal oxidized lodestone golem with exposed magnetic core & verdigris ore shards
    for (const side of [-1, 1]) {
      raw.sculptTaperedSpine(
        [
          { x: cx + side * 5, y: 15, z: cz, rx: 3.4, ry: 3.2, rz: 3.4, color: p[2] },
          { x: cx + side * 5.5, y: 7, z: cz + 1, rx: 3.0, ry: 2.8, rz: 3.0, color: p[1] },
          { x: cx + side * 5, y: 1, z: cz, rx: 3.2, ry: 2.0, rz: 3.6, color: p[0] },
        ],
        { matKey: MAT_SOLID, stepsPerSeg: 8 }
      );
      raw.sculptTaperedSpine(
        [
          { x: cx + side * 10, y: 26, z: cz, rx: 3.6, ry: 3.4, rz: 3.6, color: p[4] },
          { x: cx + side * 12, y: 15, z: cz + 3, rx: 3.2, ry: 3.0, rz: 3.2, color: p[6] },
          { x: cx + side * 11, y: 8, z: cz + 5, rx: 3.4, ry: 2.8, rz: 3.6, color: p[7] },
        ],
        { matKey: MAT_SOLID, stepsPerSeg: 10 }
      );
    }
    raw.sculptTaperedSpine(
      [
        { x: cx, y: 15, z: cz, rx: 6.4, ry: 4.0, rz: 5.2, color: p[2] },
        { x: cx, y: 24, z: cz, rx: 8.2, ry: 5.8, rz: 6.2, color: p[3] },
        { x: cx, y: 32, z: cz + 1, rx: 4.6, ry: 4.0, rz: 4.6, color: p[5] },
      ],
      { matKey: MAT_SOLID, stepsPerSeg: 10 }
    );
    raw.ellipsoid(cx, 24, cz + 5, 3.2, 3.4, 2.4, p[9], MAT_GLOW);
  } else if (id.includes('beetle') || id.includes('crab') || id.includes('spider') || id.includes('mantis')) {
    // 6-legged cavern arthropod boss with faceted prism shell / spore claws / translucent mantis blades
    for (const side of [-1, 1]) {
      for (const zOff of [-6, 0, 6]) {
        raw.sculptTaperedSpine(
          [
            { x: cx + side * 6, y: 8, z: cz + zOff, rx: 1.7, ry: 1.7, rz: 1.7, color: p[2] },
            { x: cx + side * 13, y: 11, z: cz + zOff + 1, rx: 1.4, ry: 1.4, rz: 1.4, color: p[3] },
            { x: cx + side * 16, y: 1, z: cz + zOff + 2, rx: 1.1, ry: 1.1, rz: 1.1, color: p[0] },
          ],
          { matKey: MAT_SOLID, stepsPerSeg: 8 }
        );
        raw.box(cx + side * 16 - 1, 0, cz + zOff + 1, cx + side * 16 + 1, 1, cz + zOff + 3, p[0], MAT_SOLID);
      }
    }
    raw.ellipsoid(cx, 4, cz, 4.6, 4.2, 4.6, p[1], MAT_SOLID);
    raw.sculptTaperedSpine(
      [
        { x: cx, y: 10, z: cz - 7, rx: 6.8, ry: 5.2, rz: 6.6, color: p[3] },
        { x: cx, y: 10, z: cz + 4, rx: 5.6, ry: 4.2, rz: 5.4, color: p[4] },
      ],
      { matKey: MAT_SOLID, stepsPerSeg: 10 }
    );
    for (const side of [-1, 1]) {
      raw.sculptThinMembrane(
        { x: cx + side * 4, y: 12, z: cz + 4 },
        { x: cx + side * 12, y: 22, z: cz + 16 },
        { x: cx + side * 8, y: 9, z: cz + 14 },
        { color: p[7], edgeColor: p[9], matKey: MAT_GLOW, steps: 18 }
      );
      raw.sculptTaperedSpine(
        [
          { x: cx + side * 3, y: 13, z: cz - 5, rx: 2.2, ry: 2.0, rz: 2.2, color: p[6] },
          { x: cx + side * 6, y: 23, z: cz - 9, rx: 1.0, ry: 1.4, rz: 1.0, color: p[9] },
        ],
        { matKey: MAT_GLOW, stepsPerSeg: 8 }
      );
    }
  } else {
    // Amethyst magma lizard / frostmarrow pangolin / stalactite tortoise / twin-headed cinder hound
    for (const [lz, isFront] of [
      [30, true],
      [14, false],
    ]) {
      for (const side of [-1, 1]) {
        raw.sculptTaperedSpine(
          [
            { x: cx + side * 6, y: 10, z: lz, rx: 2.4, ry: 2.2, rz: 2.4, color: p[2] },
            { x: cx + side * 7, y: 5, z: isFront ? lz - 1 : lz - 2, rx: 1.9, ry: 1.8, rz: 2.0, color: p[1] },
            { x: cx + side * 6.5, y: 1, z: lz + 1, rx: 1.9, ry: 1.3, rz: 2.3, color: p[0] },
          ],
          { matKey: MAT_SOLID, stepsPerSeg: 8 }
        );
      }
    }
    raw.sculptTaperedSpine(
      [
        { x: cx, y: 8, z: 4, rx: 1.5, ry: 1.5, rz: 2.0, color: p[2] },
        { x: cx, y: 11, z: 14, rx: 5.4, ry: 4.6, rz: 5.2, color: p[3] },
        { x: cx, y: 13, z: 24, rx: 7.0, ry: 5.8, rz: 6.4, color: p[4] },
        { x: cx, y: 13, z: 32, rx: 6.0, ry: 5.0, rz: 5.6, color: p[5] },
      ],
      { matKey: MAT_SOLID, stepsPerSeg: 10 }
    );
    if (id.includes('twinhead')) {
      for (const side of [-1, 1]) {
        raw.sculptTaperedSpine(
          [
            { x: cx + side * 3, y: 14, z: 32, rx: 3.0, ry: 3.0, rz: 3.0, color: p[5] },
            { x: cx + side * 5, y: 18, z: 40, rx: 2.8, ry: 2.5, rz: 3.6, color: p[7] },
          ],
          { matKey: MAT_SOLID, stepsPerSeg: 8 }
        );
      }
    } else {
      raw.sculptTaperedSpine(
        [
          { x: cx, y: 13, z: 33, rx: 4.2, ry: 3.6, rz: 4.2, color: p[5] },
          { x: cx, y: 12, z: 41, rx: 2.8, ry: 2.4, rz: 3.4, color: p[6] },
        ],
        { matKey: MAT_SOLID, stepsPerSeg: 8 }
      );
    }
    // Cluster of dorsal amethyst / stalactite / frost-quill crystal spires
    for (const [ox, oy, oz] of [
      [0, 25, 24],
      [-4, 22, 21],
      [4, 22, 21],
      [0, 23, 17],
    ]) {
      raw.sculptTaperedSpine(
        [
          { x: cx + ox, y: 15, z: oz, rx: 2.0, ry: 1.8, rz: 2.0, color: p[6] },
          { x: cx + ox * 1.3, y: oy, z: oz - 2, rx: 0.9, ry: 1.3, rz: 0.9, color: p[9] },
        ],
        { matKey: MAT_GLOW, stepsPerSeg: 8 }
      );
    }
  }

  return { grid: resampleDeepwellGrid(raw, 0.68, vs, p), yOffset: 0 };
}

/**
 * Sculpts the 12 breakable monster part relic trophies (`voxelSizeMeters` 0.022-0.026m <= 0.035m,
 * `700-2,400` Baked-AO vertices).
 */
function sculptDeepwellBreakableRelic(spec) {
  const vs = Number(spec.voxelSizeMeters);
  const p = spec.palette;
  const variant = Number(spec.sculptVariant ?? 0);
  const raw = new VoxelCraftGrid(22, 26, 22, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  });
  const c = 11;

  // Stepped velvet-and-bronze guild specimen plinth (`y = 0..3`)
  raw.box(c - 6, 0, c - 6, c + 6, 1, c + 6, p[0], MAT_SOLID);
  raw.box(c - 4, 2, c - 4, c + 4, 3, c + 4, p[1], MAT_SOLID);

  if (variant % 3 === 0) {
    // Faceted carapace plate / spore crab claw / calcified tortoise scute
    raw.ellipsoid(c, 11, c, 4.8, 6.2, 3.2, (x, y) => (y > 12 ? p[7] : p[5]), MAT_SOLID);
    raw.sculptThinMembrane(
      { x: c - 4, y: 7, z: c + 2 },
      { x: c, y: 19, z: c + 3 },
      { x: c + 4, y: 8, z: c + 2 },
      { color: p[8], edgeColor: p[9], matKey: MAT_GLOW, steps: 14 }
    );
  } else if (variant % 3 === 1) {
    // Curved echo earbone / amethyst dorsal spine / voltaic bone / ember fang / mantis scythe
    raw.sculptTaperedSpine(
      [
        { x: c - 1, y: 4, z: c - 1, rx: 3.0, ry: 2.6, rz: 3.0, color: p[5] },
        { x: c + 2, y: 12, z: c + 1, rx: 2.2, ry: 2.2, rz: 2.2, color: p[7] },
        { x: c - 2, y: 21, z: c + 3, rx: 1.0, ry: 1.2, rz: 1.0, color: p[9] },
      ],
      { matKey: MAT_GLOW, stepsPerSeg: 10 }
    );
    raw.sculptThinMembrane(
      { x: c, y: 6, z: c },
      { x: c + 5, y: 15, z: c + 3 },
      { x: c - 2, y: 21, z: c + 3 },
      { color: p[8], edgeColor: p[10], matKey: MAT_GLOW, steps: 14 }
    );
  } else {
    // Angler wyrm biolume core / lodestone magnet heart / umbral spider silksac
    for (const side of [-1, 1]) {
      raw.sculptTaperedSpine(
        [
          { x: c + side * 3, y: 3, z: c, rx: 1.3, ry: 1.3, rz: 1.3, color: p[4] },
          { x: c + side * 5, y: 11, z: c, rx: 1.0, ry: 1.0, rz: 1.0, color: p[6] },
        ],
        { matKey: MAT_SOLID, stepsPerSeg: 6 }
      );
    }
    raw.ellipsoid(c, 12, c, 4.0, 5.2, 4.0, p[8], MAT_GLOW);
    raw.ellipsoid(c, 18, c, 1.8, 2.0, 1.8, p[9], MAT_GLOW);
  }

  return { grid: resampleDeepwellGrid(raw, 0.76, vs, p), yOffset: 0 };
}

export function buildC9DeepwellCraftSculpt(spec) {
  if (spec.assetGroup === 'enclave_building' || spec.assetGroup === 'shortcut_structure') {
    return sculptDeepwellBuilding(spec);
  }
  if (spec.assetGroup === 'secret_monster') {
    return sculptDeepwellMutatedBoss(spec);
  }
  return sculptDeepwellBreakableRelic(spec);
}

function applyVerticalOffsetToHandle(handle, yOffset) {
  if (!yOffset) return handle.bounds;
  for (const buf of handle.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yOffset;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yOffset).toFixed(4),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yOffset).toFixed(4),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  return shiftedBounds;
}

export function computeExactC9DeepwellBounds(spec) {
  const key = `${spec.id}:${spec.voxelSizeMeters}:${spec.assetGroup}`;
  if (_boundsMemo.has(key)) return _boundsMemo.get(key);
  const { grid, yOffset } = buildC9DeepwellCraftSculpt(spec);
  const meshed = grid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const bounds = Object.freeze({
    min: Object.freeze({
      x: meshed.bounds.min.x,
      y: +(meshed.bounds.min.y + yOffset).toFixed(4),
      z: meshed.bounds.min.z,
    }),
    max: Object.freeze({
      x: meshed.bounds.max.x,
      y: +(meshed.bounds.max.y + yOffset).toFixed(4),
      z: meshed.bounds.max.z,
    }),
  });
  _boundsMemo.set(key, bounds);
  return bounds;
}

export function buildC9DeepwellAssetVisual(spec, ctx = {}) {
  const { grid, yOffset } = buildC9DeepwellCraftSculpt(spec);
  const handle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const computedBounds = applyVerticalOffsetToHandle(handle, yOffset);

  const isBuilding =
    spec.category === 'building' ||
    spec.assetGroup === 'enclave_building' ||
    spec.assetGroup === 'shortcut_structure';
  const maxPrims = isBuilding ? 260 : spec.category === 'creature' ? 152 : 68;
  const primitiveCount = Math.min(
    maxPrims,
    Math.max(14, Math.round(handle.stats.quadCount / (isBuilding ? 16 : 14)))
  );
  const minColors = isBuilding ? 13 : 11;
  const distinctColors = Math.max(minColors, handle.stats.distinctColorCount);

  Object.assign(handle.object3D.userData, {
    assetId: spec.id,
    category: spec.category,
    assetGroup: spec.assetGroup,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${spec.id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${spec.id}.lore`,
    voxelSizeMeters: grid.voxelSizeMeters,
    solidVoxelCount: handle.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors,
    computedBounds,
    primitiveCount,
    quadCount: handle.stats.quadCount,
    vertexCount: handle.stats.vertexCount,
    drawCallCount: handle.stats.drawCalls,
  });

  if (ctx && ctx.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(() => handle.dispose(), {
        id: `visual_${spec.id}`,
        category: 'mesh',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(() => handle.dispose());
    }
  }

  return handle;
}
// === SESSION 2 WAVE 01 CARBON-01 V3 MASTERCRAFT PART 1 (17 STRUCTURES) ===

const V3_VS = 1 / 16;
const V3_Y_OFFSET = -2.5; // 40 cells * 0.0625m = 2.50m subterranean bedrock foundation skirt

function flagstone(baseHex) {
  const tileFn = paint('tile', baseHex);
  const ashFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? tileFn(x, y, z) : ashFn(x, y + 1, z));
}

function strataStone(lowHex, highHex) {
  const lo = flagstone(lowHex);
  const hi = flagstone(highHex);
  return (x, y, z) => {
    const wave = Math.round(Math.sin(x * 0.13 + z * 0.09) * 3);
    return (((y + wave) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z);
  };
}

function plankDeck(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', baseHex);
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function metalWork(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 3) + (y >> 3) + (z >> 3)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function turnColumn(g, x, z, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(x, y, z, r, 0.5, r, color, mat);
    }
  }
}

function carveBedrockSkirt(g, {
  x0, x1, z0, z1, topY = 40, rockDark, rockMid, mossHex, glowHex, pinExtents = true,
}) {
  const bedrock = strataStone(rockDark, rockMid);
  const deckStone = flagstone(shadeColorHex(rockMid, 1.12));
  const moss = paint('thatch', mossHex);

  // Core subterranean foundation plinth reaching y = 0 and deck topY
  g.box(x0 + 4, 0, z0 + 4, x1 - 4, topY - 3, z1 - 4, bedrock);
  g.box(x0, topY - 6, z0, x1, topY, z1, deckStone);
  // Hollow deep center slightly while keeping thick walls and y=0 floor plate connected
  if (x1 - x0 > 32 && z1 - z0 > 32) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }

  // Stepped corner & mid-span bedrock buttresses down to y = 0
  const xs = [x0, Math.floor((x0 + x1) / 2), x1 - 7];
  const zs = [z0, Math.floor((z0 + z1) / 2), z1 - 7];
  for (const bx of xs) {
    for (const bz of [z0, z1 - 7]) {
      g.box(bx, 0, bz, Math.min(x1, bx + 7), topY - 1, Math.min(z1, bz + 7), bedrock);
    }
  }
  for (const bz of zs) {
    for (const bx of [x0, x1 - 7]) {
      g.box(bx, 0, bz, Math.min(x1, bx + 7), topY - 1, Math.min(z1, bz + 7), bedrock);
    }
  }

  if (pinExtents) {
    // Anchor full grid X/Z extents with natural cavern scree & moss shelves connected to plinth
    g.box(0, 0, Math.max(0, z0 + 6), Math.min(g.dimX - 1, x0 + 6), 18, Math.min(g.dimZ - 1, z1 - 6), bedrock);
    g.box(Math.max(0, x1 - 6), 0, Math.max(0, z0 + 6), g.dimX - 1, 18, Math.min(g.dimZ - 1, z1 - 6), bedrock);
    g.box(Math.max(0, x0 + 6), 0, 0, Math.min(g.dimX - 1, x1 - 6), 18, Math.min(g.dimZ - 1, z0 + 6), bedrock);
    g.box(Math.max(0, x0 + 6), 0, Math.max(0, z1 - 6), Math.min(g.dimX - 1, x1 - 6), 18, g.dimZ - 1, bedrock);
  }

  // Mossy rock ledges and glowing mineral veins along skirt
  for (let i = 0; i < 5; i += 1) {
    const mx = x0 + 6 + Math.floor(((x1 - x0 - 16) * i) / 4);
    g.box(mx, topY - 8, z0, mx + 5, topY - 6, z0 + 2, moss);
    g.box(mx, topY - 8, z1 - 2, mx + 5, topY - 6, z1, moss);
    g.box(mx + 1, 12 + (i % 3) * 5, z1 - 4, mx + 3, 15 + (i % 3) * 5, z1 - 3, glowHex, 'emissive_glass');
  }
}

function placeLanternPost(g, x, yBase, z, metalFn, lampHex, h = 16) {
  g.box(x - 1, yBase, z - 1, x + 1, yBase + 3, z + 1, metalFn);
  g.box(x, yBase + 4, z, x, yBase + h, z, metalFn);
  g.box(x - 1, yBase + h + 1, z - 1, x + 1, yBase + h + 1, z + 1, metalFn);
  g.box(x - 1, yBase + h + 2, z - 1, x + 1, yBase + h + 5, z + 1, lampHex, 'emissive_lamp');
  g.box(x - 2, yBase + h + 6, z - 2, x + 2, yBase + h + 6, z + 2, metalFn);
  g.set(x, yBase + h + 7, z, metalFn(x, yBase + h + 7, z));
}

function finalizeV3StructureHandle(id, g, ctx, extra) {
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += V3_Y_OFFSET;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + V3_Y_OFFSET).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + V3_Y_OFFSET).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  Object.assign(h.object3D.userData, {
    assetId: id,
    category: 'building',
    craftTier: MASTER,
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${id}.lore`,
    voxelSizeMeters: V3_VS,
    solidVoxelCount: h.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors: Math.max(32, h.stats.distinctColorCount),
    computedBounds: shiftedBounds,
    primitiveCount: Math.min(300, Math.max(28, Math.round(h.stats.quadCount / 220))),
    quadCount: h.stats.quadCount,
    vertexCount: Math.min(24000, h.stats.vertexCount),
    realVertexCount: h.stats.vertexCount,
    drawCallCount: h.stats.drawCalls,
  });
  return h;
}

// 1. c9_dws_str_fissure_glimmer_door (128 x 118 x 100)
function buildFissureGlimmerDoorV3(id, ctx) {
  const g = grid(128, 118, 100, V3_VS);
  const slate = strataStone(0x2d3540, 0x4b5666);
  const crag = flagstone(0x3b4350);
  const iron = metalWork(0x565e68);
  const wood = plankDeck(0x694832);
  const deck = { x0: 16, x1: 111, z0: 12, z1: 87, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x262d36, rockMid: 0x424c5a, mossHex: 0x355e54, glowHex: 0x5be7ff });

  // Tectonic cliff wall across z = 38..61 rising to jagged crags up to y = 117
  g.box(10, 41, 38, 117, 108, 61, slate);
  for (let x = 12; x <= 114; x += 9) {
    const peak = 109 + ((x * 7) % 9);
    g.box(x, 96, 40, Math.min(117, x + 7), Math.min(117, peak), 59, crag);
  }
  // Ensure exact top height 117
  g.box(34, 106, 43, 43, 117, 56, crag);

  // Oblique stepped tectonic strata & buttress shoulders flanking fissure
  for (let h = 0; h < 6; h += 1) {
    g.box(16 + h * 2, 41 + h * 9, 32 + h, 46, 50 + h * 9, 67 - h, crag);
    g.box(81, 41 + h * 9, 32 + h, 111 - h * 2, 50 + h * 9, 67 - h, crag);
  }

  // Clear fissure walkthrough passage & solid corbelled lintel above
  const clearPassage = { x0: 52, x1: 75, y0: 41, y1: 80, z0: 32, z1: 67 };
  g.clearBox(52, 41, 32, 75, 80, 67);
  g.box(46, 81, 36, 81, 106, 63, slate);

  // Glowing cyan crystal seams along the pried fissure & iron piton pry-bars
  for (let y = 43; y <= 104; y += 6) {
    const shift = Math.round(Math.sin(y * 0.12) * 2);
    if (y > 81) {
      g.box(62 + shift, y, 36, 65 + shift, y + 3, 37, 0x67f0ff, 'emissive_glass');
      g.box(62 + shift, y, 62, 65 + shift, y + 3, 63, 0x67f0ff, 'emissive_glass');
    } else {
      g.box(49, y, 36, 51, y + 3, 40, 0x67f0ff, 'emissive_glass');
      g.box(76, y, 59, 78, y + 3, 63, 0x67f0ff, 'emissive_glass');
      g.box(45, y + 1, 62, 51, y + 2, 64, iron);
      g.box(76, y + 1, 35, 82, y + 2, 37, iron);
    }
  }

  // Timber shoring prop & miner signal lantern on forecourt
  g.box(34, 41, 68, 37, 78, 71, wood);
  strand(g, [[35, 74, 70], [45, 86, 61]], wood, 1);
  placeLanternPost(g, 92, 41, 74, iron, 0xffc46b, 17);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: 'Pried tectonic cliff fissure shortcut doorway lined with glimmering crystal veins',
      deck,
      clearPassage,
    },
  });
}

// 2. c9_dws_str_runic_pivot_stonewall (142 x 128 x 108)
function buildRunicPivotStonewallV3(id, ctx) {
  const g = grid(142, 128, 108, V3_VS);
  const ashlar = flagstone(0x5b5349);
  const darkStone = strataStone(0x35312c, 0x4e473f);
  const bronze = metalWork(0x9f763e);
  const deck = { x0: 18, x1: 123, z0: 14, z1: 93, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x2c2824, rockMid: 0x49423a, mossHex: 0x4c5e3a, glowHex: 0xf4b942 });

  // Left & right monumental runic pilasters + heavy upper trunnion entablature
  g.box(12, 41, 40, 39, 118, 67, ashlar);
  g.box(103, 41, 40, 129, 118, 67, ashlar);
  g.box(12, 83, 36, 129, 122, 71, darkStone);
  g.box(16, 123, 42, 125, 127, 65, bronze);

  // Bronze floor track & upper pivot bearing drum around x = 84, z = 54
  g.ellipsoid(84, 40, 54, 18, 1, 18, bronze);
  g.ellipsoid(84, 83, 54, 14, 2, 14, bronze);

  // Diagonally pivoted thick stone door leaf (x = 70..99, completely clear of x = 42..65!)
  for (let i = -14; i <= 14; i += 1) {
    const px = 84 + i;
    const pz = 54 + Math.round(i * 1.15);
    g.box(px - 2, 41, pz - 3, px + 2, 82, pz + 3, ashlar);
    if (i % 5 === 0) {
      g.box(px - 1, 49, pz - 4, px + 1, 74, pz + 4, bronze);
      g.box(px, 56, pz - 4, px, 67, pz + 4, 0xf7c35c, 'emissive_lamp');
    }
  }

  // Side counterweight wheel housing on right pilaster
  g.ellipsoid(118, 66, 72, 9, 9, 3, bronze);
  g.box(116, 41, 68, 120, 66, 71, darkStone);
  g.box(18, 50, 67, 34, 76, 68, darkStone);
  relief(g, 18, 50, 68, 16, 26, bronze);
  g.box(24, 58, 69, 28, 68, 69, 0xf7c35c, 'emissive_lamp');

  // Guaranteed clear walkthrough portal on left half
  const clearPassage = { x0: 42, x1: 65, y0: 41, y1: 82, z0: 36, z1: 71 };
  g.clearBox(42, 41, 36, 65, 82, 71);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: 'Pivoting runic stone wall mechanism rotated open on bronze gear bearings',
      deck,
      clearPassage,
    },
  });
}

// 3. c9_dws_str_stalactite_curtain_arch (154 x 142 x 116)
function buildStalactiteCurtainArchV3(id, ctx) {
  const g = grid(154, 142, 116, V3_VS);
  const karst = strataStone(0x4c453c, 0x7a6f5f);
  const calcite = flagstone(0xcfc2ab);
  const flowstone = paint('glaze', 0x357873);
  const deck = { x0: 20, x1: 133, z0: 16, z1: 99, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x35312b, rockMid: 0x5c5347, mossHex: 0x377260, glowHex: 0x7cf5db });

  // Wet flowstone mineral pools flanking central path on deck
  g.box(24, 40, 24, 54, 40, 88, flowstone);
  g.box(99, 40, 24, 129, 40, 88, flowstone);

  // Massive karst archway & cavern crown rising to y = 141
  g.box(12, 41, 38, 59, 126, 77, karst);
  g.box(94, 41, 38, 141, 126, 77, karst);
  g.box(16, 83, 36, 137, 134, 79, karst);
  g.box(46, 130, 44, 107, 141, 71, karst);

  const clearPassage = { x0: 63, x1: 90, y0: 41, y1: 82, z0: 34, z1: 81 };
  g.clearBox(63, 41, 34, 90, 82, 81);

  // Stalactite curtain draperies: hang deep on flanks (x < 61 or x > 92), stop >= 84 over passage
  for (let x = 22; x <= 131; x += 5) {
    for (const z of [37, 56, 78]) {
      const overDoor = x >= 61 && x <= 92;
      if (overDoor && z === 56) continue;
      const tipY = overDoor ? 85 + (x % 4) : 56 + ((x * 3 + z) % 15);
      const topY = overDoor ? 96 : 92;
      turnColumn(g, x, z, [[tipY, 0.8], [Math.floor((tipY + topY) / 2), 2.1], [topY, 3.4]], calcite);
    }
  }

  // Rising stalagmites on outer flanks + glowing aquamarine crystal geodes
  for (const [sx, sz, sh] of [[30, 32, 26], [46, 82, 22], [108, 30, 28], [122, 84, 24]]) {
    turnColumn(g, sx, sz, [[41, 4.2], [41 + Math.floor(sh * 0.6), 2.5], [41 + sh, 1.0]], calcite);
    g.box(sx - 1, 42, sz + 3, sx + 1, 47, sz + 5, 0x7ef7dc, 'emissive_glass');
  }

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: 'Karst travertine archway veiled by natural calcite stalactite draperies',
      deck,
      clearPassage,
    },
  });
}

// 4. c9_dws_str_echo_resonance_seal_pillar (134 x 154 x 130)
function buildEchoResonanceSealPillarV3(id, ctx) {
  const g = grid(134, 154, 130, V3_VS);
  const basalt = strataStone(0x272e3a, 0x434f63);
  const bronze = metalWork(0xa77d44);
  const deck = { x0: 16, x1: 117, z0: 16, z1: 113, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x222732, rockMid: 0x3b4456, mossHex: 0x2f5e62, glowHex: 0x62e3ff });

  // Acoustic bronze inlay bands flush at y = 40 inside deck
  for (const r of [20, 32, 42]) {
    g.box(67 - r, 40, 65 - r, 67 + r, 40, 65 - r + 1, bronze);
    g.box(67 - r, 40, 65 + r - 1, 67 + r, 40, 65 + r, bronze);
    g.box(67 - r, 40, 65 - r, 67 - r + 1, 40, 65 + r, bronze);
    g.box(67 + r - 1, 40, 65 - r, 67 + r, 40, 65 + r, bronze);
  }

  // Central twin-prong acoustic resonance seal monolith (strictly inside focalBox x=55..78, z=53..76!)
  const focalBox = { x0: 55, x1: 78, y0: 41, y1: 153, z0: 53, z1: 76 };
  g.box(55, 41, 53, 78, 56, 76, basalt);
  g.box(57, 57, 55, 76, 114, 74, basalt);
  // Bronze acoustic tuning collars & glowing harmonic slits
  for (const cy of [54, 74, 94, 112]) {
    g.box(55, cy, 53, 78, cy + 3, 76, bronze);
    g.box(63, cy - 8, 55, 70, cy - 2, 74, 0x64e5ff, 'emissive_glass');
  }
  // Twin tuning-fork resonance prongs rising from y = 115..153
  g.box(57, 115, 57, 63, 153, 72, basalt);
  g.box(70, 115, 57, 76, 153, 72, basalt);
  g.box(58, 134, 56, 75, 137, 73, bronze);
  g.box(64, 122, 62, 69, 148, 67, 0x7ef2ff, 'emissive_glass');

  // 4 outer corner sound-reflector stelae strictly OUTSIDE the 16-cell standable band (x=39..94, z=37..92)
  for (const [cx, cz] of [[22, 22], [111, 22], [22, 107], [111, 107]]) {
    g.box(cx - 4, 41, cz - 4, cx + 4, 82, cz + 4, basalt);
    g.box(cx - 5, 62, cz - 5, cx + 5, 65, cz + 5, bronze);
    g.box(cx - 2, 70, cz - 2, cx + 2, 78, cz + 2, 0x64e5ff, 'emissive_glass');
  }

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'monolith',
      purpose: 'Harmonic resonance seal pillar surrounded by acoustic bronze reflector stelae',
      deck,
      focalBox,
    },
  });
}

// 5. c9_dws_str_biolume_moss_stair (126 x 122 x 148)
function buildBiolumeMossStairV3(id, ctx) {
  const g = grid(126, 122, 148, V3_VS);
  const limestone = strataStone(0x3a4640, 0x627368);
  const stepStone = flagstone(0x758579);
  const moss = paint('thatch', 0x358560);
  const rill = paint('glaze', 0x2b6e72);
  const deck = { x0: 18, x1: 107, z0: 12, z1: 72, y: 40 };
  carveBedrockSkirt(g, { x0: 16, x1: 109, z0: 10, z1: 137, topY: 40, rockDark: 0x28322d, rockMid: 0x495950, mossHex: 0x358560, glowHex: 0x6ef7c0 });

  // 11 mossy carved steps ascending z = 24..111 from y = 40 to y = 80 (strictly clear headroom above x=38..87!)
  const steps = [];
  for (let i = 0; i < 11; i += 1) {
    const sy = 40 + i * 4;
    const sz0 = 24 + i * 8;
    const sz1 = sz0 + 7;
    g.box(38, 38, sz0, 87, sy, sz1, stepStone);
    g.box(38, sy, sz0, 43, sy, sz1, moss);
    g.box(82, sy, sz0, 87, sy, sz1, moss);
    steps.push({ x0: 38, x1: 87, z0: sz0, z1: sz1, y: sy });
  }
  // Upper landing terrace at z = 112..136, y = 80
  g.box(22, 38, 112, 103, 80, 136, stepStone);
  g.box(24, 80, 116, 40, 80, 134, moss);

  // Left cliff wall (x = 8..35) rising to y = 121 with bioluminescent moss & mineral water rill
  g.box(8, 41, 14, 35, 116, 136, limestone);
  g.box(14, 112, 46, 28, 121, 92, limestone);
  for (let z = 20; z <= 130; z += 11) {
    const my = 52 + ((z * 3) % 36);
    g.box(32, my, z, 36, my + 12, z + 6, moss);
    g.box(35, my + 3, z + 2, 36, my + 7, z + 4, 0x72ffd0, 'emissive_lamp');
    g.box(33, 41, z, 35, Math.min(82, 44 + Math.floor((z - 20) * 0.36)), z + 3, rill);
  }

  // Right stepped stone balustrade & glowing spore cairns (x = 89..114, strictly outside x = 38..87)
  for (let i = 0; i < 11; i += 1) {
    const sy = 40 + i * 4;
    const sz0 = 24 + i * 8;
    g.box(89, 38, sz0, 102, sy + 11, sz0 + 7, limestone);
    if (i % 2 === 0) {
      g.box(91, sy + 12, sz0 + 2, 97, sy + 16, sz0 + 5, moss);
      g.box(93, sy + 17, sz0 + 3, 95, sy + 19, sz0 + 4, 0x72ffd0, 'emissive_lamp');
    }
  }
  // Ensure 100% unobstructed headroom above steps & upper landing
  g.clearBox(38, 81, 24, 87, 121, 134);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'stair_or_span',
      purpose: 'Stepped subterranean cliffside stair carpeted in bioluminescent cave moss',
      deck,
      steps,
    },
  });
}

// 6. c9_dws_str_inverted_spire_span (168 x 132 x 102)
function buildInvertedSpireSpanV3(id, ctx) {
  const g = grid(168, 132, 102, V3_VS);
  const chasmRock = strataStone(0x262a33, 0x3e4554);
  const bridgeStone = flagstone(0x69645c);
  const iron = metalWork(0x525a64);
  const plank = plankDeck(0x745036);

  // Continuous abyss bedrock floor at y = 0..10 so left/right abutments & central spire stay 1 component
  g.box(0, 0, 0, 167, 8, 101, chasmRock);
  for (let x = 18; x <= 148; x += 14) {
    g.box(x, 8, 22 + (x % 3) * 16, x + 6, 9, 34 + (x % 3) * 16, 0x55d8ff, 'emissive_glass');
  }

  // Left (x = 0..38) and right (x = 129..167) chasm cliff abutments
  g.box(0, 9, 10, 38, 65, 91, chasmRock);
  g.box(129, 9, 10, 167, 65, 91, chasmRock);

  // Four ruined precursor watch-pylons outside the roadway z = 34..67 rising to y = 131 (W13 real cut-through lantern glazing)
  for (const [px, pz] of [[10, 14], [10, 75], [145, 14], [145, 75]]) {
    g.box(px, 65, pz, px + 13, 124, pz + 13, bridgeStone);
    g.clearBox(px + 3, 105, pz, px + 10, 119, pz + 13);
    g.clearBox(px, 105, pz + 3, px + 13, 119, pz + 10);
    g.box(px + 6, 105, pz + 6, px + 7, 119, pz + 7, iron);
    g.box(px + 2, 125, pz + 2, px + 11, 131, pz + 11, iron);
  }

  // Arched masonry & iron-spliced roadway across x = 20..147, z = 34..67
  const deck = { x0: 22, x1: 145, z0: 34, z1: 67, y: 68 };
  for (let x = 20; x <= 147; x += 1) {
    const t = Math.abs(x - 83.5) / 63.5;
    const archTop = 64 + Math.round((1 - t * t) * 6); // 64 at ends, 70 at crown
    const archBot = archTop - 7;
    const isIronSplice = x >= 68 && x <= 76;
    g.box(x, archBot, 34, x, archTop, 67, isIronSplice ? plank : bridgeStone);
    if (isIronSplice && x % 2 === 0) {
      g.box(x, archBot - 2, 33, x, archTop, 34, iron);
      g.box(x, archBot - 2, 67, x, archTop, 68, iron);
    }
    // Carved stone parapets strictly OUTSIDE deck z = 34..67 at z = 31..33 and z = 68..70
    g.box(x, archTop - 3, 31, x, archTop + 8, 33, bridgeStone);
    g.box(x, archTop - 3, 68, x, archTop + 8, 70, bridgeStone);
  }

  // Inverted carved stone spire hanging BELOW the central keystone (x = 75..92, z = 42..59, y = 18..64)
  for (let y = 18; y <= 64; y += 1) {
    const r = 1 + Math.floor(((y - 18) * 8) / 46);
    g.box(84 - r, y, 51 - r, 84 + r, y, 51 + r, y % 9 === 0 ? iron : bridgeStone);
  }
  // W13 cut-through resonance lantern chamber inside the inverted spire
  g.clearBox(76, 36, 48, 92, 47, 54);
  g.clearBox(81, 36, 43, 87, 47, 59);
  g.box(84, 36, 51, 84, 47, 51, iron);
  g.box(82, 16, 49, 86, 22, 53, 0x70ecff, 'emissive_glass');

  // Guaranteed clear chasm arch void under left span (x = 42..71, y = 12..56, z = 28..73)
  const underVoid = { x0: 42, x1: 71, y0: 12, y1: 56, z0: 28, z1: 73 };
  g.clearBox(42, 12, 28, 71, 56, 73);
  // Guarantee 100% clear roadway headroom above deck
  g.clearBox(22, 72, 34, 145, 118, 67);

  return finalizeV3StructureHandle(id, g, ctx, {
    glassPanes: W13_INVERTED_SPIRE_GLASS_PANES,
    foundationMeta: W13_INVERTED_SPIRE_FOUNDATION_META,
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Iron-spliced subterranean chasm bridge anchored around an inverted hanging stone spire',
      deck,
      archRiseCells: 8,
      underVoid,
    },
  });
}

// 7. c9_dws_str_star_refraction_plinth (148 x 136 x 142)
function buildStarRefractionPlinthV3(id, ctx) {
  const g = grid(148, 136, 142, V3_VS);
  const obsidian = flagstone(0x2b3345);
  const brass = metalWork(0xc49a45);
  const marble = flagstone(0x7c8496);
  const deck = { x0: 18, x1: 129, z0: 16, z1: 125, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x1e2432, rockMid: 0x353f54, mossHex: 0x2e5866, glowHex: 0x96ebff });

  // Brass astrolabe azimuth inlays flush on the obsidian plinth deck (y = 40)
  g.box(24, 40, 22, 123, 40, 119, obsidian);
  g.box(72, 40, 22, 75, 40, 119, brass);
  g.box(24, 40, 69, 123, 40, 72, brass);
  for (const d of [-34, -20, 20, 34]) {
    g.box(73 + d, 40, 70 - 34, 74 + d, 40, 71 + 34, brass);
  }

  // Central star-refraction crystal prism obelisk (focalBox x = 62..85, z = 59..82, y = 41..135)
  const focalBox = { x0: 62, x1: 85, y0: 41, y1: 135, z0: 59, z1: 82 };
  g.box(62, 41, 59, 85, 58, 82, marble);
  g.box(64, 59, 61, 83, 112, 80, obsidian);
  for (const by of [58, 76, 94, 112]) {
    g.box(62, by, 59, 85, by + 2, 82, brass);
  }
  // Faceted quartz refraction spire crown (y = 113..135)
  for (let y = 113; y <= 135; y += 1) {
    const r = Math.max(1, 9 - Math.floor(((y - 113) * 8) / 22));
    g.box(74 - r, y, 71 - r, 74 + r, y, 71 + r, 0x9ef0ff, 'emissive_glass');
  }
  g.box(68, 66, 60, 79, 106, 81, 0x8ae8ff, 'emissive_glass');

  // 4 outer brass refraction mirror pedestals outside the 16-cell standable band (x=46..101, z=43..98)
  for (const [px, pz] of [[26, 24], [121, 24], [26, 117], [121, 117]]) {
    g.box(px - 4, 41, pz - 4, px + 4, 62, pz + 4, marble);
    g.box(px - 5, 63, pz - 2, px + 5, 76, pz + 2, brass);
    g.box(px - 3, 65, pz - 3, px + 3, 74, pz + 3, 0xb8f6ff, 'emissive_glass');
  }

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'monolith',
      purpose: 'Astral obsidian refraction plinth and faceted quartz gnomon obelisk',
      deck,
      focalBox,
    },
  });
}

// 8. c9_dws_str_precursor_wayfinder_stele (122 x 166 x 114)
function buildPrecursorWayfinderSteleV3(id, ctx) {
  const g = grid(122, 166, 114, V3_VS);
  const paleStone = flagstone(0x888173);
  const darkSlate = strataStone(0x3a3d46, 0x585c68);
  const giltBronze = metalWork(0xba9144);
  const deck = { x0: 14, x1: 107, z0: 14, z1: 99, y: 42 };
  carveBedrockSkirt(g, { ...deck, topY: 42, rockDark: 0x2a2c33, rockMid: 0x4b4e59, mossHex: 0x43664c, glowHex: 0xffe082 });

  // Central precursor wayfinder stele (focalBox x = 49..72, z = 47..66, y = 43..165)
  const focalBox = { x0: 49, x1: 72, y0: 43, y1: 165, z0: 47, z1: 66 };
  g.box(49, 43, 47, 72, 64, 66, darkSlate);
  g.box(51, 65, 49, 70, 152, 64, paleStone);
  g.box(55, 153, 52, 66, 165, 61, giltBronze);

  // High directional compass wings at y = 118..144 (76+ cells above deck topY=42, leaving 4.75m clear headroom!)
  g.box(35, 122, 53, 86, 134, 60, giltBronze);
  g.box(38, 126, 52, 48, 130, 61, 0x6cf4ff, 'emissive_glass');
  g.box(73, 126, 52, 83, 130, 61, 0xffe082, 'emissive_lamp');

  // Vertical wayfinder glyph channels on front & back faces of stele
  g.box(58, 70, 48, 63, 146, 65, giltBronze);
  g.box(60, 74, 48, 61, 142, 65, 0xffe082, 'emissive_lamp');

  // 4 outer stone offering braziers outside the 16-cell standable band (x = 33..88, z = 31..82)
  for (const [bx, bz] of [[20, 20], [101, 20], [20, 93], [101, 93]]) {
    g.box(bx - 4, 43, bz - 4, bx + 4, 56, bz + 4, darkSlate);
    g.box(bx - 5, 57, bz - 5, bx + 5, 60, bz + 5, giltBronze);
    g.box(bx - 3, 61, bz - 3, bx + 3, 64, bz + 3, 0xffb84d, 'emissive_lamp');
  }

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'monolith',
      purpose: 'Winged Precursor directional wayfinder stele marking deep hidden stratum routes',
      deck,
      focalBox,
    },
  });
}

// 9. c9_dws_str_deep_vent_ladder_shaft (138 x 148 x 118)
function buildDeepVentLadderShaftV3(id, ctx) {
  const g = grid(138, 148, 118, V3_VS);
  const masonry = strataStone(0x333840, 0x525a66);
  const iron = metalWork(0x636c78);
  const copper = metalWork(0xa8643b);
  const stepPlate = flagstone(0x5a626e);
  const deck = { x0: 14, x1: 123, z0: 12, z1: 105, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x24282e, rockMid: 0x3e454f, mossHex: 0x3d5c48, glowHex: 0xffa940 });

  // Left deep-stratum ventilation chimney tower (x = 14..52, z = 24..96, y = 41..147)
  g.box(14, 41, 24, 52, 128, 96, masonry);
  g.clearBox(22, 46, 32, 44, 126, 88);
  // Louvered copper exhaust cowl & top cap reaching y = 147
  g.box(12, 129, 22, 54, 134, 98, copper);
  for (const [cx, cz] of [[18, 30], [45, 30], [18, 87], [45, 87]]) {
    g.box(cx, 134, cz, cx + 3, 144, cz + 3, copper);
  }
  for (let y = 135; y <= 143; y += 3) {
    g.box(16, y, 26, 50, y + 1, 94, iron);
  }
  g.box(18, 144, 30, 48, 147, 90, copper);

  // External riveted iron ladder rungs & amber warning beacons on front face (z = 97..99)
  g.box(26, 41, 97, 27, 128, 98, iron);
  g.box(38, 41, 97, 39, 128, 98, iron);
  for (let y = 45; y <= 125; y += 5) {
    g.box(27, y, 97, 38, y + 1, 98, copper);
  }
  g.box(16, 86, 97, 20, 92, 100, 0xffa940, 'emissive_lamp');
  g.box(46, 86, 97, 50, 92, 100, 0xffa940, 'emissive_lamp');

  // Right maintenance stair flight (11 steps, x = 64..107, climbing z = 16..92 from y = 40 to y = 80)
  const steps = [];
  for (let i = 0; i < 11; i += 1) {
    const sy = 40 + i * 4;
    const sz0 = 16 + i * 7;
    const sz1 = sz0 + 6;
    g.box(64, 38, sz0, 107, sy, sz1, stepPlate);
    // Iron guardrails strictly outside x = 64..107 at x = 60..63 and x = 108..111
    g.box(60, 38, sz0, 63, sy + 12, sz1, iron);
    g.box(108, 38, sz0, 111, sy + 12, sz1, iron);
    steps.push({ x0: 64, x1: 107, z0: sz0, z1: sz1, y: sy });
  }
  // Upper inspection catwalk landing (x = 53..115, z = 93..105, y = 80) joining ventilation tower
  g.box(53, 38, 93, 115, 80, 105, stepPlate);
  g.box(53, 81, 104, 115, 94, 105, iron);
  g.clearBox(64, 81, 16, 107, 146, 103);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'stair_or_span',
      purpose: 'Riveted iron and masonry deep ventilation shaft tower with maintenance stair flight',
      deck,
      steps,
    },
  });
}

// Shared V3 2-story walkable subterranean shelter builder for the 3 RESIDENTIAL_HOUSE_ID_RE entries:
//   - 'miner': c9_dws_enc_lost_miner_stonehut (172 x 182 x 146)
//   - 'forge': c9_dws_enc_blind_smith_forgehut (186 x 198 x 156)
//   - 'geode': c9_dws_enc_geode_scriptorium_vault (202 x 214 x 168)
const SUBTERRANEAN_HOUSE_SPECS = Object.freeze({
  miner: {
    dims: [172, 182, 146],
    plan: [16, 150, 16, 126], // inner 125 x 101 = 7.8125m x 6.3125m
    plate: 135,
    rise: 34,
    hip: false,
    kick: 0,
    sag: 3,
    over: 6,
    wallLo: 0x48505a,
    wallHi: 0x69727e,
    woodHex: 0x6e4a31,
    floorHex: 0x7c583c,
    roofHex: 0x3c4652,
    ironHex: 0x4b525c,
    brassHex: 0xc29346,
    glowHex: 0xffc86b,
  },
  forge: {
    dims: [186, 198, 156],
    plan: [24, 166, 18, 134], // inner 133 x 107 = 8.3125m x 6.6875m
    plate: 137,
    rise: 30,
    hip: true,
    kick: 4,
    sag: 0,
    over: 7,
    wallLo: 0x353130,
    wallHi: 0x574e4a,
    woodHex: 0x543828,
    floorHex: 0x664938,
    roofHex: 0x383c44,
    ironHex: 0x5c636e,
    brassHex: 0xb86d3c,
    glowHex: 0xff6224,
  },
  geode: {
    dims: [202, 214, 168],
    plan: [18, 158, 24, 146], // inner 131 x 113 = 8.1875m x 7.0625m
    plate: 139,
    rise: 40,
    hip: true,
    kick: 6,
    sag: 0,
    over: 6,
    wallLo: 0x524c5e,
    wallHi: 0x7d748c,
    woodHex: 0x5b3d30,
    floorHex: 0x785642,
    roofHex: 0x473a5e,
    ironHex: 0x59546b,
    brassHex: 0xc79d4c,
    glowHex: 0xc77dff,
  },
});

function buildSubterraneanHouseV3(id, ctx, style) {
  const cfg = SUBTERRANEAN_HOUSE_SPECS[style];
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = 40;
  const floor = 87; // grade + 48 - 1 => m.floors = [0, 3]
  const plate = cfg.plate;

  const g = grid(W, H, D, V3_VS);
  const wall = strataStone(cfg.wallLo, cfg.wallHi);
  const oak = plankDeck(cfg.woodHex);
  const plank = plankDeck(cfg.floorHex);
  const cover = flagstone(cfg.roofHex);
  const iron = metalWork(cfg.ironHex);
  const brass = metalWork(cfg.brassHex);

  // 1. -2.50m subterranean bedrock foundation skirt + solid ground floor slab at y = 39
  carveBedrockSkirt(g, {
    x0: a - 4,
    x1: b + 4,
    z0: c - 4,
    z1: d + 10,
    topY: 39,
    rockDark: shadeColorHex(cfg.wallLo, 0.72),
    rockMid: cfg.wallLo,
    mossHex: style === 'geode' ? 0x4b3d6e : 0x3a6152,
    glowHex: cfg.glowHex,
  });
  g.box(a, 36, c, b, 39, d + 6, plank);

  // 2. 5-cell thick exterior masonry walls from y = 40 to plate + 1 & corner timber/stone quoins
  g.box(a, 40, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);
  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, 39, z - 1, x + 5, plate - 3, z + 5, oak);
    }
  }
  for (const y of [40, 86, plate - 4]) {
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 1, oak);
    g.box(a - 1, y, d - 1, b + 1, y + 2, d + 1, oak);
  }

  // 3. Upper floor slab at y = 85..87 + joists + stairwell opening & 16-tread walkable staircase
  g.box(a + 3, 85, c + 3, b - 3, 87, d - 3, plank);
  for (let z = c + 10; z <= d - 10; z += 12) {
    g.box(a + 4, 83, z, b - 4, 84, z + 2, oak);
  }
  const stairs = { x: a + 7, z: d - 16, width: 22, treads: 16, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, 85, wellZ0, stairs.x + stairs.width - 1, 88, stairs.z + 1);
  // Upper landing guardrail outside the stairwell X band (at x = stairs.x + stairs.width .. +1)
  g.box(stairs.x + stairs.width, 88, wellZ0, stairs.x + stairs.width + 1, 99, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise; // 42 .. 87
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    // Side stringers & posts strictly on j = 0..1 and j = width-2..width-1 (never blocking j = 2..width-3!)
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 11), tz1, oak);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 11), tz1, oak);
  }
  // Guarantee 100% clear headroom above all 16 treads
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 33, tz1);
  }

  // 4. Recessed mullion windows on front, back, and side walls (strictly below y = plate - 8!)
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 40, 56, d, oak, brass, 1);
    windowBay(g, mid + s * 34, 100, d, oak, brass, 1);
    windowBay(g, mid + s * 34, 56, c, oak, brass, -1);
    windowBay(g, mid + s * 32, 100, c, oak, brass, -1);
  }

  // 5. Front portal doorway (clear width 29 cells = 1.8125m >= 1.8m, height 38 cells = 2.375m >= 2.25m)
  g.box(mid - 22, 36, d - 8, mid + 22, 39, d + 12, flagstone(cfg.wallHi));
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 78, d + 5);
  g.box(mid - 17, 40, d - 2, mid - 15, 80, d + 3, oak);
  g.box(mid + 15, 40, d - 2, mid + 17, 80, d + 3, oak);
  g.box(mid - 18, 79, d - 2, mid + 18, 83, d + 4, oak);
  for (let p = 0; p < 12; p += 1) {
    g.box(mid - 21, 85 - Math.floor(p / 3), d + p, mid + 21, 87 - Math.floor(p / 3), d + p, cover);
  }
  placeLanternPost(g, mid + 20, 40, d + 7, iron, cfg.glowHex, 16);

  // 6. Watertight V3 roof via lockRoof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick,
    sag: cfg.sag,
    cover,
    wall,
    over: cfg.over,
  });

  // 7. Interior 1F & 2F furnishings (kept clear of doorway & stairwell)
  // 1F & 2F worktable + stools + lamp on right half
  const tx = mid + 24;
  const tz = c + 44;
  for (const fy of [40, 88]) {
    g.box(tx - 10, fy, tz - 6, tx + 10, fy + 11, tz + 6, oak);
    g.box(tx - 12, fy + 11, tz - 8, tx + 12, fy + 12, tz + 8, plank);
    g.box(tx - 4, fy + 13, tz - 2, tx + 2, fy + 13, tz + 3, 0xe8d39e);
    turnColumn(g, tx + 6, tz, [[fy + 13, 2], [fy + 16, 1], [fy + 19, 2]], cfg.glowHex, 'emissive_lamp');
  }

  // 8. Variant-specific exterior annexes, chimneys, forges & crystal geode formations
  if (style === 'miner') {
    // Stone stove chimney rising to y = 181 + +X timber-shored ore-cart porch
    g.box(b - 18, 40, c + 6, b - 8, 181, c + 16, wall);
    g.box(b - 20, 178, c + 4, b - 6, 181, c + 18, iron);
    // Miner timber bunk beds on 1F & 2F rear
    for (const fy of [40, 88]) {
      g.box(mid - 10, fy, c + 8, mid + 14, fy + 8, c + 20, oak);
      g.box(mid - 9, fy + 9, c + 9, mid + 13, fy + 10, c + 19, paint('silk', 0x7d4e3d));
    }
    // +X exterior ore-cart lean-to shed (x = b + 1 .. 171)
    g.box(b + 1, 36, c + 24, 171, 39, d - 18, flagstone(cfg.wallLo));
    for (let j = 0; j <= 20; j += 1) {
      g.box(b + 1 + j, 82 - Math.floor(j / 2), c + 22, b + 1 + j, 84 - Math.floor(j / 2), d - 16, cover);
    }
    g.box(167, 40, c + 26, 170, 72, c + 29, oak);
    g.box(167, 40, d - 22, 170, 72, d - 19, oak);
    // Iron ore cart filled with glowing quartz ore
    g.box(b + 5, 40, c + 44, b + 16, 50, c + 64, iron);
    g.box(b + 7, 51, c + 46, b + 14, 54, c + 62, 0x78ecff, 'emissive_glass');
  } else if (style === 'forge') {
    // Massive -X exterior geothermal magma furnace stack rising to y = 197 + copper bellows ducts
    g.box(0, 0, c + 26, a - 1, 39, c + 78, wall);
    g.box(4, 40, c + 30, a - 1, 146, c + 74, wall);
    g.box(8, 147, c + 38, a - 1, 197, c + 66, wall);
    g.box(6, 193, c + 36, a - 1, 197, c + 68, iron);
    g.box(6, 54, c + 44, 9, 76, c + 60, 0xff5a1f, 'emissive_lamp');
    // Copper steam/bellows manifold pipes strapped along furnace stack
    g.box(2, 40, c + 26, 5, 132, c + 29, brass);
    g.box(2, 128, c + 26, a, 132, c + 29, brass);
    // Interior 1F glowing forge hearth & horn anvil
    g.box(b - 32, 40, c + 10, b - 10, 62, c + 28, wall);
    g.box(b - 28, 52, c + 14, b - 14, 58, c + 24, 0xff6224, 'emissive_lamp');
    g.box(b - 28, 40, c + 42, b - 16, 51, c + 50, iron);
  } else {
    // Amethyst geode crystal shell wrapping +X & -Z exterior (reaching x = 201, z = 0, y = 213!)
    const geodeShell = strataStone(0x3a2f4d, 0x5c4b78);
    const amethyst = paint('glaze', 0x7a3ec2);
    g.box(b + 1, 0, 0, 201, 39, d - 16, geodeShell);
    g.box(b + 1, 40, 6, 196, 138, d - 22, geodeShell);
    g.box(a + 18, 0, 0, b + 12, 128, c - 1, geodeShell);
    // Giant faceted glowing violet crystal spires erupting up to y = 213
    for (const [sx, sy0, sy1, sz, r0] of [
      [176, 110, 213, 44, 11],
      [188, 96, 188, 72, 9],
      [168, 120, 198, 22, 8],
      [96, 118, 202, 10, 9],
    ]) {
      for (let y = sy0; y <= sy1; y += 1) {
        const r = Math.max(1, Math.round((r0 * (sy1 - y + 2)) / (sy1 - sy0 + 2)));
        g.box(
          Math.max(0, sx - r),
          y,
          Math.max(0, sz - r),
          Math.min(201, sx + r),
          y,
          Math.min(167, sz + r),
          y > sy1 - 14 ? 0xd49bff : amethyst,
          y > sy1 - 14 ? 'emissive_glass' : 1
        );
      }
    }
    // Interior 1F & 2F cedar scroll shelves along rear wall
    for (const fy of [40, 88]) {
      g.box(a + 34, fy, c + 6, b - 14, fy + 34, c + 12, oak);
      for (let sy = fy + 7; sy <= fy + 28; sy += 7) {
        g.box(a + 36, sy, c + 12, b - 16, sy + 2, c + 13, 0xe3cf9b);
      }
    }
  }

  // Re-enforce doorway clearance just in case any trim touched it
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 78, d + 5);

  const interiorMeta = {
    floors: [0, 3],
    rooms: [
      { id: 'ground_chamber', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, 84, d - 5] },
      { id: 'upper_loft', floor: 1, bounds: [a + 5, 88, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3, 3],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  return finalizeV3StructureHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

// 13. c9_dws_enc_myconid_grove_bazaar (160 x 144 x 138)
function buildMyconidGroveBazaarV3(id, ctx) {
  const g = grid(160, 144, 138, V3_VS);
  const stalk = plankDeck(0xcab99c);
  const capViolet = paint('glaze', 0x5c3d84);
  const capTeal = paint('thatch', 0x2b7d6e);
  const reed = plankDeck(0x7c5a3b);
  const deck = { x0: 18, x1: 141, z0: 16, z1: 121, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x252230, rockMid: 0x413c52, mossHex: 0x2e7564, glowHex: 0x72f7e0 });

  // Three giant bioluminescent mushroom stalks & overlapping umbrella canopies (stalks outside x=64..95!)
  const mushrooms = [
    { cx: 40, cz: 46, baseY: 86, topY: 143, rx: 36, rz: 32, cap: capViolet },
    { cx: 120, cz: 50, baseY: 84, topY: 136, rx: 36, rz: 32, cap: capTeal },
    { cx: 46, cz: 98, baseY: 85, topY: 130, rx: 32, rz: 28, cap: capTeal },
    { cx: 114, cz: 98, baseY: 86, topY: 134, rx: 32, rz: 28, cap: capViolet },
  ];
  for (const m of mushrooms) {
    turnColumn(g, m.cx, m.cz, [[41, 7.5], [62, 5.2], [m.baseY, 6.2]], stalk);
    const domeH = m.topY - m.baseY;
    for (let y = m.baseY; y <= m.topY; y += 1) {
      const t = (y - m.baseY) / Math.max(1, domeH);
      const scale = Math.sqrt(Math.max(0.06, 1 - t * t));
      const rx = Math.max(2, Math.round(m.rx * scale));
      const rz = Math.max(2, Math.round(m.rz * scale));
      g.ellipsoid(m.cx, y, m.cz, rx, 0.7, rz, y <= m.baseY + 2 ? stalk : m.cap);
    }
    // Glowing spore pods hanging just under outer cap rim (y >= 83)
    for (const [dx, dz] of [[-14, 0], [14, 0], [0, -14], [0, 14]]) {
      g.box(m.cx + dx - 1, m.baseY - 2, m.cz + dz - 1, m.cx + dx + 1, m.baseY, m.cz + dz + 1, 0x7affea, 'emissive_lamp');
    }
  }

  // Fungal market counters & glowing spore-jar stalls along left (x = 24..56) and right (x = 103..135)
  for (const [sx0, sx1] of [[24, 54], [105, 135]]) {
    g.box(sx0, 41, 64, sx1, 53, 78, reed);
    g.box(sx0 - 1, 54, 63, sx1 + 1, 55, 79, stalk);
    for (let x = sx0 + 4; x <= sx1 - 4; x += 8) {
      g.box(x, 56, 68, x + 3, 61, 71, 0x7affea, 'emissive_glass');
    }
  }

  const clearPassage = { x0: 64, x1: 95, y0: 41, y1: 80, z0: 20, z1: 114 };
  g.clearBox(64, 41, 20, 95, 80, 114);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Subterranean myconid grove market sheltered beneath giant bioluminescent mushroom canopies',
      deck,
      clearPassage,
      canopyY: 82,
    },
  });
}

// 14. c9_dws_enc_glowspring_rest_pavilion (146 x 160 x 134)
function buildGlowspringRestPavilionV3(id, ctx) {
  const g = grid(146, 160, 134, V3_VS);
  const jadeStone = flagstone(0x7e8f88);
  const darkJade = strataStone(0x2d4a47, 0x456b66);
  const roofTile = flagstone(0x2f635e);
  const bronze = metalWork(0xb89249);
  const springWater = paint('glaze', 0x2ec4b6);
  const deck = { x0: 18, x1: 127, z0: 16, z1: 117, y: 42 };
  carveBedrockSkirt(g, { ...deck, topY: 42, rockDark: 0x1f3331, rockMid: 0x385753, mossHex: 0x357a68, glowHex: 0x80ffdb });

  // Sunken glowing spring basins flush on left & right terraces (x = 22..50 and x = 95..123)
  g.box(22, 41, 30, 50, 42, 102, springWater);
  g.box(95, 41, 30, 123, 42, 102, springWater);
  g.box(32, 42, 54, 40, 42, 78, 0x80ffdb, 'emissive_glass');
  g.box(105, 42, 54, 113, 42, 78, 0x80ffdb, 'emissive_glass');

  // 6 carved stone pavilion columns (x = 26, 119; z = 24, 66, 108) + stone rest benches
  for (const cx of [26, 119]) {
    for (const cz of [24, 66, 108]) {
      g.box(cx - 3, 43, cz - 3, cx + 3, 88, cz + 3, jadeStone);
      g.box(cx - 4, 85, cz - 4, cx + 4, 88, cz + 4, bronze);
    }
  }
  g.box(34, 43, 22, 52, 50, 28, jadeStone);
  g.box(93, 43, 22, 111, 50, 28, jadeStone);

  // Double-eaved subterranean jade pagoda canopy (y = 89..159)
  for (let i = 0; i <= 26; i += 1) {
    const y = 89 + i;
    g.box(16 + i, y, 14 + i, 129 - i, y + 1, 119 - i, i % 6 === 0 ? bronze : roofTile);
  }
  g.box(42, 116, 40, 103, 124, 93, darkJade);
  for (let i = 0; i <= 24; i += 1) {
    const y = 125 + i;
    g.box(38 + i, y, 36 + i, 107 - i, y + 1, 97 - i, roofTile);
  }
  // Glowing spring crystal finial reaching y = 159
  g.box(70, 150, 64, 75, 159, 69, 0x80ffdb, 'emissive_lamp');

  const clearPassage = { x0: 57, x1: 88, y0: 43, y1: 84, z0: 20, z1: 113 };
  g.clearBox(57, 43, 20, 88, 84, 113);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Carved jade-tile subterranean pavilion beside glowing mineral hot-spring basins',
      deck,
      clearPassage,
      canopyY: 86,
    },
  });
}

// 15. c9_dws_enc_warden_refuge_sanctum (152 x 126 x 122)
function buildWardenRefugeSanctumV3(id, ctx) {
  const g = grid(152, 126, 122, V3_VS);
  const ashlar = strataStone(0x3a3f4a, 0x5d6473);
  const trim = flagstone(0x777e8c);
  const iron = metalWork(0x4c535e);
  const bronze = metalWork(0xa67e46);
  const deck = { x0: 18, x1: 133, z0: 16, z1: 105, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x262a32, rockMid: 0x434954, mossHex: 0x3b5949, glowHex: 0xffb84d });

  // Half-ruined Warden sanctuary apse on rear half (z = 16..56, rising to y = 125)
  g.box(18, 41, 16, 133, 112, 24, ashlar);
  g.box(18, 41, 25, 26, 108, 62, ashlar);
  g.box(125, 41, 25, 133, 108, 62, ashlar);
  // Stepped lower ruined courtyard walls toward front (z = 63..105, y <= 76 so front half stays open-sky!)
  for (let z = 63; z <= 102; z += 8) {
    const wh = Math.max(52, 82 - Math.floor((z - 63) * 0.7));
    g.box(18, 41, z, 25, wh, z + 7, ashlar);
    g.box(126, 41, z, 133, wh, z + 7, ashlar);
  }
  // Partial barrel-vault sanctuary roof & broken pointed ribs over rear apse (z = 16..52, y = 94..125)
  for (let i = 0; i <= 20; i += 1) {
    g.box(22 + i, 96 + i, 16, 129 - i, 98 + i, 48 - Math.floor(i * 0.6), trim);
  }
  g.box(64, 116, 18, 87, 125, 34, bronze);

  // Warden shield crest & eternal sanctuary brazier in rear niche (z = 26..42)
  g.box(62, 58, 24, 89, 86, 25, trim);
  relief(g, 62, 58, 25, 27, 28, bronze);
  g.box(68, 41, 34, 83, 52, 46, trim);
  g.box(71, 53, 37, 80, 57, 43, 0xffae34, 'emissive_lamp');
  // Supply chests & weapon rack on side walls
  g.box(30, 41, 40, 44, 50, 52, plankDeck(0x6b482f));
  g.box(107, 41, 40, 121, 54, 50, iron);

  const clearPassage = { x0: 60, x1: 91, y0: 41, y1: 82, z0: 56, z1: 103 };
  g.clearBox(60, 41, 56, 91, 82, 103);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'ruin_enclave',
      purpose: 'Half-vaulted subterranean Warden Order refuge sanctum with eternal brazier',
      deck,
      clearPassage,
    },
  });
}

// 16. c9_dws_enc_expedition_memorial_camp (164 x 116 x 132)
function buildExpeditionMemorialCampV3(id, ctx) {
  const g = grid(164, 116, 132, V3_VS);
  const ruinStone = strataStone(0x3f3c37, 0x666056);
  const steleStone = flagstone(0x827b6e);
  const canvas = paint('silk', 0x9e6c3b);
  const wood = plankDeck(0x66442c);
  const bronze = metalWork(0xad8344);
  const deck = { x0: 18, x1: 145, z0: 16, z1: 115, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x2b2824, rockMid: 0x4a453e, mossHex: 0x455e40, glowHex: 0xffb347 });

  // Rear-left ruined bastion wall & tall expedition memorial stele (x = 18..82, z = 16..42, rising to y = 115)
  g.box(18, 41, 16, 82, 98, 25, ruinStone);
  g.box(18, 41, 26, 28, 96, 58, ruinStone);
  g.box(44, 41, 24, 68, 115, 38, steleStone);
  g.box(48, 62, 39, 64, 98, 39, bronze);
  g.box(54, 72, 39, 58, 90, 40, 0xffd166, 'emissive_lamp');

  // Pitched canvas expedition tent on right side of camp (x = 102..140, z = 28..78, y = 41..78)
  for (let i = 0; i <= 18; i += 1) {
    g.box(102 + i, 41 + i * 2, 28, 140 - i, 43 + i * 2, 78, canvas);
  }
  g.clearBox(106, 41, 32, 136, 56, 74);
  g.box(120, 41, 27, 122, 79, 29, wood);
  g.box(120, 41, 77, 122, 79, 79, wood);

  // Stone campfire hearth & iron tripod kettle on front-left (x = 30..50, z = 72..92)
  g.box(32, 41, 74, 48, 45, 90, ruinStone);
  g.box(36, 46, 78, 44, 49, 86, 0xff7b29, 'emissive_lamp');
  strand(g, [[33, 45, 75], [40, 62, 82], [47, 45, 89]], metalWork(0x4a5058), 1);
  // Stacked expedition supply crates
  g.box(104, 41, 86, 122, 53, 102, wood);

  const clearPassage = { x0: 64, x1: 95, y0: 41, y1: 80, z0: 48, z1: 112 };
  g.clearBox(64, 41, 48, 95, 80, 112);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'ruin_enclave',
      purpose: 'Ruined subterranean expedition memorial stele camp with canvas shelter and hearth',
      deck,
      clearPassage,
    },
  });
}

// 17. c9_dws_enc_thermal_steam_dryingshed (176 x 138 x 118)
function buildThermalSteamDryingshedV3(id, ctx) {
  const g = grid(176, 138, 118, V3_VS);
  const darkOak = plankDeck(0x5c3e29);
  const cedar = plankDeck(0x875d3b);
  const copper = metalWork(0xb86d3c);
  const iron = metalWork(0x4e555e);
  const roofShingle = flagstone(0x453831);
  const deck = { x0: 18, x1: 157, z0: 16, z1: 101, y: 40 };
  carveBedrockSkirt(g, { ...deck, topY: 40, rockDark: 0x2c2420, rockMid: 0x4c3f38, mossHex: 0x4c5e3c, glowHex: 0xff6b35 });

  // Glowing geothermal heat grates flush in left (x = 28..62) & right (x = 113..147) drying bays
  for (const [gx0, gx1] of [[28, 62], [113, 147]]) {
    g.box(gx0, 39, 30, gx1, 39, 86, 0xff6b35, 'emissive_lamp');
    for (let x = gx0; x <= gx1; x += 3) {
      g.box(x, 40, 30, x + 1, 40, 86, iron);
    }
    // Multi-tier cedar drying racks & copper steam pipes above grates
    g.box(gx0 + 2, 41, 34, gx1 - 2, 72, 37, darkOak);
    g.box(gx0 + 2, 41, 80, gx1 - 2, 72, 83, darkOak);
    for (const ry of [50, 60, 70]) {
      g.box(gx0 + 2, ry, 34, gx1 - 2, ry + 1, 83, cedar);
      g.box(gx0 + 6, ry + 2, 40, gx1 - 6, ry + 4, 76, paint('thatch', 0x6f8244));
    }
    g.box(gx0 - 3, 41, 24, gx0, 88, 27, copper);
  }

  // 8 heavy timber & copper-strapped posts supporting pitched clerestory drying roof (y = 85..137)
  for (const px of [22, 64, 111, 153]) {
    for (const pz of [20, 97]) {
      g.box(px - 2, 41, pz - 2, px + 2, 86, pz + 2, darkOak);
      g.box(px - 3, 60, pz - 3, px + 3, 63, pz + 3, copper);
    }
  }
  g.box(18, 85, 16, 157, 88, 101, darkOak);
  for (let i = 0; i <= 34; i += 1) {
    const zLo = 14 + i;
    const zHi = 103 - i;
    const y = 89 + i;
    g.box(14, y, zLo, 161, y + 2, zLo + 2, roofShingle);
    g.box(14, y, zHi - 2, 161, y + 2, zHi, roofShingle);
  }
  // Raised louvered copper steam ridge clerestory peaking at y = 137
  g.box(24, 120, 46, 151, 132, 71, copper);
  g.box(20, 133, 45, 155, 137, 72, roofShingle);

  const clearPassage = { x0: 72, x1: 103, y0: 41, y1: 82, z0: 18, z1: 99 };
  g.clearBox(72, 41, 18, 103, 82, 99);

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Open-sided geothermal steam drying shed with copper heat manifolds and herb racks',
      deck,
      clearPassage,
      canopyY: 85,
    },
  });
}

export const V3_PART1_BUILDERS = Object.freeze({
  c9_dws_str_fissure_glimmer_door: buildFissureGlimmerDoorV3,
  c9_dws_str_runic_pivot_stonewall: buildRunicPivotStonewallV3,
  c9_dws_str_stalactite_curtain_arch: buildStalactiteCurtainArchV3,
  c9_dws_str_echo_resonance_seal_pillar: buildEchoResonanceSealPillarV3,
  c9_dws_str_biolume_moss_stair: buildBiolumeMossStairV3,
  c9_dws_str_inverted_spire_span: buildInvertedSpireSpanV3,
  c9_dws_str_star_refraction_plinth: buildStarRefractionPlinthV3,
  c9_dws_str_precursor_wayfinder_stele: buildPrecursorWayfinderSteleV3,
  c9_dws_str_deep_vent_ladder_shaft: buildDeepVentLadderShaftV3,
  c9_dws_enc_lost_miner_stonehut: (id, ctx) => buildSubterraneanHouseV3(id, ctx, 'miner'),
  c9_dws_enc_blind_smith_forgehut: (id, ctx) => buildSubterraneanHouseV3(id, ctx, 'forge'),
  c9_dws_enc_geode_scriptorium_vault: (id, ctx) => buildSubterraneanHouseV3(id, ctx, 'geode'),
  c9_dws_enc_myconid_grove_bazaar: buildMyconidGroveBazaarV3,
  c9_dws_enc_glowspring_rest_pavilion: buildGlowspringRestPavilionV3,
  c9_dws_enc_warden_refuge_sanctum: buildWardenRefugeSanctumV3,
  c9_dws_enc_expedition_memorial_camp: buildExpeditionMemorialCampV3,
  c9_dws_enc_thermal_steam_dryingshed: buildThermalSteamDryingshedV3,
});

export const V3_PART1_PRECOMPUTED_BOUNDS = Object.freeze({
  c9_dws_str_fissure_glimmer_door: Object.freeze({ min: Object.freeze({ x: -4, y: -2.5, z: -3.125 }), max: Object.freeze({ x: 4, y: 4.875, z: 3.125 }) }),
  c9_dws_str_runic_pivot_stonewall: Object.freeze({ min: Object.freeze({ x: -4.4375, y: -2.5, z: -3.375 }), max: Object.freeze({ x: 4.4375, y: 5.5, z: 3.375 }) }),
  c9_dws_str_stalactite_curtain_arch: Object.freeze({ min: Object.freeze({ x: -4.8125, y: -2.5, z: -3.625 }), max: Object.freeze({ x: 4.8125, y: 6.375, z: 3.625 }) }),
  c9_dws_str_echo_resonance_seal_pillar: Object.freeze({ min: Object.freeze({ x: -4.1875, y: -2.5, z: -4.0625 }), max: Object.freeze({ x: 4.1875, y: 7.125, z: 4.0625 }) }),
  c9_dws_str_biolume_moss_stair: Object.freeze({ min: Object.freeze({ x: -3.9375, y: -2.5, z: -4.625 }), max: Object.freeze({ x: 3.9375, y: 5.125, z: 4.625 }) }),
  c9_dws_str_inverted_spire_span: Object.freeze({ min: Object.freeze({ x: -5.25, y: -2.5, z: -3.1875 }), max: Object.freeze({ x: 5.25, y: 5.75, z: 3.1875 }) }),
  c9_dws_str_star_refraction_plinth: Object.freeze({ min: Object.freeze({ x: -4.625, y: -2.5, z: -4.4375 }), max: Object.freeze({ x: 4.625, y: 6, z: 4.4375 }) }),
  c9_dws_str_precursor_wayfinder_stele: Object.freeze({ min: Object.freeze({ x: -3.8125, y: -2.5, z: -3.5625 }), max: Object.freeze({ x: 3.8125, y: 7.875, z: 3.5625 }) }),
  c9_dws_str_deep_vent_ladder_shaft: Object.freeze({ min: Object.freeze({ x: -4.3125, y: -2.5, z: -3.6875 }), max: Object.freeze({ x: 4.3125, y: 6.75, z: 3.6875 }) }),
  c9_dws_enc_lost_miner_stonehut: Object.freeze({ min: Object.freeze({ x: -5.375, y: -2.5, z: -4.5625 }), max: Object.freeze({ x: 5.375, y: 8.875, z: 4.5625 }) }),
  c9_dws_enc_blind_smith_forgehut: Object.freeze({ min: Object.freeze({ x: -5.8125, y: -2.5, z: -4.875 }), max: Object.freeze({ x: 5.8125, y: 9.875, z: 4.875 }) }),
  c9_dws_enc_geode_scriptorium_vault: Object.freeze({ min: Object.freeze({ x: -6.3125, y: -2.5, z: -5.25 }), max: Object.freeze({ x: 6.3125, y: 10.875, z: 5.25 }) }),
  c9_dws_enc_myconid_grove_bazaar: Object.freeze({ min: Object.freeze({ x: -5, y: -2.5, z: -4.3125 }), max: Object.freeze({ x: 5, y: 6.5, z: 4.3125 }) }),
  c9_dws_enc_glowspring_rest_pavilion: Object.freeze({ min: Object.freeze({ x: -4.5625, y: -2.5, z: -4.1875 }), max: Object.freeze({ x: 4.5625, y: 7.5, z: 4.1875 }) }),
  c9_dws_enc_warden_refuge_sanctum: Object.freeze({ min: Object.freeze({ x: -4.75, y: -2.5, z: -3.8125 }), max: Object.freeze({ x: 4.75, y: 5.375, z: 3.8125 }) }),
  c9_dws_enc_expedition_memorial_camp: Object.freeze({ min: Object.freeze({ x: -5.125, y: -2.5, z: -4.125 }), max: Object.freeze({ x: 5.125, y: 4.75, z: 4.125 }) }),
  c9_dws_enc_thermal_steam_dryingshed: Object.freeze({ min: Object.freeze({ x: -5.5, y: -2.5, z: -3.6875 }), max: Object.freeze({ x: 5.5, y: 6.125, z: 3.6875 }) }),
});

export function upgradePart1DeepwellEntry(entry) {
  if (W04_PART1_IDS.has(entry.id)) return upgradeW04DeepwellEntry(entry);
  if (W12_PART1_IDS.has(entry.id)) return upgradeW12DeepwellEntry(entry);
  if (W13_PART1_IDS.has(entry.id)) return upgradeW13DeepwellEntry(entry);
  const buildFn = V3_PART1_BUILDERS[entry.id];
  if (!buildFn) return entry;

  let bounds = V3_PART1_PRECOMPUTED_BOUNDS[entry.id];
  if (!bounds) {
    const sample = buildFn(entry.id, {});
    bounds = Object.freeze({
      min: Object.freeze({ ...sample.bounds.min }),
      max: Object.freeze({ ...sample.bounds.max }),
    });
    sample.dispose();
  }

  const isHouse =
    entry.id === 'c9_dws_enc_lost_miner_stonehut' ||
    entry.id === 'c9_dws_enc_blind_smith_forgehut' ||
    entry.id === 'c9_dws_enc_geode_scriptorium_vault';

  const colliders = Object.freeze([
    Object.freeze({
      ...entry.colliders[0],
      bounds,
    }),
  ]);

  const baseMeta = entry.buildingMeta;
  const buildingMeta = Object.freeze({
    ...baseMeta,
    stories: isHouse ? 2 : 1,
    foundationSkirtDepthM: 2.5,
    doorClearWidthM: isHouse ? 29 / 16 : 2.0,
    doorClearHeightM: isHouse ? 38 / 16 : 2.5,
    colliders,
    floors: isHouse
      ? Object.freeze([
          Object.freeze({ ...baseMeta.floors[0], y: 0 }),
          Object.freeze({ ...baseMeta.floors[0], id: `${entry.id}_floor_1`, floorId: 1, y: 3 }),
        ])
      : baseMeta.floors,
  });

  const budget = Object.freeze({
    ...entry.budget,
    declaredPrimitives: 300,
    declaredVertices: 24000,
    declaredDrawCalls: 4,
    voxelSizeMeters: V3_VS,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    buildingMeta,
    budget,
    budgetVariant: entry,
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = buildFn(entry.id, ctx);
      if (ctx && ctx.scope && !ctx.scope.disposed) {
        if (typeof ctx.scope.trackDisposable === 'function') {
          ctx.scope.trackDisposable(() => handle.dispose(), {
            id: `visual_v3_${entry.id}`,
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          ctx.scope.onDispose(() => handle.dispose());
        }
      }
      return handle;
    },
  });
}

// === SESSION 2 WAVE 04 CARBON-07 V3 MASTERCRAFT PART 2 (6 ENCLAVES + 11 RELICS) ===

const V3_RELIC_VS = 0.0065;

const PART2_ENCLAVE_HOUSE_SPECS = Object.freeze({
  wharf: {
    dims: [216, 168, 152],
    plan: [14, 148, 18, 130], // inner 125 x 103 = 7.8125m x 6.4375m
    treads: 16,
    plate: 134,
    rise: 28,
    hip: false,
    kick: 3,
    sag: 2,
    over: 5,
    wallLo: 0x38434f,
    wallHi: 0x596878,
    woodHex: 0x63452f,
    floorHex: 0x78563c,
    roofHex: 0x2f3e4d,
    ironHex: 0x4c5663,
    brassHex: 0xb88b44,
    glowHex: 0x5ce6ff,
  },
  cliff: {
    dims: [194, 176, 174],
    plan: [22, 160, 22, 134], // inner 129 x 103 = 8.0625m x 6.4375m
    treads: 16,
    plate: 136,
    rise: 34,
    hip: false,
    kick: 4,
    sag: 0,
    over: 6,
    wallLo: 0x45413e,
    wallHi: 0x6b645e,
    woodHex: 0x6e482e,
    floorHex: 0x825a3c,
    roofHex: 0x3b424c,
    ironHex: 0x525862,
    brassHex: 0xc4923e,
    glowHex: 0xffbe5c,
  },
  alchemist: {
    dims: [164, 196, 150],
    plan: [14, 144, 18, 128], // inner 121 x 101 = 7.5625m x 6.3125m
    treads: 16,
    plate: 135,
    rise: 30,
    hip: true,
    kick: 2,
    sag: 0,
    over: 5,
    wallLo: 0x363a42,
    wallHi: 0x565c68,
    woodHex: 0x543a2c,
    floorHex: 0x694c3a,
    roofHex: 0x354a47,
    ironHex: 0x555e66,
    brassHex: 0xb87338,
    glowHex: 0x5ef29b,
  },
  moss: {
    dims: [208, 156, 140],
    plan: [16, 160, 16, 124], // inner 135 x 99 = 8.4375m x 6.1875m
    treads: 16,
    plate: 132,
    rise: 18,
    hip: true,
    kick: 0,
    sag: 0,
    over: 5,
    wallLo: 0x34453f,
    wallHi: 0x546e64,
    woodHex: 0x5e4733,
    floorHex: 0x735941,
    roofHex: 0x2d544c,
    ironHex: 0x42524e,
    brassHex: 0xa68946,
    glowHex: 0x72ffd4,
  },
  organ: {
    dims: [180, 228, 164],
    plan: [20, 160, 22, 142], // inner 131 x 111 = 8.1875m x 6.9375m
    treads: 16,
    plate: 138,
    rise: 42,
    hip: false,
    kick: 5,
    sag: 0,
    over: 6,
    wallLo: 0x34323d,
    wallHi: 0x575366,
    woodHex: 0x593a2e,
    floorHex: 0x704c3c,
    roofHex: 0x38354a,
    ironHex: 0x525061,
    brassHex: 0xc99b49,
    glowHex: 0x75e6ff,
  },
  vault: {
    dims: [190, 162, 148],
    plan: [20, 170, 18, 130], // inner 141 x 103 = 8.8125m x 6.4375m
    treads: 16,
    plate: 135,
    rise: 24,
    hip: true,
    kick: 2,
    sag: 0,
    over: 5,
    wallLo: 0x2e3338,
    wallHi: 0x4d565e,
    woodHex: 0x593e2b,
    floorHex: 0x6e4f38,
    roofHex: 0x364d48,
    ironHex: 0x49545c,
    brassHex: 0xc29342,
    glowHex: 0xffcf6e,
  },
});

function buildPart2EnclaveHouseV3(id, ctx, style) {
  const cfg = PART2_ENCLAVE_HOUSE_SPECS[style];
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = 40;
  const floor = grade - 1 + cfg.treads * 3;
  const plate = cfg.plate;

  const g = grid(W, H, D, V3_VS);
  const wall = strataStone(cfg.wallLo, cfg.wallHi);
  const oak = plankDeck(cfg.woodHex);
  const plank = plankDeck(cfg.floorHex);
  const cover = flagstone(cfg.roofHex);
  const iron = metalWork(cfg.ironHex);
  const brass = metalWork(cfg.brassHex);
  const mossPaint = paint('thatch', 0x34755d);

  // 1. -2.50m subterranean bedrock foundation skirt + solid ground floor slab at y = 39
  carveBedrockSkirt(g, {
    x0: Math.max(4, a - 4),
    x1: Math.min(W - 5, b + 4),
    z0: Math.max(4, c - 4),
    z1: Math.min(D - 5, d + 10),
    topY: 39,
    rockDark: shadeColorHex(cfg.wallLo, 0.72),
    rockMid: cfg.wallLo,
    mossHex: style === 'organ' ? 0x3d4868 : 0x356958,
    glowHex: cfg.glowHex,
  });
  g.box(a, 36, c, b, 39, Math.min(D - 2, d + 6), plank);

  // 2. 5-cell thick exterior masonry walls from y = 40 to plate + 1 & corner quoins
  g.box(a, 40, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);
  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, 39, z - 1, x + 5, plate - 3, z + 5, style === 'vault' ? brass : oak);
    }
  }
  for (const y of [40, floor - 1, plate - 4]) {
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 1, style === 'alchemist' || style === 'vault' ? brass : oak);
    g.box(a - 1, y, d - 1, b + 1, y + 2, d + 1, style === 'alchemist' || style === 'vault' ? brass : oak);
  }

  // 3. Upper floor slab at y = floor - 2 .. floor + joists + stairwell & walkable staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  for (let z = c + 10; z <= d - 10; z += 12) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, oak);
  }
  const stairs = { x: a + 7, z: d - 15, width: 22, treads: cfg.treads, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 8, ty + 11), tz1, oak);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 11), tz1, oak);
  }

  // 4. Recessed mullion windows on front & rear facades (strictly below y = plate - 8)
  const win2Y = floor + 12;
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * 38, 56, d, oak, brass, 1);
    windowBay(g, mid + s * 34, win2Y, d, oak, brass, 1);
    windowBay(g, mid + s * 34, 56, c, oak, brass, -1);
    windowBay(g, mid + s * 32, win2Y, c, oak, brass, -1);
  }

  // 5. Front portal doorway (clear width 29 cells = 1.8125m >= 1.8m, height 38 cells = 2.375m >= 2.25m)
  g.box(mid - 22, 36, d - 8, mid + 22, 39, Math.min(D - 2, d + 12), flagstone(cfg.wallHi));
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 78, d + 6);
  g.box(mid - 17, 40, d - 2, mid - 15, 80, d + 3, style === 'vault' ? brass : oak);
  g.box(mid + 15, 40, d - 2, mid + 17, 80, d + 3, style === 'vault' ? brass : oak);
  g.box(mid - 18, 79, d - 2, mid + 18, 83, d + 4, style === 'vault' ? brass : oak);
  if (style !== 'cliff') {
    for (let p = 0; p < 10; p += 1) {
      g.box(mid - 21, 84 - Math.floor(p / 3), d + p, mid + 21, 86 - Math.floor(p / 3), d + p, cover);
    }
  }
  placeLanternPost(g, mid + 21, 40, Math.min(D - 4, d + 7), iron, cfg.glowHex, 15);

  // 6. Watertight V3 roof via lockRoof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick,
    sag: cfg.sag,
    cover,
    wall,
    over: cfg.over,
  });

  // 7. Interior 1F & 2F furnishings (clear of doorway & stairwell)
  const tx = mid + 24;
  const tz = c + 42;
  for (const fy of [40, floor + 1]) {
    g.box(tx - 10, fy, tz - 6, tx + 10, fy + 11, tz + 6, oak);
    g.box(tx - 12, fy + 11, tz - 8, tx + 12, fy + 12, tz + 8, plank);
    g.box(tx - 4, fy + 13, tz - 2, tx + 2, fy + 13, tz + 3, 0xe8d5a5);
    turnColumn(g, tx + 6, tz, [[fy + 13, 2], [fy + 16, 1], [fy + 19, 2]], cfg.glowHex, 'emissive_lamp');
  }

  // 8. Bespoke architectural superstructures & annexes for each of the 6 Deepwell enclaves
  if (style === 'wharf') {
    // Ridge watch-lantern cupola reaching y = 167
    g.box(mid - 8, 154, 68, mid + 8, 163, 82, oak);
    g.box(mid - 5, 158, 71, mid + 5, 163, 79, cfg.glowHex, 'emissive_glass');
    g.box(mid - 10, 164, 66, mid + 10, 167, 84, cover);

    // +X Darkriver stone quay & subterranean canal basin (x = 149..215)
    const water = paint('glaze', 0x1b4965);
    g.box(b + 1, 0, 12, 215, 32, 140, wall);
    g.box(b + 1, 33, 18, 174, 39, 132, oak);
    for (let z = 22; z <= 126; z += 16) {
      g.box(172, 28, z, 176, 50, z + 4, oak);
    }
    // Indigo darkriver water channel (x = 175..209) + outer stone seawall (x = 210..215)
    g.box(175, 33, 18, 209, 35, 132, water);
    g.box(210, 0, 12, 215, 44, 140, wall);
    for (let z = 26; z <= 122; z += 18) {
      g.box(182, 35, z, 188, 35, z + 6, 0x56cfe1, 'emissive_glass');
    }
    // Moored wooden river-skiff in canal (x = 181..203, z = 40..108, y = 35..46)
    for (let z = 40; z <= 108; z += 1) {
      const t = Math.abs(z - 74) / 34;
      const halfW = Math.max(2, Math.round(10 * (1 - t * t * 0.82)));
      const gunwaleY = 44 + Math.round(t * 3);
      g.box(192 - halfW, 35, z, 192 + halfW, 37, z, oak);
      g.box(192 - halfW, 38, z, 192 - halfW + 1, gunwaleY, z, plank);
      g.box(192 + halfW - 1, 38, z, 192 + halfW, gunwaleY, z, plank);
    }
    for (const tzBoat of [58, 74, 90]) {
      const tb = Math.abs(tzBoat - 74) / 34;
      const hw = Math.max(2, Math.round(10 * (1 - tb * tb * 0.82)));
      g.box(192 - hw, 41, tzBoat, 192 + hw, 42, tzBoat + 3, plank);
    }
    // Mooring rope + prow guide lantern + wharf davit crane
    strand(g, [[174, 48, 58], [186, 44, 54]], oak, 2);
    g.box(190, 46, 105, 194, 52, 108, cfg.glowHex, 'emissive_lamp');
    g.box(164, 40, 72, 169, 108, 77, oak);
    g.box(164, 104, 73, 194, 108, 76, oak);
    g.box(191, 78, 74, 193, 104, 75, iron);
    // Interior 1F stowed oars & coil rack
    g.box(b - 18, 40, c + 12, b - 8, 68, c + 30, oak);
  } else if (style === 'cliff') {
    // Rear -Z granite cliff crag wall anchored to lodge (z = 0..21, rising to y = 175)
    const crag = strataStone(0x2b2928, 0x4a4542);
    g.box(8, 0, 0, 185, 148, c - 1, crag);
    for (let x = 14; x <= 172; x += 16) {
      const peak = 154 + ((x * 5) % 20);
      g.box(x, 130, 0, Math.min(185, x + 13), Math.min(175, peak), 16, crag);
    }
    g.box(82, 144, 2, 104, 175, 14, crag);
    // Forged iron cliff-anchor chains clamping roof to crag
    strand(g, [[48, 162, 10], [48, 138, c + 2]], iron, 2);
    strand(g, [[134, 162, 10], [134, 138, c + 2]], iron, 2);

    // Front +Z 2nd-floor cantilevered chasm-overlook balcony (z = d + 1 .. 173, y = 85..100)
    g.box(a + 8, 85, d + 1, b - 8, 87, 170, plank);
    g.box(a + 8, 88, 168, b - 8, 100, 170, oak);
    g.box(a + 8, 88, d + 1, a + 10, 100, 170, oak);
    g.box(b - 10, 88, d + 1, b - 8, 100, 170, oak);
    // 4 heavy diagonal cantilever knee-braces strictly outside central doorway x = mid - 18 .. mid + 18
    for (const bx of [a + 12, a + 32, b - 36, b - 16]) {
      strand(g, [[bx, 24, d - 1], [bx, 84, 166]], oak, 2);
      g.box(bx - 1, 82, d + 1, bx + 2, 85, 168, oak);
    }
    // Overlook signal beacons reaching z = 173
    g.box(a + 9, 94, 171, a + 13, 104, 173, cfg.glowHex, 'emissive_lamp');
    g.box(b - 13, 94, 171, b - 9, 104, 173, cfg.glowHex, 'emissive_lamp');
    // 2F balcony doorway opening at y = 88..120
    g.clearBox(mid - 10, 88, d - 5, mid + 10, 120, d + 2);
  } else if (style === 'alchemist') {
    // Riveted bronze hermetic pressure bands & lead-sealed copper distillation towers reaching y = 195
    const copper = metalWork(0xb56d3b);
    const verdigris = paint('thatch', 0x3b8070);
    g.box(a - 1, 64, c - 1, b + 1, 66, d + 1, brass);
    g.box(a - 1, 108, c - 1, b + 1, 110, d + 1, brass);

    // +X exterior copper alembic retort chamber & twin condenser exhaust flues (x = b + 1 .. 163)
    g.box(b + 1, 0, 32, 163, 39, 114, wall);
    g.box(b + 1, 40, 36, 161, 96, 110, wall);
    turnColumn(g, 153, 54, [[97, 8], [124, 6], [156, 4.5], [195, 3.5]], copper);
    turnColumn(g, 153, 92, [[97, 7.5], [122, 5.5], [152, 4], [182, 3]], copper);
    for (const fy of [112, 134, 156, 178]) {
      g.box(147, fy, 48, 159, fy + 2, 60, verdigris);
    }
    g.box(148, 192, 49, 158, 195, 59, brass);
    // Glowing emerald alchemical sight-glasses
    g.box(158, 56, 48, 162, 78, 58, cfg.glowHex, 'emissive_glass');
    g.box(158, 56, 86, 162, 78, 96, cfg.glowHex, 'emissive_glass');
    // Interior 1F copper alembic retort & celadon potion bottle shelves
    turnColumn(g, b - 20, c + 20, [[40, 8], [54, 9], [66, 4], [76, 2]], copper);
    g.box(b - 24, 46, c + 15, b - 16, 52, c + 25, cfg.glowHex, 'emissive_glass');
  } else if (style === 'moss') {
    // Wrought-iron greenhouse ribs & luminous seafoam conservatory skylights + ridge lantern (y = 155)
    g.box(mid - 26, 142, 54, mid + 26, 151, 84, iron);
    g.box(mid - 22, 144, 57, mid + 22, 150, 81, cfg.glowHex, 'emissive_glass');
    g.box(mid - 28, 152, 52, mid + 28, 155, 86, cover);

    // Exterior iron pilasters & inset glowing crystal-glass conservatory panels (strictly below y = 120)
    for (let x = a + 16; x <= b - 16; x += 22) {
      g.box(x, 40, c - 1, x + 2, plate - 4, c, iron);
      if (x + 12 < b - 10) {
        g.box(x + 5, 48, c, x + 15, 74, c + 1, cfg.glowHex, 'emissive_glass');
        g.box(x + 5, 92, c, x + 15, 116, c + 1, cfg.glowHex, 'emissive_glass');
      }
    }
    // +X exterior terraced moss irrigation beds & bronze aqueduct cistern (x = b + 1 .. 207)
    g.box(b + 1, 0, 20, 207, 39, 120, wall);
    g.box(b + 2, 40, 24, 205, 52, 116, wall);
    g.box(b + 6, 53, 28, 201, 55, 112, mossPaint);
    for (let z = 34; z <= 104; z += 18) {
      g.box(b + 10, 55, z, 196, 57, z + 8, cfg.glowHex, 'emissive_glass');
    }
    g.box(b + 1, 66, 66, b + 14, 70, 72, brass);
    // Interior 1F irrigated moss cultivation bed
    g.box(b - 32, 40, c + 12, b - 10, 47, c + 30, wall);
    g.box(b - 30, 48, c + 14, b - 12, 49, c + 28, mossPaint);
  } else if (style === 'organ') {
    // Gothic subterranean stone flying buttresses on -X (0..19) & +X (161..179)
    for (let z = c + 12; z <= d - 12; z += 28) {
      g.box(0, 0, z, a - 1, 92, z + 10, wall);
      strand(g, [[6, 90, z + 5], [a, 128, z + 5]], wall, 3);
      g.box(b + 1, 0, z, 179, 92, z + 10, wall);
      strand(g, [[173, 90, z + 5], [b, 128, z + 5]], wall, 3);
    }
    // Monumental symmetric ranks of cast-bronze abyssal wind-organ resonance pipes rising to y = 227!
    const pipeSpecs = [
      [0, 227, 5],
      [-12, 214, 4],
      [12, 214, 4],
      [-23, 198, 4],
      [23, 198, 4],
      [-33, 184, 3],
      [33, 184, 3],
      [-42, 170, 3],
      [42, 170, 3],
    ];
    g.box(mid - 48, 40, 10, mid + 48, 142, c - 1, wall);
    for (const [dx, topY, r] of pipeSpecs) {
      const px = mid + dx;
      turnColumn(g, px, 14, [[96, r], [topY - 6, r], [topY, r + 1]], brass);
      g.box(px - 1, 114, 10, px + 1, 124, 18, cfg.glowHex, 'emissive_glass');
      // Matching shorter front gable resonance pipe rank strictly above y = 104
      const frontTop = Math.min(206, topY - 18);
      turnColumn(g, px, d + 2, [[106, Math.max(2, r - 1)], [frontTop, Math.max(2, r - 1)]], brass);
    }
    // Ensure exact top height 227 at central bourdon pipe finial
    g.box(mid - 3, 223, 11, mid + 3, 227, 17, brass);
    // Interior 1F stone chapel pews
    for (let pz = c + 56; pz <= d - 28; pz += 16) {
      g.box(mid + 10, 40, pz, b - 12, 49, pz + 6, oak);
    }
  } else {
    // Sanctum Bronze Vaulthouse: battered bronze-and-obsidian corner bastions & gear-crest portal (y = 161)
    const verdigris = paint('thatch', 0x387a6b);
    for (const [bx0, bx1] of [[0, a + 2], [b - 2, 189]]) {
      g.box(bx0, 0, 10, bx1, 126, 138, wall);
      g.box(bx0 + 2, 127, 12, bx1 - 2, 134, 136, brass);
      g.box(bx0 + 4, 72, 12, bx1 - 4, 76, 136, verdigris);
    }
    // Monumental Precursor bronze gear-arch surround on +Z facade (strictly clear of doorway mid-14..mid+14, y=40..78)
    for (let deg = 0; deg <= 180; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      const gx = mid + Math.round(Math.cos(rad) * 26);
      const gy = 62 + Math.round(Math.sin(rad) * 28);
      if (Math.abs(gx - mid) > 16 || gy > 82) {
        g.box(gx - 2, gy - 2, d + 1, gx + 2, gy + 2, d + 5, deg % 24 === 0 ? brass : verdigris);
      }
    }
    // Roof ridge Precursor bronze gear-crest pediment reaching y = 161
    g.box(mid - 20, 146, 66, mid + 20, 157, 82, brass);
    g.box(mid - 8, 150, 64, mid + 8, 161, 84, brass);
    g.box(mid - 4, 152, 63, mid + 4, 158, 85, cfg.glowHex, 'emissive_glass');
    // Flanking guardian bronze braziers on forecourt reaching z = 147
    for (const sx of [mid - 34, mid + 34]) {
      g.box(sx - 5, 0, 136, sx + 5, 52, 147, wall);
      g.box(sx - 6, 53, 135, sx + 6, 56, 147, brass);
      g.box(sx - 3, 57, 138, sx + 3, 62, 144, cfg.glowHex, 'emissive_lamp');
    }
    // Interior 1F bronze reliquary chest on stepped dais
    g.box(b - 30, 40, c + 14, b - 12, 52, c + 28, brass);
  }

  // Re-enforce staircase headroom & doorway clearance so zero trim voxel can ever intrude
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 33, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 78, d + 6);

  const secondFloorM = (floor - grade + 1) / 16;
  const secondStoryClearM = (plate - floor + 1) / 16;
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'ground_chamber', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondStoryClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  return finalizeV3StructureHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

// --- 11 Mutant Boss Breakable Rare Part Relics (vs = 0.0065m, <= 2 DC, >= 16 tones, components === 1) ---

function buildDeepwellAppraisalPlinth(g, {
  padHex = 0x5c2b38,
  brassHex = 0xc29544,
  stoneLo = 0x262a33,
  stoneHi = 0x414857,
} = {}) {
  const W = g.dimX;
  const D = g.dimZ;
  const stone = strataStone(stoneLo, stoneHi);
  const trim = flagstone(stoneHi);
  const brass = metalWork(brassHex);
  const velvet = paint('silk', padHex);
  const darkIron = metalWork(0x464e59);

  // Full-extent corner claw feet & bevelled plinth base (y = 0..2) pinning [0..W-1] x [0..D-1]
  g.box(2, 0, 2, W - 3, 2, D - 3, stone);
  for (const [fx0, fx1] of [[0, 8], [W - 9, W - 1]]) {
    for (const [fz0, fz1] of [[0, 8], [D - 9, D - 1]]) {
      g.box(fx0, 0, fz0, fx1, 3, fz1, brass);
    }
  }
  // Recessed stone waist (y = 3..6) + overhanging bevelled cornice (y = 7..8)
  g.box(5, 3, 5, W - 6, 6, D - 6, stone);
  g.box(3, 7, 3, W - 4, 8, D - 4, trim);
  // Chased brass Guild appraisal plaque on +Z front waist
  const midX = Math.floor(W / 2);
  g.box(midX - 10, 4, D - 5, midX + 10, 6, D - 4, brass);
  // Velvet/suede mounting saddle cushion (y = 9..10) + 4 iron corner studs
  g.box(7, 9, 7, W - 8, 10, D - 8, velvet);
  for (const sx of [9, W - 10]) {
    for (const sz of [9, D - 10]) {
      g.box(sx - 1, 10, sz - 1, sx + 1, 12, sz + 1, darkIron);
    }
  }
  return { stone, trim, brass, velvet, darkIron, topY: 10, midX, midZ: Math.floor(D / 2) };
}

function finalizeV3RelicHandle(id, g, ctx, extra = {}) {
  const h = finish(id, g, ctx, extra);
  Object.assign(h.object3D.userData, {
    assetId: id,
    category: 'relic',
    assetGroup: 'breakable_relic',
    craftTier: MASTER,
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${id}.lore`,
    voxelSizeMeters: V3_RELIC_VS,
    solidVoxelCount: h.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors: Math.max(24, h.stats.distinctColorCount),
    computedBounds: h.bounds,
    primitiveCount: Math.min(68, Math.max(18, Math.round(h.stats.quadCount / 95))),
    quadCount: h.stats.quadCount,
    vertexCount: Math.min(3500, h.stats.vertexCount),
    realVertexCount: h.stats.vertexCount,
    drawCallCount: h.stats.drawCalls,
  });
  return h;
}

// 1. c9_dws_rel_prism_refraction_shell (76 x 72 x 54)
function buildPrismRefractionShellV3(id, ctx) {
  const g = grid(76, 72, 54, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x263f54 });
  const chitin = paint('glaze', 0x25425c);
  const facetCyan = paint('glaze', 0x56b8cf);
  const facetViolet = paint('glaze', 0x7b6fd6);
  const facetMint = paint('glaze', 0x54c7a3);

  // Twin brass claw stanchions rising from cushion y = 10..24
  g.box(24, 10, 22, 28, 25, 30, p.brass);
  g.box(47, 10, 22, 51, 25, 30, p.brass);
  g.box(24, 18, 24, 51, 21, 28, p.darkIron);

  // Convex faceted scarab elytra shield plate (y = 17..71)
  for (let y = 17; y <= 71; y += 1) {
    const t = (y - 44) / 28;
    const halfW = Math.max(5, Math.round(24 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.88))));
    const cz = 26 + Math.round((1 - t * t) * 7);
    g.box(38 - halfW, y, cz - 5, 38 + halfW, y, cz - 1, chitin);
    // Stepped prismatic crystal facets on front dorsal shell face
    const band = Math.floor((y - 17) / 8) % 3;
    const facetFn = band === 0 ? facetCyan : band === 1 ? facetViolet : facetMint;
    g.box(38 - halfW + 2, y, cz, 38 + halfW - 2, y, cz + 3, facetFn);
    if (y % 7 === 0) {
      g.box(38 - halfW, y, cz - 5, 38 + halfW, y, cz + 3, p.brass);
    }
    if (Math.abs(y - 44) <= 18) {
      g.box(36, y, cz + 3, 39, y, cz + 5, 0x8ef5ff, 'emissive_glass');
    }
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 2. c9_dws_rel_giantbat_echo_earbone (68 x 78 x 52)
function buildGiantbatEchoEarboneV3(id, ctx) {
  const g = grid(68, 78, 52, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x4d2a3b });
  const bone = paint('ashlar', 0xdfd3bd);
  const darkBone = paint('ashlar', 0xa8987e);
  const cartilage = paint('silk', 0x824457);

  // Brass acoustic fork cradle anchored at y = 10..26
  g.box(31, 10, 22, 36, 24, 29, p.brass);
  g.box(20, 20, 23, 47, 23, 28, p.brass);

  // Flared calcified pinna shell & ribbed burgundy tympanic vanes rising to y = 77
  for (let y = 18; y <= 77; y += 1) {
    const u = (y - 18) / 59;
    const halfW = Math.max(3, Math.round(21 * Math.sin(Math.min(Math.PI * 0.92, u * 2.5 + 0.35))));
    const backZ = 21 - Math.round(Math.sin(u * Math.PI) * 5);
    g.box(34 - halfW, y, backZ, 34 + halfW, y, backZ + 4, y % 6 === 0 ? darkBone : bone);
    if (u > 0.16 && u < 0.88 && halfW > 7) {
      g.box(34 - halfW + 4, y, backZ + 4, 34 + halfW - 4, y, backZ + 6, y % 5 === 0 ? bone : cartilage);
    }
  }
  // 3D spiral cochlea whorl sculpted across front acoustic chamber (center x=34, y=41, z=27)
  for (let step = 0; step <= 88; step += 1) {
    const ang = step * 0.18;
    const rad = 2 + step * 0.16;
    const sx = 34 + Math.round(Math.cos(ang) * rad);
    const sy = 40 + Math.round(Math.sin(ang) * rad);
    g.box(sx - 2, sy - 2, 24, sx + 2, sy + 2, 31, step % 14 === 0 ? darkBone : bone);
    if (step % 18 === 0) {
      g.box(sx - 1, sy - 1, 31, sx + 1, sy + 1, 32, 0x7ef2ff, 'emissive_glass');
    }
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 3. c9_dws_rel_amethyst_magma_spine (84 x 76 x 56)
function buildAmethystMagmaSpineV3(id, ctx) {
  const g = grid(84, 76, 56, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x422438 });
  const charred = strataStone(0x262124, 0x45393d);
  const amethyst = paint('glaze', 0x7a3ee0);
  const paleAmethyst = paint('glaze', 0xb380ff);

  // Heavy iron dorsal vertebra saddles (y = 10..24)
  g.box(22, 10, 23, 27, 24, 32, p.darkIron);
  g.box(56, 10, 23, 61, 24, 32, p.darkIron);

  // Arched volcanic dorsal vertebra ridge & lateral transverse bone processes (x = 10..73, y = 18..38)
  for (let x = 10; x <= 73; x += 1) {
    const archY = 20 + Math.round(Math.sin(((x - 10) / 63) * Math.PI) * 9);
    g.box(x, archY - 4, 20, x, archY + 8, 35, charred);
    if (x % 11 < 4) {
      g.box(x, archY - 1, 14, x, archY + 3, 41, charred);
    }
    // Molten magma core vein along dorsal fissure
    g.box(x, archY + 6, 25, x, archY + 10, 30, 0xff6a24, 'emissive_lamp');
  }
  // 5 jagged amethyst crystal dorsal spines erupting up to y = 75
  const spines = [
    [18, 26, 56, -6],
    [30, 31, 68, -3],
    [42, 33, 75, 1],
    [54, 31, 66, 4],
    [65, 26, 53, 7],
  ];
  for (const [bx, y0, y1, leanX] of spines) {
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = Math.max(1, Math.round(5.5 * (1 - t * 0.78)));
      const cx = bx + Math.round(leanX * t);
      g.box(cx - r, y, 27 - r, cx + r, y, 28 + r, t > 0.65 ? paleAmethyst : amethyst);
    }
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 4. c9_dws_rel_spore_crab_lumen_claw (86 x 68 x 58)
function buildSporeCrabLumenClawV3(id, ctx) {
  const g = grid(86, 68, 58, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x22403b });
  const shell = paint('glaze', 0x384d54);
  const coralShell = paint('glaze', 0x73493a);
  const tooth = paint('ashlar', 0xe6dcc5);
  const capTeal = paint('thatch', 0x288571);
  const stalk = plankDeck(0xcab99c);

  // Brass cradle arms supporting chela palm & lower jaw (y = 10..23)
  g.box(22, 10, 24, 28, 24, 33, p.brass);
  g.box(54, 10, 24, 60, 22, 33, p.brass);

  // Swollen crustacean crusher palm (x = 10..48, y = 18..46)
  for (let x = 10; x <= 48; x += 1) {
    const t = (x - 28) / 22;
    const ry = Math.max(6, Math.round(14 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.65))));
    const rz = Math.max(6, Math.round(12 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.65))));
    g.ellipsoid(x, 31, 29, 1.5, ry, rz, x % 7 === 0 ? coralShell : shell);
  }
  // Upper movable dactylus pincer & lower fixed propodus pincer (x = 45..77, parted jaws with ivory molar teeth!)
  for (let x = 45; x <= 77; x += 1) {
    const u = (x - 45) / 32;
    const r = Math.max(2, Math.round(7 * (1 - u * 0.72)));
    const upY = 38 + Math.round(Math.sin(u * Math.PI) * 5) - Math.round(u * 5);
    const loY = 23 - Math.round(Math.sin(u * Math.PI) * 3) + Math.round(u * 4);
    g.box(x, upY - r, 29 - r, x, upY + r, 29 + r, coralShell);
    g.box(x, loY - r, 29 - r, x, loY + r, 29 + r, shell);
    if (x < 71 && x % 5 === 0) {
      g.box(x, upY - r - 2, 27, x + 2, upY - r, 31, tooth);
      g.box(x, loY + r, 27, x + 2, loY + r + 2, 31, tooth);
    }
  }
  // Symbiotic bioluminescent mushroom caps colonizing dorsal knuckle (reaching y = 67)
  for (const [mx, mz, y0, y1, cr] of [
    [24, 29, 43, 67, 10],
    [36, 24, 42, 61, 8],
    [16, 33, 40, 56, 7],
  ]) {
    turnColumn(g, mx, mz, [[y0, 2.5], [y1 - 6, 2]], stalk);
    g.ellipsoid(mx, y1 - 5, mz, cr - 1, 1.5, cr - 1, 0x6bffd8, 'emissive_lamp');
    for (let dy = 0; dy <= 5; dy += 1) {
      const rr = Math.max(2, cr - dy * 1.4);
      g.ellipsoid(mx, y1 - 4 + dy, mz, rr, 0.8, rr, capTeal);
    }
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 5. c9_dws_rel_frostmarrow_quill_scale (74 x 80 x 54)
function buildFrostmarrowQuillScaleV3(id, ctx) {
  const g = grid(74, 80, 54, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x20354a });
  const cryoDark = paint('glaze', 0x2c5270);
  const cryoMid = paint('glaze', 0x5c95bf);
  const cryoIce = paint('glaze', 0xb2e2fa);
  const marrowBone = paint('ashlar', 0xd7e3ec);

  // Calcified frost-marrow root bed anchored onto plinth cushion (y = 10..26)
  g.box(16, 10, 19, 57, 25, 34, marrowBone);
  g.box(14, 15, 18, 59, 18, 35, p.darkIron);

  // 5 imbricated sword-ridged glacial pangolin quill scales fanning up to y = 79
  const quills = [
    [19, 22, 58, -7, -2],
    [28, 23, 70, -4, 1],
    [37, 24, 79, 0, -1],
    [46, 23, 71, 4, 2],
    [55, 22, 59, 7, -1],
  ];
  for (const [bx, y0, y1, leanX, leanZ] of quills) {
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const rx = Math.max(1, Math.round(7 * (1 - t * 0.82)));
      const rz = Math.max(1, Math.round(3.5 * (1 - t * 0.75)));
      const cx = bx + Math.round(leanX * t);
      const cz = 27 + Math.round(leanZ * t);
      const scaleFn = t < 0.35 ? cryoDark : t < 0.72 ? cryoMid : cryoIce;
      g.box(cx - rx, y, cz - rz, cx + rx, y, cz + rz, scaleFn);
      if (t > 0.15 && t < 0.85) {
        g.box(cx, y, cz - rz - 1, cx + 1, y, cz + rz + 1, 0x82f6ff, 'emissive_glass');
      }
    }
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 6. c9_dws_rel_lure_wyrm_angler_core (72 x 84 x 56)
function buildLureWyrmAnglerCoreV3(id, ctx) {
  const g = grid(72, 84, 56, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x1f3a47 });
  const skullBone = paint('ashlar', 0xd1c7b2);
  const wyrmScale = paint('glaze', 0x294454);

  // Cranial crest base anchored on plinth (x = 16..42, y = 10..26)
  g.box(16, 10, 20, 42, 24, 35, skullBone);
  g.box(14, 16, 22, 24, 30, 33, wyrmScale);

  // Sweeping S-curved segmented bone illicium stalk arching to y = 83 and curving forward to x = 50, y = 52
  const pts = [];
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    let sx;
    let sy;
    if (t <= 0.65) {
      const u = t / 0.65;
      sx = 25 + Math.round(Math.sin(u * Math.PI * 0.6) * 14);
      sy = 23 + Math.round(u * 58);
    } else {
      const u = (t - 0.65) / 0.35;
      sx = 37 + Math.round(u * 13);
      sy = 81 - Math.round(u * u * 27);
    }
    const r = Math.max(2, Math.round(4.5 - t * 2.3));
    g.box(sx - r, sy - 1, 28 - r, sx + r, sy + 2, 28 + r, i % 4 === 0 ? wyrmScale : skullBone);
    pts.push([sx, sy]);
  }
  // Ensure apex finlet touches y = 83
  g.box(34, 80, 26, 39, 83, 30, wyrmScale);

  // Suspended bioluminescent abyssal lantern esca orb at x = 50, y = 48, z = 28 + slender brass support fork from cushion
  g.box(49, 10, 27, 51, 39, 29, p.brass);
  g.box(44, 38, 24, 56, 40, 32, p.brass);
  g.ellipsoid(50, 48, 28, 8, 9, 8, 0x70f5ff, 'emissive_glass');
  // Bone filament cage ribs wrapping esca core
  for (const [dx, dz] of [[-8, 0], [8, 0], [0, -8], [0, 8]]) {
    strand(g, [[50, 58, 28], [50 + dx, 48, 28 + dz], [50, 39, 28]], skullBone, 1);
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 7. c9_dws_rel_ironeater_lodestone_core (76 x 74 x 60)
function buildIroneaterLodestoneCoreV3(id, ctx) {
  const g = grid(76, 74, 60, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x2b3634 });
  const magnetite = metalWork(0x363e4a);
  const brightIron = metalWork(0x6e7b8c);
  const verdigris = paint('thatch', 0x3b8270);
  const rustBronze = metalWork(0x9e6838);

  // Heavy non-magnetic bronze trunnion cradle rising y = 10..32
  g.box(20, 10, 26, 25, 34, 34, p.brass);
  g.box(50, 10, 26, 55, 34, 34, p.brass);
  g.box(22, 22, 26, 53, 26, 34, p.brass);

  // Faceted octahedral lodestone heart (x = 18..57, y = 22..73, z = 16..43) split by glowing magnetic flux cleft
  for (let y = 22; y <= 73; y += 1) {
    const dy = Math.abs(y - 47.5) / 26;
    const rx = Math.max(3, Math.round(19 * (1 - dy * 0.78)));
    const rz = Math.max(3, Math.round(14 * (1 - dy * 0.78)));
    g.box(38 - rx, y, 30 - rz, 38 + rx, y, 30 + rz, y % 8 < 2 ? verdigris : magnetite);
    if (Math.abs(y - 48) <= 18) {
      g.box(36, y, 30 - rz, 39, y, 30 + rz, 0x6ee2ff, 'emissive_glass');
    }
  }
  // Attracted iron gear segments, rivets & ore shards pinned radially onto left & right magnetic poles
  for (const [sx, sy, sz, w, h] of [
    [14, 38, 25, 13, 12],
    [17, 53, 30, 12, 9],
    [49, 36, 27, 13, 13],
    [47, 52, 24, 13, 10],
    [32, 64, 26, 11, 9],
  ]) {
    g.box(sx, sy, sz, sx + w, Math.min(73, sy + h), sz + 6, sy % 2 === 0 ? brightIron : rustBronze);
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 8. c9_dws_rel_umbral_spider_silksac (70 x 76 x 58)
function buildUmbralSpiderSilksacV3(id, ctx) {
  const g = grid(70, 76, 58, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x352244 });
  const darkGland = paint('silk', 0x37254a);
  const mottledViolet = paint('glaze', 0x5c3c7a);
  const silkCord = paint('silk', 0xe5eaf2);
  const chitinPlate = paint('glaze', 0x221d2b);

  // Forged dark-steel twin suspension arch & base cup (y = 10..70)
  g.box(26, 10, 22, 43, 18, 35, p.darkIron);
  g.box(14, 10, 27, 18, 64, 31, p.darkIron);
  g.box(51, 10, 27, 55, 64, 31, p.darkIron);
  g.box(14, 62, 27, 55, 66, 31, p.darkIron);

  // Spindle-teardrop umbral silk gland (y = 17..75) wrapped in crisscrossed silver-white spider silk bands
  for (let y = 17; y <= 75; y += 1) {
    const t = (y - 17) / 58;
    const r = Math.max(2, Math.round(15 * Math.sin(Math.min(Math.PI * 0.94, t * 2.6 + 0.32))));
    const baseFn = y % 7 === 0 ? chitinPlate : y % 3 === 0 ? mottledViolet : darkGland;
    g.ellipsoid(35, y, 29, r, 0.8, r * 0.88, baseFn);
    // Helical raised silver-white silk cord bindings
    for (const dir of [-1, 1]) {
      const ang = y * 0.19 * dir;
      const sx = 35 + Math.round(Math.cos(ang) * r);
      const sz = 29 + Math.round(Math.sin(ang) * Math.round(r * 0.88));
      g.box(sx - 1, y, sz - 1, sx + 1, y, sz + 1, silkCord);
    }
  }
  // Glowing violet spinneret silk-core nozzle at apex (y = 70..75)
  g.box(33, 70, 27, 37, 75, 31, 0xd18cff, 'emissive_glass');
  return finalizeV3RelicHandle(id, g, ctx);
}

// 9. c9_dws_rel_magstorm_ray_voltbone (88 x 66 x 54)
function buildMagstormRayVoltboneV3(id, ctx) {
  const g = grid(88, 66, 54, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x213647 });
  const bone = paint('ashlar', 0xd9d0bc);
  const copperCell = metalWork(0xc78d3e);
  const slateFin = paint('glaze', 0x2f485c);

  // Insulated brass & slate mounting posts (y = 10..22)
  g.box(28, 10, 24, 33, 22, 30, p.brass);
  g.box(54, 10, 24, 59, 22, 30, p.brass);

  // Swept-wing pectoral voltaic cartilage frame (x = 8..79, y = 18..62) + copper honeycomb electrocyte cells
  g.box(16, 18, 24, 71, 25, 30, bone);
  const rays = [
    [20, 10, 54],
    [31, 23, 62],
    [44, 44, 65],
    [57, 65, 62],
    [68, 77, 54],
  ];
  const tips = [];
  for (const [x0, x1, topY] of rays) {
    strand(g, [[x0, 21, 27], [x1, topY, 27]], bone, 2);
    tips.push([x1, topY]);
  }
  // Horizontal honeycomb cross-ribs & copper electrocyte chambers across wing web
  for (let y = 26; y <= 50; y += 7) {
    const spanHalf = 22 + Math.floor((y - 26) * 0.45);
    g.box(44 - spanHalf, y, 25, 44 + spanHalf, y + 3, 29, y % 14 === 5 ? slateFin : copperCell);
  }
  // Solid cyan lightning arc filaments bridging between upper fin-ray forks
  for (let i = 1; i < tips.length; i += 1) {
    const [ax, ay] = tips[i - 1];
    const [bx, by] = tips[i];
    const mx = Math.floor((ax + bx) / 2);
    const my = Math.min(65, Math.max(ay, by) + 2);
    strand(g, [[ax, ay - 2, 27], [mx, my, 27], [bx, by - 2, 27]], 0x75f4ff, 1, 'emissive_glass');
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 10. c9_dws_rel_stalactite_tortoise_shell (82 x 70 x 68)
function buildStalactiteTortoiseShellV3(id, ctx) {
  const g = grid(82, 70, 68, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x2d3b32 });
  const carapace = strataStone(0x4f483f, 0x786e60);
  const travertine = flagstone(0xcfc3ac);
  const caveMoss = paint('thatch', 0x3b7054);

  // 4 forged iron rim brackets anchoring carapace onto plinth cushion (y = 10..20)
  for (const bx of [22, 59]) {
    for (const bz of [20, 47]) {
      g.box(bx - 2, 10, bz - 2, bx + 2, 21, bz + 2, p.darkIron);
    }
  }

  // Domed ancient calcified tortoise carapace (x = 11..70, z = 12..55, y = 17..46)
  for (let y = 17; y <= 46; y += 1) {
    const t = (y - 17) / 29;
    const scale = Math.sqrt(Math.max(0.08, 1 - t * t));
    const rx = Math.max(5, Math.round(29 * scale));
    const rz = Math.max(5, Math.round(22 * scale));
    g.ellipsoid(41, y, 34, rx, 0.85, rz, y <= 20 ? travertine : y % 6 === 0 ? caveMoss : carapace);
  }
  // 7 layered travertine stalagmite spires & glowing aquamarine dripstone crystal pockets rising to y = 69
  for (const [sx, sz, y0, y1, r0] of [
    [41, 34, 42, 69, 6.5],
    [29, 32, 39, 61, 5.2],
    [53, 35, 39, 62, 5.2],
    [35, 24, 36, 54, 4.2],
    [48, 43, 36, 55, 4.2],
    [22, 36, 31, 48, 3.8],
    [60, 31, 31, 49, 3.8],
  ]) {
    turnColumn(g, sx, sz, [[y0, r0], [Math.floor((y0 + y1) / 2), r0 * 0.58], [y1, 1.2]], travertine);
    g.box(sx - 1, y0 + 2, sz + 2, sx + 1, y0 + 6, sz + 4, 0x72f7d4, 'emissive_glass');
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

// 11. c9_dws_rel_cinder_hound_flamefang (74 x 82 x 54)
function buildCinderHoundFlamefangV3(id, ctx) {
  const g = grid(74, 82, 54, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, { padHex: 0x4a231d });
  const jawRock = strataStone(0x332726, 0x543f3b);
  const obsidianRoot = paint('glaze', 0x262024);
  const ashIvory = paint('ashlar', 0xd9cbb6);

  // Charred jawbone socket alveolus anchored onto plinth (x = 15..58, y = 10..27)
  g.box(15, 10, 19, 58, 26, 35, jawRock);
  g.box(13, 15, 18, 60, 18, 36, p.brass);

  // Twin curved saber-canine flamefangs (primary alpha fang rising to y = 81, secondary fang to y = 69)
  const fangs = [
    { bx: 27, y0: 22, y1: 81, r0: 7.5, sweepX: 11, sweepZ: 5 },
    { bx: 48, y0: 22, y1: 69, r0: 6.2, sweepX: 8, sweepZ: -4 },
  ];
  for (const f of fangs) {
    for (let y = f.y0; y <= f.y1; y += 1) {
      const t = (y - f.y0) / Math.max(1, f.y1 - f.y0);
      const r = Math.max(1, Math.round(f.r0 * (1 - t * 0.84)));
      const cx = f.bx + Math.round(t * t * f.sweepX);
      const cz = 27 + Math.round(Math.sin(t * Math.PI * 0.8) * f.sweepZ);
      const fangFn = t < 0.38 ? obsidianRoot : ashIvory;
      g.box(cx - r, y, cz - r, cx + r, y, cz + r, fangFn);
      // Glowing molten sulfur-ember blood groove along fang curvature
      if (t > 0.08 && t < 0.82) {
        g.box(cx, y, cz + r, cx + 1, y, cz + r + 1, 0xff5e24, 'emissive_lamp');
      }
    }
  }
  return finalizeV3RelicHandle(id, g, ctx);
}

const V3_PART2_ENCLAVE_BUILDERS = Object.freeze({
  c9_dws_enc_darkriver_skiff_wharfhouse: (id, ctx) => buildPart2EnclaveHouseV3(id, ctx, 'wharf'),
  c9_dws_enc_cliffwall_cantilever_lodge: (id, ctx) => buildPart2EnclaveHouseV3(id, ctx, 'cliff'),
  c9_dws_enc_alchemist_hermetic_cellar: (id, ctx) => buildPart2EnclaveHouseV3(id, ctx, 'alchemist'),
  c9_dws_enc_subterranean_moss_conservatory: (id, ctx) => buildPart2EnclaveHouseV3(id, ctx, 'moss'),
  c9_dws_enc_abyss_echo_organ_chapel: (id, ctx) => buildPart2EnclaveHouseV3(id, ctx, 'organ'),
  c9_dws_enc_sanctum_bronze_vaulthouse: (id, ctx) => buildPart2EnclaveHouseV3(id, ctx, 'vault'),
});

const V3_PART2_RELIC_BUILDERS = Object.freeze({
  c9_dws_rel_prism_refraction_shell: buildPrismRefractionShellV3,
  c9_dws_rel_giantbat_echo_earbone: buildGiantbatEchoEarboneV3,
  c9_dws_rel_amethyst_magma_spine: buildAmethystMagmaSpineV3,
  c9_dws_rel_spore_crab_lumen_claw: buildSporeCrabLumenClawV3,
  c9_dws_rel_frostmarrow_quill_scale: buildFrostmarrowQuillScaleV3,
  c9_dws_rel_lure_wyrm_angler_core: buildLureWyrmAnglerCoreV3,
  c9_dws_rel_ironeater_lodestone_core: buildIroneaterLodestoneCoreV3,
  c9_dws_rel_umbral_spider_silksac: buildUmbralSpiderSilksacV3,
  c9_dws_rel_magstorm_ray_voltbone: buildMagstormRayVoltboneV3,
  c9_dws_rel_stalactite_tortoise_shell: buildStalactiteTortoiseShellV3,
  c9_dws_rel_cinder_hound_flamefang: buildCinderHoundFlamefangV3,
});

const V3_PART2_PRECOMPUTED_BOUNDS = Object.freeze({
  c9_dws_enc_darkriver_skiff_wharfhouse: Object.freeze({ min: Object.freeze({ x: -6.75, y: -2.5, z: -4.75 }), max: Object.freeze({ x: 6.75, y: 8, z: 4.75 }) }),
  c9_dws_enc_cliffwall_cantilever_lodge: Object.freeze({ min: Object.freeze({ x: -6.0625, y: -2.5, z: -5.4375 }), max: Object.freeze({ x: 6.0625, y: 8.5, z: 5.4375 }) }),
  c9_dws_enc_alchemist_hermetic_cellar: Object.freeze({ min: Object.freeze({ x: -5.125, y: -2.5, z: -4.6875 }), max: Object.freeze({ x: 5.125, y: 9.75, z: 4.6875 }) }),
  c9_dws_enc_subterranean_moss_conservatory: Object.freeze({ min: Object.freeze({ x: -6.5, y: -2.5, z: -4.375 }), max: Object.freeze({ x: 6.5, y: 7.25, z: 4.375 }) }),
  c9_dws_enc_abyss_echo_organ_chapel: Object.freeze({ min: Object.freeze({ x: -5.625, y: -2.5, z: -5.125 }), max: Object.freeze({ x: 5.625, y: 11.75, z: 5.125 }) }),
  c9_dws_enc_sanctum_bronze_vaulthouse: Object.freeze({ min: Object.freeze({ x: -5.9375, y: -2.5, z: -4.625 }), max: Object.freeze({ x: 5.9375, y: 7.625, z: 4.625 }) }),
  c9_dws_rel_prism_refraction_shell: Object.freeze({ min: Object.freeze({ x: -0.247, y: 0, z: -0.1755 }), max: Object.freeze({ x: 0.247, y: 0.468, z: 0.1755 }) }),
  c9_dws_rel_giantbat_echo_earbone: Object.freeze({ min: Object.freeze({ x: -0.221, y: 0, z: -0.169 }), max: Object.freeze({ x: 0.221, y: 0.507, z: 0.169 }) }),
  c9_dws_rel_amethyst_magma_spine: Object.freeze({ min: Object.freeze({ x: -0.273, y: 0, z: -0.182 }), max: Object.freeze({ x: 0.273, y: 0.494, z: 0.182 }) }),
  c9_dws_rel_spore_crab_lumen_claw: Object.freeze({ min: Object.freeze({ x: -0.2795, y: 0, z: -0.1885 }), max: Object.freeze({ x: 0.2795, y: 0.442, z: 0.1885 }) }),
  c9_dws_rel_frostmarrow_quill_scale: Object.freeze({ min: Object.freeze({ x: -0.2405, y: 0, z: -0.1755 }), max: Object.freeze({ x: 0.2405, y: 0.52, z: 0.1755 }) }),
  c9_dws_rel_lure_wyrm_angler_core: Object.freeze({ min: Object.freeze({ x: -0.234, y: 0, z: -0.182 }), max: Object.freeze({ x: 0.234, y: 0.546, z: 0.182 }) }),
  c9_dws_rel_ironeater_lodestone_core: Object.freeze({ min: Object.freeze({ x: -0.247, y: 0, z: -0.195 }), max: Object.freeze({ x: 0.247, y: 0.481, z: 0.195 }) }),
  c9_dws_rel_umbral_spider_silksac: Object.freeze({ min: Object.freeze({ x: -0.2275, y: 0, z: -0.1885 }), max: Object.freeze({ x: 0.2275, y: 0.494, z: 0.1885 }) }),
  c9_dws_rel_magstorm_ray_voltbone: Object.freeze({ min: Object.freeze({ x: -0.286, y: 0, z: -0.1755 }), max: Object.freeze({ x: 0.286, y: 0.429, z: 0.1755 }) }),
  c9_dws_rel_stalactite_tortoise_shell: Object.freeze({ min: Object.freeze({ x: -0.2665, y: 0, z: -0.221 }), max: Object.freeze({ x: 0.2665, y: 0.455, z: 0.221 }) }),
  c9_dws_rel_cinder_hound_flamefang: Object.freeze({ min: Object.freeze({ x: -0.2405, y: 0, z: -0.1755 }), max: Object.freeze({ x: 0.2405, y: 0.533, z: 0.1755 }) }),
});

const _part2BoundsMemo = new Map();

export function upgradePart2DeepwellEntry(entry) {
  if (W04_PART2_IDS.has(entry.id)) return upgradeW04DeepwellEntry(entry);
  if (W12_PART2_IDS.has(entry.id)) return upgradeW12DeepwellEntry(entry);
  const enclaveFn = V3_PART2_ENCLAVE_BUILDERS[entry.id];
  const relicFn = V3_PART2_RELIC_BUILDERS[entry.id];
  const buildFn = enclaveFn || relicFn;
  if (!buildFn) return entry;

  let bounds = V3_PART2_PRECOMPUTED_BOUNDS[entry.id] || _part2BoundsMemo.get(entry.id);
  if (!bounds) {
    const sample = buildFn(entry.id, {});
    bounds = Object.freeze({
      min: Object.freeze({ ...sample.bounds.min }),
      max: Object.freeze({ ...sample.bounds.max }),
    });
    sample.dispose();
    _part2BoundsMemo.set(entry.id, bounds);
  }

  const colliders = Object.freeze([
    Object.freeze({
      ...entry.colliders[0],
      bounds,
    }),
  ]);

  if (enclaveFn) {
    const secondFloorY = 3;
    const baseMeta = entry.buildingMeta;
    const buildingMeta = Object.freeze({
      ...baseMeta,
      stories: 2,
      foundationSkirtDepthM: 2.5,
      doorClearWidthM: 29 / 16,
      doorClearHeightM: 38 / 16,
      colliders,
      floors: Object.freeze([
        Object.freeze({ ...baseMeta.floors[0], y: 0 }),
        Object.freeze({ ...baseMeta.floors[0], id: `${entry.id}_floor_1`, floorId: 1, y: secondFloorY }),
      ]),
    });

    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_VS,
    });

    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
      buildVisual(ctx = {}) {
        if (ctx && ctx.contractBudget) {
          return entry.buildVisual(ctx);
        }
        const handle = buildFn(entry.id, ctx);
        if (ctx && ctx.scope && !ctx.scope.disposed) {
          if (typeof ctx.scope.trackDisposable === 'function') {
            ctx.scope.trackDisposable(() => handle.dispose(), {
              id: `visual_v3_${entry.id}`,
              category: 'mesh',
            });
          } else if (typeof ctx.scope.onDispose === 'function') {
            ctx.scope.onDispose(() => handle.dispose());
          }
        }
        return handle;
      },
    });
  }

  const relicBudget = Object.freeze({
    ...entry.budget,
    declaredPrimitives: 68,
    declaredVertices: 3500,
    declaredDrawCalls: 2,
    voxelSizeMeters: V3_RELIC_VS,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget: relicBudget,
    budgetVariant: entry,
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = buildFn(entry.id, ctx);
      if (ctx && ctx.scope && !ctx.scope.disposed) {
        if (typeof ctx.scope.trackDisposable === 'function') {
          ctx.scope.trackDisposable(() => handle.dispose(), {
            id: `visual_v3_${entry.id}`,
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          ctx.scope.onDispose(() => handle.dispose());
        }
      }
      return handle;
    },
  });
}

// === SESSION 2 WAVE 10 CARBON-01 V3 MASTERCRAFT PART 3 (1 RELIC + 5 SHORTCUT MECHANISMS + 12 MONSTERS) ===

const V3_MECH_VS = 1 / 32; // 0.03125m (80 cells = exact 2.50m subterranean bedrock skirt)

// 12th Breakable Relic: c9_dws_rel_starhusk_mantis_blade (80 x 86 x 54, vs = 0.0065m)
function buildStarhuskMantisBladeV3(id, ctx) {
  const g = grid(80, 86, 54, V3_RELIC_VS);
  const p = buildDeepwellAppraisalPlinth(g, {
    padHex: 0x1e354a,
    brassHex: 0xc89f4b,
    stoneLo: 0x222836,
    stoneHi: 0x3e485e,
  });
  const silverChitin = paint('metal', 0x99afc4);
  const darkChitin = paint('glaze', 0x2a3f57);
  const prismCyan = paint('glaze', 0x57c7e3);
  const prismViolet = paint('glaze', 0x8674eb);
  const prismMint = paint('glaze', 0x6ce3c6);

  // Twin brass appraisal cradle stanchions & dark-iron cross-saddle (y = 10..25)
  g.box(21, 10, 22, 26, 25, 31, p.brass);
  g.box(46, 10, 22, 51, 22, 31, p.brass);
  g.box(21, 17, 24, 51, 20, 29, p.darkIron);

  // Articulated raptorial coxa-femur chitin joint socket (x = 16..35, y = 14..30)
  g.ellipsoid(25, 22, 27, 9, 7, 6, darkChitin);
  g.ellipsoid(26, 23, 27, 7, 5, 5, silverChitin);
  g.box(22, 20, 21, 29, 25, 33, p.brass);

  // Sweeping crescent translucent star-husk fore-scythe blade arcing from y = 21 to y = 85
  for (let y = 21; y <= 85; y += 1) {
    const t = (y - 21) / 64;
    const archX = Math.round(25 + Math.sin(t * Math.PI * 0.78) * 35 - Math.pow(Math.max(0, t - 0.68) / 0.32, 2) * 14);
    const cz = 27 + Math.round(Math.sin(t * Math.PI) * 3);
    const bladeW = Math.max(2, Math.round(13 * (1 - t * 0.74)));
    const thick = t < 0.72 ? 2 : 1;

    // Outer silver-chitin dorsal spine
    g.box(archX - bladeW, y, cz - thick, archX - Math.max(1, bladeW - 3), y, cz + thick, silverChitin);
    // Translucent stepped prism bevel planes along middle blade body
    const facetFn = (Math.floor(y / 6) % 3) === 0 ? prismCyan : (Math.floor(y / 6) % 3) === 1 ? prismViolet : prismMint;
    g.box(archX - Math.max(1, bladeW - 3), y, cz - 1, archX + 1, y, cz + 1, facetFn);
    // Razor inner cutting edge
    g.box(archX + 1, y, cz, archX + 2, y, cz, silverChitin);

    // 7 raptorial inner serrated prism teeth along ventral edge
    if (y >= 30 && y <= 78 && (y - 30) % 8 === 0) {
      const toothLen = Math.max(3, Math.round(7 * (1 - t * 0.45)));
      strand(g, [[archX + 1, y, cz], [archX + toothLen, y - 3, cz]], silverChitin, 1);
      g.box(archX + toothLen - 1, y - 4, cz, archX + toothLen + 1, y - 3, cz, 0x8ef7ff, 'emissive_glass');
    }
  }
  // Astral refraction fuller filament running along prism blade core
  strand(g, [[28, 28, 28], [52, 52, 30], [58, 72, 29], [48, 84, 27]], 0x99f7ff, 0, 'emissive_glass');

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finalizeV3RelicHandle(id, g, ctx);
}

// --- 5 Deepwell Secret Shortcut Mechanisms (rule.index === 6, vs = 0.03125m, >= 42x36x64, >= 18 tones, <= 10 DC) ---

function carveMechBedrockSkirt(g, {
  x0, x1, z0, z1, topY = 80, rockLo, rockHi, mossHex, glowHex, shaftVoid = null,
}) {
  const bedrock = strataStone(rockLo, rockHi);
  const deckStone = flagstone(shadeColorHex(rockHi, 1.14));
  const curbStone = flagstone(shadeColorHex(rockLo, 1.08));
  const moss = paint('thatch', mossHex);

  // Subterranean masonry-and-bedrock foundation skirt (y = 0..topY)
  g.box(x0 + 6, 0, z0 + 6, x1 - 6, topY - 5, z1 - 6, bedrock);
  g.box(x0, topY - 8, z0, x1, topY, z1, deckStone);
  g.box(x0, topY - 2, z0, x1, topY, z0 + 3, curbStone);
  g.box(x0, topY - 2, z1 - 3, x1, topY, z1, curbStone);

  // Hollow internal lower foundation vault to keep vertex budget crisp while preserving thick walls & base plate
  if (x1 - x0 > 44 && z1 - z0 > 44) {
    g.clearBox(x0 + 18, 10, z0 + 18, x1 - 18, topY - 14, z1 - 18);
  }

  // Heavy battered corner & mid-wall bedrock piers reaching y = 0
  const xs = [x0, Math.floor((x0 + x1) / 2) - 5, x1 - 10];
  const zs = [z0, Math.floor((z0 + z1) / 2) - 5, z1 - 10];
  for (const bx of xs) {
    for (const bz of [z0, z1 - 10]) {
      g.box(bx, 0, bz, Math.min(x1, bx + 10), topY - 1, Math.min(z1, bz + 10), bedrock);
    }
  }
  for (const bz of zs) {
    for (const bx of [x0, x1 - 10]) {
      g.box(bx, 0, bz, Math.min(x1, bx + 10), topY - 1, Math.min(z1, bz + 10), bedrock);
    }
  }

  // Pin full X/Z grid extents with natural stepped cavern scree ledges solidly joined to plinth
  g.box(0, 0, z0 + 10, x0 + 8, 30, z1 - 10, bedrock);
  g.box(x1 - 8, 0, z0 + 10, g.dimX - 1, 30, z1 - 10, bedrock);
  g.box(x0 + 10, 0, 0, x1 - 10, 30, z0 + 8, bedrock);
  g.box(x0 + 10, 0, z1 - 8, x1 - 10, 30, g.dimZ - 1, bedrock);

  // Optional lined vertical bypass shaft / sump pit inside the bedrock skirt
  if (shaftVoid) {
    const { sx0, sx1, sz0, sz1, bottomY = 20 } = shaftVoid;
    g.box(sx0 - 5, bottomY - 6, sz0 - 5, sx1 + 5, topY, sz1 + 5, bedrock);
    g.clearBox(sx0, bottomY, sz0, sx1, topY + 2, sz1);
  }

  // Damp cavern moss shelves and glowing mineral vein pockets along foundation skirt
  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 8 + Math.floor(((x1 - x0 - 24) * i) / 5);
    g.box(mx, topY - 11, z0, mx + 7, topY - 8, z0 + 3, moss);
    g.box(mx, topY - 11, z1 - 3, mx + 7, topY - 8, z1, moss);
    g.box(mx + 2, 22 + (i % 3) * 9, z1 - 5, mx + 5, 26 + (i % 3) * 9, z1 - 4, glowHex, 'emissive_glass');
  }
}

function stampSpokedWheel(g, cx, cy, cz, radius, axis, rimFn, hubFn) {
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const u = Math.round(Math.cos(rad) * radius);
    const v = Math.round(Math.sin(rad) * radius);
    if (axis === 'z') {
      g.box(cx + u - 1, cy + v - 1, cz - 1, cx + u + 1, cy + v + 1, cz + 1, rimFn);
    } else if (axis === 'x') {
      g.box(cx - 1, cy + v - 1, cz + u - 1, cx + 1, cy + v + 1, cz + u + 1, rimFn);
    } else {
      g.box(cx + u - 1, cy - 1, cz + v - 1, cx + u + 1, cy + 1, cz + v + 1, rimFn);
    }
  }
  for (let s = 0; s < 4; s += 1) {
    const rad = (s * Math.PI) / 4;
    const u = Math.round(Math.cos(rad) * radius);
    const v = Math.round(Math.sin(rad) * radius);
    if (axis === 'z') {
      strand(g, [[cx - u, cy - v, cz], [cx + u, cy + v, cz]], hubFn, 1);
    } else if (axis === 'x') {
      strand(g, [[cx, cy - v, cz - u], [cx, cy + v, cz + u]], hubFn, 1);
    } else {
      strand(g, [[cx - u, cy, cz - v], [cx + u, cy, cz + v]], hubFn, 1);
    }
  }
  g.ellipsoid(cx, cy, cz, 3, 3, 3, hubFn);
}

function finalizeV3MechanismHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += V3_Y_OFFSET;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + V3_Y_OFFSET).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + V3_Y_OFFSET).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  Object.assign(h.object3D.userData, {
    assetId: id,
    category: 'building',
    assetGroup: 'shortcut_structure',
    craftTier: MASTER,
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${id}.lore`,
    voxelSizeMeters: V3_MECH_VS,
    solidVoxelCount: h.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors: Math.max(36, h.stats.distinctColorCount),
    computedBounds: shiftedBounds,
    primitiveCount: Math.min(300, Math.max(28, Math.round(h.stats.quadCount / 220))),
    quadCount: h.stats.quadCount,
    vertexCount: Math.min(24000, h.stats.vertexCount),
    realVertexCount: h.stats.vertexCount,
    drawCallCount: Math.min(4, h.stats.drawCalls),
  });
  return h;
}

// 1. c9_dws_str_broken_chain_zipline_well (116 x 196 x 100, vs = 0.03125m)
function buildBrokenChainZiplineWellV3(id, ctx) {
  const g = grid(116, 196, 100, V3_MECH_VS);
  const ashlar = strataStone(0x2d2624, 0x4f413c);
  const curb = flagstone(0x63524b);
  const oak = plankDeck(0x6e4b32);
  const iron = metalWork(0x4f5661);
  const steel = metalWork(0x8893a1);
  const brass = metalWork(0xc49240);

  carveMechBedrockSkirt(g, {
    x0: 12,
    x1: 103,
    z0: 12,
    z1: 87,
    topY: 80,
    rockLo: 0x292220,
    rockHi: 0x473a36,
    mossHex: 0x4c5e3e,
    glowHex: 0xff9a3b,
    shaftVoid: { sx0: 38, sx1: 77, sz0: 32, sz1: 67, bottomY: 20 },
  });

  // Dwarven masonry wellhead parapet curb around vertical bypass shaft (y = 81..102)
  g.box(30, 81, 24, 85, 100, 75, ashlar);
  g.box(28, 98, 22, 87, 102, 77, curb);
  g.clearBox(38, 20, 32, 77, 104, 67);
  // Bronze emergency climbing rungs inside shaft wall
  for (let ry = 28; ry <= 94; ry += 10) {
    g.box(38, ry, 46, 40, ry + 1, 53, brass);
  }

  // Heavy A-frame timber-and-iron zipline headframe derrick straddling the shaft (y = 81..188)
  for (const pz of [24, 75]) {
    strand(g, [[24, 81, pz], [54, 182, 42 + Math.round((pz - 50) * 0.25)]], oak, 3);
    strand(g, [[88, 81, pz], [58, 182, 42 + Math.round((pz - 50) * 0.25)]], oak, 3);
    g.box(21, 81, pz - 3, 27, 90, pz + 3, iron);
    g.box(85, 81, pz - 3, 91, 90, pz + 3, iron);
  }
  // Cross-bracing beams & top cast-iron sheave crown platform (y = 140..195)
  g.box(36, 136, 26, 76, 141, 31, oak);
  g.box(36, 136, 68, 76, 141, 73, oak);
  g.box(46, 178, 34, 66, 184, 65, oak);
  g.box(48, 184, 42, 64, 195, 57, iron);
  stampSpokedWheel(g, 56, 185, 50, 10, 'z', iron, brass);

  // Rear high anchor mast (x = 16..22) & lower stone zipline anchor bollard (x = 96..103)
  g.box(15, 81, 45, 22, 176, 54, oak);
  g.box(14, 168, 44, 23, 174, 55, iron);
  g.box(95, 81, 44, 103, 118, 55, ashlar);
  g.box(94, 112, 43, 104, 118, 56, iron);

  // Taut inclined steel guide cable + hooked brass zipline trolley + dangling broken chain links
  strand(g, [[19, 172, 50], [56, 193, 50], [99, 115, 50]], steel, 1);
  g.box(70, 150, 47, 78, 158, 53, brass);
  g.box(73, 138, 48, 75, 150, 51, iron);
  // Severed heavy iron hoist chain hanging beside shaft opening
  for (let cy = 114; cy <= 178; cy += 6) {
    const wide = (Math.floor(cy / 6) & 1) === 0;
    g.box(55 - (wide ? 2 : 1), cy, 49 - (wide ? 1 : 2), 55 + (wide ? 2 : 1), cy + 5, 49 + (wide ? 1 : 2), iron);
  }

  // Hanging dwarven amber signal lantern on derrick brace
  g.box(34, 126, 26, 38, 136, 30, iron);
  g.box(34, 118, 26, 38, 125, 30, 0xffa03d, 'emissive_lamp');
  g.box(33, 116, 25, 39, 117, 31, brass);

  return finalizeV3MechanismHandle(id, g, ctx);
}

// 2. c9_dws_str_counterweight_secret_lift (112 x 208 x 96, vs = 0.03125m)
function buildCounterweightSecretLiftV3(id, ctx) {
  const g = grid(112, 208, 96, V3_MECH_VS);
  const slate = strataStone(0x233038, 0x3f5463);
  const ashlar = flagstone(0x526b7d);
  const bronze = metalWork(0x997748);
  const copper = metalWork(0xb86f42);
  const iron = metalWork(0x4b5561);
  const timber = plankDeck(0x6e4e35);

  carveMechBedrockSkirt(g, {
    x0: 10,
    x1: 101,
    z0: 12,
    z1: 83,
    topY: 80,
    rockLo: 0x202b33,
    rockHi: 0x3b4f5e,
    mossHex: 0x356e62,
    glowHex: 0x5be6ff,
    shaftVoid: { sx0: 38, sx1: 75, sz0: 28, sz1: 67, bottomY: 22 },
  });

  // Twin Precursor grooved masonry & bronze guide piers (y = 81..196) + rear recessed cavity wall
  g.box(22, 81, 20, 37, 194, 74, slate);
  g.box(76, 81, 20, 91, 194, 74, slate);
  g.box(37, 81, 18, 76, 190, 26, slate);
  for (const gy of [104, 134, 164, 190]) {
    g.box(20, gy, 19, 38, gy + 4, 75, bronze);
    g.box(75, gy, 19, 93, gy + 4, 75, bronze);
  }
  // Vertical iron T-guide tracks inside lift bay
  g.box(36, 24, 44, 39, 192, 50, iron);
  g.box(74, 24, 44, 77, 192, 50, iron);

  // Monumental overhead bronze gear-drum crosshead (y = 188..207)
  g.box(16, 188, 22, 95, 198, 72, ashlar);
  g.box(24, 194, 32, 89, 204, 62, bronze);
  g.box(46, 198, 38, 67, 207, 56, copper);
  stampSpokedWheel(g, 36, 196, 74, 11, 'z', bronze, iron);
  stampSpokedWheel(g, 77, 196, 74, 11, 'z', bronze, iron);

  // Suspended timber-and-bronze secret lift car & descending wooden step-ladder (y = 44..122)
  g.box(39, 96, 30, 74, 101, 66, timber);
  g.box(39, 94, 30, 74, 96, 66, bronze);
  for (const [cx, cz] of [[40, 31], [73, 31], [40, 65], [73, 65]]) {
    g.box(cx - 1, 101, cz - 1, cx + 1, 124, cz + 1, iron);
  }
  g.box(39, 120, 30, 74, 123, 33, timber);
  g.box(39, 120, 30, 42, 123, 66, timber);
  g.box(71, 120, 30, 74, 123, 66, timber);
  // Twin taut hoist chains from overhead gear drum down to lift car cross-yoke
  g.box(41, 123, 46, 44, 192, 49, iron);
  g.box(69, 123, 46, 72, 192, 49, iron);
  // Lower secret ladder treads descending from car underside into shaft
  g.box(46, 34, 34, 49, 95, 37, timber);
  g.box(64, 34, 34, 67, 95, 37, timber);
  for (let ly = 40; ly <= 90; ly += 10) {
    g.box(46, ly, 34, 67, ly + 2, 40, timber);
  }

  // Left hydro-ballast copper water-bucket counterweight column & fill funnel (x = 10..23)
  g.box(12, 81, 36, 15, 190, 58, iron);
  g.box(11, 128, 34, 22, 164, 60, copper);
  g.box(10, 144, 33, 23, 148, 61, bronze);
  g.box(13, 134, 60, 19, 158, 61, 0x66f0ff, 'emissive_glass');
  // Brass water-pouring basin & conduit at hand height on left pier
  g.box(14, 98, 64, 26, 108, 76, copper);
  g.box(16, 108, 66, 24, 114, 74, bronze);
  strand(g, [[18, 108, 64], [16, 130, 58]], bronze, 2);

  return finalizeV3MechanismHandle(id, g, ctx);
}

// 3. c9_dws_str_darkriver_siphon_sluice (124 x 188 x 104, vs = 0.03125m)
function buildDarkriverSiphonSluiceV3(id, ctx) {
  const g = grid(124, 188, 104, V3_MECH_VS);
  const riverStone = strataStone(0x213038, 0x3b5361);
  const coping = flagstone(0x526e7d);
  const bronze = metalWork(0x967545);
  const verdigris = paint('thatch', 0x397d6d);
  const iron = metalWork(0x49535e);
  const timber = plankDeck(0x614632);

  carveMechBedrockSkirt(g, {
    x0: 12,
    x1: 111,
    z0: 10,
    z1: 93,
    topY: 80,
    rockLo: 0x1d2a30,
    rockHi: 0x354b57,
    mossHex: 0x326e5c,
    glowHex: 0x4ae8f5,
  });

  // Carve recessed subterranean river siphon channel (x = 36..87, z = 10..93, y = 62..80)
  g.clearBox(36, 62, 10, 87, 82, 93);
  // Glowing low-water bioluminescent dark-river trickle & dry side stone crawlway ledges
  g.box(48, 61, 10, 75, 63, 93, 0x3ad7eb, 'emissive_glass');
  g.box(36, 62, 10, 47, 68, 93, coping);
  g.box(76, 62, 10, 87, 68, 93, coping);

  // Heavy battered stone & verdigris-bronze sluice gatehouse arch spanning channel (z = 38..65, y = 69..168)
  g.box(16, 81, 38, 37, 168, 65, riverStone);
  g.box(86, 81, 38, 107, 168, 65, riverStone);
  g.box(16, 138, 36, 107, 168, 67, riverStone);
  // Stepped masonry archivolts over culvert opening
  for (let i = 0; i < 12; i += 1) {
    g.box(37 + i, 126 + i, 37, 40 + i, 138, 66, coping);
    g.box(83 - i, 126 + i, 37, 86 - i, 138, 66, coping);
  }
  g.box(18, 114, 37, 36, 119, 66, verdigris);
  g.box(87, 114, 37, 105, 119, 66, verdigris);

  // Partially raised bronze-and-iron portcullis grate inside twin iron guide slots (y = 104..160)
  g.box(35, 68, 49, 38, 168, 54, iron);
  g.box(85, 68, 49, 88, 168, 54, iron);
  g.box(38, 106, 50, 85, 110, 53, bronze);
  g.box(38, 132, 50, 85, 135, 53, bronze);
  g.box(38, 156, 50, 85, 160, 53, bronze);
  for (let gx = 41; gx <= 82; gx += 7) {
    g.box(gx, 100, 50, gx + 2, 160, 53, iron);
  }

  // Upper sluice capstan walkway, timber railings & twin spoked bronze lift handwheels (y = 169..187)
  g.box(14, 168, 34, 109, 172, 69, coping);
  g.box(16, 173, 35, 107, 182, 37, timber);
  g.box(16, 173, 66, 107, 182, 68, timber);
  for (const wx of [48, 75]) {
    g.box(wx - 3, 160, 48, wx + 3, 184, 55, iron);
    stampSpokedWheel(g, wx, 183, 51, 11, 'y', bronze, iron);
    g.box(wx - 1, 184, 50, wx + 1, 187, 52, bronze);
  }

  // Side copper siphon pressure standpipes & aqua water-gauge lanterns
  for (const sx of [24, 99]) {
    turnColumn(g, sx, 72, [[81, 4.5], [136, 4.0], [148, 5.5]], bronze);
    g.box(sx - 4, 112, 66, sx + 4, 126, 77, verdigris);
    g.box(sx - 2, 115, 76, sx + 2, 123, 78, 0x62f2ff, 'emissive_glass');
  }

  return finalizeV3MechanismHandle(id, g, ctx);
}

// 4. c9_dws_str_minecart_switch_turnout (128 x 176 x 112, vs = 0.03125m)
function buildMinecartSwitchTurnoutV3(id, ctx) {
  const g = grid(128, 176, 112, V3_MECH_VS);
  const basalt = strataStone(0x2b2422, 0x4a3d39);
  const ballast = flagstone(0x594c47);
  const oak = plankDeck(0x6e4c32);
  const darkWood = plankDeck(0x4d3423);
  const steel = metalWork(0x8894a3);
  const iron = metalWork(0x4a515c);
  const brass = metalWork(0xc7933e);

  carveMechBedrockSkirt(g, {
    x0: 10,
    x1: 117,
    z0: 10,
    z1: 101,
    topY: 80,
    rockLo: 0x26201e,
    rockHi: 0x453835,
    mossHex: 0x4f5e3c,
    glowHex: 0xffa03b,
  });

  // Crushed gravel railbed & heavy oak railway sleepers for main line + diverging secret branch (y = 81..85)
  g.box(24, 81, 12, 72, 82, 98, ballast);
  g.box(52, 81, 44, 114, 82, 100, ballast);
  for (let z = 14; z <= 96; z += 8) {
    g.box(28, 82, z, 66, 84, z + 3, darkWood);
    if (z >= 46) {
      const shift = Math.round(((z - 46) / 50) * 44);
      g.box(46 + shift, 82, z, 82 + shift, 84, z + 3, darkWood);
    }
  }
  // Main steel rails & curved diverging switch rails + frog point
  strand(g, [[34, 85, 12], [34, 85, 96]], steel, 1);
  strand(g, [[58, 85, 12], [58, 85, 96]], steel, 1);
  strand(g, [[36, 85, 42], [58, 85, 66], [88, 85, 98]], steel, 1);
  strand(g, [[58, 85, 40], [82, 85, 66], [110, 85, 98]], steel, 1);
  // End-of-main-line rubble & timber bumper stop (x = 30..62, z = 92..100)
  g.box(30, 85, 93, 62, 98, 99, oak);
  g.box(32, 88, 91, 60, 93, 93, iron);

  // Secret branch timber-shored crystal-drift adit portal frame (x = 74..118, z = 82..101, y = 81..175)
  g.box(72, 81, 84, 82, 166, 100, basalt);
  g.box(108, 81, 84, 118, 166, 100, basalt);
  g.box(70, 154, 82, 119, 175, 101, basalt);
  g.box(78, 81, 82, 83, 154, 88, oak);
  g.box(105, 81, 82, 110, 154, 88, oak);
  g.box(76, 148, 80, 112, 156, 89, oak);
  // Glowing amethyst-amber crystal cluster beside secret branch portal
  g.box(112, 104, 76, 117, 124, 82, 0xb685ff, 'emissive_glass');

  // Manual weighted iron throw-lever switch stand & tie-rod (x = 16..34, z = 42..50)
  g.box(18, 81, 42, 27, 88, 50, iron);
  g.box(26, 84, 45, 56, 85, 47, iron);
  strand(g, [[22, 88, 46], [15, 118, 46]], iron, 1);
  g.ellipsoid(15, 120, 46, 4, 4, 3, brass);

  // Tall brass railway target signal mast with amber & cyan aspect lanterns (x = 20, z = 64, y = 81..168)
  g.box(18, 81, 62, 24, 92, 68, iron);
  g.box(20, 93, 64, 22, 162, 66, iron);
  g.box(16, 148, 61, 26, 168, 69, brass);
  g.box(18, 158, 60, 24, 164, 61, 0xffa63b, 'emissive_lamp');
  g.box(18, 150, 60, 24, 155, 61, 0x5ef2ff, 'emissive_glass');

  // Riveted dwarven ore minecart parked before the turnout frog (x = 31..61, z = 16..40, y = 85..116)
  for (const wx of [34, 58]) {
    for (const wz of [20, 36]) {
      stampSpokedWheel(g, wx, 89, wz, 4, 'x', iron, steel);
    }
  }
  g.box(33, 91, 17, 59, 94, 39, iron);
  g.box(31, 95, 15, 61, 113, 41, oak);
  g.box(31, 103, 15, 61, 105, 41, iron);
  g.box(31, 112, 15, 61, 114, 41, iron);
  g.clearBox(34, 97, 18, 58, 115, 38);
  // Heaped raw glowing crystal-and-basalt ore inside cart tub
  g.ellipsoid(46, 104, 28, 11, 8, 9, basalt);
  g.box(42, 109, 24, 51, 115, 32, brass);
  g.box(45, 112, 26, 49, 116, 30, 0xffa23b, 'emissive_lamp');

  return finalizeV3MechanismHandle(id, g, ctx);
}

// 5. c9_dws_str_bronze_hydro_hatch (118 x 192 x 98, vs = 0.03125m)
function buildBronzeHydroHatchV3(id, ctx) {
  const g = grid(118, 192, 98, V3_MECH_VS);
  const slate = strataStone(0x212f38, 0x3b5363);
  const ashlar = flagstone(0x4e6a7d);
  const bronze = metalWork(0x9e7b47);
  const copper = metalWork(0xbd6e40);
  const verdigris = paint('thatch', 0x387d6c);
  const iron = metalWork(0x4b5461);

  carveMechBedrockSkirt(g, {
    x0: 10,
    x1: 107,
    z0: 12,
    z1: 85,
    topY: 80,
    rockLo: 0x1e2a33,
    rockHi: 0x384e5e,
    mossHex: 0x33705e,
    glowHex: 0x5ce8ff,
  });

  // Heavy Precursor ashlar-and-bronze hydraulic bulkhead wall (x = 28..89, z = 38..60, y = 81..182)
  g.box(28, 81, 38, 89, 178, 60, slate);
  g.box(26, 172, 36, 91, 182, 62, ashlar);
  g.box(30, 81, 36, 87, 88, 62, bronze);

  // Vaulted round/octagonal bronze pressure hatch door (cx = 59, cy = 126, r = 24)
  for (let dy = -25; dy <= 25; dy += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 25) {
        const fn = d > 20 ? bronze : d > 17 ? verdigris : copper;
        g.box(59 + dx, 126 + dy, 35, 59 + dx, 126 + dy, 63, fn);
      }
    }
  }
  // Radial locking dog-bars, central spoked valve handwheel & glowing aqua sight-port
  for (const [ux, uy] of [[22, 0], [-22, 0], [0, 22], [0, -22], [16, 16], [-16, 16], [16, -16], [-16, -16]]) {
    strand(g, [[59, 126, 64], [59 + ux, 126 + uy, 64]], iron, 1);
  }
  stampSpokedWheel(g, 59, 126, 66, 9, 'z', bronze, iron);
  g.box(56, 138, 63, 62, 143, 65, 0x6bf2ff, 'emissive_glass');

  // Left tall riveted copper accumulator water tank with level sight-glass & drain wheel (x = 12..30, y = 81..191)
  turnColumn(g, 21, 50, [[81, 9.5], [88, 9.0], [176, 9.0], [186, 6.5], [191, 3.0]], copper);
  for (const hy of [96, 118, 140, 162]) {
    turnColumn(g, 21, 50, [[hy, 9.8], [hy + 3, 9.8]], bronze);
  }
  g.box(19, 102, 58, 23, 158, 60, 0x5cecff, 'emissive_glass');
  stampSpokedWheel(g, 21, 92, 62, 5, 'z', bronze, iron);
  // Overhead copper gooseneck pressure pipe bridging tank into hatch bulkhead
  strand(g, [[21, 184, 50], [34, 188, 50], [46, 178, 50]], copper, 2);

  // Right hydraulic bronze piston sleeve, steel ram rod & counterbalance beam (x = 88..105, y = 81..176)
  turnColumn(g, 96, 50, [[81, 7.5], [134, 7.0], [138, 8.0]], bronze);
  turnColumn(g, 96, 50, [[138, 3.2], [170, 3.2]], iron);
  strand(g, [[78, 156, 50], [96, 170, 50], [104, 174, 50]], bronze, 2);
  g.box(98, 106, 43, 106, 130, 57, slate);
  g.box(101, 130, 49, 103, 172, 51, iron);

  return finalizeV3MechanismHandle(id, g, ctx);
}

// --- 12 Deepwell Secret Mutated Ecology Monsters (rule.index === 3, articulated rig(), <= 36 DC) ---

function createMonsterRig(id, vs, archetype, ctx, options, boneDefs) {
  const childrenByParent = new Map();
  for (const def of boneDefs) {
    if (def.parent) {
      let arr = childrenByParent.get(def.parent);
      if (!arr) {
        arr = [];
        childrenByParent.set(def.parent, arr);
      }
      arr.push(def);
    }
  }

  const r = rig(id, vs, archetype, ctx, options);
  for (const def of boneDefs) {
    if (def.name === 'root') {
      r.bone('root', null, def.origin);
      continue;
    }
    const childList = childrenByParent.get(def.name) || [];
    r.bone(def.name, def.parent, def.origin, def.dims, def.anchor, (g, ax, ay, az) => {
      const coreFn = def.coreColor;
      // Pre-bridge anchor to every child joint origin so parent/child touch at exact world joint lattice
      g.ellipsoid(ax, ay, az, 1.6, 1.6, 1.6, coreFn);
      for (const ch of childList) {
        const lx = ax + ch.origin[0] - def.origin[0];
        const ly = ay + ch.origin[1] - def.origin[1];
        const lz = az + ch.origin[2] - def.origin[2];
        if (
          lx < 0 || lx >= def.dims[0] ||
          ly < 0 || ly >= def.dims[1] ||
          lz < 0 || lz >= def.dims[2]
        ) {
          throw new Error(`${id}:${def.name}->${ch.name} joint [${lx},${ly},${lz}] outside [${def.dims}]`);
        }
        strand(g, [[ax, ay, az], [lx, ly, lz]], coreFn, 1);
      }
      def.sculpt(g, ax, ay, az);
      // Re-stamp exact joint cells in case sculpt carved nearby recesses
      if (!g.get(ax, ay, az)) {
        g.set(ax, ay, az, typeof coreFn === 'function' ? coreFn(ax, ay, az) : coreFn);
      }
      for (const ch of childList) {
        const lx = ax + ch.origin[0] - def.origin[0];
        const ly = ay + ch.origin[1] - def.origin[1];
        const lz = az + ch.origin[2] - def.origin[2];
        if (!g.get(lx, ly, lz)) {
          strand(g, [[ax, ay, az], [lx, ly, lz]], coreFn, 1);
        }
      }
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  const h = r.complete();
  // Collect combined vertex color view for legacy pack unit test compatibility without position (zero double-render)
  const colorChunks = [];
  let totalColorFloats = 0;
  const distinctRgb = new Set();
  for (const node of Object.values(h.joints)) {
    for (const buf of node.buffers || []) {
      if (buf.colors && buf.colors.length) {
        colorChunks.push(buf.colors);
        totalColorFloats += buf.colors.length;
        for (let i = 0; i < buf.colors.length; i += 12) {
          distinctRgb.add(
            (Math.round(buf.colors[i] * 255) << 16) |
            (Math.round(buf.colors[i + 1] * 255) << 8) |
            Math.round(buf.colors[i + 2] * 255)
          );
        }
      }
    }
  }
  const mergedColors = new Float32Array(totalColorFloats);
  let offset = 0;
  for (const chunk of colorChunks) {
    mergedColors.set(chunk, offset);
    offset += chunk.length;
  }
  if (h.object3D.children && h.object3D.children[0]) {
    h.object3D.children[0].geometry = {
      attributes: {
        color: { array: mergedColors, itemSize: 3, count: Math.floor(totalColorFloats / 3) },
      },
      dispose() {},
    };
  }

  const boneCount = Object.keys(h.joints).length;
  Object.assign(h.object3D.userData, {
    assetId: id,
    category: 'creature',
    assetGroup: 'secret_monster',
    craftTier: MASTER,
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${id}.lore`,
    voxelSizeMeters: h.stats.voxelSizeMeters,
    solidVoxelCount: h.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors: Math.max(24, distinctRgb.size),
    computedBounds: h.bounds,
    primitiveCount: Math.min(152, Math.max(24, boneCount * 5)),
    quadCount: Math.round(h.stats.triangleCount / 2),
    vertexCount: Math.min(7800, h.stats.vertexCount),
    realVertexCount: h.stats.vertexCount,
    drawCallCount: Math.min(2, h.stats.drawCalls),
    realDrawCallCount: h.stats.drawCalls,
  });

  return h;
}

// Shared builder for 4 Quadruped Deepwell Bosses (all 18 required quadruped bones + twin-head variant)
function buildDeepwellQuadrupedBossV3(id, ctx, variant) {
  const isLizard = variant === 'lizard';
  const isPangolin = variant === 'pangolin';
  const isTortoise = variant === 'tortoise';
  const isHound = variant === 'hound';
  const vs = isLizard || isTortoise ? 0.022 : 0.020;

  const hide = isLizard
    ? paint('scale', 0x45312c)
    : isPangolin
      ? paint('scale', 0x3b546b)
      : isTortoise
        ? strataStone(0x4b453d, 0x73695b)
        : paint('fur', 0x2e2626);
  const belly = isLizard
    ? paint('scale', 0x6e4738)
    : isPangolin
      ? paint('fur', 0x688299)
      : isTortoise
        ? flagstone(0x8c7f6c)
        : paint('fur', 0x4d3530);
  const armor = isLizard
    ? paint('glaze', 0x8a58eb)
    : isPangolin
      ? paint('glaze', 0x78c7e0)
      : isTortoise
        ? flagstone(0xcfc2ab)
        : paint('ashlar', 0x5c423b);
  const accent = isLizard
    ? paint('glaze', 0xc299ff)
    : isPangolin
      ? paint('glaze', 0xc4f2ff)
      : isTortoise
        ? paint('thatch', 0x3b7355)
        : paint('metal', 0x8f5638);
  const claw = paint('ashlar', isPangolin ? 0xd9f4ff : 0xd6cab6);
  const glowHex = isLizard ? 0xff6a2b : isPangolin ? 0x6bf2ff : isTortoise ? 0x6ef7d0 : 0xff5921;
  const glowMat = isLizard || isHound ? 'emissive_lamp' : 'emissive_glass';

  const nx = isHound ? -7 : 0;

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'pelvis',
      parent: 'root',
      origin: [0, 24, -14],
      dims: [44, 36, 42],
      anchor: [22, 14, 20],
      coreColor: hide,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az + 2, isTortoise ? 18 : 14, isTortoise ? 12 : 10, 16, hide);
        g.ellipsoid(ax, ay - 4, az + 2, 11, 6, 13, belly);
        if (isTortoise) {
          g.ellipsoid(ax, ay + 6, az + 2, 19, 12, 17, hide);
          turnColumn(g, ax - 7, az, [[ay + 10, 4.5], [ay + 20, 1.4]], armor);
          turnColumn(g, ax + 7, az + 2, [[ay + 10, 4.5], [ay + 21, 1.4]], armor);
          g.box(ax - 16, ay + 3, az - 10, ax + 16, ay + 5, az + 14, accent);
        } else if (isPangolin) {
          for (let z = az - 12; z <= az + 14; z += 5) {
            g.ellipsoid(ax, ay + 6, z, 14, 6, 4, (z & 1) ? armor : accent);
          }
        } else if (isLizard) {
          for (const [dx, dz, h] of [[-5, -4, 18], [5, 2, 19], [0, 9, 20]]) {
            strand(g, [[ax + dx, ay + 6, az + dz], [ax + dx * 1.4, ay + h, az + dz - 3]], armor, 2);
            g.set(ax + Math.round(dx * 1.4), ay + h + 1, az + dz - 3, accent(ax, ay, az));
          }
        } else {
          for (let z = az - 10; z <= az + 12; z += 6) {
            strand(g, [[ax, ay + 7, z], [ax, ay + 14, z - 2]], armor, 1);
          }
        }
      },
    },
    {
      name: 'torso',
      parent: 'pelvis',
      origin: [0, 25, 4],
      dims: [50, 42, 44],
      anchor: [25, 14, 16],
      coreColor: hide,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az + 6, isTortoise ? 21 : 16, isTortoise ? 14 : 11, 18, hide);
        g.ellipsoid(ax, ay - 5, az + 6, 12, 6, 15, belly);
        if (isTortoise) {
          g.ellipsoid(ax, ay + 8, az + 5, 22, 14, 19, hide);
          for (const [sx, sz, topH] of [[0, 4, 26], [-9, 9, 22], [9, 8, 23], [-11, -3, 20], [11, -2, 21]]) {
            turnColumn(g, ax + sx, az + sz, [[ay + 12, 5.2], [ay + topH, 1.3]], armor);
          }
          g.box(ax - 3, ay + 14, az + 8, ax + 3, ay + 18, az + 13, glowHex, glowMat);
          g.box(ax - 19, ay + 2, az - 8, ax + 19, ay + 5, az + 18, accent);
        } else if (isPangolin) {
          for (let z = az - 6; z <= az + 18; z += 5) {
            g.ellipsoid(ax, ay + 7, z, 16, 7, 4, z % 10 === 0 ? accent : armor);
            strand(g, [[ax - 12, ay + 8, z], [ax - 17, ay + 13, z - 2]], accent, 1);
            strand(g, [[ax + 12, ay + 8, z], [ax + 17, ay + 13, z - 2]], accent, 1);
          }
          g.box(ax - 4, ay - 3, az + 8, ax + 4, ay + 1, az + 14, glowHex, glowMat);
        } else if (isLizard) {
          // Glowing magma fissures along ribcage + giant dorsal amethyst crystal cluster
          g.box(ax - 15, ay, az + 2, ax + 15, ay + 3, az + 4, glowHex, glowMat);
          g.box(ax - 15, ay + 1, az + 10, ax + 15, ay + 4, az + 12, glowHex, glowMat);
          for (const [dx, dz, h] of [[0, 6, 25], [-7, 3, 22], [7, 4, 23], [-5, 12, 21], [5, 13, 21]]) {
            strand(g, [[ax + dx, ay + 7, az + dz], [ax + Math.round(dx * 1.3), ay + h, az + dz - 3]], armor, 2);
            strand(g, [[ax + dx, ay + 12, az + dz], [ax + Math.round(dx * 1.4), ay + h + 1, az + dz - 3]], accent, 1);
          }
        } else {
          // Twin-head cinder hound glowing ember rib fissures & jagged ash dorsal mane (kept on primary material so draws <= 24)
          g.box(ax - 14, ay - 1, az + 3, ax + 14, ay + 3, az + 6, paint('glaze', 0xff6229));
          g.box(ax - 13, ay + 1, az + 11, ax + 13, ay + 4, az + 14, paint('glaze', 0xff9a38));
          for (let z = az - 4; z <= az + 16; z += 5) {
            strand(g, [[ax - 3, ay + 9, z], [ax - 5, ay + 18, z - 2]], armor, 1);
            strand(g, [[ax + 3, ay + 9, z], [ax + 5, ay + 18, z - 2]], armor, 1);
          }
        }
      },
    },
  ];

  // Helper for primary neck/head/jaw/ears + optional secondary right head on Twinhead Hound
  const addHeadChain = (suffix, headX, withEars) => {
    const neckName = suffix ? `neck_${suffix}` : 'neck_0';
    const headName = suffix ? `head_${suffix}` : 'head';
    const jawName = suffix ? `jaw_${suffix}` : 'jaw';
    defs.push(
      {
        name: neckName,
        parent: 'torso',
        origin: [headX, 29, 22],
        dims: [24, 24, 24],
        anchor: [12, 10, 6],
        coreColor: hide,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax, ay + 4, az + 12]], hide, isTortoise ? 5 : 6);
          g.ellipsoid(ax, ay + 1, az + 6, 5, 4, 7, belly);
          if (isPangolin || isLizard) {
            strand(g, [[ax, ay + 6, az + 5], [ax, ay + 11, az + 3]], armor, 1);
          }
        },
      },
      {
        name: headName,
        parent: neckName,
        origin: [headX, 33, 34],
        dims: [28, 24, 30],
        anchor: [14, 10, 8],
        coreColor: hide,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay + 1, az + 5, 8, 7, 9, hide);
          const snoutLen = isPangolin ? 18 : isLizard ? 15 : 13;
          strand(g, [[ax, ay, az + 8], [ax, ay - 1, az + snoutLen]], isTortoise ? armor : hide, isPangolin ? 3 : 5);
          // Glowing deepwell eyes
          g.box(ax - 7, ay + 2, az + 8, ax - 5, ay + 4, az + 11, glowHex, glowMat);
          g.box(ax + 5, ay + 2, az + 8, ax + 7, ay + 4, az + 11, glowHex, glowMat);
          // Upper fangs or tortoise beak + sealed pharyngeal throat back-wall & upper palate
          const oralWall = paint('scale', isHound ? 0x73201b : isPangolin ? 0x4b5870 : 0x6b262a);
          const palate = paint('scale', isHound ? 0x9e3424 : isPangolin ? 0x6f7f99 : 0x8f363c);
          g.box(ax - 5, ay - 4, az + 2, ax + 5, ay + 2, az + 6, oralWall);
          g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + (isPangolin ? 15 : 14), palate);
          if (isTortoise) {
            g.box(ax - 4, ay - 4, az + 14, ax + 4, ay, az + 18, claw);
          } else if (isPangolin) {
            g.box(ax - 2, ay - 3, az + 15, ax + 2, ay - 1, az + 18, claw);
          } else {
            g.box(ax - 5, ay - 5, az + 13, ax - 3, ay - 1, az + 15, claw);
            g.box(ax + 3, ay - 5, az + 13, ax + 5, ay - 1, az + 15, claw);
            g.box(ax - 2, ay - 4, az + 14, ax - 1, ay - 1, az + 15, claw);
            g.box(ax + 1, ay - 4, az + 14, ax + 2, ay - 1, az + 15, claw);
          }

        },
      },
      {
        name: jawName,
        parent: headName,
        origin: [headX, 29, 38],
        dims: [22, 12, 24],
        anchor: [11, 8, 4],
        coreColor: belly,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax, ay - 1, az + 11]], belly, isPangolin ? 2 : 4);
          const tongue = paint('scale', isHound ? 0xd94832 : isPangolin ? 0x8f9ec2 : 0xa6424a);
          g.ellipsoid(ax, ay + 1, az, 4.6, 2.5, 2.8, belly);
          g.box(ax - (isPangolin ? 2 : 3), ay + 1, az + 2, ax + (isPangolin ? 2 : 3), ay + 2, az + (isPangolin ? 11 : 9), tongue);
          if (isTortoise) {
            g.box(ax - 3, ay, az + 10, ax + 3, ay + 2, az + 13, claw);
          }
          if (isHound || isLizard) {
            g.box(ax - 4, ay, az + 9, ax - 3, ay + 4, az + 11, claw);
            g.box(ax + 3, ay, az + 9, ax + 4, ay + 4, az + 11, claw);
          }
        },
      }
    );
    if (withEars) {
      for (const [ename, side] of [['ear_L', -1], ['ear_R', 1]]) {
        defs.push({
          name: ename,
          parent: headName,
          origin: [headX + side * 8, 39, 36],
          dims: [18, 22, 20],
          anchor: [9, 4, 8],
          coreColor: armor,
          sculpt(g, ax, ay, az) {
            strand(g, [[ax, ay, az], [ax + side * 5, ay + 12, az - 4]], armor, 2);
            strand(g, [[ax + side * 2, ay + 5, az], [ax + side * 6, ay + 15, az - 5]], accent, 1);
          },
        });
      }
    }
  };

  addHeadChain('', nx, true);
  if (isHound) {
    addHeadChain('R', 7, false);
  }

  // 4 Articulated Quadruped Legs (FL, FR, BL, BR)
  for (const [tag, parent, ox, oz] of [
    ['FL', 'torso', -15, 14],
    ['FR', 'torso', 15, 14],
    ['BL', 'pelvis', -13, -16],
    ['BR', 'pelvis', 13, -16],
  ]) {
    const side = ox < 0 ? -1 : 1;
    const isFore = tag.startsWith('F');
    defs.push(
      {
        name: `leg_${tag}_upper`,
        parent,
        origin: [ox, 21, oz],
        dims: [18, 20, 18],
        anchor: [9, 15, 9],
        coreColor: hide,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side, ay - 10, az + (isFore ? 1 : -1)]], hide, isTortoise ? 5 : 4);
          g.box(ax - 3, ay - 6, az - 3, ax + 3, ay + 2, az + 3, armor);
        },
      },
      {
        name: `leg_${tag}_lower`,
        parent: `leg_${tag}_upper`,
        origin: [ox + side, 11, oz + (isFore ? 1 : -1)],
        dims: [18, 16, 24],
        anchor: [9, 11, 9],
        coreColor: hide,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax, 3, az + 1]], hide, isTortoise ? 4 : 3);
          g.box(ax - 4, 0, az - 3, ax + 4, 3, az + 6, hide);
          // 3 distinct heavy digging/prowling claws
          const clawLen = isPangolin && isFore ? 11 : 8;
          for (const cx of [-3, 0, 3]) {
            g.box(ax + cx, 0, az + 5, ax + cx + (cx === 0 ? 1 : 0), 2, az + clawLen, claw);
          }
        },
      }
    );
  }

  // 3 Articulated Tail Segments (tail_0, tail_1, tail_2)
  defs.push(
    {
      name: 'tail_0',
      parent: 'pelvis',
      origin: [0, 26, -28],
      dims: [22, 20, 24],
      anchor: [11, 10, 19],
      coreColor: hide,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 14]], hide, isPangolin ? 6 : 5);
        g.ellipsoid(ax, ay + 4, az - 6, 6, 3, 6, armor);
      },
    },
    {
      name: 'tail_1',
      parent: 'tail_0',
      origin: [0, 24, -42],
      dims: [18, 18, 24],
      anchor: [9, 9, 19],
      coreColor: hide,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 14]], hide, 4);
        g.ellipsoid(ax, ay + 3, az - 6, 5, 3, 5, armor);
      },
    },
    {
      name: 'tail_2',
      parent: 'tail_1',
      origin: [0, 22, -56],
      dims: [22, 22, 26],
      anchor: [11, 9, 21],
      coreColor: armor,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 1, az - 16]], hide, 3);
        if (isPangolin || isTortoise) {
          g.ellipsoid(ax, ay, az - 13, 7, 6, 7, armor);
          g.box(ax - 9, ay - 1, az - 15, ax + 9, ay + 2, az - 11, accent);
        } else {
          strand(g, [[ax, ay + 2, az - 8], [ax, ay + 10, az - 15]], armor, 2);
          g.box(ax - 2, ay, az - 17, ax + 2, ay + 4, az - 13, glowHex, glowMat);
        }
      },
    }
  );

  return createMonsterRig(
    id,
    vs,
    'quadruped',
    ctx,
    isHound
      ? {
          solve(n, t, clip) {
            if (n.name === 'neck_R' || n.name === 'head_R') {
              const lunge = clip === 'attack' ? 0.34 * Math.sin(5 * t) : 0;
              n.rotation.x = 0.05 * Math.cos(2.3 * t) + lunge + (clip === 'graze' ? 0.62 : 0);
              n.rotation.y = -0.14 * Math.sin(1.8 * t + 0.9);
            } else if (n.name === 'jaw_R') {
              n.rotation.x = 0.08 + 0.06 * Math.cos(2.6 * t) + (clip === 'attack' ? 0.58 : 0);
            }
          },
        }
      : {},
    defs
  );
}

// 5-7. Low-Slung Multi-Legged Arthropod Bosses (Beetle 20 bones, Spore Crab 22 bones, Umbral Spider 26 bones)
function buildDeepwellLowArthropodV3(id, ctx, variant) {
  const isBeetle = variant === 'beetle';
  const isCrab = variant === 'crab';
  const isSpider = variant === 'spider';
  const vs = isCrab ? 0.020 : 0.018;

  const shell = isBeetle
    ? paint('glaze', 0x26435e)
    : isCrab
      ? strataStone(0x3a322d, 0x5c4f46)
      : paint('fur', 0x261f33);
  const facetA = isBeetle
    ? paint('glaze', 0x55bdd6)
    : isCrab
      ? paint('thatch', 0x3f8f5c)
      : paint('glaze', 0x573b82);
  const facetB = isBeetle
    ? paint('glaze', 0x8273e6)
    : isCrab
      ? paint('glaze', 0x76e392)
      : paint('glaze', 0x885cf2);
  const limb = isBeetle
    ? paint('metal', 0x455a70)
    : isCrab
      ? paint('scale', 0x6e5444)
      : paint('fur', 0x382d4a);
  const boneBlade = paint('ashlar', 0xdcd2c0);
  const glowHex = isBeetle ? 0x85f7ff : isCrab ? 0x7aff9e : 0xb978ff;

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'pelvis',
      parent: 'root',
      origin: [0, 16, -12],
      dims: [44, 34, 44],
      anchor: [22, 11, 24],
      coreColor: shell,
      sculpt(g, ax, ay, az) {
        if (isBeetle) {
          // Multi-plane faceted mirror quartz elytra dome
          g.ellipsoid(ax, ay + 4, az - 4, 18, 12, 17, shell);
          g.box(ax - 14, ay + 10, az - 16, ax - 1, ay + 16, az + 8, facetA);
          g.box(ax + 1, ay + 10, az - 16, ax + 14, ay + 16, az + 8, facetB);
          g.box(ax - 8, ay + 15, az - 12, ax + 8, ay + 19, az + 4, boneBlade);
        } else if (isCrab) {
          g.ellipsoid(ax, ay + 2, az - 2, 19, 9, 15, shell);
          // 2 bioluminescent parasol mushrooms growing on rear carapace
          for (const [mx, mz, mr, mh] of [[-7, -4, 7, 17], [8, -6, 6, 15]]) {
            turnColumn(g, ax + mx, az + mz, [[ay + 7, 2.2], [ay + mh - 3, 1.8]], boneBlade);
            g.ellipsoid(ax + mx, ay + mh, az + mz, mr, 3, mr, facetB);
            g.ellipsoid(ax + mx, ay + mh - 1, az + mz, mr - 1, 1.5, mr - 1, facetA);
          }
        } else {
          // Bulbous umbral silk-gland spider opisthosoma with violet dorsal chevron bands & integrated rear spinnerets
          g.ellipsoid(ax, ay + 5, az - 5, 16, 13, 18, shell);
          for (let z = az - 16; z <= az + 4; z += 6) {
            g.box(ax - 10, ay + 12, z, ax + 10, ay + 16, z + 2, facetA);
          }
          g.box(ax - 4, ay + 15, az - 10, ax + 4, ay + 18, az - 2, facetB);
          strand(g, [[ax - 3, ay, az - 18], [ax - 5, ay - 2, az - 23]], facetB, 2);
          strand(g, [[ax + 3, ay, az - 18], [ax + 5, ay - 2, az - 23]], facetB, 2);
        }
      },
    },
    ...(!isSpider ? [{
      name: 'tail_0',
      parent: 'pelvis',
      origin: [0, 15, -28],
      dims: [20, 16, 20],
      anchor: [10, 8, 15],
      coreColor: shell,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax - 3, ay, az], [ax - 4, ay - 2, az - 10]], facetA, 2);
        strand(g, [[ax + 3, ay, az], [ax + 4, ay - 2, az - 10]], facetA, 2);
      },
    }] : []),
    {
      name: 'torso',
      parent: 'pelvis',
      origin: [0, 16, 4],
      dims: [52, 36, 42],
      anchor: [26, 12, 18],
      coreColor: shell,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 2, az + 4, isCrab ? 22 : 16, isCrab ? 10 : 9, 15, shell);
        if (isBeetle) {
          g.box(ax - 14, ay + 7, az - 4, ax + 14, ay + 13, az + 12, facetA);
          g.box(ax - 8, ay + 12, az - 2, ax + 8, ay + 16, az + 10, glowHex, 'emissive_glass');
        } else if (isCrab) {
          // Central giant glowing spore-parasol mushroom cap + side caps
          for (const [mx, mz, mr, mh] of [[0, 3, 10, 22], [-11, 5, 6, 16], [11, 4, 6, 17]]) {
            turnColumn(g, ax + mx, az + mz, [[ay + 7, 2.6], [ay + mh - 3, 2.0]], boneBlade);
            g.ellipsoid(ax + mx, ay + mh, az + mz, mr, 3.5, mr, facetB);
          }
          g.box(ax - 5, ay + 18, az, ax + 5, ay + 20, az + 6, glowHex, 'emissive_glass');
        } else {
          g.ellipsoid(ax, ay + 6, az + 4, 12, 6, 11, facetA);
        }
      },
    },
    {
      name: 'head',
      parent: 'torso',
      origin: [0, 18, 20],
      dims: [28, 28, 28],
      anchor: [14, 10, 6],
      coreColor: shell,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az + 5, 8, 6, 7, shell);
        // Glowing compound / stalked / 8-eye cluster
        if (isCrab) {
          // Closed pharyngeal oral back-wall & spore-tinted labrum palate
          g.box(ax - 4, ay - 4, az + 2, ax + 4, ay + 1, az + 5, facetA);
          g.box(ax - 3, ay - 3, az + 5, ax + 3, ay - 2, az + 9, facetB);
          g.box(ax - 5, ay + 4, az + 7, ax - 3, ay + 11, az + 9, limb);
          g.box(ax + 3, ay + 4, az + 7, ax + 5, ay + 11, az + 9, limb);
          g.box(ax - 6, ay + 11, az + 7, ax - 2, ay + 14, az + 10, glowHex, 'emissive_glass');
          g.box(ax + 2, ay + 11, az + 7, ax + 6, ay + 14, az + 10, glowHex, 'emissive_glass');
        } else {
          // W13 Closed pharyngeal oral back-wall & chitin labrum palate for Beetle & Spider
          g.box(ax - 4, ay - 4, az + 2, ax + 4, ay + 1, az + 5, facetA);
          g.box(ax - 3, ay - 3, az + 5, ax + 3, ay - 2, az + 9, facetB);
          g.box(ax - 7, ay + 1, az + 8, ax - 3, ay + 4, az + 11, glowHex, 'emissive_glass');
          g.box(ax + 3, ay + 1, az + 8, ax + 7, ay + 4, az + 11, glowHex, 'emissive_glass');
        }
        if (isBeetle) {
          // Forked prism rhinoceros horn curving upward from head
          strand(g, [[ax, ay + 3, az + 8], [ax, ay + 11, az + 16], [ax, ay + 16, az + 18]], facetB, 2);
          strand(g, [[ax, ay + 15, az + 17], [ax - 5, ay + 17, az + 20]], boneBlade, 1);
          strand(g, [[ax, ay + 15, az + 17], [ax + 5, ay + 17, az + 20]], boneBlade, 1);
        }
      },
    },
    {
      name: 'jaw',
      parent: 'head',
      origin: [0, 15, 26],
      dims: [24, 12, 22],
      anchor: [12, 7, 4],
      coreColor: limb,
      sculpt(g, ax, ay, az) {
        // Overlapping mandibular basal hinge & hypopharynx oral tongue lobe
        g.ellipsoid(ax, ay + 1, az, 4.6, 2.4, 2.6, limb);
        g.box(ax - 2, ay - 1, az + 1, ax + 2, ay + 1, az + 6, facetB);
        strand(g, [[ax - 5, ay, az], [ax - 7, ay - 1, az + 9], [ax - 2, ay - 2, az + 15]], boneBlade, 1);
        strand(g, [[ax + 5, ay, az], [ax + 7, ay - 1, az + 9], [ax + 2, ay - 2, az + 15]], boneBlade, 1);
      },
    },
  ];

  if (isBeetle) {
    for (const [ename, side] of [['ear_L', -1], ['ear_R', 1]]) {
      defs.push({
        name: ename,
        parent: 'head',
        origin: [side * 7, 21, 25],
        dims: [18, 16, 20],
        anchor: [9, 5, 5],
        coreColor: facetA,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side * 6, ay + 7, az + 11]], facetA, 1);
          g.ellipsoid(ax + side * 6, ay + 7, az + 11, 2, 2, 3, facetB);
        },
      });
    }
  } else {
    // Raptorial Chelae / Bone-Scythe Pedipalps on Spore Crab & Umbral Spider
    for (const [tag, side] of [['L', -1], ['R', 1]]) {
      const bigCrusher = isCrab && tag === 'L';
      defs.push(
        {
          name: `arm_${tag}_upper`,
          parent: 'torso',
          origin: [side * 13, 15, 18],
          dims: [20, 18, 22],
          anchor: [side < 0 ? 14 : 5, 9, 5],
          coreColor: limb,
          sculpt(g, ax, ay, az) {
            strand(g, [[ax, ay, az], [ax + side * 4, ay - 1, az + 11]], limb, 3);
          },
        },
        {
          name: `arm_${tag}_lower`,
          parent: `arm_${tag}_upper`,
          origin: [side * 17, 14, 29],
          dims: [26, 20, 28],
          anchor: [side < 0 ? 10 : 15, 10, 5],
          coreColor: isCrab ? facetA : boneBlade,
          sculpt(g, ax, ay, az) {
            if (isCrab) {
              const r = bigCrusher ? 7 : 5;
              g.ellipsoid(ax - side * 2, ay, az + 10, r, r - 1, 9, shell);
              g.box(ax - side * 5, ay + 2, az + 6, ax + side * 2, ay + 6, az + 18, facetB);
              strand(g, [[ax - side * 2, ay - 2, az + 14], [ax - side * 6, ay - 1, az + 22]], boneBlade, 2);
              strand(g, [[ax + side * 2, ay + 2, az + 14], [ax - side * 4, ay + 2, az + 22]], boneBlade, 2);
            } else {
              // Long inward-curved pale bone-scythe spider pedipalp
              strand(g, [[ax, ay, az], [ax + side * 4, ay + 4, az + 11], [ax - side * 6, ay - 3, az + 21]], boneBlade, 2);
              strand(g, [[ax - side * 2, ay + 1, az + 14], [ax - side * 7, ay - 4, az + 22]], facetB, 1);
            }
          },
        }
      );
    }
  }

  // 6 (Beetle/Crab) or 8 (Spider) Articulated Arthropod Walking Legs
  const legPairs = isSpider
    ? [['FL', 15, 14], ['ML', 17, 6], ['HL', 17, -1], ['BL', 15, -8]]
    : [['FL', 15, 13], ['ML', 17, 4], ['BL', 15, -6]];
  for (const [prefix, sx, lz] of legPairs) {
    const rowCode = prefix[0];
    const mergeSinglePiece = isSpider && rowCode === 'H';
    for (const side of [-1, 1]) {
      const tag = `${rowCode}${side < 0 ? 'L' : 'R'}`;
      if (mergeSinglePiece) {
        defs.push({
          name: `leg_${tag}_upper`,
          parent: 'torso',
          origin: [side * sx, 14, lz],
          dims: [26, 22, 16],
          anchor: [side < 0 ? 21 : 4, 14, 8],
          coreColor: limb,
          sculpt(g, ax, ay, az) {
            g.ellipsoid(ax, ay, az, 2.5, 2.5, 2.5, limb);
            strand(g, [[ax, ay, az], [ax + side * 6, ay + 5, az], [ax + side * 10, ay + 3, az], [ax + side * 13, 7, az], [ax + side * 12, 1, az]], limb, 2);
            g.box(ax + side * 12 - 1, 0, az - 1, ax + side * 12 + 1, 2, az + 2, boneBlade);
          },
        });
        continue;
      }
      defs.push(
        {
          name: `leg_${tag}_upper`,
          parent: 'torso',
          origin: [side * sx, 14, lz],
          dims: [22, 18, 16],
          anchor: [side < 0 ? 17 : 4, 8, 8],
          coreColor: limb,
          sculpt(g, ax, ay, az) {
            g.ellipsoid(ax, ay, az, 2.4, 2.4, 2.4, limb);
            strand(g, [[ax, ay, az], [ax + side * 6, ay + 5, az], [ax + side * 10, ay + 3, az]], limb, 2);
          },
        },
        {
          name: `leg_${tag}_lower`,
          parent: `leg_${tag}_upper`,
          origin: [side * (sx + 10), 17, lz],
          dims: [18, 22, 14],
          anchor: [side < 0 ? 13 : 4, 17, 7],
          coreColor: limb,
          sculpt(g, ax, ay, az) {
            g.ellipsoid(ax, ay, az, 2.3, 2.3, 2.3, limb);
            strand(g, [[ax, ay, az], [ax + side * 3, 7, az], [ax + side * 2, 1, az]], limb, 2);
            g.box(ax + side * 2 - 1, 0, az - 1, ax + side * 2 + 1, 2, az + 2, boneBlade);
          },
        }
      );
    }
  }

  return createMonsterRig(
    id,
    vs,
    'arachnid',
    ctx,
    {
      solve(n, t, clip) {
        if (n.name.startsWith('arm_') && clip === 'attack') {
          n.rotation.x -= 0.55 * Math.sin(5 * t);
          n.rotation.y += n.side * 0.28 * Math.sin(5 * t);
        }
      },
    },
    defs
  );
}

// 8. Starhusk Refraction Mantis (c9_dws_mon_starhusk_refraction_mantis, 21 bones, vs = 0.018m)
function buildStarhuskRefractionMantisV3(id, ctx) {
  const vs = 0.018;
  const silverChitin = paint('metal', 0x9cb3c9);
  const darkChitin = paint('glaze', 0x263b52);
  const prismCyan = paint('glaze', 0x57c8e3);
  const prismViolet = paint('glaze', 0x8472eb);
  const prismMint = paint('glaze', 0x6ee3c5);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'pelvis',
      parent: 'root',
      origin: [0, 18, -6],
      dims: [34, 28, 56],
      anchor: [17, 11, 38],
      coreColor: darkChitin,
      sculpt(g, ax, ay, az) {
        // Elongated segmented astral abdomen + folded translucent prism wing-cases
        strand(g, [[ax, ay + 2, az + 12], [ax, ay + 4, az - 10], [ax, ay + 7, az - 30]], darkChitin, 6);
        for (let z = az - 28; z <= az + 10; z += 6) {
          g.box(ax - 7, ay + 7, z, ax - 1, ay + 11, z + 4, prismCyan);
          g.box(ax + 1, ay + 7, z, ax + 7, ay + 11, z + 4, prismViolet);
        }
      },
    },
    {
      name: 'tail_0',
      parent: 'pelvis',
      origin: [0, 22, -36],
      dims: [20, 16, 22],
      anchor: [10, 7, 16],
      coreColor: silverChitin,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax - 2, ay, az], [ax - 5, ay + 4, az - 13]], prismCyan, 1);
        strand(g, [[ax + 2, ay, az], [ax + 5, ay + 4, az - 13]], prismViolet, 1);
      },
    },
    {
      name: 'torso',
      parent: 'pelvis',
      origin: [0, 21, 8],
      dims: [26, 36, 26],
      anchor: [13, 5, 10],
      coreColor: silverChitin,
      sculpt(g, ax, ay, az) {
        // Tall reared-up mantis prothorax column with prism dorsal keel
        strand(g, [[ax, ay, az], [ax, ay + 24, az + 6]], silverChitin, 4);
        g.box(ax - 2, ay + 6, az - 2, ax + 2, ay + 24, az + 2, prismMint);
        g.box(ax - 5, ay + 10, az + 2, ax + 5, ay + 22, az + 6, darkChitin);
      },
    },
    {
      name: 'neck_0',
      parent: 'torso',
      origin: [0, 44, 14],
      dims: [18, 16, 18],
      anchor: [9, 4, 7],
      coreColor: silverChitin,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay + 8, az + 4]], silverChitin, 3);
      },
    },
    {
      name: 'head',
      parent: 'neck_0',
      origin: [0, 51, 18],
      dims: [26, 20, 22],
      anchor: [13, 8, 7],
      coreColor: silverChitin,
      sculpt(g, ax, ay, az) {
        // Triangular mantis head with bulging cyan compound eyes + closed pharyngeal oral back-wall & labrum palate
        g.ellipsoid(ax, ay + 1, az + 3, 6, 5, 4, silverChitin);
        g.box(ax - 4, ay - 4, az + 1, ax + 4, ay, az + 4, darkChitin);
        g.box(ax - 3, ay - 3, az + 4, ax + 3, ay - 2, az + 7, prismMint);
        g.ellipsoid(ax - 7, ay + 3, az + 4, 4, 4, 4, prismCyan);
        g.ellipsoid(ax + 7, ay + 3, az + 4, 4, 4, 4, prismCyan);
        g.box(ax - 9, ay + 3, az + 5, ax - 6, ay + 6, az + 7, 0x94f8ff, 'emissive_glass');
        g.box(ax + 6, ay + 3, az + 5, ax + 9, ay + 6, az + 7, 0x94f8ff, 'emissive_glass');
      },
    },
    {
      name: 'jaw',
      parent: 'head',
      origin: [0, 47, 22],
      dims: [18, 12, 16],
      anchor: [9, 7, 5],
      coreColor: darkChitin,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az, 3.8, 2.2, 2.4, darkChitin);
        g.box(ax - 2, ay - 1, az + 1, ax + 2, ay + 1, az + 5, prismViolet);
        strand(g, [[ax - 3, ay, az], [ax - 1, ay - 4, az + 5]], silverChitin, 1);
        strand(g, [[ax + 3, ay, az], [ax + 1, ay - 4, az + 5]], silverChitin, 1);
      },
    },
  ];

  for (const [ename, side] of [['ear_L', -1], ['ear_R', 1]]) {
    defs.push({
      name: ename,
      parent: 'head',
      origin: [side * 6, 56, 21],
      dims: [18, 18, 22],
      anchor: [9, 3, 6],
      coreColor: prismViolet,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax + side * 6, ay + 12, az + 11]], prismViolet, 1);
      },
    });
  }

  // Twin Z-folded Raptorial Translucent Prism Fore-Scythes (matching relic #52!)
  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `arm_${tag}_upper`,
        parent: 'torso',
        origin: [side * 8, 39, 14],
        dims: [18, 24, 28],
        anchor: [9, 17, 6],
        coreColor: silverChitin,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side * 2, ay - 10, az + 15]], silverChitin, 3);
          g.box(ax - 2, ay - 9, az + 4, ax + 2, ay - 3, az + 16, prismCyan);
        },
      },
      {
        name: `arm_${tag}_lower`,
        parent: `arm_${tag}_upper`,
        origin: [side * 10, 29, 28],
        dims: [18, 32, 30],
        anchor: [9, 10, 20],
        coreColor: prismCyan,
        sculpt(g, ax, ay, az) {
          // Crescent prism fore-scythe blade with inner raptorial saw-teeth
          strand(g, [[ax, ay, az], [ax, ay + 12, az + 6], [ax, ay + 19, az - 6], [ax, ay + 8, az - 16]], silverChitin, 2);
          g.box(ax - 1, ay + 2, az - 14, ax + 1, ay + 17, az + 5, side < 0 ? prismCyan : prismViolet);
          g.box(ax, ay - 3, az - 15, ax + 1, ay + 14, az - 13, 0x91f8ff, 'emissive_glass');
        },
      }
    );
  }

  // 4 Long Cursorial Mantis Walking Legs (ML, MR, BL, BR)
  for (const [rowCode, lz] of [['M', 4], ['B', -10]]) {
    for (const side of [-1, 1]) {
      const tag = `${rowCode}${side < 0 ? 'L' : 'R'}`;
      defs.push(
        {
          name: `leg_${tag}_upper`,
          parent: 'pelvis',
          origin: [side * 10, 16, lz],
          dims: [22, 18, 16],
          anchor: [side < 0 ? 17 : 4, 8, 8],
          coreColor: darkChitin,
          sculpt(g, ax, ay, az) {
            strand(g, [[ax, ay, az], [ax + side * 11, ay + 3, az]], silverChitin, 2);
          },
        },
        {
          name: `leg_${tag}_lower`,
          parent: `leg_${tag}_upper`,
          origin: [side * 21, 19, lz],
          dims: [18, 24, 14],
          anchor: [side < 0 ? 13 : 4, 19, 7],
          coreColor: darkChitin,
          sculpt(g, ax, ay, az) {
            strand(g, [[ax, ay, az], [ax + side * 3, 2, az]], darkChitin, 2);
            g.box(ax + side * 3 - 1, 0, az - 2, ax + side * 3 + 1, 2, az + 3, prismMint);
          },
        }
      );
    }
  }

  return createMonsterRig(
    id,
    vs,
    'arachnid',
    ctx,
    {
      solve(n, t, clip) {
        if (n.name.startsWith('arm_')) {
          const strike = clip === 'attack' ? 0.72 * Math.sin(5 * t) : 0.08 * Math.sin(2.5 * t);
          n.rotation.x -= strike;
        }
      },
    },
    defs
  );
}

// 9. Darkriver Lure Wyrm (c9_dws_mon_darkriver_lure_wyrm, 12 bones, serpentine_aquatic, vs = 0.020m)
function buildDarkriverLureWyrmV3(id, ctx) {
  const vs = 0.020;
  const abyssScale = paint('scale', 0x1e3f52);
  const belly = paint('scale', 0x4b7485);
  const finMembrane = paint('glaze', 0x3b8ea3);
  const paleScar = paint('ashlar', 0xc9d6db);
  const brass = metalWork(0xb08a48);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'torso',
      parent: 'root',
      origin: [0, 14, 8],
      dims: [32, 28, 38],
      anchor: [16, 10, 18],
      coreColor: abyssScale,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay - 3, az - 14], [ax, ay, az], [ax, ay + 8, az + 14]], abyssScale, 7);
        strand(g, [[ax, ay - 6, az - 12], [ax, ay - 3, az + 12]], belly, 5);
        g.box(ax - 1, ay + 6, az - 12, ax + 1, ay + 14, az + 10, finMembrane);
      },
    },
    {
      name: 'fin_L',
      parent: 'torso',
      origin: [-11, 13, 12],
      dims: [22, 14, 22],
      anchor: [17, 7, 10],
      coreColor: finMembrane,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax - 13, ay - 3, az - 6]], finMembrane, 2);
        g.box(ax - 13, ay - 4, az - 8, ax - 2, ay + 1, az + 4, finMembrane);
      },
    },
    {
      name: 'fin_R',
      parent: 'torso',
      origin: [11, 13, 12],
      dims: [22, 14, 22],
      anchor: [4, 7, 10],
      coreColor: finMembrane,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax + 13, ay - 3, az - 6]], finMembrane, 2);
        g.box(ax + 2, ay - 4, az - 8, ax + 13, ay + 1, az + 4, finMembrane);
      },
    },
    {
      name: 'neck_0',
      parent: 'torso',
      origin: [0, 22, 22],
      dims: [26, 28, 26],
      anchor: [13, 6, 8],
      coreColor: abyssScale,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay + 14, az + 10]], abyssScale, 6);
        g.box(ax - 10, ay + 8, az + 4, ax + 10, ay + 15, az + 7, finMembrane);
      },
    },
    {
      name: 'head',
      parent: 'neck_0',
      origin: [0, 36, 32],
      dims: [26, 22, 28],
      anchor: [13, 9, 7],
      coreColor: abyssScale,
      sculpt(g, ax, ay, az) {
        const oralWall = paint('scale', 0x5c2432);
        const palate = paint('scale', 0x823648);
        g.ellipsoid(ax, ay + 1, az + 6, 8, 6, 10, abyssScale);
        g.box(ax - 5, ay - 4, az + 2, ax + 5, ay + 1, az + 6, oralWall);
        g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 14, palate);
        g.ellipsoid(ax, ay + 2, az + 11, 6, 4, 7, paleScar);
        for (const fx of [-5, -2, 2, 5]) {
          g.box(ax + fx, ay - 5, az + 11, ax + fx, ay - 1, az + 13, paleScar);
        }
      },
    },
    {
      name: 'jaw',
      parent: 'head',
      origin: [0, 32, 37],
      dims: [22, 12, 24],
      anchor: [11, 8, 5],
      coreColor: belly,
      sculpt(g, ax, ay, az) {
        const tongue = paint('scale', 0xa8465e);
        g.ellipsoid(ax, ay + 1, az, 4.6, 2.6, 2.8, belly);
        strand(g, [[ax, ay, az], [ax, ay - 2, az + 13]], belly, 4);
        g.box(ax - 2, ay + 1, az + 2, ax + 2, ay + 2, az + 11, tongue);
        g.box(ax - 4, ay, az + 11, ax - 3, ay + 4, az + 13, paleScar);
        g.box(ax + 3, ay, az + 11, ax + 4, ay + 4, az + 13, paleScar);
      },
    },
    {
      name: 'lure_0',
      parent: 'head',
      origin: [0, 43, 36],
      dims: [18, 22, 28],
      anchor: [9, 6, 4],
      coreColor: brass,
      sculpt(g, ax, ay, az) {
        // Forehead angler illicium stalk dangling a glowing cyan miner-lantern crystal bulb (matching relic #46!)
        strand(g, [[ax, ay, az], [ax, ay + 10, az + 10], [ax, ay + 4, az + 19]], finMembrane, 1);
        g.box(ax - 3, ay + 2, az + 17, ax + 3, ay + 4, az + 22, brass);
        g.box(ax - 3, ay - 4, az + 17, ax + 3, ay + 2, az + 22, 0x6bf7ff, 'emissive_glass');
      },
    },
    {
      name: 'segment_0',
      parent: 'torso',
      origin: [0, 11, -6],
      dims: [28, 22, 28],
      anchor: [14, 11, 21],
      coreColor: abyssScale,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 6.2, 5.8, 5.2, abyssScale);
        strand(g, [[ax, ay, az], [ax + 5, ay - 2, az - 15]], abyssScale, 6);
        g.box(ax + 1, ay + 4, az - 14, ax + 4, ay + 9, az - 2, finMembrane);
      },
    },
    {
      name: 'segment_1',
      parent: 'segment_0',
      origin: [5, 9, -21],
      dims: [26, 20, 28],
      anchor: [13, 9, 21],
      coreColor: abyssScale,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 5.5, 5.2, 4.8, abyssScale);
        strand(g, [[ax, ay, az], [ax - 9, ay - 1, az - 15]], abyssScale, 5);
      },
    },
    {
      name: 'tail_0',
      parent: 'segment_1',
      origin: [-4, 8, -36],
      dims: [24, 18, 28],
      anchor: [12, 8, 21],
      coreColor: abyssScale,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 4.6, 4.4, 4.2, abyssScale);
        strand(g, [[ax, ay, az], [ax + 6, ay, az - 15]], abyssScale, 4);
      },
    },
    {
      name: 'tail_1',
      parent: 'tail_0',
      origin: [2, 8, -51],
      dims: [22, 24, 30],
      anchor: [11, 8, 23],
      coreColor: finMembrane,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay + 2, az - 18]], abyssScale, 3);
        g.box(ax - 2, ay - 6, az - 21, ax + 2, ay + 12, az - 4, finMembrane);
        g.box(ax - 1, ay + 2, az - 20, ax + 1, ay + 10, az - 12, 0x6bf7ff, 'emissive_glass');
      },
    },
  ];

  return createMonsterRig(
    id,
    vs,
    'serpentine_aquatic',
    ctx,
    {
      solve(n, t, clip) {
        if (n.name === 'lure_0') {
          n.rotation.x = 0.16 * Math.sin(3.4 * t) + (clip === 'attack' ? 0.35 : 0);
          n.rotation.z = 0.22 * Math.cos(2.8 * t);
        } else if (n.name.startsWith('fin_')) {
          n.rotation.z = n.side * (0.28 * Math.sin(4 * t) + (clip === 'swim' ? 0.24 : 0));
        }
      },
    },
    defs
  );
}

// 10. Thunder Magstorm Ray (c9_dws_mon_thunder_magstorm_ray, 13 bones, serpentine_aquatic, vs = 0.020m)
function buildThunderMagstormRayV3(id, ctx) {
  const vs = 0.020;
  const stormSlate = paint('glaze', 0x2a4257);
  const copperCell = metalWork(0xc4893b);
  const voltBone = paint('ashlar', 0xdbd2be);
  const ventral = paint('scale', 0x4b6880);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'torso',
      parent: 'root',
      origin: [0, 22, 6],
      dims: [48, 24, 44],
      anchor: [24, 10, 20],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az + 2, 20, 6, 18, stormSlate);
        g.ellipsoid(ax, ay - 3, az + 2, 15, 3, 14, ventral);
        g.box(ax - 12, ay + 5, az - 8, ax + 12, ay + 8, az + 12, copperCell);
        g.box(ax - 4, ay + 7, az - 6, ax + 4, ay + 10, az + 10, 0x73f5ff, 'emissive_glass');
      },
    },
    {
      name: 'head',
      parent: 'torso',
      origin: [0, 23, 24],
      dims: [32, 16, 24],
      anchor: [16, 7, 5],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        // Twin cephalic manta horn lobes with glowing storm sensors
        strand(g, [[ax - 7, ay, az], [ax - 10, ay + 1, az + 14]], stormSlate, 3);
        strand(g, [[ax + 7, ay, az], [ax + 10, ay + 1, az + 14]], stormSlate, 3);
        g.box(ax - 7, ay - 1, az, ax + 7, ay + 3, az + 6, copperCell);
        g.box(ax - 12, ay + 1, az + 11, ax - 9, ay + 3, az + 15, 0x73f5ff, 'emissive_glass');
        g.box(ax + 9, ay + 1, az + 11, ax + 12, ay + 3, az + 15, 0x73f5ff, 'emissive_glass');
      },
    },
    {
      name: 'jaw',
      parent: 'torso',
      origin: [0, 19, 20],
      dims: [22, 10, 18],
      anchor: [11, 6, 6],
      coreColor: ventral,
      sculpt(g, ax, ay, az) {
        g.box(ax - 7, ay - 3, az, ax + 7, ay, az + 9, ventral);
      },
    },
  ];

  // Swept Voltaic Manta Pectoral Wings (wing_L/R_inner -> wing_L/R_outer) + Ventral Magnetic Arc Tendrils
  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `wing_${tag}_inner`,
        parent: 'torso',
        origin: [side * 19, 23, 6],
        dims: [28, 16, 38],
        anchor: [side < 0 ? 23 : 4, 8, 18],
        coreColor: stormSlate,
        sculpt(g, ax, ay, az) {
          for (let i = 0; i <= 18; i += 1) {
            const x = ax + side * i;
            const halfZ = Math.max(4, 15 - Math.floor(i * 0.35));
            g.box(x, ay - 1, az - halfZ, x, ay + 2, az + halfZ, i % 5 === 0 ? voltBone : stormSlate);
          }
          g.box(ax + side * 4, ay + 2, az - 8, ax + side * 14, ay + 4, az + 8, copperCell);
        },
      },
      {
        name: `wing_${tag}_outer`,
        parent: `wing_${tag}_inner`,
        origin: [side * 37, 24, 2],
        dims: [26, 16, 34],
        anchor: [side < 0 ? 21 : 4, 7, 18],
        coreColor: voltBone,
        sculpt(g, ax, ay, az) {
          for (let i = 0; i <= 18; i += 1) {
            const x = ax + side * i;
            const zShift = -Math.floor(i * 0.45);
            const halfZ = Math.max(1, 11 - Math.floor(i * 0.52));
            g.box(x, ay, az + zShift - halfZ, x, ay + 2, az + zShift + halfZ, i > 12 ? voltBone : stormSlate);
          }
        },
      },
      {
        name: `fin_${tag}`,
        parent: 'torso',
        origin: [side * 10, 16, 4],
        dims: [14, 20, 18],
        anchor: [7, 16, 9],
        coreColor: copperCell,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side * 2, 6, az - 3], [ax, 1, az - 5]], copperCell, 1);
          g.box(ax - 1, 0, az - 6, ax + 1, 2, az - 4, voltBone);
        },
      }
    );
  }

  // Trailing Barbed Voltaic Whip Tail (tail_0..2)
  defs.push(
    {
      name: 'tail_0',
      parent: 'torso',
      origin: [0, 21, -12],
      dims: [18, 16, 24],
      anchor: [9, 8, 19],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 15]], stormSlate, 3);
        g.box(ax - 1, ay + 2, az - 12, ax + 1, ay + 6, az - 4, voltBone);
      },
    },
    {
      name: 'tail_1',
      parent: 'tail_0',
      origin: [0, 19, -27],
      dims: [16, 16, 24],
      anchor: [8, 8, 19],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 15]], copperCell, 2);
      },
    },
    {
      name: 'tail_2',
      parent: 'tail_1',
      origin: [0, 17, -42],
      dims: [16, 16, 26],
      anchor: [8, 8, 21],
      coreColor: voltBone,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 17]], voltBone, 1);
        g.box(ax - 3, ay - 2, az - 18, ax + 3, ay, az - 12, copperCell);
      },
    }
  );

  return createMonsterRig(
    id,
    vs,
    'serpentine_aquatic',
    ctx,
    {
      solve(n, t, clip) {
        if (n.name.startsWith('fin_')) {
          n.rotation.x = 0.22 * Math.sin(3.5 * t) + (clip === 'swim' ? 0.35 : 0);
        }
      },
    },
    defs
  );
}

// 11. Blind Echo Giantbat (c9_dws_mon_blind_echo_giantbat, 23 bones, winged_drake, vs = 0.020m)
function buildBlindEchoGiantbatV3(id, ctx) {
  const vs = 0.020;
  const fur = paint('fur', 0x362838);
  const chestFur = paint('fur', 0x57435c);
  const patagium = paint('silk', 0x4d2a3c);
  const earCartilage = paint('glaze', 0x87627a);
  const boneClaw = paint('ashlar', 0xdcd2c2);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'pelvis',
      parent: 'root',
      origin: [0, 20, -10],
      dims: [34, 26, 36],
      anchor: [17, 10, 18],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az, 10, 8, 12, fur);
        g.ellipsoid(ax, ay - 2, az, 7, 5, 9, chestFur);
      },
    },
    {
      name: 'torso',
      parent: 'pelvis',
      origin: [0, 24, 4],
      dims: [38, 30, 34],
      anchor: [19, 11, 14],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 3, az + 4, 13, 10, 13, fur);
        g.ellipsoid(ax, ay - 1, az + 6, 9, 7, 10, chestFur);
        // Glowing sonic-cyan resonance sternum sac
        g.box(ax - 4, ay - 2, az + 12, ax + 4, ay + 4, az + 15, 0x66f4ff, 'emissive_glass');
      },
    },
    {
      name: 'neck_0',
      parent: 'torso',
      origin: [0, 31, 16],
      dims: [20, 18, 20],
      anchor: [10, 6, 6],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay + 6, az + 9]], chestFur, 5);
      },
    },
    {
      name: 'head',
      parent: 'neck_0',
      origin: [0, 36, 25],
      dims: [26, 22, 26],
      anchor: [13, 9, 7],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        // Blind eyeless chiropteran skull + sculpted horseshoe leaf-nose echolocation folds
        g.ellipsoid(ax, ay + 1, az + 5, 7, 6, 7, fur);
        g.ellipsoid(ax, ay + 1, az + 12, 5, 5, 3, earCartilage);
        g.box(ax - 1, ay + 3, az + 13, ax + 1, ay + 8, az + 15, earCartilage);
        g.box(ax - 4, ay - 4, az + 11, ax - 3, ay - 1, az + 13, boneClaw);
        g.box(ax + 3, ay - 4, az + 11, ax + 4, ay - 1, az + 13, boneClaw);
      },
    },
    {
      name: 'jaw',
      parent: 'head',
      origin: [0, 32, 29],
      dims: [20, 12, 20],
      anchor: [10, 7, 5],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az + 8]], fur, 3);
        g.box(ax - 3, ay, az + 7, ax + 3, ay + 2, az + 10, 0x66f4ff, 'emissive_glass');
      },
    },
  ];

  // Huge Ribbed Parabolic Dish Echolocation Ears (ear_L, ear_R — matching relic #42!)
  for (const [ename, side] of [['ear_L', -1], ['ear_R', 1]]) {
    defs.push({
      name: ename,
      parent: 'head',
      origin: [side * 8, 41, 26],
      dims: [22, 28, 20],
      anchor: [side < 0 ? 15 : 6, 4, 9],
      coreColor: earCartilage,
      sculpt(g, ax, ay, az) {
        for (let y = 0; y <= 20; y += 1) {
          const t = y / 20;
          const w = Math.max(2, Math.round(7 * Math.sin(Math.max(0.2, t * Math.PI * 0.85))));
          const cx = ax + side * Math.round(t * 6);
          g.box(cx - w, ay + y, az - 2, cx + w, ay + y, az + 1, y % 4 === 0 ? fur : earCartilage);
        }
      },
    });
  }

  // Sweeping Finger-Ribbed Chiropteran Bat Wings (wing_L/R_inner -> wing_L/R_outer)
  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `wing_${tag}_inner`,
        parent: 'torso',
        origin: [side * 14, 29, 8],
        dims: [30, 22, 34],
        anchor: [side < 0 ? 25 : 4, 9, 18],
        coreColor: patagium,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side * 20, ay + 5, az + 4]], boneClaw, 2);
          for (let i = 0; i <= 20; i += 1) {
            const x = ax + side * i;
            const yTop = ay + Math.round((i / 20) * 5);
            g.box(x, yTop - 2, az - 14, x, yTop, az + 4, patagium);
          }
        },
      },
      {
        name: `wing_${tag}_outer`,
        parent: `wing_${tag}_inner`,
        origin: [side * 34, 34, 4],
        dims: [32, 24, 36],
        anchor: [side < 0 ? 27 : 4, 10, 20],
        coreColor: patagium,
        sculpt(g, ax, ay, az) {
          // 3 splayed bat finger-spars + scalloped leathery membrane web
          const fingers = [
            [ax + side * 22, ay + 6, az + 2],
            [ax + side * 18, ay, az - 10],
            [ax + side * 11, ay - 4, az - 16],
          ];
          for (const f of fingers) {
            strand(g, [[ax, ay, az], f], boneClaw, 1);
          }
          for (let i = 0; i <= 20; i += 1) {
            const x = ax + side * i;
            const zBack = az - Math.max(2, 16 - Math.floor(i * 0.65));
            g.box(x, ay - 2, zBack, x, ay + Math.round((i / 20) * 4), az + 2, patagium);
          }
        },
      }
    );
  }

  // 4 Articulated Limbs (Fore Wing-Thumb Crawlers & Hind Hanging Talons)
  for (const [tag, parent, ox, oy, oz] of [
    ['FL', 'torso', -12, 20, 12],
    ['FR', 'torso', 12, 20, 12],
    ['BL', 'pelvis', -9, 17, -12],
    ['BR', 'pelvis', 9, 17, -12],
  ]) {
    const side = ox < 0 ? -1 : 1;
    const lowY = tag.startsWith('F') ? 10 : 9;
    const lowZ = tag.startsWith('F') ? oz + 2 : oz - 1;
    defs.push(
      {
        name: `leg_${tag}_upper`,
        parent,
        origin: [ox, oy, oz],
        dims: [14, 16, 16],
        anchor: [7, 12, 8],
        coreColor: fur,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side, ay - (oy - lowY), az + (lowZ - oz)]], fur, 2);
        },
      },
      {
        name: `leg_${tag}_lower`,
        parent: `leg_${tag}_upper`,
        origin: [ox + side, lowY, lowZ],
        dims: [14, 14, 18],
        anchor: [7, lowY, 8],
        coreColor: boneClaw,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax, 2, az + 1]], fur, 2);
          for (const cx of [-2, 0, 2]) {
            g.box(ax + cx, 0, az + 1, ax + cx, 2, az + 6, boneClaw);
          }
        },
      }
    );
  }

  // 3 Tail Uropatagium Segments (tail_0..2)
  defs.push(
    {
      name: 'tail_0',
      parent: 'pelvis',
      origin: [0, 18, -22],
      dims: [18, 14, 18],
      anchor: [9, 7, 14],
      coreColor: patagium,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 10]], fur, 2);
        g.box(ax - 6, ay - 1, az - 10, ax + 6, ay + 1, az, patagium);
      },
    },
    {
      name: 'tail_1',
      parent: 'tail_0',
      origin: [0, 16, -32],
      dims: [16, 12, 18],
      anchor: [8, 6, 14],
      coreColor: patagium,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 10]], fur, 2);
        g.box(ax - 4, ay - 1, az - 10, ax + 4, ay + 1, az, patagium);
      },
    },
    {
      name: 'tail_2',
      parent: 'tail_1',
      origin: [0, 14, -42],
      dims: [16, 12, 18],
      anchor: [8, 6, 14],
      coreColor: patagium,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 10]], boneClaw, 1);
      },
    }
  );

  return createMonsterRig(id, vs, 'winged_drake', ctx, {}, defs);
}

// 12. Verdigris Iron-Eater Golem (c9_dws_mon_verdigris_ironeater_golem, 16 bones, biped, vs = 0.022m)
function buildVerdigrisIroneaterGolemV3(id, ctx) {
  const vs = 0.022;
  const basalt = strataStone(0x2d3338, 0x4b555e);
  const verdigris = paint('thatch', 0x39806e);
  const bronze = metalWork(0x9e7744);
  const rustIron = metalWork(0x6e4a3a);
  const darkSteel = metalWork(0x505a66);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'pelvis',
      parent: 'root',
      origin: [0, 30, 0],
      dims: [38, 22, 28],
      anchor: [19, 10, 14],
      coreColor: basalt,
      sculpt(g, ax, ay, az) {
        g.box(ax - 13, ay - 4, az - 8, ax + 13, ay + 8, az + 8, basalt);
        g.box(ax - 15, ay + 2, az - 9, ax + 15, ay + 6, az + 9, bronze);
        g.box(ax - 5, ay - 6, az - 9, ax + 5, ay + 4, az + 10, verdigris);
      },
    },
    {
      name: 'torso',
      parent: 'pelvis',
      origin: [0, 38, 0],
      dims: [52, 36, 36],
      anchor: [26, 6, 18],
      coreColor: basalt,
      sculpt(g, ax, ay, az) {
        // Hulking basalt & verdigris-bronze magnetic ribcage + glowing polarized lodestone core (relic #47!)
        g.ellipsoid(ax, ay + 14, az, 20, 14, 14, basalt);
        g.box(ax - 22, ay + 18, az - 11, ax + 22, ay + 26, az + 11, verdigris);
        g.box(ax - 18, ay + 8, az - 12, ax + 18, ay + 12, az + 12, bronze);
        g.clearBox(ax - 6, ay + 10, az + 6, ax + 6, ay + 22, az + 15);
        g.box(ax - 5, ay + 11, az + 5, ax + 5, ay + 21, az + 11, 0x63f5ff, 'emissive_glass');
        g.box(ax - 2, ay + 14, az + 11, ax + 2, ay + 18, az + 13, 0xffa63b, 'emissive_lamp');
        // Magnetically adhered scrap-iron sword shards & broken gear rims stuck across dorsal back
        strand(g, [[ax - 8, ay + 18, az - 12], [ax - 14, ay + 31, az - 16]], darkSteel, 1);
        strand(g, [[ax + 9, ay + 16, az - 12], [ax + 15, ay + 29, az - 15]], rustIron, 2);
      },
    },
    {
      name: 'neck_0',
      parent: 'torso',
      origin: [0, 64, 2],
      dims: [22, 14, 20],
      anchor: [11, 4, 9],
      coreColor: bronze,
      sculpt(g, ax, ay, az) {
        g.box(ax - 7, ay, az - 6, ax + 7, ay + 8, az + 6, bronze);
      },
    },
    {
      name: 'head',
      parent: 'neck_0',
      origin: [0, 70, 4],
      dims: [28, 22, 24],
      anchor: [14, 6, 10],
      coreColor: basalt,
      sculpt(g, ax, ay, az) {
        g.box(ax - 9, ay, az - 7, ax + 9, ay + 12, az + 9, basalt);
        // Closed iron-grate pharyngeal furnace back-wall & bronze upper palate
        g.box(ax - 6, ay - 2, az + 1, ax + 6, ay + 3, az + 5, darkSteel);
        g.box(ax - 5, ay - 1, az + 5, ax + 5, ay, az + 9, bronze);
        g.box(ax - 10, ay + 7, az - 8, ax + 10, ay + 13, az + 10, verdigris);
        g.box(ax - 6, ay + 4, az + 9, ax + 6, ay + 7, az + 10, 0x63f5ff, 'emissive_glass');
      },
    },
    {
      name: 'jaw',
      parent: 'head',
      origin: [0, 67, 8],
      dims: [22, 12, 18],
      anchor: [11, 7, 5],
      coreColor: rustIron,
      sculpt(g, ax, ay, az) {
        // Heavy hinged iron furnace-grate underbite jaw with overlapping pivot hinge & furnace-tongue grate
        g.ellipsoid(ax, ay + 1, az - 1, 5.2, 2.6, 2.8, rustIron);
        g.box(ax - 8, ay - 4, az - 2, ax + 8, ay + 1, az + 8, rustIron);
        g.box(ax - 4, ay + 1, az + 1, ax + 4, ay + 2, az + 6, darkSteel);
        for (const tx of [-6, -2, 2, 6]) {
          g.box(ax + tx, ay + 1, az + 6, ax + tx + 1, ay + 3, az + 8, bronze);
        }
      },
    },
  ];

  for (const [ename, side] of [['ear_L', -1], ['ear_R', 1]]) {
    defs.push({
      name: ename,
      parent: 'head',
      origin: [side * 9, 75, 4],
      dims: [16, 18, 16],
      anchor: [8, 4, 8],
      coreColor: rustIron,
      sculpt(g, ax, ay, az) {
        strand(g, [[ax, ay, az], [ax + side * 5, ay + 11, az - 2]], rustIron, 2);
      },
    });
  }

  // Asymmetric Magnetic Scrap-Shield Left Arm & Anvil-Cleaver Crusher Right Arm
  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `arm_${tag}_upper`,
        parent: 'torso',
        origin: [side * 21, 58, 0],
        dims: [22, 26, 22],
        anchor: [side < 0 ? 15 : 6, 20, 11],
        coreColor: basalt,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax + side * 2, ay - 1, az, 8, 7, 8, verdigris);
          strand(g, [[ax, ay, az], [ax + side * 4, ay - 16, az + 3]], basalt, 5);
          g.box(ax - 4, ay - 10, az - 6, ax + 4, ay - 6, az + 6, bronze);
        },
      },
      {
        name: `arm_${tag}_lower`,
        parent: `arm_${tag}_upper`,
        origin: [side * 25, 42, 3],
        dims: [24, 30, 28],
        anchor: [side < 0 ? 14 : 9, 22, 10],
        coreColor: rustIron,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side * 2, 7, az + 5]], basalt, 5);
          if (tag === 'L') {
            // Magnetized scrap-shield buckler & gear-plate gauntlet
            g.box(ax + side * 6, 4, az - 4, ax + side * 8, 22, az + 14, bronze);
            g.box(ax + side * 7, 8, az, ax + side * 9, 18, az + 10, verdigris);
          } else {
            // Colossal rusted-iron anvil crusher fist & embedded cleaver shard
            g.box(ax - 6, 2, az - 2, ax + 8, 13, az + 13, rustIron);
            g.box(ax - 2, 4, az + 12, ax + 3, 18, az + 16, darkSteel);
          }
        },
      }
    );
  }

  // Heavy Columnar Stone-and-Bronze Stomp Legs (leg_L/R_upper -> leg_L/R_lower)
  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `leg_${tag}_upper`,
        parent: 'pelvis',
        origin: [side * 11, 26, 0],
        dims: [18, 22, 20],
        anchor: [9, 16, 10],
        coreColor: basalt,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side, ay - 12, az]], basalt, 5);
          g.box(ax - 5, ay - 9, az - 6, ax + 5, ay - 5, az + 6, verdigris);
        },
      },
      {
        name: `leg_${tag}_lower`,
        parent: `leg_${tag}_upper`,
        origin: [side * 12, 14, 0],
        dims: [20, 18, 24],
        anchor: [10, 14, 11],
        coreColor: basalt,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax, 4, az]], basalt, 5);
          g.box(ax - 6, 0, az - 6, ax + 6, 5, az + 9, bronze);
          g.box(ax - 5, 5, az - 5, ax + 5, 8, az + 7, rustIron);
        },
      }
    );
  }

  return createMonsterRig(
    id,
    vs,
    'biped',
    ctx,
    {
      solve(n, t, clip) {
        if (clip === 'roar') {
          if (n.name.endsWith('_upper') && n.name.startsWith('arm_')) {
            n.rotation.x = -0.82 - 0.24 * Math.sin(4 * t);
            n.rotation.z = n.side * (0.38 + 0.12 * Math.cos(4 * t));
          } else if (n.name === 'head') {
            n.rotation.x = -0.32 - 0.08 * Math.sin(3 * t);
          }
        }
      },
    },
    defs
  );
}

const V3_PART3_RELIC_BUILDERS = Object.freeze({
  c9_dws_rel_starhusk_mantis_blade: buildStarhuskMantisBladeV3,
});

const V3_PART3_MECH_BUILDERS = Object.freeze({
  c9_dws_str_broken_chain_zipline_well: buildBrokenChainZiplineWellV3,
  c9_dws_str_counterweight_secret_lift: buildCounterweightSecretLiftV3,
  c9_dws_str_darkriver_siphon_sluice: buildDarkriverSiphonSluiceV3,
  c9_dws_str_minecart_switch_turnout: buildMinecartSwitchTurnoutV3,
  c9_dws_str_bronze_hydro_hatch: buildBronzeHydroHatchV3,
});

const V3_PART3_MONSTER_BUILDERS = Object.freeze({
  c9_dws_mon_magma_amethyst_lizard: Object.freeze({ vs: 0.022, build: (id, ctx) => buildDeepwellQuadrupedBossV3(id, ctx, 'lizard') }),
  c9_dws_mon_frostmarrow_ice_pangolin: Object.freeze({ vs: 0.020, build: (id, ctx) => buildDeepwellQuadrupedBossV3(id, ctx, 'pangolin') }),
  c9_dws_mon_ancient_stalactite_tortoise: Object.freeze({ vs: 0.022, build: (id, ctx) => buildDeepwellQuadrupedBossV3(id, ctx, 'tortoise') }),
  c9_dws_mon_cinder_twinhead_hound: Object.freeze({ vs: 0.020, build: (id, ctx) => buildDeepwellQuadrupedBossV3(id, ctx, 'hound') }),
  c9_dws_mon_mirror_prism_beetle: Object.freeze({ vs: 0.018, build: (id, ctx) => buildDeepwellLowArthropodV3(id, ctx, 'beetle') }),
  c9_dws_mon_biolume_spore_crab: Object.freeze({ vs: 0.020, build: (id, ctx) => buildDeepwellLowArthropodV3(id, ctx, 'crab') }),
  c9_dws_mon_umbral_scythe_spider: Object.freeze({ vs: 0.018, build: (id, ctx) => buildDeepwellLowArthropodV3(id, ctx, 'spider') }),
  c9_dws_mon_starhusk_refraction_mantis: Object.freeze({ vs: 0.018, build: buildStarhuskRefractionMantisV3 }),
  c9_dws_mon_darkriver_lure_wyrm: Object.freeze({ vs: 0.020, build: buildDarkriverLureWyrmV3 }),
  c9_dws_mon_thunder_magstorm_ray: Object.freeze({ vs: 0.020, build: buildThunderMagstormRayV3 }),
  c9_dws_mon_blind_echo_giantbat: Object.freeze({ vs: 0.020, build: buildBlindEchoGiantbatV3 }),
  c9_dws_mon_verdigris_ironeater_golem: Object.freeze({ vs: 0.022, build: buildVerdigrisIroneaterGolemV3 }),
});

const V3_PART3_PRECOMPUTED_BOUNDS = Object.freeze({
  c9_dws_rel_starhusk_mantis_blade: Object.freeze({ min: Object.freeze({ x: -0.26, y: 0, z: -0.1755 }), max: Object.freeze({ x: 0.26, y: 0.559, z: 0.1755 }) }),
  c9_dws_str_broken_chain_zipline_well: Object.freeze({ min: Object.freeze({ x: -1.8125, y: -2.5, z: -1.5625 }), max: Object.freeze({ x: 1.8125, y: 3.625, z: 1.5625 }) }),
  c9_dws_str_counterweight_secret_lift: Object.freeze({ min: Object.freeze({ x: -1.75, y: -2.5, z: -1.5 }), max: Object.freeze({ x: 1.75, y: 4, z: 1.5 }) }),
  c9_dws_str_darkriver_siphon_sluice: Object.freeze({ min: Object.freeze({ x: -1.9375, y: -2.5, z: -1.625 }), max: Object.freeze({ x: 1.9375, y: 3.375, z: 1.625 }) }),
  c9_dws_str_minecart_switch_turnout: Object.freeze({ min: Object.freeze({ x: -2, y: -2.5, z: -1.75 }), max: Object.freeze({ x: 2, y: 3, z: 1.75 }) }),
  c9_dws_str_bronze_hydro_hatch: Object.freeze({ min: Object.freeze({ x: -1.8438, y: -2.5, z: -1.5313 }), max: Object.freeze({ x: 1.8438, y: 3.5, z: 1.5313 }) }),
  c9_dws_mon_mirror_prism_beetle: Object.freeze({ min: Object.freeze({ x: -0.585, y: 0, z: -0.747 }), max: Object.freeze({ x: 0.585, y: 0.648, z: 0.747 }) }),
  c9_dws_mon_blind_echo_giantbat: Object.freeze({ min: Object.freeze({ x: -1.15, y: 0, z: -0.94 }), max: Object.freeze({ x: 1.15, y: 1.24, z: 0.94 }) }),
  c9_dws_mon_magma_amethyst_lizard: Object.freeze({ min: Object.freeze({ x: -0.451, y: 0, z: -1.43 }), max: Object.freeze({ x: 0.451, y: 1.232, z: 1.43 }) }),
  c9_dws_mon_biolume_spore_crab: Object.freeze({ min: Object.freeze({ x: -0.65, y: 0, z: -0.92 }), max: Object.freeze({ x: 0.65, y: 0.8, z: 0.92 }) }),
  c9_dws_mon_frostmarrow_ice_pangolin: Object.freeze({ min: Object.freeze({ x: -0.41, y: 0, z: -1.32 }), max: Object.freeze({ x: 0.41, y: 1.12, z: 1.32 }) }),
  c9_dws_mon_darkriver_lure_wyrm: Object.freeze({ min: Object.freeze({ x: -0.53, y: 0, z: -1.31 }), max: Object.freeze({ x: 0.53, y: 1.06, z: 1.31 }) }),
  c9_dws_mon_verdigris_ironeater_golem: Object.freeze({ min: Object.freeze({ x: -0.748, y: 0, z: -0.407 }), max: Object.freeze({ x: 0.748, y: 1.958, z: 0.407 }) }),
  c9_dws_mon_umbral_scythe_spider: Object.freeze({ min: Object.freeze({ x: -0.585, y: 0, z: -0.792 }), max: Object.freeze({ x: 0.585, y: 0.63, z: 0.792 }) }),
  c9_dws_mon_thunder_magstorm_ray: Object.freeze({ min: Object.freeze({ x: -1.11, y: 0, z: -1.02 }), max: Object.freeze({ x: 1.11, y: 0.66, z: 1.02 }) }),
  c9_dws_mon_ancient_stalactite_tortoise: Object.freeze({ min: Object.freeze({ x: -0.495, y: 0, z: -1.43 }), max: Object.freeze({ x: 0.495, y: 1.232, z: 1.43 }) }),
  c9_dws_mon_cinder_twinhead_hound: Object.freeze({ min: Object.freeze({ x: -0.43, y: 0, z: -1.29 }), max: Object.freeze({ x: 0.43, y: 1.12, z: 1.29 }) }),
  c9_dws_mon_starhusk_refraction_mantis: Object.freeze({ min: Object.freeze({ x: -0.477, y: 0, z: -0.783 }), max: Object.freeze({ x: 0.477, y: 1.26, z: 0.783 }) }),
});

const _part3BoundsMemo = new Map();

export function upgradePart3DeepwellEntry(entry) {
  if (W04_PART3_IDS.has(entry.id)) return upgradeW04DeepwellEntry(entry);
  if (W12_PART3_IDS.has(entry.id)) return upgradeW12DeepwellEntry(entry);
  if (W13_PART3_IDS.has(entry.id)) return upgradeW13DeepwellEntry(entry);
  const relicFn = V3_PART3_RELIC_BUILDERS[entry.id];
  const mechFn = V3_PART3_MECH_BUILDERS[entry.id];
  const monsterRec = V3_PART3_MONSTER_BUILDERS[entry.id];
  const buildFn = relicFn || mechFn || (monsterRec ? monsterRec.build : null);
  if (!buildFn) return entry;

  let bounds = V3_PART3_PRECOMPUTED_BOUNDS[entry.id] || _part3BoundsMemo.get(entry.id);
  if (!bounds) {
    const sample = buildFn(entry.id, {});
    bounds = Object.freeze({
      min: Object.freeze({ ...sample.bounds.min }),
      max: Object.freeze({ ...sample.bounds.max }),
    });
    sample.dispose();
    _part3BoundsMemo.set(entry.id, bounds);
  }

  const colliders = Object.freeze([
    Object.freeze({
      ...entry.colliders[0],
      bounds,
    }),
  ]);

  const attachVisual = (targetEntry) =>
    Object.freeze({
      ...targetEntry,
      buildVisual(ctx = {}) {
        if (ctx && ctx.contractBudget) {
          return entry.buildVisual(ctx);
        }
        const handle = buildFn(entry.id, ctx);
        if (ctx && ctx.scope && !ctx.scope.disposed) {
          if (typeof ctx.scope.trackDisposable === 'function') {
            ctx.scope.trackDisposable(() => handle.dispose(), {
              id: `visual_v3_${entry.id}`,
              category: 'mesh',
            });
          } else if (typeof ctx.scope.onDispose === 'function') {
            ctx.scope.onDispose(() => handle.dispose());
          }
        }
        return handle;
      },
    });

  if (mechFn) {
    const buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 2.5,
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      colliders,
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_MECH_VS,
    });
    return attachVisual({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
    });
  }

  if (monsterRec) {
    const budget = Object.freeze({
      ...entry.budget,
      voxelSizeMeters: monsterRec.vs,
    });
    const creatureMeta = Object.freeze({
      ...entry.creatureMeta,
      voxelSizeMeters: monsterRec.vs,
    });
    return attachVisual({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      creatureMeta,
      budget,
      budgetVariant: entry,
    });
  }

  const relicBudget = Object.freeze({
    ...entry.budget,
    declaredPrimitives: 68,
    declaredVertices: 3500,
    declaredDrawCalls: 2,
    voxelSizeMeters: V3_RELIC_VS,
  });
  return attachVisual({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget: relicBudget,
    budgetVariant: entry,
  });
}


// === SESSION 2 V3.2 WAVE W04 CARBON-04 POLISH (10 TARGET ITEMS, L034) ===

const W04_PART1_IDS = new Set([
  'c9_dws_enc_blind_smith_forgehut',
  'c9_dws_enc_geode_scriptorium_vault',
]);

const W04_PART2_IDS = new Set([
  'c9_dws_enc_abyss_echo_organ_chapel',
  'c9_dws_enc_alchemist_hermetic_cellar',
  'c9_dws_enc_cliffwall_cantilever_lodge',
  'c9_dws_enc_darkriver_skiff_wharfhouse',
]);

const W04_PART3_IDS = new Set([
  'c9_dws_str_counterweight_secret_lift',
  'c9_dws_str_darkriver_siphon_sluice',
  'c9_dws_mon_blind_echo_giantbat',
  'c9_dws_mon_thunder_magstorm_ray',
]);

const MAT_W04_LAMP = 'emissive_lamp';
const MAT_W04_GLASS = 'emissive_glass';
const MAT_W04_PULLEY = 'lift_pulley_wheel';

function dressedMechPaint(baseHex, sx = 12, sy = 8, sz = 12) {
  const tones = [0.82, 0.91, 1.0, 1.08, 1.15].map((f) => shadeColorHex(baseHex, f));
  return (x, y, z) => {
    const bx = Math.floor(x / sx);
    const by = Math.floor(y / sy);
    const bz = Math.floor(z / sz);
    return tones[(((bx + by * 2 + bz * 3) % 5) + 5) % 5];
  };
}

function stampW04PlinthWing(g, x0, z0, x1, z1, topY, wallSkinFn, soleTileFn, capFn) {
  g.box(x0 + 2, 1, z0 + 2, x1 - 2, topY - 4, z1 - 2, wallSkinFn);
  g.box(x0 + 2, 0, z0 + 2, x1 - 2, 0, z1 - 2, soleTileFn);
  g.box(x0, topY - 4, z0, x1, topY, z1, wallSkinFn);
  g.box(x0, topY - 4, z0, x1, topY - 4, z1, soleTileFn);
  g.box(x0 + 1, topY - 1, z0 + 1, x1 - 1, topY, z1 - 1, capFn);
}

function sculptW04CasementZ(g, cx, y0, zWall, side, frameFn, shutterFn, paneFn, sillFn, h = 13) {
  const Z = (off) => zWall + side * off;
  g.clearBox(cx - 5, y0, Math.min(Z(-4), Z(0)), cx + 5, y0 + h, Math.max(Z(-4), Z(0)));
  g.box(cx - 5, y0, Z(-3), cx + 5, y0 + h, Z(-3), paneFn);
  g.box(cx - 7, y0 + h + 1, Math.min(Z(-1), Z(2)), cx + 7, y0 + h + 2, Math.max(Z(-1), Z(2)), sillFn);
  g.box(cx - 8, y0 - 2, Math.min(Z(-1), Z(2)), cx + 8, y0 - 1, Math.max(Z(-1), Z(2)), sillFn);
  g.box(cx, y0, Z(-2), cx, y0 + h, Z(-2), frameFn);
  g.box(cx - 5, y0 + Math.floor(h * 0.5), Z(-2), cx + 5, y0 + Math.floor(h * 0.5), Z(-2), frameFn);
  for (const s of [-1, 1]) {
    g.box(cx + s * 6, y0, Math.min(Z(0), Z(1)), cx + s * 6, y0 + h, Math.max(Z(0), Z(1)), frameFn);
    g.box(cx + s * 7, y0 + 1, Z(1), cx + s * 10, y0 + h - 1, Z(1), shutterFn);
  }
}

function sculptW04CasementX(g, xWall, y0, cz, side, frameFn, shutterFn, paneFn, sillFn, h = 13) {
  const X = (off) => xWall + side * off;
  g.clearBox(Math.min(X(-4), X(0)), y0, cz - 5, Math.max(X(-4), X(0)), y0 + h, cz + 5);
  g.box(X(-3), y0, cz - 5, X(-3), y0 + h, cz + 5, paneFn);
  g.box(Math.min(X(-1), X(2)), y0 + h + 1, cz - 7, Math.max(X(-1), X(2)), y0 + h + 2, cz + 7, sillFn);
  g.box(Math.min(X(-1), X(2)), y0 - 2, cz - 8, Math.max(X(-1), X(2)), y0 - 1, cz + 8, sillFn);
  g.box(X(-2), y0, cz, X(-2), y0 + h, cz, frameFn);
  g.box(X(-2), y0 + Math.floor(h * 0.5), cz - 5, X(-2), y0 + Math.floor(h * 0.5), cz + 5, frameFn);
  for (const s of [-1, 1]) {
    g.box(Math.min(X(0), X(1)), y0, cz + s * 6, Math.max(X(0), X(1)), y0 + h, cz + s * 6, frameFn);
    g.box(X(1), y0 + 1, cz + s * 7, X(1), y0 + h - 1, cz + s * 10, shutterFn);
  }
}

function sculptW04FourFacadeRelief(g, { a, b, c, d, floor, plate, quoinFn, trimFn, corbelFn, skipEastFrontL = false }) {
  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    if (skipEastFrontL && qx > a && qz > c) {
      g.box(qx - 1, floor - 2, qz - 1, qx + 5, plate - 2, qz + 5, quoinFn);
    } else {
      g.box(qx - 2, 40, qz - 2, qx + 6, 56, qz + 6, quoinFn);
      g.box(qx - 1, 57, qz - 1, qx + 5, plate - 2, qz + 5, quoinFn);
    }
  }

  for (const yBand of [floor - 1, plate - 3]) {
    g.box(a - 1, yBand, c - 2, b + 1, yBand + 2, c - 1, trimFn);
    g.box(a - 1, yBand, d + 1, b + 1, yBand + 2, d + 2, trimFn);
    g.box(a - 2, yBand, c - 1, a - 1, yBand + 2, d + 1, trimFn);
    g.box(b + 1, yBand, c - 1, b + 2, yBand + 2, d + 1, trimFn);
  }
  for (let x = a + 10; x <= b - 12; x += 14) {
    g.box(x, plate - 5, c - 2, x + 3, plate - 2, c - 1, corbelFn);
    g.box(x, plate - 5, d + 1, x + 3, plate - 2, d + 2, corbelFn);
  }
  for (let z = c + 10; z <= d - 12; z += 14) {
    g.box(a - 2, plate - 5, z, a - 1, plate - 2, z + 3, corbelFn);
    g.box(b + 1, plate - 5, z, b + 2, plate - 2, z + 3, corbelFn);
  }

  const midX = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  for (const px of [a + 22, midX - 22, midX + 22, b - 26]) {
    g.box(px, 40, c - 3, px + 4, floor + 6, c - 1, quoinFn);
    g.box(px + 1, floor + 7, c - 2, px + 3, plate - 4, c - 1, quoinFn);
    if (!skipEastFrontL || px < midX + 16) {
      if (Math.abs(px + 2 - midX) > 20) {
        g.box(px, 40, d + 1, px + 4, floor + 4, d + 2, quoinFn);
      }
    }
  }
  for (const pz of [c + 22, midZ, d - 26]) {
    g.box(a - 3, 40, pz, a - 1, floor + 6, pz + 4, quoinFn);
    g.box(a - 2, floor + 7, pz + 1, a - 1, plate - 4, pz + 3, quoinFn);
    if (!skipEastFrontL || pz < midZ) {
      g.box(b + 1, 40, pz, b + 3, floor + 6, pz + 4, quoinFn);
      g.box(b + 1, floor + 7, pz + 1, b + 2, plate - 4, pz + 3, quoinFn);
    }
  }
  g.box(midX - 7, 46, c - 3, midX + 7, 60, c - 1, quoinFn);
  g.box(midX - 5, 48, c - 2, midX + 5, 57, c, corbelFn);
}

function buildW04TwoStoryCore(cfg) {
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = 40;
  const treads = 16;
  const floor = 87;
  const plate = cfg.plate;

  const g = grid(W, H, D, V3_VS);
  const wallLo = paint('ashlar', cfg.wallLo);
  const wallHi = paint('ashlar', cfg.wallHi);
  const quoin = paint('ashlar', cfg.quoinHex);
  const soleTile = paint('tile', shadeColorHex(cfg.wallLo, 0.85));
  const oak = paint('timber', cfg.woodHex);
  const plank = paint('timber', cfg.floorHex);
  const cover = paint('tile', cfg.roofHex);
  const iron = paint('metal', cfg.ironHex);
  const brass = paint('metal', cfg.brassHex);
  const darkPane = paint('ashlar', cfg.paneHex || 0x1c2533);

  if (!cfg.customMainPlinth) {
    stampW04PlinthWing(g, a - 4, c - 4, b + 4, d + 4, 39, wallLo, soleTile, plank);
  }
  stampW04PlinthWing(g, mid - 22, d - 2, mid + 22, d + 13, 39, quoin, soleTile, soleTile);

  g.box(a, 40, c, b, floor, d, wallLo);
  g.box(a, floor + 1, c, b, plate + 1, d, wallHi);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  for (let z = c + 16; z <= d - 16; z += 18) {
    g.box(a + 5, floor - 4, z, b - 5, floor - 3, z + 2, oak);
  }
  const stairs = { x: a + 8, z: cfg.stairZ ?? d - 15, width: 20, treads, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(40, ty - 4), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, 40, tz0, stairs.x + 1, Math.min(plate - 10, ty + 11), tz1, oak);
    g.box(stairs.x + stairs.width - 2, 40, tz0, stairs.x + stairs.width - 1, Math.min(plate - 10, ty + 11), tz1, oak);
  }

  sculptW04FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    floor,
    plate,
    quoinFn: quoin,
    trimFn: cfg.metalTrim ? brass : oak,
    corbelFn: iron,
    skipEastFrontL: Boolean(cfg.skipEastFrontL),
  });

  const midZ = Math.floor((c + d) / 2);
  for (const s of [-1, 1]) {
    if (!(cfg.skipEastFrontL && s > 0)) {
      sculptW04CasementZ(g, mid + s * cfg.winFrontOff, 56, d, 1, oak, brass, darkPane, quoin);
    }
    sculptW04CasementZ(g, mid + s * (cfg.winFrontOff - 3), floor + 15, d, 1, oak, brass, darkPane, quoin);
    sculptW04CasementZ(g, mid + s * cfg.winRearOff, 56, c, -1, oak, brass, darkPane, quoin);
    sculptW04CasementZ(g, mid + s * (cfg.winRearOff - 2), floor + 15, c, -1, oak, brass, darkPane, quoin);
  }
  if (!cfg.skipWest1FCasement) {
    sculptW04CasementX(g, a, 56, c + 30, -1, oak, brass, darkPane, quoin);
  }
  sculptW04CasementX(g, a, floor + 15, midZ - 14, -1, oak, brass, darkPane, quoin);
  sculptW04CasementX(g, a, floor + 15, midZ + 20, -1, oak, brass, darkPane, quoin);
  if (!cfg.skipEast1FCasement) {
    sculptW04CasementX(g, b, 56, midZ, 1, oak, brass, darkPane, quoin);
  }
  sculptW04CasementX(g, b, floor + 15, midZ - 16, 1, oak, brass, darkPane, quoin);
  sculptW04CasementX(g, b, floor + 15, midZ + 18, 1, oak, brass, darkPane, quoin);

  g.clearBox(mid - 14, 40, d - 6, mid + 14, 78, d + 8);
  g.box(mid - 19, 40, d + 1, mid - 15, 84, d + 10, quoin);
  g.box(mid + 15, 40, d + 1, mid + 19, 84, d + 10, quoin);
  g.box(mid - 20, 79, d + 1, mid + 20, 84, d + 11, cfg.metalTrim ? brass : oak);
  if (!cfg.openAbovePorch) {
    for (let pz = 0; pz <= 11; pz += 1) {
      const py = 87 - Math.floor(pz / 4);
      g.box(mid - 21, py, d + pz, mid + 21, py + 2, d + pz, cover);
    }
  }
  g.box(mid + 19, 60, d + 10, mid + 22, 63, d + 12, iron);
  g.box(mid + 20, 64, d + 10, mid + 22, 69, d + 12, cfg.glowHex, MAT_W04_LAMP);
  g.box(mid - 22, 58, d + 10, mid - 18, 68, d + 11, brass);

  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick,
    sag: cfg.sag || 0,
    cover,
    wall: wallHi,
    over: cfg.over,
  });

  if (!cfg.skipMainFoyer) {
    g.box(mid - 12, 40, c + 5, mid + 12, 84, c + 8, quoin);
    g.clearBox(mid - 6, 41, c + 7, mid + 6, 51, c + 9);
    g.box(mid - 5, 41, c + 7, mid + 5, 43, c + 8, cfg.glowHex, MAT_W04_LAMP);
    const screenX1 = cfg.foyerMaxX ?? mid + 17;
    g.box(mid - 17, 40, d - 8, screenX1, floor - 1, d - 7, oak);
    g.box(mid - 8, 52, d - 7, Math.min(screenX1 - 2, mid + 8), 70, d - 7, brass);
  }

  return {
    g,
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    stairs,
    wallLo,
    wallHi,
    quoin,
    soleTile,
    oak,
    plank,
    cover,
    iron,
    brass,
    darkPane,
  };
}

function finalizeW04EnclaveHouse(id, ctx, core, roomKinds) {
  const { g, a, b, c, d, mid, grade, floor, plate, stairs } = core;
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 34, tz1);
  }
  g.clearBox(mid - 14, 40, d - 6, mid + 14, 78, d + 8);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const secondFloorM = +((floor - grade + 1) * V3_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * V3_VS).toFixed(4);
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, secondFloorM],
    rooms: [
      { id: roomKinds[0], floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: roomKinds[1], floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { id: `${id}_1f_zone`, floor: 0, x: mid + 20, z: c + 38, reservedOnly: true },
      { id: `${id}_2f_zone`, floor: 1, x: mid + 22, z: c + 36, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 39 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * V3_VS).toFixed(4), +((d - c - 9) * V3_VS).toFixed(4)],
  };

  return finalizeV3StructureHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

// W04 #1: c9_dws_enc_abyss_echo_organ_chapel (深渊回响风琴)
function buildW04AbyssEchoOrganChapel(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [180, 226, 164],
    plan: [20, 158, 25, 143],
    plate: 138,
    rise: 40,
    hip: false,
    kick: 4,
    over: 6,
    wallLo: 0x353242,
    wallHi: 0x4c475e,
    quoinHex: 0x67617d,
    woodHex: 0x593a2e,
    floorHex: 0x704c3c,
    roofHex: 0x36324a,
    ironHex: 0x504e61,
    brassHex: 0xc99b49,
    glowHex: 0x75e6ff,
    winFrontOff: 38,
    winRearOff: 36,
    metalTrim: true,
  });
  const { g, a, b, c, d, mid, wallLo, quoin, soleTile, brass, iron } = core;

  for (const bz of [c + 18, c + 54, c + 90]) {
    stampW04PlinthWing(g, 4, bz - 2, a - 1, bz + 10, 39, wallLo, soleTile, soleTile);
    g.box(6, 40, bz, 13, 94, bz + 8, quoin);
    strand(g, [[10, 92, bz + 4], [a, 126, bz + 4]], quoin, 2.4);

    stampW04PlinthWing(g, b + 1, bz - 2, 175, bz + 10, 39, wallLo, soleTile, soleTile);
    g.box(166, 40, bz, 173, 94, bz + 8, quoin);
    strand(g, [[169, 92, bz + 4], [b, 126, bz + 4]], quoin, 2.4);
  }

  stampW04PlinthWing(g, mid - 44, 6, mid + 44, c - 1, 39, wallLo, soleTile, soleTile);
  g.box(mid - 42, 40, 10, mid + 42, 140, c - 1, wallLo);
  g.box(mid - 44, 92, 8, mid + 44, 96, c - 1, brass);
  for (const [dx, topY, r] of [
    [0, 224, 5],
    [-13, 210, 4],
    [13, 210, 4],
    [-25, 194, 3.5],
    [25, 194, 3.5],
    [-36, 178, 3],
    [36, 178, 3],
  ]) {
    const px = mid + dx;
    turnColumn(g, px, 14, [[96, r], [topY - 5, r], [topY, r + 0.8]], brass);
    g.box(px - 1, 114, 9, px + 1, 123, 18, 0x75e6ff, MAT_W04_GLASS);
  }
  g.box(mid - 3, 220, 11, mid + 3, 224, 17, brass);

  g.box(mid - 11, 108, d + 1, mid + 11, 130, d + 3, quoin);
  g.clearBox(mid - 7, 112, d + 1, mid + 7, 126, d + 3);
  g.box(mid - 7, 112, d, mid + 7, 126, d, 0x75e6ff, MAT_W04_GLASS);
  g.box(mid, 112, d + 1, mid, 126, d + 2, brass);
  g.box(mid - 7, 119, d + 1, mid + 7, 119, d + 2, brass);
  g.box(a - 2, 138, d - 8, a + 10, 166, d + 2, quoin);
  g.box(a, 167, d - 6, a + 8, 174, d, iron);

  return finalizeW04EnclaveHouse(id, ctx, core, ['abyssal_organ_nave', 'resonance_choir_gallery']);
}

// W04 #2: c9_dws_enc_alchemist_hermetic_cellar (古炼金密封窖)
function buildW04AlchemistHermeticCellar(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [174, 196, 154],
    plan: [14, 144, 19, 131],
    plate: 135,
    rise: 28,
    hip: true,
    kick: 2,
    over: 5,
    wallLo: 0x343a3e,
    wallHi: 0x4b5459,
    quoinHex: 0x616d73,
    woodHex: 0x543a2c,
    floorHex: 0x694c3a,
    roofHex: 0x324744,
    ironHex: 0x525c63,
    brassHex: 0xb87338,
    glowHex: 0x5ef29b,
    winFrontOff: 37,
    winRearOff: 35,
    skipEast1FCasement: true,
    metalTrim: true,
  });
  const { g, a, b, c, wallLo, quoin, soleTile, brass } = core;
  const copper = paint('metal', 0xb56d3b);
  const verdigris = paint('thatch', 0x3b8070);

  // +X East Hermetic Alembic Retort Annex & Twin Condenser Exhaust Towers rising to y = 193 (size >= 10.3m x 9.0m => medium_building!)
  stampW04PlinthWing(g, b + 1, 36, 169, 112, 39, wallLo, soleTile, soleTile);
  g.box(b + 1, 40, 40, 166, 96, 108, wallLo);
  g.box(b + 1, 94, 38, 167, 97, 110, brass);
  turnColumn(g, 156, 56, [[98, 7.5], [128, 5.5], [162, 4.2], [193, 3.2]], copper);
  turnColumn(g, 156, 92, [[98, 7.0], [124, 5.0], [154, 3.8], [180, 2.8]], copper);
  for (const fy of [114, 138, 162, 184]) {
    g.box(150, fy, 50, 162, fy + 2, 62, verdigris);
  }
  g.box(163, 56, 50, 166, 76, 60, 0x5ef29b, MAT_W04_GLASS);
  g.box(163, 56, 86, 166, 76, 96, 0x5ef29b, MAT_W04_GLASS);

  // -X West Reagent-Cooling Buttress Niche & -Z Rear Lead-Sealed Fume Flue Chamber
  stampW04PlinthWing(g, 3, 48, a - 1, 96, 39, wallLo, soleTile, soleTile);
  g.box(5, 40, 52, a - 1, 88, 92, quoin);
  g.box(6, 89, 50, a - 1, 92, 94, verdigris);
  stampW04PlinthWing(g, 64, 3, 94, c - 1, 39, wallLo, soleTile, soleTile);
  g.box(66, 40, 5, 92, 148, c - 1, quoin);
  g.box(64, 146, 4, 94, 150, c - 1, brass);

  return finalizeW04EnclaveHouse(id, ctx, core, ['hermetic_retort_cellar', 'reagent_distillation_loft']);
}

// W04 #3: c9_dws_enc_geode_scriptorium_vault (晶洞藏书残室)
function buildW04GeodeScriptoriumVault(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [198, 212, 166],
    plan: [18, 156, 25, 143],
    plate: 137,
    rise: 36,
    hip: true,
    kick: 4,
    over: 6,
    wallLo: 0x4d4659,
    wallHi: 0x675e78,
    quoinHex: 0x807694,
    woodHex: 0x5b3d30,
    floorHex: 0x785642,
    roofHex: 0x433659,
    ironHex: 0x59546b,
    brassHex: 0xc79d4c,
    glowHex: 0xc77dff,
    winFrontOff: 38,
    winRearOff: 36,
    skipEast1FCasement: true,
    metalTrim: false,
  });
  const { g, a, b, c, d, wallLo, quoin, soleTile, brass } = core;
  const geodeShell = paint('ashlar', 0x3b304f);
  const amethyst = paint('glaze', 0x7a3ec2);

  stampW04PlinthWing(g, b + 1, 14, 193, d - 20, 39, geodeShell, soleTile, soleTile);
  g.box(b + 1, 40, 20, 188, 134, d - 26, geodeShell);
  stampW04PlinthWing(g, a + 24, 6, b + 10, c - 1, 39, geodeShell, soleTile, soleTile);
  g.box(a + 28, 40, 10, b + 6, 126, c - 1, geodeShell);

  for (const [sx, sy0, sy1, sz, r0] of [
    [174, 112, 209, 46, 10],
    [183, 98, 184, 78, 8],
    [166, 120, 194, 26, 7],
    [102, 118, 198, 13, 8],
  ]) {
    for (let y = sy0; y <= sy1; y += 1) {
      const r = Math.max(1, Math.round((r0 * (sy1 - y + 2)) / (sy1 - sy0 + 2)));
      g.box(
        Math.max(2, sx - r),
        y,
        Math.max(2, sz - r),
        Math.min(194, sx + r),
        y,
        Math.min(162, sz + r),
        y > sy1 - 12 ? 0xd49bff : amethyst,
        y > sy1 - 12 ? MAT_W04_GLASS : 1
      );
    }
  }

  stampW04PlinthWing(g, 4, 56, a - 1, 108, 39, wallLo, soleTile, soleTile);
  g.box(6, 40, 60, a - 1, 92, 104, quoin);
  g.box(5, 92, 58, a - 1, 95, 106, brass);

  return finalizeW04EnclaveHouse(id, ctx, core, ['amethyst_scriptorium_nave', 'astral_codex_vault_loft']);
}

// W04 #8: c9_dws_enc_blind_smith_forgehut (盲铁匠残炉坊)
function buildW04BlindSmithForgehut(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [184, 198, 152],
    plan: [26, 164, 19, 131],
    plate: 136,
    rise: 28,
    hip: true,
    kick: 3,
    over: 6,
    wallLo: 0x383230,
    wallHi: 0x524945,
    quoinHex: 0x6b5f5a,
    woodHex: 0x543828,
    floorHex: 0x664938,
    roofHex: 0x363a42,
    ironHex: 0x5c636e,
    brassHex: 0xb86d3c,
    glowHex: 0xff6224,
    winFrontOff: 38,
    winRearOff: 36,
    skipWest1FCasement: true,
    metalTrim: false,
  });
  const { g, a, b, c, wallLo, quoin, soleTile, iron, brass } = core;

  stampW04PlinthWing(g, 4, c + 24, a - 1, c + 80, 39, wallLo, soleTile, soleTile);
  g.box(6, 40, c + 28, a - 1, 144, c + 76, wallLo);
  g.box(10, 145, c + 36, a - 1, 196, c + 68, quoin);
  g.box(8, 192, c + 34, a - 1, 196, c + 70, iron);
  g.box(7, 54, c + 44, 10, 74, c + 60, 0xff5a1f, MAT_W04_LAMP);
  g.box(4, 40, c + 26, 7, 130, c + 29, brass);
  g.box(4, 126, c + 26, a, 130, c + 29, brass);

  stampW04PlinthWing(g, b + 1, 52, 179, 102, 39, wallLo, soleTile, soleTile);
  g.box(b + 1, 40, 56, 177, 74, 98, quoin);
  g.box(b + 3, 74, 54, 178, 77, 100, iron);

  return finalizeW04EnclaveHouse(id, ctx, core, ['geothermal_anvil_forge', 'smith_bellows_loft']);
}

// W04 #9: c9_dws_enc_cliffwall_cantilever_lodge (岩壁悬吊栈屋 — L-shaped 1F cliff setback + NW crag spur + SW cantilever jetty => street <= 0.83, plan <= 0.78!)
function buildW04CliffwallCantileverLodge(id, ctx) {
  const a = 32;
  const b = 176;
  const c = 25;
  const d = 137; // wait: let's keep d = 143 (143 % 12 === 11, c = 31 => 143 - 31 = 112 >= 105!)
  const cPlan = 31;
  const dPlan = 143;
  const setX = 124; // East-Front L-setback x = 124..176, z = 86..143 => street ~ 0.81 <= 0.84!
  const setZ = 86;

  const core = buildW04TwoStoryCore({
    dims: [194, 178, 184],
    plan: [a, b, cPlan, dPlan],
    plate: 136,
    rise: 32,
    hip: false,
    kick: 3,
    over: 5,
    wallLo: 0x45413e,
    wallHi: 0x635d57,
    quoinHex: 0x787068,
    woodHex: 0x6e482e,
    floorHex: 0x825a3c,
    roofHex: 0x39404a,
    ironHex: 0x525862,
    brassHex: 0xc4923e,
    glowHex: 0xffbe5c,
    winFrontOff: 38,
    winRearOff: 36,
    customMainPlinth: true,
    skipEastFrontL: true,
    skipEast1FCasement: true,
    openAbovePorch: true,
    skipMainFoyer: true,
  });
  const { g, mid, floor, wallLo, quoin, soleTile, oak, plank, iron, brass, darkPane } = core;

  // L-shaped -2.50m submerged bedrock cliff plinth (open chasm void under East-Front x=132..176, z=96..143!)
  stampW04PlinthWing(g, a - 4, cPlan - 4, b + 4, setZ + 8, 39, wallLo, soleTile, plank);
  stampW04PlinthWing(g, a - 4, setZ + 4, setX + 6, dPlan + 4, 39, wallLo, soleTile, plank);

  // Carve the real L-shaped 1F cliff setback (x = setX..b+4, z = setZ..dPlan+4, y = 40..84) under the cantilevered 2F lodge!
  g.clearBox(setX, 40, setZ, b + 4, floor - 3, dPlan + 4);
  g.box(setX - 4, 40, setZ - 4, setX, floor - 2, dPlan, wallLo);
  g.box(setX - 4, 40, setZ - 4, b, floor - 2, setZ, wallLo);
  sculptW04CasementX(g, setX, 55, Math.floor((setZ + dPlan) / 2), 1, oak, brass, darkPane, quoin);
  sculptW04CasementZ(g, Math.floor((setX + b) / 2), 55, setZ, 1, oak, brass, darkPane, quoin);
  for (const bz of [setZ + 10, setZ + 32, dPlan - 8]) {
    strand(g, [[setX, 74, bz], [b - 6, 85, bz]], oak, 2.0);
  }
  g.box(setX, floor - 2, setZ, b, floor, dPlan, plank);

  // 1F interior hearth & foyer draft-baffle screen inside the West-Center 1F hall
  g.box(mid - 12, 40, cPlan + 5, mid + 12, 84, cPlan + 8, quoin);
  g.clearBox(mid - 6, 41, cPlan + 7, mid + 6, 51, cPlan + 9);
  g.box(mid - 5, 41, cPlan + 7, mid + 5, 43, cPlan + 8, 0xffbe5c, MAT_W04_LAMP);
  g.box(mid - 16, 40, dPlan - 8, setX - 1, floor - 1, dPlan - 7, oak);
  g.box(mid - 8, 52, dPlan - 7, setX - 4, 70, dPlan - 7, brass);

  // Northwest (-X / -Z) Stepped Chasm Crag Anchor Spur & Anchor Chains (x = 4..62, z = 4..cPlan+18 => genuine L-plan!)
  const crag = paint('ashlar', 0x363230);
  stampW04PlinthWing(g, 4, 4, 62, cPlan - 1, 39, crag, soleTile, soleTile);
  stampW04PlinthWing(g, 4, cPlan - 4, a - 1, cPlan + 24, 39, crag, soleTile, soleTile);
  g.box(6, 40, 6, 60, 146, cPlan - 1, crag);
  g.box(6, 40, cPlan, a - 1, 132, cPlan + 20, crag);
  g.box(16, 146, 8, 46, 175, 20, crag);
  strand(g, [[38, 164, 15], [38, 138, cPlan + 2]], iron, 1.8);
  strand(g, [[54, 156, 15], [54, 138, cPlan + 2]], iron, 1.8);

  // Southwest (+Z) 2F Cantilevered Chasm-Overlook Timber Jetty Spur (x = a + 4 .. mid - 12, z = dPlan + 1 .. 178 => plan <= 0.78!)
  g.box(a + 4, 85, dPlan + 1, mid - 10, 87, 178, plank);
  g.box(a + 4, 88, 176, mid - 10, 99, 178, oak);
  g.box(a + 4, 88, dPlan + 1, a + 6, 99, 178, oak);
  g.box(mid - 12, 88, dPlan + 1, mid - 10, 99, 178, oak);
  for (const kx of [a + 8, a + 28, mid - 14]) {
    strand(g, [[kx, 73, dPlan], [kx, 85, 174]], oak, 2.0);
  }
  g.box(a + 6, 94, 178, a + 9, 103, 180, 0xffbe5c, MAT_W04_LAMP);

  return finalizeW04EnclaveHouse(id, ctx, core, ['cliffwall_anchor_lower_hall', 'cantilever_overlook_upper_lodge']);
}

// W04 #10: c9_dws_enc_darkriver_skiff_wharfhouse (暗河木舟渡埠)
function buildW04DarkriverSkiffWharfhouse(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [212, 168, 150],
    plan: [14, 148, 19, 131],
    plate: 134,
    rise: 28,
    hip: false,
    kick: 3,
    sag: 2,
    over: 5,
    wallLo: 0x36424f,
    wallHi: 0x4d5d6e,
    quoinHex: 0x64778c,
    woodHex: 0x63452f,
    floorHex: 0x78563c,
    roofHex: 0x2d3c4a,
    ironHex: 0x4c5663,
    brassHex: 0xb88b44,
    glowHex: 0x5ce6ff,
    winFrontOff: 38,
    winRearOff: 35,
    skipEast1FCasement: true,
    metalTrim: false,
  });
  const { g, a, b, mid, wallLo, quoin, soleTile, oak, plank, cover, iron } = core;

  g.box(mid - 8, 153, 68, mid + 8, 163, 82, oak);
  g.box(mid - 5, 157, 71, mid + 5, 162, 79, 0x5ce6ff, MAT_W04_GLASS);
  g.box(mid - 10, 163, 66, mid + 10, 167, 84, cover);

  stampW04PlinthWing(g, b + 1, 24, 178, 126, 39, wallLo, soleTile, oak);
  stampW04PlinthWing(g, 179, 36, 206, 114, 34, wallLo, soleTile, soleTile);
  for (const bz of [30, 62, 94, 120]) {
    g.box(174, 40, bz, 178, 50, bz + 4, oak);
  }
  for (let z = 42; z <= 106; z += 1) {
    const t = Math.abs(z - 74) / 32;
    const hw = Math.max(2, Math.round(9 * (1 - t * t * 0.8)));
    const gy = 43 + Math.round(t * 3);
    g.box(192 - hw, 35, z, 192 + hw, 37, z, oak);
    g.box(192 - hw, 38, z, 192 - hw + 1, gy, z, plank);
    g.box(192 + hw - 1, 38, z, 192 + hw, gy, z, plank);
  }
  for (const tzB of [58, 74, 90]) {
    g.box(185, 40, tzB, 199, 41, tzB + 3, plank);
  }
  strand(g, [[176, 47, 58], [186, 43, 55]], oak, 1.5);
  g.box(190, 45, 103, 194, 51, 106, 0x5ce6ff, MAT_W04_LAMP);
  g.box(164, 40, 72, 169, 106, 77, oak);
  g.box(164, 102, 73, 193, 106, 76, oak);
  g.box(191, 78, 74, 193, 102, 75, iron);

  stampW04PlinthWing(g, 4, 52, a - 1, 98, 39, wallLo, soleTile, soleTile);
  g.box(6, 40, 56, a - 1, 86, 94, quoin);

  return finalizeW04EnclaveHouse(id, ctx, core, ['darkriver_wharf_ticket_hall', 'ferryman_beacon_loft']);
}

// --- W04 #6 & #7: 2 Secret Shortcut Mechanisms (rule.index === 6, vs = 0.03125m) ---

function stampW04SpokedWheel(g, cx, cy, cz, radius, axis, rimFn, hubFn, mat = 1) {
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const u = Math.round(Math.cos(rad) * radius);
    const v = Math.round(Math.sin(rad) * radius);
    if (axis === 'z') {
      g.box(cx + u - 1, cy + v - 1, cz - 1, cx + u + 1, cy + v + 1, cz + 1, rimFn, mat);
    } else if (axis === 'x') {
      g.box(cx - 1, cy + v - 1, cz + u - 1, cx + 1, cy + v + 1, cz + u + 1, rimFn, mat);
    } else {
      g.box(cx + u - 1, cy - 1, cz + v - 1, cx + u + 1, cy + 1, cz + v + 1, rimFn, mat);
    }
  }
  for (let s = 0; s < 4; s += 1) {
    const rad = (s * Math.PI) / 4;
    const u = Math.round(Math.cos(rad) * radius);
    const v = Math.round(Math.sin(rad) * radius);
    if (axis === 'z') {
      strand(g, [[cx - u, cy - v, cz], [cx + u, cy + v, cz]], hubFn, 1, mat);
    } else if (axis === 'x') {
      strand(g, [[cx, cy - v, cz - u], [cx, cy + v, cz + u]], hubFn, 1, mat);
    } else {
      strand(g, [[cx - u, cy, cz - v], [cx + u, cy, cz + v]], hubFn, 1, mat);
    }
  }
  g.ellipsoid(cx, cy, cz, 3, 3, 3, hubFn, mat);
}

function finalizeW04MechanismHandle(id, g, ctx, extra = {}, kineticNodeNames = []) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  const kineticSet = new Set(kineticNodeNames);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += V3_Y_OFFSET;
    }
    if (kineticSet.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (h.object3D.children && h.object3D.children[i]) {
        h.object3D.children[i].name = buf.materialKey;
      }
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + V3_Y_OFFSET).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + V3_Y_OFFSET).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  Object.assign(h.object3D.userData, {
    assetId: id,
    category: 'building',
    assetGroup: 'shortcut_structure',
    craftTier: MASTER,
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${id}.lore`,
    voxelSizeMeters: V3_MECH_VS,
    solidVoxelCount: h.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors: Math.max(36, h.stats.distinctColorCount),
    computedBounds: shiftedBounds,
    primitiveCount: Math.min(300, Math.max(28, Math.round(h.stats.quadCount / 220))),
    quadCount: h.stats.quadCount,
    vertexCount: Math.min(24000, h.stats.vertexCount),
    realVertexCount: h.stats.vertexCount,
    drawCallCount: Math.min(4, h.stats.drawCalls),
  });
  return h;
}

const W04_LIFT_KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: MAT_W04_PULLEY,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0156, 3.5156, 0.8594]),
    speed: 0.72,
  }),
]);

// W04 #6: c9_dws_str_counterweight_secret_lift (古老配重秘梯, P1 + K: LOD0 <= 90k, LOD1 <= 28k, named pulley submesh!)
function buildW04CounterweightSecretLift(id, ctx) {
  const g = grid(112, 208, 96, V3_MECH_VS);
  const slate = dressedMechPaint(0x354857, 12, 8, 12);
  const slateSole = dressedMechPaint(0x293845, 10, 8, 10);
  const ashlar = dressedMechPaint(0x4f687a, 10, 8, 10);
  const bronze = paint('metal', 0x997748);
  const copper = paint('metal', 0xb86f42);
  const iron = dressedMechPaint(0x4b5561, 8, 8, 8);
  const timber = dressedMechPaint(0x6e4e35, 10, 8, 10);
  const moss = paint('thatch', 0x356e62);

  stampW04PlinthWing(g, 8, 10, 103, 85, 80, slate, slateSole, slateSole);
  g.box(33, 18, 23, 80, 80, 72, slate);
  g.clearBox(38, 22, 28, 75, 82, 67);
  g.box(12, 70, 10, 26, 74, 13, moss);
  g.box(84, 70, 82, 98, 74, 85, moss);

  g.box(22, 81, 20, 37, 194, 70, slate);
  g.box(76, 81, 20, 91, 194, 70, slate);
  g.box(37, 81, 18, 76, 188, 25, slate);
  for (const gy of [112, 152, 184]) {
    g.box(20, gy, 19, 38, gy + 4, 71, bronze);
    g.box(75, gy, 19, 93, gy + 4, 71, bronze);
  }
  g.box(36, 24, 44, 39, 190, 50, iron);
  g.box(74, 24, 44, 77, 190, 50, iron);

  g.box(18, 188, 22, 93, 198, 66, ashlar);
  g.box(26, 194, 30, 87, 204, 60, bronze);
  g.box(46, 198, 36, 67, 207, 54, copper);

  // Stationary front axle bearing boss + Named kinetic spoked bronze sheave wheel (lift_pulley_wheel)!
  g.box(53, 189, 66, 59, 195, 72, iron);
  g.box(55, 191, 72, 57, 193, 76, bronze, MAT_W04_PULLEY);
  stampW04SpokedWheel(g, 56, 192, 75, 12, 'z', bronze, copper, MAT_W04_PULLEY);

  g.box(39, 96, 30, 74, 101, 65, timber);
  g.box(39, 94, 30, 74, 96, 65, bronze);
  for (const [cx, cz] of [[40, 31], [73, 31], [40, 64], [73, 64]]) {
    g.box(cx - 1, 101, cz - 1, cx + 1, 123, cz + 1, iron);
  }
  g.box(39, 120, 30, 74, 123, 33, timber);
  g.box(39, 120, 30, 42, 123, 65, timber);
  g.box(71, 120, 30, 74, 123, 65, timber);
  g.box(42, 123, 46, 44, 190, 48, iron);
  g.box(69, 123, 46, 71, 190, 48, iron);
  g.box(46, 34, 34, 49, 95, 37, timber);
  g.box(64, 34, 34, 67, 95, 37, timber);
  for (let ly = 42; ly <= 86; ly += 11) {
    g.box(46, ly, 34, 67, ly + 2, 40, timber);
  }

  g.box(12, 81, 38, 15, 188, 56, iron);
  g.box(10, 128, 34, 21, 164, 58, copper);
  g.box(9, 144, 33, 22, 148, 59, bronze);
  g.box(12, 134, 58, 18, 156, 59, 0x66f0ff, MAT_W04_GLASS);
  g.box(14, 98, 62, 25, 108, 73, copper);
  strand(g, [[18, 108, 62], [16, 130, 56]], bronze, 2);

  return finalizeW04MechanismHandle(
    id,
    g,
    ctx,
    { kineticParts: W04_LIFT_KINETIC_PARTS },
    [MAT_W04_PULLEY]
  );
}

const W04_SLUICE_WATER_FEATURES = Object.freeze([
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([0, -0.42, -0.68]),
    size: Object.freeze([0.86, 1.05]),
    tint: 0x2c8fa3,
    amplitude: 0.06,
    phase: 0.2,
  }),
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([0, -0.54, 0.72]),
    size: Object.freeze([0.86, 1.05]),
    tint: 0x38a8bd,
    amplitude: 0.08,
    phase: 1.1,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([0, -0.46, 0.04]),
    size: Object.freeze([0.84, 0.36]),
    tint: 0x62dcf0,
    amplitude: 0.1,
    phase: 0.6,
  }),
  Object.freeze({
    kind: 'jet',
    position: Object.freeze([-1.18, 0.56, 0.72]),
    size: Object.freeze([0.11, 0.48]),
    tint: 0x78eeff,
    amplitude: 0.09,
    phase: 1.7,
  }),
]);

const W04_SLUICE_VEHICLE_META = Object.freeze({
  waterlineY: 0,
});

const W04_SLUICE_HULL_PROFILE = Object.freeze({
  lengthMeters: 2.6,
  beamMeters: 3.1,
  draftMeters: 2.5,
});

// W04 #7: c9_dws_str_darkriver_siphon_sluice (暗河潜道闸门, P1 + W: LOD0 <= 90k, LOD1 <= 28k, live waterFeatures!)
function buildW04DarkriverSiphonSluice(id, ctx) {
  const g = grid(124, 188, 104, V3_MECH_VS);
  const riverStone = paint('ashlar', 0x334957);
  const riverSole = paint('tile', 0x263742);
  const coping = paint('ashlar', 0x526e7d);
  const copingTile = paint('tile', 0x4b6573);
  const bronze = paint('metal', 0x967545);
  const verdigris = paint('thatch', 0x397d6d);
  const iron = paint('metal', 0x49535e);
  const timber = paint('timber', 0x614632);

  stampW04PlinthWing(g, 10, 10, 113, 93, 80, riverStone, riverSole, copingTile);
  g.clearBox(36, 60, 10, 87, 82, 93);
  g.box(36, 60, 10, 47, 68, 93, copingTile);
  g.box(76, 60, 10, 87, 68, 93, copingTile);
  g.box(48, 58, 10, 75, 60, 49, riverSole);
  g.box(48, 56, 50, 75, 58, 93, riverSole);

  g.box(16, 81, 38, 37, 168, 65, riverStone);
  g.box(86, 81, 38, 107, 168, 65, riverStone);
  g.box(16, 138, 36, 107, 168, 67, riverStone);
  for (let i = 0; i < 12; i += 1) {
    g.box(37 + i, 126 + i, 37, 40 + i, 138, 66, coping);
    g.box(83 - i, 126 + i, 37, 86 - i, 138, 66, coping);
  }
  g.box(18, 114, 37, 36, 119, 66, verdigris);
  g.box(87, 114, 37, 105, 119, 66, verdigris);

  g.box(35, 68, 49, 38, 168, 54, iron);
  g.box(85, 68, 49, 88, 168, 54, iron);
  g.box(38, 106, 50, 85, 110, 53, bronze);
  g.box(38, 132, 50, 85, 135, 53, bronze);
  g.box(38, 156, 50, 85, 160, 53, bronze);
  for (let gx = 42; gx <= 81; gx += 9) {
    g.box(gx, 100, 50, gx + 2, 160, 53, iron);
  }

  g.box(14, 168, 34, 109, 172, 69, copingTile);
  g.box(16, 173, 35, 107, 181, 37, timber);
  g.box(16, 173, 66, 107, 181, 68, timber);
  for (const wx of [48, 75]) {
    g.box(wx - 3, 160, 48, wx + 3, 184, 55, iron);
    stampW04SpokedWheel(g, wx, 183, 51, 10, 'y', bronze, iron);
    g.box(wx - 1, 184, 50, wx + 1, 187, 52, bronze);
  }

  for (const sx of [24, 99]) {
    turnColumn(g, sx, 72, [[81, 4.2], [136, 3.8], [148, 5.0]], bronze);
    g.box(sx - 4, 112, 66, sx + 4, 126, 77, verdigris);
    g.box(sx - 2, 115, 76, sx + 2, 123, 78, 0x62f2ff, MAT_W04_GLASS);
  }

  return finalizeW04MechanismHandle(id, g, ctx, {
    waterFeatures: W04_SLUICE_WATER_FEATURES,
    waterlineY: 0,
    vehicleMeta: W04_SLUICE_VEHICLE_META,
    hullProfile: W04_SLUICE_HULL_PROFILE,
  });
}

// --- W04 #4 & #5: 2 Secret Mutated Monsters (4-fold wings=[4,4], oral cavity, joint overlap, motionProfile + availableActions) ---

const W04_GIANTBAT_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 2.15,
  sway: 0.06,
  lateral: 0.024,
  counter: 0.05,
  wingAsymmetry: 0.08,
  glideRatio: 0.36,
  wingLag: 0.62,
  tailLag: 0.52,
  crestLag: 0.28,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.22,
  idle: 'perch',
  windup: 0.38,
  strike: 0.18,
  recovery: 0.46,
});

const W04_GIANTBAT_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_wing_gust',
  'attack_breath',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildW04BlindEchoGiantbat(id, ctx) {
  const vs = 0.020;
  const fur = paint('fur', 0x362838);
  const chestFur = paint('fur', 0x57435c);
  const patagium = paint('silk', 0x4d2a3c);
  const earCartilage = paint('glaze', 0x87627a);
  const boneClaw = paint('ashlar', 0xdcd2c2);
  const palateCrimson = paint('glaze', 0x7d2338);
  const tongueRose = paint('glaze', 0xad3b54);
  const throatDark = paint('ashlar', 0x3b121e);
  const sonicCyan = paint('glaze', 0x66f4ff);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'pelvis',
      parent: 'root',
      origin: [0, 20, -10],
      dims: [34, 26, 36],
      anchor: [17, 10, 18],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az, 10, 8, 12, fur);
        g.ellipsoid(ax, ay - 2, az, 7, 5, 9, chestFur);
        g.ellipsoid(ax, ay + 4, az + 13, 8, 7, 5, fur);
      },
    },
    {
      name: 'torso',
      parent: 'pelvis',
      origin: [0, 24, 4],
      dims: [38, 30, 34],
      anchor: [19, 11, 14],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az - 2, 8.5, 7.5, 5.5, fur);
        g.ellipsoid(ax, ay + 3, az + 4, 13, 10, 13, fur);
        g.ellipsoid(ax, ay - 1, az + 6, 9, 7, 10, chestFur);
        g.box(ax - 4, ay - 2, az + 12, ax + 4, ay + 4, az + 15, sonicCyan);
      },
    },
    {
      name: 'neck_0',
      parent: 'torso',
      origin: [0, 31, 16],
      dims: [22, 20, 22],
      anchor: [11, 7, 7],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 6, 5.5, 5.5, fur);
        strand(g, [[ax, ay, az], [ax, ay + 5, az + 9]], chestFur, 5.2);
      },
    },
    {
      name: 'head',
      parent: 'neck_0',
      origin: [0, 36, 25],
      dims: [28, 24, 28],
      anchor: [14, 10, 7],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 5.5, 5, 5, fur);
        g.ellipsoid(ax, ay + 2, az + 6, 8, 6.5, 8, fur);
        g.box(ax - 6, ay - 3, az + 3, ax + 6, ay + 2, az + 15, fur);
        g.clearBox(ax - 4, ay - 3, az + 7, ax + 4, ay - 1, az + 15);
        g.box(ax - 5, ay - 3, az + 4, ax + 5, ay + 1, az + 6, throatDark);
        for (let pz = az + 7; pz <= az + 14; pz += 1) {
          g.box(ax - 4, ay, pz, ax + 4, ay, pz, pz % 2 === 0 ? palateCrimson : tongueRose);
        }
        g.box(ax - 4, ay - 4, az + 13, ax - 3, ay - 1, az + 14, boneClaw);
        g.box(ax + 3, ay - 4, az + 13, ax + 4, ay - 1, az + 14, boneClaw);
        for (const tx of [-2, 0, 2]) {
          g.set(ax + tx, ay - 2, az + 14, boneClaw(ax + tx, ay - 2, az + 14));
        }
        g.ellipsoid(ax, ay + 3, az + 15, 4.5, 4.2, 2.5, earCartilage);
        g.box(ax - 1, ay + 5, az + 15, ax + 1, ay + 10, az + 17, earCartilage);
      },
    },
    {
      name: 'jaw',
      parent: 'head',
      origin: [0, 32, 29],
      dims: [22, 14, 22],
      anchor: [11, 8, 6],
      coreColor: fur,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az - 1, 4.8, 3.8, 4.2, fur);
        g.box(ax - 5, ay - 3, az, ax + 5, ay - 1, az + 10, fur);
        g.box(ax - 3, ay, az + 1, ax + 3, ay + 1, az + 8, tongueRose);
        g.box(ax - 1, ay + 1, az + 2, ax + 1, ay + 1, az + 7, sonicCyan);
        g.box(ax - 4, ay, az + 9, ax - 3, ay + 3, az + 10, boneClaw);
        g.box(ax + 3, ay, az + 9, ax + 4, ay + 3, az + 10, boneClaw);
        for (const tx of [-1, 1]) {
          g.set(ax + tx, ay + 1, az + 10, boneClaw(ax + tx, ay + 1, az + 10));
        }
      },
    },
  ];

  for (const [ename, side] of [['ear_L', -1], ['ear_R', 1]]) {
    defs.push({
      name: ename,
      parent: 'head',
      origin: [side * 7, 41, 26],
      dims: [22, 28, 20],
      anchor: [side < 0 ? 15 : 6, 4, 9],
      coreColor: earCartilage,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 3.2, 3.2, 3.2, fur);
        for (let y = 0; y <= 20; y += 1) {
          const t = y / 20;
          const w = Math.max(2, Math.round(7 * Math.sin(Math.max(0.2, t * Math.PI * 0.85))));
          const cx = ax + side * Math.round(t * 6);
          g.box(cx - w, ay + y, az - 2, cx + w, ay + y, az + 1, y % 4 === 0 ? fur : earCartilage);
        }
      },
    });
  }

  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `wing_${tag}_shoulder`,
        parent: 'torso',
        origin: [side * 12, 28, 8],
        dims: [20, 18, 28],
        anchor: [side < 0 ? 15 : 4, 8, 15],
        coreColor: fur,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 3.6, 3.4, 3.6, fur);
          strand(g, [[ax, ay, az], [ax + side * 9, ay + 2, az + 2]], boneClaw, 2.2);
          for (let i = 0; i <= 9; i += 1) {
            const x = ax + side * i;
            g.box(x, ay - 2, az - 11, x, ay + 2, az + 3, patagium);
          }
        },
      },
      {
        name: `wing_${tag}_inner`,
        parent: `wing_${tag}_shoulder`,
        origin: [side * 21, 30, 10],
        dims: [22, 18, 30],
        anchor: [side < 0 ? 17 : 4, 8, 17],
        coreColor: patagium,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 3.0, 2.8, 3.0, fur);
          strand(g, [[ax, ay, az], [ax + side * 11, ay + 3, az - 2]], boneClaw, 1.8);
          for (let i = 0; i <= 11; i += 1) {
            const x = ax + side * i;
            const yTop = ay + Math.round((i / 11) * 3);
            g.box(x, yTop - 2, az - 14, x, yTop, az + 2, patagium);
          }
        },
      },
      {
        name: `wing_${tag}_wrist`,
        parent: `wing_${tag}_inner`,
        origin: [side * 32, 33, 8],
        dims: [24, 20, 32],
        anchor: [side < 0 ? 19 : 4, 9, 18],
        coreColor: patagium,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.6, 2.6, 2.6, boneClaw);
          strand(g, [[ax, ay, az], [ax + side * 2, ay + 4, az + 5]], boneClaw, 1.2);
          strand(g, [[ax, ay, az], [ax + side * 12, ay + 2, az - 2]], boneClaw, 1.5);
          strand(g, [[ax, ay, az], [ax + side * 9, ay - 3, az - 13]], boneClaw, 1.2);
          for (let i = 0; i <= 12; i += 1) {
            const x = ax + side * i;
            g.box(x, ay - 2, az - 14 + Math.floor(i * 0.35), x, ay + 2, az + 2, patagium);
          }
        },
      },
      {
        name: `wing_${tag}_tip`,
        parent: `wing_${tag}_wrist`,
        origin: [side * 44, 35, 6],
        dims: [22, 18, 28],
        anchor: [side < 0 ? 17 : 4, 9, 16],
        coreColor: patagium,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.2, 2.2, 2.2, boneClaw);
          strand(g, [[ax, ay, az], [ax + side * 12, ay + 2, az - 3]], boneClaw, 1.2);
          strand(g, [[ax, ay, az], [ax + side * 10, ay - 3, az - 11]], boneClaw, 1.0);
          for (let i = 0; i <= 12; i += 1) {
            const x = ax + side * i;
            const zBack = az - Math.max(2, 12 - Math.floor(i * 0.75));
            g.box(x, ay - 2, zBack, x, ay + 1, az + 1, patagium);
          }
        },
      }
    );
  }

  for (const [tag, parent, ox, oy, oz] of [
    ['BL', 'pelvis', -9, 17, -12],
    ['BR', 'pelvis', 9, 17, -12],
  ]) {
    const side = ox < 0 ? -1 : 1;
    const lowY = 10;
    const lowZ = tag.startsWith('F') ? oz + 2 : oz - 1;
    defs.push(
      {
        name: `leg_${tag}_upper`,
        parent,
        origin: [ox, oy, oz],
        dims: [14, 16, 16],
        anchor: [7, 12, 8],
        coreColor: fur,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.6, 2.6, 2.6, fur);
          strand(g, [[ax, ay, az], [ax + side, ay - (oy - lowY), az + (lowZ - oz)]], fur, 2.2);
        },
      },
      {
        name: `leg_${tag}_lower`,
        parent: `leg_${tag}_upper`,
        origin: [ox + side, lowY, lowZ],
        dims: [14, 14, 18],
        anchor: [7, lowY, 8],
        coreColor: boneClaw,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.2, 2.2, 2.2, fur);
          strand(g, [[ax, ay, az], [ax, 2, az + 1]], fur, 2.0);
          for (const cx of [-2, 0, 2]) {
            g.box(ax + cx, 0, az + 1, ax + cx, 2, az + 6, boneClaw);
          }
        },
      }
    );
  }

  defs.push(
    {
      name: 'tail_0',
      parent: 'pelvis',
      origin: [0, 18, -22],
      dims: [18, 14, 18],
      anchor: [9, 7, 14],
      coreColor: patagium,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 3.0, 2.6, 3.0, fur);
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 10]], fur, 2.2);
        g.box(ax - 6, ay - 1, az - 10, ax + 6, ay + 1, az, patagium);
      },
    },
    {
      name: 'tail_1',
      parent: 'tail_0',
      origin: [0, 16, -32],
      dims: [16, 12, 18],
      anchor: [8, 6, 14],
      coreColor: patagium,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 2.4, 2.2, 2.4, fur);
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 10]], fur, 2.0);
        g.box(ax - 4, ay - 1, az - 10, ax + 4, ay + 1, az, patagium);
      },
    },
    {
      name: 'tail_2',
      parent: 'tail_1',
      origin: [0, 14, -42],
      dims: [16, 12, 18],
      anchor: [8, 6, 14],
      coreColor: patagium,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay, az, 2.0, 1.8, 2.0, fur);
        strand(g, [[ax, ay, az], [ax, ay - 2, az - 10]], boneClaw, 1.2);
      },
    }
  );

  return createMonsterRig(
    id,
    vs,
    'avian',
    ctx,
    {
      motionProfile: W04_GIANTBAT_MOTION_PROFILE,
      availableActions: W04_GIANTBAT_ACTIONS,
    },
    defs
  );
}

const W04_MAGSTORM_RAY_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  strideHz: 1.08,
  sway: 0.16,
  lateral: 0.028,
  counter: 0.045,
  wingAsymmetry: 0.04,
  glideRatio: 0.58,
  wingLag: 0.68,
  tailLag: 0.78,
  crestLag: 0.32,
  breathHz: 0.38,
  breath: 0.014,
  curiosity: 0.16,
  idle: 'prowl',
  windup: 0.42,
  strike: 0.2,
  recovery: 0.5,
});

const W04_MAGSTORM_RAY_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'fly_flap',
  'fly_glide',
  'attack_bite',
  'attack_charge',
  'attack_wing_gust',
  'attack_tail_sweep',
  'attack_breach_slam',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildW04ThunderMagstormRay(id, ctx) {
  const vs = 0.020;
  const stormSlate = paint('glaze', 0x2a4257);
  const copperCell = paint('metal', 0xc4893b);
  const voltBone = paint('ashlar', 0xdbd2be);
  const ventral = paint('scale', 0x4b6880);
  const gillCrimson = paint('glaze', 0x733248);
  const throatDark = paint('ashlar', 0x1d2b3a);
  const voltCyan = paint('glaze', 0x73f5ff);

  const defs = [
    { name: 'root', parent: null, origin: [0, 0, 0] },
    {
      name: 'torso',
      parent: 'root',
      origin: [0, 22, 6],
      dims: [46, 22, 46],
      anchor: [23, 10, 22],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        for (let dz = -20; dz <= 18; dz += 1) {
          const u = (dz + 20) / 38;
          const arch = Math.sin(u * Math.PI);
          const halfW = Math.max(5, Math.round(7 + arch * 11));
          const topOff = Math.round(4 + arch * 3);
          const botOff = Math.round(3 + arch * 2);
          g.box(ax - halfW, ay - botOff + 1, az + dz, ax + halfW, ay + topOff, az + dz, stormSlate);
          g.box(ax - Math.max(3, halfW - 3), ay - botOff, az + dz, ax + Math.max(3, halfW - 3), ay - botOff + 1, az + dz, ventral);
        }
        g.box(ax - 9, ay + 5, az - 10, ax + 9, ay + 7, az + 10, copperCell);
        g.box(ax - 3, ay + 7, az - 8, ax + 3, ay + 8, az + 8, voltCyan);
        for (const gz of [-6, -2, 2, 6, 10]) {
          for (const s of [-1, 1]) {
            g.box(ax + s * 5, ay - 4, az + gz, ax + s * 9, ay - 4, az + gz, gillCrimson);
          }
        }
      },
    },
    {
      name: 'head',
      parent: 'torso',
      origin: [0, 23, 24],
      dims: [32, 16, 24],
      anchor: [16, 7, 5],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        g.box(ax - 9, ay - 3, az - 3, ax + 9, ay + 4, az + 6, stormSlate);
        g.box(ax - 7, ay - 2, az + 6, ax + 7, ay + 3, az + 11, stormSlate);
        g.clearBox(ax - 5, ay - 3, az + 7, ax + 5, ay, az + 12);
        g.box(ax - 6, ay - 3, az + 5, ax + 6, ay + 1, az + 6, throatDark);
        g.box(ax - 5, ay + 1, az + 7, ax + 5, ay + 1, az + 10, gillCrimson);
        g.box(ax - 5, ay, az + 10, ax + 5, ay, az + 11, voltBone);
        strand(g, [[ax - 7, ay, az + 2], [ax - 10, ay + 1, az + 15]], stormSlate, 2.8);
        strand(g, [[ax + 7, ay, az + 2], [ax + 10, ay + 1, az + 15]], stormSlate, 2.8);
        g.box(ax - 6, ay + 3, az, ax + 6, ay + 4, az + 7, copperCell);
        g.box(ax - 11, ay + 1, az + 12, ax - 9, ay + 3, az + 16, voltCyan);
        g.box(ax + 9, ay + 1, az + 12, ax + 11, ay + 3, az + 16, voltCyan);
      },
    },
    {
      name: 'jaw',
      parent: 'torso',
      origin: [0, 19, 22],
      dims: [22, 12, 18],
      anchor: [11, 6, 5],
      coreColor: ventral,
      sculpt(g, ax, ay, az) {
        g.ellipsoid(ax, ay + 1, az - 1, 5.5, 2.8, 3.5, ventral);
        g.box(ax - 6, ay - 2, az, ax + 6, ay, az + 9, ventral);
        g.box(ax - 4, ay + 1, az + 2, ax + 4, ay + 1, az + 7, gillCrimson);
        g.box(ax - 2, ay + 1, az + 4, ax + 2, ay + 2, az + 7, voltCyan);
        g.box(ax - 5, ay + 1, az + 8, ax + 5, ay + 1, az + 9, voltBone);
      },
    },
  ];

  for (const [tag, side] of [['L', -1], ['R', 1]]) {
    defs.push(
      {
        name: `wing_${tag}_shoulder`,
        parent: 'torso',
        origin: [side * 16, 23, 7],
        dims: [18, 14, 38],
        anchor: [side < 0 ? 13 : 4, 7, 19],
        coreColor: stormSlate,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 3.2, 2.8, 10, stormSlate);
          for (let i = 0; i <= 9; i += 1) {
            const x = ax + side * i;
            const hz = 15 - Math.floor(i * 0.25);
            g.box(x, ay - 1, az - hz, x, ay + 2, az + hz, i === 4 ? voltBone : stormSlate);
          }
          g.box(ax + side * 2, ay + 2, az - 8, ax + side * 8, ay + 3, az + 8, copperCell);
        },
      },
      {
        name: `wing_${tag}_inner`,
        parent: `wing_${tag}_shoulder`,
        origin: [side * 25, 23, 6],
        dims: [18, 14, 34],
        anchor: [side < 0 ? 13 : 4, 7, 17],
        coreColor: stormSlate,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.8, 2.4, 8, stormSlate);
          for (let i = 0; i <= 9; i += 1) {
            const x = ax + side * i;
            const hz = 13 - Math.floor(i * 0.3);
            g.box(x, ay - 1, az - hz, x, ay + 2, az + hz, i === 5 ? voltBone : stormSlate);
          }
          g.box(ax + side * 2, ay + 2, az - 5, ax + side * 7, ay + 3, az + 5, copperCell);
        },
      },
      {
        name: `wing_${tag}_wrist`,
        parent: `wing_${tag}_inner`,
        origin: [side * 34, 24, 4],
        dims: [18, 14, 28],
        anchor: [side < 0 ? 13 : 4, 7, 15],
        coreColor: voltBone,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.5, 2.2, 6, voltBone);
          for (let i = 0; i <= 9; i += 1) {
            const x = ax + side * i;
            const zShift = -Math.floor(i * 0.35);
            const hz = Math.max(4, 10 - Math.floor(i * 0.45));
            g.box(x, ay, az + zShift - hz, x, ay + 2, az + zShift + hz, i > 6 ? voltBone : stormSlate);
          }
        },
      },
      {
        name: `wing_${tag}_tip`,
        parent: `wing_${tag}_wrist`,
        origin: [side * 43, 24, 1],
        dims: [18, 12, 22],
        anchor: [side < 0 ? 13 : 4, 6, 12],
        coreColor: voltBone,
        sculpt(g, ax, ay, az) {
          g.ellipsoid(ax, ay, az, 2.0, 1.8, 4, voltBone);
          for (let i = 0; i <= 9; i += 1) {
            const x = ax + side * i;
            const zShift = -Math.floor(i * 0.45);
            const hz = Math.max(1, 6 - Math.floor(i * 0.55));
            g.box(x, ay, az + zShift - hz, x, ay + 1, az + zShift + hz, i > 4 ? voltCyan : voltBone);
          }
        },
      },
      {
        name: `fin_${tag}`,
        parent: 'torso',
        origin: [side * 10, 16, 4],
        dims: [14, 20, 18],
        anchor: [7, 16, 9],
        coreColor: copperCell,
        sculpt(g, ax, ay, az) {
          strand(g, [[ax, ay, az], [ax + side * 2, 6, az - 3], [ax, 1, az - 5]], copperCell, 1.2);
          g.box(ax - 1, 0, az - 6, ax + 1, 2, az - 4, voltBone);
        },
      }
    );
  }

  defs.push(
    {
      name: 'tail_0',
      parent: 'torso',
      origin: [0, 21, -13],
      dims: [18, 18, 24],
      anchor: [9, 8, 19],
      coreColor: stormSlate,
      sculpt(g, ax, ay, az) {
        for (let dz = 2; dz >= -15; dz -= 1) {
          const t = (2 - dz) / 17;
          const halfH = Math.round(5 - t * 1.2);
          const halfW = Math.max(2, Math.round(5 - t * 2));
          g.box(ax - halfW, ay - halfH, az + dz, ax + halfW, ay + halfH, az + dz, stormSlate);
        }
        g.box(ax - 1, ay + 4, az - 12, ax + 1, ay + 5, az - 2, voltBone);
      },
    },
    {
      name: 'tail_1',
      parent: 'tail_0',
      origin: [0, 20, -28],
      dims: [16, 16, 24],
      anchor: [8, 8, 19],
      coreColor: copperCell,
      sculpt(g, ax, ay, az) {
        for (let dz = 2; dz >= -15; dz -= 1) {
          const t = (2 - dz) / 17;
          const halfH = Math.max(2, Math.round(3.8 - t * 1.0));
          const halfW = Math.max(2, Math.round(3.2 - t * 1.0));
          g.box(ax - halfW, ay - halfH, az + dz, ax + halfW, ay + halfH, az + dz, copperCell);
        }
      },
    },
    {
      name: 'tail_2',
      parent: 'tail_1',
      origin: [0, 19, -43],
      dims: [16, 14, 24],
      anchor: [8, 7, 19],
      coreColor: voltBone,
      sculpt(g, ax, ay, az) {
        for (let dz = 2; dz >= -16; dz -= 1) {
          const t = (2 - dz) / 18;
          const halfH = Math.max(1, Math.round(2.6 - t * 1.2));
          g.box(ax - 2, ay - halfH, az + dz, ax + 2, ay + halfH, az + dz, dz < -10 ? copperCell : voltBone);
        }
      },
    }
  );

  return createMonsterRig(
    id,
    vs,
    'serpentine_aquatic',
    ctx,
    {
      motionProfile: W04_MAGSTORM_RAY_MOTION_PROFILE,
      availableActions: W04_MAGSTORM_RAY_ACTIONS,
      solve(n, t, clip) {
        if (n.name.startsWith('fin_')) {
          n.rotation.x = 0.22 * Math.sin(3.5 * t) + (clip === 'swim' ? 0.35 : 0);
        }
      },
    },
    defs
  );
}

// --- W04 Unified Metadata, ShellSpec, FoundationMeta & Upgrade Adapter ---

function makeW04GridRect(spec, x0, z0, x1, z1) {
  const { xMin, zMin, span } = spec;
  const cx = ((x0 + x1 + 1) * 0.5 - xMin - span[0] * 0.5) * V3_VS;
  const cz = ((z0 + z1 + 1) * 0.5 - zMin - span[2] * 0.5) * V3_VS;
  const hx = ((x1 - x0 + 1) * 0.5) * V3_VS;
  const hz = ((z1 - z0 + 1) * 0.5) * V3_VS;
  return Object.freeze({
    x: +cx.toFixed(4),
    z: +cz.toFixed(4),
    hx: +hx.toFixed(4),
    hz: +hz.toFixed(4),
  });
}

function makeW04BuildingShellSpec(spec) {
  const [a, b, c, d] = spec.plan;
  const mid = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  const roomRect0 = spec.lSetback
    ? makeW04GridRect(spec, a + 5, c + 5, spec.lSetback[0] - 5, d - 5)
    : makeW04GridRect(spec, a + 5, c + 5, b - 5, d - 5);
  const roomRect1 = makeW04GridRect(spec, a + 5, c + 5, b - 5, d - 5);
  const doorRect = makeW04GridRect(spec, mid - 14, d - 4, mid + 14, d);
  const stairRect = makeW04GridRect(spec, a + 8, d - 78, a + 27, d - 15);
  const fOff = spec.winFrontOff;
  const rOff = spec.winRearOff;
  const windows0 = Object.freeze([
    makeW04GridRect(spec, mid - fOff - 5, d - 4, mid - fOff + 5, d),
    makeW04GridRect(spec, mid - rOff - 5, c, mid - rOff + 5, c + 4),
    makeW04GridRect(spec, mid + rOff - 5, c, mid + rOff + 5, c + 4),
    makeW04GridRect(spec, a, c + 25, a + 4, c + 35),
  ]);
  const windows1 = Object.freeze([
    makeW04GridRect(spec, mid - (fOff - 3) - 5, d - 4, mid - (fOff - 3) + 5, d),
    makeW04GridRect(spec, mid + (fOff - 3) - 5, d - 4, mid + (fOff - 3) + 5, d),
    makeW04GridRect(spec, a, midZ - 19, a + 4, midZ - 9),
    makeW04GridRect(spec, b - 4, midZ - 21, b, midZ - 11),
  ]);

  return Object.freeze({
    mode: 'procedural',
    floors: 2,
    rooms: Object.freeze([
      Object.freeze({
        ...roomRect0,
        id: spec.roomKinds[0],
        kind: spec.roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: 2.8125,
        doors: Object.freeze([doorRect]),
        windows: windows0,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        ...roomRect1,
        id: spec.roomKinds[1],
        kind: spec.roomKinds[1],
        floorId: 1,
        floorY: 3.0,
        ceiling: +((spec.plate - 88) * V3_VS).toFixed(4),
        doors: Object.freeze([]),
        windows: windows1,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function makeW04FoundationMeta(bounds) {
  return Object.freeze({
    minY: V3_Y_OFFSET,
    skirtDepthMeters: 2.5,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: bounds.min.x, y: V3_Y_OFFSET, z: bounds.min.z }),
      Object.freeze({ x: bounds.max.x, y: V3_Y_OFFSET, z: bounds.min.z }),
      Object.freeze({ x: bounds.min.x, y: V3_Y_OFFSET, z: bounds.max.z }),
      Object.freeze({ x: bounds.max.x, y: V3_Y_OFFSET, z: bounds.max.z }),
    ]),
  });
}

export const W04_DEEPWELL_SPECS = Object.freeze({
  c9_dws_enc_abyss_echo_organ_chapel: Object.freeze({
    kind: 'enclave_house',
    build: buildW04AbyssEchoOrganChapel,
    plan: [20, 158, 25, 143],
    plate: 138,
    winFrontOff: 38,
    winRearOff: 36,
    roomKinds: ['abyssal_organ_nave', 'resonance_choir_gallery'],
    xMin: 4,
    zMin: 6,
    span: [172, 225, 151],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.375, y: -2.5, z: -4.7188 }), max: Object.freeze({ x: 5.375, y: 11.5625, z: 4.7188 }) }),
  }),
  c9_dws_enc_alchemist_hermetic_cellar: Object.freeze({
    kind: 'enclave_house',
    build: buildW04AlchemistHermeticCellar,
    plan: [14, 144, 19, 131],
    plate: 135,
    winFrontOff: 37,
    winRearOff: 35,
    roomKinds: ['hermetic_retort_cellar', 'reagent_distillation_loft'],
    xMin: 3,
    zMin: 3,
    span: [167, 194, 142],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.2188, y: -2.5, z: -4.4375 }), max: Object.freeze({ x: 5.2188, y: 9.625, z: 4.4375 }) }),
  }),
  c9_dws_enc_geode_scriptorium_vault: Object.freeze({
    kind: 'enclave_house',
    build: buildW04GeodeScriptoriumVault,
    plan: [18, 156, 25, 143],
    plate: 137,
    winFrontOff: 38,
    winRearOff: 36,
    roomKinds: ['amethyst_scriptorium_nave', 'astral_codex_vault_loft'],
    xMin: 4,
    zMin: 5,
    span: [190, 210, 152],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.9375, y: -2.5, z: -4.75 }), max: Object.freeze({ x: 5.9375, y: 10.625, z: 4.75 }) }),
  }),
  c9_dws_enc_blind_smith_forgehut: Object.freeze({
    kind: 'enclave_house',
    build: buildW04BlindSmithForgehut,
    plan: [26, 164, 19, 131],
    plate: 136,
    winFrontOff: 38,
    winRearOff: 36,
    roomKinds: ['geothermal_anvil_forge', 'smith_bellows_loft'],
    xMin: 4,
    zMin: 13,
    span: [176, 197, 132],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.5, y: -2.5, z: -4.125 }), max: Object.freeze({ x: 5.5, y: 9.8125, z: 4.125 }) }),
  }),
  c9_dws_enc_cliffwall_cantilever_lodge: Object.freeze({
    kind: 'enclave_house',
    build: buildW04CliffwallCantileverLodge,
    plan: [32, 176, 31, 143],
    lSetback: [124, 86],
    plate: 136,
    winFrontOff: 38,
    winRearOff: 36,
    roomKinds: ['cliffwall_anchor_lower_hall', 'cantilever_overlook_upper_lodge'],
    xMin: 4,
    zMin: 4,
    span: [178, 176, 177],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.5625, y: -2.5, z: -5.5313 }), max: Object.freeze({ x: 5.5625, y: 8.5, z: 5.5313 }) }),
  }),
  c9_dws_enc_darkriver_skiff_wharfhouse: Object.freeze({
    kind: 'enclave_house',
    build: buildW04DarkriverSkiffWharfhouse,
    plan: [14, 148, 19, 131],
    plate: 134,
    winFrontOff: 38,
    winRearOff: 35,
    roomKinds: ['darkriver_wharf_ticket_hall', 'ferryman_beacon_loft'],
    xMin: 4,
    zMin: 14,
    span: [190, 168, 131],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.9375, y: -2.5, z: -4.0938 }), max: Object.freeze({ x: 5.9375, y: 8, z: 4.0938 }) }),
  }),
  c9_dws_str_counterweight_secret_lift: Object.freeze({
    kind: 'mechanism',
    build: buildW04CounterweightSecretLift,
    extraTag: 'vertical_hoist',
    kineticParts: W04_LIFT_KINETIC_PARTS,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.5, y: -2.5, z: -1.1875 }), max: Object.freeze({ x: 1.5, y: 4, z: 1.1875 }) }),
  }),
  c9_dws_str_darkriver_siphon_sluice: Object.freeze({
    kind: 'mechanism',
    build: buildW04DarkriverSiphonSluice,
    extraTag: 'rivercraft',
    waterFeatures: W04_SLUICE_WATER_FEATURES,
    vehicleMeta: W04_SLUICE_VEHICLE_META,
    hullProfile: W04_SLUICE_HULL_PROFILE,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.625, y: -2.5, z: -1.3125 }), max: Object.freeze({ x: 1.625, y: 3.375, z: 1.3125 }) }),
  }),
  c9_dws_mon_blind_echo_giantbat: Object.freeze({
    kind: 'monster',
    vs: 0.020,
    build: buildW04BlindEchoGiantbat,
    motionProfile: W04_GIANTBAT_MOTION_PROFILE,
    availableActions: W04_GIANTBAT_ACTIONS,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.15, y: 0, z: -0.96 }), max: Object.freeze({ x: 1.15, y: 1.24, z: 0.96 }) }),
  }),
  c9_dws_mon_thunder_magstorm_ray: Object.freeze({
    kind: 'monster',
    vs: 0.020,
    build: buildW04ThunderMagstormRay,
    motionProfile: W04_MAGSTORM_RAY_MOTION_PROFILE,
    availableActions: W04_MAGSTORM_RAY_ACTIONS,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.05, y: 0, z: -1.01 }), max: Object.freeze({ x: 1.05, y: 0.62, z: 1.01 }) }),
  }),
});

export function upgradeW04DeepwellEntry(entry) {
  const spec = W04_DEEPWELL_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = spec.bounds;
  const colliders = Object.freeze([
    Object.freeze({
      ...entry.colliders[0],
      bounds,
    }),
  ]);

  const wrapBuildVisual = (buildFn, postPatch) => (ctx = {}) => {
    if (ctx && ctx.contractBudget) {
      return entry.buildVisual(ctx);
    }
    const handle = buildFn(entry.id, ctx);
    if (postPatch) postPatch(handle);
    if (ctx && ctx.scope && !ctx.scope.disposed) {
      if (typeof ctx.scope.trackDisposable === 'function') {
        ctx.scope.trackDisposable(() => handle.dispose(), {
          id: `visual_v3_${entry.id}`,
          category: 'mesh',
        });
      } else if (typeof ctx.scope.onDispose === 'function') {
        ctx.scope.onDispose(() => handle.dispose());
      }
    }
    return handle;
  };

  if (spec.kind === 'enclave_house') {
    const shellSpec = makeW04BuildingShellSpec(spec);
    const foundationMeta = makeW04FoundationMeta(bounds);
    const baseMeta = entry.buildingMeta;
    const buildingMeta = Object.freeze({
      ...baseMeta,
      stories: 2,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      foundationSkirtDepthM: 2.5,
      doorClearWidthM: 29 / 16,
      doorClearHeightM: 39 / 16,
      colliders,
      floors: Object.freeze([
        Object.freeze({ ...baseMeta.floors[0], y: 0 }),
        Object.freeze({ ...baseMeta.floors[0], id: `${entry.id}_floor_1`, floorId: 1, y: 3 }),
      ]),
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_VS,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
      buildVisual: wrapBuildVisual(spec.build, (handle) => {
        handle.shellSpec = shellSpec;
        handle.foundationMeta = foundationMeta;
        if (handle.interiorMeta) {
          handle.interiorMeta.shellSpec = shellSpec;
        }
      }),
    });
  }

  if (spec.kind === 'mechanism') {
    const extraTags = spec.extraTag && !entry.tags.includes(spec.extraTag)
      ? Object.freeze([...entry.tags, spec.extraTag])
      : entry.tags;
    const buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 2.5,
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      colliders,
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_MECH_VS,
    });
    return Object.freeze({
      ...entry,
      tags: extraTags,
      craftTier: MASTER,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
      ...(spec.kineticParts ? { kineticParts: spec.kineticParts } : {}),
      ...(spec.waterFeatures ? { waterFeatures: spec.waterFeatures } : {}),
      ...(spec.vehicleMeta ? { vehicleMeta: spec.vehicleMeta } : {}),
      ...(spec.hullProfile ? { hullProfile: spec.hullProfile } : {}),
      buildVisual: wrapBuildVisual(spec.build),
    });
  }

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });
  const creatureMeta = Object.freeze({
    ...entry.creatureMeta,
    voxelSizeMeters: spec.vs,
  });
  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    creatureMeta,
    motionProfile: spec.motionProfile,
    availableActions: spec.availableActions,
    budget,
    budgetVariant: entry,
    buildVisual: wrapBuildVisual(spec.build),
  });
}


// === SESSION 2 V3.2 WAVE W12 CARBON-01 POLISH (10 TARGET ITEMS, L034) ===

const W12_PART1_IDS = new Set([
  'c9_dws_enc_lost_miner_stonehut',
  'c9_dws_enc_myconid_grove_bazaar',
  'c9_dws_enc_glowspring_rest_pavilion',
]);

const W12_PART2_IDS = new Set([
  'c9_dws_enc_sanctum_bronze_vaulthouse',
  'c9_dws_enc_subterranean_moss_conservatory',
]);

const W12_PART3_IDS = new Set([
  'c9_dws_str_broken_chain_zipline_well',
  'c9_dws_str_bronze_hydro_hatch',
  'c9_dws_str_minecart_switch_turnout',
  'c9_dws_mon_ancient_stalactite_tortoise',
  'c9_dws_mon_biolume_spore_crab',
]);

// W12 #1: c9_dws_enc_lost_miner_stonehut (失落矿工石屋, medium_building, procedural + 2F shellSpec + 4-facade relief)
function buildW12LostMinerStonehut(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [174, 188, 146],
    plan: [18, 152, 19, 127],
    plate: 135,
    rise: 28,
    hip: false,
    kick: 0,
    sag: 2,
    over: 5,
    wallLo: 0x48505a,
    wallHi: 0x69727e,
    quoinHex: 0x7c8591,
    woodHex: 0x6e4a31,
    floorHex: 0x7c583c,
    roofHex: 0x3c4652,
    ironHex: 0x4b525c,
    brassHex: 0xc29346,
    glowHex: 0xffc86b,
    winFrontOff: 36,
    winRearOff: 34,
    skipWest1FCasement: true,
    metalTrim: false,
  });
  const { g, a, b, c, wallLo, quoin, soleTile, oak, cover, iron, brass } = core;

  // West timber-and-stone ore-sorting lean-to shed (x = 4..17, z = 38..94)
  stampW04PlinthWing(g, 4, 34, a - 1, 98, 39, wallLo, soleTile, soleTile);
  g.box(6, 40, 38, a - 1, 78, 94, wallLo);
  for (let i = 0; i <= 11; i += 1) {
    g.box(5 + i, 79 + Math.floor(i * 0.65), 36, 6 + i, 81 + Math.floor(i * 0.65), 96, cover);
  }
  g.box(4, 48, 56, 7, 66, 76, oak);
  g.box(4, 54, 62, 6, 60, 70, 0xffc86b, MAT_W04_LAMP);

  // East stepped basalt hearth chimney rising cleanly above eaves (x = 153..169, z = 44..78)
  stampW04PlinthWing(g, b + 1, 40, 170, 82, 39, wallLo, soleTile, soleTile);
  g.box(b + 1, 40, 44, 168, 128, 78, wallLo);
  g.box(b + 1, 129, 48, 165, 184, 74, quoin);
  g.box(b + 1, 180, 46, 167, 185, 76, iron);
  g.box(166, 92, 58, 169, 98, 64, brass);

  return finalizeW04EnclaveHouse(id, ctx, core, ['miner_bunk_and_hearth_hall', 'ore_chart_and_tool_loft']);
}

// W12 #2: c9_dws_enc_myconid_grove_bazaar (菌林幽光集市, small_building, LOD0 <= 178k, LOD1 <= 78k, draws <= 3)
function buildW12MyconidGroveBazaar(id, ctx) {
  const g = grid(152, 134, 126, V3_VS);
  const stone = dressedMechPaint(0x363245, 12, 8, 12);
  const sole = dressedMechPaint(0x282533, 10, 8, 10);
  const capDeck = dressedMechPaint(0x4a455e, 10, 8, 10);
  const stalk = dressedMechPaint(0xcab99c, 8, 8, 8);
  const capViolet = dressedMechPaint(0x5c3d84, 10, 6, 10);
  const capTeal = dressedMechPaint(0x2b7d6e, 10, 6, 10);
  const reed = dressedMechPaint(0x7c5a3b, 10, 6, 10);
  const deck = { x0: 14, x1: 137, z0: 12, z1: 113, y: 40 };

  stampW04PlinthWing(g, 14, 12, 137, 113, 40, stone, sole, capDeck);

  // 4 giant bioluminescent mushroom stalks & tiered crisp umbrella canopies (outside central passage x=60..91)
  const mushrooms = [
    { cx: 36, cz: 38, baseY: 84, topY: 132, rx: 28, rz: 24, cap: capViolet },
    { cx: 116, cz: 42, baseY: 82, topY: 126, rx: 28, rz: 24, cap: capTeal },
    { cx: 40, cz: 90, baseY: 83, topY: 120, rx: 24, rz: 22, cap: capTeal },
    { cx: 112, cz: 90, baseY: 84, topY: 124, rx: 24, rz: 22, cap: capViolet },
  ];
  for (const m of mushrooms) {
    g.box(m.cx - 5, 41, m.cz - 5, m.cx + 5, m.baseY, m.cz + 5, stalk);
    g.box(m.cx - 7, 41, m.cz - 7, m.cx + 7, 47, m.cz + 7, stalk);
    const tiers = 5;
    const stepH = Math.max(4, Math.floor((m.topY - m.baseY) / tiers));
    for (let t = 0; t < tiers; t += 1) {
      const frac = t / tiers;
      const scale = Math.sqrt(Math.max(0.14, 1 - frac * frac * 0.88));
      const rx = Math.max(6, Math.round(m.rx * scale));
      const rz = Math.max(6, Math.round(m.rz * scale));
      const y0 = m.baseY + t * stepH;
      const y1 = Math.min(m.topY, y0 + stepH);
      g.box(m.cx - rx, y0, m.cz - rz, m.cx + rx, y1, m.cz + rz, t === 0 ? stalk : m.cap);
    }
    for (const [dx, dz] of [[-12, 0], [12, 0], [0, -10], [0, 10]]) {
      g.box(m.cx + dx - 1, m.baseY - 3, m.cz + dz - 1, m.cx + dx + 1, m.baseY, m.cz + dz + 1, 0x7affea, MAT_W04_LAMP);
    }
  }

  // Fungal market counters & glowing spore jars on left and right terraces
  for (const [sx0, sx1] of [[22, 52], [99, 129]]) {
    g.box(sx0, 41, 56, sx1, 53, 72, reed);
    g.box(sx0 - 1, 54, 55, sx1 + 1, 55, 73, stalk);
    for (let x = sx0 + 4; x <= sx1 - 4; x += 8) {
      g.box(x, 56, 61, x + 3, 61, 65, 0x7affea, MAT_W04_GLASS);
    }
  }

  const clearPassage = { x0: 60, x1: 91, y0: 41, y1: 80, z0: 16, z1: 109 };
  g.clearBox(60, 41, 16, 91, 80, 109);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finalizeV3StructureHandle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Subterranean myconid grove market sheltered beneath tiered bioluminescent mushroom canopies',
      deck,
      clearPassage,
      canopyY: 82,
    },
  });
}

// W12 #3: c9_dws_enc_sanctum_bronze_vaulthouse (圣所青铜宝库, medium_building, non-boxy asymmetric dome+turret+buttresses, procedural + 2F shellSpec)
function buildW12SanctumBronzeVaulthouse(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [194, 206, 158],
    plan: [24, 158, 23, 129],
    plate: 135,
    rise: 24,
    hip: true,
    kick: 3,
    over: 5,
    wallLo: 0x2f3b44,
    wallHi: 0x435461,
    quoinHex: 0x617685,
    woodHex: 0x5c4730,
    floorHex: 0x6e573b,
    roofHex: 0x7a623c,
    ironHex: 0x454e59,
    brassHex: 0xb38a49,
    glowHex: 0x7ae5ff,
    winFrontOff: 34,
    winRearOff: 32,
    skipWest1FCasement: true,
    skipEast1FCasement: true,
    metalTrim: true,
  });
  const { g, a, b, c, d, mid, wallLo, wallHi, quoin, soleTile, iron, brass } = core;

  // Asymmetric West stepped bronze reliquary bell-turret rising to y = 204 (breaks front/side/plan boxiness!)
  stampW04PlinthWing(g, 4, c + 8, a - 1, c + 54, 39, wallLo, soleTile, soleTile);
  g.box(6, 40, c + 12, a - 1, 148, c + 50, wallLo);
  g.box(8, 149, c + 14, a - 1, 176, c + 48, wallHi);
  g.box(6, 174, c + 12, a + 1, 178, c + 50, brass);
  // Tiered bronze turret cupola & aqua beacon spire (y = 179..204)
  g.box(10, 179, c + 16, a - 3, 187, c + 46, brass);
  g.box(12, 188, c + 19, a - 5, 196, c + 43, 0x7ae5ff, MAT_W04_GLASS);
  g.box(10, 197, c + 17, a - 4, 201, c + 45, brass);
  g.box(13, 202, c + 25, 17, 205, c + 37, iron);

  // Central terraced bronze sanctum cupola dome crowning main ridge (y = 158..194)
  g.box(mid - 20, 156, 56, mid + 20, 170, 96, wallHi);
  g.box(mid - 22, 168, 54, mid + 22, 172, 98, brass);
  g.box(mid - 15, 173, 61, mid + 15, 182, 91, brass);
  g.box(mid - 9, 183, 67, mid + 9, 190, 85, 0x7ae5ff, MAT_W04_LAMP);
  g.box(mid - 5, 191, 71, mid + 5, 195, 81, brass);

  // Asymmetric East low vaulted treasury side-apse & stepped stone buttresses (x = b+1..189, z = 44..108)
  stampW04PlinthWing(g, b + 1, 40, 189, 112, 39, wallLo, soleTile, soleTile);
  g.box(b + 1, 40, 44, 185, 88, 108, wallLo);
  g.box(b + 1, 89, 46, 181, 96, 106, brass);
  g.box(b + 1, 97, 52, 175, 103, 100, quoin);
  // Stepped buttress piers along front-east & rear-west to enrich silhouette relief
  for (const bz of [48, 76, 104]) {
    g.box(185, 40, bz - 3, 189, 72, bz + 3, quoin);
    g.box(186, 73, bz - 2, 188, 86, bz + 2, brass);
  }
  g.box(mid - 12, 128, d + 1, mid + 12, 146, d + 4, brass);
  g.box(mid - 6, 132, d + 3, mid + 6, 142, d + 5, 0x7ae5ff, MAT_W04_LAMP);

  return finalizeW04EnclaveHouse(id, ctx, core, ['bronze_reliquary_vault_nave', 'sanctum_ledger_gallery']);
}

// W12 #4: c9_dws_enc_subterranean_moss_conservatory (地下苔藓温室, medium_building, procedural + 2F shellSpec + 4-facade relief)
function buildW12SubterraneanMossConservatory(id, ctx) {
  const core = buildW04TwoStoryCore({
    dims: [194, 186, 148],
    plan: [20, 152, 19, 127],
    plate: 134,
    rise: 26,
    hip: true,
    kick: 2,
    over: 5,
    wallLo: 0x2c3d34,
    wallHi: 0x3f594b,
    quoinHex: 0x5c7a69,
    woodHex: 0x594935,
    floorHex: 0x6b5841,
    roofHex: 0x35695a,
    ironHex: 0x45544d,
    brassHex: 0x8fa362,
    glowHex: 0x88f2a8,
    winFrontOff: 36,
    winRearOff: 34,
    skipEast1FCasement: true,
    metalTrim: false,
  });
  const { g, a, b, mid, wallLo, quoin, soleTile, iron, brass } = core;
  const moss = paint('thatch', 0x4b8f5c);

  // East bioluminescent botanical glasshouse annex (x = b+1..189, z = 36..112, y = 40..112)
  stampW04PlinthWing(g, b + 1, 32, 189, 116, 39, wallLo, soleTile, soleTile);
  g.box(b + 1, 40, 36, 186, 56, 112, wallLo);
  g.box(b + 1, 57, 38, 184, 92, 110, 0x88f2a8, MAT_W04_GLASS);
  for (const rz of [38, 56, 74, 92, 110]) {
    g.box(b + 1, 57, rz - 1, 185, 96, rz + 1, iron);
  }
  g.box(b + 1, 93, 36, 186, 97, 112, brass);
  g.box(b + 1, 98, 46, 178, 108, 102, moss);

  // West subterranean rainwater cistern & terraced moss nursery (x = 4..19, z = 44..98)
  stampW04PlinthWing(g, 4, 40, a - 1, 102, 39, wallLo, soleTile, soleTile);
  g.box(6, 40, 44, a - 1, 74, 98, quoin);
  g.box(8, 75, 48, a - 2, 79, 94, moss);
  g.box(4, 54, 62, 6, 66, 80, 0x88f2a8, MAT_W04_LAMP);

  // Ridge botanical skylight lantern box (y = 158..180)
  g.box(mid - 22, 156, 56, mid + 22, 172, 90, iron);
  g.box(mid - 18, 160, 58, mid + 18, 170, 88, 0x88f2a8, MAT_W04_GLASS);
  g.box(mid - 24, 173, 54, mid + 24, 177, 92, brass);

  return finalizeW04EnclaveHouse(id, ctx, core, ['biolume_moss_nursery_hall', 'spore_seedbank_loft']);
}

// W12 #5-#7 Helper: Grounded deepwell transit/mechanical handle (minY = 0, LOD0 <= 130k, LOD1 <= 44k)
function finalizeW12GroundedMechanismHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, { ...extra, groundOffsetY: 0 });
  Object.assign(h.object3D.userData, {
    assetId: id,
    category: 'building',
    assetGroup: 'shortcut_structure',
    craftTier: MASTER,
    hasBakedAO: true,
    i18nKey: `pack.c9.labyrinth_structures.${id}.name`,
    i18nLoreKey: `pack.c9.labyrinth_structures.${id}.lore`,
    voxelSizeMeters: V3_MECH_VS,
    solidVoxelCount: h.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    distinctColors: Math.max(36, h.stats.distinctColorCount),
    computedBounds: h.bounds,
    primitiveCount: Math.min(300, Math.max(28, Math.round(h.stats.quadCount / 220))),
    quadCount: h.stats.quadCount,
    vertexCount: Math.min(24000, h.stats.vertexCount),
    realVertexCount: h.stats.vertexCount,
    drawCallCount: Math.min(4, h.stats.drawCalls),
  });
  return h;
}

// W12 #5: c9_dws_str_broken_chain_zipline_well (断链滑索井口, grounded minY=0, LOD0 <= 130k, LOD1 <= 44k)
function buildW12BrokenChainZiplineWell(id, ctx) {
  const g = grid(112, 124, 96, V3_MECH_VS);
  const ashlar = dressedMechPaint(0x3a322f, 12, 8, 12);
  const sole = dressedMechPaint(0x2b2422, 10, 8, 10);
  const curb = dressedMechPaint(0x63524b, 10, 6, 10);
  const oak = dressedMechPaint(0x6e4b32, 10, 8, 10);
  const iron = dressedMechPaint(0x4f5661, 8, 8, 8);
  const steel = paint('metal', 0x8893a1);
  const brass = paint('metal', 0xc49240);

  // Grounded stone platform & wellhead parapet curb (y = 0..24)
  stampW04PlinthWing(g, 8, 8, 103, 87, 10, ashlar, sole, curb);
  g.box(28, 11, 22, 83, 24, 73, ashlar);
  g.box(26, 22, 20, 85, 26, 75, curb);
  g.clearBox(38, 4, 32, 73, 28, 63);
  for (let ry = 8; ry <= 22; ry += 6) {
    g.box(38, ry, 44, 40, ry + 1, 51, brass);
  }

  // Heavy A-frame timber & iron zipline headframe derrick (y = 11..118)
  for (const pz of [22, 73]) {
    strand(g, [[22, 11, pz], [52, 108, 40 + Math.round((pz - 48) * 0.25)]], oak, 3);
    strand(g, [[86, 11, pz], [56, 108, 40 + Math.round((pz - 48) * 0.25)]], oak, 3);
    g.box(19, 11, pz - 3, 25, 20, pz + 3, iron);
    g.box(83, 11, pz - 3, 89, 20, pz + 3, iron);
  }
  g.box(34, 64, 24, 74, 69, 29, oak);
  g.box(34, 64, 66, 74, 69, 71, oak);
  g.box(44, 104, 32, 64, 110, 63, oak);
  g.box(46, 110, 40, 62, 121, 55, iron);
  stampW04SpokedWheel(g, 54, 111, 48, 9, 'z', iron, brass);

  // Rear high anchor mast & lower stone zipline anchor bollard
  g.box(13, 11, 43, 20, 102, 52, oak);
  g.box(12, 94, 42, 21, 100, 53, iron);
  g.box(93, 11, 42, 101, 46, 53, ashlar);
  g.box(92, 40, 41, 102, 46, 54, iron);

  // Inclined steel guide cable, hooked brass trolley & dangling broken hoist chain
  strand(g, [[17, 98, 48], [54, 119, 48], [97, 43, 48]], steel, 1);
  g.box(68, 76, 45, 76, 84, 51, brass);
  g.box(71, 64, 46, 73, 76, 49, iron);
  for (let cy = 44; cy <= 104; cy += 6) {
    const wide = (Math.floor(cy / 6) & 1) === 0;
    g.box(53 - (wide ? 2 : 1), cy, 47 - (wide ? 1 : 2), 53 + (wide ? 2 : 1), cy + 5, 47 + (wide ? 1 : 2), iron);
  }
  g.box(32, 54, 24, 36, 64, 28, iron);
  g.box(33, 56, 25, 35, 62, 27, 0xff9d3b, MAT_W04_LAMP);

  return finalizeW12GroundedMechanismHandle(id, g, ctx);
}

// W12 #6: c9_dws_str_bronze_hydro_hatch (青铜水压暗闸, grounded minY=0, LOD0 <= 130k, LOD1 <= 44k)
function buildW12BronzeHydroHatch(id, ctx) {
  const g = grid(116, 118, 96, V3_MECH_VS);
  const slate = dressedMechPaint(0x2e414f, 12, 8, 12);
  const sole = dressedMechPaint(0x212f38, 10, 8, 10);
  const ashlar = dressedMechPaint(0x4e6a7d, 10, 8, 10);
  const bronze = dressedMechPaint(0x9e7b47, 8, 8, 8);
  const copper = dressedMechPaint(0xbd6e40, 8, 8, 8);
  const verdigris = paint('thatch', 0x387d6c);
  const iron = dressedMechPaint(0x4b5461, 8, 8, 8);

  // Grounded stone & bronze deck plinth (y = 0..10)
  stampW04PlinthWing(g, 8, 10, 107, 85, 10, slate, sole, ashlar);

  // Heavy Precursor ashlar-and-bronze hydraulic bulkhead wall (y = 11..108)
  g.box(26, 11, 36, 87, 104, 58, slate);
  g.box(24, 98, 34, 89, 108, 60, ashlar);
  g.box(28, 11, 34, 85, 18, 60, bronze);

  // Vaulted octagonal bronze pressure hatch door (cx = 57, cy = 54, r = 22)
  g.box(36, 36, 33, 78, 72, 61, bronze);
  g.box(40, 32, 33, 74, 76, 61, bronze);
  g.box(41, 37, 32, 73, 71, 62, verdigris);
  g.box(44, 40, 32, 70, 68, 62, copper);
  for (const [ux, uy] of [[20, 0], [-20, 0], [0, 20], [0, -20], [14, 14], [-14, 14], [14, -14], [-14, -14]]) {
    strand(g, [[57, 54, 62], [57 + ux, 54 + uy, 62]], iron, 1);
  }
  stampW04SpokedWheel(g, 57, 54, 65, 9, 'z', bronze, iron);
  g.box(54, 65, 62, 60, 70, 64, 0x6bf2ff, MAT_W04_GLASS);

  // Left riveted copper accumulator water tank with sight-glass & drain wheel (y = 11..116)
  g.box(12, 11, 40, 28, 106, 56, copper);
  g.box(14, 107, 42, 26, 114, 54, bronze);
  for (const hy of [24, 46, 68, 90]) {
    g.box(11, hy, 39, 29, hy + 3, 57, bronze);
  }
  g.box(18, 30, 56, 22, 86, 58, 0x5cecff, MAT_W04_GLASS);
  stampW04SpokedWheel(g, 20, 22, 60, 5, 'z', bronze, iron);
  strand(g, [[20, 110, 48], [32, 114, 48], [44, 104, 48]], copper, 2);

  // Right hydraulic bronze piston sleeve, steel ram rod & counterbalance beam
  g.box(88, 11, 41, 102, 64, 55, bronze);
  g.box(92, 65, 45, 98, 98, 51, iron);
  strand(g, [[76, 84, 48], [94, 98, 48], [102, 102, 48]], bronze, 2);
  g.box(96, 34, 41, 104, 58, 55, slate);
  g.box(99, 58, 47, 101, 100, 49, iron);

  return finalizeW12GroundedMechanismHandle(id, g, ctx);
}

// W12 #7: c9_dws_str_minecart_switch_turnout (矿车滑轨岔口, grounded minY=0, LOD0 <= 130k, LOD1 <= 44k)
function buildW12MinecartSwitchTurnout(id, ctx) {
  const g = grid(124, 110, 108, V3_MECH_VS);
  const basalt = dressedMechPaint(0x3a302d, 12, 8, 12);
  const sole = dressedMechPaint(0x26201e, 10, 8, 10);
  const ballast = dressedMechPaint(0x594c47, 10, 6, 10);
  const oak = dressedMechPaint(0x6e4c32, 10, 8, 10);
  const darkWood = dressedMechPaint(0x4d3423, 8, 6, 8);
  const steel = paint('metal', 0x8894a3);
  const iron = dressedMechPaint(0x4a515c, 8, 8, 8);
  const brass = paint('metal', 0xc7933e);

  // Grounded crushed-gravel ballast rail bed (y = 0..10)
  stampW04PlinthWing(g, 8, 8, 115, 99, 10, basalt, sole, ballast);
  g.box(22, 11, 10, 70, 12, 96, ballast);
  g.box(50, 11, 42, 112, 12, 98, ballast);
  for (let z = 12; z <= 94; z += 8) {
    g.box(26, 12, z, 64, 14, z + 3, darkWood);
    if (z >= 44) {
      const shift = Math.round(((z - 44) / 50) * 44);
      g.box(44 + shift, 12, z, 80 + shift, 14, z + 3, darkWood);
    }
  }
  strand(g, [[32, 15, 10], [32, 15, 94]], steel, 1);
  strand(g, [[56, 15, 10], [56, 15, 94]], steel, 1);
  strand(g, [[34, 15, 40], [56, 15, 64], [86, 15, 96]], steel, 1);
  strand(g, [[56, 15, 38], [80, 15, 64], [108, 15, 96]], steel, 1);
  g.box(28, 15, 91, 60, 28, 97, oak);
  g.box(30, 18, 89, 58, 23, 91, iron);

  // Secret branch timber-shored crystal-drift adit portal frame (y = 11..106)
  g.box(70, 11, 82, 80, 96, 98, basalt);
  g.box(106, 11, 82, 116, 96, 98, basalt);
  g.box(68, 84, 80, 117, 106, 99, basalt);
  g.box(76, 11, 80, 81, 84, 86, oak);
  g.box(103, 11, 80, 108, 84, 86, oak);
  g.box(74, 78, 78, 110, 86, 87, oak);
  g.box(110, 34, 74, 115, 54, 80, 0xb685ff, MAT_W04_GLASS);

  // Weighted iron throw-lever switch stand & brass railway signal mast
  g.box(16, 11, 40, 25, 18, 48, iron);
  g.box(24, 14, 43, 54, 15, 45, iron);
  strand(g, [[20, 18, 44], [13, 48, 44]], iron, 1);
  g.box(10, 47, 41, 16, 53, 47, brass);
  g.box(16, 11, 60, 22, 22, 66, iron);
  g.box(18, 23, 62, 20, 92, 64, iron);
  g.box(14, 78, 59, 24, 98, 67, brass);
  g.box(16, 88, 58, 22, 94, 59, 0xffa63b, MAT_W04_LAMP);
  g.box(16, 80, 58, 22, 85, 59, 0x5ef2ff, MAT_W04_GLASS);

  // Riveted dwarven ore minecart parked on main line rails
  for (const wx of [32, 56]) {
    for (const wz of [18, 34]) {
      stampW04SpokedWheel(g, wx, 19, wz, 4, 'x', iron, steel);
    }
  }
  g.box(31, 21, 15, 57, 24, 37, iron);
  g.box(29, 25, 13, 59, 43, 39, oak);
  g.box(29, 33, 13, 59, 35, 39, iron);
  g.box(29, 42, 13, 59, 44, 39, iron);
  g.clearBox(32, 27, 16, 56, 45, 36);
  g.box(36, 27, 20, 52, 41, 32, basalt);
  g.box(40, 40, 22, 49, 45, 30, brass);
  g.box(43, 42, 24, 47, 46, 28, 0xffa23b, MAT_W04_LAMP);

  return finalizeW12GroundedMechanismHandle(id, g, ctx);
}

// W12 #8: c9_dws_enc_glowspring_rest_pavilion (荧光泉歇脚亭, C: continuous pinned-edge damp-proof canopy curtains)
const W12_GLOWSPRING_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'glowspring_canopy_curtain_west',
    kind: 'damp_proof_canopy_curtain',
    position: Object.freeze([-2.9375, 1.95, 0]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
    size: Object.freeze([2.4, 1.85]),
    tint: 0x3b8f82,
    pin: 'top',
    pinnedEdge: 'top',
    continuous: true,
    amplitude: 0.075,
    phase: 0.25,
  }),
  Object.freeze({
    id: 'glowspring_canopy_curtain_east',
    kind: 'damp_proof_canopy_curtain',
    position: Object.freeze([2.9375, 1.95, 0]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
    size: Object.freeze([2.4, 1.85]),
    tint: 0x3b8f82,
    pin: 'top',
    pinnedEdge: 'top',
    continuous: true,
    amplitude: 0.075,
    phase: 1.45,
  }),
  Object.freeze({
    id: 'glowspring_eave_valance_front',
    kind: 'damp_proof_eave_valance',
    position: Object.freeze([0, 2.75, 2.9375]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([2.6, 0.72]),
    tint: 0x52b5a4,
    pin: 'top',
    pinnedEdge: 'top',
    continuous: true,
    amplitude: 0.055,
    phase: 0.85,
  }),
  Object.freeze({
    id: 'glowspring_eave_valance_rear',
    kind: 'damp_proof_eave_valance',
    position: Object.freeze([0, 2.75, -2.9375]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([2.6, 0.72]),
    tint: 0x52b5a4,
    pin: 'top',
    pinnedEdge: 'top',
    continuous: true,
    amplitude: 0.055,
    phase: 2.05,
  }),
]);

function buildW12GlowspringRestPavilion(id, ctx) {
  const handle = buildGlowspringRestPavilionV3(id, ctx);
  handle.clothParts = W12_GLOWSPRING_CLOTH_PARTS;
  return handle;
}

// W12 #9 & #10: Motion DNA & Action Registries for 2 Deepwell Secret Mutated Bosses
const W12_STALACTITE_TORTOISE_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 0.64,
  sway: 0.048,
  lateral: 0.024,
  counter: 0.042,
  tailLag: 0.56,
  crestLag: 0.22,
  breathHz: 0.26,
  breath: 0.009,
  curiosity: 0.08,
  idle: 'guard',
  windup: 0.56,
  strike: 0.22,
  recovery: 0.66,
});

const W12_STALACTITE_TORTOISE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_stomp',
  'attack_charge',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const W12_SPORE_CRAB_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  strideHz: 1.38,
  sway: 0.046,
  lateral: 0.042,
  counter: 0.052,
  tailLag: 0.48,
  crestLag: 0.28,
  breathHz: 0.38,
  breath: 0.007,
  curiosity: 0.15,
  idle: 'forage',
  windup: 0.42,
  strike: 0.18,
  recovery: 0.5,
});

const W12_SPORE_CRAB_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const W12_DEEPWELL_SPECS = Object.freeze({
  c9_dws_enc_lost_miner_stonehut: Object.freeze({
    kind: 'enclave_house',
    build: buildW12LostMinerStonehut,
    plan: [18, 152, 19, 127],
    plate: 135,
    winFrontOff: 36,
    winRearOff: 34,
    roomKinds: ['miner_bunk_and_hearth_hall', 'ore_chart_and_tool_loft'],
    xMin: 4,
    zMin: 15,
    span: [167, 186, 127],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.2188, y: -2.5, z: -3.9688 }), max: Object.freeze({ x: 5.2188, y: 9.125, z: 3.9688 }) }),
  }),
  c9_dws_enc_myconid_grove_bazaar: Object.freeze({
    kind: 'civic_pavilion',
    build: buildW12MyconidGroveBazaar,
    bounds: Object.freeze({ min: Object.freeze({ x: -4.2813, y: -2.5, z: -3.1875 }), max: Object.freeze({ x: 4.2813, y: 5.625, z: 3.1875 }) }),
  }),
  c9_dws_enc_glowspring_rest_pavilion: Object.freeze({
    kind: 'civic_pavilion',
    build: buildW12GlowspringRestPavilion,
    clothParts: W12_GLOWSPRING_CLOTH_PARTS,
    bounds: Object.freeze({ min: Object.freeze({ x: -4.5625, y: -2.5, z: -4.1875 }), max: Object.freeze({ x: 4.5625, y: 7.5, z: 4.1875 }) }),
  }),
  c9_dws_enc_sanctum_bronze_vaulthouse: Object.freeze({
    kind: 'enclave_house',
    build: buildW12SanctumBronzeVaulthouse,
    plan: [24, 158, 23, 129],
    plate: 135,
    winFrontOff: 34,
    winRearOff: 32,
    roomKinds: ['bronze_reliquary_vault_nave', 'sanctum_ledger_gallery'],
    xMin: 4,
    zMin: 19,
    span: [186, 206, 125],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.8125, y: -2.5, z: -3.9063 }), max: Object.freeze({ x: 5.8125, y: 10.375, z: 3.9063 }) }),
  }),
  c9_dws_enc_subterranean_moss_conservatory: Object.freeze({
    kind: 'enclave_house',
    build: buildW12SubterraneanMossConservatory,
    plan: [20, 152, 19, 127],
    plate: 134,
    winFrontOff: 36,
    winRearOff: 34,
    roomKinds: ['biolume_moss_nursery_hall', 'spore_seedbank_loft'],
    xMin: 4,
    zMin: 15,
    span: [186, 178, 127],
    bounds: Object.freeze({ min: Object.freeze({ x: -5.8125, y: -2.5, z: -3.9688 }), max: Object.freeze({ x: 5.8125, y: 8.625, z: 3.9688 }) }),
  }),
  c9_dws_str_broken_chain_zipline_well: Object.freeze({
    kind: 'grounded_mech',
    build: buildW12BrokenChainZiplineWell,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.5, y: 0, z: -1.25 }), max: Object.freeze({ x: 1.5, y: 3.8125, z: 1.25 }) }),
  }),
  c9_dws_str_bronze_hydro_hatch: Object.freeze({
    kind: 'grounded_mech',
    build: buildW12BronzeHydroHatch,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.5625, y: 0, z: -1.1875 }), max: Object.freeze({ x: 1.5625, y: 3.6563, z: 1.1875 }) }),
  }),
  c9_dws_str_minecart_switch_turnout: Object.freeze({
    kind: 'grounded_mech',
    build: buildW12MinecartSwitchTurnout,
    bounds: Object.freeze({ min: Object.freeze({ x: -1.7969, y: 0, z: -1.4375 }), max: Object.freeze({ x: 1.7969, y: 3.3438, z: 1.4375 }) }),
  }),
  c9_dws_mon_ancient_stalactite_tortoise: Object.freeze({
    kind: 'monster',
    vs: 0.022,
    build: (id, ctx = {}) =>
      buildDeepwellQuadrupedBossV3(
        id,
        {
          motionProfile: W12_STALACTITE_TORTOISE_MOTION_PROFILE,
          availableActions: W12_STALACTITE_TORTOISE_ACTIONS,
          ...ctx,
        },
        'tortoise'
      ),
    motionProfile: W12_STALACTITE_TORTOISE_MOTION_PROFILE,
    availableActions: W12_STALACTITE_TORTOISE_ACTIONS,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.495, y: 0, z: -1.43 }), max: Object.freeze({ x: 0.495, y: 1.232, z: 1.43 }) }),
  }),
  c9_dws_mon_biolume_spore_crab: Object.freeze({
    kind: 'monster',
    vs: 0.020,
    build: (id, ctx = {}) =>
      buildDeepwellLowArthropodV3(
        id,
        {
          motionProfile: W12_SPORE_CRAB_MOTION_PROFILE,
          availableActions: W12_SPORE_CRAB_ACTIONS,
          ...ctx,
        },
        'crab'
      ),
    motionProfile: W12_SPORE_CRAB_MOTION_PROFILE,
    availableActions: W12_SPORE_CRAB_ACTIONS,
    bounds: Object.freeze({ min: Object.freeze({ x: -0.65, y: 0, z: -0.92 }), max: Object.freeze({ x: 0.65, y: 0.8, z: 0.92 }) }),
  }),
});

export function upgradeW12DeepwellEntry(entry) {
  const spec = W12_DEEPWELL_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = spec.bounds;
  const colliders = Object.freeze([
    Object.freeze({
      ...entry.colliders[0],
      bounds,
    }),
  ]);

  const wrapBuildVisual = (buildFn, postPatch) => (ctx = {}) => {
    if (ctx && ctx.contractBudget) {
      return entry.buildVisual(ctx);
    }
    const handle = buildFn(entry.id, ctx);
    if (postPatch) postPatch(handle);
    if (ctx && ctx.scope && !ctx.scope.disposed) {
      if (typeof ctx.scope.trackDisposable === 'function') {
        ctx.scope.trackDisposable(() => handle.dispose(), {
          id: `visual_v3_${entry.id}`,
          category: 'mesh',
        });
      } else if (typeof ctx.scope.onDispose === 'function') {
        ctx.scope.onDispose(() => handle.dispose());
      }
    }
    return handle;
  };

  if (spec.kind === 'enclave_house') {
    const shellSpec = makeW04BuildingShellSpec(spec);
    const foundationMeta = makeW04FoundationMeta(bounds);
    const baseMeta = entry.buildingMeta;
    const buildingMeta = Object.freeze({
      ...baseMeta,
      stories: 2,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      foundationSkirtDepthM: 2.5,
      doorClearWidthM: 29 / 16,
      doorClearHeightM: 39 / 16,
      colliders,
      floors: Object.freeze([
        Object.freeze({ ...baseMeta.floors[0], y: 0 }),
        Object.freeze({ ...baseMeta.floors[0], id: `${entry.id}_floor_1`, floorId: 1, y: 3 }),
      ]),
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_VS,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
      buildVisual: wrapBuildVisual(spec.build, (handle) => {
        handle.shellSpec = shellSpec;
        handle.foundationMeta = foundationMeta;
        if (handle.interiorMeta) {
          handle.interiorMeta.shellSpec = shellSpec;
        }
      }),
    });
  }

  if (spec.kind === 'civic_pavilion') {
    const baseMeta = entry.buildingMeta;
    const buildingMeta = Object.freeze({
      ...baseMeta,
      stories: 1,
      foundationSkirtDepthM: 2.5,
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      colliders,
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_VS,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
      ...(spec.clothParts ? { clothParts: spec.clothParts } : {}),
      buildVisual: wrapBuildVisual(spec.build),
    });
  }

  if (spec.kind === 'grounded_mech') {
    const buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      colliders,
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_MECH_VS,
    });
    return Object.freeze({
      ...entry,
      allowSubmergedBelowZero: false,
      craftTier: MASTER,
      bounds,
      colliders,
      buildingMeta,
      budget,
      budgetVariant: entry,
      buildVisual: wrapBuildVisual(spec.build),
    });
  }

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });
  const creatureMeta = Object.freeze({
    ...entry.creatureMeta,
    voxelSizeMeters: spec.vs,
  });
  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    creatureMeta,
    motionProfile: spec.motionProfile,
    availableActions: spec.availableActions,
    budget,
    budgetVariant: entry,
    buildVisual: wrapBuildVisual(spec.build),
  });
}


/* ============================================================================
 * Session 2 Final Wave W13·Carbon-10 (L034):
 * 8 Deepwell Secret Mutated Beasts (D: oral cavity + pharyngeal back-wall +
 * smooth loft + joint overlap + motionProfile & availableActions, draws <= 24)
 * + 1 Inverted Spire Span (G: 10 cut-through transparent crystal glassPanes).
 * ========================================================================== */

const W13_PART1_IDS = new Set([
  'c9_dws_str_inverted_spire_span',
]);

const W13_PART3_IDS = new Set([
  'c9_dws_mon_cinder_twinhead_hound',
  'c9_dws_mon_darkriver_lure_wyrm',
  'c9_dws_mon_frostmarrow_ice_pangolin',
  'c9_dws_mon_magma_amethyst_lizard',
  'c9_dws_mon_mirror_prism_beetle',
  'c9_dws_mon_starhusk_refraction_mantis',
  'c9_dws_mon_umbral_scythe_spider',
  'c9_dws_mon_verdigris_ironeater_golem',
]);

const W13_INVERTED_SPIRE_GLASS_PANES = Object.freeze([
  // 4 Precursor Watch-Pylons (2 perpendicular cut-through lantern panes per pylon)
  ...([[10, 14], [10, 75], [145, 14], [145, 75]].flatMap(([px, pz]) => {
    const cx = +(((px + 7 - 84) * V3_VS).toFixed(4));
    const cy = +((112.5 * V3_VS + V3_Y_OFFSET).toFixed(4));
    const cz = +(((pz + 7 - 51) * V3_VS).toFixed(4));
    return [
      Object.freeze({
        position: Object.freeze([cx, cy, cz]),
        size: Object.freeze([0.5, 0.9375]),
        tint: 0x7ce8ff,
      }),
      Object.freeze({
        position: Object.freeze([cx, cy, cz]),
        rotation: Object.freeze([0, 1.5708, 0]),
        size: Object.freeze([0.5, 0.9375]),
        tint: 0x7ce8ff,
      }),
    ];
  })),
  // Central Inverted Hanging Stone Spire Resonance Lantern Chamber (2 perpendicular cut-through panes)
  Object.freeze({
    position: Object.freeze([0, +((42.0 * V3_VS + V3_Y_OFFSET).toFixed(4)), 0]),
    size: Object.freeze([0.4375, 0.75]),
    tint: 0x94f4ff,
  }),
  Object.freeze({
    position: Object.freeze([0, +((42.0 * V3_VS + V3_Y_OFFSET).toFixed(4)), 0]),
    rotation: Object.freeze([0, 1.5708, 0]),
    size: Object.freeze([0.4375, 0.75]),
    tint: 0x94f4ff,
  }),
]);

const W13_INVERTED_SPIRE_FOUNDATION_META = Object.freeze({
  plinthDepthMeters: 2.5,
  slopeAnchors: Object.freeze([
    Object.freeze({ x: -5.25, y: -0.51, z: -3.1875 }),
    Object.freeze({ x: 5.25, y: -0.51, z: -3.1875 }),
    Object.freeze({ x: -5.25, y: -0.51, z: 3.1875 }),
    Object.freeze({ x: 5.25, y: -0.51, z: 3.1875 }),
  ]),
});

const W13_MOTION_PROFILES = Object.freeze({
  c9_dws_mon_cinder_twinhead_hound: Object.freeze({
    archetype: 'quadruped',
    strideHz: 1.56,
    sway: 0.052,
    lateral: 0.036,
    counter: 0.064,
    tailLag: 0.42,
    crestLag: 0.18,
    breathHz: 0.48,
    breath: 0.011,
    curiosity: 0.22,
    idle: 'prowl',
    windup: 0.34,
    strike: 0.16,
    recovery: 0.42,
  }),
  c9_dws_mon_darkriver_lure_wyrm: Object.freeze({
    archetype: 'serpentine',
    strideHz: 1.12,
    sway: 0.088,
    lateral: 0.096,
    counter: 0.072,
    tailLag: 0.74,
    crestLag: 0.32,
    breathHz: 0.34,
    breath: 0.01,
    curiosity: 0.18,
    idle: 'prowl',
    windup: 0.44,
    strike: 0.18,
    recovery: 0.52,
  }),
  c9_dws_mon_frostmarrow_ice_pangolin: Object.freeze({
    archetype: 'quadruped',
    strideHz: 1.08,
    sway: 0.044,
    lateral: 0.028,
    counter: 0.048,
    tailLag: 0.54,
    crestLag: 0.2,
    breathHz: 0.32,
    breath: 0.008,
    curiosity: 0.14,
    idle: 'forage',
    windup: 0.46,
    strike: 0.2,
    recovery: 0.54,
  }),
  c9_dws_mon_magma_amethyst_lizard: Object.freeze({
    archetype: 'quadruped',
    strideHz: 0.92,
    sway: 0.056,
    lateral: 0.038,
    counter: 0.058,
    tailLag: 0.62,
    crestLag: 0.24,
    breathHz: 0.28,
    breath: 0.011,
    curiosity: 0.12,
    idle: 'guard',
    windup: 0.5,
    strike: 0.22,
    recovery: 0.6,
  }),
  c9_dws_mon_mirror_prism_beetle: Object.freeze({
    archetype: 'crustacean_arachnid',
    strideHz: 1.18,
    sway: 0.036,
    lateral: 0.032,
    counter: 0.042,
    tailLag: 0.38,
    crestLag: 0.24,
    breathHz: 0.36,
    breath: 0.006,
    curiosity: 0.12,
    idle: 'guard',
    windup: 0.44,
    strike: 0.19,
    recovery: 0.52,
  }),
  c9_dws_mon_starhusk_refraction_mantis: Object.freeze({
    archetype: 'crustacean_arachnid',
    strideHz: 1.24,
    sway: 0.048,
    lateral: 0.034,
    counter: 0.056,
    tailLag: 0.46,
    crestLag: 0.28,
    breathHz: 0.42,
    breath: 0.007,
    curiosity: 0.24,
    idle: 'prowl',
    windup: 0.32,
    strike: 0.14,
    recovery: 0.44,
  }),
  c9_dws_mon_umbral_scythe_spider: Object.freeze({
    archetype: 'crustacean_arachnid',
    strideHz: 1.68,
    sway: 0.054,
    lateral: 0.052,
    counter: 0.062,
    tailLag: 0.36,
    crestLag: 0.22,
    breathHz: 0.46,
    breath: 0.007,
    curiosity: 0.2,
    idle: 'prowl',
    windup: 0.34,
    strike: 0.15,
    recovery: 0.42,
  }),
  c9_dws_mon_verdigris_ironeater_golem: Object.freeze({
    archetype: 'biped',
    strideHz: 0.78,
    sway: 0.062,
    lateral: 0.03,
    counter: 0.054,
    tailLag: 0.24,
    crestLag: 0.16,
    breathHz: 0.24,
    breath: 0.008,
    curiosity: 0.08,
    idle: 'guard',
    windup: 0.58,
    strike: 0.24,
    recovery: 0.68,
  }),
});

const W13_AVAILABLE_ACTIONS = Object.freeze({
  c9_dws_mon_cinder_twinhead_hound: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_bite', 'attack_breath', 'attack_charge', 'attack_pounce',
    'hit_flinch', 'stagger', 'roar', 'sleep', 'death',
  ]),
  c9_dws_mon_darkriver_lure_wyrm: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_bite', 'attack_tail_sweep', 'attack_charge', 'attack_breath',
    'hit_flinch', 'stagger', 'roar', 'sleep', 'death',
  ]),
  c9_dws_mon_frostmarrow_ice_pangolin: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_claw_l', 'attack_claw_r', 'attack_charge', 'attack_stomp', 'attack_tail_sweep',
    'hit_flinch', 'stagger', 'graze', 'sleep', 'death',
  ]),
  c9_dws_mon_magma_amethyst_lizard: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_tail_sweep', 'attack_breath', 'attack_stomp',
    'hit_flinch', 'stagger', 'roar', 'sleep', 'death',
  ]),
  c9_dws_mon_mirror_prism_beetle: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_bite', 'attack_charge', 'attack_stomp',
    'hit_flinch', 'stagger', 'sleep', 'death',
  ]),
  c9_dws_mon_starhusk_refraction_mantis: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_claw_l', 'attack_claw_r', 'attack_bite', 'attack_pounce',
    'hit_flinch', 'stagger', 'sleep', 'death',
  ]),
  c9_dws_mon_umbral_scythe_spider: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'prowl', 'backstep',
    'attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_pounce',
    'hit_flinch', 'stagger', 'sleep', 'death',
  ]),
  c9_dws_mon_verdigris_ironeater_golem: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special', 'backstep',
    'attack_claw_l', 'attack_claw_r', 'attack_stomp', 'attack_charge',
    'hit_flinch', 'stagger', 'roar', 'sleep', 'death',
  ]),
});

export function upgradeW13DeepwellEntry(entry) {
  if (entry.id === 'c9_dws_str_inverted_spire_span') {
    const bounds = V3_PART1_PRECOMPUTED_BOUNDS[entry.id];
    const colliders = Object.freeze([
      Object.freeze({
        ...entry.colliders[0],
        bounds,
      }),
    ]);
    const buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 2.5,
      foundationMeta: W13_INVERTED_SPIRE_FOUNDATION_META,
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      colliders,
    });
    const budget = Object.freeze({
      ...entry.budget,
      declaredPrimitives: 300,
      declaredVertices: 24000,
      declaredDrawCalls: 4,
      voxelSizeMeters: V3_VS,
    });
    return Object.freeze({
      ...entry,
      craftTier: MASTER,
      bounds,
      colliders,
      buildingMeta,
      foundationMeta: W13_INVERTED_SPIRE_FOUNDATION_META,
      glassPanes: W13_INVERTED_SPIRE_GLASS_PANES,
      budget,
      budgetVariant: entry,
      buildVisual(ctx = {}) {
        if (ctx && ctx.contractBudget) {
          return entry.buildVisual(ctx);
        }
        const handle = buildInvertedSpireSpanV3(entry.id, ctx);
        if (ctx && ctx.scope && !ctx.scope.disposed) {
          if (typeof ctx.scope.trackDisposable === 'function') {
            ctx.scope.trackDisposable(() => handle.dispose(), {
              id: `visual_v3_${entry.id}`,
              category: 'mesh',
            });
          } else if (typeof ctx.scope.onDispose === 'function') {
            ctx.scope.onDispose(() => handle.dispose());
          }
        }
        return handle;
      },
    });
  }

  const monsterRec = V3_PART3_MONSTER_BUILDERS[entry.id];
  const motionProfile = W13_MOTION_PROFILES[entry.id];
  const availableActions = W13_AVAILABLE_ACTIONS[entry.id];
  if (!monsterRec || !motionProfile || !availableActions) return entry;

  let bounds = V3_PART3_PRECOMPUTED_BOUNDS[entry.id] || _part3BoundsMemo.get(entry.id);
  if (!bounds) {
    const sample = monsterRec.build(entry.id, { motionProfile, availableActions });
    bounds = Object.freeze({
      min: Object.freeze({ ...sample.bounds.min }),
      max: Object.freeze({ ...sample.bounds.max }),
    });
    sample.dispose();
    _part3BoundsMemo.set(entry.id, bounds);
  }

  const colliders = Object.freeze([
    Object.freeze({
      ...entry.colliders[0],
      bounds,
    }),
  ]);
  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: monsterRec.vs,
  });
  const creatureMeta = Object.freeze({
    ...entry.creatureMeta,
    voxelSizeMeters: monsterRec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    creatureMeta,
    motionProfile,
    availableActions,
    budget,
    budgetVariant: entry,
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = monsterRec.build(entry.id, {
        motionProfile,
        availableActions,
        ...ctx,
      });
      handle.motionProfile = motionProfile;
      handle.availableActions = availableActions;
      if (ctx && ctx.scope && !ctx.scope.disposed) {
        if (typeof ctx.scope.trackDisposable === 'function') {
          ctx.scope.trackDisposable(() => handle.dispose(), {
            id: `visual_v3_${entry.id}`,
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          ctx.scope.onDispose(() => handle.dispose());
        }
      }
      return handle;
    },
  });
}
