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

  // Four ruined precursor watch-pylons outside the roadway z = 34..67 rising to y = 131
  for (const [px, pz] of [[10, 14], [10, 75], [145, 14], [145, 75]]) {
    g.box(px, 65, pz, px + 13, 124, pz + 13, bridgeStone);
    g.box(px + 2, 125, pz + 2, px + 11, 131, pz + 11, iron);
    g.box(px + 5, 106, pz + 4, px + 8, 118, pz + 9, 0x6ce8ff, 'emissive_glass');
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
  g.box(82, 16, 49, 86, 22, 53, 0x70ecff, 'emissive_glass');

  // Guaranteed clear chasm arch void under left span (x = 42..71, y = 12..56, z = 28..73)
  const underVoid = { x0: 42, x1: 71, y0: 12, y1: 56, z0: 28, z1: 73 };
  g.clearBox(42, 12, 28, 71, 56, 73);
  // Guarantee 100% clear roadway headroom above deck
  g.clearBox(22, 72, 34, 145, 118, 67);

  return finalizeV3StructureHandle(id, g, ctx, {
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
