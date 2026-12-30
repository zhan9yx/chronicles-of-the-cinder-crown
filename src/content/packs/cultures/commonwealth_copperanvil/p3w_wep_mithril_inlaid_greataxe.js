/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p3w_wep_mithril_inlaid_greataxe.js
 * Wave P3A28 - Portable Weapon (AtomicSpec v1 `item`):
 * `c3_ca_wep_mithril_inlaid_greataxe` - 秘银镶嵌战斧
 * (Mithril-Inlaid Dwarven Greataxe).
 *
 * Sculpted at 8mm voxel resolution (<= 0.009m, ~1.53m two-handed Copperanvil greataxe
 * resting directly on its faceted diamond counterweight pommel at Y = 0 - NO welded base):
 *  - Heavy double-bitted forged black-steel (`metallic_forged`) axe blades with honed
 *    crescent bevels, pierced weight-relief cutouts, bright mithril geometric fretwork,
 *    and glowing recessed mithril runes (`emissive_rune`).
 *  - Burnished red-copper riveted socket collar (`metallic_forged`) with stepped anvil
 *    flanges, dorsal thrusting spike, and matching copper shaft bands.
 *  - Octagonal dark ironwood shaft with twin stitched leather grip wraps and faceted
 *    diamond counterweight pommel hammer at the butt.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_ca_wep_mithril_inlaid_greataxe';
export const entryId = id;

const VS = 0.008; // 8mm heavy dwarven forge craft (<= 0.009m)
const DIM_X = 76; // 0.608m grid span
const DIM_Y = 196; // 1.568m grid span
const DIM_Z = 24; // 0.192m grid span
const CX = 38;
const CZ = 12;

const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';
const MAT_TIMBER = 'timber';
const MAT_LEATHER = 'fur';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.536, 1.536, 0.088]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'greataxe',
      'axe',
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

// Forged black steel (axe body & pommel core)
const BLACKSTEEL_DARK = 0x22262e;
const BLACKSTEEL_MID = 0x313742;
const BLACKSTEEL_LIGHT = 0x454e5d;
const BLACKSTEEL_PAL = [BLACKSTEEL_DARK, BLACKSTEEL_MID, BLACKSTEEL_LIGHT];

// Honed steel & bright mithril silver
const STEEL_EDGE = 0x9aa6b5;
const MITHRIL_MID = 0xc5d3e3;
const MITHRIL_BRIGHT = 0xe4effa;

// Commonwealth red-copper collars and rivets
const COPPER_DARK = 0x874326;
const COPPER_MID = 0xb35d37;
const COPPER_BRIGHT = 0xd4784c;
const COPPER_SPEC = 0xe89668;
const COPPER_PAL = [COPPER_DARK, COPPER_MID, COPPER_BRIGHT, COPPER_SPEC];

// Dark ironwood shaft
const IRONWOOD_DARK = 0x2b1f18;
const IRONWOOD_MID = 0x3d2c22;
const IRONWOOD_WARM = 0x4f392c;
const IRONWOOD_LIGHT = 0x614738;
const IRONWOOD_PAL = [IRONWOOD_DARK, IRONWOOD_MID, IRONWOOD_WARM, IRONWOOD_LIGHT];

// Stitched leather grip wrap
const LEATHER_SEAM = 0x3a1c12;
const LEATHER_DARK = 0x542a1b;
const LEATHER_MID = 0x6e3924;
const LEATHER_WARM = 0x854930;
const LEATHER_PAL = [LEATHER_DARK, LEATHER_MID, LEATHER_WARM];

// Emissive mithril runes
const RUNE_DEEP = 0x4ec4f5;
const RUNE_BRIGHT = 0x8aeaff;
const RUNE_CORE = 0xc9f7ff;

