/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_waxsealed_smoked_jerky.js
 * Session 5 Phase 4 (Wave P4F18 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_waxsealed_smoked_jerky` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Wax-Sealed Smoked Jerky (封蜡烟熏肉干袋):
 * - Beveled cedar trail board with carved handle tab strictly grounded at y = 0
 *   (`plaster`), holding a rugged oiled-parchment ration pouch bound with
 *   hemp twine and stamped with a bright crimson embossed wax seal
 *   (`glaze`), alongside a fanned bundle of dark burgundy-brown
 *   peppered smoked beef jerky strips tied with twine (`plaster`) and a
 *   tiny open pewter spice tin with cracked peppercorns and tilted lid
 *   (`forged_metal`).
 */

import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_waxsealed_smoked_jerky';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '封蜡烟熏肉干袋',
  category: 'small_prop',
  subCategory: 'culinary_snack',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.068 }),
  serving: Object.freeze({ portions: 3, style: 'trail_ration_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['snack', 'jerky', 'ration', 'pouch', 'wax_seal', 'board', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.1, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.1, 0.26]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              const score = dy === 0 ? (2 - oy) : (oy + 1);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the beveled cedar trail board strictly grounded at gy = 0 (`plaster`),
 * complete with a carved short handle tab and lanyard hole on the left end.
 */
function buildCedarTrailBoard(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 0.8 : 0.0;
    for (let z = 4; z <= GRID_D - 5; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const dMain = roundedRectSDF(x, z, 33, 23, 25.0 - inset, 16.5 - inset, 3.2);
        const dHandle = roundedRectSDF(x, z, 6.5, 23, 4.2 - inset * 0.5, 5.2 - inset * 0.5, 2.2);
        const inBoard = dMain <= 0 || dHandle <= 0;
        if (!inBoard) continue;

        // Carved round lanyard hole in the cedar handle tab
        if (Math.hypot(x - 5.2, z - 23) <= 1.45) continue;

        const isBevel = Math.min(dMain, dHandle) >= -1.2;
        let col = pal.cedarMid(x, y, z);
        if (y === 0 || isBevel) {
          col = pal.cedarDark(x, y, z);
        } else if ((z + Math.floor(Math.sin(x * 0.16) * 2)) % 4 === 0) {
          col = pal.cedarGrain(x, y, z);
        } else if (hash3D(x, y, z, 11) > 0.72) {
          col = pal.cedarLight(x, y, z);
        }
        g.set(x, y, z, col);
      }
    }
  }
}

/**
 * Stamps the rugged oiled-parchment ration pouch folded shut, tied with hemp
 * twine (`plaster`), and stamped with a bright crimson embossed wax seal
 * (`glaze`).
 */
function buildWaxSealedRationPouch(g, pal) {
  const cx = 21.5;
  const cz = 22.5;
  const yaw = -0.14;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  const halfU = 8.4;
  const halfV = 11.4;

  // Pillowed oiled-parchment pouch body (gy = 3..9)
  for (let v = -12; v <= 12; v += 1) {
    for (let u = -9; u <= 9; u += 1) {
      if (Math.abs(u) > halfU || Math.abs(v) > halfV) continue;

      const nu = Math.abs(u) / halfU;
      const nv = Math.abs(v) / halfV;
      // Softly pillowed pouch height: thicker in middle, pinched at folded seams
      const bulge = Math.sqrt(Math.max(0.08, (1 - nu * nu * 0.72) * (1 - nv * nv * 0.68)));
      const maxDy = Math.max(2, Math.round(6.6 * bulge));

      const gx = Math.round(cx + u * cosY - v * sinY);
      const gz = Math.round(cz + u * sinY + v * cosY);
      if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2) continue;

      // Triangular envelope flap crease on the top surface
      const flapLine = -3.0 + Math.abs(u) * 0.78;
      const isFlapEdge = Math.abs(v - flapLine) <= 0.75;
      const isTwine = Math.abs(u) <= 0.7 || Math.abs(v - 1.0) <= 0.7;

      for (let dy = 0; dy <= maxDy; dy += 1) {
        const gy = 3 + dy;
        if (gy >= GRID_H - 1) continue;
        const isSurface = dy === maxDy || nu >= 0.88 || nv >= 0.90;

        let col;
        if (isSurface && isTwine) {
          col = (gx + gz) % 2 === 0 ? pal.twineLight(gx, gy, gz) : pal.twineDark(gx, gy, gz);
        } else if (dy === maxDy && isFlapEdge) {
          col = pal.pouchFold(gx, gy, gz);
        } else if (dy === maxDy && v < flapLine) {
          col = pal.pouchLight(gx, gy, gz);
        } else {
          const crinkle = hash3D(gx, gy, gz, 19);
          col = crinkle > 0.62 ? pal.pouchLight(gx, gy, gz) : (crinkle < 0.25 ? pal.pouchFold(gx, gy, gz) : pal.pouchMid(gx, gy, gz));
        }
        g.set(gx, gy, gz, col, 'fabric');
      }
    }
  }

  // Bright crimson embossed wax seal stamped over the pouch flap apex (`glaze`)
  const sealU = 0;
  const sealV = 1.0;
  const scx = cx + sealU * cosY - sealV * sinY;
  const scz = cz + sealU * sinY + sealV * cosY;

  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const ang = Math.atan2(dz, dx);
      // Organic hand-pressed molten wax seal outer contour
      const rEdge = 3.15 + 0.35 * Math.sin(ang * 5 + 0.7) + 0.2 * Math.cos(ang * 3);
      const r = Math.hypot(dx, dz);
      if (r > rEdge) continue;

      const gx = Math.round(scx + dx);
      const gz = Math.round(scz + dz);
      const isRaisedRim = r >= 1.85 && r <= 2.75;
      const isCenterCrest = r <= 0.95;

      g.set(gx, 10, gz, r >= rEdge - 0.6 ? pal.waxDeep(gx, 10, gz) : pal.waxMid(gx, 10, gz), 'glaze');
      if (isRaisedRim || isCenterCrest) {
        g.set(gx, 11, gz, isCenterCrest ? pal.waxBright(gx, 11, gz) : pal.waxMid(gx, 11, gz), 'glaze');
      }
    }
  }
}

/**
 * Stamps a fanned bundle of dark burgundy-brown peppered smoked beef jerky
 * strips bound around the middle with braided hemp twine (`plaster`).
 */
function buildSmokedJerkyBundle(g, pal) {
  const strips = [
    { cx: 40.5, cz: 19.5, yBase: 3, yaw: -0.26, len: 10.5, w: 2.3 },
    { cx: 42.5, cz: 20.0, yBase: 3, yaw: -0.08, len: 11.0, w: 2.4 },
    { cx: 45.0, cz: 20.2, yBase: 3, yaw: 0.12, len: 10.8, w: 2.3 },
    { cx: 47.2, cz: 20.0, yBase: 3, yaw: 0.28, len: 10.2, w: 2.2 },
    // Upper staggered jerky strips stacked in the bundle
    { cx: 41.8, cz: 19.8, yBase: 5, yaw: -0.15, len: 10.4, w: 2.2 },
    { cx: 44.6, cz: 20.2, yBase: 5, yaw: 0.16, len: 10.6, w: 2.3 },
  ];

  for (let idx = 0; idx < strips.length; idx += 1) {
    const s = strips[idx];
    const cosY = Math.cos(s.yaw);
    const sinY = Math.sin(s.yaw);

    for (let v = -Math.ceil(s.len); v <= Math.ceil(s.len); v += 1) {
      if (Math.abs(v) > s.len) continue;
      // Subtle wavy dried-meat curl along strip length
      const waveU = Math.sin(v * 0.45 + idx * 1.1) * 0.55;
      const liftY = Math.abs(v) > 7 ? 1 : 0;

      for (let u = -3; u <= 3; u += 1) {
        if (Math.abs(u - waveU) > s.w) continue;
        const gx = Math.round(s.cx + u * cosY - v * sinY);
        const gz = Math.round(s.cz + u * sinY + v * cosY);
        if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2) continue;

        for (let dy = 0; dy <= 1; dy += 1) {
          const gy = s.yBase + dy + liftY;
          if (gy < 3 || gy >= GRID_H - 1) continue;

          const n = hash3D(gx * 5, gy * 3, gz * 7, 47 + idx);
          let col;
          if (dy === 1 && n > 0.87) {
            // Coarse cracked black peppercorn speck
            col = pal.pepperBlack(gx, gy, gz);
          } else if (dy === 1 && n > 0.80) {
            // Subtle cured sea-salt / marbling fleck
            col = pal.saltFleck(gx, gy, gz);
          } else if (n < 0.34) {
            col = pal.jerkyDark(gx, gy, gz);
          } else if (n > 0.62) {
            col = pal.jerkyGlaze(gx, gy, gz);
          } else {
            col = pal.jerkyMid(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, n > 0.62 ? 'glaze' : 'plaster');
        }
      }
    }
  }

  // Braided hemp twine binding wrapped snugly around the waist of the jerky bundle
  for (let z = 19; z <= 21; z += 1) {
    for (let x = 38; x <= 49; x += 1) {
      const col = (x + z) % 2 === 0 ? pal.twineLight(x, 7, z) : pal.twineDark(x, 7, z);
      g.set(x, 7, z, col, 'fabric');
      if (x === 38 || x === 49) {
        for (let y = 3; y <= 6; y += 1) {
          g.set(x, y, z, pal.twineDark(x, y, z), 'fabric');
        }
      }
    }
  }
  // Small tied twine knot perched atop the bundle
  for (let dx = -1; dx <= 1; dx += 1) {
    g.set(43 + dx, 8, 20, pal.twineLight(43 + dx, 8, 20), 'fabric');
  }
}

/**
 * Stamps the tiny open hammered pewter spice tin (`forged_metal`) filled
 * with cracked pepper & paprika (`plaster`), plus its resting pewter lid
 * beside it on the front-right of the cedar trail board.
 */
function buildPewterSpiceTin(g, pal) {
  const tcx = 47;
  const tcz = 33;

  // Cylindrical pewter spice tin body (gy = 3..8)
  for (let y = 3; y <= 8; y += 1) {
    const rOut = y === 8 ? 4.35 : 4.1;
    const rIn = y <= 4 ? -1 : 3.0;
    for (let z = tcz - 5; z <= tcz + 5; z += 1) {
      for (let x = tcx - 5; x <= tcx + 5; x += 1) {
        const r = Math.hypot(x - tcx, z - tcz);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          const col = y === 8
            ? pal.pewterBright(x, y, z)
            : (y <= 4 ? pal.pewterDark(x, y, z) : pal.pewterMid(x, y, z));
          g.set(x, y, z, col, 'iron');
        } else if (y <= 7) {
          // Coarse trail spice blend inside tin: black pepper, smoked paprika, sea salt
          const n = hash3D(x * 7, y * 5, z * 11, 83);
          let col = pal.pepperBlack(x, y, z);
          if (n > 0.65) col = pal.paprikaRed(x, y, z);
          else if (n > 0.48) col = pal.saltFleck(x, y, z);
          g.set(x, y, z, col, 'plaster');
        }
      }
    }
  }

  // Petite round pewter lid resting beside the tin at gy = 3..4
  const lcx = 54;
  const lcz = 34;
  for (let y = 3; y <= 4; y += 1) {
    for (let z = lcz - 4; z <= lcz + 4; z += 1) {
      for (let x = lcx - 4; x <= lcx + 4; x += 1) {
        const r = Math.hypot(x - lcx, z - lcz);
        if (r > 3.6) continue;
        const isRim = r >= 2.7;
        const col = y === 4 && isRim
          ? pal.pewterBright(x, y, z)
          : (y === 3 ? pal.pewterDark(x, y, z) : pal.pewterMid(x, y, z));
        g.set(x, y, z, col, 'iron');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const pal = {
    cedarDark: paint('timber', 0x5c301d),
    cedarMid: paint('timber', 0x8a4d30),
    cedarLight: paint('timber', 0xa86442),
    cedarGrain: paint('timber', 0x6e3a22),

    pouchLight: paint('silk', 0xe0c18d),
    pouchMid: paint('silk', 0xc7a067),
    pouchFold: paint('silk', 0x997340),

    twineLight: paint('silk', 0xd9c293),
    twineDark: paint('silk', 0x9e8254),

    waxBright: paint('glaze', 0xd11d2c),
    waxMid: paint('glaze', 0xa1121e),
    waxDeep: paint('glaze', 0x6b0a12),

    jerkyDark: paint('timber', 0x3b1214),
    jerkyMid: paint('timber', 0x5c1d1f),
    jerkyGlaze: paint('glaze', 0x782a26),
    pepperBlack: paint('ashlar', 0x1e1a18),
    paprikaRed: paint('plaster', 0xb82e1a),
    saltFleck: paint('plaster', 0xede6d5),

    pewterBright: paint('metal', 0xc2cbd4),
    pewterMid: paint('metal', 0x8e98a3),
    pewterDark: paint('metal', 0x5b636e),
  };

  // 1. Beveled cedar trail board strictly grounded at gy = 0
  buildCedarTrailBoard(g, pal);

  // 2. Rugged oiled-parchment ration pouch with crimson embossed wax seal
  buildWaxSealedRationPouch(g, pal);

  // 3. Fanned bundle of peppered smoked beef jerky strips tied with hemp twine
  buildSmokedJerkyBundle(g, pal);

  // 4. Tiny open hammered pewter spice tin & resting lid
  buildPewterSpiceTin(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-35% of lod0Vertices
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.174, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.174, y: 0.072, z: 0.105 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '封蜡烟熏肉干袋',
  nameEn: 'Wax-Sealed Smoked Jerky',
  lore: '带提孔的倒角雪松木行军板稳贴桌面，板上摆着麻绳捆扎、盖有鲜红封蜡印章的防油纸口粮袋，旁配一束麻绳束腰的暗红胡椒烟熏牛肉干条与敞口锡镴香料小圆罐。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'snack', 'jerky', 'ration', 'pouch', 'wax_seal', 'board', 'small_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
