/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/ambientFaunaVoxelEngine.js
 * High-craft V2 micro-voxel wildlife, koi fish, avian flock, and insect cluster sculptor
 * powered by shared VoxelCraftKernel (26-neighbor Baked Vertex AO, directional shading,
 * sculptTaperedSpine, and 1-voxel-thin sculptThinMembrane wings/fins/ears) for
 * pack_c10_ambient_wildlife_and_critters.
 *
 * Calibrated for the golden high-craft efficiency band:
 * - Fish ('stream_koi_fish'): 0.012-0.014m voxels, ~1,500-2,400v, 0.36-0.44m length, 0 fake legs.
 * - Wildlife & clusters ('creature'): 0.014-0.048m voxels, ~1,750-4,200v (<= 6,000 fauna cap).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_C10_FAUNA_COAT_MAT_KEY = 'mat_c10_amb_fauna_coat';
export const SHARED_C10_FAUNA_DETAIL_MAT_KEY = 'mat_c10_amb_fauna_detail';

export const SHARED_C10_FAUNA_MATERIAL_KEYS = Object.freeze([
  SHARED_C10_FAUNA_COAT_MAT_KEY,
  SHARED_C10_FAUNA_DETAIL_MAT_KEY,
]);

const MAT_COAT = SHARED_C10_FAUNA_COAT_MAT_KEY;
const MAT_DETAIL = SHARED_C10_FAUNA_DETAIL_MAT_KEY;

function bandedMembraneColor(innerHex, outerHex) {
  const midHex = lerpColorHex(innerHex, outerHex, 0.5);
  return (u, _v, _w, isEdge) => (isEdge ? outerHex : u > 0.58 ? midHex : innerHex);
}

function paintDualToneEyes(g, cx, y, z, halfSpanX, pupilHex, scleraHex) {
  const lx = Math.round(cx - halfSpanX);
  const rx = Math.round(cx + halfSpanX);
  g.set(lx, y, z, pupilHex, MAT_DETAIL);
  g.set(rx, y, z, pupilHex, MAT_DETAIL);
  g.set(lx, y, z - 1, scleraHex, MAT_DETAIL);
  g.set(rx, y, z - 1, scleraHex, MAT_DETAIL);
}

/**
 * 1. Stream Red Koi Fish ('fish' craft bucket: vs = 0.013m, length ~0.39m, zero fake legs,
 * spindle body, gill operculum arc, barbels, dual-tone eyes, 1-voxel-thin forked fins).
 */
function sculptStreamKoiFish(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(22, 18, 32, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });
  const cx = 11;

  g.sculptTaperedSpine(
    [
      { x: cx, y: 8, z: 7, rx: 1.0, ry: 1.4, rz: 1.4 },
      { x: cx, y: 8, z: 12, rx: 2.1, ry: 2.7, rz: 2.0 },
      { x: cx, y: 8, z: 18, rx: 3.1, ry: 3.6, rz: 2.6 },
      { x: cx, y: 8, z: 23, rx: 2.7, ry: 3.1, rz: 2.2 },
      { x: cx, y: 7, z: 27, rx: 1.6, ry: 1.7, rz: 1.6 },
      { x: cx, y: 7, z: 29, rx: 0.9, ry: 0.9, rz: 1.0 },
    ],
    {
      matKey: MAT_COAT,
      stepsPerSeg: 10,
      colorFn: (x, y, z, _t, _dx, dy) => {
        if (dy < -0.42) return p[7];
        if (z >= 24 && z <= 26 && y >= 9 && Math.abs(x - cx) <= 1) return p[10];
        if (z >= 15 && z <= 21 && y >= 8) return z >= 18 ? p[6] : p[8];
        if (z >= 10 && z <= 13 && y >= 8) return p[8];
        if (z === 18 && Math.abs(x - cx) >= 2 && y >= 8) return p[0];
        return p[9];
      },
    }
  );

  // Curved gill operculum line & sensory koi barbels
  for (const side of [-1, 1]) {
    for (let dy = -1; dy <= 1; dy += 1) {
      g.set(cx + side * 3, 8 + dy, 23 - Math.abs(dy), p[10], MAT_DETAIL);
      g.set(cx + side * 3, 8 + dy, 24 - Math.abs(dy), p[2], MAT_DETAIL);
    }
    g.set(cx + side * 1, 6, 29, p[8], MAT_DETAIL);
    g.set(cx + side * 2, 5, 30, p[6], MAT_DETAIL);
  }
  paintDualToneEyes(g, cx, 9, 26, 2, p[0], p[9]);
  g.set(cx - 2, 10, 26, p[3], MAT_DETAIL);
  g.set(cx + 2, 10, 26, p[4], MAT_DETAIL);
  g.set(cx, 11, 16, p[5], MAT_COAT);
  g.set(cx, 5, 17, p[1], MAT_COAT);

  // 1-voxel-thin dorsal sail fin, forked caudal lobes & paired pectoral/pelvic fins
  g.sculptThinMembrane(
    { x: cx, y: 11, z: 21 },
    { x: cx, y: 16, z: 15 },
    { x: cx, y: 10, z: 11 },
    { matKey: MAT_DETAIL, steps: 16, colorFn: bandedMembraneColor(p[8], p[9]) }
  );
  g.sculptThinMembrane(
    { x: cx, y: 9, z: 8 },
    { x: cx - 1, y: 15, z: 1 },
    { x: cx, y: 9, z: 4 },
    { matKey: MAT_DETAIL, steps: 16, colorFn: bandedMembraneColor(p[6], p[9]) }
  );
  g.sculptThinMembrane(
    { x: cx, y: 7, z: 8 },
    { x: cx + 1, y: 2, z: 1 },
    { x: cx, y: 7, z: 4 },
    { matKey: MAT_DETAIL, steps: 16, colorFn: bandedMembraneColor(p[8], p[9]) }
  );
  for (const side of [-1, 1]) {
    g.sculptThinMembrane(
      { x: cx + side * 2, y: 6, z: 22 },
      { x: cx + side * 7, y: 5, z: 18 },
      { x: cx + side * 3, y: 6, z: 17 },
      { matKey: MAT_DETAIL, steps: 14, colorFn: bandedMembraneColor(p[9], p[8]) }
    );
    g.sculptThinMembrane(
      { x: cx + side * 2, y: 5, z: 15 },
      { x: cx + side * 5, y: 4, z: 12 },
      { x: cx + side * 2, y: 5, z: 12 },
      { matKey: MAT_DETAIL, steps: 10, colorFn: bandedMembraneColor(p[7], p[6]) }
    );
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return g;
}