function sculptGreataxe(g) {
  // ---------------------------------------------------------------------------
  // 1. Faceted Diamond Counterweight Pommel Hammer (`菱形配重尾锤`, y = 0..19)
  //    Rests directly on its bottom bevel at Y = 0 (NO welded base)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 19; y++) {
    let rx = 2.6;
    let rz = 2.6;
    if (y <= 8) {
      // Lower half of diamond pommel expanding from flat 2-voxel tip at y = 0
      const t = y / 8;
      rx = 1.6 + t * 3.8;
      rz = 1.6 + t * 3.4;
    } else if (y <= 15) {
      // Upper half tapering back into the copper collar
      const t = (y - 8) / 7;
      rx = 5.4 - t * 2.4;
      rz = 5.0 - t * 2.2;
    } else {
      // Stepped red-copper pommel collar (y = 16..19)
      rx = y === 17 || y === 18 ? 3.35 : 2.95;
      rz = y === 17 || y === 18 ? 3.25 : 2.85;
    }

    const xCeil = Math.ceil(rx + 0.5);
    const zCeil = Math.ceil(rz + 0.5);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        // Faceted octagonal/diamond cross-section
        const normX = Math.abs(dx) / rx;
        const normZ = Math.abs(dz) / rz;
        if (y <= 15) {
          if (normX + normZ > 1.28 || normX > 1.0 || normZ > 1.0) continue;
        } else {
          if (Math.hypot(normX, normZ) > 1.0) continue;
        }

        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (y >= 16) {
          // Red-copper transition collar with rivets
          const isRivet = (y === 17 || y === 18) && (Math.abs(dx) === 3 || Math.abs(dz) === 3);
          g.set(x, y, z, isRivet ? COPPER_SPEC : pickPalette(COPPER_PAL, 0.25 + n * 0.65), MAT_METAL);
        } else if (y === 8 && (Math.abs(dx) >= 4 || Math.abs(dz) >= 4)) {
          // Bright mithril equator edge on diamond counterweight
          g.set(x, y, z, MITHRIL_BRIGHT, MAT_METAL);
        } else if (y >= 6 && y <= 10 && Math.abs(dx) <= 1 && Math.abs(dz) >= Math.floor(rz - 0.6)) {
          // Recessed mithril rune dot on front/back diamond faces
          g.set(x, y, z, y === 8 ? RUNE_CORE : RUNE_BRIGHT, MAT_RUNE);
        } else if ((Math.abs(dx) === Math.abs(dz)) && y >= 3 && y <= 13) {
          // Copper corner reinforcement straps
          g.set(x, y, z, COPPER_BRIGHT, MAT_METAL);
        } else {
          g.set(x, y, z, pickPalette(BLACKSTEEL_PAL, 0.2 + n * 0.7), MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Octagonal Dark Ironwood Long Shaft (`铁木缠皮长柄`, y = 20..136)
  //    with twin stitched leather grip zones and riveted copper reinforcement bands
  // ---------------------------------------------------------------------------
  const copperBands = [48, 86, 122];
  for (let y = 20; y <= 136; y++) {
    const inLowerGrip = y >= 26 && y <= 46;
    const inUpperGrip = y >= 88 && y <= 120;
    const inGrip = inLowerGrip || inUpperGrip;
    const nearBand = copperBands.some((by) => Math.abs(y - by) <= 2);

    // Oval-octagonal axe haft (slightly wider in X to resist chopping torque)
    let rx = 2.65;
    let rz = 2.25;
    if (y >= 124) {
      const flare = (y - 124) / 12;
      rx += flare * 0.65;
      rz += flare * 0.45;
    }
    if (inGrip) {
      rx += 0.35;
      rz += 0.35;
    }
    if (nearBand) {
      rx += 0.48;
      rz += 0.48;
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

        if (nearBand) {
          const isCenter = copperBands.includes(y);
          const isStud = isCenter && (Math.abs(dx) >= Math.floor(rx) || Math.abs(dz) >= Math.floor(rz));
          g.set(x, y, z, isStud ? COPPER_SPEC : pickPalette(COPPER_PAL, 0.25 + n * 0.68), MAT_METAL);
        } else if (inGrip) {
          // Stitched leather spiral wrap
          const ang = Math.atan2(dz, dx);
          const wrap = ((y * 0.48 + (ang / Math.PI) * 1.8) % 2.5 + 2.5) % 2.5;
          const isSeam = wrap < 0.36;
          const isCopperPin = (y % 6 === 0) && dx === 0 && Math.abs(dz) >= Math.floor(rz - 0.3);
          if (isCopperPin) {
            g.set(x, y, z, COPPER_BRIGHT, MAT_METAL);
          } else if (isSeam) {
            g.set(x, y, z, LEATHER_SEAM, MAT_LEATHER);
          } else {
            g.set(x, y, z, pickPalette(LEATHER_PAL, 0.2 + n * 0.75), MAT_LEATHER);
          }
        } else {
          // Dense dark ironwood with longitudinal grain and inlaid mithril vertical wire
          const grain = Math.sin(y * 0.16 + dx * 1.2 - dz * 0.8) * 0.5 + 0.5;
          const isMithrilWire =
            y >= 52 &&
            y <= 82 &&
            dx === 0 &&
            Math.abs(dz) >= Math.floor(rz - 0.3) &&
            y % 3 !== 0;
          if (isMithrilWire) {
            g.set(x, y, z, MITHRIL_MID, MAT_METAL);
          } else {
            g.set(x, y, z, pickPalette(IRONWOOD_PAL, grain * 0.65 + n * 0.35), MAT_TIMBER);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Central Red-Copper Riveted Socket Collar & Dwarven Anvil Flanges
  //    (y = 135..175, wrapping the haft & clamping the twin axe blades)
  // ---------------------------------------------------------------------------
  for (let y = 135; y <= 175; y++) {
    const relY = y - 155; // centered at y = 155
    const absY = Math.abs(relY);
    // Stepped dwarven socket cheek profile
    const halfW = absY <= 10 ? 6.2 : absY <= 15 ? 5.1 : 4.1;
    const halfD = absY <= 12 ? 5.6 : 4.4;

    const xCeil = Math.ceil(halfW);
    const zCeil = Math.ceil(halfD);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > halfW || az > halfD) continue;
        // Chamfer socket corners for crisp dwarven geometry
        if (ax + az > halfW + halfD - 2.4) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        const onFaceZ = az >= Math.floor(halfD - 0.6);
        // Central diamond anvil crest with glowing mithril rune on front/back faces
        const inCrest = onFaceZ && ax + Math.abs(relY) * 0.55 <= 4.2;
        const isCrestRune = onFaceZ && ((ax === 0 && Math.abs(relY) <= 4) || (Math.abs(relY) === 0 && ax <= 2));
        // Raised red-copper rivets along the socket cheek edges
        const isRivet =
          onFaceZ &&
          ax >= Math.floor(halfW - 1.5) &&
          (absY === 4 || absY === 11 || absY === 17);
        // Horizontal mithril trim bands near top and bottom of socket
        const isMithrilTrim = absY === 14 || absY === 19;

        if (isCrestRune) {
          g.set(x, y, z, ax === 0 && relY === 0 ? RUNE_CORE : RUNE_BRIGHT, MAT_RUNE);
        } else if (inCrest) {
          g.set(x, y, z, MITHRIL_BRIGHT, MAT_METAL);
        } else if (isRivet) {
          g.set(x, y, z, COPPER_SPEC, MAT_METAL);
        } else if (isMithrilTrim) {
          g.set(x, y, z, MITHRIL_MID, MAT_METAL);
        } else if (absY <= 18 && (ax >= halfW - 1.4 || absY >= 15)) {
          // Red-copper riveted border straps clamping the black-steel eye
          g.set(x, y, z, pickPalette(COPPER_PAL, 0.25 + n * 0.65), MAT_METAL);
        } else {
          g.set(x, y, z, pickPalette(BLACKSTEEL_PAL, 0.25 + n * 0.65), MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Heavy Double-Bitted Black-Steel Axe Blades (`黑钢双刃巨斧`, y = 126..183)
  //    Symmetric sweeping crescent edges, pierced cutouts, bright mithril
  //    geometric inlays, and glowing recessed mithril runes
  // ---------------------------------------------------------------------------
  const BLADE_MID_Y = 155;
  for (const side of [-1, 1]) {
    for (let u = 5; u <= 33; u++) {
      // u = horizontal distance from shaft center (5..33 voxels => up to 0.264m each side)
      const tu = (u - 5) / 28; // 0 near socket -> 1 at outer cutting edge

      // Upper and lower sweeping bearded axe blade envelope
      // Expands gracefully from neck (halfH ~11) to broad curved edge (halfH ~28)
      const curveSweep = Math.pow(tu, 0.82);
      const topH = 10.5 + curveSweep * 17.5 - Math.pow(Math.max(0, tu - 0.78) / 0.22, 2) * 3.5;
      const botH = 12.0 + curveSweep * 19.0 - Math.pow(Math.max(0, tu - 0.78) / 0.22, 2) * 4.0;

      // Crescent outer edge arc: slightly shorter horizontal reach at top/bottom tips
      const yMin = Math.floor(BLADE_MID_Y - botH);
      const yMax = Math.ceil(BLADE_MID_Y + topH);

      for (let y = yMin; y <= yMax; y++) {
        const relY = y - BLADE_MID_Y;
        const ny = relY >= 0 ? relY / topH : -relY / botH;

        // Curved outer cutting edge boundary
        const maxUAtY = 33.4 - ny * ny * 5.2;
        if (u > maxUAtY) continue;

        // Concave neck notch on top and bottom near socket (classic dwarven bearded silhouette)
        if (u >= 6 && u <= 11 && Math.abs(relY) > 10 + (u - 5) * 1.1) continue;

        // Pierced triangular dwarven weight-relief cutout near inner blade neck
        const inCutout = u >= 9 && u <= 15 && Math.abs(relY) <= (u - 8) * 0.75 && Math.abs(relY) <= 4.2 && u <= 14;
        if (inCutout) continue;

        // Distance inward from the curved cutting edge
        const edgeDist = maxUAtY - u;

        // Blade thickness tapers smoothly from 3.4 voxels at socket cheek to 0.6 at razor edge
        let halfThick = 3.2 * (1 - tu * 0.68);
        if (edgeDist < 4.5) {
          // Beveled cutting edge taper
          halfThick = Math.min(halfThick, 0.55 + (edgeDist / 4.5) * 1.65);
        }
        // Subtle recessed fuller trough in mid-blade
        const inFuller = u >= 16 && u <= 25 && Math.abs(relY) <= 13 - (u - 16) * 0.35;
        if (inFuller && edgeDist >= 4.5) {
          halfThick = Math.max(1.2, halfThick - 0.65);
        }

        const zSpan = Math.max(0, Math.round(halfThick));
        const x = CX + side * u;

        for (let dz = -zSpan; dz <= zSpan; dz++) {
          const z = CZ + dz;
          const n = hash3(x, y, z);
          const onSurface = Math.abs(dz) === zSpan;

          // Razor honed bright steel-mithril cutting edge
          if (edgeDist <= 1.6) {
            g.set(x, y, z, edgeDist <= 0.85 ? MITHRIL_BRIGHT : MITHRIL_MID, MAT_METAL);
            continue;
          }
          if (edgeDist <= 3.6) {
            g.set(x, y, z, STEEL_EDGE, MAT_METAL);
            continue;
          }

          // Dwarven geometric mithril fretwork border & glowing rune chevrons on blade faces
          if (onSurface) {
            const isMithrilBorder =
              (edgeDist > 3.6 && edgeDist <= 5.0) ||
              (Math.abs(Math.abs(relY) - (topH - 1.5)) < 1.1 && relY > 0 && u >= 12) ||
              (Math.abs(Math.abs(relY) - (botH - 1.5)) < 1.1 && relY < 0 && u >= 12);

            // Geometric angular rune zig-zag / dwarven chevron inside the fuller
            const ay = Math.abs(relY);
            const runeDiag1 = Math.abs((u - 17) - ay * 0.7) <= 0.75 && u >= 17 && u <= 24 && ay <= 10;
            const runeDiag2 = Math.abs((u - 21) + ay * 0.7 - 6.5) <= 0.75 && u >= 17 && u <= 23 && ay <= 8;
            const runeBar = u === 20 && ay <= 11 && ay % 2 === 0;
            const isRune = inFuller && (runeDiag1 || runeDiag2 || runeBar);

            // Copper rivet studs framing the inner cutout
            const isCutoutCopper =
              (u === 8 || u === 16) && (ay === 4 || ay === 8);

            if (isRune) {
              g.set(x, y, z, ay <= 2 ? RUNE_CORE : (u % 2 === 0 ? RUNE_BRIGHT : RUNE_DEEP), MAT_RUNE);
            } else if (isMithrilBorder) {
              g.set(x, y, z, MITHRIL_BRIGHT, MAT_METAL);
            } else if (isCutoutCopper) {
              g.set(x, y, z, COPPER_BRIGHT, MAT_METAL);
            } else {
              g.set(x, y, z, pickPalette(BLACKSTEEL_PAL, 0.2 + n * 0.72), MAT_METAL);
            }
          } else {
            g.set(x, y, z, BLACKSTEEL_DARK, MAT_METAL);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Crowned Dorsal Thrusting Spike (`y = 176..191` => 1.536m total height)
  // ---------------------------------------------------------------------------
  for (let y = 176; y <= 191; y++) {
    const t = (y - 176) / 15;
    const rx = Math.max(0.5, (1 - t) * 3.4);
    const rz = Math.max(0.5, (1 - t) * 2.6);
    const xCeil = Math.ceil(rx);
    const zCeil = Math.ceil(rz);

    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        // Diamond spear-point cross section
        if (Math.abs(dx) / rx + Math.abs(dz) / rz > 1.15) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y <= 178) {
          g.set(x, y, z, COPPER_BRIGHT, MAT_METAL);
        } else if (dx === 0 && Math.abs(dz) <= 1 && y >= 180 && y <= 186) {
          g.set(x, y, z, y === 183 ? RUNE_CORE : RUNE_BRIGHT, MAT_RUNE);
        } else if (y >= 187 || (Math.abs(dx) === xCeil && dz === 0)) {
          g.set(x, y, z, MITHRIL_BRIGHT, MAT_METAL);
        } else {
          const n = hash3(x, y, z);
          g.set(x, y, z, pickPalette(BLACKSTEEL_PAL, 0.25 + n * 0.65), MAT_METAL);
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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  sculptGreataxe(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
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
  name: '秘银镶嵌战斧',
  englishName: 'Veinsilver-Inlaid Dwarven Greataxe',
  category: 'weapon',
  subcategory: 'greataxe',
  culture: 'commonwealth_copperanvil',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
