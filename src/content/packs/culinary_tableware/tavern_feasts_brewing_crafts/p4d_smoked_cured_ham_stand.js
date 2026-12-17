/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_smoked_cured_ham_stand.js
 * Session 5 Phase 4 - Wave P4F30 (Smoked Cured Ham Stand).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_smoked_cured_ham_stand` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Sturdy dark-walnut jamonero carving stand with beveled base slab, angled
 *   support arm, forged iron V-cradle, and forged iron hoof clamp collar with
 *   thumbscrew (`matte_voxel` + `metallic_forged`), grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1.
 * - Cradles an angled whole smoked cured leg of ham featuring dark smoky rind,
 *   golden cured fat border, dark hoof tip, and a freshly carved flat upper
 *   saddle exposing glistening ruby-rose marbled ham (`glazed_ceramic` +
 *   `translucent_crystal`).
 * - Accompanied on the walnut base by a small porcelain plate holding thin
 *   curled shaved ham slices and a long slender forged steel carving knife.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_smoked_cured_ham_stand';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.007;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 44;
const GRID_D = 42;
const CX = 34;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '熏制火腿切片架',
  nameEn: 'Smoked Cured Ham Stand',
  category: 'small_prop',
  subCategory: 'culinary_tavern_centerpiece',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.160 }),
  serving: Object.freeze({ portions: 12, style: 'jamonero_carving_stand' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'ham', 'jamonero', 'carving_stand', 'charcuterie', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.24, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.24, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the sturdy dark-walnut jamonero carving stand with beveled base,
 * angled hoof-support arm, forged iron V-cradle, and forged iron hoof clamp
 * collar with T-handle thumbscrew (`gy = 0..31`), grounded flush at gy = 0.
 */
function buildJamoneroStand(g, pal, isLod1) {
  // Heavy beveled walnut base slab (`gy = 0..3`)
  const halfW = 27;
  const halfD = 14;
  const cornerR = 2.6;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const cx = Math.max(0, Math.abs(dx) - (halfW - cornerR));
      const cz = Math.max(0, Math.abs(dz) - (halfD - cornerR));
      if (Math.hypot(cx, cz) > cornerR) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isOuter = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1;

      for (let y = 0; y <= 3; y += 1) {
        if (y === 3 && isOuter) continue; // beveled upper edge
        if (!inBounds(x, y, z)) continue;
        const grain = ((dz + 16) % 5 === 0);
        const col = isOuter
          ? pal.walnutEdge(x, y, z)
          : grain
            ? pal.walnutGrain(x, y, z)
            : pal.walnutMain(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Four brass corner anchor bolts on base (`gy = 3`)
  if (!isLod1) {
    for (const [bx, bz] of [[-24, -11], [24, -11], [-24, 11], [24, 11]]) {
      const x = CX + bx;
      const z = CZ + bz;
      if (inBounds(x, 3, z)) {
        g.set(x, 3, z, pal.brassBolster(x, 3, z), 'metallic_forged');
      }
    }
  }

  // Tall angled dark-walnut support arm on the right (`gy = 4..23`)
  const armZ = CZ - 2;
  for (let y = 4; y <= 23; y += 1) {
    const t = (y - 4) / 19;
    const armX = Math.round(CX + 21 - t * 3.5);
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const x = armX + dx;
        const z = armZ + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, Math.abs(dx) === 2 ? pal.walnutEdge(x, y, z) : pal.walnutMain(x, y, z), 'matte_voxel');
      }
    }
  }

  // Diagonal walnut support gusset bracing the arm (`gy = 4..12`)
  for (let y = 4; y <= 12; y += 1) {
    const span = Math.round((12 - y) * 0.75);
    for (let dx = 0; dx <= span; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const x = CX + 19 - dx;
        const z = armZ + dz;
        if (inBounds(x, y, z)) {
          g.set(x, y, z, pal.walnutEdge(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // Forged iron hoof clamp collar atop the walnut arm (`gy = 22..29`, `metallic_forged`)
  const clampX = CX + 17;
  const clampY = 25;
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r < 2.4 || r > 4.2) continue;
      for (let dx = -2; dx <= 2; dx += 1) {
        const x = clampX + dx;
        const y = clampY + dy;
        const z = armZ + dz;
        if (!inBounds(x, y, z)) continue;
        const col = Math.abs(dx) === 2 ? pal.ironHighlight(x, y, z) : pal.ironDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Forged iron T-handle tightening thumbscrew above the hoof collar (`gy = 29..32`)
  for (let y = 29; y <= 31; y += 1) {
    if (inBounds(clampX, y, armZ)) {
      g.set(clampX, y, armZ, pal.ironHighlight(clampX, y, armZ), 'metallic_forged');
    }
  }
  for (let dz = -3; dz <= 3; dz += 1) {
    if (inBounds(clampX, 32, armZ + dz)) {
      g.set(clampX, 32, armZ + dz, pal.ironHighlight(clampX, 32, armZ + dz), 'metallic_forged');
    }
  }

  // Left-side forged iron V-cradle supporting the plump rump end (`gy = 4..12`)
  const cradleX = CX - 16;
  // Vertical iron post (`gy = 4..9`)
  for (let y = 4; y <= 9; y += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (inBounds(cradleX + dx, y, armZ + dz)) {
          g.set(cradleX + dx, y, armZ + dz, pal.ironDark(cradleX + dx, y, armZ + dz), 'metallic_forged');
        }
      }
    }
  }
  // U/V-shaped forged iron cradle prongs (`gy = 9..13`)
  for (let dz = -6; dz <= 6; dz += 1) {
    const lift = Math.round(Math.abs(dz) * 0.55);
    const y = 9 + lift;
    for (let dx = -1; dx <= 1; dx += 1) {
      if (inBounds(cradleX + dx, y, armZ + dz)) {
        g.set(cradleX + dx, y, armZ + dz, pal.ironHighlight(cradleX + dx, y, armZ + dz), 'metallic_forged');
      }
      if (inBounds(cradleX + dx, y - 1, armZ + dz)) {
        g.set(cradleX + dx, y - 1, armZ + dz, pal.ironDark(cradleX + dx, y - 1, armZ + dz), 'metallic_forged');
      }
    }
  }
}

/**
 * Builds the angled whole smoked cured leg of ham cradled across the stand
 * (`gy = 10..30`), with dark smoky rind, golden fat border, dark cloven hoof
 * tip, and a glistening ruby-rose carved upper meat saddle.
 */
function buildSmokedCuredHam(g, pal, isLod1) {
  const hamZ = CZ - 2;
  // Ham spine runs from plump left rump (x = CX - 22, y = 14) to right hoof tip (x = CX + 27, y = 28)
  const xStart = CX - 22;
  const xEnd = CX + 27;
  const spanX = xEnd - xStart;

  for (let i = 0; i <= spanX; i += 1) {
    const t = i / spanX; // 0 = plump rump, 1 = hoof tip
    const cx = xStart + i;
    const cy = 14.5 + t * 13.5;

    // Authentic pear-shaped jamon leg cross-section radius profile
    let ry;
    let rz;
    if (t < 0.14) {
      const u = t / 0.14;
      ry = 3.2 + Math.sin(u * Math.PI * 0.5) * 4.4;
      rz = 3.0 + Math.sin(u * Math.PI * 0.5) * 4.6;
    } else if (t < 0.55) {
      const u = (t - 0.14) / 0.41;
      ry = 7.6 - u * 2.4;
      rz = 7.6 - u * 2.8;
    } else if (t < 0.86) {
      const u = (t - 0.55) / 0.31;
      ry = 5.2 - u * 2.8;
      rz = 4.8 - u * 2.5;
    } else {
      // Narrow ankle tapering into cured dark trotter hoof
      const u = (t - 0.86) / 0.14;
      ry = 2.4 - u * 0.6;
      rz = 2.3 - u * 0.5;
    }

    const isHoof = t >= 0.88;
    const inCarveZone = t >= 0.18 && t <= 0.62;
    // Flat horizontal-ish carving saddle cut across the upper face of the plump belly
    const carveCutY = Math.round(cy + ry * 0.36);

    const ryInt = Math.ceil(ry) + 1;
    const rzInt = Math.ceil(rz) + 1;
    for (let dy = -ryInt; dy <= ryInt; dy += 1) {
      for (let dz = -rzInt; dz <= rzInt; dz += 1) {
        const ell = (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (ell > 1.0) continue;

        const x = cx;
        const y = Math.round(cy + dy);
        const z = hamZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Cut away the carved top saddle to reveal glistening ruby-rose ham meat
        if (inCarveZone && y > carveCutY) continue;

        if (isHoof) {
          g.set(x, y, z, pal.hoofDark(x, y, z), 'matte_voxel');
          continue;
        }

        const isCarvedFace = inCarveZone && y >= carveCutY - 1;
        if (isCarvedFace) {
          const edgeRatio = Math.abs(dz) / Math.max(1, rz);
          const isFatRim = edgeRatio > 0.72 || t < 0.21 || t > 0.59;
          const isMarbling = !isLod1 && ((x * 17 + z * 29 + y * 13) % 7 === 0);
          const isOilSheen = !isLod1 && y === carveCutY && edgeRatio < 0.65 && ((x * 11 + z * 19) & 3) === 0;

          if (isFatRim) {
            g.set(x, y, z, pal.hamFatCream(x, y, z), 'glazed_ceramic');
          } else if (isOilSheen) {
            g.set(x, y, z, pal.hamSheenRuby(x, y, z), 'translucent_crystal');
          } else if (isMarbling) {
            g.set(x, y, z, pal.hamFatCream(x, y, z), 'glazed_ceramic');
          } else {
            g.set(x, y, z, pal.hamRubyMeat(x, y, z), 'glazed_ceramic');
          }
          continue;
        }

        // Exterior smoked cured rind with warm golden-brown fat sheen near upper shoulder
        const isSmokyCrust = dy < 0 || ell > 0.75;
        const col = isSmokyCrust ? pal.rindSmokedDark(x, y, z) : pal.rindAmber(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Builds the small porcelain plate resting on the walnut base below the carved
 * ham saddle (`gy = 4..8`), holding thin curled shaved ruby-rose ham slices.
 */
function buildPorcelainPlateWithSlices(g, pal, isLod1) {
  const px = CX - 2;
  const pz = CZ + 7;

  // Small cream porcelain plate (`gy = 4..6`)
  lathe(
    g,
    px,
    pz,
    [
      [4, 5.4],
      [5, 6.8],
    ],
    pal.porcelainWhite,
    'glazed_ceramic',
  );
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 5.8 || r > 7.2) continue;
      const x = px + dx;
      const z = pz + dz;
      if (inBounds(x, 6, z)) {
        const isRimAccent = !isLod1 && r >= 6.6;
        g.set(
          x,
          6,
          z,
          isRimAccent ? pal.plateSlateRim(x, 6, z) : pal.porcelainWhite(x, 6, z),
          'glazed_ceramic',
        );
      }
    }
  }

  // Four thin curled shaved ham slices fanned onto the plate (`gy = 6..8`)
  const slices = [
    { ox: px - 3, oz: pz - 1, yaw: -0.35 },
    { ox: px - 1, oz: pz + 1, yaw: -0.10 },
    { ox: px + 2, oz: pz, yaw: 0.22 },
    { ox: px + 3, oz: pz + 2, yaw: 0.50 },
  ];

  for (let idx = 0; idx < slices.length; idx += 1) {
    const sl = slices[idx];
    const cosY = Math.cos(sl.yaw);
    const sinY = Math.sin(sl.yaw);
    for (let s = -3; s <= 3; s += 1) {
      const curlY = Math.abs(s) >= 2 ? 1 : 0;
      for (let w = -1; w <= 1; w += 1) {
        const x = Math.round(sl.ox + s * cosY - w * sinY);
        const z = Math.round(sl.oz + s * sinY + w * cosY);
        const y = 6 + curlY + (idx % 2 === 1 && s >= 0 ? 1 : 0);
        if (!inBounds(x, y, z)) continue;

        if (w === 1 && Math.abs(s) >= 2) {
          g.set(x, y, z, pal.hamSheenRuby(x, y, z), 'translucent_crystal');
        } else if (w === -1) {
          g.set(x, y, z, pal.hamFatCream(x, y, z), 'glazed_ceramic');
        } else {
          g.set(x, y, z, pal.hamRubyMeat(x, y, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Builds the long slender forged steel jamonero carving knife resting along
 * the back edge of the dark-walnut base (`gy = 4..5`, `metallic_forged` +
 * `matte_voxel`).
 */
function buildLongCarvingKnife(g, pal) {
  const kz = CZ - 10;
  // Riveted walnut handle (dx = -23..-13), brass bolster (-12..-11), long slender steel blade (-10..+16)
  for (let dx = -23; dx <= 16; dx += 1) {
    const x = CX + dx;
    if (dx <= -13) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = kz + dz;
        for (let y = 4; y <= 5; y += 1) {
          if (!inBounds(x, y, z)) continue;
          const isRivet = y === 5 && dz === 0 && (dx === -21 || dx === -18 || dx === -15);
          g.set(
            x,
            y,
            z,
            isRivet ? pal.brassBolster(x, y, z) : pal.handleDark(x, y, z),
            isRivet ? 'metallic_forged' : 'matte_voxel',
          );
        }
      }
    } else if (dx <= -11) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = kz + dz;
        for (let y = 4; y <= 5; y += 1) {
          if (inBounds(x, y, z)) {
            g.set(x, y, z, pal.brassBolster(x, y, z), 'metallic_forged');
          }
        }
      }
    } else {
      // Long narrow flexible forged steel carving blade tapering cleanly to tip
      const halfW = dx <= 12 ? 1 : 0;
      for (let dz = 0; dz <= halfW; dz += 1) {
        const z = kz + dz;
        if (inBounds(x, 4, z)) {
          const col = dz === 0 ? pal.steelHoned(x, 4, z) : pal.steelSpine(x, 4, z);
          g.set(x, 4, z, col, 'metallic_forged');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    walnutMain: paint('timber', 0x5c3923),
    walnutGrain: paint('endgrain', 0x452918),
    walnutEdge: paint('endgrain', 0x382012),
    ironDark: paint('metal', 0x26292e),
    ironHighlight: paint('metal', 0x484e57),
    brassBolster: paint('metal', 0xc99c3c),
    steelSpine: paint('metal', 0x9aa3ad),
    steelHoned: paint('metal', 0xcfd6de),
    handleDark: paint('endgrain', 0x362014),
    rindSmokedDark: paint('plaster', 0x5c301c),
    rindAmber: paint('timber', 0x8c5228),
    hoofDark: paint('ashlar', 0x221b18),
    hamRubyMeat: paint('glaze', 0x8f1d27),
    hamSheenRuby: paint('glaze', 0xc43640),
    hamFatCream: paint('glaze', 0xf3e4d0),
    porcelainWhite: paint('glaze', 0xf3f0e8),
    plateSlateRim: paint('glaze', 0x4f6478),
  };

  // 1. Sturdy dark-walnut jamonero carving stand grounded at gy = 0
  buildJamoneroStand(g, pal, isLod1);

  // 2. Angled whole smoked cured leg of ham with carved ruby-rose saddle
  buildSmokedCuredHam(g, pal, isLod1);

  // 3. Small porcelain plate with thin curled shaved ham slices
  buildPorcelainPlateWithSlices(g, pal, isLod1);

  // 4. Long slender forged steel carving knife along the base
  buildLongCarvingKnife(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.195, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.195, y: 0.235, z: 0.105 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '熏制火腿切片架',
  nameEn: 'Smoked Cured Ham Stand',
  lore: '厚重深色胡桃木火腿切片架配锻铁V形托架与旋钮蹄踝铁箍，斜架着一整条烟熏熟成带蹄火腿，深褐烟熏表皮上方片出晶莹油亮的宝石红大理石纹切面，下方白瓷小盘盛有现片卷曲薄火腿片，底座沿边静置一把细长锻钢片肉长刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'ham', 'jamonero', 'carving_stand', 'feast']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
