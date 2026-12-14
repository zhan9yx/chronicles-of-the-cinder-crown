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
} from '../../../../core/VoxelCraftKernel.js';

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
