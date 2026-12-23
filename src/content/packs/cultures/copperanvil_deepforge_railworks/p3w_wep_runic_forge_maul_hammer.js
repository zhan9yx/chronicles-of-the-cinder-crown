/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p3w_wep_runic_forge_maul_hammer.js
 * Wave P3A33 - Portable Weapon (AtomicSpec v1 `item`):
 * `c4_ca_wep_runic_forge_maul_hammer` - 符文深炉锻锤
 * (Runic Deepforge Maul-Hammer).
 *
 * Sculpted at 8mm voxel resolution (<= 0.009m, ~1.44m Copperanvil Deepforge war maul
 * resting directly on its forge-emblem counterweight pommel at Y = 0 - NO welded base):
 *  - Massive octagonal-prism forged black-steel maul head (`metallic_forged`) with
 *    waffled hardened striking faces, heavy riveted red-copper clamping frames
 *    (`赤铜铆框`), and deeply recessed molten-orange furnace rune grooves (`emissive_rune`).
 *  - Iron-reinforced octagonal haft with full-length riveted steel spine bars, twin
 *    stitched russet cowhide leather grip wraps, bolted red-copper collars, and a
 *    faceted forge-emblem counterweight pommel at the butt.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_ca_wep_runic_forge_maul_hammer';
export const entryId = id;

const VS = 0.008; // 8mm heavy deepforge industrial craft (<= 0.009m)
const DIM_X = 62; // 0.496m grid span
const DIM_Y = 186; // 1.488m grid span
const DIM_Z = 34; // 0.272m grid span
const CX = 31;
const CZ = 17;

const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.424, 1.44, 0.216]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'maul',
      'hammer',
      'copperanvil',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Forged deepforge black steel (`黑钢`)
const STEEL_DEEP = 0x1d2129;
const STEEL_DARK = 0x2b313c;
const STEEL_MID = 0x3d4554;
const STEEL_LIGHT = 0x545f72;
const STEEL_PAL = [STEEL_DEEP, STEEL_DARK, STEEL_MID, STEEL_LIGHT];

// Hardened striking-face steel highlights
const IMPACT_STEEL = 0x7e8a9c;
const IMPACT_BRIGHT = 0xa6b3c4;

// Deepforge red-copper riveted frames & collars (`赤铜`)
const COPPER_DARK = 0x854022;
const COPPER_MID = 0xb55d34;
const COPPER_BRIGHT = 0xd97c4c;
const COPPER_SPEC = 0xf09b69;
const COPPER_PAL = [COPPER_DARK, COPPER_MID, COPPER_BRIGHT, COPPER_SPEC];

// Smoked ash wood haft core
const ASH_DARK = 0x2b2019;
const ASH_MID = 0x3e2f24;
const ASH_LIGHT = 0x523e30;
const ASH_PAL = [ASH_DARK, ASH_MID, ASH_LIGHT];

// Stitched russet cowhide leather grip (`牛皮缠握`)
const HIDE_SEAM = 0x381d12;
const HIDE_DARK = 0x59301d;
const HIDE_MID = 0x754229;
const HIDE_WARM = 0x8f5436;
const HIDE_PAL = [HIDE_DARK, HIDE_MID, HIDE_WARM];

// Glowing molten-orange furnace runes (`炽橙熔岩符文`)
const LAVA_DEEP = 0xe84800;
const LAVA_ORANGE = 0xff7b14;
const LAVA_GOLD = 0xffb833;
const LAVA_HOT = 0xfff0a6;