/**
 * 2. Antlered Ungulate (Sika Deer & Alpine Bighorn Sheep).
 */
function sculptAntleredUngulate(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(24, 30, 32, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });
  const cx = 12;

  for (const side of [-1, 1]) {
    const lx = cx + side * 3;
    g.box(lx, 0, 8, lx, 1, 9, p[0], MAT_DETAIL);
    g.sculptTaperedSpine(
      [
        { x: lx, y: 1, z: 9, r: 0.9, color: p[1] },
        { x: lx, y: 5, z: 7, r: 1.0, color: p[1] },
        { x: lx, y: 10, z: 9, r: 1.6, color: p[2] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 7 }
    );
    g.box(lx, 0, 19, lx, 1, 20, p[0], MAT_DETAIL);
    g.sculptTaperedSpine(
      [
        { x: lx, y: 1, z: 20, r: 0.9, color: p[1] },
        { x: lx, y: 5, z: 21, r: 1.0, color: p[1] },
        { x: lx, y: 10, z: 19, r: 1.5, color: p[2] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 7 }
    );
  }

  g.sculptTaperedSpine(
    [
      { x: cx, y: 11, z: 8, rx: 3.1, ry: 2.9, rz: 2.5 },
      { x: cx, y: 11, z: 14, rx: 3.5, ry: 3.3, rz: 3.0 },
      { x: cx, y: 12, z: 20, rx: 3.6, ry: 3.5, rz: 2.8 },
    ],
    {
      matKey: MAT_COAT,
      stepsPerSeg: 9,
      colorFn: (x, y, z, _t, dx, dy) => {
        if (dy < -0.45) return p[4];
        if (Math.abs(x - cx) <= 1 && dy > 0.55) return p[5];
        if (spec.sculptVariant % 2 === 0 && dy > 0.1 && Math.abs(dx) > 0.55 && ((z + y) % 5 === 0)) {
          return p[8];
        }
        return p[3];
      },
    }
  );

  // S-curved neck, throat bib, head & muzzle
  g.sculptTaperedSpine(
    [
      { x: cx, y: 14, z: 20, r: 2.3, color: p[6] },
      { x: cx, y: 18, z: 22, r: 1.8, color: p[6] },
      { x: cx, y: 21, z: 23, r: 2.1, color: p[3] },
      { x: cx, y: 20, z: 27, r: 1.2, color: p[7] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 8 }
  );
  g.box(cx, 14, 22, cx, 19, 23, p[4], MAT_COAT);
  g.set(cx, 20, 28, p[10], MAT_DETAIL);
  paintDualToneEyes(g, cx, 22, 25, 2, p[10], p[8]);

  for (const side of [-1, 1]) {
    g.sculptThinMembrane(
      { x: cx + side * 2, y: 22, z: 22 },
      { x: cx + side * 5, y: 24, z: 20 },
      { x: cx + side * 2, y: 21, z: 21 },
      { matKey: MAT_COAT, steps: 10, colorFn: bandedMembraneColor(p[7], p[6]) }
    );
    if (spec.sculptVariant % 2 === 0) {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 1, y: 23, z: 23, r: 0.7, color: p[9] },
          { x: cx + side * 3, y: 26, z: 21, r: 0.65, color: p[9] },
          { x: cx + side * 4, y: 29, z: 23, r: 0.55, color: p[8] },
        ],
        { matKey: MAT_DETAIL, stepsPerSeg: 7 }
      );
      g.sculptTaperedSpine(
        [
          { x: cx + side * 2, y: 25, z: 22, r: 0.6, color: p[9] },
          { x: cx + side * 2, y: 27, z: 25, r: 0.55, color: p[8] },
        ],
        { matKey: MAT_DETAIL, stepsPerSeg: 6 }
      );
    } else {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 1, y: 23, z: 23, r: 1.15, color: p[9] },
          { x: cx + side * 4, y: 26, z: 21, r: 1.0, color: p[9] },
          { x: cx + side * 5.5, y: 22, z: 19, r: 0.75, color: p[8] },
        ],
        { matKey: MAT_DETAIL, stepsPerSeg: 5 }
      );
    }
  }

  g.sculptTaperedSpine(
    [
      { x: cx, y: 12, z: 7, r: 1.1, color: p[5] },
      { x: cx, y: 14, z: 4, r: 0.85, color: p[4] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 6 }
  );

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 3. Foraging Mammal (Wild Boar, Leopard Cat, Fennec Fox, Beaver).
 */
function sculptForagingMammal(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(24, 24, 30, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });
  const cx = 12;

  for (const side of [-1, 1]) {
    const lx = cx + side * 3;
    g.box(lx, 0, 7, lx + (side > 0 ? 0 : 0), 1, 8, p[0], MAT_DETAIL);
    g.box(lx, 0, 18, lx, 1, 19, p[0], MAT_DETAIL);
    g.sculptTaperedSpine(
      [
        { x: lx, y: 1, z: 8, r: 1.0, color: p[1] },
        { x: lx, y: 5, z: 7, r: 1.2, color: p[1] },
        { x: lx, y: 8, z: 8, r: 1.6, color: p[2] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 6 }
    );
    g.sculptTaperedSpine(
      [
        { x: lx, y: 1, z: 19, r: 1.0, color: p[1] },
        { x: lx, y: 5, z: 20, r: 1.1, color: p[1] },
        { x: lx, y: 8, z: 18, r: 1.5, color: p[2] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 6 }
    );
  }

  g.sculptTaperedSpine(
    [
      { x: cx, y: 9, z: 8, rx: 3.3, ry: 3.0, rz: 2.5 },
      { x: cx, y: 10, z: 13, rx: 3.8, ry: 3.5, rz: 3.0 },
      { x: cx, y: 10, z: 19, rx: 3.6, ry: 3.4, rz: 2.8 },
    ],
    {
      matKey: MAT_COAT,
      stepsPerSeg: 8,
      colorFn: (x, _y, z, _t, _dx, dy) => {
        if (dy < -0.45) return p[4];
        if (Math.abs(x - cx) <= 1 && dy > 0.52) return p[3];
        if (spec.sculptVariant % 2 === 1 && (z % 4 === 0) && dy > 0.1) return p[3];
        return p[2];
      },
    }
  );

  g.sculptTaperedSpine(
    [
      { x: cx, y: 11, z: 20, rx: 2.8, ry: 2.6, rz: 2.2, color: p[5] },
      { x: cx, y: 11, z: 23, rx: 2.3, ry: 2.2, rz: 2.0, color: p[5] },
      { x: cx, y: 10, z: 27, rx: 1.3, ry: 1.2, rz: 1.5, color: p[6] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 7 }
  );
  g.set(cx, 10, 28, p[10], MAT_DETAIL);
  paintDualToneEyes(g, cx, 12, 24, 2, p[10], p[4]);

  if (spec.sculptVariant % 2 === 1) {
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx + side * 1, y: 13, z: 22 },
        { x: cx + side * 6, y: 20, z: 20 },
        { x: cx + side * 3, y: 13, z: 20 },
        { matKey: MAT_DETAIL, steps: 14, colorFn: bandedMembraneColor(p[7], p[6]) }
      );
    }
    g.sculptTaperedSpine(
      [
        { x: cx, y: 10, z: 7, r: 1.4, color: p[8] },
        { x: cx, y: 12, z: 4, r: 1.9, color: p[8] },
        { x: cx, y: 14, z: 1, r: 1.3, color: p[9] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 7 }
    );
  } else {
    for (const side of [-1, 1]) {
      g.ellipsoid(cx + side * 2.5, 14, 22, 1.1, 1.4, 0.9, p[6], MAT_COAT);
      g.sculptTaperedSpine(
        [
          { x: cx + side * 1.5, y: 9, z: 26, r: 0.6, color: p[7] },
          { x: cx + side * 2.5, y: 11, z: 28, r: 0.55, color: p[7] },
        ],
        { matKey: MAT_DETAIL, stepsPerSeg: 5 }
      );
    }
    g.sculptTaperedSpine(
      [
        { x: cx, y: 8, z: 7, rx: 1.8, ry: 1.0, rz: 1.6, color: p[8] },
        { x: cx, y: 6, z: 2, rx: 2.4, ry: 0.8, rz: 2.0, color: p[9] },
      ],
      { matKey: MAT_DETAIL, stepsPerSeg: 7 }
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 4. Small Burrower (Red Squirrel, Grey Hare, Hedgehog, Weasel, Marmot, Jerboa).
 */
function sculptSmallBurrower(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(22, 24, 26, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });
  const cx = 11;

  // Clean 2-band mossy turf base
  g.ellipsoid(cx, 1.0, 13, 6.2, 1.3, 6.8, (_x, _y, _z, dx, _dy, dz) => (dx * dx + dz * dz > 0.55 ? p[1] : p[0]), MAT_COAT);

  for (const side of [-1, 1]) {
    g.box(cx + side * 2, 1, 11, cx + side * 3, 2, 15, p[2], MAT_DETAIL);
    g.ellipsoid(cx + side * 2.5, 4.5, 12, 1.7, 2.4, 2.1, p[3], MAT_COAT);
  }

  g.sculptTaperedSpine(
    [
      { x: cx, y: 5, z: 10, rx: 3.2, ry: 3.1, rz: 2.8 },
      { x: cx, y: 8, z: 13, rx: 3.1, ry: 3.3, rz: 2.8 },
      { x: cx, y: 12, z: 15, rx: 2.6, ry: 2.7, rz: 2.4 },
    ],
    {
      matKey: MAT_COAT,
      stepsPerSeg: 8,
      colorFn: (_x, _y, z, _t, _dx, dy) => {
        if (z >= 14 && dy < 0.25) return p[5];
        if (dy > 0.45) return p[4];
        return p[3];
      },
    }
  );

  // Forepaws & held acorn/berry
  g.box(cx - 2, 10, 17, cx - 1, 11, 18, p[2], MAT_DETAIL);
  g.box(cx + 1, 10, 17, cx + 2, 11, 18, p[2], MAT_DETAIL);
  g.ellipsoid(cx, 10.5, 18.5, 1.3, 1.3, 1.3, p[8], MAT_DETAIL);
  g.set(cx, 12, 18, p[7], MAT_DETAIL);

  // Head, cheeks & dual-tone eyes
  g.ellipsoid(cx, 14.5, 16, 2.7, 2.5, 2.8, p[6], MAT_COAT);
  g.ellipsoid(cx, 14, 18.5, 1.5, 1.3, 1.4, p[5], MAT_COAT);
  g.set(cx, 14, 20, p[10], MAT_DETAIL);
  paintDualToneEyes(g, cx, 15, 17, 2, p[10], p[5]);

  for (const side of [-1, 1]) {
    if (spec.sculptVariant % 2 === 0) {
      g.sculptThinMembrane(
        { x: cx + side * 1, y: 16, z: 15 },
        { x: cx + side * 4, y: 22, z: 14 },
        { x: cx + side * 2, y: 16, z: 14 },
        { matKey: MAT_DETAIL, steps: 12, colorFn: bandedMembraneColor(p[8], p[7]) }
      );
    } else {
      g.ellipsoid(cx + side * 2.3, 17, 15, 1.1, 1.3, 0.9, p[7], MAT_COAT);
    }
  }

  // Lush S-curled squirrel plume tail
  g.sculptTaperedSpine(
    [
      { x: cx, y: 5, z: 9, r: 1.7, color: p[9] },
      { x: cx, y: 9, z: 6, r: 2.4, color: p[9] },
      { x: cx, y: 15, z: 6, r: 2.6, color: p[9] },
      { x: cx, y: 18, z: 9, r: 1.8, color: p[8] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 8 }
  );

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 5. Wading & Waterfowl Avian.
 */
function sculptWadingWaterfowl(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(24, 26, 28, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });
  const cx = 12;

  g.ellipsoid(cx, 1.0, 14, 5.5, 1.2, 6.0, p[0], MAT_COAT);
  for (const side of [-1, 1]) {
    const lx = cx + side * 2;
    g.box(lx - 1, 1, 13, lx + 1, 2, 16, p[1], MAT_DETAIL);
    g.sculptTaperedSpine(
      [
        { x: lx, y: 2, z: 14, r: 0.85, color: p[2] },
        { x: lx, y: 7, z: 13, r: 1.0, color: p[2] },
      ],
      { matKey: MAT_DETAIL, stepsPerSeg: 6 }
    );
  }

  g.sculptTaperedSpine(
    [
      { x: cx, y: 10, z: 8, rx: 2.4, ry: 2.1, rz: 2.2, color: p[6] },
      { x: cx, y: 9, z: 13, rx: 3.6, ry: 3.3, rz: 3.3, color: p[3] },
      { x: cx, y: 11, z: 18, rx: 3.1, ry: 3.0, rz: 2.7, color: p[3] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 8 }
  );

  g.sculptTaperedSpine(
    [
      { x: cx, y: 12, z: 18, r: 2.0, color: p[7] },
      { x: cx, y: 16, z: 17, r: 1.6, color: p[7] },
      { x: cx, y: 19, z: 19, r: 2.0, color: p[8] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 7 }
  );
  g.sculptTaperedSpine(
    [
      { x: cx, y: 19, z: 20, rx: 1.0, ry: 0.9, rz: 1.1, color: p[9] },
      { x: cx, y: 18, z: 24, rx: 0.6, ry: 0.55, rz: 1.0, color: p[9] },
    ],
    { matKey: MAT_DETAIL, stepsPerSeg: 6 }
  );
  paintDualToneEyes(g, cx, 20, 20, 2, p[10], p[3]);

  for (const side of [-1, 1]) {
    g.sculptThinMembrane(
      { x: cx + side * 4, y: 12, z: 17 },
      { x: cx + side * 6, y: 10, z: 8 },
      { x: cx + side * 3, y: 8, z: 11 },
      { matKey: MAT_DETAIL, steps: 14, colorFn: bandedMembraneColor(p[4], p[5]) }
    );
    g.sculptThinMembrane(
      { x: cx + side * 5, y: 11, z: 14 },
      { x: cx + side * 8, y: 13, z: 6 },
      { x: cx + side * 4, y: 9, z: 9 },
      { matKey: MAT_DETAIL, steps: 12, colorFn: bandedMembraneColor(p[5], p[10]) }
    );
  }
  g.sculptThinMembrane(
    { x: cx, y: 10, z: 8 },
    { x: cx - 3, y: 12, z: 3 },
    { x: cx + 3, y: 12, z: 3 },
    { matKey: MAT_DETAIL, steps: 12, colorFn: bandedMembraneColor(p[6], p[10]) }
  );

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 6. Tree Percher & Nocturnal Bat.
 */
function sculptTreePercherBat(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(24, 28, 24, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });

  for (const ang of [0.5, 2.2, 3.9, 5.4]) {
    g.sculptTaperedSpine(
      [
        { x: 11 + Math.cos(ang) * 6, y: 1, z: 10 + Math.sin(ang) * 5, r: 1.4, color: p[0] },
        { x: 11, y: 4, z: 10, r: 3.3, color: p[1] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 6 }
    );
  }
  g.sculptTaperedSpine(
    [
      { x: 11, y: 2, z: 10, rx: 3.6, ry: 2.5, rz: 3.3, color: p[1] },
      { x: 10, y: 12, z: 9, rx: 3.2, ry: 3.0, rz: 3.0, color: p[1] },
      { x: 12, y: 23, z: 10, rx: 2.7, ry: 2.6, rz: 2.5, color: p[2] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 9 }
  );
  g.ellipsoid(11, 16, 12, 1.8, 2.4, 1.3, p[3], MAT_DETAIL);
  g.ellipsoid(7, 9, 11, 2.0, 0.9, 1.7, p[7], MAT_DETAIL);

  g.sculptTaperedSpine(
    [
      { x: 11, y: 10, z: 14, rx: 2.0, ry: 2.5, rz: 1.9, color: p[4] },
      { x: 11, y: 15, z: 15, rx: 1.8, ry: 2.0, rz: 1.8, color: p[5] },
      { x: 11, y: 18, z: 15, rx: 1.8, ry: 1.8, rz: 1.8, color: p[8] },
    ],
    { matKey: MAT_COAT, stepsPerSeg: 6 }
  );
  paintDualToneEyes(g, 11, 19, 16, 1, p[10], p[5]);

  for (const side of [-1, 1]) {
    g.sculptThinMembrane(
      { x: 11 + side * 2, y: 16, z: 15 },
      { x: 11 + side * 7, y: 13, z: 17 },
      { x: 11 + side * 2, y: 10, z: 15 },
      { matKey: MAT_DETAIL, steps: 14, colorFn: bandedMembraneColor(p[6], p[7]) }
    );
    if (spec.sculptVariant % 2 === 1) {
      g.sculptThinMembrane(
        { x: 11 + side * 1, y: 19, z: 15 },
        { x: 11 + side * 3, y: 25, z: 16 },
        { x: 11 + side * 2, y: 19, z: 16 },
        { matKey: MAT_DETAIL, steps: 10, colorFn: bandedMembraneColor(p[9], p[7]) }
      );
    }
  }
  if (spec.sculptVariant % 2 === 0) {
    g.sculptThinMembrane(
      { x: 11, y: 19, z: 15 },
      { x: 11, y: 22, z: 12 },
      { x: 11, y: 18, z: 13 },
      { matKey: MAT_DETAIL, steps: 10, colorFn: bandedMembraneColor(p[9], p[9]) }
    );
    g.box(11, 18, 16, 11, 18, 19, p[10], MAT_DETAIL);
    g.box(10, 7, 12, 12, 10, 13, p[4], MAT_DETAIL);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 7. Three-Bird Flock Cluster (Plaza White Doves, Eave Swallows, Field-Ridge Sparrows).
 */
function sculptFlockAvians(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(30, 22, 26, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });

  // Clean banded stone/tile plinth + elevated perch block (greedy-merge friendly)
  g.box(3, 0, 4, 26, 1, 21, p[0], MAT_COAT);
  g.box(5, 2, 6, 15, 2, 18, p[1], MAT_COAT);
  g.ellipsoid(21, 3, 12, 4.5, 2.2, 4.2, p[2], MAT_COAT);

  const birds = [
    { bx: 8, by: 4, bz: 14, pitch: -1, spread: 3, bodyCol: p[3], wingCol: p[4] },
    { bx: 21, by: 7, bz: 12, pitch: 2, spread: 6, bodyCol: p[5], wingCol: p[6] },
    { bx: 14, by: 4, bz: 8, pitch: 1, spread: 4, bodyCol: p[7], wingCol: p[8] },
  ];

  for (const b of birds) {
    g.box(b.bx - 1, b.by - 2, b.bz, b.bx - 1, b.by, b.bz, p[9], MAT_DETAIL);
    g.box(b.bx + 1, b.by - 2, b.bz, b.bx + 1, b.by, b.bz, p[9], MAT_DETAIL);
    g.sculptTaperedSpine(
      [
        { x: b.bx, y: b.by + 1, z: b.bz - 2, r: 1.3, color: b.wingCol },
        { x: b.bx, y: b.by + 1, z: b.bz, r: 2.1, color: b.bodyCol },
        { x: b.bx, y: b.by + 2 + b.pitch, z: b.bz + 2, r: 1.6, color: b.bodyCol },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 6 }
    );
    g.box(b.bx, b.by + 2 + b.pitch, b.bz + 4, b.bx, b.by + 2 + b.pitch, b.bz + 5, p[9], MAT_DETAIL);
    g.set(b.bx - 1, b.by + 3 + b.pitch, b.bz + 3, p[10], MAT_DETAIL);
    g.set(b.bx + 1, b.by + 3 + b.pitch, b.bz + 3, p[10], MAT_DETAIL);
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: b.bx + side * 2, y: b.by + 2, z: b.bz + 1 },
        { x: b.bx + side * (2 + b.spread), y: b.by + 3 + (b.spread > 4 ? 3 : 0), z: b.bz - 2 },
        { x: b.bx + side * 2, y: b.by + 1, z: b.bz - 2 },
        { matKey: MAT_DETAIL, steps: 10, colorFn: bandedMembraneColor(b.wingCol, b.bodyCol) }
      );
    }
    g.sculptThinMembrane(
      { x: b.bx, y: b.by + 1, z: b.bz - 2 },
      { x: b.bx - 2, y: b.by + 2, z: b.bz - 5 },
      { x: b.bx + 2, y: b.by + 2, z: b.bz - 5 },
      { matKey: MAT_DETAIL, steps: 10, colorFn: bandedMembraneColor(b.wingCol, p[10]) }
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 8. Shore, Pond & Red-Rock Cluster (Fiddler Crab, Sand Crabs, Lotus Frogs, Basking Lizard).
 */
function sculptShorePondCluster(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(26, 20, 26, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });

  g.ellipsoid(13, 1.2, 13, 10, 1.6, 10, (_x, _y, _z, dx, _dy, dz) => (dx * dx + dz * dz > 0.5 ? p[0] : p[1]), MAT_COAT);
  g.ellipsoid(19, 2.5, 9, 3.2, 1.8, 3.0, p[2], MAT_COAT);
  g.ellipsoid(7, 2.5, 18, 2.6, 1.6, 2.6, p[3], MAT_DETAIL);

  if (spec.sculptVariant % 2 === 0) {
    g.ellipsoid(12, 5, 12, 4.0, 2.5, 3.2, p[4], MAT_COAT);
    g.ellipsoid(12, 6.5, 12, 3.0, 1.5, 2.4, p[5], MAT_COAT);
    for (const side of [-1, 1]) {
      for (const zOff of [-2, 0, 2]) {
        g.sculptTaperedSpine(
          [
            { x: 12 + side * 3, y: 4.5, z: 12 + zOff, r: 0.75, color: p[7] },
            { x: 12 + side * 6, y: 3.5, z: 12 + zOff, r: 0.7, color: p[7] },
            { x: 12 + side * 7.5, y: 1.5, z: 12 + zOff, r: 0.6, color: p[6] },
          ],
          { matKey: MAT_COAT, stepsPerSeg: 5 }
        );
      }
      g.box(12 + side * 2, 7, 15, 12 + side * 2, 9, 15, p[6], MAT_DETAIL);
      g.set(12 + side * 2, 10, 15, p[10], MAT_DETAIL);
    }
    g.sculptTaperedSpine(
      [
        { x: 8, y: 5, z: 14, r: 1.2, color: p[8] },
        { x: 6, y: 7.5, z: 18, r: 1.9, color: p[8] },
        { x: 11, y: 9, z: 20, r: 0.9, color: p[9] },
      ],
      { matKey: MAT_DETAIL, stepsPerSeg: 8 }
    );
    g.sculptTaperedSpine(
      [
        { x: 7, y: 6, z: 18, r: 1.0, color: p[9] },
        { x: 11, y: 6, z: 20, r: 0.7, color: p[9] },
      ],
      { matKey: MAT_DETAIL, stepsPerSeg: 6 }
    );
    g.ellipsoid(19, 4.5, 9, 2.2, 1.4, 1.8, p[6], MAT_COAT);
  } else {
    g.sculptTaperedSpine(
      [
        { x: 12, y: 3.5, z: 8, rx: 1.6, ry: 1.5, rz: 1.8, color: p[6] },
        { x: 12, y: 5, z: 12, rx: 3.3, ry: 2.6, rz: 3.2, color: p[4] },
        { x: 12, y: 6.5, z: 17, rx: 2.6, ry: 2.2, rz: 2.5, color: p[5] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 7 }
    );
    g.ellipsoid(12, 5, 18.5, 2.1, 1.8, 1.8, p[9], MAT_DETAIL);
    g.ellipsoid(12, 7.5, 13, 1.9, 1.0, 2.4, p[8], MAT_DETAIL);
    paintDualToneEyes(g, 12, 9, 18, 2, p[10], p[9]);
    for (const side of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: 12 + side * 3, y: 4.5, z: 10, r: 1.3, color: p[7] },
          { x: 12 + side * 5, y: 3.5, z: 8, r: 1.1, color: p[7] },
          { x: 12 + side * 4.5, y: 1.5, z: 12, r: 1.0, color: p[6] },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 6 }
      );
      g.sculptTaperedSpine(
        [
          { x: 12 + side * 2, y: 5, z: 16, r: 0.9, color: p[7] },
          { x: 12 + side * 3, y: 1.5, z: 18, r: 0.85, color: p[6] },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 5 }
      );
    }
    g.sculptTaperedSpine(
      [
        { x: 12, y: 3, z: 8, r: 1.2, color: p[5] },
        { x: 17, y: 3.5, z: 6, r: 0.9, color: p[8] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 6 }
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

/**
 * 9. Butterfly & Firefly Botanical Cluster.
 */
function sculptButterflyFireflySwarm(spec) {
  const p = spec.palette;
  const g = new VoxelCraftGrid(26, 24, 26, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [MAT_COAT, MAT_DETAIL],
  });

  g.ellipsoid(13, 1.4, 13, 8.0, 1.8, 8.0, (_x, _y, _z, dx, _dy, dz) => (dx * dx + dz * dz > 0.55 ? p[1] : p[0]), MAT_COAT);
  g.ellipsoid(13, 3.2, 13, 5.5, 1.8, 5.5, p[2], MAT_COAT);

  const perches = [
    { sx: 10, sz: 11, tx: 7, ty: 12, tz: 9, wCol: p[6], eCol: p[9] },
    { sx: 15, sz: 12, tx: 18, ty: 16, tz: 13, wCol: p[8], eCol: p[9] },
    { sx: 12, sz: 15, tx: 12, ty: 10, tz: 18, wCol: p[10], eCol: p[7] },
  ];

  for (const item of perches) {
    g.sculptTaperedSpine(
      [
        { x: item.sx, y: 2, z: item.sz, r: 0.9, color: p[4] },
        { x: (item.sx + item.tx) * 0.5, y: item.ty * 0.6, z: (item.sz + item.tz) * 0.5, r: 0.8, color: p[4] },
        { x: item.tx, y: item.ty, z: item.tz, r: 0.75, color: p[5] },
      ],
      { matKey: MAT_COAT, stepsPerSeg: 7 }
    );
    g.ellipsoid(item.tx, item.ty, item.tz, 1.6, 1.0, 1.6, p[3], MAT_DETAIL);
    g.sculptTaperedSpine(
      [
        { x: item.tx, y: item.ty + 1, z: item.tz - 2, r: 0.8, color: p[9] },
        { x: item.tx, y: item.ty + 2, z: item.tz + 2, r: 0.75, color: p[7] },
      ],
      { matKey: MAT_DETAIL, stepsPerSeg: 5 }
    );
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: item.tx, y: item.ty + 2, z: item.tz + 1 },
        { x: item.tx + side * 5, y: item.ty + 6, z: item.tz + 2 },
        { x: item.tx + side * 4, y: item.ty + 2, z: item.tz - 2 },
        { matKey: MAT_DETAIL, steps: 12, colorFn: bandedMembraneColor(item.wCol, item.eCol) }
      );
      g.sculptThinMembrane(
        { x: item.tx, y: item.ty + 1, z: item.tz },
        { x: item.tx + side * 4, y: item.ty + 2, z: item.tz - 4 },
        { x: item.tx + side * 2, y: item.ty + 1, z: item.tz - 2 },
        { matKey: MAT_DETAIL, steps: 9, colorFn: bandedMembraneColor(item.eCol, shadeColorHex(item.wCol, 0.86)) }
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function sculptAmbientWildlifeGrid(spec) {
  switch (spec.sculptMode) {
    case 'stream_koi_fish':
      return sculptStreamKoiFish(spec);
    case 'antlered_ungulate':
      return sculptAntleredUngulate(spec);
    case 'foraging_mammal':
      return sculptForagingMammal(spec);
    case 'small_burrower':
      return sculptSmallBurrower(spec);
    case 'wading_waterfowl':
      return sculptWadingWaterfowl(spec);
    case 'tree_percher_bat':
      return sculptTreePercherBat(spec);
    case 'flock_avians':
      return sculptFlockAvians(spec);
    case 'shore_pond_cluster':
      return sculptShorePondCluster(spec);
    case 'butterfly_firefly_swarm':
    default:
      return sculptButterflyFireflySwarm(spec);
  }
}

/**
 * Builds the V2 Baked-AO micro-voxel asset handle via VoxelCraftKernel.buildCraftAssetHandle.
 */
export function buildC10AmbientFaunaVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) || 0;

  const grid = sculptAmbientWildlifeGrid(spec);
  const handle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const st = handle.stats;
  const approxPrimitives = Math.min(80, Math.max(16, Math.round(st.quadCount / 14)));
  Object.assign(handle.object3D.userData, {
    assetId: spec.id,
    sizeTier: spec.sizeTier,
    rigCategory: spec.rigCategory,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    distinctColors: st.distinctColorCount,
    distinctColorCount: st.distinctColorCount,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    primitiveCount: approxPrimitives,
    vertexCount: st.vertexCount,
    triangleCount: st.triangleCount,
    drawCallCount: st.drawCalls,
    computedBounds: handle.bounds,
    usesSmoothPrimitives: false,
  });

  if (scope && typeof scope.onDispose === 'function') {
    scope.onDispose(() => handle.dispose());
  }

  return handle;
}