function sculptForgeMaul(g) {
  // ---------------------------------------------------------------------------
  // 1. Forge-Emblem Counterweight Pommel (`炉徽配重锤尾`, y = 0..17)
  //    Rests directly on its flat octagonal anvil-butt at Y = 0 (NO welded base)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 17; y++) {
    let rx = 4.6;
    let rz = 4.4;
    if (y <= 3) {
      // Heavy flared octagonal forge-butt base
      rx = 4.6 + y * 0.28;
      rz = 4.4 + y * 0.25;
    } else if (y <= 11) {
      // Chamfered anvil-badge pommel body
      rx = 5.4 - ((y - 3) / 8) * 1.1;
      rz = 5.1 - ((y - 3) / 8) * 1.0;
    } else if (y <= 14) {
      // Taper into shaft neck
      const t = (y - 11) / 3;
      rx = 4.3 - t * 1.2;
      rz = 4.1 - t * 1.1;
    } else {
      // Red-copper pommel collar (y = 15..17)
      rx = 3.5;
      rz = 3.4;
    }

    const xCeil = Math.ceil(rx + 0.5);
    const zCeil = Math.ceil(rz + 0.5);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const nx = Math.abs(dx) / rx;
        const nz = Math.abs(dz) / rz;
        if (nx > 1.0 || nz > 1.0 || nx + nz > 1.42) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (y >= 15) {
          const isRivet = y === 16 && (Math.abs(dx) === 3 || Math.abs(dz) === 3);
          g.set(x, y, z, isRivet ? COPPER_SPEC : pickPalette(COPPER_PAL, 0.25 + n * 0.65), MAT_METAL);
        } else if (y >= 5 && y <= 9 && Math.abs(dz) >= Math.floor(rz - 0.6) && Math.abs(dx) <= 2) {
          // Glowing furnace-emblem rune on front/back pommel faces
          const isAnvilRune =
            (y === 7 && Math.abs(dx) <= 2) ||
            (y === 8 && Math.abs(dx) <= 1) ||
            (y === 6 && dx === 0);
          if (isAnvilRune) {
            g.set(x, y, z, dx === 0 && y === 7 ? LAVA_HOT : LAVA_ORANGE, MAT_RUNE);
          } else {
            g.set(x, y, z, COPPER_BRIGHT, MAT_METAL);
          }
        } else if (y === 3 || y === 11) {
          g.set(x, y, z, pickPalette(COPPER_PAL, 0.3 + n * 0.6), MAT_METAL);
        } else {
          g.set(x, y, z, pickPalette(STEEL_PAL, 0.2 + n * 0.7), MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Iron-Reinforced Long Haft & Twin Cowhide Leather Grips (y = 18..137)
  // ---------------------------------------------------------------------------
  const collarYs = [24, 58, 80, 118, 134, 141];
  for (let y = 18; y <= 148; y++) {
    const inLowerGrip = y >= 26 && y <= 56;
    const inUpperGrip = y >= 82 && y <= 116;
    const inGrip = inLowerGrip || inUpperGrip;
    const nearCollar = collarYs.some((cy) => Math.abs(y - cy) <= 1);

    let rx = 2.85;
    let rz = 2.55;
    if (y >= 122) {
      const flare = Math.min(1.6, (y - 122) / 15);
      rx += flare * 1.15;
      rz += flare * 1.05;
    }
    if (y >= 136) {
      const neckT = (y - 136) / 12;
      rx += 0.9 + neckT * 1.8;
      rz += 0.8 + neckT * 1.6;
    }
    if (inGrip) {
      rx += 0.32;
      rz += 0.32;
    }
    if (nearCollar) {
      rx += 0.5;
      rz += 0.5;
    }

    const xCeil = Math.ceil(rx + 0.5);
    const zCeil = Math.ceil(rz + 0.5);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const nx = Math.abs(dx) / rx;
        const nz = Math.abs(dz) / rz;
        if (nx > 1.0 || nz > 1.0 || nx + nz > 1.44) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (nearCollar) {
          const isCenter = collarYs.includes(y);
          const isBolt = isCenter && (Math.abs(dx) >= Math.floor(rx) || Math.abs(dz) >= Math.floor(rz));
          g.set(x, y, z, isBolt ? COPPER_SPEC : pickPalette(COPPER_PAL, 0.25 + n * 0.65), MAT_METAL);
        } else if (inGrip) {
          // Stitched russet cowhide helical wrap with iron rivets
          const ang = Math.atan2(dz, dx);
          const helix = ((y * 0.48 + (ang / Math.PI) * 1.8) % 2.5 + 2.5) % 2.5;
          const isSeam = helix < 0.36;
          const isStud = (y % 6 === 0) && dx === 0 && Math.abs(dz) >= Math.floor(rz - 0.3);
          if (isStud) {
            g.set(x, y, z, COPPER_BRIGHT, MAT_METAL);
          } else if (isSeam) {
            g.set(x, y, z, HIDE_SEAM);
          } else {
            g.set(x, y, z, pickPalette(HIDE_PAL, 0.2 + n * 0.75));
          }
        } else {
          // Forged iron reinforcement straps bolted along +/-X sides over smoked-ash wood core
          const onIronStrap = Math.abs(dx) >= Math.floor(rx - 0.6) && Math.abs(dz) <= 1;
          const isMidRune =
            y >= 62 &&
            y <= 76 &&
            dx === 0 &&
            Math.abs(dz) >= Math.floor(rz - 0.3) &&
            (y % 4 === 0 || y % 4 === 1);

          if (onIronStrap) {
            const isRivet = dz === 0 && y % 5 === 0;
            g.set(x, y, z, isRivet ? IMPACT_STEEL : pickPalette(STEEL_PAL, 0.25 + n * 0.65), MAT_METAL);
          } else if (isMidRune) {
            g.set(x, y, z, LAVA_ORANGE, MAT_RUNE);
          } else {
            const grain = Math.sin(y * 0.15 + dx * 1.1) * 0.5 + 0.5;
            g.set(x, y, z, pickPalette(ASH_PAL, grain * 0.6 + n * 0.4));
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Massive Octagonal-Prism Black-Steel Maul Head (`八角方柱黑钢重锤头`)
  //    Centered at (CX = 31, HEAD_CY = 154, CZ = 17), spanning dx = -26..+26,
  //    with riveted red-copper frames (`赤铜铆框`) & molten-orange rune grooves
  // ---------------------------------------------------------------------------
  const HEAD_CY = 154;
  for (let dx = -26; dx <= 26; dx++) {
    const adx = Math.abs(dx);

    // Profile cross-section radius (octagonal prism in YZ plane):
    // Slightly waisted around the shaft eye (adx <= 7), broad armored cheeks (8..21),
    // flared striking rims (22..24), slightly chamfered hardened impact face (25..26)
    let rad;
    if (adx <= 7) {
      rad = 10.6;
    } else if (adx <= 9) {
      // Heavy raised red-copper shoulder flange collar
      rad = 12.8;
    } else if (adx <= 20) {
      // Main octagonal hammer body expanding subtly outward
      rad = 11.4 + ((adx - 9) / 11) * 1.3;
    } else if (adx <= 23) {
      // Heavy red-copper riveted end frame
      rad = 13.0;
    } else if (adx <= 25) {
      // Hardened steel striking face block
      rad = 12.2;
    } else {
      // Raised waffled impact face studs at adx = 26
      rad = 11.2;
    }

    const rCeil = Math.ceil(rad);
    const x = CX + dx;

    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const ay = Math.abs(dy);
        const az = Math.abs(dz);
        // Crisp 8-sided octagonal prism cross-section
        if (ay > rad || az > rad || ay + az > rad * 1.44) continue;

        const y = HEAD_CY + dy;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Striking end faces (adx === 25 or 26)
        if (adx >= 25) {
          if (adx === 26) {
            // Raised waffled impact studs + glowing molten rune cross in center
            const inCross = (ay <= 1 && az <= 5) || (az <= 1 && ay <= 5);
            const isStud = (ay % 4 <= 1) && (az % 4 <= 1) && ay <= 9 && az <= 9;
            if (inCross) {
              g.set(x, y, z, ay <= 1 && az <= 1 ? LAVA_HOT : LAVA_ORANGE, MAT_RUNE);
            } else if (isStud) {
              g.set(x, y, z, IMPACT_BRIGHT, MAT_METAL);
            }
            continue;
          }
          // Recessed base of striking face at adx === 25
          const inCross = (ay <= 1 && az <= 5) || (az <= 1 && ay <= 5);
          if (inCross) {
            g.set(x, y, z, LAVA_DEEP, MAT_RUNE);
          } else {
            g.set(x, y, z, (ay + az) % 2 === 0 ? IMPACT_STEEL : STEEL_LIGHT, MAT_METAL);
          }
          continue;
        }

        // Determine if voxel sits on outer octagonal surface
        const onFlatY = ay >= Math.floor(rad - 0.5);
        const onFlatZ = az >= Math.floor(rad - 0.5);
        const onChamfer = ay + az >= Math.floor(rad * 1.44 - 0.9);
        const onSurface = onFlatY || onFlatZ || onChamfer;

        // Heavy red-copper riveted clamping frames (`赤铜铆框`) at shoulders & ends
        const isCopperRing = (adx >= 8 && adx <= 9) || (adx >= 21 && adx <= 23);
        // Longitudinal copper rail-bars along the 4 octagonal bevel corners
        const isCopperCornerRail = onChamfer && adx >= 8 && adx <= 23 && Math.abs(ay - az) <= 2;

        if (isCopperRing || isCopperCornerRail) {
          const isRivet =
            onSurface &&
            ((adx === 8 || adx === 22) && ((ay === 0 && onFlatZ) || (az === 0 && onFlatY) || (ay === az && onChamfer)));
          g.set(x, y, z, isRivet ? COPPER_SPEC : pickPalette(COPPER_PAL, 0.22 + n * 0.7), MAT_METAL);
          continue;
        }

        // Central waist anvil-eye shield (adx <= 7) with glowing furnace-emblem rune
        if (adx <= 7) {
          if (onFlatZ) {
            const isEyeFrame = adx === 7 || ay >= 9;
            const isCenterRune =
              (adx <= 1 && ay <= 5) ||
              (ay <= 1 && adx <= 4) ||
              (Math.abs(adx - ay) <= 0.6 && adx >= 2 && adx <= 4);
            if (isCenterRune) {
              g.set(x, y, z, adx <= 1 && ay <= 1 ? LAVA_HOT : LAVA_GOLD, MAT_RUNE);
            } else if (isEyeFrame) {
              g.set(x, y, z, pickPalette(COPPER_PAL, 0.3 + n * 0.6), MAT_METAL);
            } else {
              g.set(x, y, z, pickPalette(STEEL_PAL, 0.2 + n * 0.7), MAT_METAL);
            }
          } else {
            g.set(x, y, z, pickPalette(STEEL_PAL, 0.18 + n * 0.7), MAT_METAL);
          }
          continue;
        }

        // Main octagonal black-steel cheeks (adx = 10..20) with recessed glowing molten-orange
        // geometric dwarven runes (`炽橙熔岩符文刻槽`) on all 4 flat faces!
        if (onSurface && (onFlatZ || onFlatY)) {
          const u = adx - 10; // 0..10 across each hammer cheek
          const v = onFlatZ ? dy : dz; // -rad..+rad
          const av = Math.abs(v);

          // Bold dwarven angular chevron & diamond furnace rune pattern
          const isHorizBar = av <= 1 && u >= 1 && u <= 9;
          const isDiamond = Math.abs(u - 5) + av === 5;
          const isChevron = Math.abs((u - 2) - av * 0.75) <= 0.65 && u >= 2 && u <= 8 && av <= 6;
          const isRune = isHorizBar || isDiamond || isChevron;

          if (isRune) {
            const isCore = (av === 0 && u >= 3 && u <= 7) || (u === 5 && av === 0);
            const col = isCore ? LAVA_HOT : (av <= 2 ? LAVA_GOLD : (u % 2 === 0 ? LAVA_ORANGE : LAVA_DEEP));
            g.set(x, y, z, col, MAT_RUNE);
          } else {
            const hammerTex = Math.sin(adx * 0.5 + dy * 0.4 - dz * 0.4) * 0.25 + n * 0.75;
            g.set(x, y, z, pickPalette(STEEL_PAL, 0.15 + hammerTex * 0.78), MAT_METAL);
          }
        } else {
          g.set(x, y, z, STEEL_DEEP, MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Crowned Railworks Cap Plate atop the Maul Eye (`y = 165..179` => 1.440m)
  // ---------------------------------------------------------------------------
  for (let y = 165; y <= 179; y++) {
    const t = (y - 165) / 14;
    const rx = y <= 171 ? 6.2 - t * 2.0 : Math.max(0.8, (1 - (y - 171) / 8) * 4.2);
    const rz = y <= 171 ? 5.6 - t * 1.8 : Math.max(0.8, (1 - (y - 171) / 8) * 3.8);
    const xCeil = Math.ceil(rx);
    const zCeil = Math.ceil(rz);

    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const nx = Math.abs(dx) / rx;
        const nz = Math.abs(dz) / rz;
        if (nx > 1.0 || nz > 1.0 || nx + nz > 1.38) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (y === 168 || y === 169) {
          g.set(x, y, z, pickPalette(COPPER_PAL, 0.3 + n * 0.65), MAT_METAL);
        } else if (y >= 173 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && y <= 177) {
          g.set(x, y, z, y === 175 ? LAVA_HOT : LAVA_ORANGE, MAT_RUNE);
        } else if (y >= 178) {
          g.set(x, y, z, IMPACT_BRIGHT, MAT_METAL);
        } else {
          g.set(x, y, z, pickPalette(STEEL_PAL, 0.25 + n * 0.65), MAT_METAL);
        }
      }
    }
  }
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  let minY = Infinity;
  const visit = (node) => {
    if (!node) return;
    const pos = node.geometry?.attributes?.position?.array;
    if (pos && pos.length >= 3) {
      const e = node.matrixWorld?.elements;
      if (e && e.length === 16) {
        const e1 = e[1], e5 = e[5], e9 = e[9], e13 = e[13];
        for (let i = 0; i < pos.length; i += 3) {
          const wy = e1 * pos[i] + e5 * pos[i + 1] + e9 * pos[i + 2] + e13;
          if (wy < minY) minY = wy;
        }
      } else {
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < minY) minY = pos[i];
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) visit(node.children[i]);
    }
  };
  visit(root);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position) {
    root.position.y -= minY;
    if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  sculptForgeMaul(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, __w25bTagGrid(g, __W25B_RULES), { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  entryId,
  name: '符文深炉锻锤',
  englishName: 'Runic Deepforge Maul-Hammer',
  category: 'weapon',
  subcategory: 'maul',
  culture: 'copperanvil_deepforge_railworks',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 22 && h <= 60 && s > 0.58 && v > 0.72),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 15 && h <= 50 && s > 0.36 && v <= 0.78),
        __w25bRule('timber', (r,g,b,h,s,v) => h >= 14 && h <= 42 && s >= 0.22 && s <= 0.55 && v < 0.62),
        __w25bRule('forged_metal', (r,g,b,h,s,v) => v < 0.36 && s < 0.25),
      ]; rules.fallback = 'iron'; return rules;
    })();
